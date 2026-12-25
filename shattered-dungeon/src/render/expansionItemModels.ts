/** Ground models (and so inventory pictures) for the Echoes of the Depths items whose shape is their own. */
import * as THREE from 'three';
import { BevelBox, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, lathe, part, sharedMat } from './modelKit';

type P = [number, number, number];

export function buildExpansionItemModel(id: string, color: THREE.Material): THREE.Group | null {
  const g = new THREE.Group();
  g.name = `ground:${id}`;
  const iron = sharedMat('echo_iron', () => new THREE.MeshStandardMaterial({ color: 0x50555e, metalness: 0.7, roughness: 0.45 }));
  const brass = sharedMat('echo_brass', () => new THREE.MeshStandardMaterial({ color: 0xa67831, metalness: 0.75, roughness: 0.35 }));
  const dark = sharedMat('echo_dark', () => new THREE.MeshStandardMaterial({ color: 0x35291f, roughness: 0.88 }));
  const cloth = sharedMat('echo_cloth', () => new THREE.MeshStandardMaterial({ color: 0x8a7354, roughness: 0.95 }));
  const clay = sharedMat('echo_clay', () => new THREE.MeshStandardMaterial({ color: 0x8c5a3c, roughness: 0.8 }));
  const ember = sharedMat('echo_ember', () => new THREE.MeshStandardMaterial({ color: 0xffb257, emissive: 0xe2601a, emissiveIntensity: 0.9, roughness: 0.5 }));
  const box = (w: number, h: number, d: number, m: THREE.Material, p: P, r?: P) => g.add(part(new BevelBox(w, h, d), m, p, r));
  const cyl = (rt: number, rb: number, h: number, m: THREE.Material, p: P, r?: P) => g.add(part(new SmoothCylinder(rt, rb, h, 12), m, p, r));
  const ball = (r: number, m: THREE.Material, p: P, s?: P) => g.add(part(new SmoothSphere(r, 12, 8), m, p, undefined, s));
  const ring = (R: number, t: number, m: THREE.Material, p: P, r?: P) => g.add(part(new SmoothTorus(R, t, 6, 16), m, p, r));
  /** A wand lying at a slant, tip up; what sits on the tip is the wand's own. */
  const wand = () => {
    cyl(0.018, 0.028, 0.34, dark, [0, 0.17, 0], [0, 0, 0.65]);
    ring(0.026, 0.008, brass, [-0.08, 0.24, 0], [0, 0, 0.65]);
  };
  const flat: P = [Math.PI / 2, 0, 0];
  switch (id) {
    case 'throwing_hatchet':
      cyl(0.014, 0.018, 0.27, dark, [0, 0.06, 0.02], flat);
      box(0.13, 0.03, 0.085, color, [0.045, 0.065, -0.1]);
      box(0.02, 0.034, 0.12, color, [0.112, 0.065, -0.1]);
      break;
    case 'flash_powder':
      cyl(0.065, 0.075, 0.13, cloth, [0, 0.075, 0]);
      cyl(0.04, 0.065, 0.03, dark, [0, 0.15, 0]);
      ball(0.03, color, [0, 0.185, 0]);
      break;
    case 'chain_net':
      for (let i = 0; i < 3; i++) ring(0.06 + i * 0.045, 0.011, color, [0, 0.05 + (2 - i) * 0.022, 0], flat);
      for (let i = 0; i < 4; i++) ball(0.026, iron, [Math.cos(i * 1.571) * 0.165, 0.04, Math.sin(i * 1.571) * 0.165]);
      break;
    case 'grave_salt_pouch':
      ball(0.1, cloth, [0, 0.085, 0], [1, 0.85, 1]);
      ring(0.045, 0.012, dark, [0, 0.16, 0], flat);
      ball(0.045, color, [0, 0.17, 0], [1, 0.6, 1]);
      break;
    case 'firepot':
      ball(0.11, clay, [0, 0.1, 0], [1, 0.9, 1]);
      cyl(0.05, 0.06, 0.04, color, [0, 0.2, 0]);
      g.add(part(new SmoothCone(0.028, 0.09, 8), ember, [0, 0.265, 0]));
      break;
    case 'oil_gravewax':
      cyl(0.1, 0.085, 0.16, color, [0, 0.09, 0]);
      cyl(0.075, 0.08, 0.03, dark, [0, 0.185, 0]);
      ring(0.092, 0.008, brass, [0, 0.12, 0], flat);
      break;
    case 'oil_hunters':
      box(0.17, 0.11, 0.12, iron, [0, 0.065, 0]);
      box(0.175, 0.03, 0.125, color, [0, 0.13, 0]);
      cyl(0.02, 0.02, 0.05, brass, [0.05, 0.165, 0]);
      break;
    case 'oil_spitfire':
      g.add(part(lathe([[0, 0.02], [0.06, 0.02], [0.075, 0.07], [0.055, 0.16], [0.024, 0.2], [0.024, 0.25], [0, 0.25]], 14), color));
      ring(0.03, 0.009, brass, [0, 0.21, 0], flat);
      ball(0.026, ember, [0, 0.265, 0]);
      break;
    case 'artifact_tidestone':
      g.add(part(new THREE.IcosahedronGeometry(0.13, 1), color, [0, 0.12, 0], undefined, [1.15, 0.75, 0.95]));
      ring(0.15, 0.01, brass, [0, 0.09, 0], flat);
      ring(0.09, 0.008, brass, [0, 0.19, 0], flat);
      break;
    case 'artifact_dusk_mirror':
      cyl(0.13, 0.13, 0.018, color, [0, 0.19, 0], [1.25, 0, 0]);
      ring(0.135, 0.018, brass, [0, 0.19, 0], [-0.32, 0, 0]);
      cyl(0.016, 0.022, 0.13, dark, [0, 0.035, 0.035], [-0.32, 0, 0]);
      break;
    case 'artifact_votive':
      cyl(0.11, 0.07, 0.08, brass, [0, 0.05, 0]);
      cyl(0.045, 0.05, 0.13, color, [0, 0.14, 0]);
      g.add(part(new SmoothCone(0.024, 0.08, 8), ember, [0, 0.245, 0]));
      break;
    case 'wand_tides':
      wand();
      ball(0.05, color, [-0.11, 0.28, 0], [0.85, 1.25, 0.85]);
      break;
    case 'wand_briars':
      wand();
      ball(0.034, color, [-0.11, 0.27, 0]);
      for (let i = 0; i < 4; i++) g.add(part(new SmoothCone(0.014, 0.065, 6), color, [-0.11 + Math.cos(i * 1.571) * 0.045, 0.28, Math.sin(i * 1.571) * 0.045], [Math.sin(i * 1.571) * 1.3, 0, -Math.cos(i * 1.571) * 1.3]));
      break;
    case 'wand_dawn':
      wand();
      ball(0.04, ember, [-0.11, 0.275, 0]);
      ring(0.065, 0.008, color, [-0.11, 0.275, 0]);
      break;
    case 'wand_hush':
      wand();
      ring(0.045, 0.014, color, [-0.115, 0.28, 0], [0, 0.5, 0]);
      break;
    default:
      return null;
  }
  return g;
}
