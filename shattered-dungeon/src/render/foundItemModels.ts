import * as THREE from 'three';
import { BevelBox, SmoothCylinder, SmoothSphere, SmoothTorus, part, sharedMat } from './modelKit';

/** Ground and inventory models for the objects and food of the regional rooms (core/regionalItems.ts). */
export function buildFoundItemModel(id: string, color: THREE.Material): THREE.Group | null {
  const g = new THREE.Group();
  g.name = `ground:${id}`;
  const brass = sharedMat('found_brass', () => new THREE.MeshStandardMaterial({ color: 0xa67831, metalness: 0.75, roughness: 0.35 }));
  const iron = sharedMat('found_iron', () => new THREE.MeshStandardMaterial({ color: 0x50555e, metalness: 0.7, roughness: 0.45 }));
  const dark = sharedMat('found_dark', () => new THREE.MeshStandardMaterial({ color: 0x2a2526, roughness: 0.85 }));
  const clay = sharedMat('found_clay', () => new THREE.MeshStandardMaterial({ color: 0x8c5a3c, roughness: 0.8 }));
  const box = (w: number, h: number, d: number, m: THREE.Material, p: [number, number, number], r?: [number, number, number]) => g.add(part(new BevelBox(w, h, d), m, p, r));
  const cyl = (rt: number, rb: number, h: number, m: THREE.Material, p: [number, number, number], r?: [number, number, number]) => g.add(part(new SmoothCylinder(rt, rb, h, 14), m, p, r));
  const ring = (R: number, t: number, m: THREE.Material, p: [number, number, number], r?: [number, number, number]) => g.add(part(new SmoothTorus(R, t, 6, 18), m, p, r));
  const flat: [number, number, number] = [Math.PI / 2, 0, 0];
  const bowl = (fill: THREE.Material) => {
    cyl(0.15, 0.09, 0.1, clay, [0, 0.07, 0]);
    cyl(0.135, 0.135, 0.015, fill, [0, 0.122, 0]);
  };
  switch (id) {
    case 'artifact_drain_lantern':
      cyl(0.12, 0.12, 0.05, brass, [0, 0.04, 0]);
      cyl(0.085, 0.085, 0.17, color, [0, 0.14, 0]);
      cyl(0.05, 0.12, 0.08, brass, [0, 0.26, 0]);
      for (let i = 0; i < 4; i++) cyl(0.011, 0.011, 0.18, brass, [Math.cos(i * 1.571 + 0.78) * 0.1, 0.14, Math.sin(i * 1.571 + 0.78) * 0.1]);
      ring(0.05, 0.011, iron, [0, 0.33, 0]);
      break;
    case 'artifact_turnkey_buckler':
      box(0.3, 0.05, 0.34, iron, [0, 0.06, 0]);
      cyl(0.045, 0.045, 0.03, dark, [0, 0.095, -0.03]);
      box(0.03, 0.03, 0.09, dark, [0, 0.095, 0.05]);
      ring(0.06, 0.009, brass, [0.17, 0.08, 0.14], flat);
      for (const a of [0.3, 0.9, 1.5]) box(0.02, 0.012, 0.12, brass, [0.17 + Math.sin(a) * 0.09, 0.07, 0.14 + Math.cos(a) * 0.09], [0, a, 0]);
      break;
    case 'artifact_porcelain_insulator':
    case 'artifact_cracked_insulator':
      for (let i = 0; i < 3; i++) cyl(0.075 - i * 0.012, 0.115 - i * 0.015, 0.06, color, [0, 0.05 + i * 0.075, 0]);
      cyl(0.03, 0.03, 0.06, brass, [0, 0.27, 0]);
      if (id === 'artifact_cracked_insulator') for (let i = 0; i < 4; i++) box(0.012, 0.075, 0.02, dark, [(i % 2 ? 0.02 : -0.02), 0.05 + i * 0.05, 0.1 - i * 0.012], [0, 0, i % 2 ? 0.6 : -0.6]);
      break;
    case 'surveyors_chalk':
      cyl(0.03, 0.03, 0.24, color, [-0.04, 0.05, 0], [Math.PI / 2, 0, 0.5]);
      cyl(0.028, 0.028, 0.17, color, [0.06, 0.05, 0.03], [Math.PI / 2, 0, -0.4]);
      g.add(part(new THREE.ConeGeometry(0.04, 0.09, 12), brass, [0.13, 0.055, -0.09], [Math.PI, 0, 0]));
      break;
    case 'artifact_petition_seal':
      cyl(0.085, 0.1, 0.04, color, [0, 0.03, 0]);
      cyl(0.075, 0.075, 0.03, brass, [0, 0.065, 0]);
      cyl(0.022, 0.035, 0.13, brass, [0, 0.14, 0]);
      g.add(part(new SmoothSphere(0.045, 12, 8), brass, [0, 0.23, 0]));
      break;
    case 'coin_misstrike':
      cyl(0.13, 0.13, 0.025, color, [0, 0.13, 0], [1.2, 0, 0]);
      ring(0.115, 0.01, brass, [0, 0.135, 0.012], [1.2 - Math.PI / 2, 0, 0]);
      for (const x of [-0.035, 0.03]) for (let i = -1; i < 2; i++) box(0.018, 0.04, 0.012, brass, [x + i * 0.022, 0.145 + x, 0.03]);
      break;
    case 'glassroot_shard':
      for (const [x, h, t] of [[0, 0.32, 0.1], [-0.07, 0.21, 0.5], [0.075, 0.18, -0.55]] as const) g.add(part(new THREE.ConeGeometry(0.045, h, 6), color, [x, h / 2 + 0.01, 0], [0, 0, t]));
      break;
    case 'glassroot_lamp':
      cyl(0.09, 0.11, 0.05, brass, [0, 0.03, 0]);
      for (const [x, h, t] of [[0, 0.27, 0], [-0.045, 0.18, 0.35], [0.045, 0.18, -0.35]] as const) g.add(part(new THREE.ConeGeometry(0.04, h, 6), color, [x, 0.05 + h / 2, 0], [0, 0, t]));
      ring(0.1, 0.01, brass, [0, 0.13, 0], flat);
      break;
    case 'vigil_candle':
      cyl(0.12, 0.09, 0.03, brass, [0, 0.03, 0]);
      cyl(0.05, 0.062, 0.2, color, [0, 0.14, 0]);
      cyl(0.006, 0.006, 0.04, dark, [0, 0.26, 0]);
      break;
    case 'wick_cordial':
      cyl(0.07, 0.085, 0.16, color, [0, 0.09, 0]);
      cyl(0.028, 0.05, 0.07, color, [0, 0.2, 0]);
      cyl(0.03, 0.03, 0.03, dark, [0, 0.25, 0]);
      ring(0.082, 0.009, brass, [0, 0.1, 0], flat);
      break;
    case 'keepers_charm':
      // a knot of wick round a stub of candle, on a brass ring
      ring(0.12, 0.012, brass, [0, 0.13, 0], [Math.PI / 2 - 0.5, 0, 0]);
      cyl(0.04, 0.045, 0.12, color, [0, 0.08, 0]);
      for (const y of [0.05, 0.09]) ring(0.046, 0.009, dark, [0, y, 0], flat);
      cyl(0.005, 0.005, 0.035, dark, [0, 0.155, 0]);
      break;
    case 'stillglass_ward':
      ring(0.13, 0.016, brass, [0, 0.05, 0], flat);
      g.add(part(new SmoothSphere(0.1, 16, 10), color, [0, 0.12, 0]));
      for (let i = 0; i < 3; i++) box(0.02, 0.1, 0.02, brass, [Math.cos(i * 2.094) * 0.12, 0.08, Math.sin(i * 2.094) * 0.12]);
      break;
    case 'lampblack_salt':
      bowl(dark);
      for (const [x, y, z, r] of [[0, 0.13, 0, 0.055], [-0.05, 0.11, 0.03, 0.035], [0.05, 0.11, -0.03, 0.04]] as const) box(r, r, r, color, [x, y, z], [0.5, x * 20, 0.4]);
      break;
    case 'artifact_ferrymans_tally':
      box(0.17, 0.035, 0.3, color, [0, 0.045, 0], [0, 0.35, 0]);
      for (let i = 0; i < 5; i++) box(0.045, 0.012, 0.012, brass, [-0.03 + i * 0.012, 0.067, -0.09 + i * 0.04], [0, 0.35, 0]);
      break;
    case 'food_cistern_broth':
    case 'food_miners_stew':
      bowl(color);
      for (const [x, z] of [[-0.05, 0.03], [0.05, -0.02], [0.01, 0.07]]) g.add(part(new SmoothSphere(0.025, 8, 6), id === 'food_miners_stew' ? clay : dark, [x, 0.13, z]));
      break;
    case 'food_conservatory_tea':
      cyl(0.09, 0.065, 0.12, clay, [0, 0.08, 0]);
      cyl(0.078, 0.078, 0.01, color, [0, 0.142, 0]);
      ring(0.04, 0.012, clay, [0.105, 0.085, 0]);
      break;
    case 'food_hearth_hardtack':
      for (let i = 0; i < 3; i++) box(0.22, 0.045, 0.22, color, [i * 0.012, 0.035 + i * 0.05, 0], [0, i * 0.35, 0]);
      for (const x of [-0.05, 0.05]) for (const z of [-0.05, 0.05]) cyl(0.01, 0.01, 0.008, dark, [x, 0.16, z]);
      break;
    case 'food_ash_flatbread':
      cyl(0.16, 0.16, 0.03, color, [0, 0.03, 0]);
      cyl(0.145, 0.15, 0.03, color, [0.02, 0.065, 0.01]);
      for (let i = 0; i < 5; i++) cyl(0.018, 0.018, 0.006, dark, [Math.cos(i * 1.3) * 0.08, 0.083, Math.sin(i * 1.3) * 0.08]);
      break;
    default:
      return null;
  }
  return g;
}
