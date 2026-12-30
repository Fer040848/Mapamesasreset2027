import './styles.css';
import defaultCatalog from './data/catalog.json';
import { quote, tableOf } from './core/catalog';
import { strings } from './core/i18n';
import type { Catalog, SeatMap, SeatMapOptions, TableId, ThemeFactory, ThemeId, ThemeInstance } from './core/types';
import { SalesPanel } from './ui/SalesPanel';

export type * from './core/types';
export { dollars, money, quote } from './core/catalog';

/** Cada tema se descarga solo cuando se usa. */
const THEMES: Record<ThemeId, () => Promise<{ default: ThemeFactory }>> = {
  iluminal: () => import('./themes/iluminal'),
  ultra: () => import('./themes/ultra'),
  recorrido: () => import('./themes/recorrido'),
  chukum: () => import('./themes/chukum'),
  luciernagas: () => import('./themes/luciernagas'),
};
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

/**
 * Monta el mapa de venta dentro de `container`, que necesita alto propio (por ejemplo 100svh).
 * No cobra ni aparta: avisa con onReserve y tu página sigue con su flujo de pago.
 */
export function createSeatMap(container: HTMLElement, options: SeatMapOptions): SeatMap {
  const catalog = options.catalog ?? (defaultCatalog as unknown as Catalog);
  const locale = options.locale ?? 'es', t = strings(locale);
  const base = (options.assetsBase ?? '/').replace(/\/?$/, '/');
  let states = options.states ?? {}, selected: TableId | null = null, theme: ThemeInstance | null = null, destroyed = false;

  const root = document.createElement('div');
  root.className = 'sm'; root.dataset.theme = options.theme; root.lang = locale;
  const scene = document.createElement('div'); scene.className = 'sm-scene';
  const loader = document.createElement('div'); loader.className = 'sm-loader'; loader.setAttribute('role', 'status');
  loader.innerHTML = '<p></p><div><i></i></div>'; loader.querySelector('p')!.textContent = t.loading;
  const bar = loader.querySelector('i')!;

  const select = (id: TableId | null) => {
    if (id !== null) tableOf(catalog, id);
    if (id === selected) return;
    selected = id;
    root.classList.toggle('has-selection', id !== null);
    panel.select(id); theme?.layout(); theme?.select(id); options.onSelect?.(id);
  };
  const panel = new SalesPanel({ catalog, states, locale, usdRate: options.usdRate ?? null, onSelect: select, onHighlight: (tier) => theme?.highlight(tier), onReserve: (r) => options.onReserve?.(quote(catalog, r.tableId)) });
  root.append(scene, panel.el, loader);
  container.append(root);

  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && selected) select(null); };
  root.addEventListener('keydown', onKey);
  const insets = () => {
    const r = root.getBoundingClientRect(), p = panel.el.getBoundingClientRect();
    return p.width > r.width * 0.7 ? { right: 0, bottom: r.bottom - p.top } : { right: r.right - p.left, bottom: 0 };
  };

  THEMES[options.theme]()
    .then((m) => m.default({
      root: scene, catalog, states, locale, insets, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      asset: options.resolveAsset ?? ((path) => base + path), requestSelect: select, onProgress: (r) => { bar.style.transform = `scaleY(${r})`; },
    }))
    .then((instance) => {
      if (destroyed) { instance.destroy(); return; }
      theme = instance;
      theme.setStates(states); if (selected) theme.select(selected);
      root.classList.add('is-ready');
    })
    .catch((error: unknown) => {
      console.error('[seat-map]', error);
      root.classList.add('is-failed'); loader.querySelector('p')!.textContent = t.failed;
    });

  return {
    select,
    setStates(next) { states = next; panel.setStates(next); theme?.setStates(next); },
    setUsdRate(rate) { panel.setUsdRate(rate); },
    destroy() { destroyed = true; theme?.destroy(); root.remove(); },
  };
}
