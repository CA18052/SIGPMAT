# Registro público con teclado / Keyboard sign-up check

## Español

En una copia local, ejecuta `npm --prefix frontend ci`, `npm --prefix frontend run build` y `npm --prefix frontend run preview`. Abre la dirección local indicada en una sesión nueva. No uses credenciales reales. Comprueba en la pestaña Red que no se envían solicitudes POST.

1. Con Tab llega a **Crear cuenta de lectura** y pulsa Enter. Recorre código, alias, contraseña y repetición. Usa QA00001, un alias inventado y dos claves ficticias distintas de al menos doce caracteres.
2. Con Tab enfoca el botón de creación y pulsa Enter una vez. Deben verse el foco en la repetición y la alerta «Las contraseñas no coinciden.».
3. Vuelve a la contraseña con Mayús+Tab y regresa con Tab. Corrige la repetición. La alerta debe desaparecer. Avanza por los dos botones y pulsa Enter solo en **Volver a iniciar sesión**. No reenvíes el formulario.
4. En cada paso comprueba el indicador de foco, que el control se vea y que no haya desplazamiento horizontal. Repite con las configuraciones de la tabla.

## English

Build and preview locally with the commands above. Start in a fresh session without real credentials. Monitor the Network panel for unexpected POST requests.

1. Tab to **Crear cuenta de lectura** and press Enter. Tab through the code, alias, password and confirmation. Use QA00001, an invented alias and two different dummy passwords of at least twelve characters each.
2. Tab to the submit button and press Enter once. Expect focus on the confirmation and a visible mismatch alert.
3. Shift+Tab back to the password, then Tab forward. Correct the confirmation. Expect the alert to disappear. Tab through both buttons and press Enter only on **Volver a iniciar sesión**. Do not resubmit.
4. Check focus indication, visibility and horizontal overflow at each step. Repeat for each configuration below.

## Evidencia local / Local evidence

Chromium 158.0.8127.0 · Playwright · 2026-12-16. Zoom CSS aplicado a la raíz / CSS zoom on the root element (`document.documentElement.style.zoom = '2'`). No equivale al zoom nativo del navegador / Native browser zoom was not tested.

| Ventana / Viewport | Zoom | Ancho efectivo / Effective width | Ancho del documento / Scroll width | POST |
| --- | --- | --- | --- | --- |
| 320 × 800 | 100 % | 320 px | 320 px | 0 |
| 390 × 800 | 100 % | 390 px | 390 px | 0 |
| 640 × 800 | 200 % | 320 px | 640 px | 0 |

Antes, en 122f9f0, el paso 2 dejaba el borde inferior del botón enfocado a 821 y 804 px en las dos primeras ventanas, fuera de los 800 px visibles. La alerta persistía tras la corrección. Después del ajuste, en los tres recorridos el foco regresó al campo de repetición, la alerta quedó visible y desapareció al corregir. Se verificaron Tab y Mayús+Tab, el resaltado de los campos, el contorno de los botones, el regreso al inicio y la ausencia de desbordamiento horizontal. Se comprobó el texto en el árbol de accesibilidad, sin probar la lectura en voz alta ni el teclado de un teléfono.

Before the fix at step 2 on 122f9f0, the focused button extended to 821 and 804 px in the first two windows, beyond the visible 800 px. The message remained after correction. All three retests showed focus returning to confirmation and a visible alert that cleared on correction. Forward and reverse navigation, input focus rings, button outlines, return to login and absence of horizontal overflow were verified. The alert text was checked in the accessibility tree. Screen reader audio and on-device keyboards were not tested.
