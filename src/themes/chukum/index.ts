import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { money, tableOf, tierOf } from '../../core/catalog';
import { strings } from '../../core/i18n';
import { buildPyramid, STAGE_ORIGIN } from '../../core/pyramid';
import type { TableId, ThemeFactory } from '../../core/types';
import { buildVenue, isLeaf, isTrunk, loadVenue } from '../../core/venue';
import { damp, Markers, World } from '../../core/World';
import { sceneLabel, tableButtons } from '../shared';
import './chukum.css';

const CENTER = new THREE.Vector3(8, 0, -38), RADIUS = 21, HOME = new THREE.Vector3(27, 25, -64), LOOK = new THREE.Vector3(8, 0, -38.6), LIFT = 1.5;

/** Todo tallado en chukum, con la sombra de una palma que se mece encima. La mesa elegida se levanta del bloque y los árboles que estorban se agachan. */
const create: ThemeFactory = async (ctx) => {
  const t = strings(ctx.locale), small = matchMedia('(max-width: 820px)').matches;
  const venue = await loadVenue(ctx.asset('models/venue.glb'), ctx.asset('models/servicios.glb'), ctx.catalog, (r) => ctx.onProgress(r * 0.9));
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
  const world = new World({ root: ctx.root, camera, reducedMotion: ctx.reducedMotion, insets: ctx.insets, shadows: true, maxPixelRatio: small ? 1.5 : 1.75 });
  const { scene, renderer } = world;
  scene.background = new THREE.Color(0xd8c8ab);
  renderer.toneMapping = THREE.NoToneMapping;

  const uCam = { value: new THREE.Vector2() };
  /** Recorta todo a un disco y agacha los árboles que quedan entre la cámara y las mesas. */
  const patch = <M extends THREE.Material>(m: M, tree = false): M => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uCam = uCam;
      s.vertexShader = `varying vec2 vDisc; uniform vec2 uCam;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 disc = modelMatrix * instanceMatrix * vec4(transformed, 1.);
          ${tree ? `vec2 inst = instanceMatrix[3].xz, from = inst - vec2(${CENTER.x.toFixed(1)}, ${(CENTER.z - 3).toFixed(1)});
          float front = dot(normalize(from), uCam); transformed *= 1. - smoothstep(-.12, .22, front);` : ''}
          vDisc = instanceMatrix[3].xz;
        #else
          vDisc = (modelMatrix * vec4(transformed, 1.)).xz;
        #endif`);
      s.fragmentShader = `varying vec2 vDisc;\n${s.fragmentShader}`.replace('#include <clipping_planes_fragment>', `if (distance(vDisc, vec2(${CENTER.x.toFixed(1)}, ${CENTER.z.toFixed(1)})) > ${RADIUS.toFixed(1)}) discard;\n#include <clipping_planes_fragment>`);
    };
    m.customProgramCacheKey = () => `disc-${tree}`;
    return m;
  };
  const paper = (color: number, tree = false) => patch(new THREE.MeshStandardMaterial({ color, roughness: 1, side: tree ? THREE.DoubleSide : THREE.FrontSide }), tree);
  const white = paper(0xefe3cb), ground = paper(0xd6c5a4), deckFloor = paper(0xe6d8bc), stone = paper(0xcbb996), leaf = paper(0x77865a, true), trunk = paper(0xa98d65, true), olive = paper(0x5b6b48), oliveDoor = paper(0x6e7f58), glow = new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), water = patch(new THREE.MeshStandardMaterial({ color: 0x3f9d8f, roughness: 0.35 }));
  const cushions: Record<string, THREE.Material> = { cojin_oro: paper(0x231c12), cojin_plata: paper(0xc9471f), cojin_bronce: paper(0x15808a), sala_sofa: paper(0xfff8e8), sala_tapete: paper(0xb99c70), sala_vela: glow, carpa_foco: glow, bano_cuerpo: olive, bano_puerta: oliveDoor, bano_base: paper(0x2f2a1e), carpa_lona: patch(new THREE.MeshStandardMaterial({ color: 0xf6ead0, roughness: 1, side: THREE.DoubleSide })) }, wood = paper(0x9c6f42);
  const built = buildVenue(venue, ctx.catalog, {
    shadows: true,
    material: (role) => role === 'agua' ? water : cushions[role] ?? (['madera', 'sala_madera', 'carpa_poste', 'carpa_cuerda', 'carpa_tapete'].includes(role) ? wood : isLeaf(role) ? leaf : isTrunk(role) ? trunk : ['tierra', 'tierra_baja', 'selva_piso', 'lote'].includes(role) ? ground : ['pista', 'camino', 'backstage'].includes(role) ? deckFloor : role === 'piedra' ? stone : white),
    keep: (x, z, role) => {
      if (!isLeaf(role) && !isTrunk(role)) return Math.hypot(x - CENTER.x, z - CENTER.z) < 90;
      return Math.hypot(x - CENTER.x, z - CENTER.z) < RADIUS - 1.2 && (!(x > -4 && x < 18 && z < -34 && z > -52.4) || (role === 'palma1' && z < -36.5 && z > -46));
    },
  });
  scene.add(built.group);
  built.group.traverse((o) => { if (o instanceof THREE.InstancedMesh) { o.frustumCulled = false; o.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), true); } });
  const dark = paper(0x3a3021), coral = paper(0xc9471f);
  scene.add(buildPyramid((role) => role === 'speaker' ? dark : role === 'tube' ? coral : role === 'wood' ? wood : white, true));

  // Bloque de chukum y pedestal de exhibición.
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(RADIUS, RADIUS, 1.6, 96, 1, true).translate(0, -0.82, 0), new THREE.MeshStandardMaterial({ color: 0xe6d8bc, roughness: 1 }));
  plinth.position.copy(CENTER); plinth.castShadow = plinth.receiveShadow = true;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(RADIUS, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd6c5a4, roughness: 1 })); bottom.position.set(CENTER.x, -0.3, CENTER.z); bottom.receiveShadow = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x5d4522, opacity: 0.38 })); floor.position.y = -1.64; floor.receiveShadow = true;
  scene.add(plinth, bottom, floor);

  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xcfae7c, 1.45));
  const sun = new THREE.DirectionalLight(0xffe9c4, 2.3); sun.position.set(-16, 34, -58); sun.target.position.copy(CENTER);
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096); sun.shadow.radius = 4; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 110 });
  scene.add(sun, sun.target);

  // ---------- profundidad de campo tipo miniatura ----------
  const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, target); composer.addPass(new RenderPass(scene, camera));
  const tilts = [new THREE.Vector2(1, 0), new THREE.Vector2(0, 1)].map((dir) => {
    const pass = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uDir: { value: dir }, uSize: { value: new THREE.Vector2(1, 1) }, uFocus: { value: 0.5 }, uBand: { value: 0.24 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uDir, uSize; uniform float uFocus, uBand; varying vec2 vUv;
        void main(){ float r = smoothstep(uBand, uBand + .42, abs(vUv.y - uFocus)) * uSize.y * .0062; vec4 c = vec4(0.); float w = 0.;
          for (int i = -11; i <= 11; i++){ float k = exp(-float(i * i) / 46.); c += texture2D(tDiffuse, vUv + uDir * float(i) * r * .55 / uSize) * k; w += k; } gl_FragColor = c / w; }`,
    });
    composer.addPass(pass); return pass;
  });
  composer.addPass(new OutputPass());
  world.draw = () => composer.render();

  // ---------- sombra de palma que se mece sobre todo el bloque ----------
  const shade = document.createElement('div'); shade.className = 'c-shade'; shade.setAttribute('aria-hidden', 'true');
  for (const [i, [x, y, turn]] of ([[-0.06, -0.12, 0.62], [0.3, -0.2, 1.25], [-0.1, 0.5, 0.08]] as const).entries()) { const c = palmShadow(i); c.style.cssText = `left:${x * 100}%;top:${y * 100}%;--turn:${turn}rad;animation-delay:${-i * 2.7}s`; shade.append(c); }
  ctx.root.append(shade);

  // ---------- cámara ----------
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.06, enablePan: false, minPolarAngle: 0.35, maxPolarAngle: 1.2, autoRotate: !ctx.reducedMotion, autoRotateSpeed: 0.45, rotateSpeed: 0.7 });
  controls.target = world.target;
  controls.addEventListener('start', () => { controls.autoRotate = false; world.cancelFlight(); });
  world.own(() => controls.dispose());
  /** Aleja la cámara hasta que `width` metros quepan en la zona libre. */
  const fit = (width: number) => { const v = Math.tan((camera.fov * Math.PI) / 360) * 2 * ((world.height - world.insets.bottom) / world.height); return Math.max(width / (v * world.freeAspect), (width * 0.78) / v); };
  /** En celular se mira más desde arriba para que las etiquetas no tapen las mesas. */
  const home = () => { const d = HOME.clone().sub(LOOK); if (small) d.y *= 1.9; d.normalize(); return LOOK.clone().addScaledVector(d, fit(small ? 18.5 : 33)); };
  world.onResize = () => {
    composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(world.width, world.height);
    tilts.forEach((p) => { p.uniforms.uSize!.value.set(world.width, world.height); p.uniforms.uFocus!.value = 0.5 + world.insets.bottom / world.height / 2; });
    controls.minDistance = fit(9); controls.maxDistance = fit(46);
  };

  // ---------- mesas ----------
  const marks = tableButtons(ctx, (id) => `${id}<em>${money(tierOf(ctx.catalog, tableOf(ctx.catalog, id)).price, ctx.locale, ctx.catalog.currency)}</em>`);
  const markers = new Markers(ctx.root), columns = new Map<TableId, THREE.Mesh>(), lift = new Map<TableId, { y: number; v: number }>();
  const column = new THREE.BoxGeometry(3.3, 1, 3.6).translate(0, -0.5, 0), columnMaterial = new THREE.MeshStandardMaterial({ color: 0xefe3cb, roughness: 1 });
  for (const table of ctx.catalog.tables) {
    const group = built.tables.get(table.id)!, block = new THREE.Mesh(column, columnMaterial);
    block.position.y = 0.05; block.castShadow = block.receiveShadow = true; block.scale.y = 0.001; group.add(block); columns.set(table.id, block);
    lift.set(table.id, { y: 0, v: 0 });
    markers.add(marks.buttons.get(table.id)!, new THREE.Vector3(table.position[0], 1.7, table.position[2]), table.id);
  }
  markers.add(sceneLabel(t.stage), STAGE_ORIGIN.clone().add(new THREE.Vector3(0, 5.6, -1.8)));
  let selected: TableId | null = null;
  // Las sombras solo se recalculan si algo se movió: una mesa que sube o árboles que se agachan al girar.
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const seen = new THREE.Vector2(9, 9);
  world.frame((dt) => {
    if (!world.flying) controls.update(dt);
    uCam.value.set(camera.position.x - CENTER.x, camera.position.z - CENTER.z + 3).normalize();
    if (seen.distanceTo(uCam.value) > 0.012 || [...lift.values()].some((s) => Math.abs(s.v) > 0.004)) { seen.copy(uCam.value); renderer.shadowMap.needsUpdate = true; }
    for (const [id, s] of lift) {
      const goal = id === selected ? LIFT : 0;
      if (ctx.reducedMotion) s.y = goal; else { const n = 4, h = dt / n; for (let i = 0; i < n; i++) { s.v += ((goal - s.y) * 90 - s.v * 10) * h; s.y += s.v * h; } }
      const g = built.tables.get(id)!; g.position.y = Math.max(0, s.y); columns.get(id)!.scale.y = Math.max(0.001, g.position.y + 0.04); columns.get(id)!.visible = g.position.y > 0.01;
      markers.point(id).y = 1.7 + g.position.y;
    }
    tilts.forEach((p) => { p.uniforms.uBand!.value = damp(p.uniforms.uBand!.value as number, selected ? 0.13 : 0.26, 3, dt); });
    camera.updateMatrixWorld(); markers.update(camera, world.width, world.height);
  });
  world.layout();
  const goHome = (seconds: number) => world.flyTo(home(), LOOK, seconds, 0);
  goHome(0); world.start(); ctx.onProgress(1);

  return {
    select(id) {
      marks.select(id); selected = id;
      if (!id) { goHome(1.4); return; }
      controls.autoRotate = false;
      const p = new THREE.Vector3(...tableOf(ctx.catalog, id).position); p.y = LIFT * 0.8;
      const d = camera.position.clone().sub(world.target); d.y = Math.hypot(d.x, d.z) * 0.62; d.normalize();
      world.flyTo(p.clone().addScaledVector(d, fit(small ? 9.5 : 13)), p, 1.4, 0.04);
    },
    highlight: marks.highlight, setStates: marks.setStates, layout: () => world.layout(),
    destroy() { columnMaterial.dispose(); target.dispose(); composer.dispose(); world.destroy(); },
  };
};
export default create;

/** Una hoja de palma vista a contraluz, ya desenfocada: el movimiento lo pone CSS y no cuesta GPU. */
function palmShadow(seed: number) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 460; const g = c.getContext('2d')!;
  g.filter = 'blur(7px)'; g.strokeStyle = g.fillStyle = 'rgb(96,72,34)'; g.lineCap = 'round';
  const at = (t: number) => [40 + 800 * t, 90 + 40 * t + 210 * t * t] as const;
  g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = at(i / 20); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  for (let i = 2; i < 30; i++) for (const s of [-1, 1]) {
    const t = i / 30, [x, y] = at(t), slope = Math.atan2(40 + 420 * t, 800), a = slope + s * (0.95 - 0.45 * t) + Math.sin(i * 2.1 + seed) * 0.06, l = 210 * Math.sin(Math.PI * (0.2 + 0.72 * t));
    const tx = x + Math.cos(a) * l, ty = y + Math.sin(a) * l + 20, nx = -Math.sin(a) * 9, ny = Math.cos(a) * 9, mx = x + Math.cos(a) * l * 0.45, my = y + Math.sin(a) * l * 0.45;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx + nx, my + ny, tx, ty); g.quadraticCurveTo(mx - nx, my - ny, x, y); g.fill();
  }
  return c;
}
