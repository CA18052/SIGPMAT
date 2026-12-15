#!/usr/bin/env bash
# Run from the root of a trusted checkout. No remote database or API is used.
set -euo pipefail
command -v unzip >/dev/null || { echo 'Instala unzip para validar el ZIP.' >&2; exit 1; }
node --test scripts/paquete-fuentes.test.mjs
metadata=$(node scripts/paquete-fuentes.mjs)
printf '%s\n' "$metadata"
archive=$(node -e '
  const { output, name, sha256 } = JSON.parse(process.argv[1])
  const file = require("node:path").join(output, name + ".zip")
  const bytes = require("node:fs").readFileSync(file)
  const actual = require("node:crypto").createHash("sha256").update(bytes).digest("hex")
  require("node:assert/strict").equal(actual, sha256)
  process.stdout.write(file)
' "$metadata")
unzip -qt "$archive"
unzip -nq "$archive" -d "$(dirname "$archive")"
cd "${archive%.zip}"
test -s LICENSE
test -s SECURITY.md
for package in backend frontend
do
  npm --prefix "$package" ci
  npm --prefix "$package" run typecheck
  npm --prefix "$package" test
  npm --prefix "$package" run build
done
node frontend/scripts/check-notices.mjs
cmp LICENSE frontend/dist/LICENSE.txt
printf 'ZIP verificado / Verified ZIP: %s\n' "$archive"
