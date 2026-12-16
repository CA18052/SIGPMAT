#!/usr/bin/env bash
# Solo en el contenedor PostgreSQL desechable de CI. Nunca usa una URL.
set -euo pipefail
umask 077
unset PGHOSTADDR PGSERVICE PGSERVICEFILE PGPASSWORD PGOPTIONS
export PGHOST="${1:-/var/run/postgresql}" PGPORT=5432 PGDATABASE=postgres
case "$PGHOST" in /var/run/postgresql|127.0.0.1) ;; *) exit 2 ;; esac
dir=$(mktemp -d)
trap 'rm -rf -- "$dir"' EXIT

pg_dump -w -U sigpmat_owner -Fc -f "$dir/base.dump" sigpmat_ci
# Si el destino ya existe, createdb falla y no se intenta restaurar.
createdb -w -U postgres -O sigpmat_owner sigpmat_restore
pg_restore -w -U sigpmat_owner --exit-on-error --single-transaction \
  -d sigpmat_restore "$dir/base.dump"

for db in sigpmat_ci sigpmat_restore; do
  psql -X -w -At -v ON_ERROR_STOP=1 -U sigpmat_owner -d "$db" >"$dir/$db" <<'SQL'
SET TIME ZONE 'UTC';
SELECT format(
  'SELECT %L, count(*), sha256(convert_to(coalesce(string_agg(to_jsonb(t)::text, chr(10) ORDER BY to_jsonb(t)::text), %L), ''UTF8'')) FROM sigpmat.%I t',
  tablename, '', tablename)
FROM pg_tables WHERE schemaname = 'sigpmat' ORDER BY tablename
\gexec
SELECT sequencename, last_value FROM pg_sequences WHERE schemaname = 'sigpmat' ORDER BY 1;
SQL
done
cmp -s "$dir/sigpmat_ci" "$dir/sigpmat_restore"
result=$(psql -X -w -At -v ON_ERROR_STOP=1 -U sigpmat_app -d sigpmat_restore <<'SQL'
SELECT count(*) = 26 AND EXISTS (SELECT FROM sigpmat.usuarios)
  AND EXISTS (SELECT FROM sigpmat.turnos) AND EXISTS (SELECT FROM sigpmat.asignaciones_turno)
FROM information_schema.tables WHERE table_schema = 'sigpmat' AND table_type = 'BASE TABLE';
SQL
)
[[ "$result" == t ]]
echo 'OK PostgreSQL restore: 26 tables, row checksums, sequence values and application reads'
