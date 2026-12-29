/**
 * Helmets, gloves, boots and the newer trinkets (1.5): one set of shapes, used where they lie, in the inventory's
 * pictures and on whoever wears them.
 */
import * as THREE from 'three';
import { BevelBox, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, part, sharedMat } from './modelKit';

type P = [number, number, number];
const FLAT: P = [Math.PI / 2, 0, 0];

const iron = () => sharedMat('worn_iron', () => new THREE.MeshStandardMaterial({ color: 0x565b64, metalness: 0.7, roughness: 0.45 }));
const brass = () => sharedMat('worn_brass', () => new THREE.MeshStandardMaterial({ color: 0xb08440, metalness: 0.75, roughness: 0.35 }));
const dark = () => sharedMat('worn_dark', () => new THREE.MeshStandardMaterial({ color: 0x2f2620, roughness: 0.9 }));
const sole = () => sharedMat('worn_sole', () => new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: 0.88 }));
const bone = () => sharedMat('worn_bone', () => new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.6 }));
const glow = () => sharedMat('worn_glow', () => new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xf2952f, emissiveIntensity: 0.9, roughness: 0.4 }));
const pane = () => sharedMat('worn_pane', () => new THREE.MeshStandardMaterial({ color: 0x17323a, roughness: 0.2, metalness: 0.3 }));

function kit() {
  const g = new THREE.Group();
  return {
    g,
    box: (w: number, h: number, d: number, m: THREE.Material, p: P, r?: P) => g.add(part(new BevelBox(w, h, d), m, p, r)),
    cyl: (rt: number, rb: number, h: number, m: THREE.Material, p: P, r?: P, s?: P) => g.add(part(new SmoothCylinder(rt, rb, h, 14), m, p, r, s)),
    ball: (r: number, m: THREE.Material, p: P, s?: P) => g.add(part(new SmoothSphere(r, 14, 10), m, p, undefined, s)),
    /** The top of a sphere: `cover` 0.5 is half of it. */
    dome: (r: number, m: THREE.Material, p: P, cover = 0.5, s?: P) => g.add(part(new SmoothSphere(r, 16, 10, 0, Math.PI * 2, 0, Math.PI * cover), m, p, undefined, s)),
    ring: (R: number, t: number, m: THREE.Material, p: P, r?: P, s?: P) => g.add(part(new SmoothTorus(R, t, 8, 20), m, p, r, s)),
    cone: (r: number, h: number, m: THREE.Material, p: P, rot?: P) => g.add(part(new SmoothCone(r, h, 10), m, p, rot)),
  };
}

/** Headwear, built round the middle of a head of radius 0.15 that looks along +z. */
export function headPiece(id: string, mat: THREE.Material): THREE.Group | null {
  const k = kit();
  switch (id) {
    case 'helm_diver':
      k.dome(0.19, mat, [0, 0, 0], 0.72);
      k.ring(0.078, 0.018, brass(), [0, 0.01, 0.178]);
      k.cyl(0.074, 0.074, 0.03, pane(), [0, 0.01, 0.178], FLAT);
      k.ring(0.165, 0.022, brass(), [0, -0.115, 0], FLAT);
      k.cyl(0.02, 0.028, 0.05, brass(), [0, 0.2, 0]);
      break;
    case 'cap_lamplighter':
      k.dome(0.172, mat, [0, 0.03, 0], 0.5, [1.04, 0.8, 1.08]);
      k.cyl(0.13, 0.14, 0.016, dark(), [0, 0.04, 0.115], [0.18, 0, 0], [1, 1, 0.8]);
      k.box(0.05, 0.06, 0.04, brass(), [0, 0.105, 0.155]);
      k.ball(0.021, glow(), [0, 0.105, 0.18]);
      break;
    case 'hat_watchman':
      k.dome(0.172, mat, [0, 0.03, 0], 0.5, [1, 0.95, 1]);
      k.cyl(0.19, 0.285, 0.045, mat, [0, 0.035, 0]);
      k.ring(0.178, 0.011, brass(), [0, 0.066, 0], FLAT);
      break;
    case 'helm_pit':
      k.dome(0.176, mat, [0, 0.015, 0], 0.52);
      k.box(0.034, 0.03, 0.3, dark(), [0, 0.18, 0]);
      k.ring(0.175, 0.014, dark(), [0, 0.015, 0], FLAT);
      k.cyl(0.042, 0.036, 0.04, iron(), [0, 0.085, 0.175], FLAT);
      k.ball(0.03, glow(), [0, 0.085, 0.19], [1, 1, 0.5]);
      break;
    case 'circlet_rodwright':
      k.ring(0.158, 0.013, mat, [0, 0.055, 0], FLAT);
      k.g.add(part(new THREE.OctahedronGeometry(0.036), mat, [0, 0.085, 0.158]));
      for (const x of [-0.08, 0.08]) k.cone(0.012, 0.055, mat, [x, 0.09, 0.135]);
      break;
    case 'mask_court':
      k.g.add(part(new SmoothSphere(0.163, 18, 12, Math.PI * 0.14, Math.PI * 0.72, Math.PI * 0.3, Math.PI * 0.4), bone(), [0, 0, 0.006]));
      for (const x of [-0.055, 0.055]) k.ball(0.024, pane(), [x, 0.015, 0.152], [1.25, 0.6, 0.5]);
      k.cone(0.02, 0.05, bone(), [0, -0.02, 0.17], [1.3, 0, 0]);
      k.ring(0.158, 0.008, mat, [0, 0.03, 0], FLAT);
      break;
    case 'veil_ash':
      k.dome(0.176, mat, [0, 0.01, -0.005], 0.5);
      // it hangs to the shoulders behind and at the sides; the face stays bare
      k.g.add(part(new SmoothCylinder(0.176, 0.225, 0.22, 24, 1, true, 0.75, Math.PI * 2 - 1.5), clothBoth(mat), [0, -0.09, -0.01]));
      k.ring(0.172, 0.012, dark(), [0, 0.06, 0], FLAT);
      break;
    case 'hood_gloam':
      k.g.add(part(new SmoothSphere(0.19, 20, 14, Math.PI / 2 + 0.66, Math.PI * 2 - 1.32, 0, Math.PI * 0.8), clothBoth(mat), [0, 0.015, -0.025], undefined, [1.02, 1.04, 1.12]));
      k.cone(0.09, 0.2, mat, [0, 0.13, -0.15], [-0.9, 0, 0]);
      k.ball(0.145, sharedMat('worn_shadow', () => new THREE.MeshBasicMaterial({ color: 0x07060c })), [0, 0, 0.012]);
      break;
    default:
      return null;
  }
  return k.g;
}

const both = new WeakMap<THREE.Material, THREE.Material>();
/** Thin cloth is seen from inside as well. */
function clothBoth(mat: THREE.Material): THREE.Material {
  let m = both.get(mat);
  if (!m) {
    m = mat.clone();
    m.side = THREE.DoubleSide;
    both.set(mat, m);
  }
  return m;
}

/** One glove, wrist up at the origin and fingers down, about the size of the hero's hand (radius 0.048). */
export function glovePiece(id: string, mat: THREE.Material): THREE.Group {
  const k = kit();
  const heavy = id === 'gauntlets_tanner' || id === 'mitts_furnace' || id === 'gloves_linesman';
  const r = heavy ? 0.056 : 0.05;
  k.ball(r, mat, [0, 0.004, 0], [1, 0.95, 0.85]);
  // four fingers a little curled, and a thumb
  for (let i = 0; i < 4; i++) k.ball(r * 0.36, mat, [(i - 1.5) * r * 0.52, -r * (i === 0 || i === 3 ? 0.95 : 1.1), 0.012], [0.85, 1.7, 1]);
  k.ball(r * 0.36, mat, [r * 0.95, -r * 0.25, 0.022], [0.85, 1.6, 1]);
  k.cyl(heavy ? 0.068 : 0.054, 0.048, heavy ? 0.075 : 0.05, mat, [0, 0.055, -0.012], [-0.3, 0, 0]);
  if (id === 'mitts_rimed') k.ring(0.055, 0.014, bone(), [0, 0.078, -0.02], [Math.PI / 2 - 0.3, 0, 0]);
  if (id === 'mitts_furnace') k.box(0.07, 0.05, 0.02, dark(), [0, 0.0, 0.045]);
  if (id === 'wraps_fighter') for (const y of [-0.02, 0.012, 0.045]) k.ring(0.053, 0.007, bone(), [0, y, 0], [Math.PI / 2 + 0.25, 0, 0]);
  if (id === 'gloves_linesman') k.ring(0.066, 0.009, brass(), [0, 0.085, -0.022], [Math.PI / 2 - 0.3, 0, 0]);
  if (id === 'grips_pikeman') k.box(0.085, 0.026, 0.03, iron(), [0, -0.012, 0.036]);
  if (id === 'gloves_cutpurse') for (const x of [-0.025, 0, 0.025]) k.ball(0.014, bone(), [x, -0.078, 0.014]);
  if (id === 'gloves_herbalist') for (const x of [-0.02, 0.02]) k.cone(0.014, 0.05, mat, [x, 0.1, 0.02], [0.5, 0, x * 12]);
  return k.g;
}

/** One boot, the ankle at the origin and the toe along +z: it goes over the hero's own (foot at y -0.055). */
export function bootPiece(id: string, mat: THREE.Material): THREE.Group {
  const k = kit();
  if (id === 'sandals_pilgrim') {
    k.box(0.1, 0.018, 0.17, sole(), [0, -0.082, 0.026]);
    for (const z of [0.0, 0.055]) k.ring(0.052, 0.009, mat, [0, -0.052, z], undefined, [1, 0.75, 1]);
    k.ring(0.056, 0.008, mat, [0, 0.0, 0], FLAT);
    return k.g;
  }
  const tall = id === 'waders_cistern' ? 0.15 : id === 'slippers_duelling' ? 0 : 0.085;
  k.ball(0.058, mat, [0, -0.052, 0.034], [0.98, 0.62, 1.55]);
  if (tall) k.cyl(tall > 0.1 ? 0.074 : 0.066, 0.056, tall, mat, [0, tall / 2 - 0.04, 0]);
  if (id === 'boots_hobnailed' || id === 'boots_sapper') k.box(0.108, id === 'boots_sapper' ? 0.032 : 0.02, 0.176, id === 'boots_sapper' ? mat : iron(), [0, -0.084, 0.028]);
  if (id === 'boots_hobnailed') k.ball(0.034, iron(), [0, -0.055, 0.1], [1.2, 0.8, 0.8]);
  if (id === 'boots_courier') for (const s of [-1, 1]) k.cone(0.026, 0.11, bone(), [s * 0.078, 0.03, -0.035], [-0.9, 0, s * -0.5]);
  if (id === 'boots_gravedigger') k.ring(0.066, 0.012, dark(), [0, 0.04, 0], FLAT);
  if (id === 'waders_cistern') k.ring(0.074, 0.01, dark(), [0, 0.108, 0], FLAT);
  if (id === 'soles_soft') k.ring(0.066, 0.014, mat, [0, 0.03, 0], FLAT);
  if (id === 'slippers_duelling') k.ball(0.016, brass(), [0, -0.022, 0.085]);
  return k.g;
}

/** What lies on the ground, and in the inventory's picture. */
export function buildWornItemModel(id: string, category: string, mat: THREE.Material): THREE.Group | null {
  const g = new THREE.Group();
  g.name = `ground:${id}`;
  if (category === 'head') {
    const h = headPiece(id, mat);
    if (!h) return null;
    h.position.y = id === 'helm_diver' ? 0.15 : id === 'mask_court' ? 0.13 : 0.1;
    if (id === 'mask_court') h.rotation.x = -0.35;
    h.scale.setScalar(0.92);
    g.add(h);
    return g;
  }
  if (category === 'hands' || category === 'feet') {
    for (const s of [-1, 1]) {
      const p = category === 'hands' ? glovePiece(id, mat) : bootPiece(id, mat);
      if (category === 'hands') {
        p.position.set(s * 0.085, 0.075, s * 0.02);
        p.rotation.set(-1.15, s * 0.25, 0);
      } else {
        p.position.set(s * 0.085, 0.13, s * 0.02 - 0.03);
        p.rotation.y = s * 0.16;
      }
      p.scale.setScalar(1.35);
      g.add(p);
    }
    return g;
  }
  const k = kit();
  switch (id) {
    case 'artifact_rimeheart':
      k.g.add(part(new THREE.IcosahedronGeometry(0.105, 0), mat, [-0.035, 0.19, 0], [0.3, 0.2, 0]));
      k.g.add(part(new THREE.IcosahedronGeometry(0.085, 0), mat, [0.06, 0.175, 0.01], [0.6, 0.9, 0]));
      k.cone(0.085, 0.16, mat, [0.005, 0.085, 0], [Math.PI, 0, 0]);
      break;
    case 'artifact_coilspring':
      for (let i = 0; i < 5; i++) k.ring(0.085 - i * 0.008, 0.013, mat, [0, 0.05 + i * 0.045, 0], [Math.PI / 2 + 0.14, 0, 0]);
      k.cyl(0.016, 0.016, 0.28, iron(), [0, 0.15, 0]);
      k.ball(0.03, brass(), [0, 0.3, 0]);
      break;
    case 'artifact_adderstone':
      k.ring(0.085, 0.052, sharedMat('worn_pebble', () => new THREE.MeshStandardMaterial({ color: 0x5f6b52, roughness: 0.75 })), [0, 0.13, 0], [0.25, 0, 0], [1.1, 0.95, 0.8]);
      k.ring(0.052, 0.01, mat, [0, 0.142, 0.03], [0.25, 0, 0]);
      k.ring(0.1, 0.007, dark(), [0, 0.225, 0]);
      break;
    case 'artifact_still_head':
      k.ball(0.1, mat, [0, 0.12, 0], [1, 0.85, 1]);
      k.cyl(0.026, 0.055, 0.1, mat, [0, 0.23, 0]);
      k.cyl(0.014, 0.024, 0.2, mat, [0.09, 0.235, 0], [0, 0, -1.95]);
      k.ring(0.098, 0.01, iron(), [0, 0.075, 0], FLAT);
      break;
    case 'artifact_gallows_token':
      k.cyl(0.115, 0.115, 0.024, sharedMat('worn_lead', () => new THREE.MeshStandardMaterial({ color: 0x7f858f, metalness: 0.4, roughness: 0.6 })), [0, 0.14, 0], [1.2, 0, 0]);
      k.ring(0.115, 0.013, mat, [0, 0.14, 0], [-0.37, 0, 0]);
      k.box(0.016, 0.12, 0.012, mat, [-0.03, 0.142, 0.018], [-0.37, 0, 0]);
      k.box(0.075, 0.016, 0.012, mat, [0.0, 0.195, -0.002], [-0.37, 0, 0]);
      break;
    case 'artifact_plumb_bob':
      k.cone(0.062, 0.17, mat, [0, 0.12, 0], [Math.PI, 0, 0]);
      k.cyl(0.03, 0.062, 0.035, brass(), [0, 0.222, 0]);
      k.ring(0.022, 0.007, iron(), [0, 0.258, 0]);
      k.cyl(0.004, 0.004, 0.1, dark(), [0, 0.32, 0]);
      break;
    default:
      return null;
  }
  g.add(k.g);
  return g;
}
