import test from 'node:test';
import assert from 'node:assert/strict';
import { generarCsv } from '../src/cobertura.ts';

const vacio = { turnos: 0, abiertos: 0, cancelados: 0, cupos: 0, cubiertos: 0, faltantes: 0 };
const datos = { turnos: 4, abiertos: 3, cancelados: 1, cupos: 3, cubiertos: 1, faltantes: 2 };
const reporte = {
  desde: '2026-12-01', hasta: '2026-12-02', nota: '', porcentaje: 33, totales: datos,
  departamentos: [
    { ...vacio, id_departamento: '1', departamento: 'Sin plazas' },
    { ...datos, id_departamento: '2', departamento: 'Cirugía; "Norte"' }
  ]
};

test('CSV de ocho columnas con BOM, CRLF, comillas y cobertura redondeada', () => {
  const csv = generarCsv(reporte);
  assert.deepEqual([...Buffer.from(csv).subarray(0, 3)], [239, 187, 191]);
  assert.equal(csv.slice(1), [
    '"Departamento";"Turnos registrados";"Abiertos";"Cancelados";"Cupos requeridos";"Personal asignado";"Cupos sin cubrir";"Cobertura (%)"',
    '"Sin plazas";"0";"0";"0";"0";"0";"0";"0"',
    '"Cirugía; ""Norte""";"4";"3";"1";"3";"1";"2";"33"',
    '"TOTAL";"4";"3";"1";"3";"1";"2";"33"'
  ].join('\r\n'));
});

test('El total procede del reporte incluso sin filas de detalle', () => {
  const csv = generarCsv({ ...reporte, departamentos: [] });
  assert.equal(csv.split('\r\n').length, 2);
  assert.equal(csv.split('\r\n')[1], '"TOTAL";"4";"3";"1";"3";"1";"2";"33"');
});

test('Los nombres con prefijo de fórmula reciben un apóstrofo antes de los espacios', () => {
  for (const signo of ['=', '+', '-', '@']) {
    for (const espacio of ['', '  ', '\t']) {
      const departamento = espacio + signo + '1+2';
      const csv = generarCsv({ ...reporte, departamentos: [{ ...reporte.departamentos[0], departamento }] });
      assert.ok(csv.split('\r\n')[1].startsWith(`"'${departamento}";`));
    }
  }
});
