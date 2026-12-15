# Participar en SIGPMAT / Contributing to SIGPMAT

[Español](#español) · [English](#english)

## Español

**Puedes reportar errores y proponer mejoras.** La recepción de código y archivos de terceros está en pausa mientras revisamos los [derechos de distribución](docs/PROVENANCE.md). Antes de preparar un parche externo, espera la publicación de las condiciones de contribución.

### Elige el canal

- **Error funcional.** Busca en los [issues](https://github.com/CA18052/SIGPMAT/issues). Si ya existe, añade únicamente información nueva. Si no, usa el [formulario de error](https://github.com/CA18052/SIGPMAT/issues/new?template=bug.yml) con la versión, los pasos, el resultado observado y el esperado.
- **Mejora.** Consulta las [propuestas](docs/MEJORAS.md) y describe en el [formulario de mejora](https://github.com/CA18052/SIGPMAT/issues/new?template=improvement.yml) quién tiene el problema y cómo comprobar la solución.
- **Vulnerabilidad o exposición de datos.** Sigue [SECURITY.md](SECURITY.md). No publiques detalles en issues.
- **Convivencia.** Consulta el [código de conducta](CODE_OF_CONDUCT.md).

Usa datos inventados. Por ejemplo, si el informe de cobertura cuenta un turno dos veces, indica la fecha local, las horas de inicio y fin y el total esperado. Omite expedientes, nombres reales, documentos de identidad, credenciales y registros completos.

### Flujo para personas autorizadas

1. Parte de una copia actualizada de `main`. Crea una rama breve, por ejemplo `git switch -c test/cobertura`. Limita el cambio a un objetivo y sigue las convenciones del módulo.
2. Con Node 24, ejecuta el bloque de comprobaciones de abajo desde la raíz de una copia limpia. Para cambios en permisos, consultas o datos, sigue las [pruebas de integración](docs/TESTING.md) en PostgreSQL 18 desechable. Nunca uses Neon compartido ni Render para ensayar escrituras.
3. Revisa `git diff --cached` y `git diff --cached --check` después de preparar los archivos. Incluye la prueba de regresión cuando corrijas un fallo. Si usaste IA, comprueba cada cambio y no compartas información privada con el proveedor.
4. Abre un PR hacia `main` con la [plantilla](.github/PULL_REQUEST_TEMPLATE.md). Indica qué probaste, qué no pudiste probar y cómo revertir el cambio. Añade las fuentes y permisos de cualquier recurso nuevo.
5. Quien revise debe reproducir el resultado, comprobar permisos y privacidad, y revisar el diff final. Exige que pasen `typescript` y `codeql`. Revisa también las alertas y los trabajos aplicables, incluido `TypeScript y Vite` si cambia el frontend. Tras integrar, verifica el commit en Render y ejecuta `node scripts/verificar_api_publica.mjs`. Si hay regresión, prepara una reversión por PR.

## English

**Bug reports and feature proposals are welcome.** External patches and files are on hold during the [distribution rights review](docs/PROVENANCE.md). Wait for contribution terms before preparing an external patch.

### Choose a channel

- **Bug.** Search [existing issues](https://github.com/CA18052/SIGPMAT/issues) and add new evidence to a matching report. Otherwise use the [bug form](https://github.com/CA18052/SIGPMAT/issues/new?template=bug.yml) with the version, steps, expected and actual results.
- **Feature.** Review [proposals](docs/MEJORAS.md) and use the [feature form](https://github.com/CA18052/SIGPMAT/issues/new?template=improvement.yml) to identify the affected user and a testable outcome.
- **Security or data exposure.** Follow [SECURITY.md](SECURITY.md) privately.
- **Conduct.** Follow the [code of conduct](CODE_OF_CONDUCT.md).

Use synthetic examples. For a double-counted shift, include the local date, start and end times and expected total. Omit real names, medical records, personal identifiers, credentials and raw logs.

### Authorized workflow

1. Start from an updated `main` and create a focused branch such as `git switch -c test/coverage`. Follow existing module conventions.
2. Run the checks below with Node 24 from a clean repository root. For permissions, queries or data changes, run the [integration suite](docs/TESTING.md) on disposable PostgreSQL 18. Never test writes against shared Neon or Render.
3. Review `git diff --cached` and `git diff --cached --check` after staging. Include a regression test for fixes. Verify AI-assisted changes and keep private information out of prompts.
4. Open a PR against `main` using the [template](.github/PULL_REQUEST_TEMPLATE.md). Document tests, gaps, rollback and the sources and permissions for new assets.
5. Reviewers should reproduce the result, check permissions and privacy, and inspect the final diff. Require passing `typescript` and `codeql` jobs. Review alerts and applicable checks including `TypeScript y Vite` for frontend changes. After merging, verify the Render commit and run `node scripts/verificar_api_publica.mjs`. Revert regressions through a PR.

## Comprobaciones locales / Local checks

```bash
npm --prefix backend ci
npm --prefix frontend ci
npm --prefix backend run typecheck
npm --prefix frontend run typecheck
npm --prefix backend test
npm --prefix frontend test
npm --prefix backend run build
npm --prefix frontend run build
```
