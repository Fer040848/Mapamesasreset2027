import * as THREE from 'three';
import { strings } from '../../core/i18n';
import { damp } from '../../core/World';
import { STAGE_ORIGIN } from '../../core/pyramid';
import type { TableId, ThemeFactory } from '../../core/types';
import { sceneLabel, tableButtons } from '../shared';
import { ORBIT, SEAT, orbitPath, projectOrbit, seatDirection, seatPath, tablesBox } from './camera';
import './ultra.css';

const load = (url: string) => new Promise<HTMLImageElement>((ok, fail) => {
  const img = new Image(); img.decoding = 'async';
  img.onload = () => img.decode().then(() => ok(img), () => ok(img)); img.onerror = () => fail(new Error(`No se pudo cargar ${url}`)); img.src = url;
});

/** Renders de Cycles: vuelo sobre el backstage que se gira arrastrando y, por mesa, la vista real desde el sofá. */
const create: ThemeFactory = async (ctx) => {
  const t = strings(ctx.locale), { root } = ctx;
  const first = Math.round((ORBIT.frames - 1) * 0.42);
  const frames: Array<HTMLImageElement | undefined> = new Array(ORBIT.frames);
  frames[first] = await load(ctx.asset(orbitPath(first)));
  ctx.onProgress(0.5);

  const orbit = document.createElement('canvas'), pano = document.createElement('div'), layer = document.createElement('div'), tools = document.createElement('div');
  orbit.className = 'u-orbit'; pano.className = 'u-pano'; layer.className = 'sm-markers'; tools.className = 'sm-tools u-tools';
  tools.innerHTML = '<button type="button" class="sm-tool sm-line" hidden></button><p class="u-hint"></p>';
  const back = tools.querySelector('button')!, hint = tools.querySelector('p')!;
  back.textContent = t.overview; hint.textContent = t.orbit;
  root.append(orbit, pano, layer, tools);
  const g = orbit.getContext('2d')!;

  // ---------- botones de mesa sobre la foto ----------
  const marks = tableButtons(ctx);
  for (const b of marks.buttons.values()) layer.append(b);
  const stage = sceneLabel(t.stage); layer.append(stage);

  // ---------- vista panorámica desde el sofá ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.domElement.setAttribute('aria-hidden', 'true');
  pano.append(renderer.domElement);
  const booth = sceneLabel(t.stage); booth.classList.add('u-booth'); pano.append(booth);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070605);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  const rad = Math.PI / 180, material = new THREE.MeshBasicMaterial({ toneMapped: false });
  // Trozo de esfera visto por dentro: el centro de la foto queda en −z y la derecha en +x.
  const sphere = new THREE.SphereGeometry(20, 96, 48, (-90 - SEAT.lon) * rad, 2 * SEAT.lon * rad, (90 - SEAT.latMax) * rad, (SEAT.latMax - SEAT.latMin) * rad);
  sphere.scale(-1, 1, 1);
  const dome = new THREE.Mesh(sphere, material); dome.rotation.y = 0; scene.add(dome);
  const textures = new Map<TableId, Promise<THREE.Texture>>();
  const texture = (id: TableId) => {
    let p = textures.get(id);
    if (!p) {
      p = load(ctx.asset(seatPath(id))).then((img) => { const x = new THREE.Texture(img); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; x.generateMipmaps = false; x.minFilter = THREE.LinearFilter; x.needsUpdate = true; return x; });
      textures.set(id, p); p.catch(() => textures.delete(id));
      if (textures.size > 4) { const [old, value] = textures.entries().next().value!; if (old !== id) { textures.delete(old); value.then((x) => { if (material.map !== x) x.dispose(); }, () => {}); } }
    }
    return p;
  };

  let frame = first, goal = first, lon = 0, lat = -4, lonGoal = 0, latGoal = -4, seat: TableId | null = null, wanted: TableId | null = null;
  let W = 1, H = 1, scale = 1, ox = 0, oy = 0, free = { w: 1, h: 1 }, touched = false, time = 0, dirty = true, raf = 0, last = 0, destroyed = false;

  const spots = ctx.catalog.tables.map((x) => x.position), span = { w: 0, h: 0 };
  for (let i = 0; i < ORBIT.frames; i++) { const b = tablesBox(spots, i); span.w = Math.max(span.w, b.x1 - b.x0); span.h = Math.max(span.h, b.y1 - b.y0); }

  function layout() {
    W = root.clientWidth || 1; H = root.clientHeight || 1;
    const { right, bottom } = ctx.insets(), dpr = Math.min(devicePixelRatio, 2);
    free = { w: W - right, h: H - bottom };
    orbit.width = W * dpr; orbit.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Las 8 mesas caben en la zona libre y la foto la cubre completa; lo que queda detrás del panel se funde a negro.
    scale = Math.max(free.w / ORBIT.width, free.h / ORBIT.height_px, Math.min((free.w * 0.78) / (span.w * ORBIT.width), (free.h * 0.7) / (span.h * ORBIT.height_px)));
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const fa = free.w / free.h;
    // Campo de visión pensado para la zona libre: 78° de ancho en escritorio, algo menos en celular.
    const hf = (fa > 1 ? 78 : 62) * rad, vf = 2 * Math.atan(Math.tan(hf / 2) / fa), full = 2 * Math.atan(Math.tan(vf / 2) * (H / free.h));
    camera.fov = Math.min(full / rad, 98); camera.setViewOffset(W, H, right / 2, bottom / 2, W, H); camera.updateProjectionMatrix();
    dirty = true;
  }

  function clampOffsets(cx: number, cy: number) {
    const s = scale;
    ox = Math.min(0, Math.max(free.w - ORBIT.width * s, free.w / 2 - cx * ORBIT.width * s));
    oy = Math.min(0, Math.max(free.h - ORBIT.height_px * s, free.h / 2 - cy * ORBIT.height_px * s));
    return s;
  }

  /** El cuadro ya descargado más cercano: las etiquetas se calculan con ese mismo, para que nunca queden corridas. */
  function nearestFrame(i: number) {
    for (let d = 0; d < ORBIT.frames; d++) { if (frames[i - d]) return i - d; if (frames[i + d]) return i + d; }
    return first;
  }

  function drawOrbit() {
    const exact = nearestFrame(Math.round(frame)), box = tablesBox(spots, exact), s = clampOffsets((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2);
    // Un solo render a la vez: fundir dos ángulos distintos hacía ver doble cada sofá.
    const image = frames[exact]!;
    g.globalAlpha = 1; g.fillStyle = '#070605'; g.fillRect(0, 0, W, H); g.drawImage(image, ox, oy, ORBIT.width * s, ORBIT.height_px * s);
    fade(ox + ORBIT.width * s, free.w, W, true); fade(oy + ORBIT.height_px * s, free.h, H, false);
    const put = (el: HTMLElement, p: readonly [number, number, number]) => { const [x, y] = projectOrbit(p, exact); el.style.transform = `translate(${(ox + x * ORBIT.width * s).toFixed(1)}px, ${(oy + y * ORBIT.height_px * s).toFixed(1)}px)`; };
    for (const table of ctx.catalog.tables) put(marks.buttons.get(table.id)!, [table.position[0], 1.5, table.position[2]]);
    const [px, py] = projectOrbit([STAGE_ORIGIN.x, 5.4, STAGE_ORIGIN.z - 1.8], exact), stageX = ox + px * ORBIT.width * s, stageY = Math.max(oy + py * ORBIT.height_px * s, 44);   // nunca se corta arriba
    stage.style.transform = `translate(${stageX.toFixed(1)}px, ${stageY.toFixed(1)}px)`; stage.style.visibility = stageX < 60 || stageX > W - 60 ? 'hidden' : '';
  }

  /** Si la foto termina antes que la pantalla, su orilla se apaga detrás del panel. */
  function fade(edge: number, start: number, size: number, vertical: boolean) {
    if (edge >= size) return;
    const from = Math.min(start, edge - 90), q = vertical ? g.createLinearGradient(from, 0, edge, 0) : g.createLinearGradient(0, from, 0, edge);
    q.addColorStop(0, 'rgba(7,6,5,0)'); q.addColorStop(1, 'rgba(7,6,5,1)'); g.fillStyle = q;
    if (vertical) g.fillRect(from, 0, edge - from + 1, H); else g.fillRect(0, from, W, edge - from + 1);
  }

  /** Hasta dónde se puede mirar sin salirse de la panorámica, contando solo la zona libre. */
  function limits() {
    const f = H / 2 / Math.tan((camera.fov * rad) / 2), deg = (px: number) => Math.atan(px / f) / rad, v = deg(free.h / 2) + 0.5;
    return { left: Math.min(0, deg(free.w / 2) - SEAT.lon + 1), right: Math.max(0, SEAT.lon - deg(W - free.w / 2) - 1), down: SEAT.latMin + v, up: SEAT.latMax - v };
  }

  function drawPano() {
    camera.rotation.set(lat * rad, -lon * rad, 0, 'YXZ');
    renderer.render(scene, camera);
    const table = ctx.catalog.tables.find((x) => x.id === seat)!;
    const d = seatDirection(table.position, [STAGE_ORIGIN.x, 5.6, STAGE_ORIGIN.z - 1.8]);
    const v = new THREE.Vector3(Math.sin(d.lon * rad) * Math.cos(d.lat * rad), Math.sin(d.lat * rad), -Math.cos(d.lon * rad) * Math.cos(d.lat * rad)).project(camera);
    booth.style.visibility = v.z > 1 ? 'hidden' : '';
    booth.style.transform = `translate(${(((v.x + 1) / 2) * W).toFixed(1)}px, ${(((1 - v.y) / 2) * H).toFixed(1)}px)`;
  }

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    const still = ctx.reducedMotion;
    if (seat) {
      if (!touched && !still) lonGoal = Math.sin(time * 0.22) * 9;
      const l = damp(lon, lonGoal, 7, dt), a = damp(lat, latGoal, 7, dt);
      if (Math.abs(l - lon) + Math.abs(a - lat) > 0.002 || dirty) { lon = l; lat = a; drawPano(); dirty = false; }
      return;
    }
    // Al soltar, se asienta en un cuadro exacto: la imagen final siempre está nítida.
    const next = damp(frame, dragging ? goal : Math.round(goal), 9, dt);
    const turned = Math.round(next) !== Math.round(frame); frame = Math.min(ORBIT.frames - 1, Math.max(0, next));
    if (turned || dirty) { drawOrbit(); dirty = false; }
  };

  // ---------- gestos ----------
  let dragging = false, px = 0, py = 0;
  const down = (e: PointerEvent) => { if ((e.target as Element).closest('button')) return; dragging = true; touched = true; hint.hidden = true; px = e.clientX; py = e.clientY; root.setPointerCapture(e.pointerId); root.classList.add('is-dragging'); goal = frame; };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
    if (seat) {
      const perPx = camera.fov / H, m = limits();
      lonGoal = Math.max(m.left, Math.min(m.right, lonGoal - dx * perPx * 1.25));
      latGoal = Math.max(m.down, Math.min(m.up, latGoal + dy * perPx * 1.1));
    } else goal = Math.max(0, Math.min(ORBIT.frames - 1, goal - (dx / free.w) * ORBIT.frames * 1.15));
  };
  const up = () => { dragging = false; root.classList.remove('is-dragging'); };
  root.addEventListener('pointerdown', down); root.addEventListener('pointermove', move); root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  back.addEventListener('click', () => ctx.requestSelect(null));

  async function enter(id: TableId | null) {
    wanted = id;
    back.hidden = id === null; hint.textContent = id ? t.look : t.orbit;
    layer.classList.toggle('is-off', id !== null);
    if (!id) { root.classList.remove('is-seated'); seat = null; touched = false; dirty = true; return; }
    root.classList.add('is-loading');
    try {
      const map = await texture(id);
      if (destroyed || wanted !== id) return;
      if (seat && !ctx.reducedMotion) { root.classList.add('is-switching'); await new Promise((r) => setTimeout(r, 260)); if (destroyed || wanted !== id) return; }
      material.map = map; material.needsUpdate = true;
      const m = limits(), mid = Math.max(m.down, Math.min(m.up, -3));
      seat = id; lon = lonGoal = 0; lat = latGoal = mid; touched = false; dirty = true; time = 0;
      root.classList.add('is-seated'); root.classList.remove('is-switching');
    } catch (e) { console.error('[seat-map]', e); if (wanted === id) { root.classList.remove('is-seated', 'is-switching'); layer.classList.remove('is-off'); hint.textContent = t.orbit; back.hidden = true; seat = null; } } finally { if (wanted === id) root.classList.remove('is-loading'); }
  }

  layout();
  // Primero los cuadros vecinos, luego el resto: se puede girar casi de inmediato.
  const order = [...Array(ORBIT.frames).keys()].filter((i) => i !== first).sort((a, b) => Math.abs(a - first) - Math.abs(b - first));
  void (async () => { for (let i = 0; i < order.length && !destroyed; i += 4) await Promise.allSettled(order.slice(i, i + 4).map(async (n) => { frames[n] = await load(ctx.asset(orbitPath(n))); dirty = true; })); })();
  last = performance.now(); raf = requestAnimationFrame(tick);
  const watch = new ResizeObserver(layout); watch.observe(root);
  ctx.onProgress(1);

  return {
    select(id) { marks.select(id); void enter(id); },
    highlight: marks.highlight, setStates: marks.setStates, layout,
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); watch.disconnect();
      root.removeEventListener('pointerdown', down); root.removeEventListener('pointermove', move); root.removeEventListener('pointerup', up); root.removeEventListener('pointercancel', up);
      textures.forEach((p) => p.then((x) => x.dispose(), () => {})); sphere.dispose(); material.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
};
export default create;
