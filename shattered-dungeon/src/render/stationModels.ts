/**
 * Things a hero can bump into that nothing used to draw (docs/next-phases-plan.md 10C): the three forge stations, the
 * campfire with its trader, and a wall weak enough to break.
 */
import * as THREE from 'three';
import type { CraftStationKind } from '../core/types';
import { BevelBox, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, lathe, limb, part, sharedMat } from './modelKit';
import { finishModel, makeShadow, mergeStaticParts } from './models';

const std = (key: string, color: number, roughness = 0.9, metalness = 0) => sharedMat(`station_${key}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));
const lit = (key: string, color: number, opacity = 1) =>
  sharedMat(`station_lit_${key}`, () => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));

const wood = () => std('wood', 0x5c4129, 0.86);
const steel = () => std('steel', 0x5d6167, 0.42, 0.7);
const iron = () => std('iron', 0x393b40, 0.55, 0.6);
const stone = () => std('stone', 0x6b635a, 0.94);
const soot = () => std('soot', 0x16120f, 1);
const copper = () => std('copper', 0xa8633a, 0.35, 0.75);

function done(body: THREE.Group, shadow: number, name: string): THREE.Group {
  mergeStaticParts(body);
  const root = new THREE.Group();
  root.name = name;
  root.add(makeShadow(shadow), body);
  return finishModel(root);
}

export function createStationMesh(kind: CraftStationKind, used: boolean): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'anvil') {
    // a horned anvil on an iron-bound stump, a hammer across its face
    g.add(part(new SmoothCylinder(0.24, 0.28, 0.3, 14), wood(), [0, 0.15, 0]));
    for (const y of [0.07, 0.24]) g.add(part(new SmoothTorus(0.262 - y * 0.06, 0.014, 6, 24), iron(), [0, y, 0], [Math.PI / 2, 0, 0]));
    g.add(part(new BevelBox(0.3, 0.07, 0.2), steel(), [0, 0.335, 0]));
    g.add(part(new BevelBox(0.16, 0.12, 0.12), steel(), [0, 0.42, 0]));
    g.add(part(new BevelBox(0.42, 0.11, 0.19), steel(), [-0.02, 0.53, 0]));
    g.add(part(new SmoothCone(0.075, 0.24, 14), steel(), [0.3, 0.545, 0], [0, 0, -Math.PI / 2]));
    if (used) {
      // the hammer has fallen, and the face is split
      g.add(part(new BevelBox(0.012, 0.012, 0.17), soot(), [-0.06, 0.586, 0], [0, 0.5, 0]));
      g.add(limb(wood(), [0.2, 0.03, 0.3], [0.42, 0.03, 0.16], 0.016), part(new BevelBox(0.07, 0.07, 0.13), iron(), [0.2, 0.04, 0.3], [0, -0.6, 0]));
    } else {
      g.add(limb(wood(), [-0.18, 0.61, 0.09], [0.1, 0.61, -0.05], 0.015), part(new BevelBox(0.07, 0.07, 0.13), iron(), [0.09, 0.625, -0.045], [0, 0.46, 0]));
      g.add(part(new BevelBox(0.09, 0.008, 0.05), lit('hot', 0xff8a34), [-0.12, 0.589, -0.04]));
    }
    return done(g, 0.8, 'station:anvil');
  }
  if (kind === 'brazier') {
    // an iron bowl on three clawed legs, runes round the rim, cold blue-violet coals: not a wall fire
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const c = Math.cos(a), s = Math.sin(a);
      g.add(limb(iron(), [c * 0.29, 0.02, s * 0.29], [c * 0.15, 0.4, s * 0.15], 0.026, 0.02), part(new SmoothSphere(0.036, 8, 6), iron(), [c * 0.29, 0.03, s * 0.29]));
    }
    g.add(part(new SmoothTorus(0.2, 0.012, 6, 24), iron(), [0, 0.2, 0], [Math.PI / 2, 0, 0]));
    g.add(part(lathe([[0.03, 0.38], [0.16, 0.41], [0.26, 0.5], [0.29, 0.58], [0.26, 0.58], [0.22, 0.52], [0, 0.49]], 24), copper()));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.add(part(new BevelBox(0.035, 0.05, 0.012), used ? soot() : lit('rune', 0xb79bff), [Math.sin(a) * 0.277, 0.53, Math.cos(a) * 0.277], [0.35, a, 0]));
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      g.add(part(new SmoothSphere(0.055, 8, 6), used ? soot() : i % 2 ? lit('coal', 0x8d6bff) : iron(), [Math.cos(a) * 0.12 * (i ? 1 : 0), 0.54, Math.sin(a) * 0.12 * (i ? 1 : 0)], [i, i, 0], [1, 0.7, 1.1]));
    }
    return done(g, 0.75, 'station:brazier');
  }
  // a bench with a copper still, a coil, and glass under the spout
  g.add(part(new BevelBox(0.82, 0.05, 0.44), wood(), [0, 0.4, 0]));
  for (const x of [-0.35, 0.35]) for (const z of [-0.16, 0.16]) g.add(part(new BevelBox(0.055, 0.38, 0.055), wood(), [x, 0.19, z]));
  g.add(part(new BevelBox(0.7, 0.03, 0.05), wood(), [0, 0.12, 0]));
  g.add(part(new SmoothCylinder(0.13, 0.15, 0.06, 16), stone(), [-0.2, 0.455, 0]));
  g.add(part(lathe([[0.06, 0], [0.13, 0.04], [0.145, 0.11], [0.1, 0.19], [0.04, 0.24], [0.035, 0.32], [0.05, 0.34], [0, 0.36]], 20), copper(), [-0.2, 0.485, 0]));
  g.add(limb(copper(), [-0.19, 0.8, 0], [0.1, 0.74, 0], 0.022, 0.016), limb(copper(), [0.1, 0.74, 0], [0.2, 0.6, 0], 0.016, 0.012));
  const glass = lit('glass', 0xbfd8dc, 0.38);
  g.add(part(new SmoothSphere(0.075, 14, 10), glass, [0.21, 0.5, 0]), part(new SmoothCylinder(0.024, 0.03, 0.07, 12), glass, [0.21, 0.58, 0]));
  if (used) g.add(part(new BevelBox(0.1, 0.006, 0.12), soot(), [0.02, 0.43, 0.1], [0, 0.4, 0]));
  else {
    g.add(part(new SmoothSphere(0.06, 12, 8), lit('elixir', 0x59d6a0), [0.21, 0.485, 0], undefined, [1, 0.72, 1]));
    for (const [x, col] of [[0.05, 0xd45a5a], [0.34, 0x5a8fd4]] as const) {
      g.add(part(new SmoothCylinder(0.03, 0.034, 0.08, 10), lit(`vial_${col}`, col), [x, 0.465, 0.14]), part(new SmoothCylinder(0.014, 0.014, 0.03, 8), wood(), [x, 0.52, 0.14]));
    }
    g.add(part(new SmoothCone(0.03, 0.05, 8), lit('burner', 0xffa03c), [-0.2, 0.45, 0.12]));
  }
  return done(g, 0.95, 'station:distillation');
}

/** A ring of stones with crossed logs and a pot on a hook. The flame is a mesh of its own, so it alone can flicker. */
export function createCampfireMesh(): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    g.add(part(new SmoothSphere(0.07, 8, 6), stone(), [Math.cos(a) * 0.28, 0.035, Math.sin(a) * 0.28], [0, i * 1.7, 0], [1.15, 0.75, 0.9]));
  }
  g.add(part(new SmoothCylinder(0.22, 0.22, 0.012, 18), soot(), [0, 0.012, 0]));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    g.add(limb(wood(), [Math.cos(a) * 0.22, 0.03, Math.sin(a) * 0.22], [-Math.cos(a) * 0.03, 0.17, -Math.sin(a) * 0.03], 0.034, 0.026));
  }
  for (let i = 0; i < 5; i++) g.add(part(new SmoothSphere(0.028, 7, 5), lit('ember', 0xff7a2a), [Math.cos(i * 1.3) * 0.09, 0.035, Math.sin(i * 1.3) * 0.09]));
  return done(g, 0.8, 'campfire');
}

export function createCampFlame(phase: number): THREE.Group {
  const g = new THREE.Group();
  const outer = lit('flame_out', 0xff8a2c, 0.55);
  const inner = lit('flame_in', 0xffe2a0);
  for (const [x, z, s] of [[0, 0, 1], [0.07, 0.04, 0.66], [-0.06, 0.05, 0.58]] as const) {
    g.add(part(new SmoothCone(0.09 * s, 0.36 * s, 10), outer, [x, 0.08 + 0.18 * s, z]));
    g.add(part(new SmoothCone(0.045 * s, 0.22 * s, 8), inner, [x, 0.08 + 0.11 * s, z]));
  }
  mergeStaticParts(g);
  g.userData.flicker = phase;
  return g;
}

/** Hairline cracks and fallen grit on each open face of a wall that can be broken. `faces` point out of the wall. */
export function createWeakWallMesh(faces: readonly { dx: number; dz: number }[]): THREE.Group {
  const root = new THREE.Group();
  root.name = 'weakwall';
  // a jagged main crack from the floor up, with two branches: [x, y] points on the face
  const lines: [number, number][][] = [
    [[-0.06, 0.02], [0.04, 0.2], [-0.05, 0.38], [0.09, 0.56], [0.02, 0.74], [0.11, 0.9]],
    [[-0.05, 0.38], [-0.2, 0.47], [-0.27, 0.64]],
    [[0.09, 0.56], [0.24, 0.6], [0.31, 0.49]],
  ];
  for (const f of faces) {
    const g = new THREE.Group();
    lines.forEach((pts, n) => {
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        const len = Math.hypot(bx - ax, by - ay);
        g.add(part(new BevelBox((n ? 0.016 : 0.03) * (1 - i * 0.09), len + 0.012, 0.014), soot(), [(ax + bx) / 2, (ay + by) / 2, 0.012], [0, 0, -Math.atan2(bx - ax, by - ay)]));
      }
    });
    for (const [x, z, s] of [[-0.16, 0.1, 1], [0.05, 0.14, 0.7], [0.2, 0.08, 0.85], [-0.02, 0.07, 0.5]] as const) g.add(part(new BevelBox(0.07 * s, 0.045 * s, 0.06 * s), stone(), [x, 0.02 * s, z], [0, x * 9, 0]));
    mergeStaticParts(g);
    g.rotation.y = Math.atan2(f.dx, f.dz);
    g.position.set(f.dx * 0.5, 0, f.dz * 0.5);
    root.add(g);
  }
  return finishModel(root);
}
