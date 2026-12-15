# Referencia HTTP · HTTP reference

[Arquitectura](ARCHITECTURE.md) · [Pruebas](TESTING.md) · [AURA](AURA.md)

La URL de desarrollo es http://127.0.0.1:3001. Las rutas de la tabla incluyen el prefijo /api. Sustituye :id por el identificador correspondiente. Los enlaces a TypeScript muestran los esquemas y controles de cada operación. Esta referencia describe la aplicación actual, sin garantía de estabilidad para integraciones externas.

## Ejemplo local de solo lectura

```bash
curl -fsS http://127.0.0.1:3001/api/health
```

Para consultas autenticadas, el cliente envía el JWT de sesión en la cabecera Authorization con esquema Bearer. El inicio de sesión devuelve access_token, expires_in_seconds y usuario. El token dura 15 minutos y se puede invalidar antes. No incluyas tokens en enlaces o informes.

## Operaciones

| Método | Ruta | Función / Purpose | Código |
| --- | --- | --- | --- |
| GET | `/api/admin/auditoria` | Auditoría / Audit trail | [seguridad](../backend/src/seguridad/routes.ts) |
| GET | `/api/admin/ping` | Acceso administrativo / Admin access | [auth](../backend/src/auth/routes.ts) |
| GET | `/api/admin/usuarios` | Cuentas / Accounts | [usuarios](../backend/src/usuarios/routes.ts) |
| POST | `/api/admin/usuarios` | Cuentas / Accounts | [usuarios](../backend/src/usuarios/routes.ts) |
| PATCH | `/api/admin/usuarios/:id/estado` | Estado de cuenta / Account status | [usuarios](../backend/src/usuarios/routes.ts) |
| POST | `/api/admin/usuarios/:id/restablecer` | Restablecer clave / Reset password | [usuarios](../backend/src/usuarios/routes.ts) |
| PATCH | `/api/admin/usuarios/mi-identidad` | Identidad propia / Own identity | [usuarios](../backend/src/usuarios/routes.ts) |
| PATCH | `/api/asignaciones/:id/cancelar` | Cancelar asignación / Cancel assignment | [turnos](../backend/src/turnos/routes.ts) |
| POST | `/api/aura/ejecutar` | Aprobar propuesta / Execute proposal | [aura](../backend/src/aura/routes.ts) |
| GET | `/api/aura/estado` | Configuración de IA / AI status | [aura](../backend/src/aura/routes.ts) |
| POST | `/api/aura/mensaje` | Consulta / Chat | [aura](../backend/src/aura/routes.ts) |
| POST | `/api/auth/cambiar-contrasena` | Cambiar clave / Change password | [auth](../backend/src/auth/routes.ts) |
| POST | `/api/auth/confirmar-operacion` | Reautenticar / Reauthenticate | [seguridad](../backend/src/seguridad/routes.ts) |
| POST | `/api/auth/login` | Iniciar sesión / Sign in | [auth](../backend/src/auth/routes.ts) |
| GET | `/api/auth/me` | Sesión / Current user | [auth](../backend/src/auth/routes.ts) |
| POST | `/api/auth/registrar` | Registro de lectura / Visitor registration | [auth](../backend/src/auth/routes.ts) |
| GET | `/api/cargos` | Cargos / Jobs | [turnos](../backend/src/turnos/routes.ts) |
| GET | `/api/departamentos` | Departamentos / Departments | [departamentos](../backend/src/departamentos/routes.ts) |
| POST | `/api/departamentos` | Departamentos / Departments | [gestion](../backend/src/gestion/crud.ts) |
| DELETE | `/api/departamentos/:id` | Departamento / Department | [gestion](../backend/src/gestion/crud.ts) |
| PATCH | `/api/departamentos/:id` | Departamento / Department | [gestion](../backend/src/gestion/crud.ts) |
| GET | `/api/departamentos/:id/empleados` | Personal de área / Department staff | [departamentos](../backend/src/departamentos/routes.ts) |
| GET | `/api/empleados` | Personal / Staff | [empleados](../backend/src/empleados/routes.ts) |
| POST | `/api/empleados` | Personal / Staff | [empleados](../backend/src/empleados/routes.ts) |
| DELETE | `/api/empleados/:id` | Empleado / Employee | [gestion](../backend/src/gestion/crud.ts) |
| GET | `/api/empleados/:id` | Empleado / Employee | [empleados](../backend/src/empleados/routes.ts) |
| PATCH | `/api/empleados/:id` | Empleado / Employee | [personal](../backend/src/personal/routes.ts) |
| GET | `/api/empleados/:id/especialidades` | Acreditaciones / Credentials | [personal](../backend/src/personal/routes.ts) |
| POST | `/api/empleados/:id/especialidades` | Acreditaciones / Credentials | [personal](../backend/src/personal/routes.ts) |
| POST | `/api/empleados/:id/traslados` | Traslado / Transfer | [personal](../backend/src/personal/routes.ts) |
| GET | `/api/especialidades` | Especialidades / Specialties | [personal](../backend/src/personal/routes.ts) |
| GET | `/api/health` | Estado / Health | [src](../backend/src/server.ts) |
| GET | `/api/health/db` | Base de datos / Database health | [src](../backend/src/server.ts) |
| GET | `/api/reportes/cobertura` | Cobertura / Coverage | [reportes](../backend/src/reportes/routes.ts) |
| GET | `/api/turnos` | Turnos / Shifts | [turnos](../backend/src/turnos/routes.ts) |
| POST | `/api/turnos` | Turnos / Shifts | [turnos](../backend/src/turnos/routes.ts) |
| DELETE | `/api/turnos/:id` | Turno / Shift | [gestion](../backend/src/gestion/crud.ts) |
| GET | `/api/turnos/:id` | Turno / Shift | [turnos](../backend/src/turnos/routes.ts) |
| PATCH | `/api/turnos/:id` | Turno / Shift | [gestion](../backend/src/gestion/crud.ts) |
| POST | `/api/turnos/:id/asignaciones` | Asignar / Assign | [turnos](../backend/src/turnos/routes.ts) |
| PATCH | `/api/turnos/:id/cancelar` | Cancelar turno / Cancel shift | [turnos](../backend/src/turnos/routes.ts) |
| GET | `/api/turnos/:id/sugerencias` | Sugerencias / Suggestions | [reportes](../backend/src/reportes/routes.ts) |

## Permisos, errores y confirmación

- El registro público acepta un carnet ficticio de dos letras mayúsculas y cinco dígitos y una contraseña de 12 a 128 caracteres. Concede VISITANTE_LECTURA. El inicio de sesión usa nombre_usuario y contrasena.
- Para consultar cobertura se indican desde y hasta en formato YYYY-MM-DD. Para filtrar turnos se usa q. El servidor decide qué datos devolver según los permisos.
- Las escrituras protegidas requieren reautenticación. El cliente solicita un comprobante con la contraseña, método y ruta. Lo envía en la cabecera x-sigpmat-confirmacion. Está vinculado al usuario, método y ruta, caduca a los 60 segundos y se consume una sola vez. Es independiente del ticket de AURA de cinco minutos.
- Un 401 requiere comprobar la sesión o las credenciales. Un 403 indica falta de autorización. Un 409 puede indicar un registro duplicado. Un 422 requiere revisar datos. Un 428 exige confirmación. Un 429 indica límite de solicitudes y un 503, indisponibilidad del servicio correspondiente. No repitas escrituras sin comprobar primero su resultado.

## English

The table lists 42 API method and path pairs. Follow each source link for the request schema and authorization rules. Use local synthetic accounts. Login returns a 15-minute bearer token that may be revoked earlier. Privileged writes require a one-use confirmation bound to the user, method and path for 60 seconds. An AURA proposal ticket is separate from that confirmation. Never publish a token, password, database URL or request log containing private data.
