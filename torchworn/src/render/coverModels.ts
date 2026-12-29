import * as THREE from 'three';
import { sharedPbrMat } from './assetPipeline';
import { BevelBox, lathe, limb, part, sharedMat, SmoothCylinder, SmoothSphere, SmoothTorus, type V3 } from './modelKit';
import { cachedModel } from './mergeParts';
import { mergeStaticParts } from './models';

/**
 * Cover, elevation and flora tiles (crate, pillar, brazier, mirror, ledge, basin, fungus, puff-shroom). These were single
 * boxes, cylinders and spheres in one flat colour. Every material is shared and the parts merge per material, so each
 * prop costs two to four draw calls however many planks it has. `seed` varies the look from tile to tile, among a few
 * variants that are built once: nailing a crate together takes 10 ms, and a storeroom has a dozen.
 */
const VARIANTS = 6;

/** Height of a ledge's top: actors stand on it (scene.ts groundYAt). */
export const LEDGE_TOP = 0.17;

/** Masonry for the stone props: the scene passes the region's own, so a ledge matches the walls it leans on. */
export interface StoneMats {
  light: THREE.Material;
  dark: THREE.Material;
}

const defaultStone = (): StoneMats => ({
  light: sharedPbrMat('cover_stone', 'stone', 0x8a8a86, { roughness: 0.92 }),
  dark: sharedPbrMat('cover_stone_dark', 'stone', 0x5b5d60, { roughness: 0.96 }),
});
const iron = () => sharedPbrMat('cover_iron', 'metal', 0x4b525c, { metalness: 0.7, roughness: 0.46 });
const moss = () => sharedMat('cover_moss', () => new THREE.MeshStandardMaterial({ color: 0x4a5f34, roughness: 1 }));

/** Repeatable 0..1 noise for a tile's small differences. */
function noise(seed: number): (i: number) => number {
  return (i) => {
    const v = Math.sin((seed + 1) * 12.9898 + i * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
}

/** The variant for this tile, in the stone of this region. */
function variant(name: string, seed: number, build: (seed: number) => THREE.Group, stone?: StoneMats): THREE.Group {
  const rnd = noise(seed);
  const v = Math.floor(rnd(97) * VARIANTS);
  const g = cachedModel(`cover:${name}:${v}`, () => build(v));
  if (stone) {
    const own = defaultStone();
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.material === own.light) mesh.material = stone.light;
      else if (mesh.material === own.dark) mesh.material = stone.dark;
    });
  }
  // a quarter turn or more apart, two of the same variant look like two
  g.rotation.y = Math.floor(rnd(98) * 4) * (Math.PI / 2);
  return g;
}

/** A nailed plank crate: slatted sides with a cross brace, corner posts, iron corner straps and a boarded lid. */
export function createCrateMesh(seed = 0, mimic = false): THREE.Group {
  const g = variant(mimic ? 'crate:mimic' : 'crate', seed, (v) => buildCrate(v, mimic));
  g.rotation.y += (noise(seed)(99) - 0.5) * 0.24;
  return g;
}

function buildCrate(seed: number, mimic: boolean): THREE.Group {
  const g = new THREE.Group();
  const rnd = noise(seed);
  // greyed, weathered timber: a saturated brown turns red under torchlight
  const wood = sharedPbrMat('crate_wood', 'wood', 0x87704f, { roughness: 0.9 });
  const pale = sharedPbrMat('crate_wood_pale', 'wood', 0xa08a66, { roughness: 0.88 });
  const frame = sharedPbrMat('crate_wood_dark', 'wood', 0x57452f, { roughness: 0.93 });
  const gap = sharedMat('crate_gap', () => new THREE.MeshStandardMaterial({ color: 0x15100b, roughness: 1 }));
  const metal = iron();
  const W = 0.7;
  const H = 0.62;
  const h = W / 2;

  g.add(part(new THREE.BoxGeometry(W - 0.07, H - 0.06, W - 0.07), gap, [0, H / 2 + 0.02, 0]));
  for (let s = 0; s < 4; s++) {
    const a = (s * Math.PI) / 2;
    const side = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rz = 0) => {
      g.add(part(geo, mat, [Math.cos(a) * x + Math.sin(a) * z, y, -Math.sin(a) * x + Math.cos(a) * z], [0, a, rz]));
    };
    for (let i = 0; i < 4; i++) {
      const k = s * 4 + i;
      const plankH = 0.112 + rnd(k) * 0.012;
      side(new BevelBox(W - 0.08, plankH, 0.03), rnd(k + 20) > 0.6 ? pale : wood, 0, 0.12 + i * 0.132, h - 0.03, (rnd(k + 40) - 0.5) * 0.02);
    }
    // top and bottom rails, one diagonal brace, a nail at each end of it
    for (const y of [0.075, H - 0.035]) side(new BevelBox(W - 0.1, 0.075, 0.035), frame, 0, y, h - 0.008);
    const tilt = Math.atan2(H - 0.22, W - 0.2) * (s % 2 ? 1 : -1);
    side(new BevelBox(Math.hypot(H - 0.22, W - 0.2), 0.07, 0.024), frame, 0, H / 2 + 0.02, h - 0.004, tilt);
    for (const e of [-1, 1]) side(new SmoothSphere(0.013, 8, 6), metal, e * 0.21, H / 2 + 0.02 + e * Math.tan(tilt) * 0.21, h + 0.009);
    // corner post with iron angles top and bottom
    side(new BevelBox(0.085, H + 0.01, 0.085), frame, h - 0.03, H / 2 + 0.01, h - 0.03);
    for (const y of [0.075, H - 0.05]) side(new BevelBox(0.1, 0.1, 0.1), metal, h - 0.03, y, h - 0.03);
  }
  // the boarded lid sits proud of the sides, each board a little askew
  for (let i = 0; i < 5; i++) {
    g.add(part(new BevelBox(0.142, 0.035, W + 0.02), rnd(i + 60) > 0.5 ? pale : wood, [(i - 2) * 0.146, H + 0.032 + rnd(i + 70) * 0.006, 0], [0, (rnd(i + 80) - 0.5) * 0.03, 0]));
  }
  for (const z of [-0.22, 0.22]) {
    g.add(part(new BevelBox(W, 0.026, 0.08), frame, [0, H + 0.06, z]));
    for (let i = 0; i < 5; i++) g.add(part(new SmoothSphere(0.012, 8, 6), metal, [(i - 2) * 0.146, H + 0.074, z]));
  }
  if (mimic) {
    // the tell on a disguised mimic: a thin crimson seam under the lid
    const seam = sharedMat('crate_mimic_seam', () => new THREE.MeshStandardMaterial({ color: 0x5c0f0f, emissive: 0x9f1616, emissiveIntensity: 0.75, roughness: 0.4 }));
    g.add(part(new THREE.BoxGeometry(W - 0.02, 0.014, W - 0.02), seam, [0, H + 0.01, 0]));
  }
  mergeStaticParts(g);
  return g;
}

/** A fluted stone column on a square plinth, with a chipped capital and rubble at its foot. */
export function createPillarMesh(seed = 0, stone: StoneMats = defaultStone()): THREE.Group {
  return variant('pillar', seed, buildPillar, stone);
}

function buildPillar(seed: number): THREE.Group {
  const g = new THREE.Group();
  const stone = defaultStone();
  const rnd = noise(seed);
  g.add(part(new BevelBox(0.74, 0.1, 0.74), stone.dark, [0, 0.05, 0]));
  g.add(part(new BevelBox(0.64, 0.07, 0.64), stone.light, [0, 0.135, 0]));
  g.add(part(new SmoothTorus(0.245, 0.04, 8, 24), stone.light, [0, 0.2, 0], [Math.PI / 2, 0, 0]));

  // twelve flutes: every other column of vertices is pulled in
  const shaft = new THREE.CylinderGeometry(0.215, 0.245, 0.74, 48, 4);
  const pos = shaft.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const k = 1 - 0.05 * (1 + Math.cos(Math.atan2(z, x) * 12));
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  shaft.computeVertexNormals();
  g.add(part(shaft, stone.light, [0, 0.57, 0]));
  // the joint between the two drums the shaft is stacked from
  g.add(part(new SmoothCylinder(0.226, 0.23, 0.018, 24), stone.dark, [0, 0.5 + rnd(1) * 0.12, 0]));

  g.add(part(new SmoothTorus(0.215, 0.026, 8, 24), stone.dark, [0, 0.93, 0], [Math.PI / 2, 0, 0]));
  g.add(part(lathe([[0.2, 0], [0.22, 0.03], [0.29, 0.08], [0.3, 0.1], [0, 0.1]], 24), stone.light, [0, 0.935, 0]));
  g.add(part(new BevelBox(0.64, 0.085, 0.64), stone.light, [0, 1.075, 0], [0, (rnd(2) - 0.5) * 0.06, 0]));
  for (let i = 0; i < 4; i++) {
    const a = rnd(i + 10) * Math.PI * 2;
    const r = 0.36 + rnd(i + 20) * 0.08;
    g.add(part(new THREE.DodecahedronGeometry(0.03 + rnd(i + 30) * 0.035, 0), i % 2 ? stone.dark : stone.light, [Math.cos(a) * r, 0.025, Math.sin(a) * r], [a, a * 2, 0]));
  }
  mergeStaticParts(g);
  return g;
}

/** Where a brazier's flames stand. */
export const BRAZIER_FIRE_Y = 0.56;

/** A wrought-iron fire bowl on three splayed legs, heaped with glowing coals. The scene adds the flames. */
export function createBrazierMesh(seed = 0): THREE.Group {
  return variant('brazier', seed, buildBrazier);
}

function buildBrazier(seed: number): THREE.Group {
  const g = new THREE.Group();
  const rnd = noise(seed);
  const metal = iron();
  const coal = sharedMat('brazier_coal', () => new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }));
  const hot = sharedMat('brazier_hot', () => new THREE.MeshStandardMaterial({ color: 0xd9480f, emissive: 0xf5630f, emissiveIntensity: 1.3, roughness: 0.8 }));
  // open bowl: outside up to the lip, then down the inside
  g.add(part(lathe([[0, 0], [0.1, 0.01], [0.2, 0.06], [0.27, 0.15], [0.29, 0.2], [0.265, 0.2], [0.24, 0.14], [0, 0.1]], 28), metal, [0, 0.36, 0]));
  g.add(part(new SmoothTorus(0.28, 0.018, 8, 28), metal, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const at = (r: number, y: number): V3 => [Math.cos(a) * r, y, Math.sin(a) * r];
    g.add(limb(metal, at(0.3, 0.02), at(0.15, 0.26), 0.02, 0.022));
    g.add(limb(metal, at(0.15, 0.26), at(0.27, 0.5), 0.022, 0.018));
    g.add(part(new SmoothSphere(0.034, 12, 8), metal, at(0.3, 0.03)));
    g.add(part(new SmoothSphere(0.028, 12, 8), metal, at(0.292, 0.58)));
  }
  g.add(part(new SmoothTorus(0.17, 0.013, 8, 24), metal, [0, 0.24, 0], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    const r = 0.055 * Math.sqrt(i);
    const size = 0.045 + rnd(i) * 0.02;
    g.add(part(new THREE.DodecahedronGeometry(size, 0), i % 3 === 0 ? coal : hot, [Math.cos(a) * r, 0.575 - r * 0.22, Math.sin(a) * r], [a, i, 0]));
  }
  mergeStaticParts(g);
  return g;
}

/** An eight-sided column of polished silver panes held in a bronze frame. */
export function createMirrorMesh(stone: StoneMats = defaultStone()): THREE.Group {
  const g = new THREE.Group();
  const bronze = sharedPbrMat('mirror_bronze', 'metal', 0x94703a, { metalness: 0.76, roughness: 0.36 });
  const glass = sharedMat('mirror_glass', () => new THREE.MeshStandardMaterial({
    color: 0xcfdde8, metalness: 0.9, roughness: 0.1, emissive: 0x7dd3fc, emissiveIntensity: 0.14,
  }));
  g.add(part(new BevelBox(0.68, 0.1, 0.68), stone.dark, [0, 0.05, 0]));
  g.add(part(new THREE.CylinderGeometry(0.29, 0.33, 0.08, 8), stone.light, [0, 0.14, 0], [0, Math.PI / 8, 0]));
  const paneGeo = new THREE.CylinderGeometry(0.235, 0.235, 0.84, 8, 1).toNonIndexed();
  paneGeo.computeVertexNormals();
  g.add(part(paneGeo, glass, [0, 0.6, 0], [0, Math.PI / 8, 0]));
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    g.add(part(new BevelBox(0.034, 0.86, 0.034), bronze, [Math.cos(a) * 0.237, 0.6, Math.sin(a) * 0.237], [0, -a, 0]));
  }
  for (const y of [0.2, 0.6, 1.02]) {
    const r = y === 0.6 ? 0.245 : 0.27;
    g.add(part(new THREE.CylinderGeometry(r, r, y === 0.6 ? 0.03 : 0.055, 8), bronze, [0, y, 0], [0, Math.PI / 8, 0]));
  }
  g.add(part(lathe([[0.24, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.13], [0, 0.13]], 24), bronze, [0, 1.045, 0]));
  g.add(part(new SmoothSphere(0.055, 14, 10), glass, [0, 1.21, 0]));
  mergeStaticParts(g);
  return g;
}

/** A low step of worn flagstones over a course of blocks, chipped along the edge, with moss in the joints. */
export function createLedgeMesh(seed = 0, stone: StoneMats = defaultStone()): THREE.Group {
  return variant('ledge', seed, buildLedge, stone);
}

function buildLedge(seed: number): THREE.Group {
  const g = new THREE.Group();
  const stone = defaultStone();
  const rnd = noise(seed);
  const top = 0.055;
  // block course: two rows of blocks with the joint staggered
  for (const z of [-0.24, 0.24]) {
    const cut = (z < 0 ? -0.12 : 0.14) + (rnd(z < 0 ? 1 : 2) - 0.5) * 0.12;
    for (const [x0, x1] of [[-0.46, cut - 0.008], [cut + 0.008, 0.46]]) {
      g.add(part(new BevelBox(x1 - x0, LEDGE_TOP - top, 0.44), stone.dark, [(x0 + x1) / 2, (LEDGE_TOP - top) / 2, z]));
    }
  }
  // flagstones on top overhang the course a little: one long slab and two short, turned by the seed
  const flags = new THREE.Group();
  const split = (rnd(3) - 0.5) * 0.2;
  const flag = (x0: number, x1: number, z0: number, z1: number, i: number) => {
    const drop = rnd(i + 10) * 0.01;
    flags.add(part(new BevelBox(x1 - x0 - 0.014, top, z1 - z0 - 0.014), rnd(i + 20) > 0.7 ? stone.dark : stone.light,
      [(x0 + x1) / 2, LEDGE_TOP - top / 2 - drop, (z0 + z1) / 2], [(rnd(i + 30) - 0.5) * 0.014, 0, (rnd(i + 40) - 0.5) * 0.014]));
  };
  flag(-0.485, 0.485, -0.485, -0.02, 0);
  flag(-0.485, split, -0.02, 0.485, 1);
  flag(split, 0.485, -0.02, 0.485, 2);
  mergeStaticParts(flags);
  flags.rotation.y = Math.floor(rnd(4) * 4) * (Math.PI / 2);
  g.add(flags);
  // chips fallen from the edge, moss where it meets the floor
  for (let i = 0; i < 6; i++) {
    const a = rnd(i + 50) * Math.PI * 2;
    const reach = 0.47 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    const p: V3 = [Math.cos(a) * reach, 0.02, Math.sin(a) * reach];
    if (i < 3) g.add(part(new THREE.DodecahedronGeometry(0.026 + rnd(i + 60) * 0.022, 0), stone.light, p, [a, i, 0]));
    else g.add(part(new SmoothSphere(0.07 + rnd(i + 60) * 0.03, 10, 6), moss(), p, [0, a, 0], [1.2, 0.35, 0.9]));
  }
  mergeStaticParts(g);
  return g;
}

/** A shallow stone-ringed basin of dark water, flush enough to walk through. */
export function createBasinMesh(seed = 0, stone: StoneMats = defaultStone()): THREE.Group {
  return variant('basin', seed, buildBasin, stone);
}

function buildBasin(seed: number): THREE.Group {
  const g = new THREE.Group();
  const stone = defaultStone();
  const rnd = noise(seed);
  const water = sharedMat('basin_water', () => new THREE.MeshStandardMaterial({ color: 0x1b3d49, roughness: 0.12, metalness: 0.25 }));
  const deep = sharedMat('basin_deep', () => new THREE.MeshBasicMaterial({ color: 0x050b0f, transparent: true, opacity: 0.55, depthWrite: false }));
  g.add(part(new THREE.CircleGeometry(0.37, 32), water, [0, 0.014, 0], [-Math.PI / 2, 0, 0]));
  g.add(part(new THREE.CircleGeometry(0.23, 28), deep, [0, 0.018, 0], [-Math.PI / 2, 0, 0]));
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 0.21 + rnd(i) * 0.025;
    g.add(part(new BevelBox(w, 0.05 + rnd(i + 20) * 0.014, 0.1), rnd(i + 40) > 0.65 ? stone.dark : stone.light, [Math.sin(a) * 0.405, 0.022, Math.cos(a) * 0.405], [0, a + (rnd(i + 60) - 0.5) * 0.08, 0]));
  }
  for (let i = 0; i < 3; i++) {
    const a = rnd(i + 80) * Math.PI * 2;
    g.add(part(new SmoothSphere(0.05, 10, 6), moss(), [Math.cos(a) * 0.4, 0.045, Math.sin(a) * 0.4], [0, a, 0], [1.4, 0.35, 0.9]));
  }
  mergeStaticParts(g);
  return g;
}

/** One mushroom: a bent stem under a domed cap with a gilled underside. */
function mushroom(g: THREE.Group, cap: THREE.Material, stem: THREE.Material, x: number, z: number, h: number, r: number, lean: number): void {
  const tx = x + Math.cos(lean) * h * 0.18;
  const tz = z + Math.sin(lean) * h * 0.18;
  g.add(limb(stem, [x, 0, z], [tx, h, tz], r * 0.3, r * 0.2, 8));
  const tilt: V3 = [Math.sin(lean) * 0.22, 0, -Math.cos(lean) * 0.22];
  g.add(part(lathe([[r * 0.2, 0], [r * 0.92, -r * 0.1], [r, 0], [r * 0.88, r * 0.32], [r * 0.5, r * 0.6], [0, r * 0.7]], 16), cap, [tx, h, tz], tilt));
}

/** Glowing cave fungus: a clump of slender blue caps. */
export function createFungusMesh(seed = 0): THREE.Group {
  return variant('fungus', seed, buildFungus);
}

function buildFungus(seed: number): THREE.Group {
  const g = new THREE.Group();
  const rnd = noise(seed);
  const cap = sharedMat('fungus_cap', () => new THREE.MeshStandardMaterial({ color: 0x3aa9bd, emissive: 0x22d3ee, emissiveIntensity: 0.62, roughness: 0.5 }));
  const stem = sharedMat('fungus_stem', () => new THREE.MeshStandardMaterial({ color: 0xa9c9c6, emissive: 0x155e75, emissiveIntensity: 0.4, roughness: 0.8 }));
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + seed;
    const r = 0.075 * Math.sqrt(i);
    mushroom(g, cap, stem, Math.cos(a) * r, Math.sin(a) * r, 0.24 - i * 0.024 + rnd(i) * 0.05, 0.085 - i * 0.006 + rnd(i + 9) * 0.015, a);
  }
  for (let i = 0; i < 3; i++) g.add(part(new SmoothSphere(0.09, 10, 6), moss(), [Math.cos(i * 2.1 + seed) * 0.12, 0.008, Math.sin(i * 2.1 + seed) * 0.12], undefined, [1.3, 0.3, 1]));
  mergeStaticParts(g);
  return g;
}

/** Puff-shrooms: swollen, warty spore sacs with a dark vent on top, ready to burst. */
export function createPuffShroomMesh(seed = 0): THREE.Group {
  return variant('puff', seed, buildPuffShroom);
}

function buildPuffShroom(seed: number): THREE.Group {
  const g = new THREE.Group();
  const rnd = noise(seed);
  const sac = sharedMat('puff_sac', () => new THREE.MeshStandardMaterial({ color: 0xd9c48a, emissive: 0xb98518, emissiveIntensity: 0.26, roughness: 0.75 }));
  const wart = sharedMat('puff_wart', () => new THREE.MeshStandardMaterial({ color: 0x8f6b34, roughness: 0.9 }));
  const vent = sharedMat('puff_vent', () => new THREE.MeshStandardMaterial({ color: 0x2f2110, roughness: 1 }));
  const spots: [number, number, number][] = [[0, 0, 0.17], [0.2, 0.09, 0.105], [-0.14, 0.17, 0.09], [0.04, -0.2, 0.075]];
  for (const [i, [x, z, r0]] of spots.entries()) {
    const r = r0 * (0.92 + rnd(i) * 0.16);
    g.add(part(lathe([[0, 0], [r * 0.45, 0], [r * 0.6, r * 0.25], [r, r * 0.85], [r * 0.9, r * 1.35], [r * 0.5, r * 1.7], [r * 0.2, r * 1.76]], 20), sac, [x, 0, z]));
    g.add(part(new SmoothCylinder(r * 0.24, r * 0.2, r * 0.1, 12), vent, [x, r * 1.75, z]));
    const n = r0 > 0.1 ? 9 : 5;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i;
      const up = k % 2 ? 1.3 : 0.95;
      const rr = r * (k % 2 ? 0.9 : 0.98);
      g.add(part(new SmoothSphere(r * 0.12, 8, 6), wart, [x + Math.cos(a) * rr, r * up, z + Math.sin(a) * rr]));
    }
  }
  mergeStaticParts(g);
  return g;
}
