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

test('Reconoce contactos con prefijo salvadoreño y credenciales en texto estructurado', () => {
  for (const dato of [
    '+503 0000 0000', '+50300000000', 'teléfono: 00000000', 'DUI 000000000',
    'contraseña = ejemplo', '{"apiKey":"ejemplo"}', 'demo＠example.invalid',
    'demo@exam\u200bple.invalid', 'PGPASSWORD=ejemplo', 'GROQ_API_KEY=ejemplo'
  ]) assert.equal(datosSensibles(dato), true, dato);
  for (const texto of ['Turno 12345678', '2027-12-15', '¿Cómo actualizo mi teléfono?',
    'De 08:00 a 16:00', '¿Dónde cambio mi API key?']) {
    assert.equal(datosSensibles(texto), false, texto);
  }
});

test('La proyección de herramientas omite campos de contacto y sus variantes', () => {
  const fila = { correo_contacto: 'privado', correoContacto: 'privado',
    'Teléfono-Emergencia': 'privado', accessToken: 'privado', 'API Key': 'privado',
    foto_data_url: 'privado', fotoBase64: 'privado', token_hash: 'privado',
    contrasenaTemporal: 'privado', nueva_contrasena: 'privado', confirmacion: 'privado',
    numeroRegistroProfesional: 'privado', id_empleado: '12', cupos: 3 };
  assert.deepEqual(JSON.parse(salidaParaModelo({ filas: [fila] })),
    { filas: [{ id_empleado: '12', cupos: 3 }] });
  assert.equal(fila.correo_contacto, 'privado');
});
