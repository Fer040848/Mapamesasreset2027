// Regenera src/data/*.json desde los datos oficiales del evento (sitio.py → sitio-iluminal/dist/datos).
// Solo lo usa FerchX: requiere la carpeta del evento junto a este proyecto. Uso: node tools/sync-data.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = new URL('../../sitio-iluminal/dist/datos/', import.meta.url);
const out = new URL('../src/data/', import.meta.url);
const d = JSON.parse(readFileSync(new URL('datos.json', src)));
const g = JSON.parse(readFileSync(new URL('geo.json', src)));
const COLORS = { oro: '#141414', plata: '#eb4b23', bronce: '#00a5c3' };
const catalog = {
  currency: 'MXN',
  serviceFee: d.service_fee,
  tiers: Object.entries(d.tarifas).map(([id, t]) => ({ id, price: t.precio, credit: t.credito, capacity: t.capacidad, color: COLORS[id] })),
  tables: d.mesas.map((m) => ({ id: m.id, tier: m.tarifa, row: Number(/\d/.exec(m.fila)[0]), position: [m.pos[0], 0, m.pos[2]] })),
};
const e = g.escenario;
const stage = { width: g.W, depth: g.D, height: g.H, origin: [7, 0, -28], pa: g.pa, base: g.base, tube: g.TUBE, truss: e.truss.map((t) => t.slice(0, 2)), plates: e.plates, tip: e.punta,
  tubes: e.tubes_incl.map((t) => t.slice(0, 2)), treeTubes: e.asteras_arbol, heads: e.beams.map((b) => b[1]), booth: e.booth, monitors: e.monitors };
writeFileSync(new URL('catalog.json', out), JSON.stringify(catalog, null, 2) + '\n');
writeFileSync(new URL('stage.json', out), JSON.stringify(stage) + '\n');
