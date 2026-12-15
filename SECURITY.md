# Seguridad de SIGPMAT / Security policy

## Cómo comunicar un problema

**Mantén los detalles fuera de issues, pull requests y comentarios públicos.** La demostración es académica. Usa exclusivamente datos sintéticos en una instalación local y evita hacer pruebas sobre la demo pública o las bases alojadas.

1. Abre [Security → Advisories](https://github.com/CA18052/SIGPMAT/security/advisories). Si aparece **Report a vulnerability**, usa ese formulario privado.
2. Si el botón no está disponible, no envíes información del incidente. Puedes solicitar la habilitación del canal en un issue que solo diga «Por favor, habiliten los reportes privados de seguridad». Espera a que el formulario esté disponible antes de compartir los detalles.
3. En el formulario privado incluye el commit, el componente, el comportamiento esperado y observado, el impacto y un ejemplo local mínimo con datos ficticios. Omite credenciales, identificadores personales, historias clínicas, capturas sin censurar y registros completos.

Si se expuso una credencial, su propietario debe revocarla en el proveedor y revisar el acceso. Eliminar una publicación no invalida la credencial.

## Alcance y seguimiento

La referencia de mantenimiento es la rama `main`. No hay versiones anteriores con soporte anunciado ni un plazo de respuesta garantizado. El equipo debe validar el informe en un entorno aislado, coordinar la corrección en privado, añadir una prueba de regresión y comprobar el despliegue antes de divulgar detalles. Para la configuración consulta la [guía técnica](docs/SEGURIDAD.md).

## Reporting a security issue

**Keep incident details out of public issues, pull requests and comments.** Use synthetic data in a local installation. Do not test against the hosted demo or hosted databases.

1. Open [Security → Advisories](https://github.com/CA18052/SIGPMAT/security/advisories). If available, select **Report a vulnerability** to use the private form.
2. If the button is missing, withhold all details. You may open a generic issue saying only “Please enable private vulnerability reporting”. Wait until the private form becomes available.
3. Privately provide the commit, affected component, expected and observed behavior, impact and a minimal local example with synthetic data. Exclude credentials, personal identifiers, medical records, unredacted screenshots and raw logs.

Credential owners should revoke exposed credentials at the provider and review access. Removing a post does not invalidate a credential.

Maintenance targets `main`. Older releases have no announced support and response times are not guaranteed. Maintainers should verify reports in isolation, coordinate fixes privately, add regression tests and verify deployment before disclosure.
