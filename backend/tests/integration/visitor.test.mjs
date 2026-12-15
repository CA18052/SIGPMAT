import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import pg from 'pg';

// Only the disposable local database prepared by the integration job.
test('Visitante de lectura en PostgreSQL', { timeout: 30000 }, async t => {
  const { TEST_PGPORT: port, TEST_PGPASSWORD: password } = process.env;
  assert.ok(port && password, 'Se requiere una instancia local de pruebas aislada');
  const db = new pg.Client({
    host: '127.0.0.1', port: Number(port), database: 'sigpmat_ci',
    user: 'sigpmat_app', password, connectionTimeoutMillis: 3000
  });
  await db.connect();
  t.after(() => db.end());
  const count = async sql => (await db.query(sql)).rows[0].n;
  assert.equal(await count('SELECT count(*)::int AS n FROM sigpmat.usuarios'), 0,
    'La base de pruebas debe estar vacía');
  assert.equal(await count("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='sigpmat' AND table_type='BASE TABLE'"), 26);

  // No inherited dotenv file, provider keys or production connection string.
  const cwd = await mkdtemp(join(tmpdir(), 'sigpmat-test-'));
  const api = spawn(process.execPath, [fileURLToPath(new URL('../../dist/server.js', import.meta.url))], {
    cwd, stdio: ['ignore', 'ignore', 'inherit'],
    env: {
      NODE_ENV: 'test', PORT: '30594', PGHOST: '127.0.0.1', PGPORT: port,
      PGDATABASE: 'sigpmat_ci', PGUSER: 'sigpmat_app', PGPASSWORD: password,
      JWT_SECRET: randomBytes(48).toString('hex')
    }
  });
  t.after(async () => {
    if (api.exitCode === null && api.signalCode === null) {
      const exited = once(api, 'exit');
      api.kill();
      await exited;
    }
    await rm(cwd, { recursive: true, force: true });
  });
  const base = 'http://127.0.0.1:30594/api/';
  for (let attempt = 0; attempt < 100; attempt++) {
    assert.equal(api.exitCode, null, 'La API no pudo iniciarse');
    const response = await fetch(base + 'health', { signal: AbortSignal.timeout(1000) }).catch(() => null);
    if (response?.ok && (await response.json()).service === 'SIGPMAT API') break;
    if (attempt === 99) assert.fail('La API no respondió a tiempo');
    await delay(100);
  }
  async function request(path, expected, token, body) {
    const response = await fetch(base + path, {
      method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(4000),
      headers: {
        ...(body && { 'content-type': 'application/json' }),
        ...(token && { authorization: 'Bearer ' + token })
      },
      body: JSON.stringify(body)
    });
    assert.equal(response.status, expected, path);
    return response.json();
  }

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
});
