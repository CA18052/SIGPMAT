# Historial de cambios / Changelog

## Sin publicar como versión / Unreleased

Cambios desde la [base académica](https://github.com/CA18052/SIGPMAT/tree/d948e31621fe7aa4395f446b3e097559b6978e01). Este registro agrupa cambios integrados en la rama principal. El [procedimiento de publicación](docs/RELEASE.md) explica cómo identificar una compilación de desarrollo.

### Uso y privacidad

- AURA filtra los resultados de herramientas y retira del historial los mensajes rechazados. [#24](https://github.com/CA18052/SIGPMAT/pull/24)
- La demostración usa identificadores ficticios en el registro. [#28](https://github.com/CA18052/SIGPMAT/pull/28)
- Se simplificó la validación del correo al crear cuentas, conservando el límite de 150 caracteres. [#37](https://github.com/CA18052/SIGPMAT/pull/37)

### Desarrollo y pruebas

- La respuesta de salud y los dos paquetes comparten la versión del producto. La CI comprueba los manifiestos, los lockfiles y la API en ejecución. / Health and both packages share the product version. CI checks both manifests, lockfiles and the running API.

- PostgreSQL 18 desechable para comprobar acceso de visitantes, permisos administrativos, confirmaciones, auditoría y cobertura de turnos en la fecha local. [#23](https://github.com/CA18052/SIGPMAT/pull/23) · [#26](https://github.com/CA18052/SIGPMAT/pull/26) · [#35](https://github.com/CA18052/SIGPMAT/pull/35)
- Se actualizó TypeScript en el frontend y se revisaron Fastify, JWT y Argon2 en el backend. [#29](https://github.com/CA18052/SIGPMAT/pull/29) · [#30](https://github.com/CA18052/SIGPMAT/pull/30)
- Se integraron CodeQL y OpenSSF Scorecard. [#34](https://github.com/CA18052/SIGPMAT/pull/34)

### Distribución y comunidad

- Documentación bilingüe, catálogo de API, política de seguridad, guía de contribuciones y código de conducta. [#25](https://github.com/CA18052/SIGPMAT/pull/25) · [#36](https://github.com/CA18052/SIGPMAT/pull/36) · [#38](https://github.com/CA18052/SIGPMAT/pull/38)
- SIGPMAT adoptó Apache 2.0 para el material propio. Al distribuir la interfaz conserva `LICENSE.txt` y `THIRD-PARTY-NOTICES.txt` junto con los archivos compilados. [#39](https://github.com/CA18052/SIGPMAT/pull/39) · [#40](https://github.com/CA18052/SIGPMAT/pull/40)

### English

Since the academic baseline, AURA filters tool results and drops rejected messages from history. Demo registration uses synthetic identifiers and account email validation was simplified. Disposable PostgreSQL tests cover permissions, confirmations, audit events and local-date shift reports. Tooling updates include TypeScript, Fastify, JWT, Argon2, CodeQL and Scorecard. The project now accepts contributions under [Apache 2.0](LICENSE). Keep both license and third-party notice files in frontend distributions. This section describes changes on main ahead of a tagged release.
