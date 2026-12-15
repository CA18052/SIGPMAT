# Preparar una versión / Release checklist

## Español

La publicación se realiza por separado de la integración en main. Los números internos de la interfaz, del servidor y de la respuesta de salud representan campos distintos. En b2fcc9d figuraban 0.1.0, 1.0.0 y 0.6.0 respectivamente. Antes de elegir una etiqueta, documenta qué versión identifica al sistema y cómo se relaciona con esos campos.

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

The Bash block above tests a source archive of HEAD in a temporary directory with Node 24. It does not tag or publish. Record the exact commit and CI results. Check independent setup, integration tests and restoration with disposable PostgreSQL. Review migration rollback, unresolved milestone items, security alerts and distribution notices. Document known limitations and breaking changes. Verify the deployed revision with the public checks. Agree on release scope, date and version first, including how the product version relates to the frontend, backend and health response.
