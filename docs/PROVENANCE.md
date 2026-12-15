# Origen de los materiales / Material provenance

## Español

Inventario inicial sobre [dfba73b](https://github.com/CA18052/SIGPMAT/tree/dfba73b). Este inventario documenta evidencias y decisiones pendientes. No otorga una licencia. Mantén las autorizaciones originales fuera del repositorio público si contienen firmas, correos o datos personales.

| Material | Evidencia | Antes de publicar una licencia |
| --- | --- | --- |
| Aplicación y scripts | [Declaración de autoría](OPEN_SOURCE.md) de Hugo Canizales sobre el código académico con asistencia de IA. Origen en la Universidad de El Salvador. | Revisar por separado cambios posteriores y condiciones institucionales aplicables. |
| Documentación y pruebas académicas | Hugo Canizales declara que preparó la documentación académica incluida y que no hay materiales elaborados por sus compañeros en el repositorio. El equipo participó en las pruebas y la exposición. | Mantener los créditos académicos y registrar por separado cualquier aporte futuro. |
| Retratos de demostración | El autor confirma que se generaron con IA. Los 16 SVG aparecen en 60de5fc y el mosaico JPEG en e263ba7. [AvatarEmpleado](../frontend/src/AvatarEmpleado.tsx) usa las rutas de SVG como índices del mosaico. La compilación de Vite copió ambos formatos a dist/retratos. | Documentar herramienta, origen, fecha y condiciones de redistribución de cada conjunto. Conservar evidencia de que los perfiles son ficticios. |
| Capturas de los README | [Inicio](img/inicio.jpg) y [registro](img/registro.jpg) incorporados en 0a631c0. | Confirmar autoría y revisar imágenes y marcas incorporadas antes de redistribuir. Repetir capturas con datos sintéticos al cambiar la interfaz. |
| Paquetes npm | El [manifiesto privado del backend](../backend/package.json) declara ISC desde 1fea5fe. Los archivos de bloqueo contienen 170 entradas de dependencias del backend y 139 del frontend, incluidas variantes opcionales. | Aclarar la intención del campo ISC. Revisar por versión los componentes que se entregan y sus avisos. No deducir la licencia general del campo de un paquete. |

### Qué incluye el frontend

Tras instalar con `npm ci` en frontend, se revisaron los identificadores de módulos de los fragmentos JavaScript devueltos por la API de Vite con `build({build: {write: false}})`. Se identificaron react 19.3.1, react-dom 19.3.1 y scheduler 0.28.0. Los tres paquetes declaran MIT y sus archivos LICENSE son idénticos (SHA-256 `da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93`).

La [configuración de Vite](../frontend/vite.config.ts) genera `frontend/dist/THIRD-PARTY-NOTICES.txt`. Distribuirlo junto con el frontend. Desde la raíz, ejecutar `npm --prefix frontend run build` y después `node frontend/scripts/check-notices.mjs` para comprobar que cada aviso coincide con el paquete instalado. Repetir el inventario al actualizar dependencias. Esta comprobación no cubre el backend, componentes internos del empaquetador ni otros entornos.

### Registro de una decisión

Para cada material anota ruta, versión, procedencia, titular, autorización y alcance, atribución requerida, fecha y responsable de revisión. Si falta evidencia, deja el material pendiente. Antes de publicar, revisa el contenido del artefacto, acuerda el alcance con los titulares y solicita autorización expresa del responsable del proyecto. No elimines recursos ni cambies licencias automáticamente.

## English

The initial inventory covers [dfba73b](https://github.com/CA18052/SIGPMAT/tree/dfba73b) and grants no license. The [project record](OPEN_SOURCE.md) records Hugo Canizales as the author of the AI-assisted academic code and project documentation. He confirmed that no materials created by classmates are included. The University of El Salvador team participated in testing and presentation. The fictional portraits were AI-generated. Their generation terms remain under review.

The frontend build includes all 16 SVG references and the synthetic JPEG sheet used by [AvatarEmpleado](../frontend/src/AvatarEmpleado.tsx). Verify both sets, their creation terms and the two README screenshots. The private backend declares ISC. Confirm its intended scope separately. The lockfiles list 170 backend and 139 frontend dependency entries including optional variants. Review notices for the versions actually shipped.

The local Vite JavaScript chunks included react 19.3.1, react-dom 19.3.1 and scheduler 0.28.0. These packages shipped identical MIT license files. Vite emits `frontend/dist/THIRD-PARTY-NOTICES.txt`. Ship it with the frontend. Run `node frontend/scripts/check-notices.mjs` after building to verify the three notices against installed packages. Repeat the inventory after updates. This check excludes backend dependencies and bundler internals.

Record the path, revision, source, rights holder, permission scope, attribution, date and reviewer. Keep personal evidence private. Leave unresolved items pending and obtain explicit authorization before publishing any license.
