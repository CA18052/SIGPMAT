# Origen de los materiales / Material provenance

## Español

Corte sobre [dfba73b](https://github.com/CA18052/SIGPMAT/tree/dfba73b). Este inventario documenta evidencias y decisiones pendientes. No otorga una licencia. Mantén las autorizaciones originales fuera del repositorio público si contienen firmas, correos o datos personales.

| Material | Evidencia | Antes de publicar una licencia |
| --- | --- | --- |
| Aplicación y scripts | [Declaración de autoría](OPEN_SOURCE.md) de Hugo Canizales sobre el código académico con asistencia de IA. Origen en la Universidad de El Salvador. | Confirmar el alcance sobre scripts SQL, pruebas y cambios posteriores. Documentar condiciones institucionales si existen. |
| Documentación y pruebas académicas | Participación del equipo original en documentación, pruebas y exposición. La identidad de quien subió un archivo no determina quién lo creó. | Separar los textos propios de los aportes compartidos. Registrar permisos por material y conservar los créditos acordados. |
| Retratos de demostración | Los 16 SVG aparecen en 60de5fc y el mosaico JPEG en e263ba7. [AvatarEmpleado](../frontend/src/AvatarEmpleado.tsx) usa las rutas de SVG como índices del mosaico. La compilación de Vite copió ambos formatos a dist/retratos. | Documentar herramienta, origen, fecha y condiciones de redistribución de cada conjunto. Conservar evidencia de que los perfiles son ficticios. |
| Capturas de los README | [Inicio](img/inicio.jpg) y [registro](img/registro.jpg) incorporados en 0a631c0. | Confirmar autoría y revisar imágenes y marcas incorporadas antes de redistribuir. Repetir capturas con datos sintéticos al cambiar la interfaz. |
| Paquetes npm | El [manifiesto privado del backend](../backend/package.json) declara ISC desde 1fea5fe. Los archivos de bloqueo contienen 170 entradas de dependencias del backend y 139 del frontend, incluidas variantes opcionales. | Aclarar la intención del campo ISC. Revisar por versión los componentes que se entregan y sus avisos. No deducir la licencia general del campo de un paquete. |

### Registro de una decisión

Para cada material anota ruta, versión, procedencia, titular, autorización y alcance, atribución requerida, fecha y responsable de revisión. Si falta evidencia, deja el material pendiente. Antes de publicar, revisa el contenido del artefacto, acuerda el alcance con los titulares y solicita autorización expresa del responsable del proyecto. No elimines recursos ni cambies licencias automáticamente.

## English

This inventory covers [dfba73b](https://github.com/CA18052/SIGPMAT/tree/dfba73b) and grants no license. The [project record](OPEN_SOURCE.md) credits Hugo Canizales for the AI-assisted academic code and the original University of El Salvador team for documentation, testing and presentation. Verify rights for SQL scripts, tests, later contributions and shared academic material separately.

The frontend build includes all 16 SVG references and the synthetic JPEG sheet used by [AvatarEmpleado](../frontend/src/AvatarEmpleado.tsx). Verify both sets, their creation terms and the two README screenshots. The private backend declares ISC. Confirm its intended scope separately. The lockfiles list 170 backend and 139 frontend dependency entries including optional variants. Review notices for the versions actually shipped.

Record the path, revision, source, rights holder, permission scope, attribution, date and reviewer. Keep personal evidence private. Leave unresolved items pending and obtain explicit authorization before publishing any license.
