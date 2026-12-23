import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { RegionId } from '../core/types';
import { sharedPbrMat } from './assetPipeline';
import { sharedMat, type V3 } from './modelKit';

/**
 * Doors and wall niches. A door used to be 22 separate boxes, tubes and rings (26 when locked), each its own draw call.
 *
 * Construction (the wall runs along x, the floor is y = 0, the leaf hangs on the -x side):
 * - a stone frame: two jambs of stacked blocks on plinths, under a flat arch of five wedges with a proud keystone
 * - a plank leaf: five uneven boards on two battens and a brace, iron straps and studs through both faces, a ring pull
 * - locked: a cross-bar and a brass padlock. Boss exit: darker timber, a third strap, wider bands and a red seal
 * Every geometry is baked once per look, merged per material and shared, so a door costs three draw calls (four when
 * locked) and building one only makes a few meshes. The leaf is a group on the hinge axis; the scene turns it.
 */

export type DoorKind = 'wood' | 'locked' | 'boss';

/** The leaf's hinge line, measured from the doorway's centre along the wall. */
export const DOOR_HINGE_X = -0.44;
/** How far an open door turns. */
export const DOOR_SWING = Math.PI * 0.48;
/** Looks per kind: the boards, tilts and stone joints differ from door to door. */
export const DOOR_VARIANTS = 3;

const LEAF_H = 1.02;
const LEAF_W = 0.86;

/** Repeatable 0..1 noise. */
function noise(seed: number): (i: number) => number {
  return (i) => {
    const v = Math.sin((seed + 1) * 12.9898 + i * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
}

/**
 * A box with cut corners in 44 triangles (a rounded box takes 108), flat shaded, UVs laid on by the way each face
 * points so a stone or grain texture keeps its scale. `taper` narrows (or widens) the bottom, for arch wedges.
 */
export function cutBox(w: number, h: number, d: number, cut = Math.min(w, h, d) * 0.2, taper = 1, uvSeed = 0): THREE.BufferGeometry {
  const a: V3 = [w / 2, h / 2, d / 2];
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const p = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Vector3();
  const face = (pts: V3[]) => {
    const v = pts.map(([x, y, z]) => new THREE.Vector3(x * (1 + (taper - 1) * (0.5 - y / h)), y, z));
    c.set(0, 0, 0);
    for (const k of v) c.add(k);
    n.crossVectors(p.subVectors(v[1], v[0]), q.subVectors(v[2], v[0])).normalize();
    if (n.dot(c) < 0) {
      v.reverse();
      n.negate();
    }
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let i = 1; i < v.length - 1; i++) {
      for (const k of [v[0], v[i], v[i + 1]]) {
        pos.push(k.x, k.y, k.z);
        nor.push(n.x, n.y, n.z);
        // grain runs along v (upright) on the faces, so boards and jambs read as cut lengthwise
        if (ay > ax && ay > az) uv.push(k.x + uvSeed * 0.37, k.z + uvSeed * 0.61);
        else if (ax > az) uv.push(k.z + uvSeed * 0.37, k.y + uvSeed * 0.61);
        else uv.push(k.x + uvSeed * 0.37, k.y + uvSeed * 0.61);
      }
    }
  };
  const at = (axis: number, s: number, i: number, j: number): V3 => {
    // a point of the face on `axis`: out at full extent there, pulled in by the cut on the other two
    const v: V3 = [0, 0, 0];
    v[axis] = s * a[axis];
    v[(axis + 1) % 3] = i * (a[(axis + 1) % 3] - cut);
    v[(axis + 2) % 3] = j * (a[(axis + 2) % 3] - cut);
    return v;
  };
  for (let ax = 0; ax < 3; ax++) {
    for (const s of [-1, 1]) {
      face([at(ax, s, -1, -1), at(ax, s, 1, -1), at(ax, s, 1, 1), at(ax, s, -1, 1)]);
      // the bevel between this face and the next axis' face
      for (const t of [-1, 1]) face([at(ax, s, t, -1), at(ax, s, t, 1), at((ax + 1) % 3, t, 1, s), at((ax + 1) % 3, t, -1, s)]);
    }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) face([at(0, x, y, z), at(1, y, z, x), at(2, z, x, y)]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/** Collects placed parts and bakes them into one shared geometry. */
class Bake {
  private parts: THREE.BufferGeometry[] = [];
  add(geo: THREE.BufferGeometry, at: V3, rot: V3 = [0, 0, 0]): this {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...at));
    this.parts.push(g);
    return this;
  }
  /** Tint everything added since the last call (for materials with vertex colours). */
  tint(from: number, hex: number): this {
    const c = new THREE.Color(hex);
    for (const g of this.parts.slice(from)) {
      const n = g.attributes.position.count;
      const col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(col, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    return this;
  }
  get count(): number {
    return this.parts.length;
  }
  done(): THREE.BufferGeometry {
    const out = mergeGeometries(this.parts, false)!;
    out.userData.shared = true; // one door's removal must not free another's geometry
    out.userData.parts = this.parts.length;
    for (const g of this.parts) g.dispose();
    return out;
  }
}

interface DoorGeos {
  frame: THREE.BufferGeometry;
  wood: THREE.BufferGeometry;
  iron: THREE.BufferGeometry;
  /** padlock or seal */
  lock: THREE.BufferGeometry | null;
}

function bakeFrame(rnd: (i: number) => number, boss: boolean): THREE.BufferGeometry {
  const b = new Bake();
  const deep = boss ? 0.33 : 0.29;
  for (const s of [-1, 1]) {
    b.add(cutBox(0.18, 0.13, deep + 0.05, 0.02, 1, s + 2), [s * 0.455, 0.065, 0]);
    // three blocks of uneven height, every other one a little wider, like quoins
    let y = 0.13;
    const cuts = [0.3 + rnd(s + 3) * 0.05, 0.3 + rnd(s + 7) * 0.05];
    const hs = [cuts[0], cuts[1], 0.93 - cuts[0] - cuts[1]];
    hs.forEach((h, i) => {
      b.add(cutBox(0.13 + (i % 2) * 0.018, h - 0.008, deep - (i % 2 ? 0 : 0.02), 0.016, 1, i + s * 5 + 9), [s * (0.47 - (i % 2) * 0.004), y + h / 2, 0]);
      y += h;
    });
  }
  // a flat arch: wedges leaning out from the keystone, on a hidden core that closes the joints
  b.add(new THREE.BoxGeometry(1.02, 0.13, deep - 0.05), [0, 1.135, 0]);
  for (const i of [-2, -1, 1, 2]) {
    b.add(cutBox(0.205, 0.18, deep, 0.016, 0.9, i + 20), [i * 0.205 + Math.sign(i) * 0.012, 1.145 + rnd(i + 30) * 0.006, 0], [0, 0, -i * 0.055]);
  }
  b.add(cutBox(0.17, 0.25, deep + 0.05, 0.02, 0.76, 31), [0, 1.165, 0]);
  return b.done();
}

function bakeDoor(kind: DoorKind, variant: number): DoorGeos {
  const rnd = noise(variant * 17 + (kind === 'boss' ? 5 : kind === 'locked' ? 11 : 0));
  const boss = kind === 'boss';
  const wood = new Bake();
  const iron = new Bake();
  const mid = LEAF_H / 2 + 0.02;
  const cx = 0.44; // the leaf's middle, from the hinge

  // boards: uneven widths and feet, on a thin core so no light shows through the joints
  wood.add(new THREE.BoxGeometry(LEAF_W - 0.02, LEAF_H - 0.03, 0.03), [cx, mid, 0]);
  const ws = Array.from({ length: 5 }, (_, i) => 1 + (rnd(i) - 0.5) * 0.36);
  const sum = ws.reduce((a, v) => a + v, 0);
  let x = cx - LEAF_W / 2;
  ws.forEach((v, i) => {
    const w = (v / sum) * LEAF_W;
    const short = rnd(i + 10) * 0.022;
    wood.add(cutBox(w - 0.008, LEAF_H - short, 0.074 + rnd(i + 20) * 0.012, 0.012, 1, i * 3 + variant), [x + w / 2, mid + short / 2, 0]);
    x += w;
  });
  // battens and a brace, standing proud on both faces
  for (const y of [0.16, 0.9]) wood.add(cutBox(LEAF_W - 0.05, 0.085, 0.118, 0.012, 1, y * 10), [cx, y, 0], [0, 0, (rnd(y * 50) - 0.5) * 0.012]);
  const rise = 0.58, run = LEAF_W - 0.16;
  wood.add(cutBox(Math.hypot(rise, run), 0.07, 0.106, 0.012, 1, 40), [cx, 0.53, 0], [0, 0, Math.atan2(rise, run)]);

  // straps run from the hinge knuckle and end in a point; a stud on each side of the leaf
  const straps = boss ? [0.27, 0.53, 0.79] : [0.29, 0.77];
  const sw = boss ? 0.085 : 0.06;
  for (const y of straps) {
    iron.add(cutBox(0.68, sw, 0.132, 0.008), [0.36, y, 0]);
    iron.add(cutBox(sw * 0.95, sw * 0.95, 0.13, 0.008), [0.71, y, 0], [0, 0, Math.PI / 4]);
    iron.add(new THREE.CylinderGeometry(0.026, 0.026, sw + 0.05, 6), [0, y, 0.04]);
    for (const sx of [0.14, 0.38, 0.62]) {
      for (const f of [-1, 1]) iron.add(new THREE.ConeGeometry(0.021, 0.018, 4), [sx, y, f * 0.073], [(f * Math.PI) / 2, 0, 0]);
    }
  }
  // ring pull on a plate, both faces (a locked door has its padlock there instead)
  iron.add(cutBox(0.085, 0.16, 0.128, 0.01), [0.77, 0.53, 0]);
  if (kind === 'wood') for (const f of [-1, 1]) iron.add(new THREE.TorusGeometry(0.044, 0.01, 5, 10), [0.77, 0.5, f * 0.078], [f * -0.16, 0, 0]);

  let lock: Bake | null = null;
  if (kind === 'locked') {
    // the cross-bar and padlock have to read at default zoom in a dark room (#2699)
    iron.add(cutBox(0.84, 0.07, 0.17, 0.01), [cx, 0.53, 0]);
    for (const f of [-1, 1]) iron.add(new THREE.TorusGeometry(0.05, 0.013, 5, 6, Math.PI), [cx, 0.55, f * 0.105]);
    lock = new Bake();
    lock.add(cutBox(0.165, 0.15, 0.26, 0.022), [cx, 0.475, 0]);
    for (const f of [-1, 1]) iron.add(new THREE.BoxGeometry(0.034, 0.062, 0.012), [cx, 0.468, f * 0.132]);
  } else if (boss) {
    iron.add(cutBox(0.07, LEAF_H - 0.06, 0.126, 0.01), [cx, mid, 0]);
    lock = new Bake();
    for (const f of [-1, 1]) {
      iron.add(new THREE.CylinderGeometry(0.18, 0.2, 0.03, 8), [cx, 0.53, f * 0.078], [(f * Math.PI) / 2, 0, 0]);
      lock.add(new THREE.OctahedronGeometry(0.115, 0).scale(1, 1.3, 0.4), [cx, 0.53, f * 0.1]);
    }
  }
  return { frame: bakeFrame(rnd, boss), wood: wood.done(), iron: iron.done(), lock: lock?.done() ?? null };
}

const BAKED = new Map<string, DoorGeos>();

/** What each region has done to its doorways: one small extra mesh on the frame, both faces. */
function bakeDressing(region: RegionId, variant: number): THREE.BufferGeometry {
  const rnd = noise(variant * 23 + 3);
  const b = new Bake();
  for (const f of [-1, 1]) {
    const z = f * 0.145;
    if (region === 'sewers') {
      // moss hanging off the arch and creeping up the plinths
      for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.035 + rnd(i) * 0.02, 0.1 + rnd(i + 9) * 0.12, 5, 1, true), [-0.42 + i * 0.2 + rnd(i + 4) * 0.06, 1.05, z], [Math.PI, 0, 0]);
      for (const s of [-1, 1]) b.add(new THREE.IcosahedronGeometry(0.08, 0).scale(1, 0.6, 0.6), [s * 0.45, 0.13, f * 0.165]);
    } else if (region === 'prison') {
      // rusted staples in the jambs, and a length of chain
      for (const s of [-1, 1]) for (const y of [0.36, 0.82]) b.add(new THREE.BoxGeometry(0.15, 0.045, 0.03), [s * 0.465, y, f * 0.15]);
      for (let i = 0; i < 2; i++) b.add(new THREE.TorusGeometry(0.034, 0.01, 3, 4), [0.465, 0.77 - i * 0.055, f * 0.175], [0, i % 2 ? Math.PI / 2 : 0, 0]);
    } else if (region === 'caves') {
      // crystals grown out of the joints
      const at: V3[] = [[-0.47, 0.2, 0], [0.46, 0.9, 0], [0.3, 1.2, 0]];
      at.forEach(([x, y], i) => {
        for (let k = -1; k <= 1; k++) b.add(new THREE.OctahedronGeometry(0.035, 0).scale(0.8, 2.1 - Math.abs(k) * 0.7 + rnd(i * 3 + k + 5) * 0.4, 0.8), [x + k * 0.035, y + 0.03, f * 0.15], [f * 0.5, 0, -k * 0.45]);
      });
    } else if (region === 'metropolis') {
      // a gilded band round each jamb and a boss on the keystone
      for (const s of [-1, 1]) for (const y of [0.17, 0.98]) b.add(new THREE.BoxGeometry(0.17, 0.04, 0.03), [s * 0.465, y, f * 0.15]);
      b.add(new THREE.OctahedronGeometry(0.06, 0).scale(1, 1.2, 0.4), [0, 1.175, f * 0.175]);
    } else {
      // embers glowing in cracks through the basalt
      const cracks: [number, number, number][] = [[-0.47, 0.3, 0.3], [-0.45, 0.42, -0.5], [0.47, 0.62, -0.25], [0.45, 0.75, 0.55], [0.2, 1.15, 0.9]];
      cracks.forEach(([x, y, a], i) => b.add(new THREE.OctahedronGeometry(0.05, 0).scale(0.2, 1.5 + rnd(i) * 0.5, 0.2), [x, y, f * 0.146], [0, 0, a]));
    }
  }
  return b.done();
}

const DRESSINGS = new Map<string, THREE.BufferGeometry>();
const dressingMat = (region: RegionId): THREE.Material =>
  sharedMat(`door_dressing_${region}`, () => {
    if (region === 'sewers') return new THREE.MeshStandardMaterial({ color: 0x4d6b35, roughness: 1, flatShading: true });
    if (region === 'prison') return new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.85, metalness: 0.3 });
    if (region === 'caves') return new THREE.MeshStandardMaterial({ color: 0x8b7bf0, emissive: 0x5b45d8, emissiveIntensity: 0.55, roughness: 0.25, flatShading: true });
    if (region === 'metropolis') return new THREE.MeshStandardMaterial({ color: 0xd8a93f, roughness: 0.35, metalness: 0.6, emissive: 0x6b4a10, emissiveIntensity: 0.25 });
    return new THREE.MeshStandardMaterial({ color: 0xff7a2a, emissive: 0xff4a10, emissiveIntensity: 1.2, roughness: 0.6 });
  });

export interface DoorMesh {
  root: THREE.Group;
  /** Turn this about y: 0 shut, DOOR_SWING open. */
  hinge: THREE.Group;
}

/** A framed door at the origin, across the x axis. `stone` is the scene's own frame material, so it matches the walls. */
export function createDoorMesh(kind: DoorKind, seed = 0, stone?: THREE.Material, region?: RegionId): DoorMesh {
  const variant = ((Math.floor(seed) % DOOR_VARIANTS) + DOOR_VARIANTS) % DOOR_VARIANTS;
  const key = `${kind}${variant}`;
  let geos = BAKED.get(key);
  if (!geos) BAKED.set(key, (geos = bakeDoor(kind, variant)));
  const boss = kind === 'boss';
  const timber = boss
    ? sharedPbrMat('door_wood_boss', 'wood', 0x4a3c38, { roughness: 0.85 })
    : kind === 'locked'
      ? sharedPbrMat('door_wood_locked', 'wood', 0x7a5a3a, { roughness: 0.86 })
      : sharedPbrMat('door_wood', 'wood', 0x8f6d47, { roughness: 0.88 });
  const iron = sharedPbrMat('door_iron', 'metal', 0x565b63, { metalness: 0.62, roughness: 0.5 });

  const root = new THREE.Group();
  root.add(new THREE.Mesh(geos.frame, stone ?? sharedPbrMat('door_stone', 'stone', 0x8a8a86, { roughness: 0.92 })));
  if (region) {
    const dk = `${region}${variant}`;
    let g = DRESSINGS.get(dk);
    if (!g) DRESSINGS.set(dk, (g = bakeDressing(region, variant)));
    root.add(new THREE.Mesh(g, dressingMat(region)));
  }
  const hinge = new THREE.Group();
  hinge.position.x = DOOR_HINGE_X;
  hinge.add(new THREE.Mesh(geos.wood, timber), new THREE.Mesh(geos.iron, iron));
  if (geos.lock) {
    const mat = boss
      ? sharedMat('door_seal', () => new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 1.1, roughness: 0.3, flatShading: true }))
      : sharedMat('door_brass', () => new THREE.MeshStandardMaterial({ color: 0xe0ad48, emissive: 0xb45309, emissiveIntensity: 0.4, metalness: 0.55, roughness: 0.36 }));
    hinge.add(new THREE.Mesh(geos.lock, mat));
  }
  root.add(hinge);
  return { root, hinge };
}

/**
 * The niche in a wall face: a stone surround with an arched head and a sill around a dark recess. One geometry with
 * vertex colours, for the scene's instanced mesh. Centred on the opening. The scene sets it 2 cm into the wall, so the
 * recess has to stand further out than that (z > 0.02) or bricks show through the arch.
 */
export function createNicheGeometry(): THREE.BufferGeometry {
  const b = new Bake();
  b.add(new THREE.BoxGeometry(0.32, 0.46, 0.03), [0, 0.01, 0.02]).tint(0, 0x14171a);
  let from = b.count;
  for (const s of [-1, 1]) {
    b.add(cutBox(0.075, 0.23, 0.115, 0.012), [s * 0.192, -0.125, 0]);
    b.add(cutBox(0.085, 0.2, 0.115, 0.012), [s * 0.19, 0.095, 0]);
    b.add(cutBox(0.1, 0.15, 0.115, 0.012), [s * 0.142, 0.235, 0], [0, 0, s * 0.72]);
  }
  b.add(cutBox(0.11, 0.13, 0.135, 0.014, 0.8), [0, 0.285, 0]);
  b.add(cutBox(0.5, 0.075, 0.17, 0.014), [0, -0.265, 0.02]);
  b.tint(from, 0x8d9296);
  // something left on the sill: a candle stub in its wax
  from = b.count;
  b.add(new THREE.CylinderGeometry(0.022, 0.026, 0.11, 7), [0.06, -0.175, 0.07]);
  b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.018, 7), [0.06, -0.222, 0.06]);
  b.tint(from, 0xb9ad8c);
  const out = b.done();
  out.userData.shared = false; // the scene owns and frees this one
  return out;
}
