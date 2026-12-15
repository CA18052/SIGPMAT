# Origen de los materiales / Material provenance

## Español

Inventario inicial sobre [dfba73b](https://github.com/CA18052/SIGPMAT/tree/dfba73b). El titular autorizó [Apache 2.0](../LICENSE) para los materiales propios de SIGPMAT. Se incluyen los derechos que le correspondan sobre los recursos de demostración. Las marcas y los componentes de terceros conservan sus condiciones. No se afirma exclusividad sobre resultados generados con IA. Mantén las autorizaciones originales fuera del repositorio público si contienen firmas, correos o datos personales.

| Material | Evidencia | Seguimiento |
| --- | --- | --- |
| Aplicación y scripts | [Declaración de autoría](OPEN_SOURCE.md) de Hugo Canizales sobre el código académico con asistencia de IA. Origen en la Universidad de El Salvador. | Revisar por separado cambios posteriores y condiciones institucionales aplicables. |
| Documentación y pruebas académicas | Hugo Canizales declara que preparó la documentación académica incluida y que no hay materiales elaborados por sus compañeros en el repositorio. El equipo participó en las pruebas y la exposición. | Mantener los créditos académicos y registrar por separado cualquier aporte futuro. |
| Retratos de demostración | El autor identifica ChatGPT y Adobe en el proceso de creación con IA. Los 16 SVG aparecen en 60de5fc y el mosaico JPEG en e263ba7. [AvatarEmpleado](../frontend/src/AvatarEmpleado.tsx) usa las rutas de SVG como índices del mosaico. La compilación de Vite copió ambos formatos a dist/retratos. | El mosaico coincide visualmente con una composición del 20 de noviembre de 2026 en Creative Cloud. No se ha determinado el modelo concreto ni la secuencia de edición de cada retrato. |
| Capturas de los README | [Inicio](img/inicio.jpg) y [registro](img/registro.jpg) incorporados en 0a631c0. | Confirmar autoría y revisar imágenes y marcas incorporadas antes de redistribuir. Repetir capturas con datos sintéticos al cambiar la interfaz. |
| Paquetes npm | El campo ISC que figuraba desde 1fea5fe en el [backend](../backend/package.json) pasó a Apache-2.0 con autorización del titular. Ambos paquetes siguen siendo privados para npm. Los archivos de bloqueo contienen 170 entradas de dependencias del backend y 139 del frontend, incluidas variantes opcionales. | Las licencias de las dependencias no se modificaron. Si distribuyes el servidor con paquetes instalados, revisa e incluye los avisos de esos paquetes. |

### Alcance y fuentes

La declaración del autor y la comparación visual documentan el origen. Consulta los [términos de OpenAI](https://openai.com/policies/terms-of-use/) y la [sección 4.2 de Adobe](https://www.adobe.com/legal/terms.html). La coincidencia con un archivo de Creative Cloud no acredita una licencia de Adobe Stock. Los nombres institucionales identifican el origen académico y no implican patrocinio.

### Qué incluye el frontend

Tras instalar con `npm ci` en frontend, se revisaron los identificadores de módulos de los fragmentos JavaScript devueltos por la API de Vite con `build({build: {write: false}})`. Se identificaron react 19.3.1, react-dom 19.3.1 y scheduler 0.28.0. Los tres paquetes declaran MIT y sus archivos LICENSE son idénticos (SHA-256 `da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93`).

La compilación conserva [LICENSE](../LICENSE) como `frontend/dist/LICENSE.txt` y genera `frontend/dist/THIRD-PARTY-NOTICES.txt`. Distribuir ambos con el frontend. Desde la raíz, ejecutar `npm --prefix frontend run build` y después `node frontend/scripts/check-notices.mjs` para comprobar que cada aviso coincide con el paquete instalado. Repetir el inventario al actualizar dependencias. Esta comprobación no cubre el backend, componentes internos del empaquetador ni otros entornos.

### Registro de una decisión

Para cada material anota ruta, versión, procedencia, titular, autorización y alcance, atribución requerida, fecha y responsable de revisión. Si falta evidencia, deja el material pendiente. Antes de publicar, revisa el contenido del artefacto, acuerda el alcance con los titulares y solicita autorización expresa del responsable del proyecto. No elimines recursos ni cambies licencias automáticamente.

## English

Original SIGPMAT materials are licensed under [Apache 2.0](../LICENSE), including any rights the author holds in the demo assets. Third-party components and trademarks retain their own terms. The [project record](OPEN_SOURCE.md) records Hugo Canizales as the author of the AI-assisted academic code and project documentation. He confirmed that no materials created by classmates are included. The University of El Salvador team participated in testing and presentation. The author identified ChatGPT and Adobe as tools used for the fictional portraits. A November 20, 2026 Creative Cloud composition visually matches the JPEG. The exact model and editing steps are unverified. No exclusive rights are claimed over AI outputs. See the [OpenAI terms](https://openai.com/policies/terms-of-use/) and [Adobe section 4.2](https://www.adobe.com/legal/terms.html).

The frontend build includes all 16 SVG references and the synthetic JPEG sheet used by [AvatarEmpleado](../frontend/src/AvatarEmpleado.tsx). Both private npm packages now declare Apache-2.0. The owner authorized replacing the earlier backend ISC field. The lockfiles list 170 backend and 139 frontend dependency entries including optional variants. Review notices for the versions actually shipped.

The local Vite JavaScript chunks included react 19.3.1, react-dom 19.3.1 and scheduler 0.28.0. These packages shipped identical MIT license files. Ship both `LICENSE.txt` and `THIRD-PARTY-NOTICES.txt` from the frontend build. Run `node frontend/scripts/check-notices.mjs` after building to verify the three notices against installed packages. Repeat the inventory after updates. This check excludes backend dependencies and bundler internals.

Record the path, revision, source, rights holder, permission scope, attribution, date and reviewer. Keep personal evidence private. Leave unresolved items pending and obtain explicit authorization before publishing any license.
