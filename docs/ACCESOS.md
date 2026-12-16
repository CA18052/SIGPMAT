# Accesos y rotación de PostgreSQL / PostgreSQL access and rotation

## Comprobar sin cambiar datos

El acceso al proyecto de Neon, las credenciales de PostgreSQL y las cuentas de SIGPMAT se administran por separado. Retirar una invitación o un permiso de consola no invalida una contraseña copiada. Revisa también las invitaciones de GitHub y los permisos del servicio en Render. Guarda la evidencia de personas y cuentas fuera del repositorio.

Ejecuta [verificar_rol.sql](../database/neon/verificar_rol.sql) en la base de destino. La consulta lee catálogos y devuelve un booleano. Si sale falso, detén la instalación. Comprueba la existencia del rol, su capacidad de inicio de sesión, sus privilegios de administración, sus membresías y los permisos de creación. Un resultado verdadero no certifica todos los permisos de tablas ni identifica qué usuario emplea Render.

Para una **instalación nueva** crea el rol en una sesión psql del propietario con conexión TLS verificada. La [documentación de Neon](https://neon.com/docs/manage/roles) explica los privilegios administrativos predeterminados de los roles creados desde la consola. Si el rol ya existe, no ejecutes estas instrucciones.

```sql
CREATE ROLE sigpmat_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
\password sigpmat_app
```

El segundo comando es de psql y pide la contraseña sin incluirla en el SQL. Guarda el valor en un gestor de contraseñas. Ejecuta el control antes y después de aplicar los permisos. El instalador histórico de macOS exige conexiones directas del mismo endpoint y usa el almacén de certificados del sistema. No lo ejecutes sobre una base ya instalada.

## Rotar con una ventana de mantenimiento

1. Identifica el nombre de usuario de la conexión real en el entorno autorizado. No copies la URL a incidencias, terminales compartidas o registros. Si utiliza el propietario, prepara primero la transición al rol restringido en una base de ensayo.
2. Inventaría servicios, tareas y clientes que usan cada rol. Si hubo acceso al propietario, evalúa su rotación por separado. Verifica una copia recuperable y el acceso administrativo de respaldo. Acordar la intervención con el titular antes de cambiar secretos.
3. Con autorización, pausa las escrituras y cambia la contraseña del rol elegido en una sesión administrativa segura. Actualiza únicamente DATABASE_URL en Render con el valor correctamente codificado y TLS. Usa [Save and deploy](https://render.com/docs/configure-environment-variables) y actualiza los demás consumidores autorizados. Las conexiones nuevas pueden fallar durante el cambio. Revisa las sesiones antiguas por separado.
4. Verifica el despliegue y ejecuta `node scripts/verificar_api_publica.mjs`. Además, desde una sesión administrativa de SIGPMAT comprueba GET /api/health/db y consulta turnos con datos ficticios. La salud pública por sí sola no prueba la conexión a PostgreSQL.
5. Si falla, mantén las escrituras en pausa, revisa usuario, endpoint, codificación y TLS. Si es necesario, establece otro secreto nuevo y vuelve a sincronizar los consumidores. Revertir el código no restaura la contraseña anterior. No reutilices credenciales potencialmente expuestas. Documenta fecha, resultado y revisión sin secretos.

## English

Project membership, database credentials and application accounts are separate. Check the actual deployment role privately. Run the read-only SQL check above before and after grants. It checks selected privileges and does not establish which role Render uses. For a new installation only, create the restricted login via SQL and set its password interactively in psql.

Before rotating, inventory consumers, test recovery and obtain approval. Plan for downtime, pause writes, change one role at a time and update all consumers securely. Redeploy and check both public endpoints and authenticated database access. Review existing sessions separately. If recovery is needed, synchronize a fresh secret instead of restoring an exposed one. Keep operational details private.

## Verificación del despliegue / Deployment check

Cuando se usa `DATABASE_URL`, el backend consulta una vez por arranque, después de abrir el puerto. Busca `SIGPMAT_DB_ROLE=` en los registros internos del despliegue vigente. `coincide` indica que tanto la sesión como el rol efectivo usan `sigpmat_app`. Si aparece `distinto`, revisa la configuración en privado. Si aparece `indeterminado` o falta la marca, comprueba la disponibilidad de la base antes de concluir. El diagnóstico no bloquea el servicio. Verifica los privilegios por separado con la consulta de esta guía.

With `DATABASE_URL`, the server runs one read-only check after listening. In the current deployment logs, look for `SIGPMAT_DB_ROLE=`. Both session and effective roles must match `sigpmat_app` for `coincide`. Review the connection privately for `distinto`. Check database availability for `indeterminado` or missing evidence. The check does not gate startup or certify privileges. Run the separate permissions check above.
