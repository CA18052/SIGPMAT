# AURA en SIGPMAT

El asistente permite consultar datos de demostración y preparar operaciones supervisadas. No está pensado para tomar decisiones clínicas ni procesar expedientes reales.

## Flujo de una consulta

1. La interfaz consulta `GET /api/aura/estado`. La presencia de una clave no demuestra que queden solicitudes disponibles.
2. `POST /api/aura/mensaje` valida la sesión, el rol y el formato. Admite hasta 1500 caracteres y ocho mensajes anteriores de hasta 1100 caracteres cada uno. El historial llega desde el cliente y no demuestra que se haya autorizado una operación.
3. El proveedor recibe instrucciones, contexto y definiciones de herramientas. Puede solicitar consultas de solo lectura y la preparación de propuestas. El backend decide qué herramientas reconoce y qué puede hacer el usuario.
4. SIGPMAT devuelve al modelo un resumen de la propuesta. El ticket firmado se conserva para la interfaz. Una propuesta no cambia los turnos ni las asignaciones.
5. Para ejecutar una acción, el usuario revisa la propuesta y confirma su contraseña. El servidor verifica los permisos y la confirmación de la operación. Un visitante solo puede consultar.

## Configuración de desarrollo

Sin clave puedes usar los módulos manuales. La configuración predeterminada utiliza Groq mediante GROQ_API_KEY y permite elegir el modelo con GROQ_MODEL. No actives credenciales de producción en local ni incluyas claves en variables de Vite. Si se agota la cuota del proveedor, no se cambia automáticamente a un proveedor de pago. No se garantiza disponibilidad gratuita.

## Límites de privacidad

El mensaje, parte de la conversación y los resultados de las consultas pueden salir del servidor. Algunos datos, incluidos nombres, códigos de empleados, departamentos, fechas y horarios de ejemplo, son necesarios para las consultas actuales. **Utiliza únicamente datos sintéticos.**

Con la sesión y el rol validados, el servidor revisa el mensaje y cada entrada del historial antes de seleccionar proveedor. Si detecta patrones de contacto, documentos o credenciales, devuelve HTTP 422 sin repetir el dato. Esto también funciona sin claves configuradas. El filtro contempla variantes del prefijo +503, campos de credenciales en JSON y algunos caracteres Unicode equivalentes. La clasificación no modifica el texto permitido. Un rechazo con código AURA_DATOS_SENSIBLES retira el mensaje nuevo del chat para que no se reenvíe en el historial. La serialización de resultados normaliza los nombres de campo para omitir datos como correo_contacto, registro profesional y tokens incluso si cambian las mayúsculas, tildes o separadores. También sustituye algunos valores sensibles y limita el tamaño del JSON. Es una protección parcial. No anonimiza todos los textos ni determina qué retiene el proveedor. El modelo no decide los permisos.

## Verificación

Ejecuta `npm --prefix backend test` desde la raíz para probar filtrado, selección del proveedor, diagnóstico y tickets. Consulta [las pruebas de integración](TESTING.md) para verificar el comportamiento del visitante sin claves. Para probar la recuperación de la interfaz en un entorno simulado, rechaza un correo ficticio y envía luego una consulta de turnos. El historial de la segunda solicitud debe excluir el correo y la consulta debe poder completarse.

Las pruebas comprueban el vencimiento del ticket a los 300 segundos y el rechazo de una propuesta inválida incluso después de confirmar la contraseña. La confirmación se consume y no se puede reutilizar. Estas comprobaciones locales no requieren un proveedor. El filtrado sigue las recomendaciones de [OWASP LLM02](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/).

## English

AURA reads demo information and prepares proposals for human review. The server enforces role checks and confirmation. Without provider keys, manual features remain available. Messages, up to eight earlier entries and selected tool results can reach an external provider, including sample names and schedules. Use synthetic data only. The server screens the message and history before provider selection. Sensitive inputs return HTTP 422 without echoing the text. Tool output filtering handles common field name variants. Pattern filtering is partial. Tests check ticket expiry after 300 seconds and reject invalid proposals even after password confirmation. API keys belong on the server. See [testing instructions](TESTING.md).
