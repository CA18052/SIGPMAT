# Instalación local de SIGPMAT

Usa Node.js 24, npm, Git y PostgreSQL 18 con psql. Trabaja desde la raíz del repositorio. El procedimiento crea una base vacía y permite probar el acceso de visitante sin Neon, Render ni claves de IA. Usa solo información ficticia.

## 1. Preparar PostgreSQL

Utiliza una instancia local de desarrollo nueva. Si ya existen los roles o la base, detente y revisa la instalación. No vuelvas a ejecutar la estructura inicial sobre datos existentes.

Abre psql con una cuenta administradora local en la base postgres y ejecuta lo siguiente. Elige contraseñas distintas cuando psql las solicite.

```sql
CREATE ROLE sigpmat_owner LOGIN;
\password sigpmat_owner
CREATE ROLE sigpmat_app LOGIN;
\password sigpmat_app
CREATE DATABASE sigpmat_dev OWNER sigpmat_owner;
```

En Bash, desde la raíz, aplica la secuencia de archivos como propietario. Si falla cualquier script, conserva el primer error y revisa qué transacciones se confirmaron antes de volver a empezar en una base limpia.

```bash
(
  set -eu
  for n in 01 02 03 04 05 06 07 08 13 17 18 19; do
    psql -X -h 127.0.0.1 -p 5432 -U sigpmat_owner -d sigpmat_dev \
      -v ON_ERROR_STOP=1 -f database/sql/"$n"_*.sql
  done
)
```

| Archivos | Función |
| --- | --- |
| 01, 02, 03, 06 | Estructura, permisos, roles y reglas de negocio |
| 04, 08 | Diagnósticos de la etapa correspondiente |
| 05, 07 | Pruebas con rollback. Las secuencias pueden avanzar |
| 13, 17, 18, 19 | Perfiles, permisos de eliminación, cuentas individuales, registro de visitantes, reautenticación y auditoría |
| 09, 12, 14, 15 | Escenarios opcionales de demostración con requisitos propios. El 09 requiere admin.dev y jefe.dev |
| 10, 11, 16 | Consultas de verificación opcionales |

No combines esta secuencia con database/neon. Para comprobar el resultado conecta como sigpmat_app a sigpmat_dev y ejecuta estas consultas. Para la revisión 2a07acc se esperan 26 tablas y cuatro roles funcionales, incluido VISITANTE_LECTURA.

```sql
SELECT count(*) FROM information_schema.tables
WHERE table_schema = 'sigpmat' AND table_type = 'BASE TABLE';
SELECT codigo FROM sigpmat.roles ORDER BY codigo;
```

## 2. Configurar la API

En una terminal nueva, sin variables de producción, entra en backend. Conserva cualquier archivo .env existente y comprueba que apunte al entorno de pruebas.

```bash
cd backend
test -f .env || cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Guarda el resultado únicamente en JWT_SECRET dentro de .env. Usa NODE_ENV=development, APP_PORT=3001, PGHOST=127.0.0.1, PGPORT=5432, PGDATABASE=sigpmat_dev, PGUSER=sigpmat_app y su contraseña en PGPASSWORD. No definas DATABASE_URL porque tiene prioridad sobre PGHOST y las demás variables locales. Verifica que PORT tampoco cambie el puerto. No subas .env ni compartas contraseñas o tokens.

```bash
npm ci
npm run typecheck
npm run build
npm test
npm run dev
```

## 3. Abrir la interfaz

Desde otra terminal en la raíz del repositorio ejecuta lo siguiente.

```bash
curl -fsS http://127.0.0.1:3001/api/health
cd frontend
npm ci
npm run dev
```

Abre http://127.0.0.1:5173. Vite reenvía /api al puerto 3001. Registra un visitante con dos letras mayúsculas y cinco dígitos ficticios, y una contraseña de prueba de al menos 12 caracteres. Inicia sesión y consulta los turnos. Una lista vacía es normal sin datos de muestra.

Para escenarios administrativos existe npm run bootstrap:admin en backend. Revisa los requisitos de cada script smoke antes de usarlo. Los escenarios históricos dependen de cuentas y fechas concretas. Consulta la [guía de pruebas](TESTING.md) antes de ejecutar pruebas de integración.

## 4. Ensayar una restauración local

Usa la misma instancia de desarrollo, solo con datos ficticios. En Bash ejecuta estos comandos desde un directorio privado fuera del repositorio. Conserva el respaldo en privado incluso si contiene solo cuentas de prueba. Sustituye postgres si tu administrador local tiene otro nombre. Si sigpmat_restore existe, detente y usa una base nueva con otro nombre.

```bash
(
  set -eu
  umask 077
  export PGHOST=127.0.0.1 PGPORT=5432
  copia=$(mktemp ./sigpmat.XXXXXXXX)
  pg_dump -U sigpmat_owner -Fc -f "$copia" sigpmat_dev
  createdb -U postgres -O sigpmat_owner sigpmat_restore
  pg_restore -U sigpmat_owner --exit-on-error --single-transaction -d sigpmat_restore "$copia"
  for db in sigpmat_dev sigpmat_restore; do
    psql -X -v ON_ERROR_STOP=1 -U sigpmat_app -d "$db" -c \
      'SELECT current_database(), (SELECT count(*) FROM sigpmat.roles) AS roles, (SELECT count(*) FROM sigpmat.usuarios) AS usuarios, (SELECT count(*) FROM sigpmat.turnos) AS turnos;'
  done
)
```

Compara los recuentos de ambas bases y repite la consulta de tablas. Nunca apuntes la restauración a la base original. Los recuentos son una comprobación inicial, no una validación completa de todos los datos.

## Local setup in English

Use Node 24 and an empty local PostgreSQL 18 instance. Create the two login roles and database above, then run the ordered SQL loop as the owner. Keep sample data optional. Configure backend/.env with the restricted application role and a newly generated JWT secret. Leave DATABASE_URL unset. Start the API and Vite in separate terminals using the commands above. Register a fictional visitor and verify login and the shifts list. Never use production credentials.
