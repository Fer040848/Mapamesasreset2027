# Integración del mapa de mesas en iluminal.art

## Qué se integra
- El mapa de mesas de RESET 2027 con el estilo **ultra** (ultra realistic), no el estilo `iluminal`.
- En el código eso es `theme: 'ultra'` al crear el mapa. El ejemplo `ejemplos/iluminal.html` trae `theme: 'iluminal'` y estados DEMO: hay que cambiar el tema a `ultra` y quitar los estados de ejemplo.
- La página oficial vive en **iluminal.art**; ahí se monta el mapa.

## Pagos con Stripe: ya funcionan, NO reconfigurar
- **No reconfigures Stripe ni el pago: ya está funcionando tal como va en este código.** No cambies llaves, precios, ventana de pago ni el servidor de cobro. Tu trabajo es solo montar el mapa ultra en iluminal.art y el proxy del mismo dominio.
- La ventana de pago (`demo/pago.ts` / `demo/pago.css`) ya está conectada: aparta la mesa, calcula el total en el servidor con cargo por servicio y abre la página segura de Stripe. Si no se paga, la mesa se libera sola.
- El cobro vive en el servidor de **reset.ferchx.com**, no en el mapa:
  - `GET https://reset.ferchx.com/api/mesas` — disponibilidad real de las mesas B1–B8.
  - `POST https://reset.ferchx.com/api/pagar` — aparta la mesa y devuelve la URL de Stripe Checkout.
  - `GET https://reset.ferchx.com/api/divisas` — tipo de cambio para mostrar dólares de referencia; el cobro es en pesos.
- Verificado el 29-dic-2026: el servidor reporta Stripe activo y no simulado.

## Ojo con el dominio (CORS)
- El `POST /api/pagar` no devuelve encabezados CORS, así que el navegador bloquea la llamada directa desde iluminal.art.
- Solución: servir un proxy en el mismo dominio, igual que `functions/api/[ruta].js` ya hace para `mesas` y `divisas` (solo lectura). Hay que extender ese proxy para reenviar también el `POST /api/pagar` a reset.ferchx.com, o habilitar CORS para iluminal.art en el servidor de reset.ferchx.com.
- Sin ese paso, el mapa se ve en iluminal.art pero el pago no abre.

## Reglas del servidor que no se deben romper
- Recalcular el precio en el servidor; los montos que muestra el mapa son solo para pantalla.
- Confirmar que la mesa sigue libre al apartar y al cobrar; el mapa solo pinta el estado que recibe.
- El cargo por servicio vigente lo manda el servidor/catálogo (en el catálogo incluido vale 0.15).

## Cojines quitados del código (29-dic-2026)
- Fernando pidió quitar los cojines de las mesas: ya se quitaron en `tools/blender/muebles.py` (ya no se colocan cojines de asiento, respaldo, cuadrado ni rollo) y se verificó con un render de prueba sin cojines.
- **Los 49 renders ultra se regeneraron sin cojines el 29-dic-2026 en la PC de Fernando, con su escena `reset2027_v3_opcionP4.blend` y sus texturas** (orbita-00..40 en 1600x1200 y asiento-B1..B8 en 4000x1800). Las imágenes nuevas ya están en `public/themes/ultra/`, `dist/themes/ultra/` y `entrega/mapa-mesas/themes/ultra/` de este zip, verificadas visualmente: sin cojines, follaje verde y haces de luz presentes. **Ya no es un pendiente.**

## Estilo: mismo diseño y tipografía de la página (30-dic-2026)
- Integrar el mapa **ultra realistic** dentro de la página de iluminal.art con el **mismo estilo visual y la misma tipografía que ya usa la página**: mismos colores, fuentes, tamaños y botones. La sección del mapa debe verse como parte de la página, no como un bloque pegado de otro diseño.
- Lo que se conserva tal cual del mapa es su **imagen interactiva**: la vista ultra del escenario, la órbita, la selección de mesas B1–B8 y la vista desde cada mesa. Eso no se rediseña ni se reemplaza por una imagen fija.
- Textos, títulos, precios y botones alrededor del mapa van con la tipografía y el estilo de la página. Si el mapa trae fuentes o colores propios en su interfaz, ajústalos a los de la página sin tocar la lógica de selección ni de pago.
- **La integración con Stripe debe funcionar tal cual está**: no reconfigurar llaves, precios, ventana de pago ni servidor de cobro. Al terminar, probar el flujo completo en iluminal.art: elegir mesa, apartar, abrir Stripe Checkout y confirmar que el total coincide con el precio mostrado.
