import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { statusOf, tableOf } from '../../core/catalog';
import { strings } from '../../core/i18n';
import { buildPyramid, STAGE_ORIGIN } from '../../core/pyramid';
import type { TableId, TableStates, ThemeFactory } from '../../core/types';
import { buildVenue, isLeaf, isTrunk, loadVenue } from '../../core/venue';
import { damp, Markers, World } from '../../core/World';
import { sceneLabel, tableButtons } from '../shared';
import { backdropFragment, backdropVertex, glassFragment, glassVertex, poolFragment } from './shaders';
import './iluminal.css';

const LOOK = new THREE.Vector3(8, 1.6, -39.6), HOME = new THREE.Vector3(23, 19, -72), R = 2.12;
/** Nivel del agua según el estado: llena a la mitad = disponible, casi vacía = apartada, seca = vendida. */
const LEVEL = { available: 0.5, held: 0.2, sold: 0 } as const;

/** A la medida de los flyers de ILUMINAL: seda verde y cada sala flotando dentro de una esfera de agua. Al elegir, el cenote sube y te sumerges. */
const create: ThemeFactory = async (ctx) => {
  const t = strings(ctx.locale), small = matchMedia('(max-width: 820px)').matches;
  const venue = await loadVenue(ctx.asset('models/venue.glb'), ctx.asset('models/servicios.glb'), ctx.catalog, (r) => ctx.onProgress(r * 0.9));
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 220);
  const world = new World({ root: ctx.root, camera, reducedMotion: ctx.reducedMotion, insets: ctx.insets, shadows: true, maxPixelRatio: small ? 1.6 : 1.75 });
  const { scene, renderer } = world;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

  const uTime = { value: 0 }, uDive = { value: 0 }, uTurn = { value: 0 }, uAspect = { value: 1 };
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: backdropVertex, fragmentShader: backdropFragment, uniforms: { uTime, uDive, uTurn, uAspect }, depthTest: false, depthWrite: false }));
  backdrop.frustumCulled = false; backdrop.renderOrder = -10; scene.add(backdrop);

  // ---------- el recinto, como piezas de porcelana verde sobre la seda ----------
  const matte = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const pale = matte(0xe6eed8), cloth = matte(0xf3f5e6, { side: THREE.DoubleSide }), moss = matte(0x9dba86), leaf = matte(0x7fa56c, { side: THREE.DoubleSide }), trunk = matte(0xb9c8a4), ink = matte(0x1c3425), water = matte(0x4f8f6a, { roughness: 0.15 });
  const seat = matte(0xfbfbf0), wood = matte(0x9a7446), candle = new THREE.MeshBasicMaterial({ color: 0xfff0c4 });
  const cushion: Record<string, THREE.Material> = { cojin_oro: matte(0x17231b), cojin_plata: matte(0xe0522c), cojin_bronce: matte(0x15a0ac) };
  const flat = ['tierra', 'tierra_baja', 'selva_piso', 'lote', 'pista', 'camino', 'backstage', 'asfalto', 'raya', 'valla', 'contenedor', 'gris', 'rojo', 'vip', 'sofa_vip', 'naranja', 'lona', 'blanco', 'azul_bano', 'carpa_tapete'];
  const inside = (x: number, z: number) => x > -3.5 && x < 18.6 && z < -34.4 && z > -52.5;
  const built = buildVenue(venue, ctx.catalog, {
    shadows: true,
    material: (role, part) => {
      if (part.table) return cushion[role] ?? (role === 'sala_madera' ? wood : role === 'sala_vela' ? candle : role === 'sala_tapete' ? moss : seat);
      if (flat.includes(role)) return null;
      if (role === 'agua') return water;
      if (role === 'carpa_lona') return cloth;
      if (role === 'carpa_foco' || role === 'bano_signo' || role === 'bano_libre') return candle;
      if (role.startsWith('bano_')) return role === 'bano_techo' ? pale : role === 'bano_puerta' ? moss : ink;
      return isLeaf(role) ? leaf : isTrunk(role) ? trunk : role === 'madera' || role.startsWith('carpa_') ? trunk : pale;
    },
    // Pocos árboles: los que enmarcan la cabina y el fondo. Nada entre la cámara y las esferas.
    keep: (x, z, role) => {
      if (isLeaf(role) || isTrunk(role)) return !inside(x, z) && Math.hypot(x - 8, z + 34) < 34 && z > -34.5 && z < 0 && !(x > 4.5 && x < 9.5 && z > -26) && !(x > 13.5 && x < 26 && z < -28);
      return Math.hypot(x - 8, z + 38) < 24;
    },
  });
  scene.add(built.group);
  const rose = matte(0xe9f0dc), tube = new THREE.MeshBasicMaterial({ color: 0xfff7da });
  scene.add(buildPyramid((role) => role === 'tube' ? tube : role === 'speaker' || role === 'deck' ? ink : role === 'wood' ? wood : rose, true));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x20462b, opacity: 0.34 })); floor.position.y = -0.02; floor.receiveShadow = true; scene.add(floor);
  const sky = new THREE.HemisphereLight(0xffffff, 0xb6cf9e, 2.1), sun = new THREE.DirectionalLight(0xfffbe8, 1.9), warm = new THREE.PointLight(0xffb566, 0, 9, 1.4);
  sun.position.set(-14, 30, -62); sun.target.position.copy(LOOK); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.radius = 7; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); scene.add(sky, sun, sun.target, warm);
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

  // ---------- esferas ----------
  interface Orb { group: THREE.Group; uniforms: Record<string, THREE.IUniform>; lounge: THREE.Group; level: number; grow: number; seed: number; base: THREE.Vector3 }
  const ball = new THREE.SphereGeometry(1, 48, 32), disc = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), orbs = new Map<TableId, Orb>();
  const marks = tableButtons(ctx), markers = new Markers(ctx.root);
  ctx.catalog.tables.forEach((table, i) => {
    const lounge = built.tables.get(table.id)!; const group = new THREE.Group(), base = new THREE.Vector3(...table.position); group.position.copy(base); built.group.add(group);
    lounge.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
    const uniforms = { uCenter: { value: new THREE.Vector3() }, uRadius: { value: R }, uLevel: { value: LEVEL.available as number }, uTime, uDive, uGlow: { value: 0 }, uSeed: { value: i * 1.7 } };
    const glass = new THREE.Mesh(ball, new THREE.ShaderMaterial({ vertexShader: glassVertex, fragmentShader: glassFragment, uniforms, transparent: true, depthWrite: false })); glass.scale.setScalar(R); glass.position.y = R; glass.renderOrder = 3;
    const pool = new THREE.Mesh(disc, new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: poolFragment, uniforms: { uDive, uLevel: uniforms.uLevel }, transparent: true, depthWrite: false })); pool.scale.setScalar(R * 2.5); pool.position.set(0.5, 0.01, 0.3); pool.renderOrder = 1;
    group.add(glass, pool);
    orbs.set(table.id, { group, uniforms, lounge, level: 0, grow: 1, seed: i * 1.7, base });
    markers.add(marks.buttons.get(table.id)!, new THREE.Vector3(base.x, R * 2 + 0.35, base.z), table.id);
  });
  markers.add(sceneLabel(t.stage), STAGE_ORIGIN.clone().add(new THREE.Vector3(0, 6, -1.8)));

  // ---------- cámara ----------
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.05, enablePan: false, enableZoom: true, minPolarAngle: 0.45, maxPolarAngle: 1.36, minAzimuthAngle: 1.7, maxAzimuthAngle: 3.9, rotateSpeed: 0.5 });
  controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity;
  controls.target = world.target; world.own(() => controls.dispose());
  let touched = ctx.reducedMotion;
  controls.addEventListener('start', () => { touched = true; world.cancelFlight(); });
  const fit = (width: number) => { const v = Math.tan((camera.fov * Math.PI) / 360) * 2 * ((world.height - world.insets.bottom) / world.height); return Math.max(width / (v * world.freeAspect), (width * 0.6) / v); };
  const home = () => { const d = HOME.clone().sub(LOOK); if (small) d.y *= 1.75; d.normalize(); return LOOK.clone().addScaledVector(d, fit(small ? 21 : 31)); };
  world.onResize = () => { uAspect.value = world.width / world.height; controls.minDistance = fit(5); controls.maxDistance = fit(44); };

  let selected: TableId | null = null, hovered: TableId | null = null, states: TableStates = ctx.states;
  for (const [id, b] of marks.buttons) { const on = () => { hovered = id; }, off = () => { if (hovered === id) hovered = null; }; b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off); b.addEventListener('focus', on); b.addEventListener('blur', off); }
  // La esfera completa también se toca, no solo su número.
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), sphere = new THREE.Sphere(), hit = new THREE.Vector3(); let px = 0, py = 0;
  const pick = (e: PointerEvent) => { const r = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mouse, camera); let best: TableId | null = null, near = Infinity; for (const [id, o] of orbs) { sphere.set(o.uniforms.uCenter!.value as THREE.Vector3, R); if (ray.ray.intersectSphere(sphere, hit)) { const d = hit.distanceTo(camera.position); if (d < near) { near = d; best = id; } } } return best; };
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; });
  el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || e.buttons) return; hovered = pick(e); el.style.cursor = hovered ? 'pointer' : 'grab'; });
  el.addEventListener('pointerup', (e) => { if (Math.hypot(e.clientX - px, e.clientY - py) > 6) return; const id = pick(e); if (id) ctx.requestSelect(id === selected ? null : id); });

  const homeAngle = new THREE.Spherical(), offset = new THREE.Vector3();
  let settle = 0;
  world.frame((dt, time) => {
    uTime.value = ctx.reducedMotion ? 4 : time;
    uDive.value = ctx.reducedMotion ? (selected ? 1 : 0) : damp(uDive.value, selected ? 1 : 0, 2.6, dt);
    const dive = uDive.value; sky.intensity = 2.1 - 1.35 * dive; sun.intensity = 1.9 - 1.35 * dive; warm.intensity = 26 * dive;
    sky.color.setRGB(1 - 0.35 * dive, 1, 1 - 0.2 * dive); (floor.material as THREE.ShadowMaterial).opacity = 0.34 * (1 - dive * 0.7);
    if (!world.flying) {
      settle += dt;
      if (!touched && !selected) { offset.copy(camera.position).sub(world.target); homeAngle.setFromVector3(offset); homeAngle.theta += Math.cos(settle * 0.2) * 0.032 * dt; camera.position.setFromSpherical(homeAngle).add(world.target); }
      controls.update(dt);
    }
    uTurn.value = Math.atan2(camera.position.x - LOOK.x, camera.position.z - LOOK.z) * 0.8;
    for (const [id, o] of orbs) {
      const status = statusOf(states, id), on = id === selected, hot = id === hovered || on;
      const goal = LEVEL[status] + (hot && status === 'available' ? 0.07 : 0);
      o.level = ctx.reducedMotion ? goal : damp(o.level, goal, 1.9, dt); o.grow = ctx.reducedMotion ? 1 : damp(o.grow, hot && !on ? 1.07 : 1, 7, dt);
      const bob = ctx.reducedMotion ? 0 : Math.sin(time * 0.9 + o.seed) * 0.05, y = R * 2 * o.level;
      o.group.scale.setScalar(o.grow); o.uniforms.uLevel!.value = o.level; o.uniforms.uRadius!.value = R * o.grow;
      (o.uniforms.uCenter!.value as THREE.Vector3).set(o.base.x, R * o.grow, o.base.z); o.uniforms.uGlow!.value = damp(o.uniforms.uGlow!.value as number, on ? 1 : hot ? 0.35 : 0, 5, dt);
      // La sala flota sobre el agua; si la mesa se vendió, la esfera queda vacía.
      const present = status === 'sold' ? 0 : 1; o.lounge.visible = present > 0;
      o.lounge.position.y = y * o.grow + bob + 0.02; o.lounge.rotation.y = ctx.reducedMotion ? 0 : Math.sin(time * 0.4 + o.seed) * 0.05; o.lounge.scale.setScalar(o.grow * (status === 'held' ? 0.74 : 0.92));
      if (on) warm.position.set(o.base.x, y + 1.3, o.base.z);
    }
    camera.updateMatrixWorld(); markers.update(camera, world.width, world.height);
  });
  world.layout();
  const goHome = (s: number) => { settle = 0; world.flyTo(home(), LOOK, s, 0); };
  goHome(0); world.start(); ctx.onProgress(1);

  return {
    select(id) {
      marks.select(id); selected = id; ctx.root.classList.toggle('i-deep', id !== null); touched = ctx.reducedMotion;
      if (!id) { goHome(2); return; }
      const p = new THREE.Vector3(...tableOf(ctx.catalog, id).position); p.y = R + (small ? 0.75 : 0.35);
      // Desde atrás de la sala: la esfera al frente y la pirámide al fondo.
      const d = p.clone().sub(STAGE_ORIGIN); d.y = 0; d.normalize(); d.y = 0.42; d.normalize();
      world.flyTo(p.clone().addScaledVector(d, fit(small ? 6.8 : 9)), p, 2, 0.02);
    },
    highlight: marks.highlight, setStates(next) { states = next; marks.setStates(next); }, layout: () => world.layout(), destroy() { world.destroy(); },
  };
};
export default create;
