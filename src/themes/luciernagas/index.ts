import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { strings } from '../../core/i18n';
import { pyramidGeometry, STAGE_ORIGIN } from '../../core/pyramid';
import { tableOf } from '../../core/catalog';
import type { TableId, ThemeFactory } from '../../core/types';
import { isLeaf, isTrunk, loadVenue, type VenuePart } from '../../core/venue';
import { damp, Markers, World } from '../../core/World';
import { sceneLabel, tableButtons } from '../shared';
import './luciernagas.css';

const LOOK = new THREE.Vector3(8, 0.6, -36), HOME = new THREE.Vector3(29, 19, -63), REACH = 38, BPM = 122;

/** Puntos repartidos por área sobre una geometría sin índice. */
function sampler(geometry: THREE.BufferGeometry, random: () => number) {
  const p = (geometry.index ? geometry.toNonIndexed() : geometry).attributes.position as THREE.BufferAttribute, n = p.count / 3, sums = new Float32Array(n);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let total = 0;
  for (let i = 0; i < n; i++) { a.fromBufferAttribute(p, i * 3); b.fromBufferAttribute(p, i * 3 + 1).sub(a); c.fromBufferAttribute(p, i * 3 + 2).sub(a); total += b.cross(c).length() / 2; sums[i] = total; }
  return { area: total, sample(out: THREE.Vector3) {
    const r = random() * total; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sums[m]! < r) lo = m + 1; else hi = m; }
    let u = random(), v = random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    a.fromBufferAttribute(p, lo * 3); b.fromBufferAttribute(p, lo * 3 + 1).sub(a); c.fromBufferAttribute(p, lo * 3 + 2).sub(a);
    return out.copy(a).addScaledVector(b, u).addScaledVector(c, v);
  } };
}
function seeded(seed: number) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** La selva hecha de luz: se arma al abrir, late al tempo del set y las luciérnagas vuelan a la mesa que eliges. */
const create: ThemeFactory = async (ctx) => {
  const t = strings(ctx.locale), small = matchMedia('(max-width: 820px)').matches, random = seeded(2027);
  const venue = await loadVenue(ctx.asset('models/venue.glb'), ctx.asset('models/servicios.glb'), ctx.catalog, (r) => ctx.onProgress(r * 0.7));
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 300);
  const world = new World({ root: ctx.root, camera, reducedMotion: ctx.reducedMotion, insets: ctx.insets, maxPixelRatio: small ? 1.5 : 1.75 });
  const { scene, renderer } = world; scene.background = new THREE.Color(0x040a06);

  // ---------- reparto de puntos ----------
  const TOTAL = small ? 90000 : 270000;
  const pos: number[] = [], col: number[] = [], meta: number[] = [];   // meta: mesa (−1 = recinto), tamaño, azar
  const v = new THREE.Vector3(), tint = new THREE.Color();
  const push = (hex: number, table: number, size: number, jitter = 0) => { tint.setHex(hex).multiplyScalar(0.75 + random() * 0.4); pos.push(v.x + (random() - 0.5) * jitter, v.y + (random() - 0.5) * jitter, v.z + (random() - 0.5) * jitter); col.push(tint.r, tint.g, tint.b); meta.push(table, size, random()); };
  const spread = (parts: VenuePart[], budget: number, color: (role: string) => number, size: number, inside: (p: THREE.Vector3) => boolean) => {
    const list = parts.map((part) => ({ part, s: sampler(part.geometry, random) })), area = list.reduce((k, x) => k + x.s.area * (x.part.instances?.length ?? 1), 0);
    for (const { part, s } of list) {
      const copies = part.instances?.length ?? 1; let n = Math.round((budget * s.area * copies) / area), guard = n * 30;
      while (n > 0 && guard-- > 0) { s.sample(v); if (part.instances) v.applyMatrix4(part.instances[Math.floor(random() * copies)]!); if (!inside(v)) continue; push(color(part.role), part.table ? ctx.catalog.tables.findIndex((k) => k.id === part.table) : -1, size); n--; }
    }
  };
  const near = (p: THREE.Vector3) => Math.hypot(p.x - 8, p.z + 30) < REACH, onTables = (x: number, z: number) => x > -3 && x < 18 && z < -34.5 && z > -49.5;
  const has = (roles: string[]) => venue.parts.filter((p) => !p.table && roles.includes(p.role));
  const trees = venue.parts.filter((p) => p.instances).map((p) => ({ ...p, instances: p.instances!.filter((m) => { const x = m.elements[12]!, z = m.elements[14]!; return Math.hypot(x - 8, z + 34) < (p.role === 'palma1' ? 19 : 27) && (p.role === 'palma1' ? !(x > 2 && x < 11 && z > -30) : !onTables(x, z) && !(x > 13 && z < -44) && !(x > 2 && x < 12 && z > -27)); }) })).filter((p) => p.instances.length);
  spread(trees.filter((p) => p.role === 'palma1'), TOTAL * 0.09, () => 0xa6c452, 0.85, near);
  spread(trees.filter((p) => isLeaf(p.role) && p.role !== 'palma1'), TOTAL * 0.36, (r) => (r === 'palma1' ? 0x8fb04a : r === 'palma0' ? 0x5c9a4c : 0x3f7d48), 0.9, near);
  spread(trees.filter((p) => isTrunk(p.role)), TOTAL * 0.045, () => 0x8a7550, 0.8, near);
  spread(has(['tierra', 'tierra_baja', 'selva_piso', 'lote']), TOTAL * 0.06, () => 0x2f4a34, 0.75, near);
  spread(has(['pista', 'camino', 'backstage']), TOTAL * 0.05, () => 0x6f7558, 0.75, near);
  spread(has(['agua']), TOTAL * 0.05, () => 0x3fae95, 1, near);
  spread(venue.parts.filter((p) => !p.table && !p.instances && ['piedra', 'madera', 'lona', 'blanco', 'azul_bano', 'valla', 'rojo', 'vip', 'gris', 'naranja'].includes(p.role) || (!p.table && !p.instances && /^(carpa|bano)_/.test(p.role))), TOTAL * 0.08, (r) => (r === 'lona' || r === 'carpa_lona' ? 0xf0cf96 : r === 'carpa_foco' ? 0xffe0a0 : r.startsWith('bano_') ? 0x6f9a72 : 0x8d9480), 0.8, near);
  const tierHex = new Map([['oro', 0xfff3dc], ['plata', 0xff5a2e], ['bronce', 0x22c4d6]]);
  ctx.catalog.tables.forEach((table) => spread(venue.parts.filter((p) => p.table === table.id && p.role !== 'sala_tapete'), (TOTAL * 0.23) / ctx.catalog.tables.length, (r) => (r.startsWith('cojin') ? tierHex.get(table.tier) ?? 0xffffff : r === 'sala_madera' ? 0xc48a52 : r === 'sala_vela' ? 0xffc46a : 0xf2e8d8), 1.05, () => true));
  const stageHex = { deck: 0x6b705c, truss: 0xffdfa8, metal: 0x868a78, speaker: 0x5c6353, wood: 0xc48a52, tube: 0xffa04a }, shape = pyramidGeometry();
  const share = { deck: 0.2, truss: 0.36, metal: 0.08, speaker: 0.12, wood: 0.06, tube: 0.18 };
  for (const role of Object.keys(shape) as Array<keyof typeof shape>) { const s = sampler(shape[role], random), n = TOTAL * 0.12 * share[role]; for (let i = 0; i < n; i++) { s.sample(v); push(stageHex[role], -1, role === 'tube' ? 1.5 : 1); } shape[role].dispose(); }
  venue.parts.forEach((p) => p.geometry.dispose());
  ctx.onProgress(0.95);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3)); geometry.setAttribute('aMeta', new THREE.Float32BufferAttribute(meta, 3));
  const focus = ctx.catalog.tables.map(() => 0);   // 1 = mesa elegida
  const uniforms = {
    uTime: { value: 0 }, uIn: { value: ctx.reducedMotion ? 1 : 0 }, uSize: { value: 1 }, uPick: { value: 0 }, uMotion: { value: ctx.reducedMotion ? 0 : 1 }, uFocus: { value: focus },
    uStage: { value: STAGE_ORIGIN.clone().add(new THREE.Vector3(0, 0, -1.8)) }, uRay0: { value: new THREE.Vector3(0, -99, 0) }, uRay: { value: new THREE.Vector3(0, 1, 0) }, uPush: { value: 0 },
  };
  const N = ctx.catalog.tables.length;
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    vertexShader: `attribute vec3 aColor, aMeta; uniform float uTime, uIn, uSize, uPick, uMotion, uPush; uniform float uFocus[${N}]; uniform vec3 uStage, uRay0, uRay; varying vec3 vColor; varying float vAlpha;
      vec3 hash(float n){ return fract(sin(vec3(n, n + 1.7, n + 4.1) * vec3(43758.5, 22578.1, 19642.3))) - .5; }
      void main(){
        float rnd = aMeta.z, table = aMeta.x; vec3 p = position, h = hash(rnd * 917. + p.x * 3.1 + p.z);
        float focus = 0.; for (int i = 0; i < ${N}; i++) if (abs(table - float(i)) < .5) focus = uFocus[i];
        // Armado: cada punto sale disperso y llega a su sitio, primero la cabina y al final lo más lejano.
        float d = distance(p.xz, uStage.xz), k = clamp(uIn * 2.1 - d * .022 - rnd * .35, 0., 1.); k = 1. - pow(1. - k, 3.);
        p = mix(p + h * vec3(30., 26., 30.) + vec3(0., 9., 0.), p, k);
        // Onda de la música: un anillo por compás que nace en el escenario.
        float beat = uTime * ${(BPM / 60 / 4).toFixed(5)}, ring = fract(beat - d * .028), pulse = pow(1. - ring, 9.) * smoothstep(${REACH.toFixed(1)}, 6., d) * uMotion * k;
        p.y += pulse * .55 * (1. - focus);
        // La mesa elegida se condensa; el resto se afloja.
        p += h * (table >= 0. ? .03 : .1) * (1. - focus) * (1. + uPick * .5) + sin(uTime * .7 + rnd * 40.) * h * .1 * uMotion * (1. - focus);
        // El puntero abre un hueco.
        vec3 w = p - uRay0, away = w - uRay * dot(w, uRay); float r = length(away); p += normalize(away + 1e-4) * smoothstep(2.1, 0., r) * 1.1 * uPush * (1. - focus);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aMeta.y * uSize * (1. + focus * .5 + pulse * .8) / -mv.z, 1.2, 7.);
        float dim = mix(1., table >= 0. ? .5 : .32, uPick * (1. - focus));
        vColor = aColor * (1. + pulse * 1.5 + focus * .5) * dim; vAlpha = mix(.0, 1., k) * mix(.92, 1., focus);
      }`,
    fragmentShader: 'varying vec3 vColor; varying float vAlpha; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vColor, vAlpha * smoothstep(.5, .36, d)); \n#include <colorspace_fragment>\n }',
  });
  const cloud = new THREE.Points(geometry, material); cloud.frustumCulled = false; scene.add(cloud);

  // ---------- luciérnagas: vagan entre las hojas y acuden a la mesa que tocas ----------
  const FLIES = small ? 130 : 260, home0 = new Float32Array(FLIES * 3), seeds = new Float32Array(FLIES * 2);
  for (let i = 0; i < FLIES; i++) { home0.set([-12 + random() * 40, 0.6 + random() * 5.5, -54 + random() * 42], i * 3); seeds.set([random(), random()], i * 2); }
  const flyGeometry = new THREE.BufferGeometry(); flyGeometry.setAttribute('position', new THREE.BufferAttribute(home0, 3)); flyGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 2));
  const swarm = { uTime: uniforms.uTime, uMotion: uniforms.uMotion, uSize: uniforms.uSize, uGoal: { value: new THREE.Vector3(8, 1, -40) }, uCall: { value: 0 } };
  const flies = new THREE.Points(flyGeometry, new THREE.ShaderMaterial({
    uniforms: swarm, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aSeed; uniform float uTime, uMotion, uSize, uCall; uniform vec3 uGoal; varying float vLight;
      void main(){ float s = aSeed.x * 6.283, t = uTime * uMotion * (.5 + aSeed.y * .6);
        vec3 p = position + vec3(sin(t * .7 + s * 3.), sin(t * .9 + s * 5.) * .6, cos(t * .6 + s * 7.)) * 1.3;
        float a = s * 9. + t * .9, r = 1.3 + aSeed.y * 1.5; vec3 ring = uGoal + vec3(cos(a) * r, .15 + aSeed.x * 2.4 + sin(t + s) * .25, sin(a) * r);
        p = mix(p, ring, smoothstep(aSeed.y * .45, aSeed.y * .45 + .55, uCall) * step(aSeed.x, .62));
        vLight = .3 + .7 * pow(.5 + .5 * sin(t * 2.2 + s * 11.), 2.); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uSize * 5.2 / -mv.z, 5., 34.); }`,
    fragmentShader: 'varying float vLight; void main(){ float d = length(gl_PointCoord - .5) * 2.; float core = smoothstep(.28, .0, d), halo = pow(max(0., 1. - d), 2.6); gl_FragColor = vec4((vec3(1., .97, .72) * core + vec3(.86, .92, .28) * halo * .7) * vLight, 1.); }',
  })); flies.frustumCulled = false; flies.renderOrder = 4; scene.add(flies);
  let hovered: TableId | null = null;

  // ---------- cámara y puntero ----------
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.05, enablePan: false, minPolarAngle: 0.3, maxPolarAngle: 1.42, autoRotate: !ctx.reducedMotion, autoRotateSpeed: 0.35, rotateSpeed: 0.6 });
  controls.target = world.target; controls.addEventListener('start', () => { controls.autoRotate = false; world.cancelFlight(); }); world.own(() => controls.dispose());
  const fit = (width: number) => { const h = Math.tan((camera.fov * Math.PI) / 360) * 2 * ((world.height - world.insets.bottom) / world.height); return Math.max(width / (h * world.freeAspect), (width * 0.62) / h); };
  world.onResize = () => { uniforms.uSize.value = world.height * renderer.getPixelRatio() * 0.115 * (small ? 1.25 : 1); controls.minDistance = fit(6); controls.maxDistance = fit(60); };
  const mouse = new THREE.Vector2(), ray = new THREE.Raycaster(); let push2 = 0;
  const hover = (e: PointerEvent) => { const r = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); push2 = 1; };
  const out = () => { push2 = 0; };
  renderer.domElement.addEventListener('pointermove', hover); renderer.domElement.addEventListener('pointerleave', out); renderer.domElement.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') out(); });

  const marks = tableButtons(ctx), markers = new Markers(ctx.root);
  for (const table of ctx.catalog.tables) markers.add(marks.buttons.get(table.id)!, new THREE.Vector3(table.position[0], 1.7, table.position[2]), table.id);
  markers.add(sceneLabel(t.stage), STAGE_ORIGIN.clone().add(new THREE.Vector3(0, 5.6, -1.8)));
  let selected: TableId | null = null;
  for (const [id, b] of marks.buttons) { b.addEventListener('pointerenter', () => { hovered = id; }); b.addEventListener('pointerleave', () => { if (hovered === id) hovered = null; }); b.addEventListener('focus', () => { hovered = id; }); b.addEventListener('blur', () => { if (hovered === id) hovered = null; }); }
  world.frame((dt, time) => {
    const called = selected ?? hovered; if (called) { const p = tableOf(ctx.catalog, called).position; swarm.uGoal.value.set(p[0], 0.3, p[2]); }
    swarm.uCall.value = ctx.reducedMotion ? (called ? 1 : 0) : damp(swarm.uCall.value, called ? 1 : 0, 1.8, dt);
    if (!world.flying) controls.update(dt);
    uniforms.uTime.value = time; uniforms.uIn.value = Math.min(1.6, uniforms.uIn.value + dt / 2.6);
    ctx.catalog.tables.forEach((table, i) => { focus[i] = damp(focus[i]!, table.id === selected ? 1 : 0, 4.5, dt); });
    uniforms.uPick.value = damp(uniforms.uPick.value, selected ? 1 : 0, 3.5, dt); uniforms.uPush.value = damp(uniforms.uPush.value, ctx.reducedMotion ? 0 : push2, 5, dt);
    camera.updateMatrixWorld(); ray.setFromCamera(mouse, camera); uniforms.uRay0.value.copy(ray.ray.origin); uniforms.uRay.value.copy(ray.ray.direction);
    markers.update(camera, world.width, world.height); markers.show(uniforms.uIn.value > 0.8);
  });
  world.layout();
  const home = () => { const d = HOME.clone().sub(LOOK); if (small) d.y *= 2.3; d.normalize(); return LOOK.clone().addScaledVector(d, fit(small ? 21 : 36)); };
  const goHome = (s: number) => world.flyTo(home(), LOOK, s, 0);
  goHome(0); if (!ctx.reducedMotion) { camera.position.multiplyScalar(1.12); goHome(3); }
  world.start(); ctx.onProgress(1);

  return {
    select(id) {
      marks.select(id); selected = id; if (!id) { goHome(1.8); return; }
      controls.autoRotate = false; const p = new THREE.Vector3(...tableOf(ctx.catalog, id).position); p.y = 0.7;
      const d = p.clone().sub(STAGE_ORIGIN); d.y = 0; d.normalize(); d.x += 0.35; d.y = 0.62; d.normalize();
      world.flyTo(p.clone().addScaledVector(d, fit(small ? 8 : 10.5)), p, 1.8, 0.05);
    },
    highlight: marks.highlight, setStates: marks.setStates, layout: () => world.layout(), destroy() { world.destroy(); },
  };
};
export default create;
