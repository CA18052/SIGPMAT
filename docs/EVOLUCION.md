# Evolución de SIGPMAT · Product direction

Propuesta para discutir con usuarios de prueba. Los plazos se cuentan a partir de la validación de cada etapa y no constituyen fechas de lanzamiento.

## Corto plazo · Primer mes

1. Ejecutar la [validación local](VALIDACION.md) desde un ZIP limpio. Registrar la revisión, el primer error y la consulta de turnos con una cuenta ficticia. Las observaciones de terceros son opcionales.
2. Probar la navegación por teclado desde el registro hasta la consulta de cobertura. Revisar el foco, el aviso de errores y la lectura de totales. Consultar las [mejoras propuestas](MEJORAS.md).
3. Verificar los avisos de la compilación y el acceso al formulario privado de seguridad. Revisar los materiales de terceros que incorpore cada contribución.

## Mediano plazo · Dos a tres meses

1. Evaluar una configuración por institución para zona horaria, formatos y etiquetas. Partir de dos casos sintéticos. Mantener los valores de El Salvador como referencia y probar cambios de día. Esto no implementa aislamiento entre organizaciones.
2. Separar la generación de reportes de la descarga. Medir tiempos con distintos tamaños de muestra antes de cambiar índices o añadir caché.
3. Evaluar una instalación opcional con contenedores si los ensayos muestran dificultades repetidas con PostgreSQL. Conservar el procedimiento nativo como alternativa. Documentar arranque y retiro del entorno de prueba.

## Largo plazo · Cuatro a seis meses

Probar un planificador de turnos que solo proponga, sin guardar. Partir de un caso pequeño que pueda resolverse a mano. Definir una variable binaria por persona y plaza elegible, limitar cada plaza a una persona, impedir turnos incompatibles y respetar acreditaciones y ausencias. Primero minimizar plazas sin cubrir por prioridad, después comparar la distribución de horas. Una regla de descanso institucional requiere validación de quien define la política.

Comparar la propuesta con el método manual mediante plazas cubiertas, incumplimientos de reglas, diferencia de horas y tiempo de cálculo. Mostrar por qué una plaza queda sin cubrir. Conservar aprobación humana y comprobar de nuevo las reglas antes de persistir. Si no hay mejora medible, no incorporar un motor adicional.

## Referencias de diseño

| Referencia | Qué estudiar | Decisión para SIGPMAT |
| --- | --- | --- |
| [Frappe HR, Shift Assignment](https://docs.frappe.io/hr/shift-assignment) | Registro de turnos por empleado y fechas | Mantener separadas las plazas requeridas y las asignaciones reales |
| [Google OR-Tools, Employee Scheduling](https://developers.google.com/optimization/scheduling/employee_scheduling) | Variables binarias y preferencias | Probar un escenario pequeño con resultados verificables |
| [Timefold, Employee Shift Scheduling](https://docs.timefold.ai/employee-shift-scheduling/latest/introduction) | Cobertura de turnos prioritarios | Medir el déficit por prioridad además del porcentaje global |

Se estudian como referencias. El proyecto no integra esos servicios ni presupone que deban contratarse. Antes de diseñar un SDK, comprobar si existe un consumidor externo real que necesite una API estable.

## English

Start with a clean ZIP installation and accessibility checks by the maintainer. External feedback is optional. Next, test institution-specific settings and reporting using synthetic data. Only then evaluate a scheduling prototype against a manual baseline. Track uncovered positions, rule violations, hours and runtime. Keep human approval and server-side checks. These are proposals, not released features.
