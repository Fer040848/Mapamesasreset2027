import './demo.css';
import './pago.css';
import { locale, ui } from './idioma';
import { createCheckout, liveStates, usdRate } from './pago';
import { createSeatMap, THEME_IDS, type SeatMap, type TableStates, type ThemeId } from '../src';

import catalog from '../src/data/catalog.json';

declare global { interface Window { __ASSETS__?: Record<string, string>; seatMap?: SeatMap } }
const DEMO: TableStates = { B1: 'sold', B5: 'held', B7: 'sold' };
const host = document.querySelector<HTMLElement>('#mapa')!, nav = document.querySelector('nav')!, demo = document.querySelector<HTMLInputElement>('.d-demo input')!;
let live: TableStates = {}, rate: number | null = null;
const states = (): TableStates => (demo.checked ? { ...live, ...DEMO } : live);
const checkout = createCheckout((s) => { live = s; map?.setStates(states()); });
let map: SeatMap | null = null, chosen: string | null = null;

const fromHash = (): ThemeId => { const id = location.hash.slice(1) as ThemeId; return THEME_IDS.includes(id) ? id : 'iluminal'; };
function mount() {
  const theme = fromHash(), assets = window.__ASSETS__;
  map?.destroy();
  map = window.seatMap = createSeatMap(host, {
    theme, locale, assetsBase: import.meta.env.BASE_URL, states: states(), usdRate: rate, ...(assets ? { resolveAsset: (p: string) => assets[p] ?? p } : {}),
    onSelect: (id) => { chosen = id; },
    onReserve: (r) => checkout.open(r, catalog.tiers.find((t) => t.id === catalog.tables.find((x) => x.id === r.tableId)!.tier)!.capacity),
  });
  if (chosen) map.select(chosen);   // al cambiar de estilo se conserva la mesa: así se comparan parejos
  document.body.dataset.theme = theme;
  nav.querySelectorAll('a').forEach((a) => { if (a.hash === `#${theme}`) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current'); });
}
nav.innerHTML = THEME_IDS.map((id) => `<a href="#${id}">${ui.names[id]}</a>`).join('');
document.documentElement.lang = locale === 'es' ? 'es-MX' : 'en'; if (locale === 'en') document.title = `${ui.title} (DEMO)`;
nav.setAttribute('aria-label', ui.styles); document.querySelector('.d-demo span')!.textContent = ui.demo; document.querySelector('.d-credit span')!.textContent = ui.credit;
// En la página del evento lo ve el público: sin interruptor DEMO. La dirección de comparación (pages.dev) lo conserva.
if (location.pathname.startsWith('/mapa-mesas')) { demo.closest('label')!.remove(); document.title = ui.title; }
// Cambio de idioma: recarga con ?lang= y conserva el estilo que se está viendo.
const lang = document.querySelector<HTMLAnchorElement>('.d-lang')!, other = locale === 'es' ? 'en' : 'es';
lang.textContent = ui.other; lang.lang = lang.hreflang = other;
const retarget = () => { lang.href = `?lang=${other}${location.hash}`; }; retarget(); addEventListener('hashchange', retarget);
demo.addEventListener('change', () => map?.setStates(states()));
addEventListener('hashchange', mount);
mount();
void usdRate().then((r) => { rate = r; map?.setUsdRate(r); checkout.setUsdRate(r); });
void liveStates().then((s) => { if (s) { live = s; map?.setStates(states()); } });
