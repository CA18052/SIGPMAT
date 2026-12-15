import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./paquete-fuentes.mjs', import.meta.url))

test('Empaquetado desde un repositorio temporal', t => {
  const root = mkdtempSync(join(tmpdir(), 'test-sigpmat-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const cwd = join(root, 'repo')
  mkdirSync(cwd)
  const env = { ...process.env, TMPDIR: root, TEMP: root, TMP: root }
  for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key]
  const git = (...args) => execFileSync('git', args, { cwd, env })
  const save = () => {
    git('add', '-f', '.')
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid',
      'commit', '--no-gpg-sign', '-qm', 'fixture')
  }
  const run = () => spawnSync(process.execPath, [script], { cwd, env, encoding: 'utf8' })
  const write = (path, value = 'fixture') => writeFileSync(join(cwd, path), value)
  git('init', '-q')
  for (const dir of ['backend', 'frontend', 'docs']) mkdirSync(join(cwd, dir))
  for (const path of ['LICENSE', 'SECURITY.md', 'AUTHORS.md', 'docs/CONFIGURACION_LOCAL.md', 'backend/.env.example']) write(path)
  const version = '0.7.0-dev.0'
  for (const dir of ['backend', 'frontend']) {
    write(dir + '/package.json', JSON.stringify({ version, private: true }))
    write(dir + '/package-lock.json', JSON.stringify({ version, packages: { '': { version } } }))
  }
  save()
  const first = JSON.parse(run().stdout)
  const zip = readFileSync(join(first.output, first.name + '.zip'))
  assert.equal(first.sha256, createHash('sha256').update(zip).digest('hex'))
  assert.ok(zip.subarray(0, 2).equals(Buffer.from('PK')))
  write('backend/.env')
  write('LICENSE', 'uncommitted')
  assert.equal(JSON.parse(run().stdout).sha256, first.sha256)
  for (const path of ['backend/.env', 'sample.dump', 'docs/private.pem', 'frontend/.env.local']) {
    write(path)
    save()
    const result = run()
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /Ruta excluida/)
    rmSync(join(cwd, path))
  }
  write('frontend/package.json', JSON.stringify({ version: '0.8.0', private: true }))
  save()
  assert.match(run().stderr, /Revisar los metadatos/)
  rmSync(join(cwd, 'LICENSE'))
  save()
  assert.match(run().stderr, /Falta LICENSE/)
})
