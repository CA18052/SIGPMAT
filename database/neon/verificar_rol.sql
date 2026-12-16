-- Solo lectura. Ejecutar en la base de SIGPMAT, incluso antes de crear su esquema.
-- Read-only preflight. A missing application role also fails this check.
SELECT EXISTS (
  SELECT 1
  FROM pg_catalog.pg_roles AS app
  WHERE app.rolname = 'sigpmat_app'
    AND app.rolcanlogin
    AND NOT (app.rolsuper OR app.rolcreatedb OR app.rolcreaterole
             OR app.rolreplication OR app.rolbypassrls)
    AND NOT has_database_privilege(app.oid, current_database(), 'CREATE')
    AND NOT EXISTS (
      SELECT 1 FROM pg_catalog.pg_roles AS privileged
      WHERE privileged.rolname IN ('neon_superuser', 'sigpmat_owner', 'pg_read_all_data', 'pg_write_all_data')
        AND pg_has_role(app.oid, privileged.oid, 'MEMBER')
    )
    AND NOT EXISTS (
      SELECT 1 FROM pg_catalog.pg_namespace AS ns
      WHERE ns.nspname = 'sigpmat'
        AND has_schema_privilege(app.oid, ns.oid, 'CREATE')
    )
) AS rol_restringido;
