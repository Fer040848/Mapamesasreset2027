import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canopy, palm, understory, type Plant } from './flora';
import type { Catalog, TableId } from './types';

/** Una pieza del recinto, ya en coordenadas del mundo. `role` es el nombre del material en el GLB (pista, agua, hoja0…). */
export interface VenuePart {
  role: string;
  geometry: THREE.BufferGeometry;
  /** Solo vegetación: una matriz por árbol. */
  instances?: THREE.Matrix4[];
  /** Solo muebles de las mesas a la venta. */
  table?: TableId;
  center: THREE.Vector3;
}

export interface Venue { parts: VenuePart[] }

// El escenario se construye aparte (pyramid.ts). Oficinas, depósito y generador no se enseñan al público.
const HIDDEN = ['tarima', 'truss', 'tubo', 'cabina', 'PA', 'cuadro_escenario', 'astera_arbol', 'generador', 'OFICINA', 'DEP', 'bano_backstage'];
const FURNITURE = ['asiento', 'respaldo', 'brazo', 'cojin', 'mesa_baja', 'vela'];
const starts = (name: string, list: string[]) => list.some((p) => name.startsWith(p));

export const isLeaf = (role: string) => role.startsWith('hoja') || role.startsWith('palma');
export const isCloth = (role: string) => role === 'carpa_lona';
export const isTrunk = (role: string) => role === 'tronco';

export async function loadVenue(url: string, servicesUrl: string, catalog: Catalog, onProgress?: (ratio: number) => void): Promise<Venue> {
  const loader = new GLTFLoader();
  const [gltf, services] = await Promise.all([loader.loadAsync(url, (e) => { if (e.total) onProgress?.(e.loaded / e.total); }), loader.loadAsync(servicesUrl)]);
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);
  const parts: VenuePart[] = [];
  const trees = new Map<string, { matrix: THREE.Matrix4; palm: boolean }>();

  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    let node: THREE.Object3D = o;
    while (node.parent && node.parent !== scene) node = node.parent;
    if (starts(node.name, HIDDEN)) return;
    const geometry = o.geometry as THREE.BufferGeometry;
    const role = (o.material as THREE.Material).name;
    // De la selva original solo se toma dónde hay un árbol, de qué tamaño y si es palma.
    if (isLeaf(role) || isTrunk(role)) { const m = o.matrixWorld, key = `${m.elements[12]!.toFixed(2)},${m.elements[14]!.toFixed(2)}`; trees.set(key, { matrix: m.clone(), palm: role.startsWith('palma') || (trees.get(key)?.palm ?? false) }); return; }
    const baked = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(o.matrixWorld);
    for (const name of Object.keys(baked.attributes)) if (name !== 'position' && name !== 'normal') baked.deleteAttribute(name);
    baked.computeBoundingBox();
    const center = baked.boundingBox!.getCenter(new THREE.Vector3());
    const part: VenuePart = { role, geometry: baked, center };
    if (starts(node.name, FURNITURE)) return;   // los muebles finos vienen de servicios.glb
    // La carpa del greenroom y los baños del backstage vienen de servicios.glb, a detalle.
    if (center.x > 1 && center.x < 9 && center.z < -46.9 && center.z > -52.8 && !['backstage', 'tierra', 'tierra_baja', 'selva_piso', 'lote'].includes(role)) return;
    parts.push(part);
  });
  services.scene.updateMatrixWorld(true);
  services.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const source = o.geometry as THREE.BufferGeometry, geometry = (source.index ? source.toNonIndexed() : source.clone()).applyMatrix4(o.matrixWorld), role = (o.material as THREE.Material).name;
    for (const name of Object.keys(geometry.attributes)) if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name);
    if (role.startsWith('sala_')) {
      for (const table of catalog.tables) parts.push({ role: role === 'sala_cojin' ? `cojin_${table.tier}` : role, geometry: geometry.clone().translate(...table.position), center: new THREE.Vector3(...table.position), table: table.id });
      return;
    }
    geometry.computeBoundingBox();
    parts.push({ role, geometry, center: geometry.boundingBox!.getCenter(new THREE.Vector3()) });
  });
  parts.push(...plantJungle([...trees.values()]));
  return { parts };
}

/** Huecos entre salas donde va una mata; ornamental, igual que en los renders. */
const ISLANDS = [[4, -37.7], [10, -37.7], [16.2, -37.9], [1, -41.4], [7, -41.4], [13, -41.4], [4, -45], [10, -45.1], [16.3, -45.1], [0.4, -45.3]] as const;

function plantJungle(trees: Array<{ matrix: THREE.Matrix4; palm: boolean }>): VenuePart[] {
  const kinds: Array<{ plant: Plant; role: string; spots: THREE.Matrix4[] }> = [
    ...[3, 8].map((s) => ({ plant: palm(s), role: 'palma0', spots: [] })), ...[1, 5, 9].map((s, i) => ({ plant: canopy(s), role: `hoja${i}`, spots: [] })), ...[2, 6].map((s) => ({ plant: understory(s), role: 'palma1', spots: [] })),
  ];
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const up = new THREE.Vector3(0, 1, 0), at = (x: number, z: number, scale: number) => new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(up, rnd() * 6.283), new THREE.Vector3(scale, scale, scale));
  for (const tree of trees) {
    const x = tree.matrix.elements[12]!, z = tree.matrix.elements[14]!, scale = new THREE.Vector3().setFromMatrixScale(tree.matrix).x * (0.9 + rnd() * 0.35);
    kinds[tree.palm || rnd() < 0.18 ? (rnd() < 0.5 ? 0 : 1) : 2 + Math.floor(rnd() * 3)]!.spots.push(at(x, z, scale));
    if (rnd() < 0.7) kinds[5 + Math.floor(rnd() * 2)]!.spots.push(at(x + (rnd() - 0.5) * 2.4, z + (rnd() - 0.5) * 2.4, 0.8 + rnd() * 0.9));
  }
  for (const [x, z] of ISLANDS) { kinds[5]!.spots.push(at(x, z, 1.15)); kinds[6]!.spots.push(at(x + 0.35, z + 0.4, 0.75), at(x - 0.35, z - 0.35, 0.7)); }
  return kinds.flatMap(({ plant, role, spots }) => [{ role, geometry: plant.leaf, instances: spots, center: new THREE.Vector3() }, ...(plant.trunk ? [{ role: 'tronco', geometry: plant.trunk, instances: spots, center: new THREE.Vector3() }] : [])]);
}

export interface BuildOptions {
  material: (role: string, part: VenuePart) => THREE.Material | null;
  /** Descarta piezas o árboles por posición. */
  keep?: (x: number, z: number, role: string) => boolean;
  shadows?: boolean;
}

export interface BuiltVenue { group: THREE.Group; tables: Map<TableId, THREE.Group> }

/** Une lo fijo por material (pocas llamadas de dibujo), instancia los árboles y deja cada mesa en su propio grupo, con origen en su centro. */
export function buildVenue(venue: Venue, catalog: Catalog, { material, keep = () => true, shadows = false }: BuildOptions): BuiltVenue {
  const group = new THREE.Group();
  const tables = new Map(catalog.tables.map((t) => { const g = new THREE.Group(); g.position.set(...t.position); group.add(g); return [t.id, g] as const; }));
  const buckets = new Map<string, { mat: THREE.Material; parent: THREE.Object3D; geos: THREE.BufferGeometry[] }>();
  const add = (mesh: THREE.Mesh, parent: THREE.Object3D) => { mesh.castShadow = mesh.receiveShadow = shadows; parent.add(mesh); };

  for (const part of venue.parts) {
    const mat = material(part.role, part);
    if (!mat) continue;
    if (part.instances) {
      const list = part.instances.filter((m) => keep(m.elements[12]!, m.elements[14]!, part.role));
      if (!list.length) continue;
      const mesh = new THREE.InstancedMesh(part.geometry, mat, list.length);
      list.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.computeBoundingSphere();
      add(mesh, group);
      continue;
    }
    if (!keep(part.center.x, part.center.z, part.role)) continue;
    const parent = part.table ? tables.get(part.table)! : group;
    const key = parent.uuid + mat.uuid;
    let bucket = buckets.get(key);
    if (!bucket) { bucket = { mat, parent, geos: [] }; buckets.set(key, bucket); }
    bucket.geos.push(part.table ? part.geometry.clone().translate(-parent.position.x, 0, -parent.position.z) : part.geometry);
  }
  for (const { mat, parent, geos } of buckets.values()) add(new THREE.Mesh(mergeGeometries(geos), mat), parent);
  return { group, tables };
}
