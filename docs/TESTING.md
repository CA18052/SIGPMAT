# Pruebas de SIGPMAT

## Comprobaciones sin base de datos

Usa Node 24 desde la raíz de un clon limpio. Las pruebas unitarias no necesitan credenciales.

```bash
npm --prefix backend ci
npm --prefix frontend ci
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix frontend run build
npm --prefix backend test
npm --prefix frontend test
```

El backend comprueba propuestas firmadas, selección del proveedor y diagnóstico de AURA. La interfaz comprueba sesiones y tratamiento de Markdown. Una compilación correcta no sustituye las pruebas de la API.

## Integración con PostgreSQL 18

El flujo Backend TypeScript CI crea un servicio temporal de PostgreSQL. El script de preparación requiere una instancia **nueva, local y desechable**. Crea roles y la base sigpmat_ci, instala el esquema, ejecuta las pruebas SQL con rollback y aplica las migraciones posteriores. Nunca lo uses en un servidor compartido, en Neon ni en tu instancia habitual. Las pruebas escriben datos sintéticos que permanecen hasta retirar la instancia.

Para reproducirlo, utiliza un clúster temporal ya iniciado en 127.0.0.1 con psql disponible y un puerto distinto del servidor habitual. En Bash, desde la raíz y tras compilar el backend, sustituye el puerto de ejemplo por el de ese clúster. El usuario de inicialización es postgres. Deja libre el puerto HTTP 30594.

```bash
(
  set -eu
  export TEST_PGPORT=55492
  read -rsp 'Contraseña temporal de postgres: ' PGPASSWORD
  export PGPASSWORD
  export TEST_PGPASSWORD="$(openssl rand -hex 32)"
  bash scripts/preparar-postgres-ci.sh
  unset PGPASSWORD
  npm --prefix backend run test:integration
)
```

El proceso de prueba inicia y detiene su propia API sin cargar el archivo .env del proyecto. Comprueba la consulta anónima, el registro y sus duplicados, la lectura autenticada, las restricciones administrativas y de AURA, la ausencia de proveedor y la revocación de sesión. Con otra cuenta sintética comprueba la separación de privilegios entre administrador y superadministrador, el uso único y la caducidad de confirmaciones, y los eventos de auditoría. No llama a modelos externos. Para repetirlo utiliza un clúster temporal nuevo. Si hay un fallo revisa el primer error de psql o de Node antes de reintentar. No adjuntes registros con tokens o datos personales.

Estas pruebas no certifican todas las operaciones de administración, el despliegue de Render ni la cobertura global. La [guía local](CONFIGURACION_LOCAL.md) describe el ensayo independiente de restauración.

## English

Run the first block with Node 24 for clean installs, builds and unit tests. The integration job requires a fresh, disposable PostgreSQL 18 cluster on localhost, psql, Bash and OpenSSL. Never use a shared or hosted database. Set the temporary port, enter its postgres password and run the second block once per cluster. The test starts a local API, creates a synthetic read-only account, checks permissions and session invalidation, validates one-time confirmations and audit events with a separate admin account, then stops the API. Retire the temporary cluster afterwards.


## Cobertura unitaria de referencia

En la revisión a2f0c5f se usó c8 12.0.0 con todos los archivos TypeScript de src, incluidos los no cargados y los scripts del backend. Resultados locales de líneas, sin agregar la ejecución del servidor de integración en un proceso separado ni la navegación de Chromium.

| Paquete | Archivos | Líneas cubiertas / total | Porcentaje |
| --- | ---: | ---: | ---: |
| backend | 26 | 177 / 4562 | 3,87 % |
| frontend | 17 | 161 / 3144 | 5,12 % |

Para repetir la medición con c8 12 disponible en el PATH, ejecuta desde la raíz los comandos siguientes. El informe incluye archivos con cero líneas ejecutadas. Compara solo mediciones con los mismos filtros y versiones.

```bash
(cd backend && c8 --all --src src --include 'src/**/*.ts' --include 'src/**/*.tsx' --reporter=text node --import tsx --test tests/*.test.ts)
(cd frontend && c8 --all --src src --include 'src/**/*.ts' --include 'src/**/*.tsx' --reporter=text node --test tests/*.test.mjs)
```

Los porcentajes no miden la cobertura global de la aplicación en producción. Prioriza las reglas de negocio y los límites de autorización sobre el aumento de un porcentaje aislado.

## Horarios de turnos / Shift times

Los campos de inicio y fin, el listado y el detalle usan la hora de El Salvador. Al crear o editar, la interfaz interpreta estos campos con el desplazamiento de esta instalación (UTC−06:00) y envía instantes UTC a la API. El cambio no modifica turnos existentes. Para configurar otra zona habría que adaptar también la conversión de entrada y las reglas del servidor.

Con la interfaz compilada, `npm --prefix frontend run test:browser` comprueba el formulario con sesiones de Chromium en El Salvador, Madrid y Tokio. Se interceptan las solicitudes con datos sintéticos. El turno nocturno del 25 de marzo de 2028 a las 21:30 hasta las 02:30 del día siguiente debe producir 03:30 y 08:30 UTC del 26 tanto en POST como en PATCH. La hora final existe en El Salvador aunque el navegador de Madrid salte esa hora. Las pruebas unitarias incluyen año bisiesto y precisión de edición.

Shift inputs, list and details use Salvadoran time. The browser test intercepts requests and checks creation and editing across three browser time zones. Both operations must send the same UTC instants. This installation uses UTC−06:00 for input. Other institutions would need coordinated frontend and server changes.

## Cobertura de turnos / Shift coverage

Al abrir Reportes, la fecha de referencia es el día en America/El_Salvador. El intervalo inicial abarca desde siete días antes hasta treinta días después. Chromium comprueba el cambio de año desde El Salvador y Madrid y el 29 de febrero desde UTC. Las fechas elegidas manualmente se envían sin conversión.

The report defaults to seven days before through thirty days after the current date in America/El_Salvador. Browser tests cover New Year and leap day. Manually selected dates are sent unchanged.

La suite de integración comprueba el acceso con sesión, fechas imposibles, intervalos invertidos y el límite inclusivo de 367 días. Para el 29 de febrero de 2028 crea dos turnos abiertos con tres plazas en total y una asignación, un turno cancelado y otro a medianoche del día siguiente. Se esperan 33 % de cobertura, dos plazas pendientes y ocho plazas para el día siguiente. La fecha se determina por el inicio en America/El_Salvador.

The integration suite checks authentication, calendar dates and the inclusive 367-day limit. Two open shifts on leap day have one of three slots filled (33%). Canceled slots are excluded. A shift starting at 23:00 counts only on its local start date. The eight slots starting at midnight belong to the following day.

### De PostgreSQL al CSV / From PostgreSQL to CSV

Desde un clon completo, la integración de visitante usa Node 24 para importar el generador CSV de la interfaz. Tras comprobar el caso inicial, agrega un departamento con cinco de siete cupos cubiertos y otro con nueve cupos cancelados. Consulta la API como visitante y exporta su respuesta. Se esperan cinco turnos, dos cancelados y seis de diez cupos cubiertos (60 %). El departamento sin cupos abiertos exporta 0 %. El ensayo de navegador utiliza otros datos sintéticos y comprueba la descarga.

La misma suite compara el período inicial calculado en JavaScript con el calendario de PostgreSQL para dos zonas institucionales de prueba, America/El_Salvador y Europe/Madrid. Usa cinco instantes, incluidos el cambio de año, el día bisiesto y la medianoche posterior al cambio de horario en Madrid. Solo se parametriza el cálculo de fechas. La API y la interfaz desplegadas siguen usando El Salvador. Una futura configuración por instalación deberá mantener ambas capas sincronizadas.

Run visitor integration from a full checkout with Node 24. The test passes the real API response to the frontend CSV generator and checks each department and the weighted total (6 of 10). Slots on canceled shifts are excluded. A separate test compares the initial date range with PostgreSQL for five instants in each of two time zones. The deployed reporting zone remains America/El_Salvador. These tests do not establish tenant isolation.

### Vigencia al asignar / Assignment dates

Las sugerencias y la asignación por API usan el calendario de America/El_Salvador para comprobar la especialidad. El turno incluye el inicio y excluye el fin. Si empieza el 31 de diciembre a las 21:00 y termina a medianoche, basta una acreditación válida el 31. Si termina a la 01:00, debe cubrir también el 1 de enero. Una acreditación que empieza el día 1 llega tarde en ambos casos.

La integración inicia la API con sesiones PostgreSQL en UTC y America/El_Salvador. Comprueba candidatos, respuestas 409 y 201, filas guardadas y rechazo de una propuesta firmada de AURA sin llamar a un proveedor. Un ensayo separado en Madrid mide días civiles de 23 y 25 horas. La escritura por API usa `SET LOCAL TIME ZONE` dentro de la transacción para que el disparador valide las mismas fechas. Esto no cambia la zona de la base ni cubre escrituras SQL directas desde otras aplicaciones.

Suggestions and API assignments use Salvadoran calendar dates for specialty validity. A shift ending at midnight excludes the next day. A shift continuing into that day requires coverage for both dates. Integration runs with UTC and Salvadoran database sessions, including a rejected AURA proposal. The transaction-local time zone applies only to the API write. Direct SQL writers retain their own session settings.

### Calendario de adscripciones / Department membership dates

La suite de integración contrasta las fechas inclusivas de adscripción con el calendario de America/El_Salvador. Comprueba directorio, ficha, especialidades, turnos y cobertura con datos sintéticos en PostgreSQL desechable.

The integration suite checks inclusive membership dates against the Salvadoran calendar using synthetic records and disposable PostgreSQL.

## Respuestas HTTP / HTTP responses

La suite comprueba en las peticiones de la API que Cache-Control tenga el valor no-store, X-Content-Type-Options use nosniff y Referrer-Policy use no-referrer. Incluye respuestas de éxito, errores de permisos y una ruta desconocida. Fastify conserva no-cache para el HTML y una hora de caché para recursos estáticos entregados correctamente.

Integration tests check the three response headers above on API successes and errors, including denied access and an unknown route. Successful static files retain their own cache policy. See the [OWASP guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html).

## Propuestas firmadas de AURA / Signed AURA proposals

La integración utiliza una clave aleatoria de prueba y propuestas generadas por el firmante local. Verifica un único turno ante dos confirmaciones simultáneas. Para el alta y la asignación exige confirmación, comprueba los registros resultantes y rechaza propuestas ya procesadas. La API local se reinicia entre grupos para aislar los límites por minuto y antes de repetir la asignación para comprobar que PostgreSQL conserva el registro de uso. Se mantienen la misma base desechable y la misma clave durante el ensayo.

The integration suite signs proposals locally with a random test key. Two concurrent confirmations must create just one shift. Employee registration and assignment require confirmation and must persist exactly once. The local API restarts between groups to isolate rate limits and before replaying the assignment to check persistence across processes. The disposable database and signing key stay the same. These checks do not evaluate model output.

## Última plaza / Last available slot

El comando `npm --prefix backend run test:integration` del bloque de preparación ejecuta primero la suite de visitante y después [la prueba de concurrencia](../backend/tests/integration/last-slot.test.mjs). Para repetirla, prepara un clúster desechable nuevo y repite el bloque completo. Cada candidato debe poder ocupar la plaza por separado en una transacción que se revierte. Dos sesiones en READ COMMITTED compiten por el mismo cupo. Una tercera confirma el bloqueo con `pg_blocking_pids` antes de permitir el primer commit. El segundo intento debe devolver 23514 y el mensaje de cupos completos. Un timeout falla la prueba. La consulta final debe encontrar exactamente una asignación activa del primer empleado.

Repeat the setup block on a fresh disposable cluster. The integration command runs the visitor suite first, then the independent last-slot test. Each candidate must qualify alone. An observer verifies that the second transaction is waiting for the first before commit. Only the specific capacity rejection is accepted. The observer then checks the committed assignment. Session closure rolls back unfinished transactions.

[Prueba del registro con teclado / Keyboard sign-up check](REGISTRO_TECLADO.md)

## Restauración en CI / CI restore drill

Tras las pruebas de integración, el flujo del backend ejecuta [el ensayo](../scripts/ensayar-restauracion-ci.sh) dentro del servicio desechable de PostgreSQL 18. Respalda sigpmat_ci y crea sigpmat_restore con el mismo propietario. Si el destino existe, se detiene. Compara recuentos y resúmenes SHA-256 de filas ordenadas por tabla, valores de secuencias y lecturas de la aplicación. No sube el respaldo. Se reutilizan los roles del clúster. Este control no acredita recuperación de roles, configuración o datos de producción.

After integration tests, the backend workflow runs the drill inside its disposable PostgreSQL 18 service. It restores a private custom archive into a new database and stops if the target exists. It compares row counts, per-table hashes of sorted JSON rows and sequence values, then checks application reads. The archive is not uploaded. This small-fixture check reuses cluster roles and does not test disaster recovery in production.

## Prueba de navegador / Browser test

Con Node 24 y Chrome instalado, ejecuta desde la raíz estos comandos.

```bash
npm --prefix frontend ci
npm --prefix frontend run build
npm --prefix frontend run test:browser
```

Para usar otro Chromium local define `CHROME_BIN` con la ruta absoluta al ejecutable. La [prueba](../frontend/tests/browser/cobertura.mjs) intercepta las solicitudes de la página y usa archivos de dist y datos ficticios. No requiere servidor ni cuentas. En 320, 390 y 1280 px comprueba acceso, corrección de clave sin registro, reporte de visitante, foco de la tabla y CSV descargado. El caso compara la tabla, el resumen y el CSV con 1 de 3 y 5 de 7 cupos cubiertos (33 % y 71 %). El total es 6 de 10 (60 %). Un departamento con un turno cancelado y cero cupos muestra «Sin cupos» y exporta 0 en la columna de porcentaje. En los anchos pequeños también prueba desplazamiento horizontal dentro de la tabla con la flecha derecha. Se aplican las reglas automatizables de axe-core etiquetadas WCAG 2.0 y 2.1 A y AA en tres vistas. No cubre todos los estados ni sustituye la [prueba manual](REGISTRO_TECLADO.md), un lector de pantalla o un teléfono real.

Run the commands above from the repository root with Node 24 and installed Chrome. Set `CHROME_BIN` to an absolute Chromium executable path if needed. Playwright Core intercepts page requests and serves built files and synthetic responses. No accounts or running server are required. At three widths the test checks sign-in, registration correction without submission, visitor reports, table focus and downloaded CSV content. The table and CSV show 33% and 71% for two departments. The summary and CSV total use 6 of 10 slots (60%). A department with no slots displays “Sin cupos” and exports a numeric zero for coverage. At narrow widths it also checks keyboard scrolling within the table. Automated axe-core WCAG 2.0 and 2.1 A/AA checks cover three views, not every state or assistive technology.

### Impresión A4 y autorización diferida / A4 printing and delayed approval

Con la interfaz compilada y Chromium instalado, ejecuta desde la raíz en Bash
`PRINT_PDF=/tmp/cobertura.pdf npm --prefix frontend run test:browser`.
Para un ejecutable local puedes añadir `CHROME_BIN` al entorno. La prueba comprueba el botón y genera el PDF mediante Chromium. Revisa el archivo aparte. Debe incluir del 1 al 3 de diciembre de 2026, áreas 01 a 50 sin cortes entre nombre y cifras, seis columnas con encabezados repetidos y «Sin Cupos» al final, sin navegación. La paginación puede variar.

La integración de visitante usa PostgreSQL desechable. Tras cancelar un turno antes de autorizar la propuesta de AURA, espera HTTP 409, turno cancelado y cero asignaciones activas. No llama al proveedor de IA.

With the frontend built and Chromium installed, run the command above from the root. The test checks the print button and generates an A4 PDF. Inspect it separately for December 1–3, 2026, areas 01–50 with their figures, six columns with repeated headings, a final “Sin Cupos” and no navigation. Page count can vary. The disposable PostgreSQL test cancels a shift before approval and checks HTTP 409, canceled status and zero active assignments without calling an AI provider.

## Inventario del ZIP de fuentes / Source archive inventory

Backend TypeScript CI ejecuta `node --test scripts/paquete-fuentes.test.mjs` y genera un ZIP temporal de HEAD con `node scripts/paquete-fuentes.mjs`. Comprueba la suma generada, la integridad del ZIP y la lista de archivos frente a Git. Si aparece una diferencia, revisa las reglas de exportación de Git antes de publicar. Una suma calculada en la misma ejecución no acredita autoría ni verifica los archivos automáticos de GitHub. Sigue la [guía de publicación](RELEASE.md) para el ensayo de instalación.

Backend CI tests the packager and checks a temporary HEAD archive against its generated checksum, ZIP integrity checks and Git’s tracked file list. If paths differ, inspect Git export rules before publishing. This does not authenticate a release or validate GitHub’s generated archives. Follow the [release guide](RELEASE.md#english) for the installation rehearsal.
