import * as THREE from 'three';
import { BevelBox, SmoothCylinder, SmoothSphere, SmoothTorus, lathe, part, sharedMat } from './modelKit';

const SPECIAL_IDS = new Set(['artifact_chains', 'artifact_hourglass', 'artifact_chalice', 'artifact_horn', 'artifact_bell', 'artifact_lantern', 'artifact_censer', 'spirit_bow', 'holy_tome', 'cloak_of_shadows', 'lore_page', 'throwing_knife', 'fishing_spear', 'pickaxe', 'throwing_bola', 'smoke_bomb', 'caltrops', 'stone_enchantment', 'pack_strap', 'awakening_spark', 'quest_keepsake']);

/** Readable silhouettes for identified tools and artifacts which do not match their broad item category. */
export function buildSpecialItemModel(id: string, color: THREE.Material): THREE.Group | null {
  if (!SPECIAL_IDS.has(id) && !id.startsWith('seed_') && !id.startsWith('rune_')) return null;
  const g = new THREE.Group();
  g.name = `ground:${id}`;
  const iron = sharedMat('special_item_iron', () => new THREE.MeshStandardMaterial({ color: 0x444852, metalness: 0.7, roughness: 0.45 }));
  const brass = sharedMat('special_item_brass', () => new THREE.MeshStandardMaterial({ color: 0xa67831, metalness: 0.75, roughness: 0.35 }));
  const dark = sharedMat('special_item_dark', () => new THREE.MeshStandardMaterial({ color: 0x302a2c, roughness: 0.8 }));
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z = 0) => g.add(part(new BevelBox(w, h, d), m, [x, y, z]));
  const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x: number, y: number, z = 0) => g.add(part(new SmoothCylinder(rt, rb, h, 12), m, [x, y, z]));
  if (id.startsWith('seed_')) {
    g.add(part(new SmoothSphere(0.11, 10, 8), color, [0, 0.1, 0], [0, 0, 0.4], [0.7, 1.15, 0.7]));
    g.add(part(new SmoothSphere(0.045, 8, 6), dark, [0.045, 0.2, 0], [0, 0, -0.6], [0.55, 1, 0.35]));
    return g;
  }
  if (id.startsWith('rune_') || id === 'stone_enchantment') {
    g.add(part(new THREE.DodecahedronGeometry(0.13, 0), color, [0, 0.1, 0], undefined, [1, 0.65, 0.9]));
    box(0.022, 0.012, 0.12, brass, 0, 0.19);
    box(0.08, 0.012, 0.02, brass, 0, 0.19, 0.02);
    return g;
  }
  switch (id) {
    case 'pack_strap':
      g.add(part(new SmoothTorus(0.1, 0.025, 6, 16), dark, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1.3, 0.75, 1]));
      box(0.06, 0.025, 0.04, brass, 0.12, 0.07);
      break;
    case 'awakening_spark':
      g.add(part(new THREE.OctahedronGeometry(0.12, 0), color, [0, 0.16, 0], undefined, [0.7, 1.5, 0.7]));
      break;
    case 'quest_keepsake':
      cyl(0.11, 0.11, 0.045, brass, 0, 0.06);
      cyl(0.075, 0.075, 0.012, color, 0, 0.09);
      g.add(part(new SmoothTorus(0.035, 0.01, 6, 12), brass, [0, 0.075, -0.13], [Math.PI / 2, 0, 0]));
      break;
    case 'artifact_chains':
      for (let i = 0; i < 4; i++) g.add(part(new SmoothTorus(0.055, 0.012, 6, 12), color, [-0.12 + i * 0.075, 0.075, 0], [i % 2 ? Math.PI / 3 : Math.PI / 2, 0, 0]));
      break;
    case 'artifact_hourglass':
      cyl(0.105, 0.105, 0.025, brass, 0, 0.035);
      cyl(0.105, 0.105, 0.025, brass, 0, 0.29);
      g.add(part(new THREE.ConeGeometry(0.085, 0.12, 12), color, [0, 0.105, 0]));
      g.add(part(new THREE.ConeGeometry(0.085, 0.12, 12), color, [0, 0.22, 0], [Math.PI, 0, 0]));
      break;
    case 'artifact_chalice':
      cyl(0.085, 0.085, 0.025, brass, 0, 0.035);
      cyl(0.025, 0.035, 0.1, brass, 0, 0.095);
      g.add(part(lathe([[0, 0.14], [0.06, 0.14], [0.1, 0.2], [0.11, 0.27], [0.09, 0.27], [0.07, 0.2], [0, 0.18]], 16), color));
      break;
    case 'artifact_horn':
      g.add(part(new THREE.ConeGeometry(0.11, 0.28, 12, 1, true), color, [0, 0.13, 0], [0, 0, -0.8]));
      g.add(part(new SmoothTorus(0.105, 0.012, 6, 16), brass, [0.1, 0.23, 0], [0, 0, -0.8]));
      break;
    case 'artifact_bell':
      g.add(part(lathe([[0, 0.04], [0.13, 0.04], [0.1, 0.09], [0.075, 0.22], [0.035, 0.26], [0, 0.26]], 16), color));
      g.add(part(new SmoothTorus(0.035, 0.01, 6, 12), brass, [0, 0.28, 0]));
      break;
    case 'artifact_lantern':
    case 'artifact_censer':
      cyl(0.1, 0.12, 0.045, iron, 0, 0.04);
      cyl(0.09, 0.1, 0.16, color, 0, 0.14);
      cyl(0.11, 0.08, 0.045, iron, 0, 0.24);
      g.add(part(new SmoothTorus(0.075, 0.012, 6, 14, Math.PI), brass, [0, 0.265, 0]));
      for (const x of [-0.065, 0.065]) box(0.018, 0.15, 0.018, iron, x, 0.14, 0.06);
      break;
    case 'spirit_bow':
      g.add(part(new SmoothTorus(0.16, 0.015, 6, 20, Math.PI), color, [0, 0.1, 0], [Math.PI / 2, 0, 0]));
      box(0.018, 0.018, 0.31, brass, -0.002, 0.1);
      break;
    case 'holy_tome':
      box(0.23, 0.07, 0.29, color, 0, 0.065);
      box(0.025, 0.015, 0.25, brass, -0.08, 0.11);
      box(0.025, 0.015, 0.14, brass, 0.03, 0.11);
      box(0.1, 0.015, 0.025, brass, 0.03, 0.11);
      break;
    case 'cloak_of_shadows':
      box(0.27, 0.05, 0.3, color, 0, 0.055);
      g.add(part(new SmoothSphere(0.09, 10, 8), color, [0, 0.1, -0.09], undefined, [1, 0.5, 0.8]));
      break;
    case 'lore_page':
      box(0.22, 0.015, 0.29, color, 0, 0.03);
      for (let i = 0; i < 3; i++) box(0.13 - i * 0.02, 0.006, 0.01, dark, 0, 0.041, -0.07 + i * 0.06);
      break;
    case 'throwing_knife':
    case 'fishing_spear': {
      const spear = id === 'fishing_spear';
      g.add(part(new SmoothCylinder(0.012, 0.015, spear ? 0.4 : 0.13, 8), dark, [0, 0.07, 0], [Math.PI / 2, 0, 0]));
      g.add(part(new THREE.ConeGeometry(spear ? 0.035 : 0.05, spear ? 0.12 : 0.2, 4), color, [0, 0.07, spear ? -0.24 : -0.13], [-Math.PI / 2, 0, 0]));
      break;
    }
    case 'pickaxe':
      g.add(part(new SmoothCylinder(0.018, 0.022, 0.42, 8), dark, [0, 0.06, 0], [Math.PI / 2, 0, 0]));
      for (const side of [-1, 1]) g.add(part(new THREE.ConeGeometry(0.045, 0.19, 8), color, [side * 0.095, 0.07, -0.17], [0, 0, -side * Math.PI / 2]));
      break;
    case 'throwing_bola':
      for (const x of [-0.12, 0.12]) g.add(part(new SmoothSphere(0.055, 10, 8), color, [x, 0.07, 0]));
      g.add(part(new SmoothCylinder(0.009, 0.009, 0.24, 6), dark, [0, 0.07, 0], [0, 0, Math.PI / 2]));
      break;
    case 'smoke_bomb':
      g.add(part(new SmoothSphere(0.11, 12, 8), dark, [0, 0.12, 0]));
      g.add(part(new SmoothCylinder(0.012, 0.012, 0.065, 6), brass, [0, 0.24, 0], [0, 0, 0.3]));
      break;
    case 'caltrops':
      for (const x of [-0.08, 0.08]) g.add(part(new THREE.ConeGeometry(0.05, 0.15, 4), iron, [x, 0.08, 0]));
      break;
  }
  return g;
}
