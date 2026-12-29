import * as THREE from 'three';
import type { Enemy } from '../core/types';
import {
  bladeGeo,
  BevelBox,
  capsuleLimb,
  chainLinks,
  gearGeo,
  lathe,
  limb,
  part,
  robe,
  roundRect,
  sharedMat,
  slab,
  SmoothCone,
  SmoothCylinder,
  SmoothSphere,
  SmoothTorus,
  wingGeo,
  type V3,
} from './modelKit';
import { buildChest, MIMIC_JAW_OPEN } from './chestModel';
import type { FoeRig, JointName } from './foeJoints';

/**
 * Sculpted monster models (the art pass that replaced the box-stack placeholders). Each builder adds its parts straight
 * to `body` (front is +z, feet on y = 0, about 0.9 tall before the template's scale), so mergeStaticParts in
 * createEnemyModel bakes them into a few draw calls. `main` and `accent` are the per-kind palette materials, so elite
 * and variant tints still apply; everything else comes from the shared materials below.
 */
export interface MonsterCtx {
  body: THREE.Group;
  main: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  enemy: Enemy;
  /** Parts that move on their own hang on this (foeJoints.ts). */
  rig?: FoeRig;
}

const std = (key: string, color: number, roughness = 0.7, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  sharedMat(`mm_${key}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra }));
const glow = (color: number, intensity = 1.4) =>
  sharedMat(`mm_glow_${color}_${intensity}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 }));
const voidMat = () => sharedMat('mm_void', () => new THREE.MeshBasicMaterial({ color: 0x07080c }));
const steel = () => std('steel', 0xaeb8c4, 0.32, 0.78);
const darkIron = () => std('dark_iron', 0x3b4048, 0.48, 0.7);
const gold = () => std('gold', 0xe0b040, 0.26, 0.85);
const leather = () => std('leather', 0x4a2f1d, 0.86);
const darkCloth = () => std('dark_cloth', 0x24202a, 0.92);
const wood = () => std('wood', 0x5b3a1e, 0.85);
const skin = () => std('skin', 0xd9a988, 0.72);
const bone = () => std('bone', 0xe8e2cf, 0.62);
const tooth = () => std('tooth', 0xf8f3e3, 0.35);
const stone = () => std('stone', 0x6b6660, 0.95);
const hex = (c: string | undefined, fallback: number) => (c ? new THREE.Color(c).getHex() : fallback);

function mirror(fn: (s: number) => void): void {
  fn(-1);
  fn(1);
}

/** Two legs: thigh + shin as tapered limbs with a knee joint and a rounded boot. */
function legs(
  b: THREE.Group,
  thigh: THREE.Material,
  shin: THREE.Material,
  boot: THREE.Material,
  o: { x?: number; hip?: number; knee?: number; r?: number; bend?: number; spread?: number; stride?: number } = {},
  rig?: FoeRig
): void {
  const x = o.x ?? 0.085;
  const hip = o.hip ?? 0.34;
  const kneeY = o.knee ?? 0.18;
  const r = o.r ?? 0.05;
  const bend = o.bend ?? 0.025;
  const spread = o.spread ?? 0.01;
  const stride = o.stride ?? 0;
  mirror((s) => {
    const from = b.children.length;
    const z = stride * s;
    const knee: V3 = [s * (x + spread * 0.5), kneeY, z + bend];
    const ankle: V3 = [s * (x + spread), 0.07, z];
    b.add(...capsuleLimb(thigh, [s * x, hip, 0], knee, r, r * 0.86));
    b.add(limb(shin, knee, ankle, r * 0.86, r * 0.7));
    b.add(part(new SmoothSphere(r * 1.0, 12, 8), boot, [ankle[0], 0.042, z + 0.028], undefined, [0.95, 0.72, 1.55]));
    rig?.attach(s < 0 ? 'legL' : 'legR', [s * x, hip, 0], b.children.slice(from));
  });
}

/** A horn, tail or tentacle: straight pieces through the points, tapering from r0 to r1. */
function chain(b: THREE.Group, mat: THREE.Material, pts: V3[], r0: number, r1: number, segs = 6): void {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) b.add(limb(mat, pts[i], pts[i + 1], r0 + ((r1 - r0) * i) / n, r0 + ((r1 - r0) * (i + 1)) / n, segs));
}

/** Cloth open down the front by `gap` radians, its hem torn into points `jag` deep. The first profile point is the hem. */
function tornCloak(profile: [number, number][], gap: number, jag: number, segs = 18): THREE.LatheGeometry {
  const g = lathe(profile, segs, gap / 2, Math.PI * 2 - gap);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= segs; i++) if (i % 2) pos.setY(i * profile.length, pos.getY(i * profile.length) + jag * (i % 4 === 1 ? 1 : 0.6));
  g.computeVertexNormals();
  return g;
}

/** One arm: upper arm with shoulder ball, forearm, and a hand (or fist) at the wrist. */
function arm(b: THREE.Group, upper: THREE.Material, fore: THREE.Material, hand: THREE.Material, sh: V3, el: V3, wr: V3, r = 0.04): void {
  b.add(...capsuleLimb(upper, sh, el, r * 1.15, r));
  b.add(limb(fore, el, wr, r, r * 0.82));
  b.add(part(new SmoothSphere(r * 1.15, 10, 8), hand, wr, undefined, [1, 1.05, 1.1]));
}

/** Everything `build` adds to the body hangs on one joint. */
function hang(c: MonsterCtx, name: JointName, pivot: V3, build: () => void, parent?: JointName): void {
  const from = c.body.children.length;
  build();
  c.rig?.attach(name, pivot, c.body.children.slice(from), parent);
}

/** A pair of small glowing eyes. */
function eyes(b: THREE.Group, mat: THREE.Material, y: number, z: number, dx: number, r = 0.02, squint = 1): void {
  mirror((s) => b.add(part(new SmoothSphere(r, 10, 8), mat, [s * dx, y, z], [0, 0, s * 0.25], [1.2, squint, 0.7])));
}

/** A hooded robe figure, shared by the casters: rippled robe, sleeves, hood with a dark face. Returns the hood centre. */
function robedFigure(
  b: THREE.Group,
  cloth: THREE.Material,
  trim: THREE.Material,
  o: { hem?: number; height?: number; hunch?: number; sleeve?: THREE.Material; pointed?: boolean } = {}
): V3 {
  const hem = o.hem ?? 0.27;
  const h = o.height ?? 0.66;
  const hunch = o.hunch ?? 0;
  b.add(part(robe([[hem, 0.0], [hem * 0.93, 0.08], [hem * 0.72, h * 0.45], [0.15, h * 0.82], [0.12, h * 0.95], [0.05, h]], 8, 0.028), cloth));
  b.add(part(new SmoothTorus(hem * 0.97, 0.018, 8, 32), trim, [0, 0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8]));
  // a mantle over the shoulders and a belt cord
  b.add(part(lathe([[0.19, h * 0.74], [0.17, h * 0.84], [0.1, h * 0.95]], 22), cloth));
  b.add(part(new SmoothTorus(0.13, 0.014, 8, 24), trim, [0, h * 0.6, 0], [Math.PI / 2 - 0.08, 0, 0]));
  const hood: V3 = [0, h + 0.1, 0.02 + hunch];
  b.add(part(new SmoothSphere(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78), cloth, hood, [-0.35 - hunch, 0, 0], [1, 1.08, 1.1]));
  if (o.pointed) b.add(part(new SmoothCone(0.085, 0.2, 14), cloth, [0, hood[1] + 0.12, hood[2] - 0.05], [-0.5, 0, 0]));
  b.add(part(new SmoothSphere(0.092, 14, 10), voidMat(), [0, hood[1] - 0.015, hood[2] + 0.075], undefined, [1, 1.05, 0.7]));
  return hood;
}

/** Sleeve (a widening cone from shoulder to cuff) and a hand. */
function sleeve(b: THREE.Group, cloth: THREE.Material, hand: THREE.Material, sh: V3, cuff: V3, r = 0.05): void {
  b.add(limb(cloth, sh, cuff, r * 0.8, r * 1.25));
  b.add(part(new SmoothSphere(r * 0.75, 10, 8), hand, [cuff[0], cuff[1] - 0.03, cuff[2] + 0.02]));
}

/** True when the kind has a sculpted model (content validator). */
/** Kinds sculpted directly in models.ts createEnemyModel rather than here. */
const SCULPTED_IN_MODELS = new Set(['rat', 'albino_rat', 'fetid_rat', 'gnoll']);

export function hasSculptedModel(kind: string): boolean {
  return kind in BUILDERS || SCULPTED_IN_MODELS.has(kind);
}

/** Returns true when the kind has a sculpted model here. */
export function buildMonster(c: MonsterCtx): boolean {
  const f = BUILDERS[c.enemy.kind];
  if (!f) return false;
  f(c);
  return true;
}

const BUILDERS: Record<string, (c: MonsterCtx) => void> = {
  skeleton(c) {
    const { body: b, main: boneMat } = c;
    // Skull with deep sockets and cold pinpoint eyes, cheekbones, a jaw that hangs
    hang(c, 'head', [0, 0.765, 0], () => {
      b.add(part(new SmoothSphere(0.12, 18, 14), boneMat, [0, 0.85, 0.015], undefined, [0.88, 0.9, 1.06]));
      b.add(part(new BevelBox(0.13, 0.06, 0.1), boneMat, [0, 0.775, 0.075]));
      b.add(part(new BevelBox(0.1, 0.022, 0.02), tooth(), [0, 0.745, 0.122]));
      mirror((s) => {
        b.add(part(new SmoothSphere(0.043, 10, 8), voidMat(), [s * 0.049, 0.862, 0.1], [-0.25, 0, 0], [1, 1.05, 0.6]));
        b.add(part(new SmoothSphere(0.016, 8, 6), glow(0x67e8f9, 2), [s * 0.049, 0.862, 0.124]));
      });
      b.add(part(new SmoothCone(0.018, 0.035, 3), voidMat(), [0, 0.795, 0.13], [Math.PI, 0, 0]));
    });
    hang(c, 'jaw', [0, 0.765, 0.0], () => b.add(part(new BevelBox(0.115, 0.04, 0.11), boneMat, [0, 0.715, 0.065], [0.18, 0, 0])), 'head');
    // An open rib cage: rings with air between them, a bare spine down to the hips
    for (let i = 0; i < 6; i++) b.add(part(new SmoothSphere(0.022, 8, 6), boneMat, [0, 0.4 + i * 0.058, -0.05], undefined, [1.15, 0.85, 1]));
    b.add(limb(boneMat, [0, 0.66, -0.03], [0, 0.78, 0], 0.024, 0.02));
    [0.1, 0.132, 0.138, 0.118].forEach((r, i) => b.add(part(new SmoothTorus(r, 0.0135, 6, 20), boneMat, [0, 0.655 - i * 0.052, 0.005 + i * 0.006], [Math.PI / 2 + 0.12, 0, 0], [1, 0.78, 1])));
    b.add(part(new BevelBox(0.032, 0.15, 0.02), boneMat, [0, 0.595, 0.112], [-0.1, 0, 0]));
    b.add(limb(boneMat, [-0.18, 0.67, -0.01], [0.18, 0.67, -0.01], 0.017));
    // Hip bones flare like two shells; a strip of shroud is all the cloth left
    mirror((s) => b.add(part(new SmoothSphere(0.06, 12, 8), boneMat, [s * 0.052, 0.375, -0.012], [0.2, 0, s * 0.55], [0.55, 1, 0.85])));
    b.add(part(new BevelBox(0.075, 0.2, 0.012), darkCloth(), [0.012, 0.255, 0.05], [-0.12, 0, 0.06]), part(new BevelBox(0.1, 0.24, 0.012), darkCloth(), [-0.01, 0.245, -0.07], [0.14, 0, -0.05]));
    // Legs: femur, knee, tibia, foot, planted apart
    mirror((s) => {
      const from = b.children.length;
      const x = s * 0.075;
      b.add(...capsuleLimb(boneMat, [x, 0.355, 0], [s * 0.115, 0.2, 0.035], 0.02, 0.03));
      b.add(...capsuleLimb(boneMat, [s * 0.115, 0.2, 0.035], [s * 0.115, 0.045, 0], 0.018, 0.02));
      b.add(part(new BevelBox(0.06, 0.03, 0.13), boneMat, [s * 0.12, 0.018, 0.035], [0, s * 0.25, 0]));
      c.rig?.attach(s < 0 ? 'legL' : 'legR', [x, 0.36, 0], b.children.slice(from));
    });
    // Sword arm held out from the body, the notched blade up where it shows; shield arm out the other side
    hang(c, 'armR', [0.18, 0.67, -0.01], () => {
      b.add(...capsuleLimb(boneMat, [0.18, 0.67, -0.01], [0.28, 0.53, 0.0], 0.026, 0.021));
      b.add(...capsuleLimb(boneMat, [0.28, 0.53, 0.0], [0.29, 0.47, 0.16], 0.018, 0.016));
      b.add(part(new SmoothSphere(0.03, 10, 8), boneMat, [0.29, 0.465, 0.18]));
      const tilt: V3 = [0.12, 0, -0.5];
      b.add(part(bladeGeo(0.48, 0.066, 0.014, 0.1), std('old_blade', 0xb4ada0, 0.5, 0.35), [0.3, 0.485, 0.185], tilt));
      b.add(part(new BevelBox(0.15, 0.024, 0.032), darkIron(), [0.297, 0.48, 0.184], tilt));
      b.add(limb(leather(), [0.292, 0.47, 0.182], [0.258, 0.405, 0.174], 0.014));
    });
    hang(c, 'armL', [-0.18, 0.67, -0.01], () => {
      b.add(...capsuleLimb(boneMat, [-0.18, 0.67, -0.01], [-0.27, 0.54, 0.02], 0.026, 0.021));
      b.add(...capsuleLimb(boneMat, [-0.27, 0.54, 0.02], [-0.26, 0.47, 0.14], 0.018, 0.016));
      // Round shield with a wedge hacked out of it
      const shield = new SmoothCylinder(0.155, 0.155, 0.026, 22, 1, false, 0.5, Math.PI * 1.78);
      shield.rotateX(Math.PI / 2);
      b.add(part(shield, wood(), [-0.29, 0.5, 0.17], [-0.2, -0.5, 0]));
      b.add(part(new SmoothTorus(0.155, 0.014, 6, 24, Math.PI * 1.78), darkIron(), [-0.29, 0.5, 0.17], [-0.2, -0.5, -1.07 + Math.PI * 0.22]));
      b.add(part(new SmoothSphere(0.036, 10, 8), darkIron(), [-0.297, 0.503, 0.187], [-0.2, -0.5, 0], [1, 1, 0.6]));
    });
  },

  prison_guard(c) {
    const { body: b, main, accent } = c;
    // Chain Warden: armoured warden with a tower shield, great helm and a chained flail
    const st = steel();
    legs(b, darkIron(), st, darkIron(), { x: 0.1, r: 0.06, hip: 0.36, spread: 0.02 }, c.rig);
    b.add(part(lathe([[0.15, 0.3], [0.18, 0.36], [0.2, 0.5], [0.22, 0.6], [0.2, 0.66], [0.11, 0.7]], 24), st));
    b.add(part(new BevelBox(0.17, 0.28, 0.03), main, [0, 0.32, 0.17], [-0.1, 0, 0])); // tabard
    b.add(part(new SmoothTorus(0.17, 0.022, 8, 26), leather(), [0, 0.37, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new BevelBox(0.06, 0.05, 0.03), gold(), [0, 0.37, 0.175]));
    // Iron gorget & hanging gaoler's key ring on the hip
    b.add(part(new SmoothTorus(0.14, 0.024, 8, 20), darkIron(), [0, 0.67, 0.01], [Math.PI / 2 + 0.12, 0, 0]));
    b.add(part(new SmoothTorus(0.032, 0.006, 6, 12), gold(), [-0.18, 0.33, 0.06], [0, Math.PI / 2, 0]));
    b.add(limb(gold(), [-0.18, 0.30, 0.06], [-0.18, 0.22, 0.06], 0.006));
    mirror((s) => {
      b.add(part(new SmoothSphere(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), st, [s * 0.22, 0.63, 0], [0, 0, -s * 0.35], [1.05, 0.9, 1.05]));
      b.add(part(new SmoothTorus(0.085, 0.012, 6, 20), gold(), [s * 0.235, 0.61, 0], [Math.PI / 2, -s * 0.35, 0]));
    });
    // Great helm with visor slit and glowing eyes behind it
    b.add(part(lathe([[0.12, 0.68], [0.135, 0.72], [0.14, 0.84], [0.115, 0.92], [0.05, 0.96], [0.0, 0.965]], 24), st));
    b.add(part(new BevelBox(0.2, 0.032, 0.05), voidMat(), [0, 0.82, 0.12]));
    eyes(b, accent, 0.82, 0.13, 0.04, 0.016, 0.6);
    b.add(part(new BevelBox(0.03, 0.2, 0.03), gold(), [0, 0.84, 0.13]));
    b.add(part(new SmoothCone(0.04, 0.12, 10), main, [0, 0.99, -0.02], [-0.3, 0, 0]));
    // Shield arm and tower shield
    hang(c, 'armL', [-0.22, 0.6, 0], () => {
      arm(b, st, st, darkIron(), [-0.22, 0.6, 0], [-0.28, 0.46, 0.06], [-0.26, 0.38, 0.16], 0.045);
      b.add(part(slab(roundRect(0.36, 0.56, 0.08), 0.045), darkIron(), [-0.3, 0.42, 0.2], [0, -0.35, 0]));
      b.add(part(slab(roundRect(0.3, 0.5, 0.06), 0.03), main, [-0.29, 0.42, 0.225], [0, -0.35, 0]));
      b.add(part(new SmoothSphere(0.06, 14, 10), accent, [-0.28, 0.44, 0.25], [0, -0.35, 0], [1, 1, 0.5]));
      for (const y of [0.25, 0.6]) b.add(part(new BevelBox(0.3, 0.025, 0.02), darkIron(), [-0.29, y, 0.235], [0, -0.35, 0]));
    });
    // Flail arm: haft, chain, spiked iron ball
    hang(c, 'armR', [0.22, 0.6, 0], () => {
      arm(b, st, st, darkIron(), [0.22, 0.6, 0], [0.29, 0.47, 0.05], [0.28, 0.42, 0.18], 0.045);
      b.add(limb(wood(), [0.28, 0.36, 0.14], [0.28, 0.5, 0.25], 0.018));
      b.add(...chainLinks(darkIron(), [0.28, 0.5, 0.25], [0.34, 0.3, 0.34], 0.022, 0.006));
      b.add(part(new THREE.IcosahedronGeometry(0.07, 1), darkIron(), [0.35, 0.25, 0.36]));
      for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as V3[]) {
        const cone = part(new SmoothCone(0.022, 0.06, 6), st, [0.35 + d[0] * 0.08, 0.25 + d[1] * 0.08, 0.36 + d[2] * 0.08]);
        cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d));
        b.add(cone);
      }
    });
  },

  razor_phantom({ body: b, main, accent, rig }) {
    // Vex, Razor Phantom: crouched blade-dancer, porcelain mask, long scarf tails, two curved blades held reversed
    const wrap = darkCloth();
    legs(b, main, wrap, wrap, { x: 0.11, hip: 0.32, knee: 0.2, bend: 0.12, spread: 0.06, r: 0.045, stride: 0.05 }, rig);
    b.add(part(lathe([[0.12, 0.3], [0.14, 0.36], [0.15, 0.48], [0.17, 0.58], [0.1, 0.65]], 22), main, [0, 0, 0.03], [0.2, 0, 0]));
    b.add(part(new SmoothTorus(0.135, 0.02, 8, 24), accent, [0, 0.37, 0.06], [Math.PI / 2 + 0.2, 0, 0]));
    // Scarf around the neck, two tails streaming behind
    b.add(part(new SmoothTorus(0.1, 0.035, 10, 24), accent, [0, 0.63, 0.1], [Math.PI / 2 + 0.25, 0, 0]));
    const tail = new THREE.Shape();
    tail.moveTo(-0.035, 0);
    tail.quadraticCurveTo(-0.05, -0.25, 0.02, -0.5);
    tail.lineTo(0.05, -0.46);
    tail.quadraticCurveTo(0.03, -0.25, 0.035, 0);
    mirror((s) => b.add(part(slab(tail, 0.012), accent, [s * 0.05, 0.64, -0.02], [-1.1, s * 0.2, s * 0.25])));
    // Hooded head with a smooth mask and slanted eye slits
    b.add(part(new SmoothSphere(0.12, 18, 14), main, [0, 0.77, 0.12], undefined, [1, 1.05, 1.05]));
    b.add(part(new SmoothSphere(0.1, 18, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.2, Math.PI * 0.6), std('porcelain', 0xf1ece4, 0.3), [0, 0.76, 0.14], [0, 0, 0], [1, 1.05, 1.1]));
    mirror((s) => b.add(part(new BevelBox(0.05, 0.012, 0.02), voidMat(), [s * 0.04, 0.78, 0.245], [0, 0, s * 0.35])));
    b.add(part(new BevelBox(0.008, 0.06, 0.012), accent, [0, 0.72, 0.248]));
    // Arms low and wide, each with a reversed curved blade
    const blade = std('razor_steel', 0xe6edf5, 0.18, 0.9);
    mirror((s) => {
      arm(b, main, wrap, wrap, [s * 0.16, 0.6, 0.06], [s * 0.27, 0.46, 0.1], [s * 0.3, 0.35, 0.22], 0.036);
      b.add(part(bladeGeo(0.38, 0.05, 0.01, 0.1, 0.04 * s), blade, [s * 0.3, 0.37, 0.2], [-2.2, 0, s * 0.35]));
      b.add(part(new SmoothTorus(0.026, 0.008, 6, 14), accent, [s * 0.3, 0.35, 0.22], [0.4, 0, 0]));
    });
  },

  sovereign_auric({ body: b, main, accent }) {
    // Sovereign Auric: robed king in a fur mantle and crimson cape, pointed crown, beard, orb sceptre
    const robeMat = std('royal_robe', 0x4c1d6e, 0.8);
    const fur = std('ermine', 0xf1ede4, 0.95);
    b.add(part(robe([[0.31, 0], [0.29, 0.08], [0.22, 0.34], [0.19, 0.54], [0.17, 0.62], [0.08, 0.68]], 9, 0.03), robeMat));
    b.add(part(new SmoothTorus(0.3, 0.025, 8, 36), main, [0, 0.025, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new BevelBox(0.08, 0.5, 0.02), main, [0, 0.3, 0.22], [-0.16, 0, 0]));
    for (let i = 0; i < 3; i++) b.add(part(new SmoothSphere(0.018, 10, 8), main, [0, 0.4 + i * 0.07, 0.21 - i * 0.012]));
    b.add(part(new SmoothTorus(0.17, 0.02, 8, 24), main, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    // Cape: an open curved sheet behind
    const cape = new SmoothCylinder(0.24, 0.36, 0.62, 24, 1, true, Math.PI * 0.62, Math.PI * 0.76);
    b.add(part(cape, std('royal_cape', 0x8b1a1a, 0.85, 0, { side: THREE.DoubleSide }), [0, 0.33, -0.02]));
    // Ermine mantle with spots
    b.add(part(new SmoothTorus(0.15, 0.065, 12, 28), fur, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.05, 1, 0.7]));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.add(part(new SmoothSphere(0.012, 6, 5), voidMat(), [Math.cos(a) * 0.16, 0.66, Math.sin(a) * 0.16 + 0.01]));
    }
    // Head, white beard, crown
    b.add(part(new SmoothSphere(0.105, 18, 14), skin(), [0, 0.79, 0.02]));
    b.add(part(new SmoothCone(0.09, 0.22, 16), fur, [0, 0.66, 0.08], [Math.PI + 0.25, 0, 0], [1, 1, 0.7]));
    b.add(part(new SmoothTorus(0.04, 0.014, 6, 16), fur, [0, 0.755, 0.1], [0.2, 0, 0], [1, 0.5, 1]));
    eyes(b, accent, 0.8, 0.105, 0.038, 0.014, 0.7);
    b.add(part(lathe([[0.1, 0.86], [0.11, 0.9], [0.115, 0.93]], 24, 0, Math.PI * 2), main));
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      b.add(part(new SmoothCone(0.024, 0.075, 4), main, [Math.cos(a) * 0.105, 0.965, Math.sin(a) * 0.105]));
      b.add(part(new SmoothSphere(0.012, 6, 5), accent, [Math.cos(a) * 0.105, 1.0, Math.sin(a) * 0.105]));
    }
    b.add(part(new THREE.OctahedronGeometry(0.025, 0), glow(hex('#ef4444', 0xef4444), 0.9), [0, 0.9, 0.115], undefined, [1, 1.3, 0.6]));
    // Arms in wide sleeves; sceptre with an orb in the right hand, left hand open
    sleeve(b, robeMat, skin(), [0.17, 0.6, 0], [0.27, 0.42, 0.12], 0.06);
    sleeve(b, robeMat, skin(), [-0.17, 0.6, 0], [-0.25, 0.4, 0.1], 0.06);
    b.add(limb(main, [0.27, 0.2, 0.14], [0.27, 0.86, 0.14], 0.018, 0.022));
    b.add(part(new SmoothTorus(0.03, 0.01, 6, 14), main, [0.27, 0.84, 0.14], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothSphere(0.06, 16, 12), glow(hex('#a855f7', 0xa855f7), 1.2), [0.27, 0.91, 0.14]));
    b.add(part(new SmoothTorus(0.062, 0.008, 6, 22), main, [0.27, 0.91, 0.14], [0, 0.3, 0]));
  },

  golem({ body: b, main, accent }) {
    // Clockwork Sentinel: riveted brass hull, turning gear in the chest, pistoned limbs, single visor eye
    const brass = std('brass', 0xb68a3a, 0.36, 0.8);
    const iron = darkIron();
    const eye = glow(hex('#38bdf8', 0x38bdf8), 1.6);
    mirror((s) => {
      b.add(...capsuleLimb(iron, [s * 0.11, 0.34, 0], [s * 0.13, 0.18, 0.02], 0.055, 0.05));
      b.add(part(new SmoothCylinder(0.07, 0.085, 0.16, 16), main, [s * 0.13, 0.1, 0.02]));
      b.add(part(new BevelBox(0.13, 0.05, 0.19), iron, [s * 0.13, 0.025, 0.04]));
      b.add(limb(steel(), [s * 0.16, 0.32, -0.04], [s * 0.16, 0.12, -0.03], 0.012));
    });
    b.add(part(new BevelBox(0.3, 0.12, 0.22), iron, [0, 0.37, 0]));
    b.add(part(lathe([[0.16, 0.42], [0.2, 0.46], [0.27, 0.58], [0.27, 0.68], [0.22, 0.76], [0.1, 0.78]], 8), main, [0, 0, 0], [0, Math.PI / 8, 0], [1, 1, 0.72]));
    b.add(part(new SmoothCylinder(0.1, 0.1, 0.05, 22), iron, [0, 0.6, 0.18], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothSphere(0.055, 14, 10), eye, [0, 0.6, 0.19]));
    b.add(part(gearGeo(0.095, 10, 0.03), brass, [0, 0.6, 0.215]));
    for (const [x, y] of [[-0.19, 0.7], [0.19, 0.7], [-0.2, 0.5], [0.2, 0.5]]) b.add(part(new SmoothSphere(0.016, 8, 6), brass, [x, y, 0.15]));
    // Boiler and smokestack on the back
    b.add(part(new SmoothCylinder(0.09, 0.09, 0.26, 18), brass, [0, 0.62, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1]));
    b.add(part(new SmoothCylinder(0.035, 0.04, 0.2, 12), iron, [0.08, 0.84, -0.16]));
    b.add(part(new SmoothCylinder(0.05, 0.035, 0.03, 12), iron, [0.08, 0.95, -0.16]));
    // Domed head with a visor band and antenna
    b.add(part(new BevelBox(0.08, 0.06, 0.08), iron, [0, 0.8, 0]));
    b.add(part(lathe([[0.11, 0.82], [0.12, 0.86], [0.115, 0.93], [0.07, 0.98], [0, 0.995]], 24), main));
    b.add(part(new SmoothTorus(0.117, 0.016, 8, 26), brass, [0, 0.85, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new BevelBox(0.15, 0.032, 0.05), eye, [0, 0.905, 0.095]));
    b.add(limb(iron, [0.05, 0.98, 0], [0.07, 1.08, -0.02], 0.008));
    b.add(part(new SmoothSphere(0.018, 10, 8), eye, [0.07, 1.09, -0.02]));
    // Shoulders, pistoned arms and three-fingered clamps
    mirror((s) => {
      b.add(part(new SmoothSphere(0.085, 16, 12), brass, [s * 0.3, 0.7, 0]));
      b.add(...capsuleLimb(iron, [s * 0.32, 0.66, 0], [s * 0.36, 0.48, 0.06], 0.045, 0.04));
      b.add(part(new SmoothCylinder(0.06, 0.07, 0.2, 16), main, [s * 0.37, 0.36, 0.1], [0.35, 0, 0]));
      b.add(limb(steel(), [s * 0.41, 0.58, 0.02], [s * 0.41, 0.42, 0.08], 0.012));
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        b.add(limb(iron, [s * 0.37, 0.25, 0.14], [s * 0.37 + Math.cos(a) * 0.05, 0.17, 0.16 + Math.sin(a) * 0.05], 0.018, 0.012));
      }
    });
  },

  ironclad_colossus({ body: b, main, accent }) {
    // Ironclad Colossus: tracked furnace engine with a turret head, cannon arm and a crushing claw
    const iron = darkIron();
    const furnace = glow(hex('#f59e0b', 0xf59e0b), 1.6);
    mirror((s) => {
      b.add(part(new BevelBox(0.16, 0.2, 0.6), iron, [s * 0.24, 0.1, 0]));
      for (let i = 0; i < 7; i++) b.add(part(new BevelBox(0.17, 0.025, 0.04), std('tread', 0x25282d, 0.7, 0.5), [s * 0.24, 0.205, -0.25 + i * 0.083]));
      for (let i = 0; i < 3; i++) {
        const w = new SmoothCylinder(0.07, 0.07, 0.03, 18);
        w.rotateZ(Math.PI / 2);
        b.add(part(w, steel(), [s * 0.33, 0.1, -0.19 + i * 0.19]));
      }
    });
    b.add(part(new BevelBox(0.5, 0.36, 0.44), main, [0, 0.42, 0]));
    b.add(part(new BevelBox(0.54, 0.06, 0.48), iron, [0, 0.25, 0]));
    // Furnace grille in the chest
    b.add(part(new BevelBox(0.24, 0.14, 0.03), furnace, [0, 0.44, 0.215]));
    for (let i = 0; i < 4; i++) b.add(part(new BevelBox(0.02, 0.16, 0.025), iron, [-0.09 + i * 0.06, 0.44, 0.232]));
    for (const x of [-0.21, 0.21]) for (const y of [0.3, 0.56]) b.add(part(new SmoothSphere(0.018, 8, 6), steel(), [x, y, 0.225]));
    // Smokestacks
    mirror((s) => {
      b.add(part(new SmoothCylinder(0.045, 0.055, 0.32, 14), iron, [s * 0.15, 0.74, -0.16]));
      b.add(part(new SmoothCylinder(0.065, 0.05, 0.04, 14), main, [s * 0.15, 0.9, -0.16]));
    });
    // Turret head with a glowing visor
    b.add(part(lathe([[0.15, 0.6], [0.16, 0.64], [0.15, 0.74], [0.1, 0.79], [0, 0.8]], 26), main));
    b.add(part(new BevelBox(0.2, 0.04, 0.1), furnace, [0, 0.68, 0.12]));
    // Cannon arm (right) and claw arm (left)
    b.add(part(new SmoothSphere(0.1, 16, 12), iron, [0.32, 0.52, 0]));
    b.add(part(new SmoothCylinder(0.07, 0.08, 0.36, 18), main, [0.36, 0.46, 0.14], [Math.PI / 2 - 0.2, 0, 0]));
    b.add(part(new SmoothTorus(0.075, 0.018, 8, 22), steel(), [0.36, 0.42, 0.31], [-0.2, 0, 0]));
    b.add(part(new SmoothCylinder(0.04, 0.04, 0.02, 16), voidMat(), [0.36, 0.42, 0.33], [Math.PI / 2 - 0.2, 0, 0]));
    b.add(part(new SmoothSphere(0.1, 16, 12), iron, [-0.32, 0.52, 0]));
    b.add(...capsuleLimb(main, [-0.34, 0.5, 0.04], [-0.38, 0.36, 0.2], 0.06, 0.05));
    for (const s of [-1, 1]) b.add(part(new SmoothCone(0.035, 0.16, 8), steel(), [-0.38 + s * 0.04, 0.3, 0.28], [1.2, 0, s * 0.4]));
  },

  brute(c) {
    const { body: b, main, accent } = c;
    // Stonejaw Mauler: hunched hulk, stone slabs grown into its back, tusked stone jaw, glowing magma knuckles
    const st = stone();
    legs(b, main, main, st, { x: 0.13, hip: 0.3, knee: 0.16, r: 0.075, spread: 0.03 }, c.rig);
    b.add(part(new SmoothCylinder(0.19, 0.22, 0.12, 20), leather(), [0, 0.3, 0.01]));
    b.add(part(new SmoothSphere(0.28, 22, 16), main, [0, 0.52, -0.02], [0.3, 0, 0], [1.15, 0.92, 0.95]));
    b.add(part(new SmoothSphere(0.17, 18, 12), main, [0, 0.4, 0.12], undefined, [1.1, 0.9, 0.8]));
    for (const [x, y, z, r] of [[-0.13, 0.72, -0.12, 0.11], [0.12, 0.74, -0.1, 0.1], [0, 0.78, -0.18, 0.12], [0.2, 0.62, -0.17, 0.08]]) {
      b.add(part(new THREE.DodecahedronGeometry(r, 0), st, [x, y, z], [x * 3, y, z * 2], [1, 0.75, 1]));
    }
    // Small head thrust forward, heavy brow, stone jaw with tusks
    b.add(part(new SmoothSphere(0.1, 16, 12), main, [0, 0.66, 0.22]));
    b.add(part(new BevelBox(0.18, 0.04, 0.06), main, [0, 0.7, 0.29], [0.3, 0, 0]));
    eyes(b, accent, 0.67, 0.31, 0.04, 0.016, 0.6);
    b.add(part(new BevelBox(0.2, 0.08, 0.14), st, [0, 0.59, 0.28], [0.15, 0, 0]));
    mirror((s) => b.add(part(new SmoothCone(0.02, 0.08, 8), tooth(), [s * 0.07, 0.65, 0.33], [-0.2, 0, -s * 0.2])));
    // Long arms down to huge fists
    mirror((s) => hang(c, s < 0 ? 'armL' : 'armR', [s * 0.27, 0.6, 0], () => {
      b.add(part(new SmoothSphere(0.11, 16, 12), main, [s * 0.27, 0.6, 0]));
      b.add(...capsuleLimb(main, [s * 0.29, 0.58, 0], [s * 0.37, 0.38, 0.08], 0.075, 0.065));
      b.add(limb(main, [s * 0.37, 0.38, 0.08], [s * 0.35, 0.2, 0.16], 0.065, 0.06));
      b.add(part(new THREE.DodecahedronGeometry(0.12, 1), st, [s * 0.35, 0.14, 0.18], [0.3, s, 0], [1.05, 0.9, 1]));
      for (let k = 0; k < 3; k++) b.add(part(new SmoothSphere(0.03, 10, 8), accent, [s * 0.35 + (k - 1) * 0.06, 0.16, 0.29]));
    }));
  },

  monk_enemy({ body: b, main, accent, rig }) {
    // Brass Acolyte: a bare-chested monk in baggy trousers and an open vest, half its face brass, fighting in brass fists
    const sk = skin();
    const brass = std('acolyte_brass', 0xe2a63a, 0.34, 0.45);
    const hair = darkCloth();
    const wrap = std('wrap', 0xe7dcc4, 0.9);
    // Wide stance: cloth gathered at the shin, bare feet
    mirror((s) => {
      const from = b.children.length;
      const z = s * 0.05;
      b.add(limb(main, [s * 0.07, 0.36, 0], [s * 0.135, 0.2, z + 0.05], 0.066, 0.08), part(new SmoothSphere(0.08, 12, 8), main, [s * 0.135, 0.2, z + 0.05]));
      b.add(limb(main, [s * 0.135, 0.2, z + 0.05], [s * 0.15, 0.09, z], 0.078, 0.046), limb(wrap, [s * 0.15, 0.1, z], [s * 0.15, 0.04, z], 0.036, 0.032));
      b.add(part(new SmoothSphere(0.042, 10, 8), sk, [s * 0.157, 0.025, z + 0.035], [0, s * 0.3, 0], [0.9, 0.6, 1.7]));
      rig?.attach(s < 0 ? 'legL' : 'legR', [s * 0.07, 0.36, 0], b.children.slice(from));
    });
    // Narrow waist, broad chest; the vest hangs open over it
    b.add(part(lathe([[0.1, 0.34], [0.1, 0.42], [0.145, 0.53], [0.155, 0.59], [0.1, 0.65], [0.045, 0.68]], 20), sk, [0, 0, 0.005], undefined, [1, 1, 0.8]));
    b.add(part(lathe([[0.13, 0.36], [0.125, 0.43], [0.168, 0.54], [0.18, 0.6], [0.12, 0.655]], 20, 0.62, Math.PI * 2 - 1.24), main, [0, 0, -0.005], undefined, [1, 1, 0.84]));
    b.add(part(new SmoothTorus(0.118, 0.028, 8, 20), accent, [0, 0.37, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1.2]));
    b.add(part(new BevelBox(0.05, 0.24, 0.014), accent, [0.07, 0.25, 0.135], [-0.12, 0, 0.12]), part(new BevelBox(0.045, 0.19, 0.014), accent, [0.02, 0.27, 0.14], [-0.1, 0, -0.12]));
    // A real neck, a shaved head with a topknot and a queue, brass over brow and eyes
    b.add(limb(sk, [0, 0.64, 0.0], [0, 0.76, 0.015], 0.05, 0.043));
    b.add(part(new SmoothSphere(0.1, 18, 14), sk, [0, 0.83, 0.025], undefined, [0.94, 1.06, 1]));
    b.add(part(new SmoothSphere(0.106, 18, 8, Math.PI * 0.02, Math.PI * 0.96, Math.PI * 0.2, Math.PI * 0.34), brass, [0, 0.832, 0.027], undefined, [0.95, 1.06, 1.02]));
    b.add(part(new BevelBox(0.022, 0.06, 0.03), brass, [0, 0.815, 0.135]));
    eyes(b, glow(0xfde047, 1.2), 0.838, 0.128, 0.04, 0.014, 0.55);
    b.add(part(new SmoothSphere(0.036, 10, 8), hair, [0, 0.95, -0.02]), limb(hair, [0, 0.94, -0.04], [0.02, 0.78, -0.14], 0.022, 0.024), limb(hair, [0.02, 0.78, -0.14], [0.05, 0.58, -0.19], 0.024, 0.01));
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      b.add(part(new SmoothSphere(0.022, 6, 5), wood(), [Math.cos(a) * 0.115, 0.63 - Math.sin(a) * 0.035, Math.sin(a) * 0.095 + 0.03]));
    }
    // Guard up, elbows clear of the ribs, a brass gauntlet on each fist
    for (const [side, sh, el, wr] of [['R', [0.175, 0.6, 0], [0.28, 0.47, 0.07], [0.21, 0.54, 0.25]], ['L', [-0.175, 0.6, 0], [-0.29, 0.46, 0.03], [-0.19, 0.64, 0.17]]] as ['L' | 'R', V3, V3, V3][]) {
      const from = b.children.length;
      b.add(...capsuleLimb(sk, sh, el, 0.052, 0.042));
      rig?.attach(`arm${side}`, sh, b.children.slice(from));
      const fore = b.children.length;
      b.add(limb(wrap, el, wr, 0.04, 0.036));
      const cuff: V3 = [el[0] + (wr[0] - el[0]) * 0.6, el[1] + (wr[1] - el[1]) * 0.6, el[2] + (wr[2] - el[2]) * 0.6];
      b.add(limb(brass, cuff, wr, 0.056, 0.046), part(new SmoothSphere(0.062, 12, 9), brass, wr, undefined, [1, 0.95, 1.05]));
      b.add(part(new BevelBox(0.095, 0.03, 0.03), brass, [wr[0], wr[1] + 0.012, wr[2] + 0.055]));
      rig?.attach(`fore${side}`, el, b.children.slice(fore), `arm${side}`); // forearm and hand
    }
  },

  succubus(c) {
    const { body: b, main, accent } = c;
    // Veil Siren: slender winged fiend, curling horns, long hair, gauzy veil, spade-tipped tail
    const sk = std('siren_skin', 0xe9c6d6, 0.55);
    const horn = std('horn', 0x2a1b3d, 0.45);
    const membrane = std('wing_membrane', 0x5b0f2e, 0.7, 0, { side: THREE.DoubleSide });
    legs(b, sk, sk, horn, { x: 0.06, hip: 0.36, knee: 0.2, r: 0.038, bend: 0.03 }, c.rig);
    b.add(part(robe([[0.17, 0.16], [0.15, 0.24], [0.11, 0.4], [0.12, 0.48], [0.13, 0.56], [0.08, 0.66]], 6, 0.02), main));
    b.add(part(new SmoothTorus(0.105, 0.014, 6, 22), accent, [0, 0.43, 0], [Math.PI / 2, 0, 0]));
    b.add(limb(sk, [0, 0.64, 0], [0, 0.7, 0.01], 0.032));
    b.add(part(new SmoothSphere(0.1, 18, 14), sk, [0, 0.79, 0.02], undefined, [0.95, 1.05, 1]));
    eyes(b, glow(hex('#f472b6', 0xf472b6), 1.6), 0.8, 0.105, 0.036, 0.014, 0.6);
    // Hair falling behind
    b.add(part(new SmoothSphere(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), std('siren_hair', 0x1e0b1f, 0.6), [0, 0.8, 0.0]));
    b.add(part(new SmoothCone(0.09, 0.36, 14), std('siren_hair', 0x1e0b1f, 0.6), [0, 0.62, -0.08], [Math.PI - 0.15, 0, 0]));
    // Curling horns
    mirror((s) => {
      b.add(part(new SmoothTorus(0.06, 0.016, 8, 16, Math.PI * 1.1), horn, [s * 0.08, 0.9, 0.0], [0, s * 0.5, s > 0 ? 0 : Math.PI], [1, 1, 1]));
      b.add(part(new SmoothCone(0.016, 0.05, 8), horn, [s * 0.15, 0.88, 0.02], [0, 0, -s * 1.9]));
    });
    // Veil over the lower face
    b.add(part(new SmoothCone(0.1, 0.12, 18, 1, true, -Math.PI * 0.45, Math.PI * 0.9), std('veil', 0xf9a8d4, 0.4, 0, { transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }), [0, 0.73, 0.025], [Math.PI, 0, 0]));
    // Arms, one hand beckoning
    hang(c, 'armR', [0.12, 0.62, 0], () => arm(b, sk, sk, sk, [0.12, 0.62, 0], [0.19, 0.5, 0.06], [0.2, 0.55, 0.18], 0.028));
    hang(c, 'armL', [-0.12, 0.62, 0], () => arm(b, sk, sk, sk, [-0.12, 0.62, 0], [-0.17, 0.48, 0.02], [-0.16, 0.36, 0.06], 0.028));
    // Bat wings with bony leading edges
    mirror((s) => hang(c, s < 0 ? 'wingL' : 'wingR', [s * 0.06, 0.59, -0.1], () => {
      const w = part(wingGeo(0.42, 0.34, 3), membrane, [s * 0.06, 0.58, -0.1], [0.2, s * -0.45, 0], [s, 1, 1]);
      b.add(w);
      b.add(limb(horn, [s * 0.06, 0.6, -0.1], [s * 0.36, 0.86, -0.28], 0.014, 0.008));
    }));
    // Tail with a spade tip
    b.add(limb(main, [0, 0.36, -0.1], [0.06, 0.22, -0.3], 0.022, 0.016));
    b.add(limb(main, [0.06, 0.22, -0.3], [0.16, 0.2, -0.42], 0.016, 0.012));
    b.add(part(new THREE.OctahedronGeometry(0.045, 0), accent, [0.19, 0.21, -0.45], [0, 0.6, 0], [1, 0.4, 1.4]));
  },

  gaol_bulwark({ body: b, main, accent, rig }) {
    // Gaol Bulwark: squat jailer wholly behind a barred tower shield, pot helm peering over it
    const st = steel();
    legs(b, darkIron(), st, darkIron(), { x: 0.12, hip: 0.32, knee: 0.17, r: 0.065, spread: 0.03 }, rig);
    b.add(part(lathe([[0.18, 0.28], [0.21, 0.36], [0.24, 0.52], [0.24, 0.6], [0.14, 0.68]], 24), main, [0, 0, -0.04]));
    mirror((s) => b.add(part(new SmoothSphere(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), st, [s * 0.24, 0.6, -0.04], [0, 0, -s * 0.4])));
    b.add(part(lathe([[0.13, 0.66], [0.15, 0.7], [0.15, 0.8], [0.12, 0.87], [0, 0.89]], 24), st, [0, 0, -0.04]));
    b.add(part(new SmoothCylinder(0.2, 0.2, 0.015, 26), st, [0, 0.7, -0.04]));
    b.add(part(new BevelBox(0.16, 0.025, 0.04), voidMat(), [0, 0.77, 0.1]));
    eyes(b, accent, 0.77, 0.105, 0.035, 0.012, 0.6);
    // Tower shield: rimmed slab, face in the palette colour, iron bars and a lock plate
    b.add(part(slab(roundRect(0.6, 0.76, 0.1), 0.06), darkIron(), [0, 0.42, 0.24]));
    b.add(part(slab(roundRect(0.52, 0.68, 0.08), 0.03), main, [0, 0.42, 0.27]));
    for (let i = -2; i <= 2; i++) b.add(part(new SmoothCylinder(0.012, 0.012, 0.62, 10), st, [i * 0.1, 0.42, 0.29]));
    for (const y of [0.18, 0.66]) b.add(part(new BevelBox(0.5, 0.03, 0.025), st, [0, y, 0.29]));
    b.add(part(slab(roundRect(0.13, 0.15, 0.03), 0.025), accent, [0, 0.45, 0.3]));
    b.add(part(new SmoothTorus(0.025, 0.008, 6, 14), voidMat(), [0, 0.47, 0.315]));
    b.add(part(new BevelBox(0.014, 0.04, 0.01), voidMat(), [0, 0.43, 0.315]));
  },

  shard_caller({ body: b, main, accent }) {
    // Shard Caller: hooded crystal mage; glowing crystal cluster above an upturned palm, shards on the shoulders
    const crystal = glow(hex('#67e8f9', 0x67e8f9), 1.3);
    robedFigure(b, main, accent, { hem: 0.26 });
    eyes(b, crystal, 0.76, 0.16, 0.034, 0.014, 0.6);
    sleeve(b, main, skin(), [0.15, 0.6, 0], [0.24, 0.5, 0.14]);
    sleeve(b, main, skin(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]);
    b.add(part(new THREE.OctahedronGeometry(0.07, 0), crystal, [0.25, 0.68, 0.16], [0, 0.3, 0], [0.8, 1.5, 0.8]));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.add(part(new THREE.OctahedronGeometry(0.03, 0), crystal, [0.25 + Math.cos(a) * 0.09, 0.66, 0.16 + Math.sin(a) * 0.09], [0, a, 0.3], [0.7, 1.6, 0.7]));
    }
    mirror((s) => {
      for (let k = 0; k < 2; k++) b.add(part(new THREE.OctahedronGeometry(0.035 - k * 0.01, 0), crystal, [s * (0.15 + k * 0.03), 0.64 + k * 0.03, -0.04], [0, 0, -s * (0.3 + k * 0.3)], [0.6, 1.6, 0.6]));
    });
  },

  gilded_chaplain({ body: b, main, accent }) {
    // Gilded Chaplain: gold-trimmed priest swinging a glowing censer, a sunburst disc behind the hood
    const g = gold();
    const lamp = glow(hex('#fde68a', 0xfde68a), 1.5);
    const robeMat = std('chaplain_robe', 0xf2e6c9, 0.85);
    robedFigure(b, robeMat, g, { hem: 0.27 });
    b.add(part(new BevelBox(0.1, 0.56, 0.02), main, [0, 0.34, 0.2], [-0.24, 0, 0]));
    b.add(part(new BevelBox(0.03, 0.12, 0.022), g, [0, 0.46, 0.18], [-0.24, 0, 0]));
    b.add(part(new BevelBox(0.08, 0.025, 0.022), g, [0, 0.48, 0.18], [-0.24, 0, 0]));
    eyes(b, lamp, 0.76, 0.16, 0.034, 0.013, 0.6);
    b.add(part(new SmoothTorus(0.16, 0.012, 6, 30), g, [0, 0.78, -0.1]));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      b.add(part(new SmoothCone(0.014, 0.07, 4), g, [Math.cos(a) * 0.19, 0.78 + Math.sin(a) * 0.19, -0.1], [0, 0, a - Math.PI / 2]));
    }
    sleeve(b, robeMat, skin(), [0.15, 0.6, 0], [0.24, 0.52, 0.14]);
    sleeve(b, robeMat, skin(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]);
    // Censer on a chain
    b.add(...chainLinks(g, [0.24, 0.5, 0.16], [0.27, 0.32, 0.2], 0.015, 0.004));
    b.add(part(lathe([[0.0, 0.2], [0.05, 0.22], [0.065, 0.26], [0.05, 0.3], [0.02, 0.33]], 16), g, [0.27, 0, 0.2]));
    b.add(part(new SmoothSphere(0.04, 12, 10), lamp, [0.27, 0.265, 0.2]));
  },

  chain_binder({ body: b, main, accent, rig }) {
    // Chain Binder: hooded executioner-jailer in a leather apron, arms wound in chain, a shackle dragging from one hand
    const sk = std('pale_skin', 0xb8a89a, 0.75);
    const iron = darkIron();
    legs(b, main, leather(), iron, { x: 0.09, r: 0.055 }, rig);
    b.add(part(lathe([[0.15, 0.3], [0.16, 0.38], [0.19, 0.52], [0.21, 0.6], [0.12, 0.68]], 22), sk));
    b.add(part(slab(roundRect(0.26, 0.4, 0.04), 0.02), leather(), [0, 0.38, 0.15], [-0.1, 0, 0]));
    b.add(part(new SmoothTorus(0.165, 0.02, 8, 24), leather(), [0, 0.38, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new BevelBox(0.07, 0.06, 0.03), accent, [0, 0.38, 0.17]));
    // Pointed hood with eye holes
    b.add(part(new SmoothSphere(0.12, 18, 14), main, [0, 0.79, 0.02], undefined, [1, 1.05, 1]));
    b.add(part(new SmoothCone(0.1, 0.18, 16), main, [0, 0.93, -0.01], [-0.2, 0, 0]));
    b.add(part(new SmoothCone(0.18, 0.14, 18), main, [0, 0.66, 0], [0, 0, 0], [1, 1, 0.9]));
    mirror((s) => b.add(part(new SmoothSphere(0.026, 10, 8), voidMat(), [s * 0.045, 0.8, 0.12], undefined, [1.2, 0.8, 0.5])));
    eyes(b, glow(hex('#f59e0b', 0xf59e0b), 1.7), 0.8, 0.13, 0.045, 0.011, 0.8);
    // Arms wound in chain
    mirror((s) => {
      arm(b, sk, sk, sk, [s * 0.2, 0.6, 0], [s * 0.27, 0.45, 0.05], [s * 0.27, 0.33, 0.14], 0.045);
      for (let i = 0; i < 3; i++) b.add(part(new SmoothTorus(0.05, 0.01, 6, 16), iron, [s * 0.27, 0.36 + i * 0.04, 0.11 - i * 0.03], [Math.PI / 2 - 0.6, 0, 0]));
    });
    // Chain from the right hand to an open shackle on the floor
    b.add(...chainLinks(iron, [0.27, 0.32, 0.16], [0.3, 0.05, 0.34], 0.022, 0.006));
    b.add(part(new SmoothTorus(0.06, 0.016, 8, 20, Math.PI * 1.6), iron, [0.32, 0.03, 0.4], [Math.PI / 2, 0, 0.6]));
    b.add(...chainLinks(iron, [-0.27, 0.32, 0.16], [-0.22, 0.14, 0.24], 0.02, 0.006));
  },

  silt_lurker({ body: b, main, accent }) {
    // Silt Lurker: burrowed mud-shell mound, overlapping plates, a toothed maw and two eye stalks
    const mud = std('mud', 0x3b3a2a, 0.98);
    b.add(part(new SmoothSphere(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), main, [0, 0, -0.02], undefined, [1.15, 0.62, 1.1]));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      b.add(part(new SmoothSphere(0.09, 12, 8), mud, [Math.cos(a) * 0.36, 0.02, Math.sin(a) * 0.34], undefined, [1.3, 0.45, 1.1]));
    }
    for (const [x, z, s] of [[-0.12, -0.12, 1], [0.12, -0.12, 1], [0, -0.2, 1.1], [-0.18, 0.02, 0.9], [0.18, 0.02, 0.9], [0, -0.02, 1.2]]) {
      b.add(part(new SmoothSphere(0.1 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), accent, [x, 0.13 + (0.1 - Math.abs(x)) * 0.3, z], [0.4, x * 3, 0], [1.2, 0.35, 1]));
    }
    // Maw at the front
    b.add(part(new SmoothCylinder(0.1, 0.12, 0.04, 22), voidMat(), [0, 0.12, 0.27], [1.2, 0, 0]));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const t = part(new SmoothCone(0.016, 0.055, 6), tooth(), [Math.cos(a) * 0.1, 0.12 + Math.sin(a) * 0.04, 0.29 + Math.sin(a) * 0.07], [1.2, 0, a + Math.PI / 2]);
      b.add(t);
    }
    mirror((s) => {
      b.add(limb(main, [s * 0.09, 0.15, 0.14], [s * 0.13, 0.33, 0.2], 0.022, 0.014));
      b.add(part(new SmoothSphere(0.035, 12, 10), std('lurker_eye', 0xf3f1c8, 0.3), [s * 0.13, 0.35, 0.21]));
      b.add(part(new SmoothSphere(0.015, 8, 6), voidMat(), [s * 0.13, 0.355, 0.24]));
    });
  },

  bog_chanter({ body: b, main, accent }) {
    // Bog Chanter: a squat, hunched cistern singer. Wide frog-like head sunk into the shoulders, a swollen pale throat
    // sac, webbed hands raised to conduct, a dripping reed-and-bone fetish on its back, and wet weed hanging off it.
    const belly = std('chanter_belly', 0xc9c79a, 0.55);
    const weed = std('chanter_weed', 0x2f4a22, 0.95);
    const wet = std('chanter_wet', 0x3a4a2c, 0.25, 0.05);
    const sac = glow(hex('#a3e635', 0xa3e635), 0.55);
    // Squat legs, knees out
    mirror((s) => {
      b.add(...capsuleLimb(main, [s * 0.1, 0.22, -0.02], [s * 0.2, 0.15, 0.08], 0.06, 0.05));
      b.add(limb(main, [s * 0.2, 0.15, 0.08], [s * 0.14, 0.04, 0.06], 0.05, 0.035));
      b.add(part(new SmoothSphere(0.05, 10, 8), wet, [s * 0.15, 0.02, 0.11], undefined, [1.4, 0.4, 1.7]));
    });
    // Pear-shaped hunched body leaning forward, pale belly
    b.add(part(lathe([[0.02, 0.14], [0.2, 0.18], [0.24, 0.3], [0.21, 0.44], [0.14, 0.53], [0.05, 0.56]], 22), main, [0, 0, -0.03], [0.32, 0, 0]));
    b.add(part(new SmoothSphere(0.16, 16, 12), belly, [0, 0.32, 0.09], [0.32, 0, 0], [1, 1.1, 0.6]));
    // Wide flat head, low on the shoulders
    b.add(part(new SmoothSphere(0.15, 18, 14), main, [0, 0.55, 0.12], undefined, [1.35, 0.72, 1.1]));
    b.add(part(new SmoothTorus(0.12, 0.012, 6, 26, Math.PI), voidMat(), [0, 0.52, 0.2], [Math.PI / 2 + 0.25, 0, Math.PI], [1.3, 1, 1]));
    // Throat sac (glows faintly, swells when it sings)
    b.add(part(new SmoothSphere(0.09, 14, 12), sac, [0, 0.45, 0.2], undefined, [1.2, 0.9, 0.9]));
    // Bulging eyes on top
    mirror((s) => {
      b.add(part(new SmoothSphere(0.045, 12, 10), main, [s * 0.1, 0.62, 0.16]));
      b.add(part(new SmoothSphere(0.028, 10, 8), std('chanter_eye', 0xe8e070, 0.2), [s * 0.11, 0.63, 0.19]));
      b.add(part(new BevelBox(0.008, 0.03, 0.008), voidMat(), [s * 0.115, 0.63, 0.215]));
    });
    // Arms raised to conduct, webbed fingers
    mirror((s) => {
      arm(b, main, main, wet, [s * 0.19, 0.42, 0.04], [s * 0.28, 0.5, 0.12], [s * 0.26, 0.64, 0.18], 0.032);
      for (let i = -1; i <= 1; i++) b.add(part(new SmoothCone(0.012, 0.07, 5), wet, [s * 0.26 + i * 0.022, 0.69, 0.19], [0, 0, i * 0.3]));
    });
    // Reed-and-bone fetish on the back, dripping
    b.add(limb(wood(), [0.02, 0.4, -0.18], [0.06, 0.9, -0.24], 0.012, 0.009));
    for (let i = 0; i < 4; i++) b.add(part(new SmoothCone(0.01, 0.16, 5), std('reed', 0x8a8a4a, 0.85), [0.06 + (i - 1.5) * 0.02, 0.92, -0.24], [0, 0, (i - 1.5) * 0.25]));
    b.add(part(new SmoothSphere(0.035, 10, 8), bone(), [0.06, 0.82, -0.24], undefined, [1, 1.2, 0.9]));
    b.add(part(new SmoothSphere(0.018, 8, 6), accent, [0.06, 0.74, -0.22]));
    // Hanging weed
    for (const [x, y, z] of [[0.16, 0.42, 0.02], [-0.15, 0.46, -0.06], [0.05, 0.5, -0.16], [-0.06, 0.36, -0.18]]) {
      b.add(part(new SmoothCone(0.025, 0.14, 5), weed, [x, y - 0.06, z], [Math.PI, 0, 0], [1, 1, 0.4]));
    }
  },

  bell_ringer({ body: b, main, accent, rig }) {
    // Gaol Bellringer: a stooped old turnkey in a long coat and leather cap, a ring of keys at the belt, holding a
    // big brass handbell aloft on a chain shackled to his wrist. The bell is the silhouette: read it before he rings.
    const brass = std('bell_brass', 0xc8973a, 0.3, 0.85);
    const iron = darkIron();
    const sk = std('old_skin', 0xc7a58c, 0.75);
    legs(b, main, main, leather(), { x: 0.08, r: 0.05, hip: 0.32 }, rig);
    // Long coat, stooped forward
    b.add(part(lathe([[0.17, 0.12], [0.18, 0.2], [0.17, 0.34], [0.18, 0.48], [0.2, 0.58], [0.12, 0.66]], 22), main, [0, 0, 0], [0.18, 0, 0]));
    b.add(part(new SmoothTorus(0.175, 0.018, 8, 24), leather(), [0, 0.36, 0.03], [Math.PI / 2 + 0.18, 0, 0]));
    // Ring of keys at the belt
    b.add(part(new SmoothTorus(0.045, 0.007, 6, 16), iron, [0.13, 0.32, 0.12], [0.3, 0.9, 0]));
    for (let i = 0; i < 4; i++) b.add(part(new BevelBox(0.012, 0.06, 0.006), iron, [0.11 + i * 0.016, 0.27, 0.14], [0, 0, (i - 1.5) * 0.3]));
    // Head: cap, long nose, wisps of beard
    b.add(part(new SmoothSphere(0.1, 16, 12), sk, [0, 0.74, 0.1]));
    b.add(part(new SmoothSphere(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), leather(), [0, 0.77, 0.09], [-0.15, 0, 0], [1, 0.7, 1.05]));
    b.add(part(new SmoothCone(0.022, 0.07, 8), sk, [0, 0.73, 0.21], [Math.PI / 2 + 0.3, 0, 0]));
    b.add(part(new SmoothCone(0.06, 0.12, 10), std('grey_beard', 0xb8b4ac, 0.95), [0, 0.64, 0.15], [Math.PI + 0.25, 0, 0], [1, 1, 0.6]));
    eyes(b, std('rheumy_eye', 0xd8d2c0, 0.3), 0.76, 0.185, 0.035, 0.011, 0.5);
    // Left arm low; right arm raised high holding the bell, shackled to the wrist
    arm(b, main, main, sk, [-0.18, 0.58, 0.04], [-0.22, 0.44, 0.1], [-0.2, 0.33, 0.16], 0.035);
    arm(b, main, main, sk, [0.18, 0.6, 0.04], [0.28, 0.76, 0.06], [0.24, 0.95, 0.12], 0.035);
    b.add(part(new SmoothTorus(0.03, 0.008, 6, 14), iron, [0.24, 0.86, 0.12], [Math.PI / 2, 0, 0]));
    b.add(...chainLinks(iron, [0.24, 0.86, 0.12], [0.2, 0.5, 0.06], 0.016, 0.005));
    // The bell: wooden grip, flared brass body, clapper
    b.add(limb(wood(), [0.24, 0.88, 0.14], [0.24, 0.98, 0.12], 0.014));
    b.add(part(lathe([[0.002, -0.17], [0.08, -0.18], [0.088, -0.17], [0.065, -0.12], [0.052, -0.06], [0.038, -0.012], [0.002, 0.0]], 22), brass, [0.24, 0.89, 0.15]));
    b.add(part(new SmoothTorus(0.083, 0.008, 6, 24), accent, [0.24, 0.715, 0.15], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothSphere(0.022, 10, 8), iron, [0.24, 0.7, 0.15]));
  },

  bat(c) {
    const { body: b, main, accent } = c;
    // Cavern Shrieker: all wings, ears and open mouth. The wings lie flat in the air, so they show from above
    const fur = main;
    const membrane = std('shriek_membrane', 0x8d5bb5, 0.7, 0, { side: THREE.DoubleSide });
    b.add(part(new SmoothSphere(0.1, 14, 10), fur, [0, 0.53, -0.07], [0.35, 0, 0], [0.9, 0.95, 1.4]));
    const head: V3 = [0, 0.62, 0.1];
    b.add(part(new SmoothSphere(0.104, 14, 10), fur, head, undefined, [1.02, 0.92, 0.95]));
    // a ruff of fur behind the head and a tail-tip
    for (let i = -2; i <= 2; i++) b.add(part(new SmoothCone(0.035, 0.1, 5), fur, [i * 0.045, 0.655 - Math.abs(i) * 0.022, -0.005], [-1.15, 0, -i * 0.35]));
    b.add(part(new SmoothCone(0.045, 0.13, 6), fur, [0, 0.47, -0.22], [-1.9, 0, 0]));
    mirror((s) => {
      b.add(part(new SmoothCone(0.066, 0.24, 9), fur, [s * 0.088, 0.77, 0.075], [-0.12, 0, -s * 0.42], [1, 1, 0.45]));
      b.add(part(new SmoothCone(0.042, 0.18, 8), accent, [s * 0.086, 0.758, 0.098], [-0.12, 0, -s * 0.42], [1, 1, 0.35]));
      b.add(part(new SmoothCone(0.013, 0.05, 5), tooth(), [s * 0.033, 0.588, 0.192], [Math.PI - 0.2, 0, 0]));
      b.add(part(new SmoothCone(0.01, 0.034, 5), tooth(), [s * 0.026, 0.535, 0.187]));
      b.add(limb(fur, [s * 0.04, 0.47, -0.08], [s * 0.05, 0.38, -0.05], 0.014, 0.008, 5));
    });
    // the shriek: a wide dark mouth over a dropped chin
    b.add(part(new SmoothSphere(0.052, 10, 8), voidMat(), [0, 0.572, 0.166], undefined, [1.15, 0.95, 0.62]));
    b.add(part(new SmoothSphere(0.05, 10, 6), fur, [0, 0.522, 0.135], undefined, [1.1, 0.5, 1.1]));
    b.add(part(new SmoothCone(0.026, 0.04, 6), fur, [0, 0.635, 0.202], [Math.PI / 2 - 0.5, 0, 0]));
    mirror((s) => b.add(part(new SmoothSphere(0.024, 6, 5), glow(0xef4444, 1.8), [s * 0.053, 0.652, 0.182], [0, 0, s * 0.35], [1.3, 0.8, 0.7])));
    // Wings: an arm to the wrist, three fingers to the points of the membrane, a thumb claw
    const place = new THREE.Matrix4().makeRotationZ(0.26).multiply(new THREE.Matrix4().makeRotationX(1.62));
    const at = (s: number, x: number, y: number): V3 => {
      const v = new THREE.Vector3(x, y, 0).applyMatrix4(place);
      return [s * (0.06 + v.x), 0.56 + v.y, -0.04 + v.z];
    };
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.05);
    shape.lineTo(0.2, 0.19);
    shape.quadraticCurveTo(0.42, 0.2, 0.6, -0.02);
    shape.quadraticCurveTo(0.47, -0.02, 0.42, -0.2);
    shape.quadraticCurveTo(0.31, -0.1, 0.22, -0.26);
    shape.quadraticCurveTo(0.13, -0.14, 0, -0.17);
    mirror((s) => hang(c, s < 0 ? 'wingL' : 'wingR', [s * 0.06, 0.56, -0.04], () => {
      const skinGeo = new THREE.ShapeGeometry(shape, 5);
      skinGeo.applyMatrix4(place);
      if (s < 0) {
        // mirrored by hand: a negative scale alone would leave this wing lit from below
        skinGeo.scale(-1, 1, 1);
        (skinGeo.index!.array as Uint16Array).reverse();
      }
      b.add(part(skinGeo, membrane, [s * 0.06, 0.56, -0.04]));
      const wrist = at(s, 0.2, 0.19);
      b.add(limb(fur, at(s, 0, 0.04), wrist, 0.026, 0.017, 6));
      for (const [x, y] of [[0.6, -0.02], [0.42, -0.2], [0.22, -0.26]]) b.add(limb(fur, wrist, at(s, x, y), 0.013, 0.005, 5));
      b.add(part(new SmoothCone(0.013, 0.05, 5), tooth(), [wrist[0], wrist[1] + 0.02, wrist[2] + 0.02], [0.8, 0, 0]));
    }));
  },

  dwarf_ghoul(c) {
    const { body: b, main } = c;
    // Gilded Husk: a dead dwarf lord still buckled into the gold: a barrel of a breastplate, split and lit from inside, a crown, one great beard, clawed gauntlets
    const sk = std('husk_flesh', 0x8f9a78, 0.85);
    const beard = std('husk_beard', 0xcfc7ae, 0.95);
    const g = std('husk_gold', 0xf0b93a, 0.34, 0.45, { side: THREE.DoubleSide });
    legs(b, main, g, darkIron(), { x: 0.1, hip: 0.27, knee: 0.15, r: 0.058, spread: 0.04, bend: 0.04 }, c.rig);
    b.add(part(robe([[0.205, 0.17], [0.18, 0.26], [0.13, 0.36]], 6, 0.035, 20), main));
    // the breastplate, wide at the shoulder, with the split down its left side
    b.add(part(lathe([[0.135, 0.31], [0.165, 0.36], [0.2, 0.47], [0.205, 0.55], [0.16, 0.62], [0.08, 0.65]], 22), g, [0, 0, 0], [0.16, 0, 0], [1.05, 1, 0.84]));
    b.add(part(new SmoothTorus(0.15, 0.022, 5, 16), leather(), [0, 0.325, 0.01], [Math.PI / 2 + 0.1, 0, 0], [1.05, 0.86, 1]));
    for (const [x, y, r, l] of [[-0.115, 0.55, 0.5, 0.09], [-0.1, 0.475, -0.4, 0.1], [-0.122, 0.405, 0.35, 0.08]]) b.add(part(new BevelBox(0.02, l, 0.02), glow(0xa855f7, 1.8), [x, y, 0.158 + (y - 0.4) * 0.28], [0.1, -0.5, r]));
    // the head, low between the plates
    const h: V3 = [0, 0.71, 0.1];
    b.add(part(new SmoothSphere(0.105, 14, 10), sk, h, undefined, [1, 1.02, 0.98]));
    b.add(part(new SmoothCone(0.026, 0.07, 5), sk, [0, 0.705, 0.21], [0.5, 0, 0]));
    mirror((k) => b.add(part(new SmoothSphere(0.034, 7, 6), voidMat(), [k * 0.045, 0.735, 0.183], undefined, [1.1, 0.8, 0.6])));
    eyes(b, glow(0xa855f7, 1.8), 0.735, 0.202, 0.045, 0.017, 0.9);
    // one beard, broad at the jaw and down to the belt, ringed twice
    b.add(part(lathe([[0.006, 0.3], [0.036, 0.36], [0.066, 0.46], [0.1, 0.57], [0.112, 0.64], [0.095, 0.69], [0.03, 0.715]], 14), beard, [0, 0, 0.285], [-0.1, 0, 0], [1, 1, 0.72]));
    b.add(part(new SmoothTorus(0.062, 0.014, 5, 12), g, [0, 0.46, 0.239], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1]));
    b.add(part(new SmoothTorus(0.036, 0.013, 5, 10), g, [0, 0.37, 0.248], [Math.PI / 2 - 0.1, 0, 0], [1.12, 0.84, 1]));
    // the crown sits on a gilded cap
    b.add(part(new SmoothSphere(0.114, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.42), g, [0, 0.72, 0.092], [-0.1, 0, 0]));
    b.add(part(new SmoothCylinder(0.122, 0.112, 0.045, 18, 1, true), g, [0, 0.782, 0.085], [-0.1, 0, 0]));
    for (let i = 0; i < 7; i++) {
      const a = Math.PI / 2 + (i / 7) * Math.PI * 2;
      const tall = i === 0 ? 0.13 : 0.085;
      b.add(part(new SmoothCone(0.027, tall, 4), g, [Math.cos(a) * 0.118, 0.8 + tall / 2, 0.082 + Math.sin(a) * 0.115]));
    }
    // plates bolted to the shoulders, then long arms that end in clawed gauntlets
    mirror((k) => {
      b.add(part(new SmoothSphere(0.112, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), g, [k * 0.195, 0.565, 0.005], [0, 0, -k * 0.55], [1.05, 0.9, 1.1]));
      b.add(part(new SmoothTorus(0.108, 0.014, 5, 14), darkIron(), [k * 0.2, 0.56, 0.005], [Math.PI / 2, k * 0.55, 0], [1.05, 1.1, 1]));
    });
    mirror((k) => hang(c, k < 0 ? 'armL' : 'armR', [k * 0.21, 0.55, 0.02], () => {
      b.add(...capsuleLimb(sk, [k * 0.21, 0.55, 0.02], [k * 0.31, 0.41, 0.07], 0.048, 0.04));
      b.add(limb(g, [k * 0.31, 0.41, 0.07], [k * 0.29, 0.29, 0.22], 0.05, 0.062, 9));
      b.add(part(new SmoothSphere(0.062, 8, 7), g, [k * 0.288, 0.275, 0.245], undefined, [1.1, 0.8, 1.1]));
      for (let f = -1; f < 2; f++) b.add(part(new SmoothCone(0.019, 0.13, 5), g, [k * 0.286 + f * 0.038, 0.235, 0.315], [Math.PI / 2 + 0.7, 0, -f * 0.2]));
    }));
  },

  scorpio({ body: b, main, accent }) {
    // Ember Stinger: armoured segmented carapace, jointed legs, two-part pincers, curling tail with a molten barb
    const shell = main;
    const ember = glow(hex('#fbbf24', 0xfbbf24), 1.4);
    for (let i = 0; i < 4; i++) {
      b.add(part(new SmoothSphere(0.15 - i * 0.012, 18, 12), shell, [0, 0.17, 0.12 - i * 0.11], undefined, [1.1, 0.5, 0.75]));
      b.add(part(new SmoothTorus(0.13 - i * 0.012, 0.008, 6, 22, Math.PI), ember, [0, 0.17, 0.08 - i * 0.11], [0, 0, 0], [1.1, 0.55, 1]));
    }
    b.add(part(new SmoothSphere(0.1, 16, 12), shell, [0, 0.16, 0.24], undefined, [1, 0.6, 0.9]));
    eyes(b, ember, 0.2, 0.32, 0.03, 0.012, 1);
    mirror((s) => {
      // Legs: four per side, each a raised knee and a foot
      for (let i = 0; i < 4; i++) {
        const z = 0.12 - i * 0.1;
        const hip: V3 = [s * 0.13, 0.16, z];
        const knee: V3 = [s * 0.28, 0.22, z + 0.02];
        const foot: V3 = [s * 0.36, 0.0, z - 0.02];
        b.add(...capsuleLimb(shell, hip, knee, 0.018, 0.016));
        b.add(limb(shell, knee, foot, 0.016, 0.008, 8));
      }
      // Pincer arm: upper, forearm, claw with a fixed and a moving finger
      b.add(...capsuleLimb(shell, [s * 0.1, 0.17, 0.28], [s * 0.2, 0.2, 0.38], 0.03, 0.028));
      b.add(...capsuleLimb(shell, [s * 0.2, 0.2, 0.38], [s * 0.2, 0.2, 0.5], 0.032, 0.04));
      b.add(part(new SmoothSphere(0.06, 14, 10), shell, [s * 0.2, 0.2, 0.54], undefined, [0.8, 0.7, 1.2]));
      b.add(part(new SmoothCone(0.032, 0.14, 10), accent, [s * 0.18, 0.2, 0.64], [Math.PI / 2, 0, s * 0.1], [1, 1, 0.7]));
      b.add(part(new SmoothCone(0.026, 0.12, 10), accent, [s * 0.24, 0.21, 0.62], [Math.PI / 2 - 0.1, 0, -s * 0.3], [1, 1, 0.7]));
    });
    // Tail arcing up over the back
    const arcY = 0.2;
    const arcZ = -0.22;
    const r = 0.26;
    const segs = 6;
    for (let i = 0; i < segs; i++) {
      const ang = Math.PI * (0.08 + (i / (segs - 1)) * 0.7);
      b.add(part(new SmoothSphere(0.065 - i * 0.006, 14, 10), shell, [0, arcY + Math.sin(ang) * r, arcZ - Math.cos(ang) * r], [ang, 0, 0], [1, 0.8, 1.1]));
    }
    const barbAng = Math.PI * 0.9;
    b.add(part(new SmoothSphere(0.045, 12, 10), ember, [0, arcY + Math.sin(barbAng) * r, arcZ - Math.cos(barbAng) * r]));
    b.add(part(new SmoothCone(0.03, 0.14, 10), ember, [0, arcY + Math.sin(barbAng) * r - 0.04, arcZ - Math.cos(barbAng) * r + 0.06], [2.4, 0, 0]));
  },

  burning_fist({ body: b, main, accent }) {
    // Cinder Talon: a hovering gauntleted fist, fingers curled, molten knuckles, flame streaming beneath
    const iron = std('black_iron', 0x2b2b30, 0.45, 0.75);
    const ember = glow(hex('#fb923c', 0xfb923c), 1.6);
    const core = glow(0xfde68a, 1.8);
    b.add(part(new BevelBox(0.3, 0.22, 0.24), main, [0, 0.56, -0.02]));
    for (let i = 0; i < 4; i++) {
      const x = -0.11 + i * 0.075;
      b.add(...capsuleLimb(main, [x, 0.66, 0.08], [x, 0.66, 0.16], 0.036, 0.034));
      b.add(...capsuleLimb(main, [x, 0.66, 0.16], [x, 0.56, 0.18], 0.034, 0.03));
      b.add(limb(main, [x, 0.56, 0.18], [x, 0.5, 0.12], 0.03, 0.026));
      b.add(part(new SmoothSphere(0.026, 10, 8), ember, [x, 0.68, 0.16], undefined, [1, 0.7, 0.8]));
    }
    b.add(...capsuleLimb(main, [-0.16, 0.54, 0.04], [-0.16, 0.5, 0.16], 0.04, 0.034));
    b.add(limb(main, [-0.16, 0.5, 0.16], [-0.08, 0.5, 0.2], 0.034, 0.028));
    // Iron cuff with rivets
    b.add(part(lathe([[0.15, 0.36], [0.17, 0.39], [0.17, 0.46], [0.15, 0.48]], 24), iron, [0, 0, -0.04], undefined, [1, 1, 0.85]));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.add(part(new SmoothSphere(0.014, 8, 6), steel(), [Math.cos(a) * 0.17, 0.42, Math.sin(a) * 0.145 - 0.04]));
    }
    // Flame below: outer and inner cones
    b.add(part(new SmoothCone(0.15, 0.36, 18), ember, [0, 0.18, -0.05], [Math.PI, 0, 0]));
    b.add(part(new SmoothCone(0.08, 0.26, 14), core, [0, 0.22, -0.05], [Math.PI, 0, 0]));
  },

  brimstone_warden({ body: b, main, accent, enemy, rig }) {
    // Brimstone Warden: craggy stone bearer holding a burning brazier overhead.
    const st = main;
    const coals = glow(hex(enemy.accentColor, 0xfacc15), 1.2);
    const fire = glow(0xf97316, 1.6);
    legs(b, st, st, st, { x: 0.12, hip: 0.28, knee: 0.15, r: 0.07, spread: 0.02 }, rig);
    b.add(part(new THREE.DodecahedronGeometry(0.24, 1), st, [0, 0.44, 0], [0.2, 0.4, 0], [1.1, 0.95, 0.85]));
    b.add(part(new THREE.DodecahedronGeometry(0.1, 0), stone(), [0.12, 0.56, -0.14], [0.5, 0.2, 0.1]));
    b.add(part(new THREE.DodecahedronGeometry(0.08, 0), stone(), [-0.15, 0.5, -0.12], [0.1, 0.7, 0.3]));
    // Lava veins
    for (const [x, y, rz] of [[0.06, 0.4, 0.6], [-0.08, 0.48, -0.4], [0.02, 0.32, -0.2]]) b.add(part(new BevelBox(0.012, 0.14, 0.01), fire, [x, y, 0.2], [0.2, 0, rz]));
    b.add(part(new THREE.DodecahedronGeometry(0.09, 0), st, [0, 0.66, 0.1]));
    eyes(b, coals, 0.67, 0.18, 0.035, 0.014, 0.7);
    // Arms raised, holding the brazier
    mirror((s) => {
      b.add(...capsuleLimb(st, [s * 0.2, 0.56, 0], [s * 0.26, 0.74, 0.03], 0.06, 0.05));
      b.add(...capsuleLimb(st, [s * 0.26, 0.74, 0.03], [s * 0.16, 0.86, 0.02], 0.05, 0.045));
    });
    b.add(part(lathe([[0.03, 0.82], [0.12, 0.84], [0.2, 0.9], [0.22, 0.95], [0.2, 0.96]], 24), darkIron()));
    b.add(part(new SmoothTorus(0.21, 0.014, 6, 28), std('brass', 0xb68a3a, 0.36, 0.8), [0, 0.955, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothSphere(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), coals, [0, 0.93, 0], undefined, [1, 0.45, 1]));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.add(part(new SmoothCone(0.05, 0.16, 10), fire, [Math.cos(a) * 0.07, 1.04, Math.sin(a) * 0.07], [0, 0, Math.cos(a) * 0.2]));
    }
    b.add(part(new SmoothCone(0.07, 0.22, 12), glow(0xfde68a, 1.8), [0, 1.06, 0]));
  },

  cinder_herald({ body: b, main, accent }) {
    // Cinder Herald: a tall crier with a lit lantern for a head, a war-horn lifted to it in one hand, a banner planted in the other
    const brand = glow(0xfb923c, 1.5);
    const ash = std('ash_skin', 0x6b625c, 0.9);
    const trim = std('ash_trim', 0x3a3330, 0.9);
    const iron = darkIron();
    b.add(part(tornCloak([[0.25, 0.0], [0.195, 0.15], [0.135, 0.4], [0.155, 0.55], [0.13, 0.64], [0.05, 0.69]], 0.01, 0.09, 20), main, [0, 0, 0], undefined, [1, 1, 0.86]));
    b.add(part(tornCloak([[0.225, 0.49], [0.195, 0.59], [0.1, 0.69]], 0.01, 0.06, 16), trim));
    b.add(part(new SmoothTorus(0.142, 0.02, 5, 14), iron, [0, 0.41, 0], [Math.PI / 2, 0, 0], [1, 0.86, 1]));
    b.add(part(new BevelBox(0.11, 0.3, 0.014), trim, [0, 0.25, 0.165], [-0.2, 0, 0]));
    // the lantern: a dish, five bars, a peaked iron roof with its ring, fire inside
    const y = 0.71, z = 0.02;
    b.add(part(lathe([[0.04, y - 0.03], [0.1, y], [0.115, y + 0.03], [0.1, y + 0.035]], 14), iron, [0, 0, z]));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      b.add(limb(iron, [Math.cos(a) * 0.1, y + 0.03, z + Math.sin(a) * 0.1], [Math.cos(a) * 0.092, y + 0.2, z + Math.sin(a) * 0.092], 0.011, 0.01, 4));
    }
    b.add(part(new SmoothCone(0.135, 0.11, 6), iron, [0, y + 0.25, z], [0, Math.PI / 6, 0]), part(new SmoothTorus(0.028, 0.009, 5, 10), iron, [0, y + 0.33, z]));
    b.add(part(new SmoothSphere(0.068, 9, 7), brand, [0, y + 0.085, z]), part(new THREE.OctahedronGeometry(0.05, 0), brand, [0, y + 0.14, z], [0, 0.6, 0], [0.8, 1.5, 0.8]));
    // the horn: from the lantern's front, through the fist, and up into a wide bell
    const horn: V3[] = [[0.03, 0.765, 0.13], [0.1, 0.7, 0.23], [0.17, 0.68, 0.33], [0.23, 0.73, 0.42], [0.255, 0.83, 0.465]];
    chain(b, accent, horn, 0.018, 0.05, 9);
    for (const [i, r] of [[1, 0.026], [2, 0.034], [3, 0.043]]) b.add(part(new SmoothSphere(r, 8, 6), accent, horn[i]));
    b.add(part(new SmoothCylinder(0.13, 0.046, 0.11, 14, 1, true), accent, [0.264, 0.88, 0.483], [0.28, 0, -0.2]), part(new SmoothSphere(0.08, 9, 6), brand, [0.262, 0.885, 0.482], undefined, [1, 0.45, 1]));
    b.add(limb(main, [0.13, 0.6, 0.0], [0.27, 0.52, 0.11], 0.052, 0.066, 9), limb(main, [0.27, 0.52, 0.11], [0.19, 0.62, 0.25], 0.056, 0.05, 9));
    b.add(part(new SmoothSphere(0.046, 8, 7), ash, [0.155, 0.672, 0.305], undefined, [1, 0.95, 1.15]));
    // the banner, planted at arm's length, its cloth turned to whoever is coming
    b.add(limb(main, [-0.13, 0.6, 0.0], [-0.26, 0.5, 0.06], 0.052, 0.066, 9), limb(main, [-0.26, 0.5, 0.06], [-0.375, 0.56, 0.03], 0.056, 0.046, 9));
    b.add(part(new SmoothSphere(0.044, 8, 7), ash, [-0.405, 0.575, 0.02]));
    b.add(limb(wood(), [-0.41, 0.01, 0.02], [-0.42, 1.16, -0.03], 0.017, 0.015, 7), part(new SmoothCone(0.03, 0.09, 5), iron, [-0.42, 1.2, -0.03]));
    b.add(limb(wood(), [-0.58, 1.08, -0.01], [-0.26, 1.08, -0.01], 0.011, 0.011, 5));
    const flag = new THREE.Shape();
    flag.moveTo(-0.14, 0);
    flag.lineTo(0.14, 0);
    flag.lineTo(0.14, -0.4);
    flag.lineTo(0.07, -0.31);
    flag.lineTo(0, -0.42);
    flag.lineTo(-0.07, -0.31);
    flag.lineTo(-0.14, -0.4);
    b.add(part(slab(flag, 0.014), accent, [-0.42, 1.08, 0.005]));
    b.add(part(new SmoothTorus(0.062, 0.016, 5, 8), brand, [-0.42, 0.93, 0.017]));
  },

  shade_duelist({ body: b, main, accent }) {
    // Shade Fencer: lean shadow in a lunge, high-collared half-cape, rapier with a cup guard, wisps trailing
    const blade = std('razor_steel', 0xe6edf5, 0.18, 0.9);
    const eye = glow(hex('#a5b4fc', 0xa5b4fc), 1.8);
    const wisp = std('shade_wisp', 0x1e1b4b, 0.8, 0, { transparent: true, opacity: 0.7, depthWrite: false });
    // Lunge: front leg bent forward, back leg straight behind
    b.add(...capsuleLimb(main, [0.06, 0.36, 0.02], [0.08, 0.2, 0.16], 0.04, 0.035));
    b.add(limb(main, [0.08, 0.2, 0.16], [0.08, 0.06, 0.18], 0.035, 0.026));
    b.add(part(new SmoothSphere(0.035, 10, 8), darkCloth(), [0.08, 0.035, 0.21], undefined, [0.9, 0.7, 1.6]));
    b.add(...capsuleLimb(main, [-0.06, 0.36, -0.02], [-0.08, 0.2, -0.14], 0.04, 0.035));
    b.add(limb(main, [-0.08, 0.2, -0.14], [-0.1, 0.06, -0.27], 0.035, 0.026));
    b.add(part(new SmoothSphere(0.035, 10, 8), darkCloth(), [-0.1, 0.035, -0.26], undefined, [0.9, 0.7, 1.6]));
    b.add(part(lathe([[0.09, 0.34], [0.1, 0.4], [0.12, 0.52], [0.14, 0.6], [0.08, 0.68]], 20), main, [0, 0, 0.02], [0.15, 0, 0]));
    b.add(part(new SmoothTorus(0.095, 0.012, 6, 22), accent, [0, 0.39, 0.02], [Math.PI / 2 + 0.15, 0, 0]));
    // Collar and half-cape
    b.add(part(new SmoothCylinder(0.1, 0.13, 0.1, 22, 1, true, Math.PI * 0.6, Math.PI * 1.1), main, [0, 0.72, 0.03], undefined, undefined));
    b.add(part(new SmoothCylinder(0.15, 0.24, 0.42, 22, 1, true, Math.PI * 0.55, Math.PI * 0.9), std('shade_cape', 0x13112e, 0.85, 0, { side: THREE.DoubleSide }), [0, 0.47, -0.02], [-0.15, 0, 0]));
    b.add(part(new SmoothSphere(0.09, 16, 12), main, [0, 0.8, 0.07]));
    eyes(b, eye, 0.81, 0.15, 0.03, 0.014, 0.6);
    // Sword arm extended, off hand raised behind
    arm(b, main, main, darkCloth(), [0.12, 0.63, 0.04], [0.2, 0.58, 0.18], [0.22, 0.56, 0.32], 0.03);
    b.add(part(new SmoothSphere(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), accent, [0.22, 0.56, 0.35], [Math.PI / 2, 0, 0]));
    b.add(part(bladeGeo(0.6, 0.022, 0.008, 0.06), blade, [0.22, 0.56, 0.36], [Math.PI / 2, 0, 0]));
    arm(b, main, main, darkCloth(), [-0.12, 0.63, 0.0], [-0.2, 0.72, -0.08], [-0.16, 0.82, -0.14], 0.03);
    for (let i = 0; i < 4; i++) b.add(part(new SmoothCone(0.04, 0.24, 8), wisp, [(i - 1.5) * 0.06, 0.3, -0.16], [Math.PI + 0.5 + (i % 2) * 0.2, 0, (i - 1.5) * 0.15]));
  },

  dwarf_warlock({ body: b, main, accent }) {
    // Hex Scribe: a squat dwarf under a huge drooping hat, scrolls fanned on its back, writing in a floating book with a quill as long as its arm
    const runeGlow = glow(0xe879f9, 1.6);
    const paper = std('page', 0xe9dcc0, 0.9);
    const cover = std('book_cover', 0x3b0d4a, 0.7);
    b.add(part(tornCloak([[0.25, 0.0], [0.235, 0.12], [0.2, 0.3], [0.185, 0.42], [0.08, 0.5]], 0.01, 0.03, 20), main, undefined, undefined, [1, 1, 0.9]));
    b.add(part(new SmoothTorus(0.212, 0.022, 5, 16), accent, [0, 0.26, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1]));
    // face: a nose, two lit eyes in the hat's shadow, a beard to the belt
    b.add(part(new SmoothSphere(0.1, 12, 9), voidMat(), [0, 0.56, 0.05]));
    b.add(part(new SmoothSphere(0.034, 8, 6), skin(), [0, 0.545, 0.165], undefined, [0.95, 0.9, 1.2]));
    mirror((s) => b.add(part(new SmoothSphere(0.024, 6, 5), runeGlow, [s * 0.048, 0.588, 0.142])));
    b.add(part(new SmoothCone(0.115, 0.32, 10), paper, [0, 0.385, 0.15], [Math.PI + 0.12, 0, 0], [1.15, 1, 0.6]));
    mirror((s) => b.add(limb(paper, [s * 0.02, 0.525, 0.175], [s * 0.13, 0.47, 0.19], 0.03, 0.01, 6)));
    // the hat: brim wider than the shoulders, crown bent over at the tip
    b.add(part(lathe([[0.29, 0.6], [0.2, 0.625], [0.12, 0.655], [0.105, 0.75], [0.065, 0.85]], 20), main, [0, 0, 0.18], [-0.28, 0, 0]));
    b.add(part(lathe([[0.12, 0.645], [0.285, 0.592]], 20), main, [0, 0, 0.18], [-0.28, 0, 0]));
    chain(b, main, [[0, 0.81, -0.05], [0.03, 0.9, -0.08], [0.11, 0.93, -0.13], [0.17, 0.885, -0.17]], 0.066, 0.012, 9);
    b.add(part(new SmoothSphere(0.049, 9, 6), main, [0.03, 0.9, -0.08]), part(new SmoothSphere(0.031, 6, 5), main, [0.11, 0.93, -0.13]));
    b.add(part(new SmoothTorus(0.119, 0.019, 5, 14), accent, [0, 0.642, -0.005], [Math.PI / 2 - 0.28, 0, 0]));
    // scrolls on its back, fanned above the shoulders
    for (let i = -1; i < 2; i++) {
      const top: V3 = [i * 0.25, 0.7 - Math.abs(i) * 0.05, -0.33];
      b.add(limb(paper, [i * 0.09, 0.3, -0.2], top, 0.04, 0.04, 8), part(new SmoothSphere(0.024, 6, 5), accent, top));
    }
    // the book, open and floating, runes standing off the page
    mirror((s) => {
      b.add(part(new BevelBox(0.17, 0.016, 0.22), cover, [s * 0.084, 0.42, 0.37], [0.35, 0, s * 0.2]), part(new BevelBox(0.155, 0.02, 0.2), paper, [s * 0.08, 0.435, 0.372], [0.35, 0, s * 0.2]));
      b.add(part(new BevelBox(0.09, 0.006, 0.016), runeGlow, [s * 0.08, 0.47, 0.335], [0.35, 0, s * 0.2]), part(new BevelBox(0.07, 0.006, 0.016), runeGlow, [s * 0.08, 0.452, 0.385], [0.35, 0, s * 0.2]));
    });
    // left hand under the book, right hand high with the quill
    b.add(limb(main, [-0.16, 0.43, 0.03], [-0.26, 0.36, 0.2], 0.055, 0.065, 8), part(new SmoothSphere(0.04, 7, 6), skin(), [-0.25, 0.36, 0.25]));
    b.add(limb(main, [0.16, 0.43, 0.03], [0.32, 0.46, 0.16], 0.055, 0.065, 8), part(new SmoothSphere(0.04, 7, 6), skin(), [0.335, 0.48, 0.2]));
    const feather = new THREE.Shape();
    feather.moveTo(0, 0);
    feather.quadraticCurveTo(0.075, 0.16, 0.02, 0.4);
    feather.quadraticCurveTo(-0.05, 0.22, 0, 0);
    b.add(part(new THREE.ShapeGeometry(feather, 5), std('quill_feather', 0xf5f0ff, 0.6, 0, { side: THREE.DoubleSide }), [0.33, 0.47, 0.23], [-0.2, 0.5, -0.45]));
    b.add(part(new SmoothCone(0.014, 0.09, 5), runeGlow, [0.31, 0.43, 0.25], [Math.PI, 0, -0.45]));
  },

  thief(c) {
    const { body: b, main, accent } = c;
    // Cutpurse Shade: long and lean, bent over its own knives, cloak and hood one shape that frays into shadow behind it
    legs(b, darkCloth(), darkCloth(), leather(), { x: 0.06, hip: 0.33, knee: 0.2, bend: 0.09, r: 0.036, spread: 0.05, stride: 0.1 }, c.rig);
    b.add(part(lathe([[0.075, 0.28], [0.07, 0.38], [0.105, 0.52], [0.1, 0.6], [0.04, 0.66]], 14), darkCloth(), [0, 0, 0.0], [0.32, 0, 0], [1, 1, 0.8]));
    b.add(part(tornCloak([[0.215, 0.1], [0.185, 0.26], [0.16, 0.42], [0.145, 0.56], [0.1, 0.66], [0.05, 0.7]], 1.5, 0.12, 20), main, [0, 0.0, -0.02], [0.33, 0, 0], [1, 1, 0.9]));
    // tatters that trail off behind, thinner and thinner
    for (const [x, y, r] of [[-0.13, 0.13, 0.042], [0, 0.17, 0.052], [0.13, 0.12, 0.042]]) chain(b, main, [[x * 0.9, y + 0.16, -0.12], [x * 1.25, y, -0.25], [x * 1.15, y - 0.05, -0.33], [x * 1.55, y - 0.04, -0.4]], r, 0.004, 5);
    // the hood: deep, and drawn out to a point that falls back
    b.add(part(new SmoothSphere(0.112, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.76), main, [0, 0.785, 0.2], [-0.9, 0, 0], [0.92, 1.15, 1.08]));
    const tip: V3[] = [[0, 0.838, 0.17], [0, 0.85, 0.095], [0.003, 0.828, 0.03], [0.008, 0.775, -0.02], [0.012, 0.71, -0.045]];
    chain(b, main, tip, 0.092, 0.012, 9);
    for (const [i, r] of [[1, 0.072], [2, 0.052], [3, 0.032]]) b.add(part(new SmoothSphere(r, 9, 6), main, tip[i]));
    b.add(part(new SmoothSphere(0.08, 12, 8), voidMat(), [0, 0.785, 0.245], undefined, [0.95, 1.1, 0.75]));
    mirror((k) => b.add(part(new SmoothSphere(0.024, 8, 6), glow(0xfacc15, 1.8), [k * 0.036, 0.8, 0.298], [0, 0, k * 0.5], [1.3, 0.42, 0.6])));
    b.add(part(new SmoothTorus(0.082, 0.028, 6, 12), main, [0, 0.69, 0.165], [Math.PI / 2 + 0.45, 0, 0], [1.1, 1, 1]));
    // a sash, the one bright thing on it, and somebody else's purse tied there
    b.add(part(new SmoothTorus(0.08, 0.018, 5, 12), accent, [0, 0.36, 0.055], [Math.PI / 2 + 0.32, 0, 0], [1, 0.85, 1]));
    b.add(part(new BevelBox(0.04, 0.17, 0.012), accent, [-0.07, 0.27, 0.13], [0.05, 0, -0.12]));
    b.add(part(new SmoothSphere(0.048, 10, 8), leather(), [0.095, 0.29, 0.12], undefined, [1, 1.1, 1]), part(new SmoothTorus(0.022, 0.009, 5, 9), gold(), [0.095, 0.342, 0.12], [Math.PI / 2, 0, 0]));
    const knife = std('razor_steel', 0xe6edf5, 0.3, 0.5);
    hang(c, 'armR', [0.115, 0.61, 0.16], () => {
      b.add(limb(main, [0.1, 0.62, 0.15], [0.235, 0.5, 0.2], 0.042, 0.03), part(new SmoothSphere(0.031, 6, 5), darkCloth(), [0.235, 0.5, 0.2]));
      b.add(limb(darkCloth(), [0.235, 0.5, 0.2], [0.2, 0.47, 0.37], 0.029, 0.023), part(new SmoothSphere(0.031, 6, 5), leather(), [0.2, 0.47, 0.385]));
      b.add(part(bladeGeo(0.3, 0.045, 0.012, 0.13, 0.03), knife, [0.2, 0.475, 0.4], [1.35, 0, -0.25]), part(new BevelBox(0.075, 0.018, 0.024), leather(), [0.2, 0.475, 0.4], [1.35, 0, -0.25]));
    });
    hang(c, 'armL', [-0.115, 0.61, 0.16], () => {
      b.add(limb(main, [-0.1, 0.62, 0.15], [-0.25, 0.54, 0.12], 0.042, 0.03), part(new SmoothSphere(0.031, 6, 5), darkCloth(), [-0.25, 0.54, 0.12]));
      b.add(limb(darkCloth(), [-0.25, 0.54, 0.12], [-0.29, 0.62, 0.26], 0.029, 0.023), part(new SmoothSphere(0.031, 6, 5), leather(), [-0.29, 0.625, 0.275]));
      // the off hand holds its knife point down
      b.add(part(bladeGeo(0.24, 0.04, 0.012, 0.11, 0.025), knife, [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]), part(new BevelBox(0.065, 0.018, 0.024), leather(), [-0.29, 0.61, 0.285], [Math.PI - 0.35, 0, 0.15]));
    });
  },

  shaman(c) {
    const { body: b, main, accent } = c;
    // Spark Weaver: a storm-caller behind a tall painted mask, a fan of feathers over it, a wide poncho, a staff that holds lightning in a copper hoop
    const spark = glow(0x93c5fd, 1.8);
    const copper = std('weaver_copper', 0xd07a3e, 0.4, 0.45);
    const white = std('feather_white', 0xe5e7eb, 0.8);
    b.add(part(robe([[0.19, 0.0], [0.17, 0.1], [0.12, 0.4]], 7, 0.03, 20), std('weaver_skirt', 0x5b3a1e, 0.9)));
    b.add(part(tornCloak([[0.32, 0.27], [0.27, 0.42], [0.17, 0.57], [0.07, 0.65]], 0.01, 0.075, 24), main));
    b.add(part(tornCloak([[0.33, 0.265], [0.31, 0.32]], 0.01, 0.075, 24), accent, [0, 0.004, 0]));
    // Mask: longer than the head, brow and nose in relief
    b.add(part(new SmoothSphere(0.1, 12, 9), main, [0, 0.75, 0.0]));
    const face: V3 = [-0.16, 0, 0];
    b.add(part(slab(roundRect(0.2, 0.31, 0.08), 0.036), white, [0, 0.755, 0.11], face));
    b.add(part(new BevelBox(0.19, 0.03, 0.03), copper, [0, 0.838, 0.138], face), part(new BevelBox(0.032, 0.13, 0.036), copper, [0, 0.75, 0.138], face));
    mirror((s) => {
      b.add(part(new BevelBox(0.066, 0.034, 0.024), spark, [s * 0.054, 0.792, 0.146], [-0.16, 0, s * 0.3]));
      b.add(part(new BevelBox(0.016, 0.075, 0.012), accent, [s * 0.062, 0.7, 0.127], [-0.16, 0, s * 0.3]));
    });
    b.add(part(new BevelBox(0.07, 0.022, 0.02), voidMat(), [0, 0.655, 0.115], face));
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.32;
      const far = i % 2 ? 0.27 : 0.32;
      b.add(part(new SmoothCone(0.042, 0.24, 6), i % 2 ? accent : white, [Math.sin(a) * far * 0.72, 0.77 + Math.cos(a) * far * 0.72, 0.05], [-0.16, 0, -a], [1, 1, 0.3]));
    }
    hang(c, 'armL', [-0.15, 0.58, 0.02], () => {
      b.add(limb(main, [-0.13, 0.58, 0.02], [-0.28, 0.49, 0.12], 0.045, 0.06, 8), limb(skin(), [-0.28, 0.49, 0.12], [-0.32, 0.5, 0.21], 0.028, 0.024, 7));
      b.add(part(new SmoothSphere(0.036, 7, 6), skin(), [-0.325, 0.505, 0.225]));
      b.add(part(new SmoothTorus(0.036, 0.012, 5, 9), copper, [-0.295, 0.493, 0.155], [0.2, -0.4, 0]));
    });
    hang(c, 'armR', [0.15, 0.58, 0.02], () => {
      b.add(limb(main, [0.13, 0.58, 0.02], [0.28, 0.5, 0.1], 0.045, 0.06, 8), limb(skin(), [0.28, 0.5, 0.1], [0.34, 0.5, 0.17], 0.028, 0.024, 7));
      b.add(part(new SmoothSphere(0.036, 7, 6), skin(), [0.35, 0.5, 0.18]));
      b.add(limb(std('weaver_skirt', 0x5b3a1e, 0.9), [0.35, 0.03, 0.18], [0.35, 0.86, 0.18], 0.018, 0.02, 7));
      b.add(part(new SmoothTorus(0.105, 0.016, 6, 18, Math.PI * 1.7), copper, [0.35, 0.97, 0.18], [0, 0, Math.PI * 0.65]));
      for (let i = 0; i < 3; i++) b.add(part(new SmoothTorus(0.026, 0.009, 5, 9), copper, [0.35, 0.72 + i * 0.045, 0.18], [Math.PI / 2, 0, 0]));
      b.add(part(new THREE.IcosahedronGeometry(0.052, 0), spark, [0.35, 0.97, 0.18]));
      for (let i = 0; i < 3; i++) {
        const a = 0.5 + i * 2.1;
        b.add(limb(spark, [0.35, 0.97, 0.18], [0.35 + Math.cos(a) * 0.095, 0.97 + Math.sin(a) * 0.095, 0.18], 0.012, 0.004, 4));
      }
    });
  },
  crab({ body: b, main, accent, rig }) {
    // Chitin Crawler: domed carapace with banded plates and a spine ridge, stalked eyes, claw arms, three pairs of jointed legs
    const eyeGlow = glow(0xfde68a, 1.2);
    b.add(part(lathe([[0.001, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.22], [0.27, 0.3], [0.16, 0.36], [0.001, 0.38]], 26), main, [0, 0, -0.02], undefined, [1.3, 1, 1.05]));
    for (const [y, r] of [[0.14, 0.275], [0.22, 0.3], [0.3, 0.27]] as [number, number][]) {
      b.add(part(new SmoothTorus(r, 0.016, 6, 30), accent, [0, y, -0.02], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
    }
    b.add(part(new BevelBox(0.06, 0.06, 0.32), accent, [0, 0.36, -0.02]));
    const feet: THREE.Object3D[][] = [[], []]; // two sets of three that take turns
    mirror((s) => {
      // stalked eyes with a dark pupil
      b.add(...capsuleLimb(main, [s * 0.1, 0.3, 0.2], [s * 0.12, 0.44, 0.26], 0.018, 0.015));
      b.add(part(new SmoothSphere(0.036, 12, 10), eyeGlow, [s * 0.12, 0.45, 0.27]));
      b.add(part(new SmoothSphere(0.016, 8, 6), voidMat(), [s * 0.12, 0.45, 0.295], undefined, [1, 1, 0.5]));
      // claw arm: shoulder, elbow, wrist, then a hinged pincer
      const from = b.children.length;
      arm(b, main, main, accent, [s * 0.24, 0.2, 0.12], [s * 0.36, 0.24, 0.26], [s * 0.34, 0.22, 0.4], 0.034);
      b.add(part(new SmoothCone(0.055, 0.2, 8), accent, [s * 0.36, 0.22, 0.5], [Math.PI / 2, 0, -s * 0.25]));
      b.add(part(new SmoothSphere(0.02, 8, 6), voidMat(), [s * 0.36, 0.22, 0.6]));
      const finger = part(new SmoothCone(0.04, 0.15, 7), main, [s * 0.31, 0.19, 0.48], [Math.PI / 2, 0, s * 0.2]);
      const [claw, pincer] = s < 0 ? (['clawL', 'pincerL'] as const) : (['clawR', 'pincerR'] as const);
      rig?.attach(claw, [s * 0.24, 0.2, 0.12], b.children.slice(from));
      rig?.attach(pincer, [s * 0.33, 0.2, 0.41], [finger], claw);
      b.add(finger);
      // three jointed legs per side
      [0.1, -0.03, -0.16].forEach((z, i) => {
        const at = b.children.length;
        b.add(...capsuleLimb(main, [s * 0.2, 0.18, z], [s * 0.36, 0.27, z + 0.02], 0.024, 0.02));
        b.add(limb(accent, [s * 0.36, 0.27, z + 0.02], [s * 0.47, 0.0, z - 0.02], 0.02, 0.011));
        b.add(part(new SmoothSphere(0.016, 8, 6), accent, [s * 0.47, 0.012, z - 0.02]));
        feet[(i + (s < 0 ? 0 : 1)) % 2].push(...b.children.slice(at));
      });
    });
    rig?.attach('tripodA', [0, 0, 0], feet[0]);
    rig?.attach('tripodB', [0, 0, 0], feet[1]);
  },

  swarm({ body: b, main, accent }) {
    // Swarm of six buzzing flies: glassy translucent wings around a cloud of bodies
    const wingMat = sharedMat('swarm_wing', () => new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false }));
    const eye = glow(0xef4444, 1.1);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const fly = new THREE.Group();
      fly.position.set(Math.cos(ang) * 0.22, 0.44 + (i % 3) * 0.12, Math.sin(ang) * 0.22);
      fly.rotation.y = ang + Math.PI / 2;
      fly.add(
        part(new SmoothSphere(0.032, 10, 8), main, [0, 0, 0], undefined, [1, 0.9, 1.1]),
        part(new SmoothSphere(0.04, 10, 8), i % 2 === 0 ? main : accent, [0, 0, -0.055], undefined, [0.85, 0.85, 1.5]),
        part(new SmoothSphere(0.02, 8, 6), voidMat(), [0, 0.006, 0.036]),
        part(new SmoothSphere(0.007, 6, 5), eye, [0.011, 0.012, 0.05]),
        part(new SmoothSphere(0.007, 6, 5), eye, [-0.011, 0.012, 0.05]),
        part(wingGeo(0.1, 0.05, 2, 0.006), wingMat, [0.02, 0.03, 0], [0.25, 0, 0.3]),
        part(wingGeo(0.1, 0.05, 2, 0.006), wingMat, [-0.02, 0.03, 0], [0.25, Math.PI, 0.3])
      );
      b.add(fly);
    }
  },

  mire_sovereign({ body: b, main, accent }) {
    // Mire Sovereign (boss): a towering ooze mound with sunken glowing eyes, caustic bubbles and tendrils that drip to the floor
    const oozeGlow = glow(0x84cc16, 1.2);
    b.add(part(new SmoothSphere(0.46, 24, 18), main, [0, 0.36, 0], undefined, [1.1, 0.82, 1.1]));
    // lumpy pseudopods around the base
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.3;
      const rr = 0.36 + (i % 2) * 0.06;
      b.add(part(new SmoothSphere(0.13 + (i % 3) * 0.025, 14, 10), main, [Math.cos(a) * rr, 0.18 + (i % 2) * 0.05, Math.sin(a) * rr], undefined, [1, 0.7, 1]));
    }
    mirror((s) => {
      b.add(part(new SmoothSphere(0.12, 14, 10), voidMat(), [s * 0.17, 0.5, 0.34], undefined, [1, 1.1, 0.55]));
      b.add(part(new SmoothSphere(0.085, 14, 10), accent, [s * 0.17, 0.5, 0.38], undefined, [1, 1.05, 0.6]));
      b.add(part(new SmoothSphere(0.035, 10, 8), oozeGlow, [s * 0.17, 0.5, 0.44], undefined, [1, 1, 0.5]));
      b.add(part(new SmoothSphere(0.012, 8, 6), voidMat(), [s * 0.2, 0.53, 0.46]));
    });
    // glossy caustic bubbles on the surface
    const bubbles: [V3, number][] = [
      [[0.32, 0.26, 0.18], 0.13],
      [[-0.3, 0.5, -0.15], 0.1],
      [[0.12, 0.7, -0.1], 0.07],
      [[-0.18, 0.2, 0.38], 0.06],
    ];
    for (const [p, r] of bubbles) b.add(part(new SmoothSphere(r, 14, 10), accent, p));
    // tendrils that run down to the floor and bead at their tips
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 1.1;
      const top: V3 = [Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3];
      const tip: V3 = [Math.cos(a) * 0.58, 0.04, Math.sin(a) * 0.58];
      b.add(limb(main, top, tip, 0.05, 0.035));
      b.add(part(new SmoothSphere(0.045, 10, 8), accent, [tip[0], 0.045, tip[2]], undefined, [1, 0.55, 1]));
    }
    // a crown of spore spikes
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      b.add(part(new SmoothCone(0.035, 0.14, 8), accent, [Math.cos(a) * 0.14, 0.8, Math.sin(a) * 0.14]));
    }
  },

  evil_eye({ body: b, main, accent }) {
    // Oculus of Ruin: a floating eye under a heavy lid, a slit pupil, and three veined stalks trailing behind
    const lid = darkIron();
    b.add(part(new SmoothSphere(0.32, 24, 18), main, [0, 0.56, 0]));
    b.add(part(new SmoothTorus(0.33, 0.045, 8, 28, Math.PI), lid, [0, 0.56, 0.02]));
    b.add(part(new SmoothSphere(0.17, 16, 12), accent, [0, 0.56, 0.24], undefined, [1, 1, 0.45]));
    b.add(part(new SmoothTorus(0.17, 0.018, 8, 24), voidMat(), [0, 0.56, 0.245]));
    b.add(part(new SmoothSphere(0.06, 14, 10), voidMat(), [0, 0.56, 0.34], undefined, [0.35, 1.5, 0.5]));
    b.add(part(new SmoothSphere(0.022, 8, 6), glow(0xffffff, 1.2), [0.07, 0.64, 0.33]));
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.3;
      const tip: V3 = [x, 0.03, -0.34 - (i === 1 ? 0.04 : 0)];
      b.add(...capsuleLimb(main, [x * 0.4, 0.3, -0.12], tip, 0.05, 0.018));
      b.add(part(new SmoothSphere(0.03, 10, 8), accent, [tip[0], 0.03, tip[2]]));
    }
  },

  vaelor({ body: b, main, accent }) {
    // Vaelor, Shattered Heart: a faceted crystal heart with a cracked eye at its core, shards hanging in orbit
    const eyeGlow = glow(0xfef08a, 0.8);
    b.add(part(new THREE.IcosahedronGeometry(0.46, 1), main, [0, 0.72, 0], undefined, [1, 1.15, 0.9]));
    b.add(part(new SmoothSphere(0.2, 14, 12), accent, [0, 0.74, 0.34]));
    b.add(part(new SmoothTorus(0.2, 0.02, 8, 24), voidMat(), [0, 0.74, 0.36]));
    b.add(part(new SmoothSphere(0.07, 14, 10), voidMat(), [0, 0.74, 0.5], undefined, [0.45, 1.5, 0.5]));
    b.add(part(new SmoothSphere(0.025, 8, 6), eyeGlow, [0.06, 0.78, 0.5]));
    // cracks running across the crystal
    const cracks: [V3, number][] = [
      [[0.12, 0.74, 0.36], 0.35],
      [[-0.3, 0.9, 0.2], -0.6],
      [[0.28, 0.5, 0.22], 0.9],
    ];
    for (const [p, rz] of cracks) b.add(part(new BevelBox(0.03, 0.5, 0.03), accent, p, [0, 0, rz]));
    // hex plinth with a glowing rim
    b.add(part(new THREE.CylinderGeometry(0.34, 0.5, 0.16, 6), main, [0, 0.08, 0]));
    b.add(part(new SmoothTorus(0.4, 0.015, 6, 36), accent, [0, 0.17, 0], [Math.PI / 2, 0, 0]));
    // shards in orbit
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.add(part(new THREE.OctahedronGeometry(0.1, 0), accent, [Math.cos(a) * 0.72, 0.6 + (i % 2) * 0.3, Math.sin(a) * 0.72], [0, a, 0], [0.6, 1.4, 0.6]));
    }
  },

  mimic({ body: b }) {
    // Ravenous chest mimic: the very chest it pretends to be (chestModel.ts), its lid now a jaw over gums, crooked
    // teeth, a lolling tongue and eyes in the lid. The scene works the jaw through body.userData.mimicLid.
    const { root, lid } = buildChest({ mouth: true });
    lid.rotation.x = MIMIC_JAW_OPEN;
    b.add(root);
    b.userData.mimicLid = lid;
  },

  spark_automaton({ body: b, main, accent }) {
    // Spark Automaton: a hovering brass drone with a rolling band, one lens, rotor vanes and a crackling tesla coil
    const spark = glow(0x93c5fd, 1.4);
    b.add(part(new SmoothSphere(0.22, 18, 14), main, [0, 0.56, 0], undefined, [1, 0.8, 1]));
    b.add(part(new SmoothTorus(0.225, 0.025, 8, 36), accent, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothSphere(0.07, 14, 10), spark, [0, 0.56, 0.2], undefined, [1, 1, 0.5]));
    b.add(part(new SmoothTorus(0.075, 0.012, 8, 20), accent, [0, 0.56, 0.205]));
    // three rotor vanes under the shell with a glowing thruster
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.2;
      b.add(limb(accent, [0, 0.5, 0], [Math.cos(a) * 0.24, 0.42, Math.sin(a) * 0.24], 0.016, 0.012));
      b.add(part(bladeGeo(0.14, 0.05, 0.012, 0.04), accent, [Math.cos(a) * 0.2, 0.42, Math.sin(a) * 0.2], [Math.PI / 2, 0, a]));
    }
    b.add(part(new SmoothCone(0.07, 0.14, 10), glow(0x60a5fa, 1.1), [0, 0.36, 0], [Math.PI, 0, 0]));
    // tesla coil: a stem with rings, a glowing crown and arcs
    b.add(limb(accent, [0, 0.76, 0], [0, 0.92, 0], 0.03, 0.02));
    for (let i = 0; i < 3; i++) b.add(part(new SmoothTorus(0.035 + i * 0.008, 0.008, 6, 14), accent, [0, 0.8 + i * 0.04, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothSphere(0.045, 12, 10), spark, [0, 0.94, 0]));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      b.add(limb(spark, [0, 0.94, 0], [Math.cos(a) * 0.1, 1.0, Math.sin(a) * 0.1], 0.005, 0.003));
    }
  },

  slime({ body: b, main, accent }) {
    // Cistern Jelly: a clear dome of slime with its last meal hanging in it, the skull still looking out, and his sword still in its back
    const clear = sharedMat(`mm_jelly_${main.color.getHexString()}`, () => new THREE.MeshStandardMaterial({ color: main.color.clone().offsetHSL(0, 0, 0.08), roughness: 0.12, transparent: true, opacity: 0.5, depthWrite: false }));
    const dome = lathe([[0.345, 0.0], [0.375, 0.05], [0.36, 0.14], [0.335, 0.25], [0.285, 0.36], [0.2, 0.445], [0.1, 0.485], [0.001, 0.495]], 28);
    const pos = dome.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x);
      const k = 1 + 0.035 * Math.sin(a * 3 + y * 6) + 0.03 * Math.sin(a * 5 - y * 8);
      pos.setXYZ(i, x * k, y, z * k);
    }
    dome.computeVertexNormals();
    // the foot of it is thick and dark, and runs out over the floor in lobes
    b.add(part(lathe([[0.4, 0], [0.42, 0.018], [0.39, 0.05], [0.3, 0.075], [0.001, 0.08]], 24), main));
    for (const [x, z, r] of [[0.22, 0.24, 0.2], [-0.28, 0.12, 0.18], [-0.08, 0.29, 0.17], [0.3, -0.1, 0.15], [-0.17, -0.25, 0.18]]) b.add(part(new SmoothSphere(r, 12, 7), main, [x, 0.004, z], undefined, [1.1, 0.2, 1]));
    // inside: the skull, a little askew, two pale lights in it
    const at: V3 = [-0.02, 0.3, 0.13];
    b.add(part(new SmoothSphere(0.108, 14, 10), bone(), at, [-0.1, 0, 0.18], [0.92, 0.95, 1]));
    b.add(part(new BevelBox(0.105, 0.055, 0.07), bone(), [-0.002, 0.212, 0.18], [-0.05, 0, 0.18]));
    mirror((k) => {
      b.add(part(new SmoothSphere(0.036, 8, 6), voidMat(), [at[0] + k * 0.044, at[1] + 0.008 + k * 0.009, at[2] + 0.084], undefined, [1, 1.05, 0.55]));
      b.add(part(new SmoothSphere(0.021, 6, 5), accent, [at[0] + k * 0.044, at[1] + 0.008 + k * 0.009, at[2] + 0.104]));
    });
    // ribs and a thigh bone adrift behind it, bubbles on their way up
    for (let i = 0; i < 3; i++) b.add(part(new SmoothTorus(0.085 - i * 0.01, 0.011, 5, 9, Math.PI * 1.2), bone(), [0.06, 0.2 - i * 0.045, -0.02 - i * 0.02], [Math.PI / 2 + 0.3, 0.2, 0.4]));
    b.add(limb(bone(), [-0.2, 0.14, 0.02], [-0.1, 0.3, -0.08], 0.017, 0.016, 7));
    mirror((k) => b.add(part(new SmoothSphere(0.024, 6, 5), bone(), [-0.2 + k * 0.014, 0.137, 0.02 + k * 0.012])));
    for (const [x, y, z, r] of [[0.19, 0.27, 0.12, 0.03], [0.13, 0.4, 0.02, 0.022], [-0.18, 0.35, 0.06, 0.026], [0.24, 0.14, 0.05, 0.022], [-0.06, 0.43, -0.03, 0.018]]) b.add(part(new SmoothSphere(r, 7, 6), accent, [x, y, z]));
    // the sword, hilt up
    b.add(part(new BevelBox(0.042, 0.34, 0.012), steel(), [0.1, 0.42, -0.13], [-0.3, 0.3, -0.38]), part(new BevelBox(0.15, 0.024, 0.03), std('slime_brass', 0xa9853f, 0.5, 0.6), [0.165, 0.582, -0.182], [-0.3, 0.3, -0.38]));
    b.add(limb(leather(), [0.168, 0.59, -0.184], [0.202, 0.675, -0.212], 0.015, 0.015, 6), part(new SmoothSphere(0.024, 7, 6), std('slime_brass', 0xa9853f, 0.5, 0.6), [0.206, 0.686, -0.215]));
    b.add(part(dome, clear));
  },

  spinner({ body: b, main, accent }) {
    // Venom Loomer: bulbous spider with a spotted abdomen, eight jointed legs and a cluster of venom eyes
    const eyeGlow = glow(0xef4444, 1.2);
    b.add(part(new SmoothSphere(0.22, 16, 12), main, [0, 0.3, -0.18], undefined, [1, 0.85, 1.2]));
    for (const z of [-0.3, -0.18, -0.06]) b.add(part(new SmoothSphere(0.04, 8, 6), accent, [0, 0.42, z], undefined, [1.4, 0.5, 1]));
    b.add(part(new SmoothSphere(0.12, 14, 10), main, [0, 0.26, 0.1], undefined, [1, 0.85, 1.05]));
    const eyes: [number, number, number][] = [
      [0.04, 0.3, 0.2],
      [0.09, 0.31, 0.18],
      [0.02, 0.34, 0.18],
      [0.06, 0.36, 0.14],
    ];
    for (const [x, y, z] of eyes) {
      for (const s of [-1, 1]) b.add(part(new SmoothSphere(0.016, 8, 6), eyeGlow, [s * x, y, z]));
    }
    mirror((s) => {
      b.add(part(new SmoothCone(0.022, 0.09, 6), accent, [s * 0.035, 0.18, 0.22], [Math.PI - 0.6, 0, s * 0.1]));
      for (let i = 0; i < 4; i++) {
        const z = 0.12 - i * 0.1;
        b.add(...capsuleLimb(main, [s * 0.13, 0.3, z], [s * 0.33, 0.4, z], 0.018, 0.016));
        b.add(limb(main, [s * 0.33, 0.4, z], [s * 0.46, 0.0, z - 0.04], 0.016, 0.009));
        b.add(part(new SmoothSphere(0.014, 8, 6), accent, [s * 0.46, 0.01, z - 0.04]));
      }
    });
  },

  cultist_acolyte(ctx) {
    // Cultist Acolyte: bare arms thrown up to hold a ward-orb over a crescent crown, a slate mask with one eye, a robe trailing behind
    const { body: b, accent } = ctx;
    const orb = glow(0xc084fc, 1.4);
    const cloth = std('acolyte_robe', 0x6a3a9c, 0.85, 0, { side: THREE.DoubleSide });
    b.add(part(tornCloak([[0.2, 0.0], [0.15, 0.13], [0.085, 0.34], [0.12, 0.5], [0.1, 0.58], [0.045, 0.62]], 0.01, 0.05, 20), cloth, [0, 0, 0], undefined, [1, 1, 1.05]));
    b.add(part(new BevelBox(0.22, 0.012, 0.24), cloth, [0, 0.012, -0.24], [0, 0.1, 0])); // the train
    b.add(part(new SmoothTorus(0.095, 0.02, 5, 12), accent, [0, 0.345, 0], [Math.PI / 2, 0, 0]), part(new BevelBox(0.06, 0.25, 0.012), accent, [0, 0.21, 0.125], [-0.3, 0, 0]));
    // cowl thrown back off a face that is all mask
    b.add(part(new SmoothTorus(0.088, 0.04, 6, 9), cloth, [0, 0.62, -0.01], [Math.PI / 2 - 0.35, 0, 0]));
    b.add(part(new SmoothSphere(0.095, 12, 9), cloth, [0, 0.715, 0.018], undefined, [0.96, 1.06, 1.02]));
    b.add(part(new SmoothSphere(0.103, 12, 8, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.55), accent, [0, 0.715, 0.022], undefined, [0.92, 1.05, 1]));
    b.add(part(new SmoothSphere(0.036, 9, 7), voidMat(), [0, 0.735, 0.108], [-0.2, 0, 0], [1.35, 0.75, 0.5]), part(new SmoothSphere(0.019, 7, 6), orb, [0, 0.737, 0.126]));
    // crescent crown: two long points
    mirror((s) => chain(b, accent, [[0, 0.8, -0.03], [s * 0.1, 0.815, -0.03], [s * 0.175, 0.89, -0.03], [s * 0.18, 0.985, -0.03]], 0.026, 0.005));
    // both arms up, sleeves fallen to the shoulder
    mirror((s) => {
      b.add(limb(cloth, [s * 0.1, 0.56, 0.01], [s * 0.2, 0.66, 0.07], 0.045, 0.062, 8));
      b.add(limb(skin(), [s * 0.17, 0.63, 0.05], [s * 0.225, 0.76, 0.12], 0.028, 0.025, 7), limb(skin(), [s * 0.225, 0.76, 0.12], [s * 0.1, 0.95, 0.15], 0.025, 0.02, 7));
      b.add(part(new SmoothSphere(0.032, 7, 6), skin(), [s * 0.092, 0.965, 0.152], undefined, [0.8, 1.3, 1]));
    });
    b.add(part(new SmoothSphere(0.074, 12, 9), orb, [0, 1.0, 0.155]));
    b.add(part(new SmoothTorus(0.115, 0.007, 4, 18), orb, [0, 1.0, 0.155], [1.2, 0.35, 0]));
  },

  clockwork_repairer({ body: b, main, accent }) {
    // Clockwork Repairer: a squat boiler on three bent legs, a lens for a face, one arm a welding torch, the other a wrench
    const brass = std('brass', 0xb68a3a, 0.36, 0.8);
    const iron = darkIron();
    const core = glow(0x38bdf8, 1.4);
    // three jointed legs on round feet
    for (const a of [0.6, Math.PI - 0.6, -Math.PI / 2]) {
      const x = Math.cos(a), z = Math.sin(a);
      b.add(...capsuleLimb(iron, [x * 0.12, 0.36, z * 0.12], [x * 0.27, 0.3, z * 0.27], 0.032, 0.034));
      b.add(limb(brass, [x * 0.27, 0.3, z * 0.27], [x * 0.25, 0.04, z * 0.25], 0.028, 0.016));
      b.add(part(new SmoothCylinder(0.035, 0.055, 0.04, 12), iron, [x * 0.25, 0.02, z * 0.25]));
    }
    // riveted boiler body, waist gear, gauge
    b.add(part(lathe([[0.06, 0.28], [0.15, 0.32], [0.2, 0.42], [0.2, 0.54], [0.15, 0.64], [0.07, 0.67]], 22), main));
    b.add(part(gearGeo(0.225, 14, 0.035), brass, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothTorus(0.198, 0.016, 8, 28), accent, [0, 0.55, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothCylinder(0.055, 0.055, 0.03, 16), brass, [0, 0.48, 0.195], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothCylinder(0.042, 0.042, 0.034, 16), bone(), [0, 0.48, 0.198], [Math.PI / 2, 0, 0]));
    b.add(part(new BevelBox(0.007, 0.036, 0.006), iron, [0.008, 0.488, 0.217], [0, 0, -0.6]));
    // head: a turret with one big lens under a brow plate, and an aerial
    b.add(part(new SmoothCylinder(0.05, 0.06, 0.06, 14), iron, [0, 0.69, 0]));
    b.add(part(new SmoothSphere(0.115, 18, 14), main, [0, 0.79, 0], undefined, [1.05, 0.88, 1]));
    b.add(part(new SmoothCylinder(0.068, 0.076, 0.07, 18), brass, [0, 0.79, 0.1], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothSphere(0.052, 14, 10), core, [0, 0.79, 0.132], undefined, [1, 1, 0.5]));
    b.add(part(new BevelBox(0.13, 0.018, 0.08), iron, [0, 0.862, 0.105], [0.35, 0, 0]));
    b.add(limb(iron, [0.07, 0.87, -0.03], [0.1, 1.0, -0.06], 0.007), part(new SmoothSphere(0.016, 8, 6), core, [0.1, 1.01, -0.06]));
    // right: torch arm with a hose from the tank on its back
    b.add(part(new SmoothSphere(0.055, 14, 10), brass, [0.21, 0.58, 0]));
    b.add(...capsuleLimb(iron, [0.23, 0.57, 0.01], [0.31, 0.45, 0.08], 0.032, 0.03));
    b.add(limb(brass, [0.31, 0.45, 0.08], [0.29, 0.45, 0.26], 0.03, 0.022));
    b.add(limb(iron, [0.29, 0.45, 0.25], [0.28, 0.45, 0.33], 0.018, 0.011));
    b.add(part(new SmoothCone(0.024, 0.09, 10), core, [0.277, 0.45, 0.375], [Math.PI / 2, 0, 0]));
    b.add(part(new SmoothCylinder(0.06, 0.06, 0.24, 16), brass, [0.02, 0.56, -0.2], [0, 0, 0.15]));
    b.add(limb(leather(), [0.06, 0.66, -0.19], [0.25, 0.64, -0.08], 0.012), limb(leather(), [0.25, 0.64, -0.08], [0.31, 0.47, 0.07], 0.012));
    // left: an open wrench
    b.add(part(new SmoothSphere(0.055, 14, 10), brass, [-0.21, 0.58, 0]));
    b.add(...capsuleLimb(iron, [-0.23, 0.57, 0.01], [-0.31, 0.44, 0.07], 0.032, 0.03));
    b.add(limb(brass, [-0.31, 0.44, 0.07], [-0.3, 0.42, 0.21], 0.028, 0.022));
    b.add(part(new BevelBox(0.03, 0.2, 0.022), steel(), [-0.3, 0.46, 0.25], [0.35, 0, 0]));
    mirror((s) => b.add(part(new BevelBox(0.024, 0.075, 0.024), steel(), [-0.3 + s * 0.03, 0.585, 0.295], [0.35, 0, -s * 0.25])));
  },

  scavenger({ body: b, main, accent }) {
    // Loot Gremlin: a scrawny goblin, mostly ears, nose and grin, bent double under a sack that is spilling gold
    const sack = std('gremlin_sack', 0x8a6239, 0.95);
    const claw = std('gremlin_claw', 0x2a2620, 0.6);
    const pink = std('gremlin_ear', 0xc9705a, 0.8);
    // bandy legs, long bare feet
    mirror((s) => {
      b.add(...capsuleLimb(main, [s * 0.05, 0.27, -0.03], [s * 0.15, 0.18, 0.05], 0.038, 0.034));
      b.add(limb(main, [s * 0.15, 0.18, 0.05], [s * 0.11, 0.045, -0.01], 0.031, 0.021));
      b.add(part(new SmoothSphere(0.042, 9, 6), main, [s * 0.125, 0.026, 0.045], [0, s * 0.3, 0], [0.9, 0.55, 2.1]));
      for (let i = -1; i < 2; i++) b.add(part(new SmoothCone(0.011, 0.04, 5), claw, [s * 0.15 + i * 0.024, 0.018, 0.128], [Math.PI / 2, 0, 0]));
    });
    // skin and bone, bent forward; a rag at the waist and the sack's strap across the chest
    b.add(part(new SmoothSphere(0.09, 12, 8), main, [0, 0.31, -0.01], [0.3, 0, 0], [1, 0.95, 0.95]));
    b.add(part(new SmoothSphere(0.095, 12, 9), main, [0, 0.43, 0.05], [0.5, 0, 0], [1.1, 1.15, 0.85]));
    b.add(part(tornCloak([[0.13, 0.17], [0.115, 0.24], [0.085, 0.3]], 0.01, 0.05, 14), leather(), [0, 0, -0.01]));
    b.add(limb(leather(), [-0.09, 0.5, 0.09], [0.1, 0.35, 0.09], 0.018, 0.018, 5));
    // a wide head pushed out in front, looking up at what you have
    b.add(limb(main, [0, 0.48, 0.07], [0, 0.57, 0.15], 0.046, 0.05, 8));
    b.add(part(new SmoothSphere(0.128, 16, 12), main, [0, 0.62, 0.19], [-0.15, 0, 0], [1.18, 0.86, 0.95]));
    b.add(part(new SmoothSphere(0.09, 12, 8), main, [0, 0.555, 0.235], undefined, [1.25, 0.55, 0.9])); // chin
    mirror((s) => b.add(part(new BevelBox(0.095, 0.03, 0.05), main, [s * 0.05, 0.688, 0.272], [-0.2, 0, s * 0.35]))); // scowl
    chain(b, main, [[0, 0.63, 0.29], [0, 0.625, 0.375], [0, 0.565, 0.43]], 0.038, 0.012, 8); // hooked nose
    mirror((s) => {
      b.add(part(new SmoothSphere(0.036, 9, 7), glow(0xfacc15, 1.2), [s * 0.066, 0.648, 0.284], undefined, [1.1, 0.95, 0.6]));
      b.add(part(new SmoothSphere(0.012, 6, 5), voidMat(), [s * 0.061, 0.65, 0.309], undefined, [0.7, 1.4, 0.5]));
    });
    b.add(part(new BevelBox(0.17, 0.04, 0.03), voidMat(), [0, 0.565, 0.303], [-0.1, 0, 0])); // grin
    for (let i = 0; i < 6; i++) b.add(part(new SmoothCone(0.014, 0.036, 4), tooth(), [(i - 2.5) * 0.029, i % 2 ? 0.576 : 0.556, 0.32], [i % 2 ? Math.PI : 0, 0, 0]));
    // ears like sails, straight out; one ringed, one torn
    mirror((s) => {
      b.add(part(new SmoothCone(0.072, 0.32, 9), main, [s * 0.27, 0.66, 0.13], [-0.45, 0, -s * 1.32], [1, 1, 0.34]));
      b.add(part(new SmoothCone(0.046, 0.25, 8), pink, [s * 0.25, 0.662, 0.153], [-0.45, 0, -s * 1.32], [1, 1, 0.28]));
    });
    b.add(part(new SmoothTorus(0.028, 0.008, 5, 9), gold(), [0.33, 0.635, 0.16], [0, 0.6, 0]));
    // one long arm holds the sack's neck, the other reaches for your purse
    b.add(...capsuleLimb(main, [-0.1, 0.5, 0.05], [-0.25, 0.42, 0.04], 0.033, 0.028));
    b.add(limb(main, [-0.25, 0.42, 0.04], [-0.17, 0.57, -0.02], 0.026, 0.022), part(new SmoothSphere(0.038, 8, 6), main, [-0.16, 0.585, -0.03]));
    b.add(...capsuleLimb(main, [0.1, 0.5, 0.05], [0.27, 0.42, 0.13], 0.033, 0.028));
    b.add(limb(main, [0.27, 0.42, 0.13], [0.27, 0.38, 0.33], 0.026, 0.021), part(new SmoothSphere(0.036, 8, 6), main, [0.27, 0.38, 0.345], undefined, [1.1, 0.8, 1.1]));
    for (let i = -1; i < 2; i++) b.add(limb(main, [0.27 + i * 0.022, 0.385, 0.365], [0.27 + i * 0.044, 0.4, 0.42], 0.012, 0.009, 5), part(new SmoothCone(0.011, 0.045, 5), claw, [0.27 + i * 0.052, 0.396, 0.438], [Math.PI / 2 + 0.3, 0, -i * 0.25]));
    // the sack: high on the back, tied, patched, gold and a stolen sword coming out of it
    b.add(part(new SmoothSphere(0.17, 14, 11), sack, [0.02, 0.47, -0.2], [0, 0, 0.15], [1.1, 1.05, 0.95]));
    b.add(part(new SmoothSphere(0.11, 10, 8), sack, [0.13, 0.37, -0.2]), part(new SmoothSphere(0.1, 10, 8), sack, [-0.1, 0.37, -0.23]));
    b.add(part(new SmoothCone(0.085, 0.14, 9), sack, [-0.09, 0.64, -0.12], [Math.PI - 0.35, 0, 0.55]), part(new SmoothTorus(0.04, 0.014, 5, 9), leather(), [-0.08, 0.61, -0.13], [Math.PI / 2 - 0.35, 0.3, 0]));
    b.add(part(new BevelBox(0.11, 0.11, 0.014), accent, [0.1, 0.5, -0.358], [0.1, -0.25, 0.3]));
    b.add(limb(gold(), [0.1, 0.56, -0.2], [0.17, 0.78, -0.25], 0.013, 0.013, 6), part(new BevelBox(0.13, 0.024, 0.024), gold(), [0.142, 0.69, -0.23], [0, 0, -0.31]), part(new SmoothSphere(0.024, 8, 6), gold(), [0.173, 0.79, -0.252]));
    for (const [x, y, z, t] of [[-0.12, 0.71, -0.08, 0.4], [-0.07, 0.725, -0.12, -0.5], [-0.03, 0.655, -0.16, 1]]) b.add(part(new SmoothCylinder(0.034, 0.034, 0.012, 9), gold(), [x, y, z], [t, 0, 0.5]));
    b.add(part(new THREE.OctahedronGeometry(0.036, 0), glow(0xf43f5e, 0.7), [-0.13, 0.75, -0.13]));
  },

  necromancer(ctx) {
    // Bone Necromancer: a bare horned skull above a fan of grave-cloth and ribs, thin as a stake, soul-fire on a horned staff
    const { body: b } = ctx;
    const flame = glow(0xa855f7, 1.5);
    const cloth = std('necro_shroud', 0x3b3566, 0.85, 0, { side: THREE.DoubleSide });
    // a narrow robe, tight at the waist, torn to strips at the floor
    b.add(part(tornCloak([[0.235, 0.0], [0.16, 0.14], [0.085, 0.4], [0.13, 0.56], [0.11, 0.64], [0.045, 0.68]], 0.01, 0.12, 20), cloth));
    for (let i = 0; i < 3; i++) b.add(part(new SmoothTorus(0.118 - i * 0.012, 0.013, 5, 9, Math.PI), bone(), [0, 0.6 - i * 0.05, 0.035 - i * 0.008], [Math.PI / 2 + 0.1, 0, 0], [1.05, 1, 1]));
    b.add(part(new SmoothSphere(0.04, 7, 6), bone(), [0, 0.4, 0.085], undefined, [1, 1, 0.7]));
    // the collar: a tall torn fan behind the head
    b.add(part(tornCloak([[0.25, 0.86], [0.2, 0.75], [0.12, 0.61]], 3.0, -0.07, 12), cloth, [0, 0, -0.02]));
    // skull, sockets lit from inside, two long horns swept back
    const h: V3 = [0, 0.765, 0.06];
    b.add(part(new SmoothSphere(0.1, 12, 9), bone(), h, undefined, [0.9, 1, 1.05]));
    b.add(part(new BevelBox(0.09, 0.08, 0.07), bone(), [0, 0.68, 0.115], [0.15, 0, 0]));
    mirror((s) => {
      b.add(part(new SmoothSphere(0.034, 7, 6), voidMat(), [s * 0.041, 0.77, 0.138], undefined, [1, 1.05, 0.6]));
      b.add(part(new SmoothSphere(0.017, 6, 5), flame, [s * 0.041, 0.77, 0.157]));
      chain(b, bone(), [[s * 0.06, 0.82, 0.05], [s * 0.155, 0.865, 0.02], [s * 0.185, 0.92, -0.06], [s * 0.14, 0.97, -0.15]], 0.032, 0.006);
    });
    // one arm on the staff, one held out with a flame over the bony palm
    b.add(limb(cloth, [0.12, 0.61, 0], [0.28, 0.49, 0.1], 0.034, 0.065, 8), limb(bone(), [0.27, 0.5, 0.09], [0.36, 0.48, 0.14], 0.016, 0.016, 5), part(new SmoothSphere(0.028, 6, 5), bone(), [0.37, 0.48, 0.145]));
    b.add(limb(cloth, [-0.12, 0.61, 0], [-0.27, 0.52, 0.12], 0.034, 0.065, 8), limb(bone(), [-0.26, 0.52, 0.11], [-0.31, 0.54, 0.21], 0.016, 0.014, 5));
    for (let i = -1; i < 2; i++) b.add(limb(bone(), [-0.31, 0.54, 0.21], [-0.32 + i * 0.035, 0.59, 0.27], 0.01, 0.006, 5));
    b.add(part(new THREE.OctahedronGeometry(0.048, 0), flame, [-0.325, 0.665, 0.25], undefined, [0.8, 1.6, 0.8]));
    b.add(limb(darkIron(), [0.37, 0.02, 0.145], [0.37, 0.76, 0.145], 0.018, 0.016, 7));
    mirror((s) => chain(b, bone(), [[0.37, 0.74, 0.145], [0.37 + s * 0.09, 0.8, 0.145], [0.37 + s * 0.1, 0.9, 0.145], [0.37 + s * 0.04, 0.98, 0.145]], 0.024, 0.006));
    b.add(part(new THREE.OctahedronGeometry(0.05, 0), flame, [0.37, 0.88, 0.145], undefined, [0.85, 1.5, 0.85]));
  },

  hollow({ body: b }) {
    // The Hollow: a tall cowl with nobody in it. No legs, no face: two pale points where a face would be, arms too long,
    // and a hem that comes apart into smoke
    const cloth = std('hollow_cloth', 0x15131f, 0.96, 0, { side: THREE.DoubleSide });
    const inner = std('hollow_inner', 0x050409, 1);
    const wisp = std('hollow_wisp', 0x1b1828, 1, 0, { transparent: true, opacity: 0.6, depthWrite: false });
    const eye = glow(0xc7d2fe, 1.7);
    b.add(part(lathe([[0.2, 0.16], [0.17, 0.32], [0.14, 0.52], [0.17, 0.72], [0.12, 0.84], [0.07, 0.88]], 22), cloth));
    b.add(part(new SmoothSphere(0.13, 18, 14), cloth, [0, 0.95, -0.02], [0.2, 0, 0], [0.95, 1.2, 1]));
    b.add(part(new SmoothSphere(0.1, 16, 12), inner, [0, 0.93, 0.055], undefined, [0.85, 1.1, 0.75]));
    eyes(b, eye, 0.945, 0.128, 0.032, 0.011);
    mirror((s) => {
      b.add(limb(cloth, [s * 0.15, 0.74, 0], [s * 0.23, 0.46, 0.08], 0.05, 0.034));
      b.add(limb(cloth, [s * 0.23, 0.46, 0.08], [s * 0.2, 0.2, 0.19], 0.03, 0.014));
      for (let i = -1; i < 2; i++) b.add(limb(inner, [s * 0.2, 0.2, 0.19], [s * 0.2 + i * 0.03, 0.08, 0.23], 0.009, 0.004));
    });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      b.add(part(new SmoothCone(0.06, 0.26, 8), wisp, [Math.cos(a) * 0.15, 0.11, Math.sin(a) * 0.15], [Math.PI + Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]));
    }
  },

  arcane_ward({ body: b, main, accent }) {
    // Arcane Ward: a faceted crystal held in a tilted rune ring on a hex plinth, with three shards orbiting
    const core = glow(0xffffff, 1.0);
    b.add(part(new THREE.CylinderGeometry(0.18, 0.24, 0.12, 6), main, [0, 0.06, 0]));
    b.add(part(new SmoothTorus(0.2, 0.012, 6, 30), accent, [0, 0.125, 0], [Math.PI / 2, 0, 0]));
    b.add(part(new THREE.OctahedronGeometry(0.2, 0), accent, [0, 0.6, 0], undefined, [0.8, 1.4, 0.8]));
    b.add(part(new SmoothSphere(0.05, 10, 8), core, [0, 0.6, 0]));
    b.add(part(new SmoothTorus(0.32, 0.03, 6, 24), main, [0, 0.6, 0], [Math.PI / 2.6, 0, 0]));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.add(part(new SmoothSphere(0.014, 8, 6), accent, [Math.cos(a) * 0.32, 0.6 + Math.sin(a) * 0.32 * 0.2, Math.sin(a) * 0.32]));
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.add(part(new THREE.TetrahedronGeometry(0.06, 0), accent, [Math.cos(a) * 0.4, 0.6 + (i - 1) * 0.08, Math.sin(a) * 0.4], [0, a, 0]));
    }
  },
};
