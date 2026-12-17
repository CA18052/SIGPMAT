import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import argon2 from 'argon2';

// El mismo jefe tiene tres adscripciones de un día en áreas distintas.
export async function comprobarJefatura({ db, request, startApi, actor }) {
  const one = async (sql, args) => (await db.query(sql, args)).rows[0];
  const { id_empleado } = await one(`
    WITH cargo AS (
      INSERT INTO sigpmat.cargos(nombre,categoria) VALUES ('QA Calendario','medico') RETURNING id_cargo
    )
    INSERT INTO sigpmat.empleados(codigo_empleado,nombres,apellidos,id_cargo,estado_vinculo)
    SELECT 'QA-JEF','Persona','Ficticia',id_cargo,'activo' FROM cargo RETURNING id_empleado`);
  const login = { nombre_usuario: 'qa.jefatura', contrasena: randomBytes(24).toString('hex') + 'Aa!' };
  const { id_usuario } = await one(`
    INSERT INTO sigpmat.usuarios(id_empleado,nombre_usuario,correo_institucional,contrasena_hash)
    VALUES ($1,$2,'jefe@example.invalid',$3) RETURNING id_usuario`,
    [id_empleado, login.nombre_usuario, await argon2.hash(login.contrasena)]);
  await db.query(`INSERT INTO sigpmat.usuario_roles(id_usuario,id_rol)
    SELECT $1,id_rol FROM sigpmat.roles WHERE codigo='JEFE_AREA'`, [id_usuario]);

  const areas = [];
  const shifts = [];
  for (const offset of [-1, 0, 1]) {
    const area = await one(`INSERT INTO sigpmat.departamentos(codigo,nombre)
      VALUES ($1,$2) RETURNING id_departamento`, ['JEF' + (offset + 1), 'Área temporal ' + offset]);
    const shift = await one(`INSERT INTO sigpmat.turnos(id_departamento,tipo_turno,inicio_at,fin_at,creado_por,estado)
      VALUES ($1,'diurno',now()+interval '5 days',now()+interval '5 days 6 hours',$2,'abierto') RETURNING id_turno`,
      [area.id_departamento, actor]);
    areas.push(area.id_departamento);
    shifts.push(shift.id_turno);
  }
  // Las fechas locales de estas dos sesiones nunca coinciden entre sí.
  for (const zone of ['Etc/GMT+12', 'Pacific/Kiritimati']) {
    const stop = await startApi(zone);
    try {
      const { access_token } = await request('auth/login', 200, undefined, login);
      await db.query(`INSERT INTO sigpmat.empleado_departamento
        (id_empleado,id_departamento,fecha_inicio,fecha_fin,es_jefe)
        SELECT $1,area,dia,dia,true FROM (
          SELECT area, (now() AT TIME ZONE 'America/El_Salvador')::date + (n::int - 2) AS dia
          FROM unnest($2::bigint[]) WITH ORDINALITY AS a(area,n)
        ) AS calendario`, [id_empleado, areas]);
      const get = path => request(path, 200, access_token);
      const { departamentos } = await get('departamentos');
      assert.deepEqual(departamentos.map(d => d.id_departamento), [areas[1]], zone);
      assert.equal(departamentos[0].empleados_activos, 1);
      const { empleados } = await get('empleados');
      assert.deepEqual(empleados.map(e => e.id_empleado), [id_empleado]);
      const { empleado } = await get('empleados/' + id_empleado);
      assert.deepEqual(empleado.departamentos.map(d => d.id_departamento), [areas[1]]);
      await get('empleados/' + id_empleado + '/especialidades');
      await get('departamentos/' + areas[1] + '/empleados');
      await get('turnos/' + shifts[1]);
      for (const n of [0, 2]) {
        await request('departamentos/' + areas[n] + '/empleados', 403, access_token);
        await request('turnos/' + shifts[n], 404, access_token);
      }
      const { turnos } = await get('turnos');
      assert.deepEqual(turnos.map(t => t.id_departamento), [areas[1]]);
      const report = await get('reportes/cobertura?desde=2028-02-29&hasta=2028-02-29');
      assert.deepEqual(report.departamentos.map(d => d.id_departamento), [areas[1]]);
      await db.query('DELETE FROM sigpmat.empleado_departamento WHERE id_empleado=$1', [id_empleado]);
    } finally {
      await stop();
    }
  }
}
