import * as THREE from 'three';
import { BevelBox, SmoothCylinder, SmoothTorus, lathe, part, sharedMat } from './modelKit';

/** Ground silhouettes match the identified artifacts' names and inventory illustrations. */
export function buildLegendaryGroundModel(id: string, color: THREE.Material): THREE.Group | null {
  if (!id.startsWith('artifact_')) return null;
  const g = new THREE.Group();
  const iron = sharedMat('legendary_iron', () => new THREE.MeshStandardMaterial({ color: 0x444852, metalness: 0.7, roughness: 0.45 }));
  const brass = sharedMat('legendary_brass', () => new THREE.MeshStandardMaterial({ color: 0xa67831, metalness: 0.75, roughness: 0.35 }));
  const dark = sharedMat('legendary_dark', () => new THREE.MeshStandardMaterial({ color: 0x302a2c, roughness: 0.8 }));
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z = 0) => g.add(part(new BevelBox(w, h, d), m, [x, y, z]));
  const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x: number, y: number, z = 0) => g.add(part(new SmoothCylinder(rt, rb, h, 12), m, [x, y, z]));
  switch (id) {
    case 'artifact_stormglass':
      g.add(part(lathe([[0, 0.025], [0.1, 0.025], [0.13, 0.09], [0.1, 0.19], [0.045, 0.26], [0.045, 0.31]], 16), color));
      cyl(0.055, 0.05, 0.035, iron, 0, 0.32);
      box(0.025, 0.13, 0.015, brass, 0, 0.14, 0.11);
      break;
    case 'artifact_gloamreaver':
      cyl(0.14, 0.14, 0.045, dark, 0, 0.055);
      g.add(part(new SmoothTorus(0.12, 0.014, 6, 20), color, [0, 0.08, 0], [Math.PI / 2, 0, 0]));
      g.add(part(new SmoothTorus(0.065, 0.025, 6, 16, Math.PI * 1.3), color, [0, 0.085, 0], [Math.PI / 2, 0, -0.4]));
      break;
    case 'artifact_governor':
      cyl(0.12, 0.12, 0.055, brass, 0, 0.07);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        g.add(part(new BevelBox(0.05, 0.055, 0.045), brass, [Math.cos(a) * 0.13, 0.07, Math.sin(a) * 0.13], [0, -a, 0]));
      }
      cyl(0.045, 0.045, 0.025, color, 0, 0.11);
      break;
    case 'artifact_prism':
      g.add(part(new THREE.ConeGeometry(0.17, 0.32, 3), color, [0, 0.18, 0], [0, Math.PI / 6, 0]));
      break;
    case 'artifact_emberbox':
      box(0.27, 0.18, 0.2, dark, 0, 0.12);
      box(0.29, 0.045, 0.22, brass, 0, 0.23);
      box(0.055, 0.065, 0.025, color, 0, 0.15, 0.11);
      break;
    case 'artifact_brinkdancer':
      box(0.3, 0.035, 0.12, color, 0, 0.055);
      g.add(part(new BevelBox(0.08, 0.035, 0.2), color, [-0.04, 0.065, 0.1], [0, -0.45, 0]));
      cyl(0.04, 0.04, 0.025, brass, 0, 0.08);
      break;
    case 'artifact_emberwake':
      cyl(0.1, 0.12, 0.05, iron, 0, 0.04);
      cyl(0.085, 0.1, 0.2, color, 0, 0.16);
      cyl(0.11, 0.085, 0.035, iron, 0, 0.275);
      g.add(part(new SmoothTorus(0.075, 0.012, 6, 14, Math.PI), brass, [0, 0.29, 0]));
      for (const x of [-0.065, 0.065]) box(0.018, 0.2, 0.018, iron, x, 0.16, 0.055);
      break;
    case 'artifact_mirrorcloth':
      box(0.25, 0.045, 0.29, color, 0, 0.06);
      box(0.025, 0.012, 0.23, brass, -0.07, 0.09);
      box(0.025, 0.012, 0.23, brass, 0.07, 0.09);
      break;
    case 'artifact_ascetic':
      g.add(part(lathe([[0, 0.025], [0.07, 0.025], [0.12, 0.06], [0.15, 0.14], [0.13, 0.14], [0.1, 0.08], [0, 0.065]], 16), color));
      break;
    default: return null;
  }
  g.name = `ground:${id}`;
  return g;
}
