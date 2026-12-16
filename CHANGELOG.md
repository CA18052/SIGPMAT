# Historial de cambios / Changelog

## 0.7.0 · 2026-12-16

El menú lateral permite desplazarse hasta «Cerrar sesión» en pantallas de poca altura. Versión estable para demostraciones académicas con datos ficticios. Incluye los cambios de ambas candidatas. [#66](https://github.com/CA18052/SIGPMAT/pull/66) mantiene juntos los nombres y las cifras al imprimir cobertura en A4 y verifica que AURA rechace asignaciones si se cancela el turno antes de autorizar. Sin migraciones ni cambios incompatibles frente a rc.2. Siguen pendientes la prueba de [lector de pantalla en teléfono](https://github.com/CA18052/SIGPMAT/issues/62) y una instalación independiente. No se ha validado para uso clínico.

The sidebar scrolls to expose the sign-out button on short screens. Stable academic demo with synthetic data. Includes both candidates, keeps department names with their figures on A4 and tests rejection of AURA assignments when a shift is canceled before approval. No migration or breaking change since rc.2. Physical screen reader testing and independent installation remain open. Not validated for clinical use.

## 0.7.0-rc.2 · Candidata / Release candidate · 2026-12-16

- [#60](https://github.com/CA18052/SIGPMAT/pull/60) mejora el contraste y los nombres accesibles. La tabla de cobertura admite desplazamiento con teclado. El ensayo de navegador usa datos sintéticos en tres tamaños de pantalla.
- [#61](https://github.com/CA18052/SIGPMAT/pull/61) oculta el reporte al editar las fechas. Vuelve a pulsar Consultar para habilitar la descarga. Si el servidor falla o devuelve otro período, no se ofrece el CSV anterior.
- Sin migraciones ni cambios del contrato HTTP. Playwright Core y axe-core se usan únicamente en desarrollo. La prueba de navegador requiere Chrome o Chromium. Las pruebas automatizadas no certifican accesibilidad universal ni aptitud clínica. [Validaciones pendientes](docs/MEJORAS.md).

This candidate improves contrast, accessible names and keyboard scrolling. After changing dates, run the query again before exporting. Failed requests or mismatched dates no longer expose a previous report for download. No migrations or API changes. Browser checks require installed Chrome or Chromium and use test-only dependencies. Physical screen reader and multi-page print checks are still pending.

## 0.7.0-rc.1 · Candidata / Release candidate · 2026-12-16

Versión de evaluación en entornos aislados con datos ficticios. No se ha publicado una versión estable. El cambio de número desde 0.7.0-dev.0 no requiere migraciones ni modifica las dependencias. La ruta de salud anuncia la versión del manifiesto. Para instalaciones anteriores, revisar [la configuración local](docs/CONFIGURACION_LOCAL.md) antes de aplicar cambios de esquema.

### Cambios recientes

- El registro vuelve al campo de confirmación si las claves difieren. El CSV de cobertura conserva el formato y tiene pruebas de redondeo y escape. [#56](https://github.com/CA18052/SIGPMAT/pull/56) · [#57](https://github.com/CA18052/SIGPMAT/pull/57)
- Se reforzaron las cabeceras HTTP, el filtrado de AURA y la verificación del rol de PostgreSQL. El diagnóstico de identidad se registra internamente. [#48](https://github.com/CA18052/SIGPMAT/pull/48) · [#50](https://github.com/CA18052/SIGPMAT/pull/50) · [#51](https://github.com/CA18052/SIGPMAT/pull/51) · [#52](https://github.com/CA18052/SIGPMAT/pull/52)
- Las pruebas cubren repeticiones de propuestas, competencia por la última plaza y restauración en PostgreSQL desechable. [#53](https://github.com/CA18052/SIGPMAT/pull/53) · [#54](https://github.com/CA18052/SIGPMAT/pull/54) · [#55](https://github.com/CA18052/SIGPMAT/pull/55) · [#58](https://github.com/CA18052/SIGPMAT/pull/58)
- Se unificaron las versiones, se añadió el [paquete de fuentes verificable](docs/RELEASE.md) y se actualizó semver en el backend. [#46](https://github.com/CA18052/SIGPMAT/pull/46) · [#47](https://github.com/CA18052/SIGPMAT/pull/47) · [#49](https://github.com/CA18052/SIGPMAT/pull/49)

### Límites de la candidata

La cuota del proveedor puede limitar AURA. Quedan pendientes las pruebas en teléfonos físicos y con lector de pantalla. El ensayo de recuperación reutiliza roles y datos de prueba. No acredita uso clínico ni recuperación completa de producción. Las notas siguientes resumen el ciclo completo.

### Desde la base académica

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

This evaluation build is for isolated testing with synthetic data. Moving the manifests from 0.7.0-dev.0 to 0.7.0-rc.1 requires no migrations or dependency changes. Recent changes cover keyboard focus, CSV tests, HTTP headers, AURA privacy, PostgreSQL role checks, concurrent assignments, restore drills and verifiable source packaging. Provider quotas still apply. Physical devices and screen readers remain untested. The restore drill reuses cluster roles and does not establish clinical readiness or full production recovery.

Since the academic baseline, AURA filters tool results and drops rejected messages from history. Demo registration uses synthetic identifiers and account email validation was simplified. Disposable PostgreSQL tests cover permissions, confirmations, audit events and local-date shift reports. Tooling updates include TypeScript, Fastify, JWT, Argon2, CodeQL and Scorecard. The project now accepts contributions under [Apache 2.0](LICENSE). Keep both license and third-party notice files in frontend distributions. This section describes changes on main ahead of a tagged release.
