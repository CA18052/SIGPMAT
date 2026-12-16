# Preparar una versión / Release checklist

## Español

### Versión del producto

El campo `version` de [backend/package.json](../backend/package.json) identifica el producto conjunto. El servidor lo lee al iniciar y lo expone en `GET /api/health`. Conserva ese manifiesto junto al directorio dist. La interfaz y ambos lockfiles deben coincidir. Los dos paquetes siguen siendo privados en npm.

En 6773012 la API anunciaba 0.6.0 y los paquetes internos tenían números independientes. El ciclo iniciado con `0.7.0-dev.0` culminó en la [release v0.7.0](https://github.com/CA18052/SIGPMAT/releases/tag/v0.7.0), publicada el 16 de diciembre de 2026. Varias compilaciones de desarrollo pueden compartir número. Identifica la revisión exacta por el SHA de Git.

Usamos un subconjunto de [SemVer](https://semver.org/lang/es/). Mientras la versión mayor sea cero, documenta cualquier cambio incompatible en la [API](API.md) o los datos en el historial. Incrementa el segundo número para funciones o cambios incompatibles y el tercero para correcciones compatibles. Usa `-dev.N` en desarrollo y `-rc.N` para candidatos. Una versión publicada lleva la etiqueta v seguida del número exacto del manifiesto. Nunca reasignes una etiqueta publicada.

Para preparar el siguiente número, en una rama limpia ejecuta `npm --prefix backend version NUMERO --no-git-tag-version` y el mismo comando para frontend sustituyendo NUMERO por el valor elegido. Revisa los cuatro JSON, ejecuta las pruebas y abre un PR. No incluyas cambios de dependencias en ese PR. La prueba de coherencia necesita el árbol completo del repositorio.

### Paquete de fuentes

Desde la raíz de un clon con Node 24 y Git, revisa `git status --short` y confirma la revisión con `git log -1`. Ejecuta `node --test scripts/paquete-fuentes.test.mjs` y después `node scripts/paquete-fuentes.mjs`. La salida indica la carpeta temporal, la versión, el commit, el recuento de archivos y el SHA-256. Guarda el ZIP y su archivo .sha256 antes de limpiar la carpeta temporal.

El ZIP usa el commit HEAD completo. Los cambios locales sin confirmar quedan fuera. El control de rutas rechaza, entre otros, enlaces simbólicos, dependencias instaladas, archivos .env salvo la plantilla del backend y respaldos .dump. No analiza el contenido en busca de secretos. Revisa el inventario y las alertas antes de distribuir. El resumen SHA-256 comprueba la integridad si se compara con un valor de confianza. No acredita autoría.

En la carpeta de salida usa `sha256sum -c SIGPMAT-*.zip.sha256` en Linux o `shasum -a 256 -c SIGPMAT-*.zip.sha256` en macOS. En PowerShell usa `Get-FileHash -Algorithm SHA256 .\SIGPMAT-*.zip` y compara el resultado. Extrae el ZIP en una carpeta vacía y sigue la [validación local](VALIDACION.md). El ZIP personalizado se distingue de los archivos automáticos de GitHub, que pueden tener otro resumen. La release v0.7.0 distribuye los archivos automáticos de GitHub, sin ZIP personalizado adjunto. El [PR #68](https://github.com/CA18052/SIGPMAT/pull/68) registra la comparación de los 177 archivos y el SHA-256 del ZIP local, no del archivo automático. No uses ese resumen para verificar una descarga de GitHub ni lo presentes como firma. Para verificar la revisión y realizar una instalación, consulta [VALIDACION.md](VALIDACION.md).

### Ensayo sin publicar

Desde la raíz de un clon de confianza, con Bash, Git, unzip, Node 24 y npm, ejecuta `bash scripts/validar-fuentes.sh`. El comando prueba el empaquetador, genera el ZIP de HEAD, compara el SHA-256 con el valor recién calculado, comprueba la integridad del ZIP y lo extrae en una carpeta temporal nueva. Instala dependencias, comprueba tipos, ejecuta pruebas unitarias, compila ambos paquetes y verifica avisos y licencia. Mantiene la carpeta para revisar los resultados. Elimina solo esa carpeta temporal al terminar.

El mantenedor puede completar la validación sin revisores externos. Registra aparte las pruebas de integración y restauración. El script no inicia PostgreSQL ni accede a Neon, Render o AURA.

### Evidencia antes de etiquetar

- [ ] Identificar el commit exacto, sus comprobaciones de CI y el resultado del ensayo. Anotar el SHA-256 del ZIP validado, los resultados de ambas compilaciones y las pruebas de cada paquete.
- [ ] Ejecutar [pruebas de integración](TESTING.md) y comprobar restauración en PostgreSQL desechable. Separar los datos ficticios del entorno de demostración. Revisar cambios de esquema y el procedimiento de reversión.
- [ ] Revisar el [hito](https://github.com/CA18052/SIGPMAT/milestone/1). Documentar limitaciones conocidas, tareas aplazadas y cualquier cambio incompatible en el [historial](../CHANGELOG.md).
- [ ] Verificar que el artefacto distribuido conserva las licencias necesarias. Si se incluyen dependencias del servidor instaladas, revisar sus avisos por separado. Revisar las alertas en GitHub Security sin copiar detalles privados en las notas.
- [ ] Comprobar que Render sirve la revisión prevista y ejecutar `node scripts/verificar_api_publica.mjs`. Registrar resultados y acordar etiqueta, alcance y fecha antes de publicar.

## English

The backend manifest supplies the product version at startup. Ship it alongside dist. The frontend manifest and both lockfiles must match. Both npm packages stay private. The development cycle started at 0.7.0-dev.0 after the previous health value of 0.6.0 and ended with [v0.7.0](https://github.com/CA18052/SIGPMAT/releases/tag/v0.7.0), published on December 16, 2026. Use the Git SHA to distinguish builds. During 0.x, bump minor for features or breaking changes and patch for compatible fixes. Document breaking changes. Use -dev.N for development, -rc.N for candidates and an immutable v-prefixed tag matching the published version. Run the npm version command above for both packages on a branch, review the four JSON files and test the whole checkout.

For a source ZIP, run `node --test scripts/paquete-fuentes.test.mjs` and `node scripts/paquete-fuentes.mjs` in a Git checkout. Save the temporary ZIP and its checksum. Only HEAD is packaged. Filename checks cannot detect secrets inside files. Review contents and compare SHA-256 with a trusted value before extraction. GitHub's generated source archives are distinct from the custom ZIP. v0.7.0 has no custom ZIP attached. [PR #68](https://github.com/CA18052/SIGPMAT/pull/68) records the 177-file comparison and a checksum for the local ZIP only, not the generated archive or a signature. Use the [local validation form](VALIDACION.md#english) to identify the source and revision.

Run `bash scripts/validar-fuentes.sh` with Git, unzip, Node 24 and npm to test packaging, extract a fresh ZIP, install dependencies, check types, test and build both packages and verify notices. Record the commit, checksum and CI results. The maintainer can complete the release checks alone. Run integration and restore tests separately with disposable PostgreSQL. Review migration rollback, milestone items, security alerts and distribution notices. Document limitations and breaking changes. Verify the deployed revision and public checks. Set the scope, date and version before publication.
