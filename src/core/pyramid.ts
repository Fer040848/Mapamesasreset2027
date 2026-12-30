import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import stage from '../data/stage.json';

export type PyramidRole = 'deck' | 'truss' | 'metal' | 'speaker' | 'wood' | 'tube';
export const STAGE_ORIGIN = new THREE.Vector3(...(stage.origin as [number, number, number]));

const UP = new THREE.Vector3(0, 1, 0);
/** Plano del escenario (x, fondo, alto) → three.js (x, alto, −fondo). */
const P = (p: number[]) => new THREE.Vector3(p[0], p[2] ?? 0, -p[1]!);

function clean(g: THREE.BufferGeometry) { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; }
function rod(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 5) {
  const d = b.clone().sub(a);
  return clean(new THREE.CylinderGeometry(r, r, d.length(), seg)).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())).translate(...a.clone().addScaledVector(d, 0.5).toArray());
}
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => clean(new THREE.BoxGeometry(w, h, d)).translate(x, y, z);

/** Escenario definitivo (15-dic-2026): tarima, pirámide de truss de 4 patas, cabina, bocinas y tubos LED. Una geometría por material. */
export function pyramidGeometry(): Record<PyramidRole, THREE.BufferGeometry> {
  const { width: W, depth: D, height: H } = stage;
  const parts: Record<PyramidRole, THREE.BufferGeometry[]> = { deck: [], truss: [], metal: [], speaker: [], wood: [], tube: [] };
  parts.deck.push(box(W, H, D, 0, H / 2, -D / 2));
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) parts.metal.push(box(0.9, 0.5 - k * 0.18, 0.27, s * 0.75, 0.25 - k * 0.09, -(D + 0.14 + k * 0.27)));
  for (const p of stage.plates) parts.metal.push(box(stage.base, 0.12, stage.base, p[0]!, 0.06, -p[1]!));

  for (const [a, b] of stage.truss as [number[], number[]][]) {
    const A = P(a), B = P(b), dir = B.clone().sub(A), L = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
    const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(q).add(A);
    const h = 0.145, corners = [[-h, -h], [h, -h], [h, h], [-h, h]] as const, n = Math.round(L / 0.5);
    for (const [x, z] of corners) parts.truss.push(rod(at(x, 0, z), at(x, L, z), 0.026, 6));
    for (let i = 0; i < n; i++) corners.forEach(([x, z], j) => { const [x2, z2] = corners[(j + 1) % 4]!; parts.truss.push(rod(at(x, (i * L) / n, z), at(x2, ((i + 1) * L) / n, z2), 0.012, 4)); });
  }
  const tip = P(stage.tip); parts.truss.push(box(0.6, 0.5, 0.6, tip.x, tip.y, tip.z));
  for (const [a, b] of stage.tubes as [number[], number[]][]) parts.tube.push(rod(P([a[0]! * 1.05, a[1]! - 0.12, a[2]! + 0.12]), P([b[0]! * 1.05, b[1]! - 0.12, b[2]! + 0.12]), 0.045, 8));
  for (const [x, y] of stage.treeTubes) parts.tube.push(rod(P([x! - 0.14, y! - 0.12, 2.5]), P([x! - 0.14, y! - 0.12, 2.5 + stage.tube]), 0.045, 8));
  for (const p of stage.heads) { const v = P(p); parts.metal.push(box(0.34, 0.4, 0.3, v.x, v.y + 0.2, v.z)); }

  const [px, py] = stage.pa as [number, number];
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) parts.speaker.push(box(0.5, 0.72, 0.72, s * px + (j - 0.5) * 0.52, 0.37 + k * 0.735, -py));
    for (let k = 0; k < 2; k++) parts.speaker.push(box(0.75, 0.78, 0.62, s * px, 1.86 + k * 0.8, -py));
  }
  const [bx, by, bw, bd, bh] = stage.booth as [number, number, number, number, number];
  parts.wood.push(box(bw, 0.06, bd, bx, H + bh - 0.03, -by), box(bw, bh, 0.12, bx, H + bh / 2, -(by - 0.4)));
  parts.metal.push(box(1.9, 0.1, 0.46, bx, H + bh + 0.05, -by));
  for (const m of stage.monitors) parts.speaker.push(box(0.6, 0.9, 0.5, m[0]!, H + 0.45, -m[1]!));

  return Object.fromEntries(Object.entries(parts).map(([k, list]) => [k, mergeGeometries(list).translate(...STAGE_ORIGIN.toArray())])) as Record<PyramidRole, THREE.BufferGeometry>;
}

export function buildPyramid(material: (role: PyramidRole) => THREE.Material, shadows = false) {
  const group = new THREE.Group();
  for (const [role, geometry] of Object.entries(pyramidGeometry())) {
    const mesh = new THREE.Mesh(geometry, material(role as PyramidRole));
    mesh.castShadow = mesh.receiveShadow = shadows;
    group.add(mesh);
  }
  return group;
}

export const headPositions = () => stage.heads.map((p) => P(p).add(STAGE_ORIGIN).add(new THREE.Vector3(0, 0.4, 0)));

/** Haces de las 8 cabezas móviles. Barren el cielo o, con aim(), apuntan todas a una mesa. */
export class Beams {
  readonly group = new THREE.Group();
  intensity = 1;
  private readonly heads: Array<{ mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; origin: THREE.Vector3; dir: THREE.Vector3; phase: number }>;
  private goal: THREE.Vector3 | null = null;
  private readonly want = new THREE.Vector3();
  private static readonly LENGTH = 26;

  constructor(color: THREE.ColorRepresentation, private readonly still = false) {
    const L = Beams.LENGTH;
    const geometry = new THREE.ConeGeometry(0.95, L, 32, 1, true).rotateX(Math.PI).translate(0, L / 2, 0);
    this.heads = headPositions().map((origin, i) => {
      const material = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: 0 }, uReach: { value: 1 } },
        vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
          void main(){ vY = position.y / ${L.toFixed(1)}; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform vec3 uColor; uniform float uPower, uReach; varying float vY; varying vec3 vN; varying vec3 vV;
          void main(){ float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float fade = pow(1. - clamp(vY, 0., 1.), 1.5) * (1. - smoothstep(uReach - .04, uReach, vY)); gl_FragColor = vec4(uColor * uPower * edge * fade, 1.); }`,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(origin); mesh.renderOrder = 5;
      this.group.add(mesh);
      return { mesh, origin, dir: new THREE.Vector3(0, 1, 0), phase: i * 0.8 };
    });
  }

  aim(point: THREE.Vector3 | null) { this.goal = point; }

  update(dt: number, time: number) {
    const t = this.still ? 0 : time;
    for (const h of this.heads) {
      if (this.goal) this.want.copy(this.goal).sub(h.origin).normalize();
      else this.want.set(Math.sin(t * 0.5 + h.phase) * 0.75, 1, Math.cos(t * 0.37 + h.phase * 1.7) * 0.6).normalize();
      h.dir.lerp(this.want, this.still ? 1 : 1 - Math.exp(-3.2 * dt)).normalize();
      h.mesh.quaternion.setFromUnitVectors(UP, h.dir);
      const u = h.mesh.material.uniforms;
      u.uReach!.value = damp1(u.uReach!.value as number, this.goal ? Math.min(1, this.goal.distanceTo(h.origin) / Beams.LENGTH) : 1.05, dt);
      u.uPower!.value = this.intensity * (this.goal ? 0.2 : 0.55);
    }
  }
}
const damp1 = (a: number, b: number, dt: number) => a + (b - a) * (1 - Math.exp(-4 * dt));
