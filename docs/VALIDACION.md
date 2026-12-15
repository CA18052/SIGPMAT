# Validación local por el mantenedor / Clean installation

## Español

El mantenedor puede validar y publicar sin participantes externos. Desde un clon de confianza ejecuta `bash scripts/validar-fuentes.sh`. Registra por separado el ensayo automatizado, las pruebas con PostgreSQL y cualquier recorrido manual. La validación local no acredita adopción externa. No se requiere una cuenta en Neon, Render o un proveedor de IA.

Para el control de publicación se requieren el ZIP comprobado, las pruebas de ambos paquetes y la integración y restauración en PostgreSQL local desechable. La [suite de integración](TESTING.md) verifica registro, inicio de sesión, consulta de turnos y rechazo de sesiones invalidadas. El recorrido de interfaz siguiente es una comprobación adicional. Si no lo realizas, márcalo como sin probar.

1. Comprueba el [SHA-256](RELEASE.md) antes de extraer. Si no coincide, detente. Abre la raíz extraída en una terminal.
2. Sigue la [guía local](CONFIGURACION_LOCAL.md) con Node 24, Bash y una instancia nueva de PostgreSQL 18. Usa únicamente datos ficticios. Anota el primer paso confuso antes de pedir ayuda.
3. Comprueba en `http://127.0.0.1:3001/api/health` que status sea ok y que version coincida con el nombre del ZIP.
4. Abre `http://127.0.0.1:5173`, registra un visitante ficticio e inicia sesión. Abre turnos. Una lista vacía es válida. Cierra sesión y confirma que las vistas privadas requieren iniciar sesión de nuevo.
5. Detén ambos procesos con Ctrl+C. Conserva la base local solo si necesitas repetir la prueba. No compartas .env, identificadores, tokens, contraseñas, rutas personales ni volcados.

### Registro para copiar

- Fecha, sistema operativo, versiones de Node, npm y PostgreSQL —
- Commit y resultado del SHA-256 —
- Método (automatizado o manual), resultado y bloqueos —
- Salud y versión, registro, inicio de sesión, turnos y cierre de sesión (para cada uno indica aprobado, fallido o sin probar) —
- Primer paso que presentó dificultades, error resumido y solución aplicada —
- Tiempo aproximado y aclaración propuesta para la guía —

Un bloqueo también aporta información. Registra lo que faltó probar y repite el paso tras corregir la guía. Comparte dudas generales en [Discussions](https://github.com/CA18052/SIGPMAT/discussions/categories/q-a). Para posibles vulnerabilidades usa el [canal privado](../SECURITY.md).

## English

The maintainer can validate without other participants. Run `bash scripts/validar-fuentes.sh` in a trusted clone and record clean builds, tests and disposable PostgreSQL integration and recovery. Record optional manual UI checks separately. Local validation does not demonstrate external adoption.

Check the [checksum](RELEASE.md#english) before extracting and stop on mismatch. Follow the [local guide](CONFIGURACION_LOCAL.md#local-setup-in-english) on a fresh PostgreSQL 18 instance with Node 24 and synthetic data. Check the health version against the ZIP name. Register a fictional visitor, sign in, open shifts (an empty list is valid), sign out and verify that private views require sign-in. Stop both processes.

Record date, OS, Node/npm/PostgreSQL versions, commit, checksum result, time spent and the method and any blockers. Mark each step passed, failed or untested. Note the first confusing step, any help received and suggested wording. Omit personal information and secrets. Use the [private channel](../SECURITY.md) for security concerns.
