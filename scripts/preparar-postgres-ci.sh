#!/usr/bin/env bash
# Solo para un clúster desechable sin roles de SIGPMAT.
set -euo pipefail
: "${TEST_PGPORT:?Falta el puerto de PostgreSQL de pruebas}"
: "${TEST_PGPASSWORD:?Falta la contraseña de pruebas}"
: "${PGPASSWORD:?Falta la contraseña de la instancia temporal}"
export PGHOST=127.0.0.1 PGPORT="$TEST_PGPORT" PGUSER=postgres PGDATABASE=postgres
unset PGSERVICE PGHOSTADDR
export OWNER_PASSWORD="$(openssl rand -hex 32)"
psql -X -v ON_ERROR_STOP=1 <<'SQL'
\getenv owner_password OWNER_PASSWORD
\getenv app_password TEST_PGPASSWORD
BEGIN;
CREATE ROLE sigpmat_owner LOGIN PASSWORD :'owner_password';
CREATE ROLE sigpmat_app LOGIN PASSWORD :'app_password';
COMMIT;
CREATE DATABASE sigpmat_ci OWNER sigpmat_owner;
SQL
export PGUSER=sigpmat_owner PGDATABASE=sigpmat_ci PGPASSWORD="$OWNER_PASSWORD"
for step in 01 02 03 04 05 06 07 08 13 17 18 19; do
  psql -X -v ON_ERROR_STOP=1 -f database/sql/"$step"_*.sql
done
