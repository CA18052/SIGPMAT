# Hoja de ruta / Roadmap

Consulta el [plan técnico](docs/EVOLUCION.md) para conocer los supuestos y las alternativas. Las prioridades se revisarán con los resultados de las pruebas. Los plazos son orientativos.

| Etapa | Objetivo | Criterio para avanzar |
| --- | --- | --- |
| Primer mes | Validar el ZIP y recorrer el registro con teclado | El mantenedor prueba el ZIP en una carpeta vacía y registra las pruebas con datos sintéticos. Se comprueban el foco, los mensajes de error y el acceso al reporte en pantallas pequeñas. |
| Meses 2 y 3 | Verificar reportes y configuración por institución | El CSV coincide con los totales en pantalla. Dos configuraciones ficticias pasan pruebas de zona horaria y cambio de día. |
| Meses 4 a 6 | Evaluar propuestas de turnos con aprobación humana | Comparar un caso manual con la propuesta automática. Medir plazas sin cubrir, horas y reglas incumplidas. Descartar propuestas con conflictos. |

Consulta el [hito de validación](https://github.com/CA18052/SIGPMAT/milestone/1) y el [procedimiento de preparación](docs/RELEASE.md). Antes de etiquetar una versión, verificar la instalación desde una copia limpia, las [pruebas](docs/TESTING.md), la restauración de datos sintéticos, los avisos de distribución y el [historial de cambios](CHANGELOG.md). Para colaborar, consulta las [tareas propuestas](docs/MEJORAS.md) y la [guía de participación](CONTRIBUTING.md).

## English

First, test a clean installation from the ZIP and verify keyboard navigation through registration and reporting. Next, compare CSV totals with the UI and test local dates in two synthetic institutional configurations. Finally, compare an advisory scheduler against a manual baseline using uncovered slots, hours and rule violations. Reject conflicting assignments and retain human approval. Dates are tentative.

See the [release checklist](docs/RELEASE.md#english). Before tagging a release, verify a clean install, tests, synthetic data recovery, distribution notices and the changelog. See the [technical plan](docs/EVOLUCION.md#english) and [contributing guide](CONTRIBUTING.md#english).
