import { dollars, money, neighbour, quote, statusOf, tableOf, tierOf } from '../core/catalog';
import { strings, type Strings } from '../core/i18n';
import type { Catalog, Locale, ReserveRequest, TableId, TableStates, TierId } from '../core/types';

interface PanelOptions {
  catalog: Catalog;
  states: TableStates;
  locale: Locale;
  usdRate: number | null;
  onSelect: (id: TableId | null) => void;
  onHighlight: (tier: TierId | null) => void;
  onReserve: (request: ReserveRequest) => void;
}

type Child = Node | string | null;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, String(v));
  }
  el.append(...children.filter((c): c is Node | string => c !== null));
  return el;
}

/** Orilla del panel: un pliegue de seda en escritorio y una ola en celular. El color lo pone --panel. */
const FOLD = `<svg class="sm-fold" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M100 0H15C2 17 25 28 21 47S1 78 11 100H100Z"/><path d="M0 100V9C17 0 30 9 48 6S82 0 100 5V100Z"/></svg>`;
const ARROW = '<svg viewBox="0 0 40 22" aria-hidden="true"><path d="M0 11H37M27 1.5 37 11 27 20.5"/></svg>';

/** Lista por tarifa y ficha de la mesa. Funciona aunque el 3D falle: es la vía de compra garantizada. */
export class SalesPanel {
  readonly el = h('aside', { class: 'sm-panel' });
  private readonly body = h('div', { class: 'sm-body' });
  private readonly t: Strings;
  private selected: TableId | null = null;

  constructor(private readonly o: PanelOptions) { this.t = strings(o.locale); this.el.setAttribute('aria-label', this.t.title); this.el.innerHTML = FOLD; this.el.append(this.body); this.render(); }

  select(id: TableId | null) { if (id !== this.selected) { this.selected = id; this.render(); } }
  setStates(states: TableStates) { this.o.states = states; this.render(); }
  setUsdRate(rate: number | null) { this.o.usdRate = rate; this.render(); }

  private render() {
    const hadFocus = this.el.contains(document.activeElement);
    this.el.classList.toggle('is-detail', this.selected !== null);
    this.body.replaceChildren(this.selected ? this.detail(this.selected) : this.list());
    if (hadFocus) this.el.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
  }

  private money(n: number) { return money(n, this.o.locale, this.o.catalog.currency); }

  private usd(n: number) { const text = dollars(n, this.o.usdRate); return text ? h('span', { class: 'sm-usd' }, text) : null; }

  private list() {
    const { catalog, states } = this.o, t = this.t;
    return h('div', { class: 'sm-list' },
      h('h2', { tabindex: -1, 'data-focus': true }, t.title), h('p', { class: 'sm-intro' }, t.intro),
      h('div', { class: 'sm-tiers' }, ...catalog.tiers.map((tier) => h('section', { class: 'sm-tier', 'data-tier': tier.id, style: `--tier:${tier.color}`,
        onpointerenter: () => this.o.onHighlight(tier.id), onpointerleave: () => this.o.onHighlight(null), onfocusin: () => this.o.onHighlight(tier.id), onfocusout: () => this.o.onHighlight(null) },
        h('h3', {}, h('i', { class: 'sm-drop', 'aria-hidden': 'true' }), this.money(tier.price)), this.usd(tier.price),
        h('p', {}, `${tier.capacity} ${t.people}, ${this.money(tier.credit)} ${t.credit}`),
        h('div', { class: 'sm-ids' }, ...catalog.tables.filter((x) => x.tier === tier.id).map((table) => {
          const status = statusOf(states, table.id);
          return h('button', { type: 'button', class: 'sm-id sm-line', 'data-status': status, 'aria-label': `${t.table} ${table.id}, ${t[status]}`, onclick: () => this.o.onSelect(table.id) },
            h('b', {}, table.id), status === 'available' ? null : h('small', {}, t[status]));
        }))))));
  }

  private detail(id: TableId) {
    const { catalog, states } = this.o, t = this.t;
    const table = tableOf(catalog, id), tier = tierOf(catalog, table), status = statusOf(states, id), q = quote(catalog, id);
    const row = (k: string, v: string, cls = '', usd: Node | null = null) => h('div', { class: cls }, h('dt', {}, k), h('dd', {}, v, usd));
    const step = (dir: 1 | -1, label: string, d: string) => {
      const b = h('button', { type: 'button', class: 'sm-step', 'aria-label': label, onclick: () => this.o.onSelect(neighbour(catalog, states, id, dir)) });
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return b;
    };
    return h('div', { class: 'sm-card', style: `--tier:${tier.color}` },
      h('div', { class: 'sm-card-top' }, h('button', { type: 'button', class: 'sm-back sm-line', onclick: () => this.o.onSelect(null) }, t.all),
        step(-1, t.prev, 'M24 12H1M9 4 1 12l8 8'), step(1, t.next, 'M0 12h23M15 4l8 8-8 8')),
      h('h2', { tabindex: -1, 'data-focus': true }, h('i', { class: 'sm-drop', 'aria-hidden': 'true' }), `${t.table} ${id}`),
      h('p', { class: 'sm-price' }, this.money(tier.price), this.usd(tier.price), h('small', {}, `${this.money(tier.price / tier.capacity)} ${t.each}`)),
      h('dl', {}, row(t.capacity, String(tier.capacity)), row(t.included, this.money(tier.credit)), row(t.row, table.row === 1 ? t.rowFirst : String(table.row), 'sm-extra'),
        row(`${t.fee} (${Math.round(catalog.serviceFee * 100)}${this.o.locale === 'es' ? '\u00a0' : ''}%)`, this.money(q.fee)), row(t.total, this.money(q.total), 'sm-total', this.usd(q.total))),
      status === 'available' ? this.reserve(q, `${t.reserve} ${id}`)
        : h('p', { class: 'sm-status', role: 'status' }, status === 'sold' ? t.soldMsg : t.heldMsg));
  }

  private reserve(q: ReserveRequest, label: string) {
    const b = h('button', { type: 'button', class: 'sm-cta sm-line', onclick: () => this.o.onReserve(q) }, label);
    b.insertAdjacentHTML('beforeend', ARROW); return b;
  }
}
