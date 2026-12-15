import assert from 'node:assert/strict';
import test from 'node:test';
import { correoValido } from '../src/usuarios/correo.js';

test('Acepta identificadores internos, alias y subdominios', () => {
  for (const email of ['qa001@sigpmat.invalid', 'a.b+turnos@area.example.org', 'a@b.c']) {
    assert.equal(correoValido(email), true, email);
  }
});

test('Exige una sola arroba y un punto interior en el dominio', () => {
  for (const email of ['', 'a.b', '@b.c', 'a@', 'a@@b.c', 'a@b@c.d', 'a@b', 'a@.b', 'a@b.']) {
    assert.equal(correoValido(email), false, email);
  }
});

test('Rechaza espacios y saltos de línea', () => {
  for (const email of ['a b@c.d', 'a@b. c', 'a@b.c\n', 'a@b\u00a0.c']) {
    assert.equal(correoValido(email), false);
  }
});

test('Respeta el límite de 150 caracteres', () => {
  assert.equal(correoValido('a'.repeat(146) + '@b.c'), true);
  assert.equal(correoValido('a'.repeat(147) + '@b.c'), false);
});
