# Validación local por el mantenedor / Clean installation

## Español

El mantenedor puede validar y publicar sin participantes externos. Desde un clon de confianza ejecuta `bash scripts/validar-fuentes.sh`. Registra por separado el ensayo automatizado, las pruebas con PostgreSQL y cualquier recorrido manual. La validación local no acredita adopción externa. No se requiere una cuenta en Neon, Render o un proveedor de IA.

Para el control de publicación se requieren el ZIP comprobado, las pruebas de ambos paquetes y la integración y restauración en PostgreSQL local desechable. La [suite de integración](TESTING.md) verifica registro, inicio de sesión, consulta de turnos y rechazo de sesiones invalidadas. El recorrido de interfaz siguiente es una comprobación adicional. Si no lo realizas, márcalo como sin probar.

1. Elige una fuente de confianza. Para una release pública sin ZIP personalizado, se recomienda clonar su etiqueta; por ejemplo, `git clone --branch v0.7.0 --depth 1 https://github.com/CA18052/SIGPMAT.git` y después `git -C SIGPMAT rev-parse HEAD`. Compara el commit completo con el publicado; para v0.7.0 es `3b3ae6c75934b33c98039d97a0bd617557997936` ([evidencia del PR #68](https://github.com/CA18052/SIGPMAT/pull/68)). También puedes extraer el archivo Source code (zip) de esa release en una carpeta nueva, pero el ZIP automático no tiene el SHA-256 del paquete local. Si recibes el ZIP personalizado junto con un resumen SHA-256 de confianza, [compruébalo](RELEASE.md) antes de extraer y detente si no coincide. Abre la raíz del código en una terminal.
2. Sigue la [guía local](CONFIGURACION_LOCAL.md) con Node 24, Bash y una instancia nueva de PostgreSQL 18. Usa únicamente datos ficticios. Anota el primer paso confuso antes de pedir ayuda.
3. Comprueba en `http://127.0.0.1:3001/api/health` que status sea ok y que version coincida con la versión de la etiqueta o del paquete elegido.
4. Abre `http://127.0.0.1:5173`, registra un visitante ficticio e inicia sesión. Abre turnos. Una lista vacía es válida. Cierra sesión y confirma que las vistas privadas requieren iniciar sesión de nuevo.
5. Detén ambos procesos con Ctrl+C. Conserva la base local solo si necesitas repetir la prueba. No compartas .env, identificadores, tokens, contraseñas, rutas personales ni volcados.

### Registro para copiar

- Fecha, sistema operativo, versiones de Node, npm y PostgreSQL —
- Fuente (etiqueta clonada, archivo automático o paquete personalizado), commit y resultado del SHA-256 si aplica (si no existe un resumen de confianza, indicar «no disponible») —
- Método (automatizado o manual), resultado y bloqueos —
- Salud y versión, registro, inicio de sesión, turnos y cierre de sesión (para cada uno indica aprobado, fallido o sin probar) —
- Primer paso que presentó dificultades, error resumido y solución aplicada —
- Tiempo aproximado y aclaración propuesta para la guía —

Un bloqueo también aporta información. Registra lo que faltó probar y repite el paso tras corregir la guía. Comparte dudas generales en [Discussions](https://github.com/CA18052/SIGPMAT/discussions/categories/q-a). Para posibles vulnerabilidades usa el [canal privado](../SECURITY.md).

## English

The maintainer can validate without other participants. Run `bash scripts/validar-fuentes.sh` in a trusted clone and record clean builds, tests and disposable PostgreSQL integration and recovery. Record optional manual UI checks separately. Local validation does not demonstrate external adoption.

For a public release without a custom archive, prefer cloning the tag: `git clone --branch v0.7.0 --depth 1 https://github.com/CA18052/SIGPMAT.git`, then `git -C SIGPMAT rev-parse HEAD`. Compare the full commit with the published revision (v0.7.0: `3b3ae6c75934b33c98039d97a0bd617557997936`; see [PR #68](https://github.com/CA18052/SIGPMAT/pull/68)). You can also extract GitHub's generated Source code (zip) into an empty folder; the local package checksum does not apply to that archive. For a custom ZIP with a trusted SHA-256, [check it](RELEASE.md#english) before extracting and stop on mismatch. Follow the [local guide](CONFIGURACION_LOCAL.md#local-setup-in-english) on a fresh PostgreSQL 18 instance with Node 24 and synthetic data. Check the health version against the selected tag or package. Register a fictional visitor, sign in, open shifts (an empty list is valid), sign out and verify that private views require sign-in. Stop both processes.

Record date, OS, Node/npm/PostgreSQL versions, source type (tag checkout, generated archive or custom ZIP), commit, checksum result if applicable (otherwise mark unavailable), time spent, method and any blockers. Mark each step passed, failed or untested. Note the first confusing step, any help received and suggested wording. Omit personal information and secrets. Use the [private channel](../SECURITY.md) for security concerns.
