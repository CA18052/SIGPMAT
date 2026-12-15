# Arquitectura y datos · Architecture and data

[Inicio](../README.md) · [API](API.md) · [Instalación](CONFIGURACION_LOCAL.md) · [AURA](AURA.md) · [Pruebas](TESTING.md)

## De un turno a una asignación

Un departamento abre un turno y especifica cuántas plazas necesita por cargo y, cuando procede, especialidad. Una asignación enlaza a una persona con un requerimiento. Separar el horario de las plazas permite que un mismo turno pida varias clases de personal. Consultar candidatos no los asigna.

```mermaid
flowchart TD
    UI[React en el navegador] -->|HTTP /api| API[Fastify en Node 24]
    API --> Auth[Sesión y autorización]
    Auth --> Operaciones[Departamentos, personal, turnos y reportes]
    Operaciones --> PG[(PostgreSQL 18)]
    Auth --> Aura[AURA]
    Aura -->|Consultas permitidas| Operaciones
    Aura -->|Contexto filtrado| Proveedor[Proveedor de IA opcional]
    Aura -->|Propuesta para revisión| UI
```

En desarrollo, Vite escucha en 5173 y reenvía /api a 3001. En Render, Fastify sirve la carpeta compilada frontend/dist y las rutas HTTP en el mismo servicio. Las variables de conexión son privadas del backend. El navegador nunca necesita una contraseña de PostgreSQL. El proveedor de IA no recibe una conexión a la base.

## Modelo lógico parcial

```mermaid
erDiagram
    departamentos ||--o{ turnos : organiza
    turnos ||--o{ requerimientos_turno : solicita
    cargos ||--o{ requerimientos_turno : define
    especialidades o|--o{ requerimientos_turno : precisa
    requerimientos_turno ||--o{ asignaciones_turno : cubre
    empleados ||--o{ asignaciones_turno : recibe
    empleados ||--o{ empleado_departamento : integra
    departamentos ||--o{ empleado_departamento : agrupa
    usuarios ||--o{ usuario_roles : obtiene
    roles ||--o{ usuario_roles : concede
```

El esquema sigpmat contiene 26 tablas al aplicar las migraciones indicadas en la guía. Las tablas se agrupan aquí por propósito. La existencia de una tabla no implica que exista una pantalla o un endpoint para gestionarla.

| Área | Tablas |
| --- | --- |
| Acceso y trazabilidad | usuarios, roles, usuario_roles, confirmaciones_operacion, auditoria, auditoria_seguridad |
| Directorio | empleados, cargos, departamentos, especialidades, empleado_especialidad, empleado_departamento |
| Disponibilidad | disponibilidades, excepciones_disponibilidad, solicitudes_ausencia |
| Planificación | politicas_asignacion, turnos, requerimientos_turno, ejecuciones_asignacion, propuestas_asignacion, asignaciones_turno |
| Seguimiento | solicitudes_cambio, emergencias, registros_asistencia, notificaciones, reportes_generados |

El [esquema original](../database/sql/01_estructura_sigpmat.sql) define claves y restricciones. Las [reglas operativas](../database/sql/06_reglas_negocio_sigpmat.sql) comprueban interacción entre tablas. La [migración 19](../database/sql/19_registro_reautenticacion_auditoria.sql) añade confirmaciones y auditoría de seguridad. Comprueba las reglas con datos sintéticos y una transacción reversible antes de proponer cambios.

## Operación y recuperación

- En local, usa sigpmat_app para la API. Reserva sigpmat_owner para migrar y respaldar. Mantén separadas la base de desarrollo, el clúster temporal de CI y Neon.
- En Render comprueba el SHA desplegado, el estado del servicio, la bienvenida y GET /api/health. Una respuesta 200 de esta ruta solo confirma que responde la API. La comprobación de base de datos requiere permisos administrativos.
- Ante un fallo de aplicación identifica la última revisión funcional y prepara un PR de reversión del cambio afectado. Repite CI y valida la compatibilidad con el esquema antes de desplegar. Revertir código no deshace una migración.
- Ante un fallo de datos, detén las escrituras con autorización, conserva evidencias privadas y restaura primero en una instancia separada. Verifica recuentos, integridad y acceso. Solicita autorización antes de reemplazar datos o cambiar conexiones.

## English

A shift belongs to a department. Each staffing requirement specifies a job, optional specialty and number of positions. An assignment links an employee to a requirement. The diagrams show the request path and part of the relational model. The table covers all 26 database tables, including structures without a dedicated screen.

In development Vite proxies API calls to Fastify. In production Fastify also serves the compiled UI. Only the backend connects to PostgreSQL. AURA proposes actions that require server-side checks and human approval. After deployment, compare the deployed SHA with main and check the landing page and API health. A code rollback does not reverse schema changes. Always test database restoration on a separate instance first.
