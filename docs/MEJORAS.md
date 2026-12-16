# Validaciones abiertas / Open validation tasks

Consulta el estado del asunto y las contribuciones en curso antes de empezar. Usa datos ficticios. Lee [CONTRIBUTING.md](../CONTRIBUTING.md) y registra el entorno, las pruebas y las limitaciones de tu cambio.

Check for existing work first. Use synthetic data, follow the [contribution guide](../CONTRIBUTING.md#english) and document the test environment, results and limitations.

| Nivel / Level | Tarea / Task | Evidencia esperada / Expected evidence |
| --- | --- | --- |
| Inicial / Beginner | [#62 · Registro móvil / Mobile sign-up](https://github.com/CA18052/SIGPMAT/issues/62) | VoiceOver o TalkBack en dispositivo real / Real phone with screen reader |

## Verificado internamente / Tested internally · [#66](https://github.com/CA18052/SIGPMAT/pull/66)

| Nivel / Level | Tarea / Task | Evidencia / Evidence |
| --- | --- | --- |
| Intermedio / Intermediate | [#63 · Impresión / Printing](https://github.com/CA18052/SIGPMAT/issues/63) | Vista previa A4 con 50 áreas / Multi-page preview with 50 areas |
| Avanzado / Advanced | [#64 · AURA y cancelaciones / Cancellations](https://github.com/CA18052/SIGPMAT/issues/64) | Rechazo y estado final en PostgreSQL local / Rejection and final database state |

## Primer hito resuelto / Completed first milestone

Los tres asuntos del [hito inicial](https://github.com/CA18052/SIGPMAT/milestone/1) están resueltos. Se conservan abajo sus criterios originales como referencia histórica. All three original issues are resolved. Their original acceptance criteria follow for reference.

## [#42](https://github.com/CA18052/SIGPMAT/issues/42) · Principiante · Hacer reproducible la revisión del registro móvil

**Contexto.** El formulario de registro puede superar la altura de la pantalla de un teléfono. La captura de ejemplo no demuestra que todas las acciones sean accesibles con teclado.

**Trabajo.** Crear un recorrido de pruebas manuales en español e inglés que incluya abrir el formulario, corregir un error de confirmación y volver al inicio sin crear cuentas públicas.

**Resultado esperado.** Otra persona puede repetir el recorrido sin credenciales, identificar el campo con error y llegar a ambos botones.

**Aceptación.** Indicar navegador, versión, anchos de 320 y 390 px y zoom de 200 %. Verificar foco visible, orden de tabulación y ausencia de desplazamiento horizontal. Documentar cualquier fallo por separado. No publicar capturas con datos.

## [#43](https://github.com/CA18052/SIGPMAT/issues/43) · Intermedio · Comprobar el CSV de cobertura

**Contexto.** El generador de [Reportes.tsx](../frontend/src/Reportes.tsx) arma los datos y dispara una descarga en la misma función. Las pruebas unitarias de la interfaz no validan el archivo exportado.

**Trabajo.** Separar la producción del texto CSV de la descarga, conservando el formato. Crear pruebas con departamentos ficticios con tildes, comillas y punto y coma, una fila sin plazas y una fila de totales.

**Resultado esperado.** Los datos exportados concuerdan con el reporte en pantalla y las celdas de texto se mantienen como texto.

**Aceptación.** Verificar codificación UTF-8 con marca inicial, delimitador, comillas, saltos de línea, total y porcentaje sin división por cero. Conservar la protección de celdas de texto. Ejecutar npm test y npm run build en frontend y abrir un archivo de prueba en una hoja de cálculo.

## [#44](https://github.com/CA18052/SIGPMAT/issues/44) · Avanzado · Probar la asignación concurrente de la última plaza

**Contexto.** Los escenarios de integridad SQL comprueban reglas de negocio. Hace falta medir qué ocurre cuando dos operadores intentan ocupar la última plaza simultáneamente. No se presupone un defecto.

**Trabajo.** Preparar un turno sintético de un cupo y dos candidatos elegibles en PostgreSQL desechable. Ejecutar dos transacciones con conexiones independientes y sincronización explícita. Revisar el resultado antes de proponer cambios al esquema.

**Resultado esperado.** Como máximo una asignación activa y una explicación clara para la operación rechazada.

**Aceptación.** Verificar el recuento final, el resultado de cada transacción y la liberación de conexiones. Establecer un tiempo máximo, evitar esperas arbitrarias y repetir desde una base limpia. No usar Render ni Neon.

## Criterios de revisión

- Aclarar el objetivo, el alcance y qué evidencia confirmaría la mejora. Separar cambios funcionales de refactorizaciones extensas.
- Seguir una rama corta desde main actualizada. Revisar el diff, los resultados de CI y el mecanismo para revertir. Nunca pegar contraseñas, identificadores personales ni registros sin revisar.
- Explicar las decisiones y la ayuda de herramientas automáticas. No enviar material sin derechos de distribución. No publicar fallos de seguridad en formularios públicos.
