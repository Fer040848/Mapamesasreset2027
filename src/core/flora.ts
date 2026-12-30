import * as THREE from 'three';

/** Vegetación tropical hecha por código: palma, árbol de selva y mata de hoja ancha. Unidades en metros, base en y = 0. */
type V3 = [number, number, number];
const random = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

class Builder {
  private readonly p: number[] = [];
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) { this.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); }
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) { this.tri(a, b, c); this.tri(a, c, d); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.computeVertexNormals(); return g; }
}
const v = (...a: V3) => new THREE.Vector3(...a);

/** Tallo por puntos con radio variable. */
function stem(b: Builder, points: THREE.Vector3[], r0: number, r1: number, sides = 7) {
  const ring = (i: number) => { const r = r0 + ((r1 - r0) * i) / (points.length - 1); return Array.from({ length: sides + 1 }, (_, k) => { const a = (k / sides) * Math.PI * 2; return points[i]!.clone().add(v(Math.cos(a) * r, 0, Math.sin(a) * r)); }); };
  for (let i = 0; i < points.length - 1; i++) { const a = ring(i), c = ring(i + 1); for (let k = 0; k < sides; k++) b.quad(a[k]!, c[k]!, c[k + 1]!, a[k + 1]!); }
}

/** Hoja de palma: nervio arqueado y foliolos que cuelgan en V. */
function frond(b: Builder, from: THREE.Vector3, yaw: number, rise: number, length: number, pairs: number) {
  const out = v(Math.cos(yaw), 0, Math.sin(yaw)), side = v(-out.z, 0, out.x);
  const at = (t: number) => from.clone().addScaledVector(out, length * t * (1 - 0.12 * t)).add(v(0, length * (rise * t - (rise * 0.75 + 0.42) * t * t), 0));
  for (let i = 0; i < 6; i++) { const a = at(i / 6), c = at((i + 1) / 6), w = 0.022 * (1 - i / 7); b.quad(a.clone().addScaledVector(side, -w), c.clone().addScaledVector(side, -w * 0.8), c.clone().addScaledVector(side, w * 0.8), a.clone().addScaledVector(side, w)); }
  for (let i = 1; i <= pairs; i++) {
    const t = 0.1 + (0.9 * i) / pairs, p = at(t), ahead = at(Math.min(1, t + 0.05)).sub(p).normalize(), l = length * 0.34 * Math.sin(Math.PI * (0.16 + 0.8 * t)) + 0.05, w = length * 0.021;
    for (const s of [-1, 1]) {
      const dir = side.clone().multiplyScalar(s).addScaledVector(ahead, 0.75).normalize(), mid = p.clone().addScaledVector(dir, l * 0.5).add(v(0, -l * 0.08, 0)), tip = p.clone().addScaledVector(dir, l).add(v(0, -l * 0.42, 0)), h = ahead.clone().multiplyScalar(w);
      b.tri(p.clone().sub(h), mid.clone().sub(h), mid.clone().add(h)); b.tri(p.clone().sub(h), mid.clone().add(h), p.clone().add(h)); b.tri(mid.clone().sub(h), tip, mid.clone().add(h));
    }
  }
}

/** Hoja ancha doblada por el centro. */
function blade(b: Builder, base: THREE.Vector3, yaw: number, rise: number, length: number, width: number, droop: number, parts = 4) {
  const out = v(Math.cos(yaw), 0, Math.sin(yaw)), side = v(-out.z, 0, out.x);
  const at = (t: number) => base.clone().addScaledVector(out, length * t * Math.cos(rise)).add(v(0, length * (Math.sin(rise) * t - droop * t * t), 0)), w = (t: number) => width * Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.06 + t * 0.94)), 0.75);
  for (let i = 0; i < parts; i++) for (const s of [-1, 1]) {
    const t0 = i / parts, t1 = (i + 1) / parts, a = at(t0), c = at(t1), e = (p: THREE.Vector3, t: number) => p.clone().addScaledVector(side, s * w(t)).add(v(0, w(t) * 0.35, 0));
    if (i === parts - 1) b.tri(a, c, e(a, t0)); else b.quad(a, c, e(c, t1), e(a, t0));
  }
}

export interface Plant { leaf: THREE.BufferGeometry; trunk: THREE.BufferGeometry | null }

export function palm(seed: number): Plant {
  const r = random(seed), leaf = new Builder(), trunk = new Builder(), lean = (r() - 0.5) * 1.1, turn = r() * 6.28, h = 4.6 + r() * 0.8;
  const pts = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return v(Math.cos(turn) * lean * t * t, h * t, Math.sin(turn) * lean * t * t); });
  stem(trunk, pts, 0.17, 0.09); const top = pts[7]!;
  for (let i = 0; i < 15; i++) frond(leaf, top, i * 2.4 + r() * 0.3, 0.15 + (i / 15) * 0.95 + r() * 0.12, 2.1 + r() * 0.6, 13);
  return { leaf: leaf.build(), trunk: trunk.build() };
}

export function canopy(seed: number): Plant {
  const r = random(seed), leaf = new Builder(), trunk = new Builder(), h = 3.1 + r() * 0.9;
  const main = Array.from({ length: 6 }, (_, i) => v(Math.sin(i * 1.3 + seed) * 0.12 * i * 0.6, (h * i) / 5, Math.cos(i * 1.7 + seed) * 0.1 * i * 0.6)); stem(trunk, main, 0.13, 0.07, 6);
  const top = main[5]!;
  for (let k = 0; k < 6; k++) {
    const a = k * 1.047 + r() * 0.8, reach = 0.8 + r() * 1.0, c = top.clone().add(v(Math.cos(a) * reach, 0.35 + r() * 1.25, Math.sin(a) * reach)); stem(trunk, [top.clone().add(v(0, -0.4 * r(), 0)), top.clone().lerp(c, 0.55).add(v(0, 0.12, 0)), c], 0.05, 0.018, 4);
    for (let i = 0; i < 17; i++) { const u = r() * 6.28, w = r() * 2 - 1, q = Math.sqrt(1 - w * w), d = v(q * Math.cos(u), w * 0.62, q * Math.sin(u)), p = c.clone().addScaledVector(d, 0.3 + r() * 0.5); blade(leaf, p, u + (r() - 0.5), 0.15 + r() * 0.35, 0.5 + r() * 0.34, 0.13 + r() * 0.07, 0.45 + r() * 0.4, 2); }
  }
  return { leaf: leaf.build(), trunk: trunk.build() };
}

export function understory(seed: number): Plant {
  const r = random(seed), leaf = new Builder();
  for (let i = 0; i < 13; i++) { const a = i * 2.4 + r() * 0.5, k = i / 13; blade(leaf, v(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05), a, 0.45 + k * 0.85, 0.75 + r() * 0.5, 0.11 + r() * 0.07, 0.55 + r() * 0.35 - k * 0.2, 5); }
  return { leaf: leaf.build(), trunk: null };
}
