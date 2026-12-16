# SIGPMAT · Registro de preparación para código abierto

**15 de diciembre de 2026 · Fase 0 en curso · 9 de 10 comprobaciones (90 %).**
El porcentaje cuenta comprobaciones de esta fase con el mismo peso. No mide la seguridad del producto ni el avance global. Base anterior a las intervenciones [d948e31](https://github.com/CA18052/SIGPMAT/tree/d948e31621fe7aa4395f446b3e097559b6978e01). Consulta la [licencia vigente](../LICENSE). Los cortes anteriores se conservan como historial.

## Evidencias y límites

- [x] Inventario Git. 128 archivos, 77 commits en main, 19 ramas remotas y 18 PR fusionados. No se eliminaron ramas. Revisar equivalencia de cambios antes de archivar ramas.
- [x] Arquitectura y despliegue. React y Vite → Fastify → PostgreSQL en Neon. Render sirve la interfaz compilada y la API desde un servicio Node 24. AURA usa un proveedor configurable. Render indicaba la revisión base y GET /api/health respondió ok. Esto no valida las operaciones autenticadas.
- [x] Dependencias. El bloqueo del backend contenía un paquete indirecto con avisos críticos de npm para Windows. La interfaz no tenía bloqueo versionado. Ver cambios propuestos abajo.
- [x] Compilación y pruebas locales en Node 24. Backend con verificación de tipos, compilación y 14 pruebas de AURA. Frontend con compilación y 13 pruebas de sesión y Markdown. Con --experimental-test-coverage y filtros de src, Node informó 98,59 % de líneas en tres archivos cargados de AURA (diagnostico, propuestas y proveedor) y 94,71 % en dos de interfaz (session y auraMarkdown). Estos porcentajes excluyen los archivos no cargados. No se midió cobertura global ni se validó el flujo integral.
- [x] Revisión inicial de controles. Argon2, JWT de 15 minutos, comprobación de sesión y propuestas de AURA firmadas con caducidad. Búsqueda acotada de patrones en 284 objetos de archivo de Git sin coincidencias. No equivale a una auditoría exhaustiva.
- [x] Comunidad y documentación. Antes de los cambios, 0 estrellas, forks, issues abiertos o cerrados, versiones publicadas y PR abiertos. Perfil comunitario de GitHub del 14 %. Sin PR fusionados de terceros en los últimos 12 meses. Adopción, paquetes dependientes, descargas y puntuaciones OpenSSF sin verificar.
- [x] Reproducir instalación desde cero en PostgreSQL aislado, documentando qué scripts crean estructura, cargan ejemplos o solo verifican. Probar acceso, turnos y recuperación con datos sintéticos.
- [x] Medir cobertura por módulo y verificar permisos negativos, caducidad, auditoría y límites de datos enviados a AURA sin conectar a producción.
- [ ] Finalizar el expediente de procedencia visual y de componentes externos. Se verificaron los avisos del frontend. Queda documentar el alcance exacto de los recursos generados y los avisos de cualquier distribución que incluya dependencias instaladas del servidor.
- [x] Verificar configuración de seguridad de GitHub, límites gratuitos y disponibilidad de métricas externas. Registrar fuente, fecha y ausencia de datos cuando corresponda.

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

El 15 de diciembre de 2026, Hugo Canizales (@CA18052) confirmó que desarrolló todo el código de la versión académica de SIGPMAT con asistencia de inteligencia artificial. También confirmó que elaboró la documentación académica incluida en el repositorio, que los retratos ficticios fueron generados con IA y que el repositorio no incluye materiales elaborados por sus compañeros. Se reconoce la participación del equipo de la Universidad de El Salvador en las pruebas y la exposición.

La declaración se refiere a los materiales académicos. Los componentes externos conservan sus propias condiciones. El titular autorizó Apache 2.0 para los materiales propios.

## Seguimiento al 15 de diciembre de 2026

Corte en f3fa70d, anterior al PR que actualiza este registro. Se cuentan comprobaciones de auditoría, no garantías de seguridad. La comprobación de configuración registra el estado encontrado. Las acciones correctivas siguen pendientes cuando se indica.

| PR integrado | Commit | Cambios y evidencia |
| --- | --- | --- |
| [#22](https://github.com/CA18052/SIGPMAT/pull/22) | f04ca96 | Guía local y ensayo de restauración en PostgreSQL 18.7 |
| [#23](https://github.com/CA18052/SIGPMAT/pull/23) | 4c007b7 | npm test en los dos paquetes, clúster temporal en CI y pruebas del visitante |
| [#24](https://github.com/CA18052/SIGPMAT/pull/24) | a2f0c5f | Filtrado de AURA y recuperación del chat. Prueba en Chromium a 390 y 1440 px con proveedor simulado |
| [#25](https://github.com/CA18052/SIGPMAT/pull/25) | 0a631c0 | Guía bilingüe, capturas y contraste de 42 rutas HTTP y 26 tablas con el código |
| [#26](https://github.com/CA18052/SIGPMAT/pull/26) | 8e44b96 | Separación de permisos, confirmación de un uso, caducidad y eventos de auditoría en PostgreSQL desechable |
| [#27](https://github.com/CA18052/SIGPMAT/pull/27) | b9a31e5 | Acciones fijadas por SHA, permisos de lectura, Dependabot mensual y npm audit en ambos bloqueos. La API de revisión de dependencias devolvió 403 |
| [#28](https://github.com/CA18052/SIGPMAT/pull/28) | edaa5a5 | Formulario con datos ficticios y alias opcional. Registro y entrada verificados en dos anchos |
| [#31](https://github.com/CA18052/SIGPMAT/pull/31) | e53056a | Formularios bilingües validados, plantilla de revisión, tres mejoras candidatas y plan de producto |
| [#32](https://github.com/CA18052/SIGPMAT/pull/32) | f3fa70d | Tipos de Vite. El mismo código compiló con TypeScript 5.9.3 y 7.0.2 y produjo archivos idénticos |

La [guía de pruebas](TESTING.md) distingue las 18 pruebas unitarias del backend, 13 de interfaz, 20 escenarios SQL y 10 subpruebas HTTP. Con archivos no cargados incluidos, c8 midió 3,87 % y 5,12 % de líneas en los conjuntos unitarios de backend y frontend respectivamente. No son porcentajes de integración. Las pruebas de IA no invocaron un proveedor real.

### Métricas y controles

- [Perfil de comunidad de GitHub](https://api.github.com/repos/CA18052/SIGPMAT/community/profile) del 14 % inicial al 28 %. Se observaron cero estrellas, forks, issues y releases. No hay descargas de versiones que medir. No se acreditaron dependientes, adopción, Criticality Score ni Scorecard.
- [PR de terceros fusionados](https://github.com/CA18052/SIGPMAT/pulls?q=is%3Apr+is%3Amerged+-author%3ACA18052+merged%3A%3E%3D2025-12-15) en la ventana de doce meses al corte: cero. En cada corte ajustar la fecha, excluir bots y deduplicar autores. No contar PR en revisión como aportes aceptados.
- La API de GitHub indicó que main estaba sin protección y los reportes privados estaban desactivados. Revisar ambos ajustes con el propietario. No publicar detalles de seguridad en issues. El conector usado no ofrece escritura de estos ajustes.
- [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) usa ejecutores estándar de Linux en este repositorio público. No se habilitaron ejecutores de pago ni fusiones automáticas. El análisis npm no sustituye a CodeQL o a una auditoría completa.
- Dependabot abrió los PR [#29](https://github.com/CA18052/SIGPMAT/pull/29) y [#30](https://github.com/CA18052/SIGPMAT/pull/30). El primero requería los tipos aportados por #32. Repetir CI sobre la base actual antes de decidir cada actualización.

### Derechos y próximos pasos en el corte de #33

La revisión de package-lock.json encontró 170 entradas de dependencias del backend y 119 del frontend, contando variantes opcionales. Las declaraciones incluyen MIT, ISC, Apache-2.0, BSD-2-Clause y BSD-3-Clause. caniuse-lite figura como dependencia de desarrollo bajo CC-BY-4.0. Este inventario no establece qué archivos se redistribuyen ni certifica compatibilidad.

1. Aclarar el campo ISC del paquete privado, el alcance de las autorizaciones sobre documentación y recursos gráficos, en especial equipo-realista.jpg, y las atribuciones aplicables. No publicar una licencia general sin aprobación expresa.
2. Revisar el canal privado de seguridad y las reglas de rama antes de convocar contribuciones. Verificar cualquier cambio de dependencias en un entorno aislado.
3. Seguir el [plan de evolución](EVOLUCION.md) y las [mejoras propuestas](MEJORAS.md). Ampliar cobertura de reportes y turnos. Aclarar la discrepancia entre las versiones de salud, backend y frontend.

## English summary

Nine of ten baseline checks are documented. Rights and redistribution review remains open. Apache 2.0 applies to original SIGPMAT materials. Branch protection and private vulnerability reporting were enabled after the initial assessment. See [material provenance](PROVENANCE.md). See [testing](TESTING.md) for coverage limits. Use synthetic data only and keep private reports out of public issues.

## Seguimiento después de #33

- Base `4fa9604`. Se ensayaron juntos los manifiestos y archivos de bloqueo de #29 y #30 sobre esta base. En ambos paquetes pasaron instalación limpia, auditoría npm sin avisos, tipos, compilación y 31 pruebas unitarias en total. En PostgreSQL 18 desechable pasaron 20 comprobaciones SQL y 10 casos de integración. La salida de Vite fue idéntica con TypeScript 5 y 7. Este ensayo local no actualiza el estado de CI de cada PR.
- [Controles de seguridad](../.github/workflows/security.yml) ejecuta CodeQL para JavaScript y TypeScript y muestra en Actions los indicadores de OpenSSF Scorecard. Revisar las alertas en Security y el resumen de la ejecución en main. Una ejecución exitosa confirma que terminó el análisis. Revisar las alertas por separado. N/D indica falta de evaluación. Se desactivó el envío de resultados al servicio de Scorecard. Criticality Score mide la importancia del proyecto en el ecosistema y sigue pendiente.
- For maintainers: review CodeQL alerts in Security and Scorecard checks in the Actions summary on main. N/D means unavailable. Neither workflow requires production credentials.

### Corte de seguridad y reportes · 15 de diciembre de 2026

- [PR #34](https://github.com/CA18052/SIGPMAT/pull/34), commit bf7cf02. [Scorecard en main](https://github.com/CA18052/SIGPMAT/actions/runs/49580131573) dio **5.6/10** con 18 controles, dos de ellos sin dato. La ejecución de PR mostró 8/10 sobre 11 controles. Comparar únicamente mediciones con el mismo alcance. No es un porcentaje de seguridad ni el Criticality Score.
- Pendientes prioritarios con puntuación cero: protección de rama, revisión de código, política de reporte de seguridad y licencia. Verificar un canal privado antes de anunciarlo. Solicitar revisión independiente cuando exista un segundo mantenedor. El resultado de un análisis automatizado no certifica ausencia de vulnerabilidades.
- Rama test/coverage-reports. Dos casos nuevos en backend/tests/integration/visitor.test.mjs. Pasaron localmente los 12 casos de integración con datos sintéticos. Ver [procedimiento](TESTING.md). Queda por comprobar la restricción por jefatura con varias áreas. La fase 0 sigue al 90 %.

### Actualizaciones y política de seguridad · 15 de diciembre de 2026

- [#29](https://github.com/CA18052/SIGPMAT/pull/29) · 6dffd45. TypeScript del frontend pasó de 5.9.3 a 7.0.2. La verificación del frontend pasó tras incorporar los tipos de Vite de #32.
- [#30](https://github.com/CA18052/SIGPMAT/pull/30) · dbb9f93. Actualizaciones de Fastify, JWT y Argon2. Ambos PR de Dependabot pasaron CI de backend, CodeQL y Scorecard antes de fusionarse. Excluir los bots del recuento de colaboradores externos.
- El árbol combinado coincide con el ensayo local. Pasaron tipos, compilación, 18 pruebas del backend y 13 del frontend. npm audit informó cero vulnerabilidades conocidas en ambos paquetes al corte. No se modificaron el esquema ni las credenciales.
- Rama docs/security-policy. Se vincula [SECURITY.md](../SECURITY.md) desde ambos README. La publicación de instrucciones no habilita el formulario. Al corte, la API indicó que el reporte privado y la protección de main seguían desactivados. Comprobar ambos ajustes con acceso administrativo. La revisión de derechos sigue pendiente.

### Validación de cuentas y canal de seguridad · 15 de diciembre de 2026

- Tras [#36](https://github.com/CA18052/SIGPMAT/pull/36) (82bbb99), Render sirvió la versión integrada con 12/12 verificaciones públicas. [Scorecard en main](https://github.com/CA18052/SIGPMAT/actions/runs/49589039931) registró 6.1/10 y Security-Policy 10/10. Perfil comunitario al 42 %.
- Se activó el formulario privado de GitHub y se verificó el cambio desde los ajustes. Seguir [SECURITY.md](../SECURITY.md) para reportar incidentes.
- Rama fix/email-validation. Validación de correo en backend/src/usuarios/correo.ts y routes.ts. Cuatro pruebas nuevas en backend/tests/usuarios-correo.test.ts. Pasaron compilación, tipos y 22 pruebas unitarias. En una comparación local de cadenas de hasta ocho caracteres con el alfabeto a, punto, arroba y espacio, los 87 381 resultados coincidieron con el validador anterior. La comparación es acotada. No certifica conformidad con todos los formatos de correo.
- [PR #37](https://github.com/CA18052/SIGPMAT/pull/37), cambio de código 0bbdab2. Se activaron el gráfico de dependencias y las alertas de Dependabot. La API confirmó el canal privado y [las reglas vigentes de main](https://api.github.com/repos/CA18052/SIGPMAT/rules/branches/main). La regla 29602036 exige PR y los trabajos de GitHub Actions `typescript` y `codeql`, e impide borrado y push forzado. Cero aprobaciones humanas obligatorias mientras haya un único mantenedor. Revisar este umbral al incorporar revisores. El trabajo de frontend se ejecuta por rutas. Verificar sus resultados cuando corresponda.
- Antes de renombrar un trabajo obligatorio o limitar sus eventos, actualizar la regla para evitar que queden PR bloqueados. Comprobar el cierre de la alerta en la pestaña Security tras el análisis en main. Se mantiene pendiente la verificación de derechos.

### Participación y procedencia · 15 de diciembre de 2026

- [#37](https://github.com/CA18052/SIGPMAT/pull/37) se integró como dfba73b con la protección activa. CodeQL cerró la alerta como corregida. Render sirvió el commit con 12/12 comprobaciones públicas. [Scorecard](https://github.com/CA18052/SIGPMAT/actions/runs/49593176240) registró 6.4/10. Criticality Score sigue pendiente.
- Rama docs/community-guidelines. Se enlazaron [CONTRIBUTING.md](../CONTRIBUTING.md), [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) y [PROVENANCE.md](PROVENANCE.md) desde ambos README. Se corrigió la descripción de los retratos en DEMO_EL_SALVADOR_2026.md. Los ocho comandos de la guía pasaron con Node 24, 22 pruebas del backend y 13 del frontend. Los retratos compilados coincidieron con los originales.
- Fase 0 en 9/10. Se aceptan informes y propuestas. Siguen pendientes los permisos por material, la decisión sobre ISC y la autorización de la licencia general antes de recibir código externo.

### Autoría y avisos de dependencias · 15 de diciembre de 2026

- [#38](https://github.com/CA18052/SIGPMAT/pull/38), a0d37e6. Perfil comunitario al 71 %, Scorecard 6.4/10 y 12/12 comprobaciones públicas en Render.
- Rama docs/academic-authorship. Se actualizó [el inventario](PROVENANCE.md) según la aclaración del autor. Vite genera los avisos de las bibliotecas del navegador y frontend-ci.yml verifica los tres textos originales mediante frontend/scripts/check-notices.mjs. Pasaron tipos, compilación y 13 pruebas de frontend. Dos copias de prueba con avisos ausentes o incompletos fueron rechazadas. El resto del contenido de dist coincidió con a0d37e6.
- Fase 0 en 9/10. Pendientes las condiciones aplicables a las imágenes generadas, la revisión del campo ISC y de los componentes que se redistribuyan fuera del frontend. No se adoptó una licencia general.

### Licencia de SIGPMAT · 15 de diciembre de 2026

- [#39](https://github.com/CA18052/SIGPMAT/pull/39), d381098. Los tres avisos de terceros se verificaron en Render. Pasaron 12/12 comprobaciones públicas.
- Rama legal/apache-2.0. El titular autorizó [Apache 2.0](../LICENSE) para el material propio y la sustitución de ISC en el backend. Se actualizaron ambos manifiestos y sus archivos de bloqueo sin cambiar versiones de dependencias. El historial de versiones previas se conserva. El [inventario](PROVENANCE.md) recoge la declaración sobre ChatGPT y Adobe.
- Ambos README, [CONTRIBUTING.md](../CONTRIBUTING.md) y las [propuestas](MEJORAS.md) admiten contribuciones externas. La compilación del frontend copia LICENSE y la CI comprueba su contenido junto con los avisos de terceros.
- Pruebas locales con Node 24. Instalaciones limpias, tipos, ambas compilaciones, 22 pruebas del backend y 13 del frontend. La única diferencia en dist respecto de d381098 fue LICENSE.txt. Queda comprobar el reconocimiento de la licencia en GitHub y la entrega del archivo tras el despliegue.

### Verificación de la licencia y documentación de publicación · 15 de diciembre de 2026

- El [PR #40](https://github.com/CA18052/SIGPMAT/pull/40) se integró en a52eea8. La [API de GitHub](https://api.github.com/repos/CA18052/SIGPMAT/license) reconoció Apache-2.0. El perfil comunitario pasó del 71 % al 85 %. [Scorecard](https://github.com/CA18052/SIGPMAT/actions/runs/49653147572) informó 10/10 en License y 6.6/10 en total. Criticality Score sigue sin verificar.
- Pasaron los tres flujos de CI. Render sirvió a52eea8 con 12/12 comprobaciones públicas. [LICENSE.txt](https://sigpmat-demo.onrender.com/LICENSE.txt) y [THIRD-PARTY-NOTICES.txt](https://sigpmat-demo.onrender.com/THIRD-PARTY-NOTICES.txt) respondieron HTTP 200 y coincidieron byte por byte con la compilación local.
- Rama docs/project-record. Se enlazaron [créditos](../AUTHORS.md), [historial](../CHANGELOG.md) y [hoja de ruta](../ROADMAP.md) desde ambos README. Se actualizó el [plan técnico](EVOLUCION.md). Las referencias del historial se contrastaron con los commits de main. Los cambios siguen agrupados sin etiqueta de versión.
- Fase 2: licencia publicada y recepción de PR abierta. El alcance se limita a los derechos disponibles sobre cada material. Antes de la primera versión, comprobar la instalación independiente, verificar avisos del artefacto elegido y revisar las condiciones de cualquier contenido adicional. Se mantiene el criterio pendiente de la fase 0.

### Comunidad y ensayo de distribución · 15 de diciembre de 2026

El [PR #41](https://github.com/CA18052/SIGPMAT/pull/41) se integró en b2fcc9d. En la rama docs/community-triage se actualizaron ambos README, CONTRIBUTING, ROADMAP, MEJORAS y este registro. Se añadieron enlaces al selector de issues y la [guía de publicación](RELEASE.md).

Fase 6, avance de este bloque de incorporación de colaboradores, 5 de 6 verificaciones (83 %).

- [x] Activar [Discussions](https://github.com/CA18052/SIGPMAT/discussions) para consultas e ideas. Los reportes sensibles siguen el [canal privado](../SECURITY.md).
- [x] Publicar tareas con cuatro criterios de aceptación cada una. [Teclado móvil](https://github.com/CA18052/SIGPMAT/issues/42), [exportación CSV](https://github.com/CA18052/SIGPMAT/issues/43) y [concurrencia en PostgreSQL](https://github.com/CA18052/SIGPMAT/issues/44).
- [x] Verificar etiquetas de pruebas y dificultad en las tres tareas.
- [x] Agruparlas en el [hito de validación](https://github.com/CA18052/SIGPMAT/milestone/1) sin asignación ni fecha impuesta.
- [x] Documentar cómo elegir una tarea, coordinar su alcance y preparar un PR en español e inglés.
- Opcional desde el cambio de criterio del 15 de diciembre. Recoger observaciones de colaboradores externos sobre la instalación. La creación de issues por el mantenedor no demuestra adopción externa.

Ensayo local de fase 5 con Node 24 y un archivo de fuentes de b2fcc9d. Pasaron instalación, verificación de tipos, compilación y 35 pruebas (22 del servidor y 13 de la interfaz). Se verificaron tres avisos MIT y la copia de LICENSE. Quedan pendientes la definición de versión del producto y la validación del artefacto final antes de etiquetar.

### Preparación de versión · 15 de diciembre de 2026

- [PR #45](https://github.com/CA18052/SIGPMAT/pull/45) integrado en 6773012. Render aprobó 12 comprobaciones públicas. El ensayo de restauración en PostgreSQL 18.7 coincidió en las 26 tablas.
- Fase 5, rama chore/release-version. Avance local del control de versiones, 3 de 4 comprobaciones (75 %). Coinciden los dos manifiestos y los dos lockfiles, la API compilada devuelve la versión esperada y la restauración local conserva las 26 tablas. Queda verificar la versión desplegada después de integrar.
- Se actualizaron los metadatos, server.ts, las pruebas de versión e integración, el historial y la [guía de versiones](RELEASE.md). Pasaron 23 pruebas de backend, 13 de frontend y 13 escenarios de integración en una instancia desechable. Sin cambios de dependencias ni esquema.
- Riesgo de distribución parcial. Conservar backend/package.json junto a dist y comprobar la revisión en Render. Antes de publicar queda validar la instalación independiente y revisar el artefacto, el hito y las notas.

### Revisión de distribución · 15 de diciembre de 2026

El [PR #46](https://github.com/CA18052/SIGPMAT/pull/46) se integró en 321331a. La API desplegada anunció 0.7.0-dev.0 y las 12 comprobaciones públicas pasaron. El control de versiones alcanzó 4/4.

- Fase 5, rama build/source-package. Se incorporan el empaquetador, su prueba aislada, las instrucciones en [RELEASE](RELEASE.md), el [formulario de validación](VALIDACION.md) y este registro. La herramienta no crea etiquetas ni publica versiones.
- Ensayo sobre 321331a, 3 de 4 pasos de validación del ZIP (75 %). Se cotejaron 163 archivos con Git, se compilaron y probaron ambos paquetes (23 + 13 pruebas) y se verificó la integración y restauración con 26 tablas en PostgreSQL 18.7. Queda la prueba por una persona independiente. Revisar contenido y avisos antes de compartir el artefacto definitivo.
- Fases 6 y 9, corte anterior a este PR. La API de GitHub mostró tres issues abiertos, cero cerrados, cero estrellas, forks y versiones, y [perfil comunitario](https://api.github.com/repos/CA18052/SIGPMAT/community/profile) del 85 %. Los dos PR fusionados de otros autores en SIGPMAT correspondían a Dependabot. No se acreditó adopción externa.
- [Scorecard](https://github.com/CA18052/SIGPMAT/actions/runs/49658730808) de main en 321331a registró 6.6/10. Criticality Score sigue sin verificar.

### Validación por un único mantenedor y seguridad HTTP · 15 de diciembre de 2026

El [PR #47](https://github.com/CA18052/SIGPMAT/pull/47) quedó integrado en 763594a. El ZIP de 166 archivos coincidió con Git y Render aprobó 12 comprobaciones.

- Decisión del mantenedor para las fases 5 y 6. El ensayo desde un ZIP limpio sustituye el requisito anterior de reunir a otros participantes. Los registros anteriores conservan el criterio de su fecha. La colaboración externa sigue abierta y se mide aparte. No se atribuye validación a terceros ni se modifican los créditos académicos.
- Rama security/release-checks. Se actualizaron ROADMAP, EVOLUCION, RELEASE, VALIDACION, TESTING y este registro. El [script de validación](../scripts/validar-fuentes.sh) prueba el empaquetador, extrae el ZIP y ejecuta instalación, tipos, pruebas, compilaciones y comprobación de avisos. Al ejecutar el script se usa HEAD, sin cambios locales pendientes.
- Fase 4. En server.ts se aplican cabeceras predeterminadas antes de autenticar. La prueba de integración de visitante detectó cabeceras ausentes antes de la corrección y aprobó los 14 escenarios después. Los recursos estáticos conservan su política de caché al entregarse correctamente.
- Bloque local de validación de fuentes, 4/4 (100 %). ZIP e integridad, pruebas y compilación de ambos paquetes (23 + 13), integración en PostgreSQL 18.7 y restauración con recuentos y huellas coincidentes en 26 tablas. El resultado corresponde a la revisión local probada. Cada versión requiere repetirlo sobre el commit seleccionado.
- Pendientes para publicar. Comprobar la entrega HTTP de la revisión integrada y revisar alertas, materiales incluidos, cambios conocidos y alcance de la etiqueta. La validación local no certifica seguridad integral ni aptitud clínica.

### Mantenimiento de dependencias · 15 de diciembre de 2026

- [PR #48](https://github.com/CA18052/SIGPMAT/pull/48) integrado en 1bfa9d4. Pasaron los controles de [backend](https://github.com/CA18052/SIGPMAT/actions/runs/49661726697) y [seguridad](https://github.com/CA18052/SIGPMAT/actions/runs/49661726360). Se repitieron las pruebas desde el ZIP de main, incluida la restauración. En Chromium local se verificaron registro ficticio, inicio de sesión, consulta de turnos, salida y recarga sin sesión.
- Fase 4, rama security/semver-patch. Se actualizó únicamente la entrada de semver en backend/package-lock.json de 7.8.5 a 7.8.6, sin cambiar Fastify ni agregar dependencias directas. npm ls verificó la versión transitiva instalada. Pasaron tipos, compilación, 23 pruebas de backend, integración y restauración de 26 tablas.
- Revisar Dependabot además de npm audit, ya que sus informes pueden diferir. Confirmar el resultado en GitHub después de integrar y comprobar el despliegue antes de seleccionar un paquete para distribución.

### Privacidad y autorización de AURA · 15 de diciembre de 2026

- El [PR #49](https://github.com/CA18052/SIGPMAT/pull/49) quedó integrado en 464679e. GitHub confirmó la corrección de la alerta de dependencias. [Scorecard](https://github.com/CA18052/SIGPMAT/actions/runs/49662277388) registró 6.7/10. Render aprobó 12/12 comprobaciones.
- Fase 4, rama security/aura-data-boundary. Se actualizaron privacidad.ts, routes.ts, las pruebas de privacidad y propuestas, visitor.test.mjs, la [guía de AURA](AURA.md) y este registro. La validación del contenido precede a la selección del proveedor y cubre ambos roles del historial.
- Bloque local de AURA, 4/4 comprobaciones (100 %). Filtrado de campos anidados, rechazo de entradas sensibles, límite exacto de caducidad y rechazo de una propuesta inválida tras reautenticación. Se detectaron fallos en las nuevas pruebas de privacidad antes del cambio. Tras la corrección pasaron 26 pruebas de backend y 16 escenarios de integración en PostgreSQL 18.7. Coincidieron 26 tablas restauradas.
- El filtro reconoce patrones y puede omitir casos o generar falsos positivos. Solo se emplearon datos ficticios. No se evaluaron respuestas de proveedores externos. Queda verificar el ZIP, la interfaz y la revisión desplegada.

### Control del rol de aplicación · 15 de diciembre de 2026

El [PR #50](https://github.com/CA18052/SIGPMAT/pull/50) quedó integrado en 1fae36c. Render sirvió esa revisión y pasaron las 12 comprobaciones públicas. El mantenedor retiró manualmente los accesos de edición anteriores al proyecto Neon. La revisión de membresías confirmó el cambio. La rotación de contraseñas es una operación separada.

Fase 4, rama ops/role-check. Se actualizaron la guía de despliegue, las instrucciones de permisos, el instalador histórico y la integración de PostgreSQL. Se añadieron la [guía de accesos](ACCESOS.md) y una [consulta de solo lectura](../database/neon/verificar_rol.sql). El instalador comprueba el rol antes de las migraciones y evita pasar las URL como argumentos de procesos externos.

Ensayo técnico local, 3/3 controles (100 %). PostgreSQL 18.7 devolvió el resultado esperado en ocho estados de permisos. Se comprobaron seis casos del instalador con psql simulado y la consulta de lectura se ejecutó en Neon. Pendientes de operación: verificar el usuario efectivo de la conexión desplegada y ensayar el cambio de credenciales en un entorno aislado. No se ejecutó el instalador en producción.

### Fase 4 · Verificar el rol en ejecución

Rama `security/runtime-role`. El servidor registra un diagnóstico interno de identidad por arranque con DATABASE_URL. Archivos de referencia en [accesos](ACCESOS.md), [diagnóstico](../backend/src/rol-db.ts), [servidor](../backend/src/server.ts) y [pruebas](../backend/tests/rol-db.test.ts). Verificación local completada en 3 de 3 grupos (100 % local): 30 pruebas unitarias del backend, 18 de integración y cuatro estados reales en PostgreSQL 18.7, incluida la diferencia entre usuario de sesión y rol efectivo. La evidencia de despliegue se registra en el PR. Una discrepancia exige revisión privada antes de cambiar credenciales. La fase permanece abierta.

### Fase 4 · Ejecución única de propuestas AURA

Rama `test/aura-single-use`. En [la integración de PostgreSQL](../backend/tests/integration/visitor.test.mjs) se envía una propuesta firmada de turno con dos confirmaciones independientes en paralelo. Criterios locales cumplidos 3/3 (100 % de este caso): ningún turno antes de ejecutar, una aceptación y un rechazo por duplicado, un único turno nuevo con dos cupos. Tres ejecuciones locales de 19/19 en PostgreSQL 18.7. Sin proveedor de IA ni datos reales. El primer ensayo llegó al límite de solicitudes. Se consolidó la comprobación de confirmación inválida en el caso de reutilización, conservando el límite. Quedan fuera de esta prueba la generación del modelo y los otros tipos de propuesta. Seguimiento del despliegue en el PR.

### Fase 4 · Alta y asignación mediante AURA

Rama `test/aura-personal`. Cambios en [integración](../backend/tests/integration/visitor.test.mjs), [guía](TESTING.md) y bitácora. PostgreSQL 18.7 local, 20/20 pruebas aprobadas. Criterios de este caso 3/3 (100 %): rechazo sin confirmación y sin escrituras, alta y asignación autorizadas con verificación de filas, rechazo de ambas repeticiones incluso tras reiniciar la API para la asignación. Sin llamadas al modelo. La fase sigue abierta.

Revisión de publicación del 16 de diciembre de 2026. Versión de desarrollo 0.7.0-dev.0 sin etiqueta. El [hito](https://github.com/CA18052/SIGPMAT/milestone/1) mantiene pendientes la validación móvil (#42), el CSV (#43) y la última plaza concurrente (#44). Priorizar #44 antes de una versión estable. El caso de turno duplicado no prueba la competencia entre empleados distintos. Registrar restauración, artefacto y revisión de seguridad del candidato según [RELEASE.md](RELEASE.md).

### Fase 4 · Concurrencia en la última plaza

Rama `test/last-slot`, [#44](https://github.com/CA18052/SIGPMAT/issues/44). Se incorporó [la prueba](../backend/tests/integration/last-slot.test.mjs) al comando de integración de backend/package.json. Guía en [TESTING.md](TESTING.md). Se cumplieron 4/4 criterios locales del asunto en tres clústeres nuevos de PostgreSQL 18.7. En cada uno pasaron las 20 pruebas anteriores y la nueva. Dos empleados elegibles por separado, espera comprobada por una tercera sesión, primera operación confirmada y segunda rechazada por cupos completos (23514), una fila activa. El cierre de conexiones revierte transacciones pendientes. No se modificó el esquema. Quedan la revisión móvil y el CSV del hito. Verificación de CI en el PR.

### Fase 4 · Exportación de cobertura (#43)

Rama `test/coverage-csv`. Se separó la función pura en frontend/src/cobertura.ts y se mantuvo la descarga en Reportes.tsx. Se añadieron pruebas en frontend/tests/cobertura.test.mjs. Criterios locales 4/4. Compilación y 16 pruebas del frontend aprobadas. LibreOfficeDev Calc 26.8.0.0.alpha0 importó en modo sin interfaz el CSV sintético en UTF-8 con punto y coma. La hoja guardada como XLSX conservó ocho columnas, la tilde, las comillas y el punto y coma dentro de una celda, los valores 0 y 33, la fila TOTAL y el nombre con prefijo de fórmula como texto. No se verificaron otros programas de hojas de cálculo.

### Fase 7 · Registro con teclado (#42)

Rama `fix/registro-teclado`. RegistroPublico.tsx devuelve el foco a la repetición y retira la alerta al coincidir las claves. Guía enlazada desde TESTING.md. [Resultados y límites](REGISTRO_TECLADO.md). Criterios locales 4/4, tres recorridos sin POST, 16 pruebas del frontend y compilación aprobadas. Pendiente validar con tecnología de asistencia y dispositivo físico antes de afirmar compatibilidad general.

### Fase 5 · Restauración en CI

Rama `ci/restore-check`. Se añadió scripts/ensayar-restauracion-ci.sh al flujo backend-ci.yml y se actualizó TESTING.md. PostgreSQL 18.7 local desechable tras 21 pruebas de integración. Criterios locales 3/3, restauración en base nueva, comparación de datos y lectura con sigpmat_app, rechazo de un destino existente. Sin cambios de esquema ni acceso a producción. La ejecución en contenedor se registra en el PR. La recuperación completa de un clúster sigue fuera del alcance de esta prueba.

### Fases 5 y 9 · 0.7.0-rc.1 · 2026-12-16

Rama `release/0.7.0-rc.1`. Se actualizaron CHANGELOG.md y los dos manifiestos con sus lockfiles. Hito de validación 3/3 asuntos resueltos (100 % de ese hito). Restauración integrada en [#58](https://github.com/CA18052/SIGPMAT/pull/58). La candidata se identifica por commit y SHA-256 en el PR. Aún faltan la decisión de publicación y las pruebas de accesibilidad en dispositivos físicos. Sin etiqueta estable.

Corte público del 16 de diciembre antes de #58. 0 estrellas y 0 forks. Las únicas dos contribuciones de otras cuentas fusionadas en los repositorios públicos del mantenedor en la ventana consultada fueron de Dependabot. Se excluyen bots al contar colaboradores humanos. No hay una medición verificada de Criticality Score. Ejecutar Scorecard no determina ese valor.

### Fases 4 y 7 · Cobertura en pantalla pequeña

Rama `test/mobile-coverage`. En la primera candidata se detectaron contraste insuficiente, discrepancias entre etiquetas visibles y nombres accesibles y una tabla sin acceso por teclado. Se ajustaron App.tsx, Reportes.tsx y styles.css. Prueba en frontend/tests/browser con Playwright Core y axe-core solo de desarrollo, incorporada al flujo del frontend. [Guía](TESTING.md). Ensayo local con Chromium 158 en 3/3 anchos, tres vistas por ancho, foco, navegación y descarga de CSV con datos sintéticos. Comprobación limitada a las vistas ensayadas. Pendientes de verificación en teléfono y con lector de pantalla.

### Fases 4 y 7 · Vigencia del reporte

Rama `fix/coverage-period`. En 3d05a90 se reprodujo un fallo en Reportes.tsx con una respuesta 503 simulada. Tras cambiar el período se podía descargar el CSV de la consulta anterior. Ahora se ocultan los datos al editar, se descartan respuestas con fechas ajenas al período solicitado y se cancela la consulta al desmontar. El ensayo en frontend/tests/browser/cobertura.mjs cubre edición, respuesta con fechas incorrectas, indisponibilidad temporal y recuperación con CSV de las fechas correctas. Validación local en 3/3 anchos. La prueba usa respuestas sintéticas.

### Fases 5, 6 y 7 · Candidata 0.7.0-rc.2

Rama `release/rc2-validation`. Las correcciones [#60](https://github.com/CA18052/SIGPMAT/pull/60) y [#61](https://github.com/CA18052/SIGPMAT/pull/61) motivan otra candidata. Se sincronizaron los dos manifiestos y sus lockfiles, el historial y [las tareas abiertas](MEJORAS.md). Se crearon tres asuntos de tres niveles con criterios verificables (#62–64). Ninguno cuenta como adopción ni contribución externa. El ensayo local anterior a la fusión se documenta en el PR junto con la huella del paquete final. Pendientes la validación externa y la decisión de etiquetado. Sin cambios en dependencias en este incremento de versión.

### 16 de diciembre de 2026 · Validación previa a 0.7.0

2 de 3 escenarios reproducidos internamente. [Impresión](https://github.com/CA18052/SIGPMAT/issues/63) en Chromium 158, seis páginas A4 con las 50 filas en orden y los nombres junto a sus cifras tras corregir los saltos. [Cancelación](https://github.com/CA18052/SIGPMAT/issues/64) comprobada dos veces en bases desechables, incluido el rechazo y la lectura posterior. [Reproducción](TESTING.md). Sigue pendiente la [prueba física](https://github.com/CA18052/SIGPMAT/issues/62) y la revisión por otra persona.

### Fases 5–7 · Preparación de 0.7.0 · 16 de diciembre de 2026

Rama `release/stable-070` sobre [#66](https://github.com/CA18052/SIGPMAT/pull/66) (7bba6f4). Se sincronizan manifiestos y lockfiles, historial, guías de entrada y seguimiento. Alcance académico con datos ficticios. Hito inicial 3/3 resueltos. Segundo grupo 2/3. En Chromium 158 con tacto simulado a 320×480, 390×460, 844×300, 360×640 y 390×844 se observaron campo y alerta visibles, corrección y regreso sin envíos. La [comprobación física](REGISTRO_TECLADO.md) y la [instalación independiente](VALIDACION.md) quedan abiertas. Registrar en el PR las pruebas del ZIP, la revisión final y el despliegue. Si hay regresión, restaurar en Render la última revisión comprobada y preparar un PR correctivo sin mover etiquetas.

### Fases 4 y 5 · Corrección antes de etiquetar

El recorrido completo en 5bff4a0 con Chromium a 1280 × 720, Fastify y PostgreSQL locales dejó «Cerrar sesión» a 799 px del borde superior sin desplazamiento en la barra lateral. Se descartó ese paquete para publicación. La rama `fix/sidebar-short-viewports` habilita desplazamiento vertical en escritorio y añade el cierre de sesión al ensayo de navegador en las tres ventanas. Se repitió el registro ficticio, acceso, consulta de turnos, salida mediante clic y recarga sin sesión. Sin migraciones ni dependencias nuevas. La etiqueta se reserva para la revisión corregida.
