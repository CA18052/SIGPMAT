import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Pool } from 'pg';
import { comprobarRol } from '../src/rol-db.js';

for (const [valor, esperado] of [[true, 'coincide'], [false, 'distinto'], [null, 'indeterminado']] as const) {
  test('Diagnóstico de rol con resultado ' + String(valor), async () => {
    const query = async () => ({ rows: [{ coincide: valor }] });
    assert.equal(await comprobarRol({ query } as unknown as Pick<Pool, 'query'>), esperado);
  });
}

test('El diagnóstico omite detalles del error de conexión', async () => {
  const query = async (): Promise<never> => { throw new Error('ejemplo privado'); };
  assert.equal(await comprobarRol({ query } as unknown as Pick<Pool, 'query'>), 'indeterminado');
});
