import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { test } from 'node:test';
import pg from 'pg';

test('Dos conexiones compiten por la última plaza en READ COMMITTED', { timeout: 30000 }, async () => {
  const { TEST_PGPORT, TEST_PGPASSWORD } = process.env;
  assert.ok(TEST_PGPASSWORD && /^[1-9]\d{0,4}$/.test(TEST_PGPORT) && Number(TEST_PGPORT) <= 65535);
  const clients = Array.from({ length: 3 }, () => new pg.Client({
    host: '127.0.0.1', port: Number(TEST_PGPORT), database: 'sigpmat_ci',
    user: 'sigpmat_app', password: TEST_PGPASSWORD, connectionTimeoutMillis: 3000,
    statement_timeout: 8000, idle_in_transaction_session_timeout: 12000
  }));
  const [observer, first, second] = clients;
  try {
    for (const client of clients) await client.connect();
    // Datos propios en el clúster desechable, independientes del ensayo de visitante.
    const { rows: [slot] } = await observer.query(`
      WITH area AS (
        INSERT INTO sigpmat.departamentos(codigo,nombre) VALUES ('QA44','Área de concurrencia')
        RETURNING id_departamento
      ), cargo AS (
        INSERT INTO sigpmat.cargos(nombre,categoria) VALUES ('QA Concurrencia','medico')
        RETURNING id_cargo
      ), actor AS (
        INSERT INTO sigpmat.usuarios(nombre_usuario,correo_institucional,contrasena_hash)
        VALUES ('qa.plaza','plaza@example.invalid',repeat('x',100)) RETURNING id_usuario
      ), turno AS (
        INSERT INTO sigpmat.turnos(id_departamento,tipo_turno,inicio_at,fin_at,creado_por,estado)
        SELECT id_departamento,'diurno',now()+interval '10 days',now()+interval '10 days 8 hours',
               id_usuario,'abierto' FROM area,actor RETURNING id_turno,creado_por
      )
      INSERT INTO sigpmat.requerimientos_turno(id_turno,id_cargo,cupos_requeridos)
      SELECT id_turno,id_cargo,1 FROM turno,cargo
      RETURNING id_requerimiento,id_cargo,(SELECT creado_por FROM turno) AS actor`);
    const { rows: candidates } = await observer.query(`
      INSERT INTO sigpmat.empleados(codigo_empleado,nombres,apellidos,id_cargo,estado_vinculo)
      SELECT codigo,'Persona','Ficticia',$1,'activo' FROM (VALUES ('QA44-A'),('QA44-B')) AS e(codigo)
      RETURNING id_empleado`, [slot.id_cargo]);
    const assign = (client, employee) => client.query(`
      INSERT INTO sigpmat.asignaciones_turno(id_requerimiento,id_empleado,origen,estado,asignado_por)
      VALUES ($1,$2,'manual','asignada',$3)`, [slot.id_requerimiento, employee.id_empleado, slot.actor]);

    const begin = 'BEGIN ISOLATION LEVEL READ COMMITTED';
    for (const candidate of candidates) {
      await observer.query(begin);
      assert.equal((await assign(observer, candidate)).rowCount, 1);
      await observer.query('ROLLBACK');
    }

    await first.query(begin);
    await second.query(begin);
    assert.equal((await assign(first, candidates[0])).rowCount, 1);
    const pending = assign(second, candidates[1]).then(() => null, error => error);
    // Confirmar el bloqueo real antes de liberar la primera conexión.
    const deadline = performance.now() + 4000;
    for (;;) {
      const { rows: [state] } = await observer.query(
        'SELECT $1::int = ANY(pg_blocking_pids($2::int)) AS waiting',
        [first.processID, second.processID]);
      if (state.waiting) break;
      assert.ok(performance.now() < deadline, 'No se observó el bloqueo de la segunda operación');
    }
    await first.query('COMMIT');
    const rejection = await pending;
    assert.equal(rejection?.code, '23514');
    assert.equal(rejection.message, 'SIGPMAT: cupos completos');
    await second.query('ROLLBACK');
    const active = await observer.query(`
      SELECT id_empleado FROM sigpmat.asignaciones_turno
      WHERE id_requerimiento=$1 AND estado IN ('asignada','confirmada')`, [slot.id_requerimiento]);
    assert.deepEqual(active.rows, [candidates[0]]);
  } finally {
    // Al cerrar cada sesión PostgreSQL revierte cualquier transacción pendiente.
    await Promise.all(clients.map(client => client.end()));
  }
});
