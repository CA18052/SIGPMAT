import { comprobarJefatura } from './jefatura.mjs';
import manifest from '../../package.json' with { type: 'json' };
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import pg from 'pg';
import { generarCsv, periodoInicial } from '../../../frontend/src/cobertura.ts';
import argon2 from 'argon2';

// Only the disposable local database prepared by the integration job.
test('Permisos de visitante y administrador en PostgreSQL', { timeout: 30000 }, async t => {
  const { TEST_PGPORT: port, TEST_PGPASSWORD: password } = process.env;
  assert.ok(port && password, 'Se requiere una instancia local de pruebas aislada');
  const db = new pg.Client({
    host: '127.0.0.1', port: Number(port), database: 'sigpmat_ci',
    user: 'sigpmat_app', password, connectionTimeoutMillis: 3000
  });
  await db.connect();
  t.after(() => db.end());
  await t.test('El rol de la aplicación cumple el control de privilegios', async () => {
    const sql = await readFile(new URL('../../../database/neon/verificar_rol.sql', import.meta.url), 'utf8');
    const result = await db.query(sql);
    assert.deepEqual(result.rows, [{ rol_restringido: true }]);
  });
  const count = async sql => (await db.query(sql)).rows[0].n;
  assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.usuarios'), 0,
    'La base de pruebas debe estar vacía');
  assert.equal(await count("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='sigpmat' AND table_type='BASE TABLE'"), 26);

  // No inherited dotenv file, provider keys or production connection string.
  const cwd = await mkdtemp(join(tmpdir(), 'sigpmat-test-'));
  const testSecret = randomBytes(48).toString('hex');
  const base = 'http://127.0.0.1:30594/api/';
  t.after(() => rm(cwd, { recursive: true, force: true }));
  async function startApi(zone) {
    const api = spawn(process.execPath, [fileURLToPath(new URL('../../dist/server.js', import.meta.url))], {
      cwd, stdio: ['ignore', 'ignore', 'inherit'],
      env: {
        NODE_ENV: 'test', PORT: '30594', PGHOST: '127.0.0.1', PGPORT: port,
        PGDATABASE: 'sigpmat_ci', PGUSER: 'sigpmat_app', PGPASSWORD: password,
        ...(zone && { PGOPTIONS: '-c timezone=' + zone }), JWT_SECRET: testSecret
      }
    });
    const stop = async () => {
      if (api.exitCode === null && api.signalCode === null) {
        const exited = once(api, 'exit');
        api.kill();
        await exited;
      }
    };
    t.after(stop);
    for (let attempt = 0; attempt < 100; attempt++) {
      assert.equal(api.exitCode, null, 'La API no pudo iniciarse');
      const response = await fetch(base + 'health', { signal: AbortSignal.timeout(1000) }).catch(() => null);
      if (response?.ok && (await response.json()).service === 'SIGPMAT API') break;
      if (attempt === 99) assert.fail('La API no respondió a tiempo');
      await delay(100);
    }
    return stop;
  }
  const stopApi = await startApi();
  async function request(path, expected, token, body, confirmation) {
    const response = await fetch(base + path, {
      method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(4000),
      headers: {
        ...(confirmation && { 'x-sigpmat-confirmacion': confirmation }),
        ...(body && { 'content-type': 'application/json' }),
        ...(token && { authorization: 'Bearer ' + token })
      },
      body: JSON.stringify(body)
    });
    assert.equal(response.status, expected, path);
    assert.equal(response.headers.get('cache-control'), 'no-store', path);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff', path);
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer', path);
    return response.json();
  }

  await t.test('La API anuncia la versión del producto sin iniciar sesión', async () => {
    const health = await request('health', 200);
    assert.equal(health.version, manifest.version);
    assert.equal(health.status, 'ok');
  });

  await t.test('La política HTTP también cubre las rutas desconocidas', async () => {
    await request('ruta-inexistente-sigpmat', 404);
  });

  const carnet = 'QA00001';
  const contrasena = randomBytes(24).toString('base64url') + 'Aa1!';
  await t.test('El directorio de turnos requiere sesión', () => request('turnos', 401));
  await t.test('El registro crea una sola cuenta de lectura', async () => {
    await request('auth/registrar', 201, undefined, { carnet, contrasena });
    await request('auth/registrar', 409, undefined, { carnet, contrasena });
    assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.usuarios'), 1);
  });
  const login = await request('auth/login', 200, undefined, { nombre_usuario: carnet, contrasena });
  const token = login.access_token;
  assert.ok(token);
  await t.test('El visitante puede leer su perfil y consultar turnos', async () => {
    const { usuario } = await request('auth/me', 200, token);
    assert.deepEqual(usuario.roles, ['VISITANTE_LECTURA']);
    assert.equal(usuario.es_superadministrador, false);
    assert.equal('contrasena_hash' in usuario, false);
    assert.deepEqual((await request('turnos', 200, token)).turnos, []);
  });
  await t.test('Se deniega la administración y la ejecución de AURA', async () => {
    await request('admin/usuarios', 403, token);
    await request('health/db', 403, token);
    await request('aura/ejecutar', 403, token, { ticket: 'x'.repeat(120) });
    assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.turnos'), 0);
  });
  await t.test('AURA protege el mensaje y el historial incluso sin proveedor configurado', async () => {
    const dato = 'demo@example.invalid';
    for (const body of [
      { mensaje: dato },
      { mensaje: 'Resumen de turnos', historial: [{ rol: 'usuario', contenido: dato }] },
      { mensaje: 'Resumen de turnos', historial: [{ rol: 'aura', contenido: dato }] }
    ]) {
      const result = await request('aura/mensaje', 422, token, body);
      assert.equal(result.codigo, 'AURA_DATOS_SENSIBLES');
      assert.equal(JSON.stringify(result).includes(dato), false);
    }
  });
  await t.test('Sin proveedor configurado AURA permanece inactiva', async () => {
    assert.equal((await request('aura/estado', 200, token)).habilitada, false);
    await request('aura/mensaje', 503, token, { mensaje: 'Consulta de prueba' });
  });
  await t.test('El cambio de versión de sesión invalida el token anterior', async () => {
    const update = await db.query(
      'UPDATE sigpmat.usuarios SET sesion_version=sesion_version+1 WHERE nombre_usuario=$1', [carnet]
    );
    assert.equal(update.rowCount, 1);
    await request('auth/me', 401, token);
  });

  // Una cuenta de ensayo distinta del visitante, solo en el clúster desechable.
  const adminName = 'qa.admin';
  const adminPassword = randomBytes(24).toString('base64url') + 'Aa1!';
  const adminUser = await db.query(
    `INSERT INTO sigpmat.usuarios (nombre_usuario, correo_institucional, contrasena_hash)
     VALUES ($1, $2, $3) RETURNING id_usuario`,
    [adminName, 'admin@example.invalid', await argon2.hash(adminPassword)]
  );
  await db.query(
    `INSERT INTO sigpmat.usuario_roles (id_usuario, id_rol)
     SELECT $1, id_rol FROM sigpmat.roles WHERE codigo = 'ADMIN_GENERAL'`,
    [adminUser.rows[0].id_usuario]
  );
  const adminLogin = await request('auth/login', 200, undefined,
    { nombre_usuario: adminName, contrasena: adminPassword });
  const admin = adminLogin.access_token;
  const departamento = { codigo: 'QA01', nombre: 'Departamento de prueba' };
  const confirm = async (ruta = '/api/departamentos') => {
    const result = await request('auth/confirmar-operacion', 200, admin, {
      metodo: 'POST', ruta, contrasena: adminPassword
    });
    assert.equal(result.expira_en_segundos, 60);
    assert.ok(result.confirmacion);
    return result.confirmacion;
  };

  await t.test('El administrador general no recibe permisos de superadministrador', async () => {
    const health = await request('health/db', 200, admin);
    assert.equal(health.tables, 26);
    await request('admin/usuarios', 403, admin);
    await request('admin/auditoria', 403, admin);
  });
  await t.test('Una operación exige reautenticación y consume una única confirmación', async () => {
    await request('departamentos', 428, admin, departamento);
    const confirmation = await confirm();
    await request('departamentos', 201, admin, departamento, confirmation);
    await request('departamentos', 428, admin, departamento, confirmation);
    assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.departamentos'), 1);
  });
  await t.test('La API rechaza una confirmación vencida sin crear otra fila', async () => {
    const confirmation = await confirm();
    const update = await db.query(
      `UPDATE sigpmat.confirmaciones_operacion
       SET creado_at = now() - interval '2 minutes', expira_at = now() - interval '1 minute'
       WHERE id_usuario = $1 AND usado_at IS NULL`, [adminUser.rows[0].id_usuario]);
    assert.equal(update.rowCount, 1);
    await request('departamentos', 428, admin, { ...departamento, codigo: 'QA02' }, confirmation);
    assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.departamentos'), 1);
  });
  await t.test('Una confirmación no sustituye una propuesta válida de AURA', async () => {
    const body = { ticket: 'x'.repeat(120) };
    // La reutilización comprueba el 428 dentro del límite de cinco llamadas por minuto.
    const confirmation = await confirm('/api/aura/ejecutar');
    await request('aura/ejecutar', 410, admin, body, confirmation);
    await request('aura/ejecutar', 428, admin, body, confirmation);
    assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.turnos'), 0);
    assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.empleados'), 0);
  });
  await t.test('La auditoría registra altas y rechazos sin guardar contraseñas', async () => {
    // El hook onResponse puede terminar después de la respuesta HTTP.
    let events = [];
    for (let retry = 0; retry < 40; retry++) {
      const result = await db.query(
        `SELECT ruta, resultado, codigo_http, campos_afectados
         FROM sigpmat.auditoria_seguridad ORDER BY id_auditoria`);
      events = result.rows;
      if (events.filter(e => e.ruta === '/api/departamentos').length >= 4) break;
      await delay(50);
    }
    assert.ok(events.some(e => e.ruta === '/api/auth/registrar' && e.codigo_http === 201));
    assert.ok(events.some(e => e.ruta === '/api/aura/ejecutar' && e.codigo_http === 403));
    const changes = events.filter(e => e.ruta === '/api/departamentos');
    assert.equal(changes.filter(e => e.resultado === 'RECHAZADO' && e.codigo_http === 428).length, 3);
    assert.equal(changes.filter(e => e.resultado === 'EXITOSO' && e.codigo_http === 201).length, 1);
    for (const event of events) {
      assert.ok(!event.campos_afectados.some(field => /contrasena|password|secret/i.test(field)));
      assert.ok(!JSON.stringify(event).includes(contrasena) && !JSON.stringify(event).includes(adminPassword));
    }
  });

  const report = (from, to = from) => `reportes/cobertura?desde=${from}&hasta=${to}`;
  await t.test('Cobertura requiere sesión y valida fechas y duración inclusiva', async () => {
    await request(report('2028-02-29'), 401);
    await request(report('2027-02-29'), 400, admin);
    await request(report('2028-03-01', '2028-02-29'), 400, admin);
    await request(report('2028-01-01', '2029-01-02'), 400, admin);
    const empty = await request(report('2028-01-01', '2029-01-01'), 200, admin);
    assert.equal(empty.porcentaje, 0);
    assert.equal(empty.totales.cupos, 0);
    assert.equal(empty.departamentos.length, 1);
  });

  await t.test('El período inicial coincide con el calendario de dos instituciones sintéticas', async () => {
    // Contraste con PostgreSQL. La API desplegada sigue usando solo El Salvador.
    for (const zona of ['America/El_Salvador', 'Europe/Madrid']) {
      for (const instante of [
        '2027-01-01T03:00:00Z', '2028-03-01T05:59:59Z', '2028-03-01T06:00:00Z',
        '2028-03-26T21:59:59Z', '2028-03-26T22:00:00Z'
      ]) {
        const { rows: [esperado] } = await db.query(`
          SELECT to_char(dia - 7, 'YYYY-MM-DD') AS desde, to_char(dia + 30, 'YYYY-MM-DD') AS hasta
          FROM (SELECT ($1::timestamptz AT TIME ZONE $2)::date AS dia) AS calendario`,
          [instante, zona]);
        assert.deepEqual(periodoInicial(new Date(instante), zona), esperado, zona + ' ' + instante);
      }
    }
  });

  await t.test('Cobertura usa el día salvadoreño y excluye cupos cancelados', async coverage => {
    const cargo = await db.query(
      "INSERT INTO sigpmat.cargos(nombre,categoria) VALUES ('QA Reportes','medico') RETURNING id_cargo");
    const area = await db.query('SELECT id_departamento FROM sigpmat.departamentos WHERE codigo=$1',
      [departamento.codigo]);
    const areaId = area.rows[0].id_departamento;
    for (const [start, status, slots] of [
      ['2028-02-29 00:00-06', 'abierto', 2],
      ['2028-02-29 12:00-06', 'cancelado', 4],
      ['2028-02-29 23:00-06', 'abierto', 1],
      ['2028-03-01 00:00-06', 'abierto', 8]
    ]) {
      const shift = await db.query(
        `INSERT INTO sigpmat.turnos(id_departamento,tipo_turno,inicio_at,fin_at,creado_por,estado)
         VALUES ($4,'mixto',$1::timestamptz,$1::timestamptz + interval '6 hours',$2,$3) RETURNING id_turno`,
        [start, adminUser.rows[0].id_usuario, status, areaId]);
      await db.query(
        'INSERT INTO sigpmat.requerimientos_turno(id_turno,id_cargo,cupos_requeridos) VALUES ($1,$2,$3)',
        [shift.rows[0].id_turno, cargo.rows[0].id_cargo, slots]);
    }
    const employee = await db.query(
      `INSERT INTO sigpmat.empleados(codigo_empleado,nombres,apellidos,id_cargo,estado_vinculo)
       VALUES ('QA-E1','Persona','Ficticia',$1,'activo') RETURNING id_empleado`, [cargo.rows[0].id_cargo]);
    const assigned = await db.query(
      `INSERT INTO sigpmat.asignaciones_turno(id_requerimiento,id_empleado,origen,estado,asignado_por)
       SELECT id_requerimiento,$1,'manual','asignada',$2 FROM sigpmat.requerimientos_turno
       WHERE id_cargo=$3 AND cupos_requeridos=2`,
      [employee.rows[0].id_empleado, adminUser.rows[0].id_usuario, cargo.rows[0].id_cargo]);
    assert.equal(assigned.rowCount, 1);
    const visitor = await request('auth/login', 200, undefined, { nombre_usuario: carnet, contrasena });
    const result = await request(report('2028-02-29'), 200, visitor.access_token);
    const totals = { turnos: 3, abiertos: 2, cancelados: 1, cupos: 3, cubiertos: 1, faltantes: 2 };
    assert.equal(result.porcentaje, 33);
    assert.deepEqual(result.totales, totals);
    assert.deepEqual(result.departamentos, [{
      id_departamento: areaId, departamento: departamento.nombre, ...totals
    }]);
    const nextDay = await request(report('2028-03-01'), 200, admin);
    assert.equal(nextDay.totales.cupos, 8);
    assert.equal(nextDay.totales.turnos, 1);

    await coverage.test('La API y el CSV ponderan los cupos de tres áreas y excluyen los cancelados', async () => {
      const { rows: areas } = await db.query(
        `INSERT INTO sigpmat.departamentos(codigo,nombre)
         VALUES ('QA03','Pediatría'),('QA04','Consulta') RETURNING codigo,id_departamento`);
      const ids = Object.fromEntries(areas.map(a => [a.codigo, a.id_departamento]));
      for (const [codigo, estado, cupos] of [['QA03', 'abierto', 7], ['QA04', 'cancelado', 9]]) {
        const { rows: [turno] } = await db.query(
          `INSERT INTO sigpmat.turnos(id_departamento,tipo_turno,inicio_at,fin_at,creado_por,estado)
           VALUES ($1,'diurno','2028-02-29 08:00-06','2028-02-29 16:00-06',$2,$3) RETURNING id_turno`,
          [ids[codigo], adminUser.rows[0].id_usuario, estado]);
        const { rows: [req] } = await db.query(
          `INSERT INTO sigpmat.requerimientos_turno(id_turno,id_cargo,cupos_requeridos)
           VALUES ($1,$2,$3) RETURNING id_requerimiento`,
          [turno.id_turno, cargo.rows[0].id_cargo, cupos]);
        if (estado === 'cancelado') continue;
        await db.query(
          `WITH personal AS (
             INSERT INTO sigpmat.empleados(codigo_empleado,nombres,apellidos,id_cargo,estado_vinculo)
             SELECT 'QA-PED-' || n,'Persona','Ficticia',$1,'activo' FROM generate_series(1,5) AS n
             RETURNING id_empleado
           )
           INSERT INTO sigpmat.asignaciones_turno(id_requerimiento,id_empleado,origen,estado,asignado_por)
           SELECT $2,id_empleado,'manual','confirmada',$3 FROM personal`,
          [cargo.rows[0].id_cargo, req.id_requerimiento, adminUser.rows[0].id_usuario]);
      }
      const combined = await request(report('2028-02-29'), 200, visitor.access_token);
      assert.deepEqual(combined.totales,
        { turnos: 5, abiertos: 3, cancelados: 2, cupos: 10, cubiertos: 6, faltantes: 4 });
      assert.equal(combined.porcentaje, 60);
      const lines = generarCsv(combined).split('\r\n');
      assert.equal(lines.pop(), '"TOTAL";"5";"3";"2";"10";"6";"4";"60"');
      assert.deepEqual(lines.slice(1).sort(), [
        '"Departamento de prueba";"3";"2";"1";"3";"1";"2";"33"',
        '"Pediatría";"1";"1";"0";"7";"5";"2";"71"',
        '"Consulta";"1";"0";"1";"0";"0";"0";"0"'
      ].sort());
    });
  });

  const previous = process.env.JWT_SECRET;
  process.env.JWT_SECRET = testSecret;
  const { crearPropuesta } = await import('../../dist/aura/propuestas.js').finally(() => {
    if (previous === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previous;
  });
  await t.test('Dos confirmaciones simultáneas de una propuesta AURA crean un único turno', async () => {
    const area = await db.query('SELECT id_departamento FROM sigpmat.departamentos WHERE codigo=$1',
      [departamento.codigo]);
    const cargo = await db.query(
      "INSERT INTO sigpmat.cargos(nombre,categoria) VALUES ('QA AURA','medico') RETURNING id_cargo");
    const datos = {
      id_departamento: area.rows[0].id_departamento, id_cargo: cargo.rows[0].id_cargo,
      tipo_turno: 'diurno', inicio_at: '2030-04-10T08:00:00-06:00', fin_at: '2030-04-10T16:00:00-06:00',
      cupos_requeridos: 2, prioridad: 'normal'
    };
    const totalTurnos = () => count('SELECT count(*)::int AS n FROM sigpmat.turnos');
    const inicial = await totalTurnos();
    const { ticket } = crearPropuesta(adminUser.rows[0].id_usuario, 'crear_turno', '/api/turnos',
      datos, 'Turno de prueba');
    const ruta = '/api/aura/ejecutar';
    const confirmations = [await confirm(ruta), await confirm(ruta)];
    assert.notEqual(confirmations[0], confirmations[1]);
    assert.equal(await totalTurnos(), inicial);
    const responses = await Promise.all(confirmations.map(confirmation => fetch(base + 'aura/ejecutar', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(4000),
      headers: { authorization: 'Bearer ' + admin, 'content-type': 'application/json',
        'x-sigpmat-confirmacion': confirmation },
      body: JSON.stringify({ ticket })
    })));
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
    for (const response of responses) {
      const body = await response.json();
      if (response.ok) assert.equal(body.ejecutado, true);
      else assert.match(body.error, /ya fue procesada/);
    }
    const result = await db.query(
      'SELECT cupos_requeridos FROM sigpmat.requerimientos_turno WHERE id_cargo=$1', [datos.id_cargo]);
    assert.equal(await totalTurnos(), inicial + 1);
    assert.deepEqual(result.rows, [{ cupos_requeridos: 2 }]);
  });

  // Nueva instancia para aislar los límites por minuto sin modificar las políticas.
  await stopApi();
  await t.test('Días civiles de Madrid con cambio de horario', async () => {
    for (const [day, hours] of [['2028-03-26', 23], ['2028-10-29', 25]]) {
      const { rows: [r] } = await db.query(`
        SELECT extract(epoch FROM (
          (($1::date + 1)::timestamp AT TIME ZONE 'Europe/Madrid') -
          ($1::date::timestamp AT TIME ZONE 'Europe/Madrid')
        )) / 3600 AS hours`, [day]);
      assert.equal(Number(r.hours), hours);
    }
  });

  // El turno comienza el 31 a las 21:00 en El Salvador, ya 1 de enero en UTC.
  const year = new Date().getUTCFullYear() + 2;
  const last = year + '-12-31';
  const first = (year + 1) + '-01-01';
  for (const [index, zone] of ['UTC', 'America/El_Salvador'].entries()) {
    await t.test('Vigencia de especialidad y fin exclusivo con sesión ' + zone, async () => {
      const stop = await startApi(zone);
      try {
        const one = async (sql, args) => (await db.query(sql, args)).rows[0];
        const { id_departamento } = await one(
          'SELECT id_departamento FROM sigpmat.departamentos WHERE codigo=$1', [departamento.codigo]);
        const { id_cargo } = await one(
          "INSERT INTO sigpmat.cargos(nombre,categoria) VALUES ($1,'medico') RETURNING id_cargo",
          ['Calendario ' + index]);
        const { id_especialidad } = await one(
          'INSERT INTO sigpmat.especialidades(codigo,nombre) VALUES ($1,$2) RETURNING id_especialidad',
          ['CAL' + index, 'Especialidad ' + index]);
        const employee = async (suffix, day) => {
          const { id_empleado } = await one(
            `INSERT INTO sigpmat.empleados(codigo_empleado,nombres,apellidos,id_cargo,estado_vinculo)
             VALUES ($1,'Persona','Ficticia',$2,'activo') RETURNING id_empleado`,
            ['CAL-' + index + suffix, id_cargo]);
          await db.query(
            'INSERT INTO sigpmat.empleado_departamento(id_empleado,id_departamento,fecha_inicio) VALUES ($1,$2,$3)',
            [id_empleado, id_departamento, last]);
          await db.query(
            `INSERT INTO sigpmat.empleado_especialidad
             (id_empleado,id_especialidad,fecha_acreditacion,vigente_desde,vigente_hasta)
             VALUES ($1,$2,$3,$3,$3)`, [id_empleado, id_especialidad, day]);
          return id_empleado;
        };
        const current = await employee('A', last);
        const future = await employee('B', first);
        for (const crosses of [true, false]) {
          const { id_turno } = await one(
            `INSERT INTO sigpmat.turnos(id_departamento,tipo_turno,inicio_at,fin_at,creado_por,estado)
             VALUES ($1,'mixto',$2,$3,$4,'abierto') RETURNING id_turno`,
            [id_departamento, last + ' 21:00-06', first + (crosses ? ' 01:00-06' : ' 00:00-06'),
              adminUser.rows[0].id_usuario]);
          const { id_requerimiento } = await one(
            `INSERT INTO sigpmat.requerimientos_turno(id_turno,id_cargo,id_especialidad,cupos_requeridos)
             VALUES ($1,$2,$3,1) RETURNING id_requerimiento`, [id_turno, id_cargo, id_especialidad]);
          const path = 'turnos/' + id_turno;
          const suggestions = await request(path + '/sugerencias', 200, admin);
          assert.deepEqual(suggestions.requerimientos[0].candidatos.map(c => c.id_empleado),
            crosses ? [] : [current]);
          const assign = async (id_empleado, status) => request(path + '/asignaciones', status, admin,
            { id_requerimiento, id_empleado }, await confirm('/api/' + path + '/asignaciones'));
          if (!crosses) {
            await assign(future, 409);
            // La confirmación de una propuesta tampoco puede omitir la vigencia.
            const { ticket } = crearPropuesta(adminUser.rows[0].id_usuario, 'asignar_empleado',
              '/api/' + path + '/asignaciones', { id_requerimiento, id_empleado: future }, 'Ensayo de vigencia');
            const denied = await request('aura/ejecutar', 409, admin, { ticket },
              await confirm('/api/aura/ejecutar'));
            assert.equal(denied.codigo, 'AURA_OPERACION_RECHAZADA');
            assert.match(denied.error, /especialidad/);
          }
          await assign(current, crosses ? 409 : 201);
          const saved = await db.query(
            'SELECT id_empleado FROM sigpmat.asignaciones_turno WHERE id_requerimiento=$1', [id_requerimiento]);
          assert.deepEqual(saved.rows, crosses ? [] : [{ id_empleado: current }]);
        }
      } finally {
        await stop();
      }
    });
  }

  await t.test('La jefatura vigente se determina por el día de El Salvador', () =>
    comprobarJefatura({ db, request, startApi, actor: adminUser.rows[0].id_usuario }));

  const stopPersonal = await startApi();
  await t.test('AURA exige autorización para dar de alta y asignar personal', async t => {
    const { rows: [area] } = await db.query(
      'SELECT id_departamento FROM sigpmat.departamentos WHERE codigo=$1', [departamento.codigo]);
    const { rows: [cargo] } = await db.query(
      "INSERT INTO sigpmat.cargos(nombre,categoria) VALUES ('QA Personal','medico') RETURNING id_cargo");
    const user = adminUser.rows[0].id_usuario;
    const datos = { ...area, ...cargo, codigo_empleado: 'QA-P54', nombres: 'Persona', apellidos: 'Prueba' };
    const alta = crearPropuesta(user, 'crear_empleado', '/api/empleados', datos, 'Alta de ensayo');
    const execute = async (proposal, status) => request('aura/ejecutar', status, admin,
      { ticket: proposal.ticket }, await confirm('/api/aura/ejecutar'));
    const empleados = () => db.query('SELECT id_empleado FROM sigpmat.empleados WHERE codigo_empleado=$1',
      [datos.codigo_empleado]);
    await request('aura/ejecutar', 428, admin, { ticket: alta.ticket });
    assert.equal((await empleados()).rowCount, 0);
    assert.equal((await execute(alta, 200)).tipo, 'crear_empleado');
    assert.match((await execute(alta, 409)).error, /ya fue procesada/);
    const result = await empleados();
    assert.equal(result.rowCount, 1);
    const { id_empleado } = result.rows[0];
    const { rows: [shift] } = await db.query(
      `INSERT INTO sigpmat.turnos(id_departamento,tipo_turno,inicio_at,fin_at,creado_por,estado)
       VALUES ($1,'diurno',now()+interval '7 days',now()+interval '7 days 8 hours',$2,'abierto')
       RETURNING id_turno`, [area.id_departamento, user]);
    const { rows: [slot] } = await db.query(
      `INSERT INTO sigpmat.requerimientos_turno(id_turno,id_cargo,cupos_requeridos)
       VALUES ($1,$2,1) RETURNING id_requerimiento`, [shift.id_turno, cargo.id_cargo]);
    const asignar = crearPropuesta(user, 'asignar_empleado', '/api/turnos/' + shift.id_turno + '/asignaciones',
      { ...slot, id_empleado }, 'Asignación de ensayo');
    const assignments = () => db.query(
      'SELECT id_empleado, asignado_por FROM sigpmat.asignaciones_turno WHERE id_requerimiento=$1',
      [slot.id_requerimiento]);
    await request('aura/ejecutar', 428, admin, { ticket: asignar.ticket });
    assert.equal((await assignments()).rowCount, 0);
    assert.equal((await execute(asignar, 200)).tipo, 'asignar_empleado');
    const expected = [{ id_empleado, asignado_por: user }];
    assert.deepEqual((await assignments()).rows, expected);
    await stopPersonal();
    await startApi();
    const replay = await execute(asignar, 409);
    assert.match(replay.error, /ya fue procesada/);
    assert.deepEqual((await assignments()).rows, expected);

    await t.test('Una propuesta válida deja de ser ejecutable si se cancela el turno', async () => {
      const { rows: [future] } = await db.query(
        `INSERT INTO sigpmat.turnos(id_departamento,tipo_turno,inicio_at,fin_at,creado_por,estado)
         VALUES ($1,'diurno',now()+interval '12 days',now()+interval '12 days 8 hours',$2,'abierto')
         RETURNING id_turno`, [area.id_departamento, user]);
      const { rows: [opening] } = await db.query(
        `INSERT INTO sigpmat.requerimientos_turno(id_turno,id_cargo,cupos_requeridos)
         VALUES ($1,$2,1) RETURNING id_requerimiento`, [future.id_turno, cargo.id_cargo]);
      const pending = crearPropuesta(user, 'asignar_empleado', '/api/turnos/' + future.id_turno + '/asignaciones',
        { ...opening, id_empleado }, 'Asignación de ensayo');
      await db.query("UPDATE sigpmat.turnos SET estado='cancelado' WHERE id_turno=$1", [future.id_turno]);
      const rejected = await execute(pending, 409);
      assert.equal(rejected.codigo, 'AURA_OPERACION_RECHAZADA');
      assert.equal(rejected.error, 'El turno no está abierto');
      const state = await db.query(
        `SELECT t.estado, count(a.id_asignacion)::int AS activas
           FROM sigpmat.turnos t JOIN sigpmat.requerimientos_turno r USING (id_turno)
           LEFT JOIN sigpmat.asignaciones_turno a ON a.id_requerimiento=r.id_requerimiento
             AND a.estado IN ('asignada','confirmada')
           WHERE t.id_turno=$1 GROUP BY t.estado`, [future.id_turno]);
      assert.deepEqual(state.rows, [{ estado: 'cancelado', activas: 0 }]);
    });
  });
});
