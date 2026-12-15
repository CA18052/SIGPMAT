# SIGPMAT · Registro de preparación para código abierto

**15 de diciembre de 2026 · Fase 0 en curso · 7 de 10 comprobaciones (70 %).**
El porcentaje cuenta comprobaciones de esta fase con el mismo peso. No mide la seguridad del producto ni el avance global. Base anterior a las intervenciones [d948e31](https://github.com/CA18052/SIGPMAT/tree/d948e31621fe7aa4395f446b3e097559b6978e01). Este documento no concede una licencia.

## Evidencias y límites

- [x] Inventario Git. 128 archivos, 77 commits en main, 19 ramas remotas y 18 PR fusionados. No se eliminaron ramas. Revisar equivalencia de cambios antes de archivar ramas.
- [x] Arquitectura y despliegue. React y Vite → Fastify → PostgreSQL en Neon. Render sirve la interfaz compilada y la API desde un servicio Node 24. AURA usa un proveedor configurable. Render indicaba la revisión base y GET /api/health respondió ok. Esto no valida las operaciones autenticadas.
- [x] Dependencias. El bloqueo del backend contenía un paquete indirecto con avisos críticos de npm para Windows. La interfaz no tenía bloqueo versionado. Ver cambios propuestos abajo.
- [x] Compilación y pruebas locales en Node 24. Backend con verificación de tipos, compilación y 14 pruebas de AURA. Frontend con compilación y 13 pruebas de sesión y Markdown. Con --experimental-test-coverage y filtros de src, Node informó 98,59 % de líneas en tres archivos cargados de AURA (diagnostico, propuestas y proveedor) y 94,71 % en dos de interfaz (session y auraMarkdown). Estos porcentajes excluyen los archivos no cargados. No se midió cobertura global ni se validó el flujo integral.
- [x] Revisión inicial de controles. Argon2, JWT de 15 minutos, comprobación de sesión y propuestas de AURA firmadas con caducidad. Búsqueda acotada de patrones en 284 objetos de archivo de Git sin coincidencias. No equivale a una auditoría exhaustiva.
- [x] Comunidad y documentación. Antes de los cambios, 0 estrellas, forks, issues abiertos o cerrados, versiones publicadas y PR abiertos. Perfil comunitario de GitHub del 14 %. Sin PR fusionados de terceros en los últimos 12 meses. Adopción, paquetes dependientes, descargas y puntuaciones OpenSSF sin verificar.
- [x] Reproducir instalación desde cero en PostgreSQL aislado, documentando qué scripts crean estructura, cargan ejemplos o solo verifican. Probar acceso, turnos y recuperación con datos sintéticos.
- [ ] Medir cobertura por módulo y verificar permisos negativos, caducidad, auditoría y límites de datos enviados a AURA sin conectar a producción.
- [ ] Completar inventario de titulares y permisos para código, documentación y recursos visuales con el equipo original de la Universidad de El Salvador. Aclarar el campo ISC de backend/package.json. Revisar avisos y atribuciones de dependencias distribuidas, incluido el uso de caniuse-lite en la cadena de compilación. No publicar licencia sin autorización.
- [ ] Verificar configuración de seguridad de GitHub, límites gratuitos y disponibilidad de métricas externas. Registrar fuente, fecha y ausencia de datos cuando corresponda.

## Cambios propuestos y verificación

| Rama y revisión | Archivos | Resultado local |
| --- | --- | --- |
| [fix/cross-spawn-7 · #19](https://github.com/CA18052/SIGPMAT/pull/19) · e43647e | backend/package-lock.json | cross-spawn 7.0.6 → 7.1.2. npm audit de un paquete crítico a cero. 14 pruebas aprobadas. CI del backend aprobada. |
| [ci/frontend-lock · #20](https://github.com/CA18052/SIGPMAT/pull/20) · 57bf060 y 3bee9c7 | frontend/package-lock.json y .github/workflows/frontend-ci.yml | npm ci, compilación, 13 pruebas aprobadas y cero avisos de npm audit. CI de frontend y backend aprobada. Comparación visual realizada. |
| [docs/oss-baseline · #21](https://github.com/CA18052/SIGPMAT/pull/21) · 8f6d961 | docs/OPEN_SOURCE.md | Registro inicial. Consultar el [historial del archivo](https://github.com/CA18052/SIGPMAT/commits/docs/oss-baseline/docs/OPEN_SOURCE.md) para identificar el commit. |

Reproducir en la rama correspondiente desde la raíz, sin credenciales de producción. Se usó Node 24.24.0. La ejecución directa de Node evitó una restricción local de IPC del lanzador tsx.

```sh
# PR 19
(cd backend && npm ci --ignore-scripts && npm audit && npm run typecheck && npm run build && node --import tsx --test tests/*.ts)
# PR 20
(cd frontend && npm ci --ignore-scripts && npm audit && npm run build && node --test tests/*.mjs)
```

## Actualización tras integrar los primeros cambios

El 15 de diciembre de 2026 se fusionaron #19 (4d29049) y #21 (2a07acc). El #20 se fusionó en 91796a2. La tabla anterior conserva los resultados previos a las fusiones.

En una instancia local desechable de PostgreSQL 18.7 se ejecutaron los scripts 01–08, 13 y 17–19 mediante el cliente pg, omitiendo las directivas de presentación de psql. Se observaron 26 tablas y cuatro roles funcionales. La API compilada respondió con 200 en salud, 201 en registro de visitante y 200 en login, perfil y consulta de turnos. Sin muestras clínicas ni llamadas a proveedores de IA. La [guía local](CONFIGURACION_LOCAL.md) recoge la secuencia.
Se repitió el proceso con psql 18.7 y parada ante el primer error, en el puerto local 55492. Los scripts 05 y 07 completaron los 20 escenarios SQL. Se generó una copia en formato personalizado y se restauró en otra base vacía con pg_restore en una transacción. Coincidieron los recuentos de tablas (26), roles (4), visitante sintético (1), turnos (0), restricciones (289) y disparadores de usuario (6). La consulta de turnos se probó con una lista vacía. No se restauró producción.

Se compararon las compilaciones de 2a07acc y del PR #20. El contenido de dist coincidió byte a byte. Las seis comparaciones de inicio de sesión y registro en Chromium a 390, 768 y 1440 px coincidieron píxel a píxel, sin desbordamiento horizontal. Esto no cubre las vistas autenticadas.

## Aportaciones al proyecto académico

El 15 de diciembre de 2026, Hugo Canizales (@CA18052) confirmó que desarrolló todo el código de la versión académica de SIGPMAT con asistencia de inteligencia artificial. Los demás integrantes del equipo participaron en la documentación, las pruebas y la exposición del proyecto.

Esta declaración describe el trabajo del equipo. Queda pendiente verificar los permisos de redistribución de la documentación, los recursos gráficos y los componentes de terceros antes de decidir el alcance de la licencia.

## Decisiones y próximos pasos

1. Prioridad alta. Ampliar pruebas locales de roles y comprobar el tratamiento de datos de AURA sin llamar a servicios externos.
2. Prioridad alta. Resolver derechos y documentar instalación reproducible. Mantener los permisos y datos personales fuera del repositorio público.
3. Prioridad media. Unificar npm test, ampliar pruebas de integración y revisar la discrepancia de versiones entre salud (0.6.0), API (1.0.0) e interfaz (0.1.0). Evaluar automatización de seguridad antes de activarla.
4. Prioridad posterior. Documentación bilingüe, plantillas, contribuciones piloto, accesibilidad e internacionalización según necesidades comprobadas.

En cada revisión registrar fecha, SHA, PR, pruebas y resultados, riesgos, bloqueos y siguiente tarea. Repetir las mediciones desde GitHub y los registros públicos. Separar colaboradores únicos de PR, versiones de descargas y OpenSSF Scorecard (prácticas de seguridad) de Criticality Score (importancia en el ecosistema). No equiparar métricas ausentes con cero.

## English summary

Phase 0 is in progress. Seven of ten baseline checks are documented. Two merged changes address an indirect backend dependency and reproducible frontend installs. Neither changes application code. The remaining checks cover integration and privacy tests, rights and attribution, and hosted security settings and metrics. No license is granted by this document. Use synthetic data only and keep credentials and private reports out of public issues.
