# Preparar una versión / Release checklist

## Español

### Versión del producto

El campo `version` de [backend/package.json](../backend/package.json) identifica el producto conjunto. El servidor lo lee al iniciar y lo expone en `GET /api/health`. Conserva ese manifiesto junto al directorio dist. La interfaz y ambos lockfiles deben coincidir. Los dos paquetes siguen siendo privados en npm.

En 6773012 la API anunciaba 0.6.0 y los paquetes internos tenían números independientes. Elegimos `0.7.0-dev.0` para el siguiente ciclo de desarrollo. La etiqueta de Git y la publicación de GitHub siguen pendientes. Varias compilaciones de desarrollo pueden compartir número. Identifica la revisión exacta por el SHA de Git.

Usamos un subconjunto de [SemVer](https://semver.org/lang/es/). Mientras la versión mayor sea cero, documenta cualquier cambio incompatible en la [API](API.md) o los datos en el historial. Incrementa el segundo número para funciones o cambios incompatibles y el tercero para correcciones compatibles. Usa `-dev.N` en desarrollo y `-rc.N` para candidatos. Una versión publicada lleva la etiqueta v seguida del número exacto del manifiesto. Nunca reasignes una etiqueta publicada.

Para preparar el siguiente número, en una rama limpia ejecuta `npm --prefix backend version NUMERO --no-git-tag-version` y el mismo comando para frontend sustituyendo NUMERO por el valor elegido. Revisa los cuatro JSON, ejecuta las pruebas y abre un PR. No incluyas cambios de dependencias en ese PR. La prueba de coherencia necesita el árbol completo del repositorio.

### Paquete para revisión independiente

Desde la raíz de un clon con Node 24 y Git, revisa `git status --short` y confirma la revisión con `git log -1`. Ejecuta `node --test scripts/paquete-fuentes.test.mjs` y después `node scripts/paquete-fuentes.mjs`. La salida indica la carpeta temporal, la versión, el commit, el recuento de archivos y el SHA-256. Guarda el ZIP y su archivo .sha256 antes de limpiar la carpeta temporal.

El ZIP usa el commit HEAD completo. Los cambios locales sin confirmar quedan fuera. El control de rutas rechaza, entre otros, enlaces simbólicos, dependencias instaladas, archivos .env salvo la plantilla del backend y respaldos .dump. No analiza el contenido en busca de secretos. Revisa el inventario y las alertas antes de distribuir. El resumen SHA-256 comprueba la integridad si se compara con un valor de confianza. No acredita autoría.

En la carpeta de salida usa `sha256sum -c SIGPMAT-*.zip.sha256` en Linux o `shasum -a 256 -c SIGPMAT-*.zip.sha256` en macOS. En PowerShell usa `Get-FileHash -Algorithm SHA256 .\SIGPMAT-*.zip` y compara el resultado. Extrae el ZIP en una carpeta vacía y sigue la [prueba independiente](VALIDACION.md). El ZIP de desarrollo se distingue de los archivos automáticos de GitHub, que pueden tener otro resumen.

### Ensayo sin publicar

Desde la raíz, con Bash, Git y Node 24, selecciona el commit que se va a evaluar. El bloque usa HEAD, extrae únicamente archivos versionados en un directorio temporal y deja allí los resultados. Revisa el contenido del archivo antes de distribuir. No incluyas archivos de entorno locales, credenciales ni respaldos.

```bash
(
  set -euo pipefail
  revision=$(git rev-parse --verify HEAD)
  work=$(mktemp -d)
  printf '%s\n' "$revision" "$work"
  git archive --format=tar --prefix=SIGPMAT/ "$revision" > "$work/source.tar"
  tar -xf "$work/source.tar" -C "$work"
  cd "$work/SIGPMAT"
  test -s LICENSE
  test -s SECURITY.md
  for package in backend frontend
  do
    npm --prefix "$package" ci
    npm --prefix "$package" run typecheck
    npm --prefix "$package" test
    npm --prefix "$package" run build
  done
  node frontend/scripts/check-notices.mjs
  cmp LICENSE frontend/dist/LICENSE.txt
)
```

### Evidencia antes de etiquetar

- [ ] Identificar el commit exacto, sus comprobaciones de CI y el resultado del ensayo. Verificar instalación con una persona ajena al desarrollo y anotar los pasos que requirieron ayuda.
- [ ] Ejecutar [pruebas de integración](TESTING.md) y comprobar restauración en PostgreSQL desechable. Separar los datos ficticios del entorno de demostración. Revisar cambios de esquema y el procedimiento de reversión.
- [ ] Revisar el [hito](https://github.com/CA18052/SIGPMAT/milestone/1). Documentar limitaciones conocidas, tareas aplazadas y cualquier cambio incompatible en el [historial](../CHANGELOG.md).
- [ ] Verificar que el artefacto distribuido conserva las licencias necesarias. Si se incluyen dependencias del servidor instaladas, revisar sus avisos por separado. Revisar las alertas en GitHub Security sin copiar detalles privados en las notas.
- [ ] Comprobar que Render sirve la revisión prevista y ejecutar `node scripts/verificar_api_publica.mjs`. Registrar resultados y acordar etiqueta, alcance y fecha antes de publicar.

## English

The backend manifest supplies the product version at startup. Ship it alongside dist. The frontend manifest and both lockfiles must match. Both npm packages stay private. Development starts at 0.7.0-dev.0 after the previous health value of 0.6.0. Use the Git SHA to distinguish builds. During 0.x, bump minor for features or breaking changes and patch for compatible fixes. Document breaking changes. Use -dev.N for development, -rc.N for candidates and an immutable v-prefixed tag matching the published version. Run the npm version command above for both packages on a branch, review the four JSON files and test the whole checkout.

For a source ZIP, run `node --test scripts/paquete-fuentes.test.mjs` and `node scripts/paquete-fuentes.mjs` in a Git checkout. Save the temporary ZIP and its checksum. Only HEAD is packaged. Filename checks cannot detect secrets inside files. Review contents and compare SHA-256 with a trusted value before extraction. Use the [independent setup form](VALIDACION.md#english).

The Bash block above tests a source archive of HEAD in a temporary directory with Node 24. It does not tag or publish. Record the exact commit and CI results. Check independent setup, integration tests and restoration with disposable PostgreSQL. Review migration rollback, unresolved milestone items, security alerts and distribution notices. Document known limitations and breaking changes. Verify the deployed revision with the public checks. Agree on release scope, date and version first, including how the product version relates to the frontend, backend and health response.
