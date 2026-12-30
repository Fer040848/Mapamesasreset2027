import { describe, expect, it } from 'vitest';
import catalog from '../src/data/catalog.json';
import { dollars, money, neighbour, quote, tableOf } from '../src/core/catalog';
import { ORBIT, orbitPath, projectOrbit, seatDirection, tablesBox } from '../src/themes/ultra/camera';
import type { Catalog } from '../src/core/types';
const data = catalog as unknown as Catalog;

describe('catálogo', () => {
  it('trae las 8 mesas y sus precios', () => { expect(data.tables.map((t) => [t.id, quote(data, t.id).price])).toEqual([['B1', 100000], ['B2', 100000], ['B3', 75000], ['B4', 75000], ['B5', 75000], ['B6', 75000], ['B7', 50000], ['B8', 50000]]); });
  it('suma el cargo por servicio', () => { expect(quote(data, 'B2')).toEqual({ tableId: 'B2', price: 100000, fee: 15000, total: 115000, currency: 'MXN' }); expect(quote({ ...data, serviceFee: 0.08 }, 'B8').total).toBe(54000); });
  it('rechaza una mesa que no existe', () => { expect(() => tableOf(data, 'B9')).toThrow('B9'); });
  it('escribe el dinero por idioma', () => { expect(money(115000, 'es')).toBe('$115,000\u00a0MXN'); expect(money(115000, 'en')).toBe('MX$115,000'); });
  it('da el aproximado en dólares solo con tipo de cambio', () => { expect(dollars(57500, 0.050259)).toBe('≈\u00a0US$2,890'); expect(dollars(57500, null)).toBe(''); });
  it('salta las mesas vendidas y da la vuelta', () => { expect(neighbour(data, { B2: 'sold', B3: 'held' }, 'B1', 1)).toBe('B4'); expect(neighbour(data, {}, 'B1', -1)).toBe('B8'); });
  it('se queda en la misma si ya no hay otra', () => { expect(neighbour(data, Object.fromEntries(data.tables.filter((t) => t.id !== 'B4').map((t) => [t.id, 'sold'] as const)), 'B4', 1)).toBe('B4'); });
});
describe('cámara de los renders', () => {
  it('pone el objetivo de la órbita en el centro del cuadro', () => { for (const f of [0, 12, 24]) { const [x, y] = projectOrbit([8, 0.4, -38.6], f); expect(x).toBeCloseTo(0.5, 5); expect(y).toBeCloseTo(0.5, 5); } });
  it('ve las 8 mesas en todos los cuadros', () => { for (let f = 0; f < ORBIT.frames; f++) for (const t of data.tables) { const [x, y] = projectOrbit(t.position, f); expect(x).toBeGreaterThan(0.05); expect(x).toBeLessThan(0.95); expect(y).toBeGreaterThan(0.05); expect(y).toBeLessThan(0.95); } });
  it('mide el espacio que ocupan las mesas', () => { const b = tablesBox(data.tables.map((t) => t.position), 12); for (const t of data.tables) { const [x, y] = projectOrbit(t.position, 12); expect(x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1).toBe(true); } });
  it('nombra los archivos con dos cifras', () => { expect(orbitPath(3)).toBe('themes/ultra/orbita-03.webp'); });
  it('desde B2 la cabina queda al frente', () => { expect(Math.abs(seatDirection([7, 0, -37.7], [7, 3, -29.8]).lon)).toBeLessThan(1); });
});
