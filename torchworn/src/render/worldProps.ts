/**
 * World building, drawn: the landmarks and the storytelling scenes (core/worldPlaces.ts) built from the room-theme
 * kit's primitives, so they share its instanced meshes and materials (a whole floor of them costs a handful of draw
 * calls). Each part is tied to one tile: it shows once that tile is explored and dims when remembered, like every
 * other prop.
 *
 * Scene props are kept low, dull and unlit (bone, char, old wood): nothing here glints, bobs or glows the way an item
 * does, so remains never read as loot. A scene's reward lies among them as an ordinary item.
 */
import * as THREE from 'three';
import type { DungeonFloor } from '../core/types';
import type { PlacedLandmark, StoryProp } from '../core/worldPlaces';
import { REGIONAL_PROP } from './regionalProps';

/** What roomThemes' Kit offers (structural, so there is no import cycle). */
export interface PropKit {
  atPoint(px: number, pz: number, yaw: number, idx: number): unknown;
  put(geo: Geo, mat: Mat, hex: number, p: [number, number, number], s: [number, number, number] | number, r?: [number, number, number]): void;
  world(p: [number, number, number]): THREE.Vector3;
  readonly stone: number;
}
type Geo = 'box' | 'cyl' | 'ball' | 'rock' | 'ring' | 'cone' | 'slab';
type Mat = 'wood' | 'stone' | 'iron' | 'bone' | 'cloth' | 'wax' | 'dark' | 'clay' | 'glass' | 'glow';

export interface WorldGlow { x: number; y: number; z: number; idx: number; color: number; size: number; flick: number }
export interface WorldEmitter { kind: 'drip' | 'dust' | 'magic' | 'ember'; x: number; y: number; z: number; idx: number; color: number }

const K = {
  bone: 0xcfc4a6,
  boneOld: 0xa99d80,
  wood: 0x5e4129,
  woodOld: 0x4a3828,
  char: 0x1f1b18,
  ash: 0x55504a,
  iron: 0x464a50,
  bronze: 0x9a7438,
  gold: 0xc9a24a,
  cloth: 0x6b5f4b,
  clothDark: 0x463d32,
  chalk: 0xd8d3c4,
  wax: 0xcfc2a2,
  water: 0xbfe3ea,
  glassDark: 0x1a1d24,
  ember: 0xff7a2a,
  cyan: 0x8fe8ff,
};

function shade(hex: number, f: number): number {
  return new THREE.Color(hex).multiplyScalar(f).getHex();
}

/** A tiny deterministic jitter so repeated props are not identical. */
function jit(seed: number, k: number): number {
  const s = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// ---------------------------------------------------------------------------------------------------------------
// Storytelling scene props (local frame: origin on the tile, +z = facing)
// ---------------------------------------------------------------------------------------------------------------

function skull(k: PropKit, p: [number, number, number], s = 0.11, tilt = 0): void {
  const r: [number, number, number] = [tilt, 0, 0];
  const at = (x: number, y: number, z: number): [number, number, number] => offset(p, r, x * s, y * s, z * s);
  // Cranium, cheekbones and jaw give the head a readable silhouette even at dungeon scale.
  k.put('ball', 'bone', K.bone, p, [s * 1.15, s, s * 1.1], r);
  k.put('ball', 'bone', K.boneOld, at(0, -0.35, 0.25), [s * 0.78, s * 0.42, s * 0.76], r);
  for (const side of [-1, 1]) {
    k.put('ball', 'dark', K.char, at(side * 0.26, 0.02, 0.49), [s * 0.28, s * 0.3, s * 0.12], r);
    k.put('ball', 'bone', K.bone, at(side * 0.4, -0.22, 0.35), [s * 0.24, s * 0.18, s * 0.3], r);
  }
  k.put('ball', 'dark', K.char, at(0, -0.2, 0.51), [s * 0.14, s * 0.18, s * 0.1], r);
  k.put('slab', 'dark', K.char, at(0, -0.38, 0.52), [s * 0.46, s * 0.045, s * 0.06], r);
}

/** Transform a local detail with its parent pose, so lying and tilted remains stay assembled. */
function offset(p: [number, number, number], r: [number, number, number], x: number, y: number, z: number): [number, number, number] {
  const v = new THREE.Vector3(x, y, z).applyEuler(new THREE.Euler(...r));
  return [p[0] + v.x, p[1] + v.y, p[2] + v.z];
}

function ribs(k: PropKit, p: [number, number, number], r: [number, number, number]): void {
  // Open ribs, spine and sternum instead of a solid rectangular torso.
  k.put('cyl', 'bone', K.boneOld, offset(p, r, 0, 0, -0.035), [0.025, 0.22, 0.025], r);
  k.put('cyl', 'bone', K.bone, offset(p, r, 0, 0, 0.055), [0.018, 0.16, 0.018], r);
  const ringRotation = new THREE.Euler().setFromQuaternion(
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...r))
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)),
  );
  const rr: [number, number, number] = [ringRotation.x, ringRotation.y, ringRotation.z];
  for (let i = 0; i < 3; i++) {
    const y = 0.055 - i * 0.055;
    const width = 0.18 - i * 0.015;
    k.put('ring', 'bone', i === 1 ? K.boneOld : K.bone, offset(p, r, 0, y, 0.005), [width, 0.13, 0.13], rr);
  }
}

function limb(k: PropKit, a: [number, number, number], len: number, r: [number, number, number], hex = K.bone): void {
  k.put('cyl', 'bone', hex, a, [0.035, len, 0.035], r);
}

const PROP: Partial<Record<StoryProp['k'], (k: PropKit, seed: number, v: number) => void>> = {
  ...REGIONAL_PROP,
  grave_open(k, sd) {
    // a cut grave with its slab set aside, square to it: nobody was in a hurry
    k.put('box', 'stone', shade(k.stone, 0.85), [-0.24, 0.07, 0], [0.09, 0.14, 0.86]);
    k.put('box', 'stone', shade(k.stone, 0.85), [0.24, 0.07, 0], [0.09, 0.14, 0.86]);
    k.put('box', 'stone', shade(k.stone, 0.8), [0, 0.07, 0.4], [0.42, 0.14, 0.08]);
    k.put('box', 'stone', shade(k.stone, 0.8), [0, 0.07, -0.4], [0.42, 0.14, 0.08]);
    k.put('slab', 'dark', K.char, [0, 0.03, 0], [0.4, 0.02, 0.74]);
    k.put('slab', 'stone', k.stone, [0.37, 0.12, 0.02 + jit(sd, 1) * 0.04], [0.42, 0.05, 0.84], [0, 0, -0.5]);
  },
  shield(k, sd) {
    // upright, propped on a spear butt, face to the enemy
    k.put('cyl', 'iron', K.iron, [0, 0.32, 0], [0.52, 0.04, 0.52], [Math.PI / 2 - 0.14, 0, 0]);
    k.put('ball', 'iron', K.bronze, [0, 0.33, 0.035], [0.13, 0.13, 0.08]);
    k.put('ring', 'iron', K.bronze, [0, 0.32, 0.015], [0.5, 0.5, 0.5], [-0.14, 0, 0]);
    k.put('cyl', 'wood', K.woodOld, [0.1, 0.26, -0.18], [0.035, 0.66, 0.035], [0.7, 0, 0.1 + jit(sd, 1) * 0.2]);
  },
  machine(k, sd) {
    k.put('box', 'iron', K.iron, [0, 0.16, -0.12], [0.62, 0.3, 0.34]);
    k.put('cyl', 'iron', K.bronze, [-0.14, 0.42, -0.12], [0.2, 0.36, 0.2], [0, 0, 0.2]);
    k.put('ring', 'iron', K.iron, [0.22, 0.4, 0.0], [0.4, 0.4, 0.4], [0.3, 0.5, 0]);
    k.put('cyl', 'iron', K.bronze, [0.2, 0.05, 0.24], [0.06, 0.44, 0.06], [Math.PI / 2, 0, 1 + jit(sd, 1)]);
    k.put('box', 'iron', shade(K.iron, 0.7), [-0.24, 0.04, 0.22], [0.16, 0.05, 0.12], [0, jit(sd, 2) * 3, 0]);
  },
  candle_heap(k, sd) {
    for (let i = 0; i < 13; i++) {
      const a = jit(sd, i) * Math.PI * 2;
      const r = 0.05 + jit(sd, i + 20) * 0.27;
      const h = 0.05 + jit(sd, i + 40) * 0.1;
      k.put('cyl', 'wax', shade(K.wax, 0.7 + jit(sd, i + 60) * 0.3), [Math.cos(a) * r, h / 2 + (0.3 - r) * 0.25, Math.sin(a) * r], [0.05, h, 0.05], i % 4 === 0 ? [1.4, a, 0] : [0, 0, 0]);
    }
  },
  brazier_cold(k) {
    k.put('cyl', 'iron', K.iron, [0, 0.16, 0], [0.06, 0.3, 0.06]);
    k.put('cyl', 'iron', K.iron, [0, 0.02, 0], [0.24, 0.04, 0.24]);
    k.put('cyl', 'iron', shade(K.iron, 0.85), [0, 0.34, 0], [0.32, 0.12, 0.32]);
    k.put('ball', 'stone', 0x8d8064, [0, 0.39, 0], [0.27, 0.09, 0.27]);
  },
  portrait(k, sd) {
    // leaning back against the wall it fell from
    const t: [number, number, number] = [-0.2, 0, (jit(sd, 1) - 0.5) * 0.12];
    k.put('box', 'wood', K.gold, [0, 0.34, -0.3], [0.46, 0.62, 0.05], t);
    k.put('box', 'wood', shade(K.woodOld, 0.7), [0, 0.34, -0.272], [0.36, 0.52, 0.04], t);
    k.put('ball', 'wood', shade(K.wood, 1.35), [0, 0.4, -0.262], [0.16, 0.2, 0.03], t);
    k.put('box', 'cloth', 0x4b2f3a, [0, 0.2, -0.245], [0.26, 0.14, 0.03], t);
  },
  torch_stub(k, sd) {
    const y = jit(sd, 1) * 3;
    k.put('cyl', 'wood', K.woodOld, [0, 0.035, 0], [0.05, 0.2, 0.05], [Math.PI / 2, 0, y]);
    k.put('ball', 'dark', K.char, [Math.sin(-y) * 0.1, 0.04, Math.cos(y) * 0.1], [0.08, 0.07, 0.08]);
  },
  vigil_lamp(k, _sd, v) {
    // a lamp on a post; the notches are the thing to count (v is which of the four it is)
    k.put('cyl', 'stone', k.stone, [0, 0.03, 0], [0.28, 0.06, 0.28]);
    k.put('cyl', 'wood', K.wood, [0, 0.3, 0], [0.08, 0.52, 0.08]);
    k.put('cyl', 'iron', K.bronze, [0, 0.6, 0], [0.2, 0.08, 0.2]);
    k.put('ball', 'glow', 0xffc56b, [0, 0.69, 0], [0.07, 0.13, 0.07]);
    for (let i = 0; i <= v; i++) k.put('ring', 'bone', K.chalk, [0, 0.18 + i * 0.085, 0], [0.13, 0.13, 0.1], [Math.PI / 2, 0, 0]);
  },
  skeleton_sit(k, sd) {
    // slumped against something, head fallen to one side
    k.put('ball', 'bone', K.boneOld, [0, 0.07, -0.12], [0.18, 0.1, 0.14]);
    ribs(k, [0, 0.24, -0.16], [-0.35, 0, 0]);
    skull(k, [0.05, 0.44, -0.1], 0.1, 0.5 + jit(sd, 1) * 0.3);
    limb(k, [-0.07, 0.05, 0.08], 0.36, [Math.PI / 2, 0, 0.15]);
    limb(k, [0.07, 0.05, 0.08], 0.34, [Math.PI / 2, 0, -0.2]);
    limb(k, [-0.15, 0.16, -0.06], 0.26, [0.6, 0, 0.5]);
    limb(k, [0.16, 0.1, 0.0], 0.24, [1.2, 0, -0.4]);
  },
  skeleton_lie(k, sd) {
    skull(k, [0, 0.07, 0.36], 0.1, -1.2);
    ribs(k, [0, 0.07, 0.1], [-Math.PI / 2, 0, 0.2]);
    k.put('ball', 'bone', K.boneOld, [0, 0.05, -0.14], [0.17, 0.08, 0.12]);
    limb(k, [-0.08, 0.03, -0.36], 0.36, [Math.PI / 2, 0, 0.1 + jit(sd, 2) * 0.2]);
    limb(k, [0.08, 0.03, -0.34], 0.34, [Math.PI / 2, 0, -0.15]);
    limb(k, [-0.22, 0.03, 0.12], 0.28, [Math.PI / 2, 0, 0.9]);
    limb(k, [0.24, 0.03, 0.2], 0.26, [Math.PI / 2, 0, -1.3 + jit(sd, 3)]);
  },
  skeleton_kneel(k) {
    // kneeling, bowed so low the skull rests near the floor
    limb(k, [-0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]);
    limb(k, [0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]);
    k.put('ball', 'bone', K.boneOld, [0, 0.16, -0.18], [0.17, 0.1, 0.13]);
    ribs(k, [0, 0.22, 0.02], [1.0, 0, 0]);
    skull(k, [0, 0.12, 0.22], 0.1, 1.2);
    limb(k, [-0.12, 0.08, 0.16], 0.22, [1.4, 0, 0.2]);
    limb(k, [0.12, 0.08, 0.16], 0.22, [1.4, 0, -0.2]);
  },
  barricade(k, sd) {
    // a table on its side, a crate and loose planks, pushed up against the wall
    k.put('slab', 'wood', K.wood, [0, 0.26, -0.2], [0.86, 0.5, 0.06], [0.08, jit(sd, 1) * 0.2 - 0.1, 0]);
    k.put('cyl', 'wood', K.woodOld, [-0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]);
    k.put('cyl', 'wood', K.woodOld, [0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]);
    // Individual boards and cross braces make the overturned tabletop readable.
    for (let i = 0; i < 3; i++) {
      k.put('slab', 'wood', shade(K.wood, 0.85 + i * 0.12), [0, 0.1 + i * 0.16, -0.16], [0.82, 0.145, 0.025], [0.08, 0, 0]);
    }
    k.put('slab', 'wood', K.woodOld, [0, 0.26, -0.135], [0.07, 0.48, 0.025], [0.08, 0, -0.65]);
    k.put('box', 'wood', shade(K.wood, 1.2), [0.25, 0.16, 0.12], 0.3, [0, 0.4, 0]);
    k.put('slab', 'wood', K.woodOld, [-0.15, 0.02, 0.25], [0.7, 0.03, 0.09], [0, 0.6, 0]);
    k.put('slab', 'wood', K.woodOld, [-0.05, 0.045, 0.32], [0.6, 0.03, 0.08], [0, -0.3, 0]);
  },
  candle_out(k, sd) {
    const h = 0.06 + jit(sd, 1) * 0.08;
    k.put('cyl', 'clay', K.wax, [0, h / 2, 0], [0.04, h, 0.04]);
    k.put('cyl', 'dark', K.char, [0, h + 0.012, 0], [0.006, 0.025, 0.006]);
    k.put('cyl', 'clay', shade(K.wax, 0.9), [0, 0.004, 0], [0.08, 0.008, 0.08]);
  },
  shrine_broken(k, sd) {
    k.put('box', 'stone', shade(k.stone, 0.85), [0, 0.22, 0], [0.42, 0.44, 0.34]);
    k.put('rock', 'stone', k.stone, [0.12, 0.5, 0.02], 0.14);
    k.put('rock', 'stone', shade(k.stone, 0.8), [0.3, 0.06, 0.24], 0.12);
    // the idol, knocked down and lying on its side
    k.put('cone', 'stone', shade(k.stone, 1.1), [-0.26, 0.07, 0.24], [0.12, 0.3, 0.12], [0, 0, Math.PI / 2 + jit(sd, 4) * 0.3]);
    k.put('ball', 'stone', shade(k.stone, 1.08), [-0.42, 0.075, 0.24], [0.11, 0.12, 0.11]);
    k.put('slab', 'stone', shade(k.stone, 0.7), [-0.16, 0.08, 0.24], [0.035, 0.13, 0.14]);
    k.put('ring', 'stone', shade(k.stone, 1.15), [0, 0.3, 0.18], [0.12, 0.12, 0.04]);
  },
  bedroll(k) {
    k.put('slab', 'cloth', K.cloth, [0, 0.025, 0], [0.42, 0.05, 0.9]);
    k.put('slab', 'cloth', shade(K.cloth, 1.15), [0, 0.054, -0.23], [0.32, 0.02, 0.22]);
    k.put('cyl', 'cloth', shade(K.cloth, 0.8), [0, 0.07, 0.4], [0.12, 0.42, 0.12], [0, 0, Math.PI / 2]);
    for (const x of [-0.13, 0.13]) k.put('slab', 'cloth', K.clothDark, [x, 0.13, 0.4], [0.035, 0.012, 0.13]);
  },
  cold_fire(k, sd) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      k.put('rock', 'stone', shade(k.stone, 0.7 + jit(sd, i) * 0.3), [Math.cos(a) * 0.24, 0.04, Math.sin(a) * 0.24], 0.1);
    }
    k.put('cyl', 'dark', K.ash, [0, 0.006, 0], [0.36, 0.012, 0.36]);
    k.put('cyl', 'dark', K.char, [0, 0.05, 0], [0.04, 0.3, 0.04], [Math.PI / 2, 0.5, 0.3]);
    k.put('cyl', 'dark', K.char, [0.02, 0.05, 0.02], [0.035, 0.26, 0.035], [Math.PI / 2, 2.1, -0.3]);
  },
  pack(k) {
    k.put('box', 'cloth', K.clothDark, [0, 0.13, 0], [0.26, 0.26, 0.18], [0.2, 0, 0]);
    k.put('slab', 'cloth', K.cloth, [0, 0.22, 0.1], [0.24, 0.1, 0.025], [0.2, 0, 0]);
    for (const x of [-0.075, 0.075]) {
      k.put('slab', 'cloth', shade(K.clothDark, 0.65), [x, 0.15, 0.115], [0.025, 0.19, 0.018]);
      k.put('slab', 'iron', K.iron, [x, 0.12, 0.127], [0.035, 0.025, 0.008]);
    }
    k.put('cyl', 'cloth', K.cloth, [0, 0.29, -0.015], [0.065, 0.24, 0.065], [0, 0, Math.PI / 2]);
  },
  page(k) {
    // a weathered page under a stone, grey with damp (never the clean parchment of a lore page)
    k.put('slab', 'cloth', 0x8d8778, [0, 0.006, 0], [0.18, 0.01, 0.24], [0, 0.3, 0]);
    k.put('rock', 'stone', k.stone, [0.04, 0.035, 0.03], 0.07);
  },
  chains(k) {
    for (let i = 0; i < 2; i++) {
      const x = i ? 0.16 : -0.16;
      k.put('ring', 'iron', K.iron, [x, 0.55, -0.44], [0.08, 0.08, 0.08]);
      for (let j = 0; j < 4; j++) k.put('ring', 'iron', shade(K.iron, 0.9), [x * (1 - j * 0.2), 0.45 - j * 0.11, -0.44 + j * 0.03], [0.05, 0.05, 0.05], [0, j % 2 ? Math.PI / 2 : 0, 0]);
      k.put('ring', 'iron', K.iron, [x * 0.3, 0.02, -0.3], [0.08, 0.08, 0.08], [Math.PI / 2, 0, 0]);
    }
  },
  tally(k) {
    // a ringed flame scratched into the wall, and the words under it as rows of strokes
    k.put('ring', 'bone', K.chalk, [0, 0.72, -0.49], [0.1, 0.1, 0.01]);
    k.put('cone', 'bone', K.chalk, [0, 0.72, -0.488], [0.04, 0.1, 0.01]);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) k.put('slab', 'bone', K.chalk, [-0.15 + i * 0.06, 0.5 - row * 0.09, -0.488], [0.012, 0.06, 0.005], [0, 0, 0.2]);
  },
  pick(k, sd) {
    k.put('cyl', 'wood', K.wood, [0, 0.03, 0], [0.03, 0.6, 0.03], [Math.PI / 2, 0, 0]);
    k.put('box', 'iron', K.iron, [0, 0.035, 0.27], [0.075, 0.055, 0.07]);
    for (const side of [-1, 1]) k.put('cone', 'iron', K.iron, [side * 0.1, 0.035, 0.27], [0.055, 0.2, 0.045], [0, 0, -side * (Math.PI / 2 + jit(sd, 1) * 0.1)]);
  },
  lantern_crushed(k) {
    k.put('slab', 'iron', K.iron, [0, 0.025, 0], [0.17, 0.025, 0.16], [0, 0.4, 0.1]);
    k.put('slab', 'iron', K.iron, [0.02, 0.1, 0], [0.15, 0.025, 0.14], [0.25, 0.4, 0.3]);
    for (const x of [-0.06, 0.06]) k.put('cyl', 'iron', K.iron, [x, 0.06, 0.055], [0.012, 0.1, 0.012], [0.3, 0, x < 0 ? 0.3 : -0.35]);
    k.put('ring', 'iron', K.iron, [0, 0.11, 0], [0.06, 0.06, 0.06]);
    k.put('ball', 'glass', 0xd8d0b0, [0.12, 0.01, 0.08], [0.04, 0.01, 0.03]);
    k.put('ball', 'glass', 0xd8d0b0, [-0.1, 0.01, 0.1], [0.03, 0.01, 0.04]);
  },
  rubble(k, sd) {
    for (let i = 0; i < 6; i++) {
      const a = jit(sd, i) * Math.PI * 2;
      const d = jit(sd, i + 9) * 0.3;
      k.put('rock', 'stone', shade(k.stone, 0.75 + jit(sd, i + 3) * 0.3), [Math.cos(a) * d, 0.08 + (i < 2 ? 0.1 : 0), Math.sin(a) * d], 0.14 + jit(sd, i + 5) * 0.12);
    }
  },
  alembic(k, sd) {
    k.put('ball', 'glass', 0x9aa89a, [0, 0.62, 0], [0.12, 0.12, 0.12]);
    k.put('cone', 'glass', 0x9aa89a, [0, 0.72, 0], [0.04, 0.14, 0.04], [0, 0, 0.6 + jit(sd, 1)]);
    k.put('cyl', 'dark', 0x2c2620, [0, 0.58, 0], [0.13, 0.03, 0.13]);
  },
  stain(k, sd) {
    k.put('cyl', 'dark', 0x231c19, [0, 0.003, 0], [0.5 + jit(sd, 1) * 0.3, 0.004, 0.36 + jit(sd, 2) * 0.2]);
  },
  crate_broken(k, sd) {
    // A partial shell leaves a dark, open interior where boards have fallen away.
    k.put('slab', 'wood', K.woodOld, [0, 0.02, 0], [0.34, 0.04, 0.34]);
    k.put('slab', 'wood', K.wood, [-0.15, 0.14, 0], [0.035, 0.25, 0.34], [0, 0, 0.06]);
    k.put('slab', 'wood', shade(K.wood, 1.1), [0, 0.14, -0.15], [0.34, 0.25, 0.035]);
    k.put('slab', 'wood', K.woodOld, [0.13, 0.09, 0], [0.035, 0.14, 0.3], [0, 0, -0.2]);
    for (const y of [0.07, 0.2]) k.put('slab', 'wood', K.woodOld, [0, y, -0.13], [0.32, 0.025, 0.015]);
    k.put('slab', 'wood', K.woodOld, [0.25, 0.015, 0.2], [0.36, 0.025, 0.08], [0, jit(sd, 2) * 3, 0]);
    k.put('slab', 'wood', K.woodOld, [-0.22, 0.015, 0.26], [0.32, 0.025, 0.07], [0, jit(sd, 3) * 3, 0]);
    k.put('slab', 'wood', shade(K.woodOld, 0.8), [-0.05, 0.31, 0.05], [0.34, 0.025, 0.1], [0.4, 0.3, 0]);
  },
  chalk_circle(k) {
    // a broken circle, a gap where it was never closed, and a point in the middle
    const n = 16;
    for (let i = 0; i < n; i++) {
      if (i === 3 || i === 4) continue;
      const a = (i / n) * Math.PI * 2;
      k.put('slab', 'bone', K.chalk, [Math.cos(a) * 0.95, 0.004, Math.sin(a) * 0.95], [0.38, 0.006, 0.035], [0, -a + Math.PI / 2, 0]);
    }
    k.put('cyl', 'bone', K.chalk, [0, 0.004, 0], [0.12, 0.006, 0.12]);
  },
  bone_pile(k, sd) {
    for (let i = 0; i < 9; i++) {
      const a = jit(sd, i) * Math.PI * 2;
      const d = jit(sd, i + 20) * 0.28;
      limb(k, [Math.cos(a) * d, 0.03 + (i % 3) * 0.03, Math.sin(a) * d], 0.2 + jit(sd, i + 40) * 0.15, [Math.PI / 2, a, jit(sd, i + 60) * 0.6], i % 2 ? K.bone : K.boneOld);
    }
    skull(k, [0.05, 0.14, 0], 0.09, 0.8);
    skull(k, [-0.18, 0.06, 0.15], 0.08, -0.6);
  },
  nest(k, sd) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      k.put('cyl', 'wood', shade(0x6e5a3a, 0.7 + jit(sd, i) * 0.4), [Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.3], [0.025, 0.36, 0.025], [Math.PI / 2, -a + 0.4, 0.15]);
    }
    k.put('cyl', 'cloth', 0x3c3326, [0, 0.02, 0], [0.5, 0.03, 0.5]);
    skull(k, [0.06, 0.07, -0.04], 0.07, 1.4);
  },
  lamp_pole(k) {
    k.put('cyl', 'wood', K.wood, [0, 0.03, 0], [0.03, 0.95, 0.03], [Math.PI / 2, 0, 0]);
    k.put('ring', 'iron', K.iron, [0, 0.04, 0.5], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]);
    // the ringed-flame badge lying beside her
    k.put('ring', 'iron', K.bronze, [0.18, 0.01, -0.12], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]);
  },
  desk(k) {
    k.put('slab', 'wood', K.wood, [0, 0.5, -0.2], [0.8, 0.05, 0.42]);
    for (const [x, z] of [[-0.36, -0.38], [0.36, -0.38], [-0.36, -0.02], [0.36, -0.02]]) k.put('slab', 'wood', K.woodOld, [x, 0.25, z], [0.05, 0.5, 0.05]);
    // the roll, still open, and a dry inkpot
    k.put('slab', 'cloth', 0x9c9585, [0.05, 0.53, -0.2], [0.34, 0.006, 0.26], [0, 0.15, 0]);
    k.put('cyl', 'dark', K.char, [-0.28, 0.56, -0.28], [0.05, 0.07, 0.05]);
  },
  table_long(k) {
    k.put('slab', 'wood', K.wood, [0, 0.5, 0], [1.6, 0.06, 0.62]);
    for (const x of [-0.72, 0.72]) for (const z of [-0.24, 0.24]) k.put('slab', 'wood', K.woodOld, [x, 0.25, z], [0.06, 0.5, 0.06]);
    k.put('slab', 'cloth', 0x5a2e2a, [0, 0.535, 0], [1.4, 0.008, 0.3]);
  },
  goblet(k) {
    k.put('cyl', 'iron', K.gold, [0, 0.58, 0], [0.045, 0.08, 0.045]);
    k.put('cyl', 'iron', K.gold, [0, 0.54, 0], [0.06, 0.01, 0.06]);
  },
  chair_turned(k) {
    k.put('slab', 'wood', K.wood, [0, 0.3, 0], [0.4, 0.05, 0.4]);
    k.put('slab', 'wood', K.wood, [0, 0.62, -0.18], [0.4, 0.6, 0.05]);
    for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) k.put('slab', 'wood', K.woodOld, [x, 0.15, z], [0.04, 0.3, 0.04]);
  },
  shoes(k, sd) {
    for (const x of [-0.07, 0.07]) {
      k.put('box', 'cloth', 0x3a2d22, [x, 0.04, 0], [0.1, 0.08, 0.22], [0, jit(sd, x > 0 ? 1 : 2) * 0.2 - 0.1, 0]);
      k.put('cyl', 'dark', K.ash, [x, 0.085, -0.03], [0.07, 0.01, 0.09]);
    }
  },
};

export function buildStoryParts(k: PropKit, floor: DungeonFloor): void {
  const W = floor.width;
  for (const s of floor.stories ?? []) {
    [...s.props, ...(s.room?.awayProp ? [s.room.awayProp] : [])].forEach((p, i) => {
      const tx = Math.round(p.x);
      const ty = Math.round(p.y);
      const idx = ty * W + tx;
      const sd = tx * 31 + ty * 17 + i;
      // goblets and glassware share the table's tile; their own heights already sit them on its top
      k.atPoint(p.x, p.y, p.r, idx);
      PROP[p.k]?.(k, sd, p.v ?? 0);
    });
  }
  // a strange room's dressing; the thing in the middle is drawn by discoveryModels.ts, as it changes when used
  [...(floor.strange?.props ?? []), ...(floor.meeting?.props ?? [])].forEach((p, i) => {
    const tx = Math.round(p.x), ty = Math.round(p.y);
    k.atPoint(p.x, p.y, p.r, ty * W + tx);
    PROP[p.k]?.(k, tx * 31 + ty * 17 + i, p.v ?? 0);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Landmarks
// ---------------------------------------------------------------------------------------------------------------

function cells(lm: PlacedLandmark, ch: string): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  lm.rows.forEach((row, j) => [...row].forEach((c, i) => c === ch && out.push({ x: lm.x + i, y: lm.y + j })));
  return out;
}

/**
 * Build a landmark's parts, glows and emitters. Its body (the statue tiles of its layout) is drawn here, and the
 * renderer skips the stock statue mesh on those tiles (`landmarkBodyTiles`).
 */
export function buildLandmarkParts(k: PropKit, floor: DungeonFloor, glows: WorldGlow[], emitters: WorldEmitter[], mist: { x: number; z: number; idx: number; scale: number }[]): void {
  const lm = floor.landmark;
  if (!lm) return;
  const W = floor.width;
  const cx = lm.x + (lm.w - 1) / 2;
  const cz = lm.y + (lm.h - 1) / 2;
  const cIdx = Math.round(cz) * W + Math.round(cx);
  const across = lm.w >= lm.h; // the layout's long axis runs along x
  const yaw = across ? 0 : Math.PI / 2;
  const body = cells(lm, 'X');
  switch (lm.id) {
    case 'weeping_culvert': {
      const b = body[0];
      const idx = b.y * W + b.x;
      k.atPoint(b.x, b.y, 0, idx);
      // a rock the falls have worn smooth, the water column pouring onto it from a culvert overhead
      k.put('cyl', 'stone', shade(k.stone, 0.8), [0, 0.12, 0], [0.62, 0.24, 0.62]);
      for (let i = 0; i < 6; i++) k.put('cyl', 'glass', K.water, [0, 0.35 + i * 0.22, 0], [0.26 - i * 0.012, 0.24, 0.2 - i * 0.01]);
      k.put('ring', 'glass', 0xeaf6f8, [0, 0.08, 0], [0.46, 0.46, 0.2], [Math.PI / 2, 0, 0]);
      k.put('ring', 'glass', 0xeaf6f8, [0, 0.05, 0], [0.7, 0.7, 0.14], [Math.PI / 2, 0, 0]);
      k.put('box', 'stone', shade(k.stone, 0.7), [0, 1.72, 0], [0.7, 0.26, 0.7]);
      k.put('ring', 'dark', K.char, [0, 1.58, 0], [0.24, 0.24, 0.3], [Math.PI / 2, 0, 0]);
      // the Wick's soot line climbing a column beside it
      k.put('slab', 'dark', K.char, [0.42, 0.9, 0.0], [0.04, 1.3, 0.16]);
      emitters.push({ kind: 'drip', x: b.x, y: 1.5, z: b.y, idx, color: K.water });
      emitters.push({ kind: 'drip', x: b.x + 0.12, y: 1.5, z: b.y - 0.08, idx, color: K.water });
      glows.push({ x: b.x, y: 0.4, z: b.y, idx, color: 0x9fdce6, size: 1.1, flick: 0.15 });
      for (const w of cells(lm, '~')) mist.push({ x: w.x, z: w.y, idx: w.y * W + w.x, scale: 2.1 });
      break;
    }
    case 'sunken_bell': {
      const b = body[0];
      const idx = b.y * W + b.x;
      k.atPoint(b.x, b.y, 0.6, idx);
      // on its side, half under the water, the clapper chained to the lip
      k.put('cone', 'iron', K.bronze, [0, 0.3, 0], [0.9, 0.95, 0.9], [0, 0, 1.25]);
      k.put('ring', 'iron', shade(K.bronze, 0.85), [-0.42, 0.12, 0], [0.48, 0.48, 0.5], [0, Math.PI / 2, 0.3]);
      k.put('ring', 'iron', shade(K.bronze, 1.15), [0.05, 0.42, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]);
      k.put('ball', 'iron', K.iron, [-0.48, 0.1, 0.12], 0.16);
      for (let i = 0; i < 5; i++) k.put('ring', 'iron', K.iron, [-0.4 + i * 0.08, 0.06 + (i % 2) * 0.02, 0.18 + i * 0.03], 0.06, [0, i % 2 ? Math.PI / 2 : 0, 0]);
      glows.push({ x: b.x, y: 0.2, z: b.y, idx, color: 0x8fd0c4, size: 0.7, flick: 0.05 });
      break;
    }
    case 'warden_gate': {
      // a gatehouse with no walls: stone piers, a lintel over all of it, key and chain on the doors
      for (const c of body) {
        const idx = c.y * W + c.x;
        k.atPoint(c.x, c.y, yaw, idx);
        k.put('box', 'stone', shade(k.stone, 0.9), [0, 0.68, 0], [0.98, 1.36, 0.6]);
        k.put('slab', 'stone', shade(k.stone, 0.7), [0, 0.06, 0], [1.0, 0.12, 0.7]);
      }
      const gate = cells(lm, 'G')[0];
      if (gate) {
        const idx = gate.y * W + gate.x;
        k.atPoint(gate.x, gate.y, yaw, idx);
        k.put('slab', 'stone', shade(k.stone, 1.1), [0, 1.46, 0], [lm.w >= lm.h ? 5 : 5, 0.22, 0.72]);
        k.put('box', 'iron', K.iron, [0, 0.62, 0.08], [0.22, 0.26, 0.08]);
        k.put('ring', 'iron', K.iron, [0, 0.8, 0.08], [0.1, 0.1, 0.1]);
        // key and chain stamped on the lintel, both faces
        for (const z of [-0.37, 0.37]) {
          k.put('ring', 'iron', K.bronze, [-0.12, 1.46, z], [0.07, 0.07, 0.04]);
          k.put('slab', 'iron', K.bronze, [0.04, 1.46, z], [0.24, 0.035, 0.02]);
        }
      }
      break;
    }
    case 'gaol_beacon': {
      const b = body[0];
      const idx = b.y * W + b.x;
      k.atPoint(b.x, b.y, 0, idx);
      k.put('cyl', 'stone', shade(k.stone, 0.75), [0, 0.08, 0], [0.9, 0.16, 0.9]);
      k.put('cyl', 'stone', shade(k.stone, 0.95), [0, 0.95, 0], [0.42, 1.6, 0.42]);
      for (const y of [0.4, 1.0, 1.55]) k.put('ring', 'iron', K.iron, [0, y, 0], [0.24, 0.24, 0.2], [Math.PI / 2, 0, 0]);
      // the lamp cage on top, cold, its wick cut short
      k.put('cyl', 'iron', K.iron, [0, 1.8, 0], [0.5, 0.06, 0.5]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.put('cyl', 'iron', K.iron, [Math.cos(a) * 0.22, 2.0, Math.sin(a) * 0.22], [0.025, 0.38, 0.025]);
      }
      k.put('cone', 'iron', shade(K.iron, 0.8), [0, 2.3, 0], [0.56, 0.26, 0.56]);
      k.put('cyl', 'dark', K.char, [0, 1.88, 0], [0.04, 0.08, 0.04]);
      k.put('cyl', 'dark', K.ash, [0, 1.84, 0], [0.3, 0.02, 0.3]);
      break;
    }
    case 'broken_span': {
      // the two halves of a stone bridge reaching out over the drop and ending in a ragged break
      for (const sCell of cells(lm, 'b')) {
        const idx = sCell.y * W + sCell.x;
        const dirX = across ? Math.sign(cx - sCell.x) : 0;
        const dirZ = across ? 0 : Math.sign(cz - sCell.y);
        k.atPoint(sCell.x, sCell.y, Math.atan2(dirX, dirZ), idx);
        k.put('slab', 'stone', shade(k.stone, 0.9), [0, -0.04, 0.55], [0.8, 0.16, 1.1]);
        for (const x of [-0.36, 0.36]) {
          k.put('slab', 'stone', shade(k.stone, 0.8), [x, 0.18, 0.4], [0.1, 0.3, 0.8]);
          k.put('cyl', 'stone', shade(k.stone, 0.7), [x, 0.2, 0.02], [0.14, 0.4, 0.14]);
        }
        k.put('rock', 'stone', shade(k.stone, 0.7), [0.2, -0.02, 1.12], 0.2);
        k.put('rock', 'stone', shade(k.stone, 0.6), [-0.15, -0.08, 1.15], 0.16);
        k.put('rock', 'stone', shade(k.stone, 0.75), [0.0, -0.3, 1.0], 0.22);
      }
      // the ringed flame cut into the near pier
      const near = cells(lm, 'b')[0];
      if (near) {
        k.atPoint(near.x, near.y, 0, near.y * W + near.x);
        k.put('ring', 'stone', shade(k.stone, 1.25), [0, 0.32, 0.03], [0.08, 0.08, 0.03], [Math.PI / 2, 0, 0]);
      }
      break;
    }
    case 'glimmer_garden': {
      // pale stalks on the grass, every head leaning toward the nearest crystal
      const crystals = cells(lm, '*');
      for (const g of [...cells(lm, '"'), ...cells(lm, ',')]) {
        const idx = g.y * W + g.x;
        const near = crystals.reduce((a, b) => (Math.hypot(b.x - g.x, b.y - g.y) < Math.hypot(a.x - g.x, a.y - g.y) ? b : a), crystals[0]);
        const lean = Math.atan2(near.x - g.x, near.y - g.y);
        for (let i = 0; i < 3; i++) {
          const ox = (jit(idx, i) - 0.5) * 0.6;
          const oz = (jit(idx, i + 7) - 0.5) * 0.6;
          k.atPoint(g.x + ox, g.y + oz, lean, idx);
          const h = 0.3 + jit(idx, i + 3) * 0.3;
          k.put('cyl', 'bone', 0xb9c8c0, [0, h / 2, 0.04], [0.02, h, 0.02], [0.35, 0, 0]);
          k.put('ball', 'glow', 0x6fcfe0, [0, h, 0.12], 0.06);
        }
      }
      for (const c of crystals) glows.push({ x: c.x, y: 0.5, z: c.y, idx: c.y * W + c.x, color: K.cyan, size: 1.2, flick: 0.1 });
      emitters.push({ kind: 'magic', x: cx, y: 0.2, z: cz, idx: cIdx, color: K.cyan });
      break;
    }
    case 'sovereign_likeness': {
      const mx = body.reduce((a, b) => a + b.x, 0) / body.length;
      const mz = body.reduce((a, b) => a + b.y, 0) / body.length;
      const idx = Math.round(mz) * W + Math.round(mx);
      // facing the way most of the room lies
      const room = floor.rooms[lm.roomId];
      const face = room ? Math.atan2(room.x + room.w / 2 - mx, room.y + room.h / 2 - mz) : 0;
      k.atPoint(mx, mz, face, idx);
      k.put('box', 'stone', shade(k.stone, 0.75), [0, 0.22, 0], [1.7, 0.44, 1.7]);
      k.put('slab', 'iron', K.gold, [0, 0.45, 0.86], [1.5, 0.05, 0.03]);
      k.put('cone', 'stone', shade(k.stone, 1.05), [0, 1.2, 0], [1.0, 1.55, 0.9]);
      k.put('ball', 'stone', shade(k.stone, 1.05), [0, 1.95, 0], [0.8, 0.35, 0.55]);
      k.put('ball', 'stone', shade(k.stone, 1.1), [0, 2.28, 0.02], [0.32, 0.36, 0.32]);
      // the crown, chiselled down to a rough stump
      k.put('rock', 'stone', shade(k.stone, 0.85), [0, 2.48, 0], [0.26, 0.1, 0.26]);
      // the open hand held out, empty
      k.put('cyl', 'stone', shade(k.stone, 1.05), [0.3, 1.85, 0.4], [0.12, 0.7, 0.12], [1.25, 0, -0.25]);
      k.put('box', 'stone', shade(k.stone, 1.1), [0.36, 1.72, 0.76], [0.2, 0.06, 0.24]);
      glows.push({ x: mx, y: 0.6, z: mz, idx, color: 0xffcf7a, size: 0.9, flick: 0.5 });
      break;
    }
    case 'quiet_library': {
      const l = cells(lm, 'l')[0];
      if (l) {
        const idx = l.y * W + l.x;
        k.atPoint(l.x, l.y, yaw, idx);
        // a low reading stand, the catalogue open on it, and a niche lamp lying empty at its foot
        k.put('cyl', 'wood', K.wood, [0, 0.22, 0], [0.08, 0.44, 0.08]);
        k.put('slab', 'wood', K.wood, [0, 0.46, 0], [0.42, 0.04, 0.32], [0.35, 0, 0]);
        k.put('slab', 'cloth', 0xc9bfa6, [0, 0.49, 0.01], [0.36, 0.01, 0.26], [0.35, 0, 0]);
        k.put('cyl', 'clay', 0x6a5a48, [0.2, 0.05, -0.18], [0.1, 0.1, 0.1]);
        glows.push({ x: l.x, y: 0.5, z: l.y, idx, color: 0xe8dcc0, size: 0.5, flick: 0 });
      }
      emitters.push({ kind: 'dust', x: cx, y: 1.2, z: cz, idx: cIdx, color: 0xd8d0c0 });
      break;
    }
    case 'ember_choir': {
      const mid = body.reduce((a, b) => (Math.hypot(a.x - cx, a.y - cz) < Math.hypot(b.x - cx, b.y - cz) ? a : b), body[0]);
      for (const c of body) {
        const idx = c.y * W + c.x;
        if (c === mid) {
          k.atPoint(c.x, c.y, 0, idx);
          // the brazier, cold, full of ash
          k.put('cyl', 'iron', K.iron, [0, 0.3, 0], [0.12, 0.6, 0.12]);
          k.put('cyl', 'iron', shade(K.iron, 0.85), [0, 0.66, 0], [0.62, 0.14, 0.62]);
          k.put('rock', 'dark', K.ash, [0, 0.74, 0], [0.46, 0.08, 0.46]);
          k.put('rock', 'dark', K.char, [0.1, 0.78, 0.05], 0.1);
          continue;
        }
        // a kneeling figure turned to stone, facing the brazier, mouth open
        k.atPoint(c.x, c.y, Math.atan2(mid.x - c.x, mid.y - c.y), idx);
        k.put('box', 'stone', shade(k.stone, 0.85), [0, 0.18, -0.05], [0.46, 0.36, 0.5]);
        k.put('cone', 'stone', shade(k.stone, 0.95), [0, 0.6, 0], [0.48, 0.62, 0.42]);
        k.put('ball', 'stone', shade(k.stone, 1.0), [0, 0.98, 0.05], 0.24);
        k.put('ball', 'dark', K.char, [0, 0.94, 0.16], [0.07, 0.09, 0.04]);
        k.put('cyl', 'dark', K.ash, [0, 0.005, 0.25], [0.3, 0.01, 0.2]);
      }
      emitters.push({ kind: 'ember', x: mid.x, y: 0.8, z: mid.y, idx: mid.y * W + mid.x, color: 0xffa060 });
      glows.push({ x: mid.x, y: 0.78, z: mid.y, idx: mid.y * W + mid.x, color: 0xff8a4a, size: 0.55, flick: 0.6 });
      break;
    }
    case 'heart_gate': {
      const [a, b] = body;
      if (!a || !b) break;
      const mx = (a.x + b.x) / 2;
      const mz = (a.y + b.y) / 2;
      const idx = Math.round(mz) * W + Math.round(mx);
      const r = Math.hypot(b.x - a.x, b.y - a.y) / 2;
      const ay = Math.atan2(b.x - a.x, b.y - a.y) + Math.PI / 2;
      k.atPoint(mx, mz, ay, idx);
      // an arch of black glass whose lower half runs on under the floor, split by a glowing crack
      k.put('ring', 'iron', K.glassDark, [0, 0, 0], [r * 2, r * 2.3, 1.6]);
      for (const sx of [-r, r]) k.put('box', 'iron', K.glassDark, [sx, 0.3, 0], [0.42, 0.6, 0.42]);
      for (let i = 0; i < 5; i++) {
        const t = 0.25 + i * 0.12;
        k.put('slab', 'glow', K.ember, [Math.cos(Math.PI * t) * r * 1.06, Math.sin(Math.PI * t) * r * 1.13, 0.1], [0.06, 0.24, 0.02], [0, 0, Math.PI * t + (i % 2 ? 0.5 : -0.4)]);
      }
      glows.push({ x: mx, y: r * 1.1, z: mz, idx, color: K.ember, size: 1.3, flick: 0.35 });
      emitters.push({ kind: 'ember', x: mx, y: 0.3, z: mz, idx, color: K.ember });
      break;
    }
  }
}

/** The tiles whose stock statue mesh the landmark replaces. */
export function landmarkBodyTiles(floor: DungeonFloor): Set<number> {
  const out = new Set<number>();
  if (floor.strange) out.add(floor.strange.y * floor.width + floor.strange.x);
  if (floor.meeting) out.add(floor.meeting.y * floor.width + floor.meeting.x);
  const lm = floor.landmark;
  if (!lm) return out;
  for (const c of cells(lm, 'X')) out.add(c.y * floor.width + c.x);
  return out;
}
