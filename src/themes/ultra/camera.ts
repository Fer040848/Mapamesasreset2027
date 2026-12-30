import type { TableId } from '../../core/types';

/** Cámara de los renders. Tiene que coincidir con ORBITA y ASIENTO de tools/blender/render_realista.py. Blender: x este, y norte, z arriba. */
export const ORBIT = { target: [8, 38.6, 0.4], radius: 29, height: 19, az0: 26, az1: 84, frames: 41, fov: 36, width: 1600, height_px: 1200 } as const;
export const SEAT = { eye: 1.35, back: 1.15, lookAt: [7, 29.8], lon: 100, latMin: -38, latMax: 52 } as const;

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const rad = Math.PI / 180;

export const orbitPath = (i: number) => `themes/ultra/orbita-${String(i).padStart(2, '0')}.webp`;
export const seatPath = (id: TableId) => `themes/ultra/asiento-${id}.webp`;

/** Punto del mundo (three.js: x, alto, −norte) → posición 0..1 dentro del cuadro `frame` (admite decimales). */
export function projectOrbit(point: readonly [number, number, number], frame: number): [number, number] {
  const az = (ORBIT.az0 + ((ORBIT.az1 - ORBIT.az0) * frame) / (ORBIT.frames - 1)) * rad;
  const c = ORBIT.target;
  const eye: V3 = [c[0] + Math.sin(az) * ORBIT.radius, c[1] + Math.cos(az) * ORBIT.radius, ORBIT.height];
  const f = unit(sub([...c], eye)), r = unit(cross(f, [0, 0, 1])), u = cross(r, f);
  const d = sub([point[0], -point[2], point[1]], eye), depth = dot(d, f), k = 1 / Math.tan((ORBIT.fov / 2) * rad);
  return [0.5 + (dot(d, r) / depth) * k * 0.5 * (ORBIT.height_px / ORBIT.width), 0.5 - (dot(d, u) / depth) * k * 0.5];
}

/** Rectángulo (0..1) que ocupan las mesas con sus sofás y su etiqueta en un cuadro. */
export function tablesBox(points: ReadonlyArray<readonly [number, number, number]>, frame: number) {
  const box = { x0: 1, x1: 0, y0: 1, y1: 0 };
  for (const [x, , z] of points) for (const [dx, y, dz] of [[-1.3, 0, -1.4], [1.3, 0, -1.4], [-1.3, 0, 1.4], [1.3, 0, 1.4], [0, 2.4, 0]] as const) {
    const [u, v] = projectOrbit([x + dx, y, z + dz], frame);
    box.x0 = Math.min(box.x0, u); box.x1 = Math.max(box.x1, u); box.y0 = Math.min(box.y0, v); box.y1 = Math.max(box.y1, v);
  }
  return box;
}

/** Dirección en la panorámica de una mesa: grados a la derecha del centro y sobre el horizonte. */
export function seatDirection(from: readonly [number, number, number], to: readonly [number, number, number]) {
  const ex = from[0], ey = -from[2] + SEAT.back;
  const az = (x: number, y: number) => Math.atan2(x - ex, y - ey);
  let lon = (az(to[0], -to[2]) - az(SEAT.lookAt[0], SEAT.lookAt[1])) / rad;
  lon = ((lon + 540) % 360) - 180;
  return { lon, lat: Math.atan2(to[1] - SEAT.eye, Math.hypot(to[0] - ex, -to[2] - ey)) / rad };
}
