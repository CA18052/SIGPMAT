import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Package a single Git commit. Never walk the working directory.
const git = (...args) => execFileSync('git', args, { maxBuffer: 64 * 1024 * 1024 })
const commit = git('rev-parse', '--verify', 'HEAD^{commit}').toString().trim()
const files = new Set()
for (const entry of git('ls-tree', '-rz', commit).toString().split('\0')) {
  if (!entry) continue
  const match = /^100(?:644|755) blob [a-f0-9]+\t([a-zA-Z0-9_.\/-]+)$/.exec(entry)
  if (!match) throw new Error('Revisar tipo o nombre de archivo antes de distribuir')
  const path = match[1]
  const parts = path.toLowerCase().split('/')
  const blocked = parts.some(part =>
    ['.git', 'node_modules', 'dist', 'coverage', 'evidencias-privadas', '.npmrc', '.pgpass'].includes(part) ||
    part.startsWith('.env') || /\.(log|dump|backup|bak|pem|key|p12|pfx|sqlite3?|session|zip|tar|gz|tmp)$/.test(part))
  if (blocked && path !== 'backend/.env.example') throw new Error('Ruta excluida del paquete de fuentes')
  files.add(path)
}
for (const path of ['LICENSE', 'SECURITY.md', 'AUTHORS.md', 'docs/CONFIGURACION_LOCAL.md', 'backend/.env.example']) {
  if (!files.has(path)) throw new Error('Falta ' + path)
}
const json = path => JSON.parse(git('show', commit + ':' + path).toString())
const { version } = json('backend/package.json')
const number = '(0|[1-9][0-9]*)'
const format = new RegExp('^' + [number, number, number].join('[.]') + '(-(dev|rc)[.]' + number + ')?$')
if (typeof version !== 'string' || !format.test(version)) {
  throw new Error('Versión inválida')
}
for (const dir of ['backend', 'frontend']) {
  const pkg = json(dir + '/package.json')
  const lock = json(dir + '/package-lock.json')
  if (pkg.private !== true || [pkg.version, lock.version, lock.packages[''].version].some(v => v !== version)) {
    throw new Error('Revisar los metadatos de ' + dir)
  }
}
const name = 'SIGPMAT-' + version + '-' + commit.slice(0, 12)
const zip = git('archive', '--format=zip', '--prefix=' + name + '/', commit)
const sha256 = createHash('sha256').update(zip).digest('hex')
const output = mkdtempSync(join(tmpdir(), 'sigpmat-'))
writeFileSync(join(output, name + '.zip'), zip)
writeFileSync(join(output, name + '.zip.sha256'), sha256 + '  ' + name + '.zip\n')
console.log(JSON.stringify({ commit, version, files: files.size, output, name, sha256 }, null, 2))
