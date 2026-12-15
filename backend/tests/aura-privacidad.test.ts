import assert from 'node:assert/strict';
import { test } from 'node:test';
import { datosSensibles, salidaParaModelo } from '../src/aura/privacidad.js';

test('AURA reconoce datos de contacto y credenciales ficticias', () => {
  for (const campo of [
    '00000000-0', '0000-0000', 'demo@example.invalid',
    'gsk_' + 'x'.repeat(24), 'sk-' + 'x'.repeat(24), 'ghp_' + 'x'.repeat(24),
    'postgresql://example.invalid', 'Bearer ' + 'x'.repeat(18),
    'eyJabc.def.ghi', 'contraseña: ejemplo', 'JWT_SECRET=ejemplo'
  ]) assert.ok(datosSensibles(campo));
});

test('AURA permite fechas, horas, números de turno y preguntas sobre contraseñas', () => {
  assert.equal(datosSensibles('Turno 1234, 2027-01-25T09:00:00-06:00 en Cirugía'), false);
  assert.equal(datosSensibles('¿Cómo cambio mi contraseña?'), false);
});

test('La salida de herramientas omite datos privados anidados sin cambiar el objeto local', () => {
  const resultado = { filas: [{ id_turno: '7', correo: 'privado', DUI: 'privado',
    perfil: { foto_url: 'privada', token: 'privado', nota: 'demo@example.invalid' } }],
    ticket: 'solo para la interfaz', propuesta_preparada: true };
  const salida = JSON.parse(salidaParaModelo(resultado));
  assert.deepEqual(salida, { filas: [{ id_turno: '7', perfil: { nota: '[dato omitido]' } }],
    propuesta_preparada: true });
  assert.equal(resultado.ticket, 'solo para la interfaz');
});

test('La salida extensa se sustituye por JSON válido de tamaño limitado', () => {
  const json = salidaParaModelo({ texto: 'a'.repeat(11500) });
  assert.ok(json.length <= 11000);
  assert.match(JSON.parse(json).error, /Acota/);
});
