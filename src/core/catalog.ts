import type { Catalog, Locale, ReserveRequest, Table, TableId, TableStates, TableStatus, Tier } from './types';

export function tableOf(catalog: Catalog, id: TableId): Table {
  const table = catalog.tables.find((t) => t.id === id);
  if (!table) throw new Error(`Mesa desconocida: ${id}`);
  return table;
}

export function tierOf(catalog: Catalog, table: Table): Tier {
  const tier = catalog.tiers.find((t) => t.id === table.tier);
  if (!tier) throw new Error(`Tarifa desconocida: ${table.tier}`);
  return tier;
}

export const statusOf = (states: TableStates, id: TableId): TableStatus => states[id] ?? 'available';

export function quote(catalog: Catalog, id: TableId): ReserveRequest {
  const { price } = tierOf(catalog, tableOf(catalog, id));
  const fee = Math.round(price * catalog.serviceFee);
  return { tableId: id, price, fee, total: price + fee, currency: catalog.currency };
}

/** $100,000 MXN en español y MX$100,000 en inglés. */
export function money(amount: number, locale: Locale, currency = 'MXN'): string {
  const digits = String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (locale === 'es') return `$${digits}\u00a0${currency}`;
  return currency === 'MXN' ? `MX$${digits}` : `${currency}\u00a0${digits}`;
}

/** Equivalente aproximado en dólares; vacío si no hay tipo de cambio. */
export const dollars = (amount: number, rate: number | null): string => (rate ? `≈\u00a0US$${String(Math.round(amount * rate)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '');

/** Mesa anterior o siguiente en el orden del catálogo, saltando las que ya no están disponibles. */
export function neighbour(catalog: Catalog, states: TableStates, id: TableId, step: 1 | -1): TableId {
  const n = catalog.tables.length;
  const start = catalog.tables.findIndex((t) => t.id === id);
  for (let k = 1; k <= n; k++) {
    const next = catalog.tables[(((start + step * k) % n) + n) % n]!;
    if (statusOf(states, next.id) === 'available') return next.id;
  }
  return id;
}
