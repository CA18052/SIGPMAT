#!/usr/bin/env bash
set -euo pipefail
umask 077

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PSQL="/opt/homebrew/opt/postgresql@18/bin/psql"

if [[ ! -x "$PSQL" ]]; then
  echo 'No se encontró psql de PostgreSQL 18 en Homebrew.' >&2
  exit 1
fi
if [[ ! -d "$RAIZ/backend/node_modules" ]]; then
  echo 'Primero ejecuta npm ci en la carpeta backend del repositorio.' >&2
  exit 1
fi

echo 'Configuración de Neon para la demostración de SIGPMAT'
echo 'Crea un proyecto Neon nuevo con base neondb.'
echo 'Crea sigpmat_app por SQL sin permisos administrativos. Consulta docs/ACCESOS.md.'
echo 'Copia las conexiones DIRECTAS (sin pooler). No compartas esas direcciones.'
echo
read -r -s -p 'Conexión del propietario de Neon (oculta): ' NEON_OWNER_URL
printf '\n'
read -r -s -p 'Conexión de sigpmat_app (oculta): ' NEON_APP_URL
printf '\n'

# Las URL nunca se pasan como argumentos del proceso ni se imprimen.
if ! NEON_OWNER_URL="$NEON_OWNER_URL" NEON_APP_URL="$NEON_APP_URL" node -e '
  try {
    const owner = new URL(process.env.NEON_OWNER_URL);
    const app = new URL(process.env.NEON_APP_URL);
    for (const u of [owner, app]) {
      if (!["postgres:", "postgresql:"].includes(u.protocol) ||
          !u.hostname.endsWith(".neon.tech") || u.hostname.includes("-pooler.") ||
          !u.username || !decodeURIComponent(u.password) || u.pathname !== "/neondb") process.exit(1);
    }
    if (owner.host !== app.host || decodeURIComponent(app.username) !== "sigpmat_app" ||
        decodeURIComponent(owner.username) === "sigpmat_app") process.exit(1);
  } catch { process.exit(1); }
'; then
  echo 'Usa el mismo endpoint directo de Neon, base neondb, como propietario y sigpmat_app.' >&2
  exit 1
fi

psql_neon() {
  local conexion="$1"
  shift
  NEON_URI="$conexion" node -e '
    const u = new URL(process.env.NEON_URI);
    const { spawnSync } = require("node:child_process");
    const env = {
      PATH: process.env.PATH, PGHOST: u.hostname, PGPORT: u.port || "5432",
      PGDATABASE: "neondb", PGUSER: decodeURIComponent(u.username),
      PGPASSWORD: decodeURIComponent(u.password), PGSSLMODE: "verify-full",
      PGSSLROOTCERT: "system", PGCONNECT_TIMEOUT: "15", PGCLIENTENCODING: "UTF8"
    };
    const result = spawnSync(process.argv[1], process.argv.slice(2), { env, stdio: "inherit" });
    process.exit(result.status ?? 1);
  ' "$PSQL" -X -v ON_ERROR_STOP=1 --no-password "$@"
}

run_sql() {
  local titulo="$1" conexion="$2" archivo="$3"
  echo
  echo "===== $titulo ====="
  psql_neon "$conexion" \
    --file="$RAIZ/$archivo" --pset=pager=off
}

echo 'IMPORTANTE: los comandos que siguen modifican exclusivamente tu base Neon nueva.'
echo 'No se usarán credenciales ni datos del PostgreSQL local.'
if ! control=$(psql_neon "$NEON_APP_URL" -qAt -f "$RAIZ/database/neon/verificar_rol.sql") ||
   [[ "$control" != t ]]; then
  echo 'Revisa la conexión y los privilegios de sigpmat_app. No se inició la migración.' >&2
  exit 1
fi
run_sql 'Esquema y tablas' "$NEON_OWNER_URL" 'database/neon/01_estructura.sql'
run_sql 'Permisos de la aplicación' "$NEON_OWNER_URL" 'database/neon/02_permisos.sql'
run_sql 'Roles de SIGPMAT' "$NEON_OWNER_URL" 'database/sql/03_roles_iniciales.sql'
run_sql 'Reglas operativas' "$NEON_OWNER_URL" 'database/sql/06_reglas_negocio_sigpmat.sql'
run_sql 'Servicios y personal ficticio' "$NEON_APP_URL" 'database/neon/03_datos_demostracion.sql'

echo
echo '===== Comprobando estructura ====='
psql_neon "$NEON_APP_URL" \
  --command="SELECT COUNT(*) AS tablas FROM information_schema.tables WHERE table_schema='sigpmat' AND table_type='BASE TABLE'"

echo
echo '===== Preparando acceso de demostración ====='
echo 'Introduce dos contraseñas diferentes. No se mostrarán en pantalla.'
(
  cd "$RAIZ/backend"
  DATABASE_URL="$NEON_APP_URL" CREAR_CUENTAS_DEMO=SI \
    npm run bootstrap:neon
)

unset NEON_OWNER_URL NEON_APP_URL
echo
echo 'Instalación Neon finalizada. Las contraseñas no se enviaron a GitHub.'
echo 'Siguiente paso: configurar el servicio gratuito en Render.'
