/**
 * The furniture of the regional rooms (core/regionalRooms.ts), built from the same shared primitives as the other
 * scene props. Unlike remains, these are things to walk up to, so each has one clear shape and a touch of brass, glass
 * or colour. Local frame: origin on the tile, +z = facing; a prop set against a wall has the wall behind it.
 */
import type { StoryProp } from '../core/worldPlaces';
import type { PropKit } from './worldProps';

type V3 = [number, number, number];
const WOOD = 0x5e4129, OLD = 0x4a3828, IRON = 0x464a50, BRASS = 0x9a7438, GOLD = 0xc9a24a, DARK = 0x1f1b18, PAPER = 0x9c9585, BONE = 0xcfc4a6, WAX = 0xcfc2a2;
/** The three colours a chart or a sample can name: red, green, blue. */
const TRIO = [0xb8413a, 0x4f9a5a, 0x4a78c0];
const LIE = Math.PI / 2;

/** A hooded person, seated or standing: a robe, a head in a hood, two hands. */
function person(k: PropKit, mat: 'cloth' | 'glass', robe: number, face: number, h: number): void {
  k.put('cone', mat, robe, [0, h * 0.4, 0], [0.5, h * 0.85, 0.44]);
  k.put('ball', mat, robe, [0, h * 0.62, 0], [0.36, 0.26, 0.28]);
  k.put('ball', mat, robe, [0, h * 0.86, -0.02], [0.25, 0.28, 0.26]);
  k.put('ball', mat === 'glass' ? 'glass' : 'clay', face, [0, h * 0.85, 0.05], [0.17, 0.2, 0.18]);
  for (const x of [-0.17, 0.17]) {
    k.put('cyl', mat, robe, [x, h * 0.5, 0.1], [0.09, 0.26, 0.09], [1, 0, x > 0 ? -0.3 : 0.3]);
    k.put('ball', mat === 'glass' ? 'glass' : 'clay', face, [x * 0.7, h * 0.42, 0.22], 0.07);
  }
}

function legs(k: PropKit, w: number, d: number, h: number): void {
  for (const x of [-w, w]) for (const z of [-d, d]) k.put('slab', 'wood', OLD, [x, h / 2, z], [0.05, h, 0.05]);
}

export const REGIONAL_PROP: Partial<Record<StoryProp['k'], (k: PropKit, seed: number, v: number) => void>> = {
  cabinet(k, _s, v) {
    k.put('box', 'wood', WOOD, [0, 0.5, -0.2], [0.72, 1, 0.36]);
    for (const x of [-0.17, 0.17]) {
      k.put('slab', 'wood', OLD, [x, 0.5, -0.01], [0.31, 0.88, 0.02]);
      k.put('ball', 'iron', BRASS, [x * 0.35, 0.5, 0.015], 0.035);
    }
    k.put('slab', 'cloth', TRIO[v % 3], [0.17, 0.8, 0.012], [0.16, 0.1, 0.01]);
    k.put('slab', 'wood', OLD, [0, 1.02, -0.2], [0.8, 0.05, 0.42]);
  },
  gauge(k) {
    k.put('cyl', 'iron', IRON, [0, 0.45, -0.3], [0.08, 0.9, 0.08]);
    k.put('cyl', 'iron', BRASS, [0, 0.98, -0.28], [0.42, 0.08, 0.42], [LIE, 0, 0]);
    k.put('cyl', 'bone', BONE, [0, 0.98, -0.235], [0.34, 0.02, 0.34], [LIE, 0, 0]);
    k.put('slab', 'iron', DARK, [0.05, 1.03, -0.22], [0.02, 0.16, 0.01], [0, 0, -0.8]);
    for (let i = 0; i < 4; i++) k.put('slab', 'stone', 0x8fb0a8, [0, 0.24 + i * 0.2, -0.47], [0.9, 0.015, 0.01]);
  },
  figure: (k) => person(k, 'cloth', 0x56483a, 0xb58d6c, 0.95),
  ghost: (k) => person(k, 'glass', 0x9fc4d8, 0xdff2fa, 1.25),
  eggs(k, s) {
    k.put('cyl', 'iron', IRON, [0, 0.3, 0], [0.05, 0.6, 0.05]);
    k.put('cone', 'iron', BRASS, [0, 0.62, 0], [0.42, 0.34, 0.42]);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + s;
      k.put('ball', 'glass', 0xbfe0c4, [Math.cos(a) * 0.14, 0.42 - (i % 2) * 0.08, Math.sin(a) * 0.14], [0.13, 0.18, 0.13]);
      k.put('ball', 'dark', DARK, [Math.cos(a) * 0.14, 0.4 - (i % 2) * 0.08, Math.sin(a) * 0.14], [0.04, 0.07, 0.04]);
    }
  },
  nameplates(k) {
    k.put('box', 'stone', k.stone, [0, 0.55, -0.36], [0.92, 1.1, 0.16]);
    for (let i = 0; i < 6; i++) {
      const p: V3 = [i % 2 ? 0.21 : -0.21, 0.88 - Math.floor(i / 2) * 0.26, -0.275];
      k.put('slab', i === 5 ? 'dark' : 'iron', i === 5 ? DARK : GOLD, p, [0.34, 0.15, 0.015]);
    }
  },
  nameplate(k) {
    k.put('box', 'iron', IRON, [0, 0.11, 0], [0.42, 0.2, 0.24]);
    k.put('slab', 'iron', IRON, [0, 0.29, -0.15], [0.42, 0.22, 0.03], [-0.35, 0, 0]);
    k.put('slab', 'iron', GOLD, [0, 0.22, 0.02], [0.28, 0.02, 0.13]);
    k.put('cyl', 'wood', WOOD, [0.34, 0.03, 0.08], [0.035, 0.3, 0.035], [LIE, 0, 0.5]);
  },
  chart(k) {
    k.put('slab', 'wood', OLD, [0, 0.8, -0.42], [0.86, 0.66, 0.04]);
    k.put('slab', 'cloth', PAPER, [0, 0.8, -0.395], [0.76, 0.56, 0.01]);
    for (let i = 0; i < 3; i++) {
      k.put('ring', 'iron', TRIO[i], [-0.22 + i * 0.22, 0.86, -0.385], [0.07, 0.07, 0.03]);
      k.put('slab', 'dark', DARK, [-0.22 + i * 0.22, 0.68, -0.386], [0.012, 0.18, 0.006]);
    }
    for (const x of [-0.36, 0.36]) k.put('slab', 'wood', OLD, [x, 0.25, -0.42], [0.05, 0.5, 0.05]);
  },
  valve(k, _s, v) {
    k.put('cyl', 'iron', IRON, [0, 0.3, 0], [0.16, 0.6, 0.16]);
    for (const y of [0.06, 0.5]) k.put('cyl', 'iron', BRASS, [0, y, 0], [0.24, 0.05, 0.24]);
    k.put('ring', 'iron', TRIO[v % 3], [0, 0.68, 0], [0.2, 0.2, 0.22], [LIE, 0, 0]);
    for (const r of [0, LIE]) k.put('slab', 'iron', TRIO[v % 3], [0, 0.68, 0], [0.36, 0.025, 0.035], [0, r, 0]);
  },
  oven(k) {
    k.put('box', 'stone', k.stone, [0, 0.42, -0.18], [0.86, 0.84, 0.5]);
    k.put('box', 'dark', DARK, [0, 0.36, 0.06], [0.4, 0.34, 0.06]);
    k.put('slab', 'iron', IRON, [0.32, 0.36, 0.14], [0.03, 0.36, 0.3]);
    k.put('box', 'stone', k.stone, [0, 1.05, -0.28], [0.34, 0.5, 0.3]);
    k.put('ball', 'clay', 0xa9793f, [0, 0.24, 0.05], [0.24, 0.12, 0.12]);
  },
  booth(k) {
    k.put('slab', 'wood', OLD, [0, 0.5, -0.1], [0.95, 0.06, 0.4]);
    k.put('slab', 'wood', WOOD, [0, 0.25, -0.1], [0.92, 0.5, 0.05]);
    for (let i = 0; i < 6; i++) k.put('cyl', 'iron', IRON, [-0.4 + i * 0.16, 0.85, -0.1], [0.03, 0.64, 0.03]);
    k.put('slab', 'iron', IRON, [0, 1.18, -0.1], [0.95, 0.05, 0.06]);
  },
  hooks(k, s, v) {
    k.put('slab', 'wood', OLD, [0, 0.95, -0.42], [0.95, 0.1, 0.05]);
    for (let i = 0; i < 4; i++) {
      const x = -0.36 + i * 0.24;
      k.put('ring', 'iron', BRASS, [x, 0.9, -0.36], 0.05);
      if (v && i === 2) {
        k.put('slab', 'cloth', PAPER, [x, 0.78, -0.37], [0.08, 0.12, 0.01]); // the bare hook, its tag still there
        continue;
      }
      k.put(i % 2 ? 'box' : 'cone', i % 2 ? 'cloth' : 'iron', [0x6b5f4b, IRON, 0x7a4a3a, 0x59646b][(i + s) % 4], [x, 0.68, -0.36], [0.15, 0.3, 0.09]);
    }
  },
  target(k, s) {
    k.put('cyl', 'wood', WOOD, [0, 0.78, -0.3], [0.66, 0.08, 0.66], [LIE, 0, 0]);
    k.put('ring', 'cloth', TRIO[0], [0, 0.78, -0.25], [0.24, 0.24, 0.08]);
    k.put('cyl', 'cloth', TRIO[0], [0, 0.78, -0.255], [0.1, 0.02, 0.1], [LIE, 0, 0]);
    k.put('slab', 'dark', DARK, [0.08, 0.86, -0.25], [0.02, 0.42, 0.01], [0, 0, 0.5 + (s % 3) * 0.3]);
    for (const x of [-0.2, 0.2]) k.put('slab', 'wood', OLD, [x, 0.28, -0.32], [0.05, 0.56, 0.05]);
  },
  bench(k) {
    k.put('slab', 'wood', WOOD, [0, 0.34, 0], [0.95, 0.06, 0.32]);
    legs(k, 0.4, 0.1, 0.34);
    for (let i = 0; i < 9; i++) k.put('slab', 'dark', DARK, [-0.36 + i * 0.09, 0.372, 0.02], [0.012, 0.004, 0.14]);
  },
  specimen(k) {
    k.put('cyl', 'stone', k.stone, [0, 0.3, 0], [0.44, 0.6, 0.44]);
    k.put('rock', 'glass', 0xe2d6ff, [0, 0.74, 0], [0.18, 0.28, 0.18]);
    k.put('ball', 'glass', 0xdfeaf2, [0, 0.74, 0], [0.42, 0.44, 0.42]);
    k.put('cyl', 'iron', BRASS, [0, 0.61, 0], [0.48, 0.04, 0.48]);
  },
  tray(k, _s, v) {
    k.put('slab', 'wood', WOOD, [0, 0.44, 0], [0.62, 0.05, 0.42]);
    legs(k, 0.26, 0.16, 0.44);
    for (let i = 0; i < 6; i++) k.put('rock', 'glass', TRIO[v % 3], [-0.2 + (i % 3) * 0.2, 0.51, i < 3 ? -0.08 : 0.1], 0.11);
  },
  fossil(k, _s, v) {
    k.put('box', 'stone', k.stone, [0, 0.6, -0.4], [0.95, 1.05, 0.16]);
    if (v === 0) for (let i = 0; i < 4; i++) k.put('ring', 'bone', BONE, [i * 0.015, 0.62, -0.31], [0.32 - i * 0.075, 0.32 - i * 0.075, 0.1]);
    else if (v === 1) {
      for (let i = 0; i < 6; i++) k.put('slab', 'bone', BONE, [-0.3 + i * 0.12, 0.62 + Math.sin(i) * 0.05, -0.3], [0.1, 0.34 - i * 0.03, 0.03], [0, 0, 0.35]);
      k.put('cone', 'bone', BONE, [-0.38, 0.6, -0.3], [0.16, 0.22, 0.05], [0, 0, LIE]);
    } else {
      k.put('ball', 'bone', BONE, [0, 0.5, -0.3], [0.13, 0.2, 0.05]);
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) k.put('cyl', 'bone', BONE, [d * (0.2 + i * 0.03), 0.72 - i * 0.12, -0.3], [0.025, 0.38, 0.025], [0, 0, d * (0.9 + i * 0.25)]);
    }
  },
  lift(k) {
    k.put('slab', 'wood', OLD, [0, 0.1, 0], [0.92, 0.08, 0.92], [0.05, 0, 0.09]);
    for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) k.put('slab', 'iron', IRON, [x, 0.66, z], [0.05, 1.15, 0.05], [0, 0, 0.09]);
    for (const z of [-0.42, 0.42]) k.put('slab', 'iron', IRON, [-0.05, 1.24, z], [0.92, 0.05, 0.05], [0, 0, 0.09]);
    k.put('cyl', 'cloth', 0x7a6a4c, [-0.05, 1.7, 0], [0.03, 0.95, 0.03]);
  },
  glassroot(k, s) {
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + s;
      const h = 0.3 + ((i * 37 + s) % 5) * 0.11;
      k.put('cone', 'glass', i % 2 ? 0x9fe8f5 : 0xc7f4ff, [Math.cos(a) * 0.2, h / 2, Math.sin(a) * 0.2], [0.1, h, 0.1], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]);
    }
  },
  limb(k, s) {
    for (const x of [-0.3, 0.3]) k.put('slab', 'wood', OLD, [x, 0.14, -0.1], [0.07, 0.28, 0.4]);
    k.put('cyl', 'iron', BRASS, [-0.16, 0.36, -0.1], [0.2, 0.46, 0.2], [0, 0, LIE]);
    k.put('ball', 'iron', IRON, [0.08, 0.36, -0.1], 0.24);
    k.put('cyl', 'iron', BRASS, [0.27, 0.36, -0.1], [0.16, 0.32, 0.16], [0, 0, LIE]);
    for (let i = 0; i < 3; i++) k.put('slab', 'iron', IRON, [0.48, 0.36, -0.18 + i * 0.08], [0.18, 0.04, 0.05], [0, 0, (s % 2 ? 1 : -1) * 0.2]);
  },
  press(k, _s, v) {
    k.put('box', 'iron', IRON, [0, 0.25, -0.2], [0.6, 0.5, 0.42]);
    for (const x of [-0.24, 0.24]) k.put('cyl', 'iron', IRON, [x, 0.8, -0.2], [0.07, 0.6, 0.07]);
    k.put('slab', 'iron', IRON, [0, 1.1, -0.2], [0.62, 0.1, 0.24]);
    k.put('cyl', 'iron', BRASS, [0, 0.86, -0.2], [0.12, 0.42, 0.12]);
    k.put('cyl', 'iron', GOLD, [0, 0.53, -0.1], [0.24 - v * 0.03, 0.04, 0.24 - v * 0.03]);
    k.put('slab', 'wood', WOOD, [0, 1.18, -0.2], [0.8, 0.04, 0.05], [0, 0.4 + v * 0.5, 0]);
  },
  clock(k) {
    k.put('box', 'wood', WOOD, [0, 0.6, -0.32], [0.42, 1.2, 0.26]);
    k.put('cone', 'wood', OLD, [0, 1.3, -0.32], [0.56, 0.22, 0.36]);
    k.put('cyl', 'bone', BONE, [0, 0.98, -0.18], [0.3, 0.02, 0.3], [LIE, 0, 0]);
    k.put('slab', 'dark', DARK, [-0.045, 1.0, -0.165], [0.02, 0.1, 0.01], [0, 0, 1.3]); // eleven past nine
    k.put('slab', 'dark', DARK, [0.05, 1.02, -0.165], [0.015, 0.12, 0.01], [0, 0, -1.1]);
    k.put('cyl', 'iron', BRASS, [0, 0.46, -0.18], [0.14, 0.02, 0.14], [LIE, 0, 0]);
    k.put('slab', 'iron', BRASS, [0, 0.62, -0.18], [0.015, 0.3, 0.01]);
  },
  mirror(k) {
    k.put('cyl', 'iron', IRON, [0, 0.3, 0], [0.07, 0.6, 0.07]);
    k.put('cyl', 'iron', IRON, [0, 0.03, 0], [0.4, 0.06, 0.4]);
    k.put('cyl', 'iron', BRASS, [0, 0.8, 0], [0.76, 0.05, 0.76], [0.95, 0, 0]);
    k.put('cyl', 'glass', 0xe8f3f7, [0, 0.82, 0.02], [0.68, 0.05, 0.68], [0.95, 0, 0]);
  },
  fern(k, s) {
    k.put('cyl', 'clay', 0x8a5a3c, [0, 0.12, 0], [0.3, 0.24, 0.3]);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + s;
      k.put('cone', 'cloth', i % 2 ? 0x9cb98a : 0x7f9f74, [Math.cos(a) * 0.17, 0.38, Math.sin(a) * 0.17], [0.07, 0.42, 0.025], [Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75]);
    }
  },
  brazier(k) {
    for (let i = 0; i < 3; i++) k.put('cyl', 'iron', IRON, [Math.cos(i * 2.1) * 0.16, 0.2, Math.sin(i * 2.1) * 0.16], [0.04, 0.42, 0.04]);
    k.put('cyl', 'iron', IRON, [0, 0.42, 0], [0.5, 0.14, 0.5]);
    k.put('ring', 'iron', BRASS, [0, 0.49, 0], [0.26, 0.26, 0.3], [LIE, 0, 0]);
    for (let i = 0; i < 5; i++) k.put('rock', 'glow', 0xff7a2a, [Math.cos(i * 1.3) * 0.12, 0.52, Math.sin(i * 1.3) * 0.12], 0.12);
    k.put('cone', 'glow', 0xffa040, [0, 0.66, 0], [0.17, 0.3, 0.17]);
  },
  boat(k) {
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) k.put('slab', 'wood', i % 2 ? OLD : WOOD, [d * (0.1 + i * 0.07), 0.08 + i * 0.09, 0], [0.09, 0.03, 0.92 - i * 0.04], [0, 0, d * (0.5 + i * 0.25)]);
    for (const z of [-0.25, 0.2]) k.put('slab', 'wood', WOOD, [0, 0.24, z], [0.44, 0.03, 0.1]);
    k.put('cone', 'wood', OLD, [0, 0.2, 0.52], [0.24, 0.24, 0.2], [LIE, 0, 0]);
  },
  mask(k, _s, v) {
    k.put('box', 'stone', k.stone, [0, 0.35, -0.2], [0.34, 0.7, 0.3]);
    k.put('ball', 'glass', 0x23202b, [0, 0.95, -0.16], [0.32, 0.42, 0.16]);
    for (const x of [-0.07, 0.07]) if (v !== 2 || x < 0) k.put('slab', 'bone', BONE, [x, 1.0, -0.08], [0.07, v === 1 ? 0.012 : 0.035, 0.01]);
    k.put('slab', 'bone', BONE, [0, 0.86, -0.085], [0.08, v === 0 ? 0.08 : 0.015, 0.01]);
    k.put('slab', 'iron', GOLD, [0, 0.55, -0.045], [0.24, 0.07, 0.01]);
  },
  crown(k, _s, v) {
    k.put('cyl', 'stone', k.stone, [0, 0.3, 0], [0.42, 0.6, 0.42]);
    const mat = v === 0 ? 'iron' : v === 1 ? 'glass' : 'bone';
    const hex = v === 0 ? GOLD : v === 1 ? 0xffe6c0 : BONE;
    k.put('ring', mat, hex, [0, 0.67, 0], [0.17, 0.17, 0.24], [LIE + 0.12, 0, 0]);
    for (let i = 0; i < 5; i++) if (i !== v + 1) k.put('cone', mat, hex, [Math.cos(i * 1.257) * 0.16, 0.76, Math.sin(i * 1.257) * 0.16], [0.06, 0.17, 0.06]);
  },
  plate(k) {
    k.put('cyl', 'stone', k.stone, [0, 0.3, 0], [0.4, 0.6, 0.4]);
    k.put('cyl', 'iron', BRASS, [0, 0.65, 0.02], [0.66, 0.05, 0.66], [0.3, 0, 0]);
    for (let i = 0; i < 4; i++) k.put('slab', 'dark', DARK, [-0.12 + (i % 2) * 0.24, 0.69 - (i > 1 ? 0.07 : 0), i > 1 ? 0.16 : -0.08], [0.16, 0.006, 0.02], [0.3, i % 2 ? 0.5 : -0.3, 0]);
  },
  telescope(k) {
    for (let i = 0; i < 3; i++) k.put('cyl', 'wood', WOOD, [Math.cos(i * 2.1) * 0.14, 0.4, Math.sin(i * 2.1) * 0.14], [0.035, 0.84, 0.035], [-Math.sin(i * 2.1) * 0.3, 0, Math.cos(i * 2.1) * 0.3]);
    k.put('cyl', 'iron', BRASS, [0, 0.9, 0.05], [0.13, 0.62, 0.13], [LIE - 0.25, 0, 0]);
    k.put('cyl', 'iron', BRASS, [0, 0.98, 0.36], [0.17, 0.08, 0.17], [LIE - 0.25, 0, 0]);
    k.put('cyl', 'glass', 0xcfe4ee, [0, 0.99, 0.41], [0.14, 0.02, 0.14], [LIE - 0.25, 0, 0]);
  },
  mural(k, s) {
    // hung flat on the wall in a plain frame. What is painted stands a finger's width proud: any less sinks into the board
    k.put('slab', 'stone', 0x8d8470, [0, 0.72, -0.465], [0.9, 0.72, 0.03]);
    for (const y of [0.34, 1.1]) k.put('slab', 'wood', OLD, [0, y, -0.45], [0.98, 0.06, 0.07]);
    for (const x of [-0.46, 0.46]) k.put('slab', 'wood', OLD, [x, 0.72, -0.45], [0.06, 0.82, 0.07]);
    k.put('slab', 'clay', 0x2f4f5a, [0, 0.46, -0.435], [0.86, 0.17, 0.03]); // the water
    for (let i = 0; i < 6; i++) {
      const x = -0.33 + i * 0.13;
      k.put('slab', 'clay', [0x7a2f22, 0x3f5a34, 0x8a6a2a][(i + s) % 3], [x, 0.66, -0.43], [0.08, 0.26, 0.03]);
      k.put('ball', 'clay', 0xd8b08a, [x, 0.85, -0.425], [0.085, 0.09, 0.05]);
    }
    k.put('cone', 'clay', 0xe8b23a, [0.02, 1.0, -0.425], [0.09, 0.13, 0.04]); // the lamp they share
  },
  knots(k, s) {
    k.put('box', 'stone', k.stone, [0, 0.4, -0.34], [0.26, 0.8, 0.2]);
    k.put('cyl', 'cloth', 0xa08a5c, [0, 0.52, -0.21], [0.04, 0.5, 0.04]);
    for (let i = 0; i <= s % 3; i++) k.put('ball', 'cloth', 0xb59c68, [0, 0.64 - i * 0.14, -0.205], 0.09);
    k.put('ring', 'cloth', 0xa08a5c, [0, 0.27, -0.2], [0.07, 0.07, 0.1]);
  },
  artwork(k, s) {
    k.put('cyl', 'wood', OLD, [0, 0.22, 0], [0.46, 0.44, 0.46]);
    k.put('cyl', 'iron', BRASS, [0, 0.66, 0], [0.05, 0.44, 0.05]);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + s;
      k.put('cyl', 'iron', BRASS, [Math.cos(a) * 0.1, 0.8 + (i % 3) * 0.06, Math.sin(a) * 0.1], [0.02, 0.26, 0.02], [Math.sin(a), 0, -Math.cos(a)]);
      k.put(i % 2 ? 'ball' : 'slab', i % 2 ? 'glass' : 'iron', i % 2 ? 0xbdeef7 : GOLD, [Math.cos(a) * 0.22, 0.86 + (i % 3) * 0.06, Math.sin(a) * 0.22], [0.06, 0.09, 0.03]);
    }
    k.put('ball', 'clay', WAX, [0.16, 0.48, 0.1], 0.05);
  },
};
