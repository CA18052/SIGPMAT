import test from 'node:test';
import assert from 'node:assert/strict';
import { horarioInicial, instanteTurno, localFecha } from '../src/horarioTurnos.ts';

test('Mañana se calcula desde el día salvadoreño, incluso en año bisiesto', () => {
  for (const [ahora, dia] of [
    ['2028-02-29T05:59:59Z', '2028-02-29'],
    ['2028-02-29T06:00:00Z', '2028-03-01'],
    ['2029-01-01T03:00:00Z', '2029-01-01']
  ]) {
    assert.deepEqual(horarioInicial(new Date(ahora)), {
      inicio_at: dia + 'T08:00', fin_at: dia + 'T16:00'
    });
  }
});

test('Fecha institucional y UTC conservan el instante al editar', () => {
  for (const [utc, local] of [
    ['2029-01-01T05:59:00.000Z', '2028-12-31T23:59'],
    ['2029-01-01T06:00:00.000Z', '2029-01-01T00:00'],
    ['2029-01-01T06:00:00.125Z', '2029-01-01T00:00:00.125'],
    ['2029-01-01T06:00:30.000Z', '2029-01-01T00:00:30']
  ]) {
    assert.equal(localFecha(new Date(utc)), local);
    assert.equal(instanteTurno(local).toISOString(), utc);
  }
});
