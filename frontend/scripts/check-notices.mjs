import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  .replaceAll('\r\n', '\n').trim();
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
