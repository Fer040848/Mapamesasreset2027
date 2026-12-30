# Mapa de mesas · RESET 2027

Componente web para vender las 8 mesas del backstage. Un mismo mapa, cinco estilos. Está hecho en TypeScript con three.js, no depende de ningún framework y **no cobra ni aparta**: avisa qué mesa se eligió y tu página sigue con el pago.

## Arrancar

Requiere Node 22 o posterior.

```bash
npm install
npm run dev        # demo en http://localhost:5199 con los 5 estilos
npm test           # precios, cargo por servicio, orden de mesas y cámara de los renders
npm run build      # revisa tipos y genera dist/ (la demo)
npm run build:lib  # genera entrega/mapa-mesas/ para páginas sin compilador
npm run build:html # genera un solo HTML con todo adentro, para enseñarlo
```

## Integrarlo en iluminal.art (HTML sin compilador)

Corre `npm run build:lib` y sube la carpeta `entrega/mapa-mesas/` completa a tu sitio. Luego:

```html
<link rel="stylesheet" href="/mapa-mesas/mapa-mesas.css">
<div id="mapa" style="height: 100svh"></div>
<script type="module">
  import { createSeatMap } from '/mapa-mesas/mapa-mesas.js';

  createSeatMap(document.querySelector('#mapa'), {
    theme: 'iluminal',
    locale: 'es',
    assetsBase: '/mapa-mesas/',
    states: { B1: 'sold' },                      // DEMO: pon aquí el estado real
    onReserve: ({ tableId }) => {
      const text = encodeURIComponent(`Hola, quiero reservar la mesa ${tableId} de RESET 2027.`);
      location.href = `https://wa.me/{{POR_CONFIRMAR}}?text=${text}`;   // el número del sitio
    },
  });
</script>
```

`ejemplos/iluminal.html` es esa misma página, lista para abrir con un servidor local. El mapa muestra precios; hoy el sitio pide consultarlos por mensaje. Confirma con el cliente antes de publicarlo.

## Integrarlo en un proyecto con compilador

El contenedor necesita alto propio (por ejemplo `height: 100svh`). Copia `public/models` y `public/themes` a la carpeta pública de tu sitio.

```ts
import { createSeatMap } from './seat-map/src';

const map = createSeatMap(document.querySelector('#mapa')!, {
  theme: 'iluminal',
  locale: 'es',
  states: { B1: 'sold', B5: 'held' },
  onReserve: ({ tableId }) => router.push(`/reservar/${tableId}`),
});

map.setStates(await fetch('/api/mesas').then((r) => r.json()));   // adapta tu respuesta a { B1: 'sold', … }
```

En React o Next.js, móntalo en un componente de cliente y limpia al salir:

```tsx
'use client';
export function SeatMapView({ states, onReserve }: Pick<SeatMapOptions, 'states' | 'onReserve'>) {
  const host = useRef<HTMLDivElement>(null), map = useRef<SeatMap>(null), reserve = useRef(onReserve);
  reserve.current = onReserve;
  useEffect(() => {
    map.current = createSeatMap(host.current!, { theme: 'iluminal', onReserve: (r) => reserve.current?.(r) });
    return () => map.current?.destroy();
  }, []);
  useEffect(() => { map.current?.setStates(states ?? {}); }, [states]);
  return <div ref={host} style={{ height: '100svh' }} />;
}
```

### Opciones de `createSeatMap(container, options)`

| Opción | Qué hace |
|---|---|
| `theme` | `iluminal`, `ultra`, `recorrido`, `chukum` o `luciernagas`. Solo se descarga el que uses. |
| `states` | Estado por mesa: `available`, `held` (apartada) o `sold`. Lo que falte cuenta como disponible. |
| `catalog` | Precios, cargo, lugares y posiciones. Por defecto, `src/data/catalog.json`. |
| `locale` | `es` o `en`. Los textos están en `src/core/i18n.ts`. |
| `assetsBase` | Carpeta pública de `models/` y `themes/`. Por defecto `/`. |
| `resolveAsset(path)` | Para servir los recursos desde un CDN o con nombre versionado. |
| `usdRate` | Dólares por peso. Con él, los precios llevan su aproximado en dólares. También se cambia después con `setUsdRate(rate)`. |
| `onSelect(id)` | Cambió la mesa elegida (`null` = ninguna). |
| `onReserve(request)` | Se tocó «Reservar mesa»: `{ tableId, price, fee, total, currency }`. |

Devuelve `select(id)`, `setStates(states)`, `setUsdRate(rate)` y `destroy()`.

## Lo que tu servidor debe hacer

- **Recalcular el precio.** Los montos de `onReserve` son para mostrarlos; no los uses para cobrar.
- **Confirmar que la mesa sigue libre** al apartar y al cobrar. El mapa solo pinta lo que le digas con `setStates`.
- **Mandar el cargo vigente.** `serviceFee` vale 0.15 en el catálogo incluido; si cambia en el panel del evento, pasa tu propio `catalog`.

## Pago con Stripe

`demo/pago.ts` y `demo/pago.css` son la ventana de pago con la imagen de ILUMINAL; funciona igual en los cinco estilos. No maneja tarjetas ni llaves:

1. `GET /api/mesas` (reenviado por `functions/api/[ruta].js` a reset.ferchx.com) da la disponibilidad real.
2. `POST https://reset.ferchx.com/api/pagar` aparta la mesa, calcula el total en el servidor y devuelve la página de Stripe.
3. Al pagar, Stripe regresa a reset.ferchx.com con la confirmación. Si no se paga, la mesa se libera sola en unos 34 minutos.

Los precios se ven en pesos y dólares con el tipo de cambio de `/api/divisas` (Banco Central Europeo). Los dólares son de referencia: el cobro se calcula en pesos. Si el tipo de cambio no responde, se muestran solo pesos.

El API solo acepta los orígenes de `ORIGENES_MAPA` (`lib/http.js` de reset.ferchx.com). Para usar otro dominio, agrégalo ahí. El cambio está en `docs/permiso-pago-reset.patch`.

**Los cobros son reales.** Para probar sin cobrar, no completes la tarjeta.

Se publica en Cloudflare Pages (`reset-mapa-mesas.pages.dev`) con `npm run deploy`; las cabeceras están en `cloudflare/_headers`.

## Los estilos

| Tema | Técnica | Al elegir una mesa |
|---|---|---|
| `iluminal` | Seda, vidrio y agua calculados en GPU, a la medida de los flyers | El agua sube y te sumerges; la sala flota en su esfera |
| `ultra` | 41 renders de Blender Cycles que se giran al arrastrar | Te sientas en ella: panorámica de 200° para mirar alrededor |
| `recorrido` | 3D en tiempo real, del atardecer a la noche | La cabina apunta sus luces a la mesa |
| `chukum` | 3D en cal y piedra, con sombra de palma | La mesa se levanta del bloque |
| `luciernagas` | Hasta 270 mil puntos en GPU | Las luciérnagas vuelan a la mesa |

## Estructura

```text
src/index.ts            API pública
src/core/               datos, textos, motor 3D, recinto, vegetación y pirámide
src/ui/SalesPanel.ts    lista de tarifas y ficha; funciona aunque el 3D falle
src/themes/<tema>/      cada estilo, con su CSS
src/data/               catálogo y escenario (generados por tools/sync-data.mjs)
public/                 modelo 3D y renders
demo/                   página para comparar; no se integra
ejemplos/               página mínima para iluminal.art
tools/                  datos, renders de Blender y HTML único
```

Para dejar un solo estilo, borra las demás carpetas de `src/themes`, sus líneas en `THEMES` (`src/index.ts`) y en `ThemeId` (`src/core/types.ts`). Si no queda `ultra`, borra también `public/themes`.

Para crear un estilo, exporta una función `ThemeFactory` que devuelva `{ select, highlight, setStates, layout, destroy }`. `chukum` es el ejemplo más claro para empezar.

## Accesibilidad

- Todo se puede comprar con teclado desde el panel; `Esc` regresa a la lista.
- Con «reducir movimiento» activado no hay vuelos, giros ni ondas.
- Texto de 18 px o más y botones de 44 px o más.
- Sin WebGL se conserva la lista completa con su botón de reservar.

## Datos y límites

- El plano, las mesas y la pirámide corresponden al layout del 15 de diciembre de 2026.
- Las imágenes son **ilustrativas**. Los sofás, los adornos de mesa, la carpa, los baños, el piso y la vegetación están `{{POR_CONFIRMAR}}` con producción.
- El mapa omite a propósito oficinas, depósito y generadores, y no muestra dirección ni accesos.
- Para repetir los renders: `BLENDER_EXE=… bash tools/blender/render.sh <escena.blend>`. La escena del evento no va en este repositorio; los recursos se bajan con `tools/blender/bajar_recursos.py`. Las constantes de cámara del script y de `src/themes/ultra/camera.ts` deben coincidir.

## Licencias

three.js, Vite y Vitest: MIT. TypeScript: Apache 2.0. Work Sans e Inter: SIL Open Font License 1.1. Plantas, linterna, botellas y texturas de los renders: Poly Haven, CC0. Carpa, baños y salas: modelos propios (`tools/blender/servicios.py` y `muebles.py`). El código y los renders son de uso exclusivo para RESET 2027.

Diseño y código: **FerchX** · [ferchx.com](https://ferchx.com) · IG [@ferchx_bhdp](https://instagram.com/ferchx_bhdp)
