import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  .replaceAll('\r\n', '\n').trim();
assert.equal(read('dist/LICENSE.txt'), read('../LICENSE'), 'La licencia de SIGPMAT no coincide');
for (const dir of ['frontend', 'backend']) {
  const manifest = JSON.parse(read(`../${dir}/package.json`));
  const lock = JSON.parse(read(`../${dir}/package-lock.json`));
  assert.equal(manifest.license, 'Apache-2.0', dir);
  assert.equal(lock.packages[''].license, manifest.license, dir);
}
const sections = read('dist/THIRD-PARTY-NOTICES.txt').split(/^## /m);
for (const name of ['react', 'react-dom', 'scheduler']) {
  const { version, license } = JSON.parse(read(`node_modules/${name}/package.json`));
  const heading = `${name} - ${version} (${license})`;
  const section = sections.find(text => text.startsWith(heading + '\n'));
  assert.ok(section, `Aviso ausente para ${heading}`);
  const original = read(`node_modules/${name}/LICENSE`);
  assert.ok(original && section.includes(original), `Aviso incompleto para ${heading}`);
  console.log('OK', heading);
}
