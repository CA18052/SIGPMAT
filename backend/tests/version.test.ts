import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const load = createRequire(import.meta.url);
const { version } = load('../package.json');

test('Los dos paquetes privados y sus lockfiles identifican la misma versión', () => {
  const number = '(0|[1-9][0-9]*)';
  assert.match(version, new RegExp('^' + [number, number, number].join('[.]') + '(-(dev|rc)[.]' + number + ')?$'));
  for (const name of ['backend', 'frontend']) {
    const pkg = load(`../../${name}/package.json`);
    const lock = load(`../../${name}/package-lock.json`);
    assert.equal(pkg.private, true, name);
    assert.equal(pkg.version, version, name);
    assert.equal(lock.version, version, name);
    assert.equal(lock.packages[''].version, version, name);
  }
});
