import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { strings } from '../../core/i18n';
import { Beams, buildPyramid, STAGE_ORIGIN } from '../../core/pyramid';
import type { TableId, ThemeFactory } from '../../core/types';
import { buildVenue, isLeaf, isTrunk, loadVenue } from '../../core/venue';
import { damp, Markers, smooth, World } from '../../core/World';
import { sceneLabel, tableButtons } from '../shared';
import './recorrido.css';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Camino a pie: [posición, hacia dónde se mira, parada]. Del cenote a la pista, por un lado del escenario y al backstage. */
const PATH: Array<{ at: THREE.Vector3; look: THREE.Vector3 }> = [
  { at: V(26, 2.1, 12.5), look: V(24, 1.1, 21) },
  { at: V(18, 2.2, 3), look: V(9, 2.4, -8) },
  { at: V(8.6, 1.9, -8), look: V(7, 2.8, -28) },
  { at: V(7, 1.9, -17), look: V(7, 3, -29) },
  { at: V(2.4, 1.9, -24.5), look: V(6.4, 3.2, -30) },
  { at: V(-0.4, 2.1, -31.5), look: V(6, 1.4, -37) },
  { at: V(2.6, 4.6, -34.2), look: V(8, 0.6, -40.5) },
  { at: V(8.2, 9.5, -30.5), look: V(8.2, 0, -42.5) },
];
const STOPS = [0, 2 / 7, 3.4 / 7, 6 / 7, 1];

/** Paseo en primera persona, del atardecer a la noche. La cabina apunta sus luces a la mesa elegida. */
const create: ThemeFactory = async (ctx) => {
  const t = strings(ctx.locale), small = matchMedia('(max-width: 820px)').matches;
  const venue = await loadVenue(ctx.asset('models/venue.glb'), ctx.asset('models/servicios.glb'), ctx.catalog, (r) => ctx.onProgress(r * 0.8));
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 400);
  const world = new World({ root: ctx.root, camera, reducedMotion: ctx.reducedMotion, insets: ctx.insets, maxPixelRatio: small ? 1.25 : 1.5 });
  const { scene, renderer } = world;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;

  // ---------- materiales ----------
  const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...extra });
  const palette: Record<string, THREE.Material> = {
    tierra: std(0x5a4632), tierra_baja: std(0x443524), selva_piso: std(0x232a18), lote: std(0x3c3022), asfalto: std(0x2a2a2c), raya: std(0xcfcabc), camino: std(0x8d7a5c), pista: std(0x6a5640),
    agua: std(0x0b7f88, { roughness: 0.12, metalness: 0.2, emissive: 0x0a8f98, emissiveIntensity: 0.55 }), piedra: std(0x9a9588), madera: std(0x6e4526, { roughness: 0.7 }), rojo: std(0x7b2418), vip: std(0x5b4630), sofa_vip: std(0xb9a88f), gris: std(0x55565a), lona: std(0xe6d9c0, { emissive: 0xffc27a, emissiveIntensity: 0.22 }),
    naranja: std(0xd06a2a), backstage: std(0x4a3a29), blanco: std(0xcfcac0), sala_sofa: std(0xefe6d6), sala_madera: std(0x6e4526, { roughness: 0.6 }), sala_vela: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.7, 0.7) }), sala_metal: std(0xc9c6bd, { roughness: 0.25, metalness: 0.9 }), sala_tapete: std(0x5a402a),
    carpa_lona: std(0xd9c6a2, { side: THREE.DoubleSide, emissive: 0xffa04e, emissiveIntensity: 0.32 }), carpa_poste: std(0x5a3a20), carpa_cuerda: std(0x8d7350), carpa_tapete: std(0x6b3a20), carpa_foco: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.3, 1) }),
    bano_cuerpo: std(0x26402f, { roughness: 0.5 }), bano_puerta: std(0x345540, { roughness: 0.45 }), bano_techo: std(0xd5d8cb, { emissive: 0xffd9a0, emissiveIntensity: 0.25 }), bano_base: std(0x141714), bano_metal: std(0xb9bab4, { roughness: 0.3, metalness: 0.8 }), bano_libre: new THREE.MeshBasicMaterial({ color: 0x6dff9a }), bano_signo: new THREE.MeshBasicMaterial({ color: 0xf2f4e6 }), cojin_oro: std(0x16161a), cojin_plata: std(0xe2401a), cojin_bronce: std(0x0aa0bd), azul_bano: std(0x1c2a30), tronco: std(0x5a4636), contenedor: std(0x3c4346), valla: std(0x5d4a33),
    hoja0: std(0x33502a, { side: THREE.DoubleSide }), hoja1: std(0x3d5c2c, { side: THREE.DoubleSide }), hoja2: std(0x2b4626, { side: THREE.DoubleSide }), hoja3: std(0x4a6430, { side: THREE.DoubleSide }), hoja4: std(0x29402a, { side: THREE.DoubleSide }), palma0: std(0x40612e, { side: THREE.DoubleSide }), palma1: std(0x4f6d33, { side: THREE.DoubleSide }),
  };
  const fallback = std(0x57504a);
  const curve = new THREE.CatmullRomCurve3(PATH.map((p) => p.at), false, 'centripetal'), looks = new THREE.CatmullRomCurve3(PATH.map((p) => p.look), false, 'centripetal');
  const samples = curve.getPoints(80);
  const built = buildVenue(venue, ctx.catalog, {
    material: (role) => palette[role] ?? fallback,
    // Nada de follaje sobre el camino ni entre la cabina y las mesas.
    keep: (x, z, role) => {
      if (!isLeaf(role) && !isTrunk(role)) return true;
      if (Math.hypot(x - 8, z + 20) > (small ? 48 : 70)) return false;
      if (x > -4 && x < 18.5 && z < -31.5 && z > -53) return role === 'palma1' && z < -36.5 && z > -46;
      return !samples.some((p) => Math.hypot(p.x - x, p.z - z) < 3.4);
    },
  });
  scene.add(built.group);
  const tube = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xfa755c, emissiveIntensity: 3.2 });
  const stageMaterials = { deck: std(0x17181a, { roughness: 0.6 }), truss: std(0xaeb4ba, { roughness: 0.35, metalness: 0.7 }), metal: std(0x24262a, { roughness: 0.5, metalness: 0.4 }), speaker: std(0x0d0e10), wood: std(0x7a4b26, { roughness: 0.65 }), tube };
  scene.add(buildPyramid((role) => stageMaterials[role]));
  const beams = new Beams(0xffb08f, ctx.reducedMotion); scene.add(beams.group);

  // Velas y luz por mesa; una luz real solo en la elegida para no cargar el celular.
  const pools: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  const glow = radial();
  for (const table of ctx.catalog.tables) {
    const [x, , z] = table.position;
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glow, color: 0xff9a4a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.position.set(x, 0.09, z); scene.add(pool); pools.push(pool);
  }
  const spot = new THREE.PointLight(0xffc08a, 0, 9, 1.6), booth = new THREE.PointLight(0xff7a5a, 60, 26, 1.7), back = new THREE.PointLight(0xffb27a, 90, 26, 1.7);
  booth.position.copy(STAGE_ORIGIN).add(V(0, 3.4, -1.5)); back.position.set(8, 6, -41); scene.add(spot, booth, back);

  // ---------- cielo: hora según el avance ----------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x20180f, 1), sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.set(-60, 18, 10); scene.add(hemi, sun);
  const fog = new THREE.Fog(0x000000, 22, 110); scene.fog = fog;
  const sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTop: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uNight: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uTop, uLow; uniform float uNight; varying vec3 vD;
      float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ vec3 d = normalize(vD); vec3 c = mix(uLow, uTop, pow(clamp(d.y, 0., 1.), .55));
        vec3 q = d * 190., i = floor(q); float s = step(.9975, h(i)) * smoothstep(.5, .1, length(fract(q) - .5)); c += s * uNight * smoothstep(.05, .4, d.y) * (.5 + h(i + 3.)); gl_FragColor = vec4(c, 1.); }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), sky); scene.add(dome);
  const color = (a: number, b: number, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
  function dusk(k: number) {
    sky.uniforms.uTop!.value = color(0x2c5a7a, 0x02060c, k); sky.uniforms.uLow!.value = color(0xf08a5a, 0x0a1a22, k); sky.uniforms.uNight!.value = k;
    fog.color = color(0xb86f4e, 0x071014, k); fog.far = 110 - 35 * k;
    hemi.color = color(0xffd2b0, 0x4a7088, k); hemi.intensity = 1.9 - 1.15 * k; sun.color = color(0xffa066, 0x6fa0c0, k); sun.intensity = 2.6 - 2.2 * k;
    tube.emissiveIntensity = 1.4 + 2.2 * k;
    pools.forEach((p) => { p.material.userData.base = 0.12 + 0.42 * k; });
  }

  const composer = new EffectComposer(renderer), bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.5, 0.85);
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());
  world.draw = () => composer.render();
  world.onResize = () => { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(world.width, world.height); camera.fov = world.freeAspect < 1 ? 74 : 60; camera.updateProjectionMatrix(); };

  // ---------- marcas ----------
  const marks = tableButtons(ctx), markers = new Markers(ctx.root);
  for (const table of ctx.catalog.tables) markers.add(marks.buttons.get(table.id)!, V(table.position[0], 1.7, table.position[2]), table.id);
  const stageLabel = sceneLabel(t.stage), water = sceneLabel(t.cenote);
  markers.add(stageLabel, STAGE_ORIGIN.clone().add(V(0, 5.6, -1.8))); markers.add(water, V(24, 2.6, 21));

  // ---------- barra de avance ----------
  const bar = document.createElement('div'); bar.className = 'r-walk';
  bar.innerHTML = `<button type="button" class="r-play sm-line"></button><div class="r-track"><input type="range" min="0" max="1000" value="0" aria-label="${t.walk}"><i></i><div class="r-stops">${t.stops.map((s, i) => `<button type="button" data-i="${i}" style="left:${STOPS[i]! * 100}%">${s}</button>`).join('')}</div></div><output></output>`;
  ctx.root.append(bar);
  const input = bar.querySelector('input')!, fill = bar.querySelector('i')!, play = bar.querySelector('.r-play') as HTMLButtonElement, clock = bar.querySelector('output')!;
  let u = ctx.reducedMotion ? 1 : 0, goal = u, playing = !ctx.reducedMotion, selected: TableId | null = null, yaw = 0, pitch = 0, yawGoal = 0, pitchGoal = 0;
  const setPlaying = (on: boolean) => { playing = on; play.textContent = on ? t.pause : t.play; };
  setPlaying(playing);
  const leave = () => { if (selected) ctx.requestSelect(null); };
  play.addEventListener('click', () => { leave(); if (!playing && goal > 0.995) { goal = 0; } setPlaying(!playing); });
  input.addEventListener('input', () => { leave(); setPlaying(false); goal = Number(input.value) / 1000; });
  bar.querySelector('.r-stops')!.addEventListener('click', (e) => { const i = (e.target as HTMLElement).dataset.i; if (i === undefined) return; leave(); setPlaying(false); goal = STOPS[Number(i)]!; });

  const wheel = (e: WheelEvent) => { e.preventDefault(); if (selected) return; setPlaying(false); goal = Math.min(1, Math.max(0, goal + e.deltaY * 0.00035)); };
  ctx.root.addEventListener('wheel', wheel, { passive: false });
  let dragging = false, px = 0, py = 0;
  const down = (e: PointerEvent) => { if ((e.target as Element).closest('button, .r-walk')) return; dragging = true; px = e.clientX; py = e.clientY; ctx.root.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (!dragging) return; yawGoal += (e.clientX - px) * 0.0032; pitchGoal = Math.max(-0.5, Math.min(0.5, pitchGoal + (e.clientY - py) * 0.0026)); yawGoal = Math.max(-1.3, Math.min(1.3, yawGoal)); px = e.clientX; py = e.clientY; };
  const up = () => { dragging = false; };
  ctx.root.addEventListener('pointerdown', down); ctx.root.addEventListener('pointermove', move); ctx.root.addEventListener('pointerup', up); ctx.root.addEventListener('pointercancel', up);
  world.own(() => { ctx.root.removeEventListener('wheel', wheel); ctx.root.removeEventListener('pointerdown', down); ctx.root.removeEventListener('pointermove', move); ctx.root.removeEventListener('pointerup', up); ctx.root.removeEventListener('pointercancel', up); });

  const seat = (id: TableId) => {
    const [x, , z] = ctx.catalog.tables.find((k) => k.id === id)!.position;
    // Detrás de la mesa y un poco arriba: se ve tu sala completa y la cabina al fondo.
    const away = V(x - STAGE_ORIGIN.x, 0, z - (STAGE_ORIGIN.z - 1.8)).normalize();
    const far = world.freeAspect < 1 ? 8.6 : 5.8;
    return { at: V(x + away.x * far, 3.1, z + away.z * far), look: V(x - away.x * 2.6, 1.5, z - away.z * 2.6) };
  };

  const eye = V(0, 0, 0), look = V(0, 0, 0), dir = V(0, 0, 0), euler = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion();
  let night = -1;
  world.frame((dt, time) => {
    if (!selected) {
      if (playing) { goal = Math.min(1, goal + dt / 34); if (goal >= 1) setPlaying(false); }
      u = ctx.reducedMotion ? goal : damp(u, goal, 3.2, dt);
      if (!world.flying) { curve.getPoint(u, eye); looks.getPoint(u, look); camera.position.copy(eye); world.target.copy(look); }
      if (document.activeElement !== input || playing) input.value = String(Math.round(u * 1000));
      fill.style.transform = `scaleX(${u})`;
      const minutes = 18 * 60 + Math.round(u * 60) * 5; clock.textContent = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
    }
    if (!dragging) { yawGoal = damp(yawGoal, 0, 0.6, dt); pitchGoal = damp(pitchGoal, 0, 0.6, dt); }
    yaw = damp(yaw, yawGoal, 9, dt); pitch = damp(pitch, pitchGoal, 9, dt);
    camera.lookAt(world.target);
    camera.getWorldDirection(dir); euler.setFromQuaternion(camera.quaternion); euler.y += yaw; euler.x += pitch; euler.z = 0; camera.quaternion.copy(q.setFromEuler(euler));
    const k = selected ? 1 : smooth(Math.min(1, u * 1.15)); if (Math.abs(k - night) > 0.002) { night = k; dusk(k); }
    // Al subir sobre el backstage los haces se apagan para no cruzarse con la cámara; vuelven al apuntar a una mesa.
    beams.intensity = damp(beams.intensity, selected ? 1 : (0.15 + 0.85 * k) * (1 - smooth(Math.min(1, Math.max(0, (u - 0.62) / 0.2)))), 4, dt);
    beams.update(dt, time);
    pools.forEach((p, i) => { const id = ctx.catalog.tables[i]!.id, on = selected === null ? 1 : selected === id ? 1.25 : 0.35; p.material.opacity = damp(p.material.opacity, (p.material.userData.base as number) * on * (ctx.reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 7 + i * 2)), 6, dt); });
    spot.intensity = damp(spot.intensity, selected ? 3 : 0, 4, dt);
    dome.position.copy(camera.position); camera.updateMatrixWorld();
    markers.update(camera, world.width, world.height);
    const near = selected !== null || u > 0.68;
    ctx.root.classList.toggle('r-far', !near);
    stageLabel.style.opacity = u > 0.12 && !(selected === null && u > 0.4 && u < 0.72) ? '1' : '0'; water.style.opacity = u < 0.16 && !selected ? '1' : '0';
  });
  world.layout(); dusk(0); curve.getPoint(u, camera.position); looks.getPoint(u, world.target);
  world.start(); ctx.onProgress(1);

  return {
    select(id) {
      marks.select(id); selected = id; yawGoal = pitchGoal = 0; ctx.root.classList.toggle('r-seated', id !== null);
      if (id) {
        setPlaying(false); const s = seat(id), [x, , z] = ctx.catalog.tables.find((k) => k.id === id)!.position;
        world.flyTo(s.at, s.look, 1.9, 0.1); spot.position.set(x, 2.4, z); beams.aim(V(x, 0.6, z));
      } else { beams.aim(null); u = goal = 1; world.flyTo(curve.getPoint(1), looks.getPoint(1), 1.6); }
    },
    highlight: marks.highlight, setStates: marks.setStates, layout: () => world.layout(),
    destroy() { glow.dispose(); bloom.dispose(); composer.dispose(); world.destroy(); },
  };
};
export default create;

function radial() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
