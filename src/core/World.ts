import * as THREE from 'three';
import type { Insets, TableId } from './types';

type FrameFn = (dt: number, time: number) => void;

interface Flight { t: number; duration: number; p0: THREE.Vector3; l0: THREE.Vector3; p1: THREE.Vector3; l1: THREE.Vector3; lift: number }

export interface WorldOptions {
  root: HTMLElement;
  camera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  reducedMotion: boolean;
  insets: () => Insets;
  shadows?: boolean;
  maxPixelRatio?: number;
}

export const smooth = (x: number) => x * x * (3 - 2 * x);
export const damp = (from: number, to: number, speed: number, dt: number) => from + (to - from) * (1 - Math.exp(-speed * dt));

/** Renderer, bucle, tamaño, vuelos de cámara y limpieza. Cada tema crea uno y le agrega su escena. */
export class World {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: WorldOptions['camera'];
  /** Punto que mira la cámara; lo comparten los vuelos y OrbitControls. */
  target = new THREE.Vector3();
  width = 1;
  height = 1;
  /** Sustituye el dibujado directo cuando el tema usa posproceso. */
  draw: () => void;
  onResize: () => void = () => {};

  private readonly frames: FrameFn[] = [];
  private readonly observer: ResizeObserver;
  private readonly visibility: IntersectionObserver;
  private flight: Flight | null = null;
  private onScreen = true;
  private last = 0;
  private time = 0;
  private raf = 0;

  constructor(private readonly options: WorldOptions) {
    this.camera = options.camera;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, options.maxPixelRatio ?? 1.75));
    this.renderer.shadowMap.enabled = options.shadows ?? false;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    options.root.append(this.renderer.domElement);
    this.draw = () => this.renderer.render(this.scene, this.camera);
    this.observer = new ResizeObserver(() => this.layout());
    this.observer.observe(options.root);
    this.visibility = new IntersectionObserver(([entry]) => { this.onScreen = entry!.isIntersecting; this.wake(); });
    this.visibility.observe(options.root);
    document.addEventListener('visibilitychange', this.wake);
    this.layout();
  }

  get reducedMotion() { return this.options.reducedMotion; }
  get flying() { return this.flight !== null; }
  get insets() { return this.options.insets(); }

  /** Relación de aspecto de la zona libre (sin el panel de venta). */
  get freeAspect() {
    const { right, bottom } = this.insets;
    return Math.max(0.2, (this.width - right) / Math.max(1, this.height - bottom));
  }

  frame(fn: FrameFn) { this.frames.push(fn); }

  /** Registra un gesto o recurso para que destroy() lo suelte. */
  private readonly cleanups: Array<() => void> = [];
  own(cleanup: () => void) { this.cleanups.push(cleanup); }

  flyTo(position: THREE.Vector3, look: THREE.Vector3, duration = 1.6, lift = 0.12) {
    if (this.reducedMotion || duration === 0) {
      this.camera.position.copy(position); this.target.copy(look); this.camera.lookAt(look); this.flight = null; return;
    }
    this.flight = { t: 0, duration, p0: this.camera.position.clone(), l0: this.target.clone(), p1: position.clone(), l1: look.clone(), lift: position.distanceTo(this.camera.position) * lift };
  }

  cancelFlight() { this.flight = null; }

  start() { this.wake(); }

  layout() {
    const { root } = this.options;
    this.width = Math.max(1, root.clientWidth);
    this.height = Math.max(1, root.clientHeight);
    this.renderer.setSize(this.width, this.height, false);
    const { right, bottom } = this.insets;
    if (this.camera instanceof THREE.PerspectiveCamera) this.camera.aspect = this.width / this.height;
    this.camera.setViewOffset(this.width, this.height, right / 2, bottom / 2, this.width, this.height);
    this.camera.updateProjectionMatrix();
    this.onResize();
  }

  private readonly wake = () => {
    const active = this.onScreen && !document.hidden;
    if (active && !this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
    if (!active && this.raf > 0) { cancelAnimationFrame(this.raf); this.raf = 0; }
  };

  private readonly tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now; this.time += dt;
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(1, f.t + dt / f.duration);
      const e = smooth(f.t);
      this.camera.position.lerpVectors(f.p0, f.p1, e);
      this.camera.position.y += Math.sin(Math.PI * e) * f.lift;
      this.target.lerpVectors(f.l0, f.l1, e);
      this.camera.lookAt(this.target);
      if (f.t >= 1) this.flight = null;
    }
    for (const fn of this.frames) fn(dt, this.time);
    this.draw();
  };

  destroy() {
    cancelAnimationFrame(this.raf); this.raf = -1;   // −1: wake() ya no puede reiniciar el bucle
    this.observer.disconnect(); this.visibility.disconnect();
    document.removeEventListener('visibilitychange', this.wake);
    this.cleanups.forEach((fn) => fn());
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      materials.forEach((m) => m.dispose());
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}

/** Botones HTML anclados a puntos 3D: accesibles con teclado y con texto siempre nítido. */
export class Markers {
  private readonly layer = document.createElement('div');
  private readonly items: Array<{ el: HTMLElement; point: THREE.Vector3; id?: TableId }> = [];
  private readonly v = new THREE.Vector3();

  constructor(root: HTMLElement) { this.layer.className = 'sm-markers'; root.append(this.layer); }

  add(el: HTMLElement, point: THREE.Vector3, id?: TableId) { this.layer.append(el); this.items.push(id === undefined ? { el, point } : { el, point, id }); }
  point(id: TableId) { return this.items.find((i) => i.id === id)!.point; }
  show(visible: boolean) { this.layer.classList.toggle('is-off', !visible); }

  update(camera: THREE.Camera, width: number, height: number) {
    for (const { el, point, id } of this.items) {
      this.v.copy(point).project(camera);
      const off = this.v.z > 1 || Math.abs(this.v.x) > 1.1 || Math.abs(this.v.y) > 1.1 || (id === undefined && Math.abs(this.v.x) * width > width - 100);
      el.style.visibility = off ? 'hidden' : '';
      if (!off) el.style.transform = `translate(${(((this.v.x + 1) / 2) * width).toFixed(1)}px, ${(((1 - this.v.y) / 2) * height).toFixed(1)}px)`;
    }
  }
}
