/**
 * Sealed ways and meetings (core/sealedWays, core/meetings). A seal is a small wrongness in a wall, drawn only once a
 * hero has noticed it, and never lit. A meeting is one figure or object in the middle of a room.
 */
import * as THREE from 'three';
import type { MeetingId } from '../core/meetings';
import type { SealId } from '../core/wayAnswers';
import { BevelBox, part, sharedMat, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus } from './modelKit';
import { finishModel } from './models';
import { createCamperFigure } from './npcModels';

const std = (key: string, color: number, roughness = 0.9, metalness = 0) => sharedMat(`secret_${key}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));
const M = {
  stone: () => std('stone', 0x6f675d), dark: () => std('dark', 0x1d1a19, 1), wood: () => std('wood', 0x5a4029, 0.86), iron: () => std('iron', 0x44484f, 0.5, 0.6),
  brass: () => std('brass', 0x9a7838, 0.4, 0.7), wax: () => std('wax', 0xc2a566, 0.55), copper: () => std('copper', 0x5f8472, 0.6, 0.45),
  glass: () => std('glass', 0x10141a, 0.08, 0.3), paper: () => std('paper', 0xcdbf9d, 0.95), cloth: () => std('cloth', 0x4c4658, 0.96), pale: () => std('pale', 0xb9b0a4, 0.7), gold: () => std('gold', 0xd0a548, 0.35, 0.8),
};

export function createSealMesh(id: SealId, worked: boolean, dx: number, dz: number): THREE.Group {
  const g = new THREE.Group();
  switch (id) {
    case 'wax_seam':
      g.add(part(new BevelBox(0.05, 1, 0.03), M.wax(), [-0.26, 0.5, 0.02]), part(new BevelBox(0.05, 1, 0.03), M.wax(), [0.26, 0.5, 0.02]), part(new BevelBox(0.56, 0.05, 0.03), M.wax(), [0, 1, 0.02]));
      for (const [x, y, s] of [[-0.26, 0.3, 1], [0.27, 0.62, 0.8], [0.25, 0.14, 1.2]]) g.add(part(new SmoothSphere(0.045 * s, 10, 8), M.wax(), [x, y, 0.035], undefined, [0.8, worked ? 2.2 : 1.4, 0.6]));
      break;
    case 'fevered_door':
      g.add(part(new BevelBox(0.62, 1.02, 0.05), std('hot_iron', worked ? 0x4a3a36 : 0x5e2f22, 0.6, 0.5), [0, 0.51, 0.02]));
      for (const y of [0.2, 0.52, 0.84]) g.add(part(new BevelBox(0.64, 0.05, 0.03), M.iron(), [0, y, 0.055]));
      break;
    case 'dead_contact':
      for (const x of [-0.14, 0.14]) {
        g.add(part(new BevelBox(0.2, 0.42, 0.03), M.copper(), [x, 0.62, 0.02]));
        for (const y of [0.46, 0.78]) g.add(part(new SmoothSphere(0.018, 8, 6), M.brass(), [x, y, 0.045]));
      }
      break;
    case 'blind_glass':
      g.add(part(new BevelBox(0.5, 1, 0.02), M.glass(), [0, 0.52, 0.02]));
      for (const x of [-0.27, 0.27]) g.add(part(new BevelBox(0.04, 1.04, 0.05), M.stone(), [x, 0.52, 0.025]));
      break;
    case 'night_door':
      g.add(part(new BevelBox(0.6, 1, 0.012), std('unlit', 0x2c2a30, 1), [0, 0.5, 0.012]));
      break;
    case 'hollow_wall':
      for (const [x, y, r, l] of [[-0.08, 0.6, 0.5, 0.42], [0.1, 0.42, -0.7, 0.3], [0.05, 0.8, 0.2, 0.26]]) g.add(part(new BevelBox(0.018, l, 0.012), M.dark(), [x, y, 0.012], [0, 0, r]));
      g.add(part(new SmoothCone(0.13, 0.05, 10), std('dust', 0x77706a, 1), [0.04, 0.025, 0.12]));
      break;
  }
  g.rotation.y = Math.atan2(dx, dz);
  g.position.set(dx * 0.5, 0, dz * 0.5);
  const root = new THREE.Group();
  root.add(g);
  return finishModel(root);
}

/** A robed shape without a face. */
function pale(g: THREE.Group, x: number, z: number, h: number, robe: THREE.Material): void {
  g.add(part(new SmoothCone(h * 0.27, h * 0.8, 14), robe, [x, h * 0.4, z]), part(new SmoothSphere(h * 0.13, 14, 10), robe, [x, h * 0.86, z - 0.02], undefined, [1, 1.1, 1]), part(new SmoothSphere(h * 0.09, 12, 8), M.pale(), [x, h * 0.86, z + h * 0.06], undefined, [0.85, 1.1, 0.7]));
}

export function createMeetingFigure(id: MeetingId, done: boolean): THREE.Group {
  const g = new THREE.Group();
  switch (id) {
    case 'chained_man':
      g.add(createCamperFigure('Brother Corin'));
      for (let i = 0; i < 6; i++) g.add(part(new SmoothTorus(0.035, 0.01, 6, 12), M.iron(), [0.2 + i * 0.05, 0.025, 0.12 + Math.sin(i) * 0.04], [Math.PI / 2, 0, i % 2 ? 0.8 : -0.4]));
      break;
    case 'freed_man':
      g.add(createCamperFigure('Brother Corin'));
      break;
    case 'cold_camp':
      g.add(part(new SmoothCylinder(0.26, 0.3, 0.06, 14), M.stone(), [0, 0.03, 0]));
      for (let i = 0; i < 4; i++) g.add(part(new SmoothCylinder(0.03, 0.035, 0.42, 8), done ? M.dark() : M.wood(), [0, 0.12, 0], [Math.PI / 2.6, (i * Math.PI) / 2, 0]));
      break;
    case 'procession':
      for (const [x, z, h] of [[-0.24, -0.2, 0.95], [0.24, -0.16, 1], [-0.22, 0.26, 0.9]]) pale(g, x, z, h, std('shroud', 0x7f8496, 0.95));
      break;
    case 'counting_engine':
      g.add(part(new BevelBox(0.62, 0.7, 0.44), M.wood(), [0, 0.35, 0]), part(new SmoothCylinder(0.15, 0.15, 0.5, 18), M.brass(), [0, 0.8, 0.04], [0, 0, Math.PI / 2]), part(new SmoothCone(0.13, 0.16, 14), M.brass(), [-0.18, 1.02, -0.06], [Math.PI, 0, 0]));
      g.add(part(new BevelBox(0.22, 0.09, 0.02), done ? M.dark() : M.paper(), [0, 0.8, 0.19]), part(new SmoothTorus(0.1, 0.014, 8, 20), M.iron(), [0.37, 0.5, 0], [0, Math.PI / 2, 0]), part(new SmoothCylinder(0.014, 0.014, 0.12, 8), M.iron(), [0.42, 0.6, 0], [0, 0, Math.PI / 2]));
      break;
    case 'unpaid_table':
      g.add(part(new BevelBox(0.92, 0.05, 0.56), M.wood(), [0, 0.46, 0]));
      for (const x of [-0.4, 0.4]) for (const z of [-0.22, 0.22]) g.add(part(new BevelBox(0.05, 0.44, 0.05), M.wood(), [x, 0.22, z]));
      if (!done) for (let i = 0; i < 7; i++) g.add(part(new SmoothCone(0.06, 0.06, 10), M.gold(), [-0.36 + i * 0.12, 0.515, i % 2 ? 0.12 : -0.12]));
      break;
    case 'blind_whelp':
    case 'whelp_grown': {
      const s = id === 'whelp_grown' ? 1.9 : 1;
      const b = new THREE.Group();
      b.add(part(new SmoothSphere(0.16, 16, 12), M.pale(), [0, 0.16, -0.05], undefined, [0.9, 0.8, 1.35]), part(new SmoothSphere(0.095, 14, 10), M.pale(), [0, 0.2, 0.2], undefined, [0.9, 0.85, 1.2]));
      for (const x of [-0.1, 0.1]) for (const z of [-0.16, 0.1]) b.add(part(new SmoothCylinder(0.025, 0.035, 0.14, 8), M.pale(), [x, 0.07, z]), part(new SmoothCone(0.028, 0.08, 6), M.dark(), [x, 0.02, z + 0.06], [Math.PI / 2, 0, 0]));
      b.scale.setScalar(s);
      g.add(b);
      break;
    }
    case 'still_place':
      g.add(part(new SmoothCylinder(0.4, 0.46, 0.3, 18), M.stone(), [0, 0.15, 0]), part(new SmoothCylinder(0.3, 0.3, 0.02, 18), M.dark(), [0, 0.305, 0]));
      if (!done) for (let i = 0; i < 9; i++) g.add(part(new SmoothSphere(0.012, 6, 4), M.pale(), [Math.cos(i * 2.4) * 0.03 * i, 0.42 + (i % 4) * 0.1, Math.sin(i * 2.4) * 0.03 * i]));
      break;
    case 'collector':
      pale(g, 0, -0.16, 1.15, std('clerk', 0x26232b, 0.95));
      g.add(part(new BevelBox(0.5, 0.04, 0.3), M.wood(), [0, 0.42, 0.18]), part(new BevelBox(0.26, 0.03, 0.18), M.paper(), [0, 0.455, 0.18]));
      for (const x of [-0.21, 0.21]) g.add(part(new BevelBox(0.04, 0.4, 0.04), M.wood(), [x, 0.2, 0.18]));
      break;
    case 'lender':
    case 'lender_back':
      pale(g, 0, -0.26, 0.9, std('lender', 0x4a3f38, 0.95));
      g.add(part(new BevelBox(0.5, 0.04, 0.32), M.wood(), [0, 0.36, 0.08]), part(new BevelBox(0.44, 0.012, 0.28), std('cloth', 0x5a2530, 0.95), [0, 0.386, 0.08]));
      for (const x of [-0.21, 0.21]) g.add(part(new BevelBox(0.04, 0.34, 0.26), M.wood(), [x, 0.17, 0.08]));
      g.add(part(new SmoothCylinder(0.11, 0.13, 0.2, 14), M.wood(), [0, 0.1, 0.38]));
      if (id === 'lender' && !done) g.add(part(new BevelBox(0.03, 0.02, 0.18), M.iron(), [-0.14, 0.4, 0.08]), part(new SmoothCylinder(0.02, 0.025, 0.09, 8), M.pale(), [0, 0.44, 0.08]), part(new SmoothSphere(0.035, 12, 8), M.brass(), [0.14, 0.42, 0.08]));
      break;
    case 'thirsty_lamp':
      g.add(part(new SmoothCylinder(0.2, 0.26, 0.08, 16), M.iron(), [0, 0.04, 0]), part(new SmoothCylinder(0.045, 0.06, 0.55, 10), M.iron(), [0, 0.34, 0]), part(new SmoothCylinder(0.28, 0.13, 0.15, 18), M.iron(), [0, 0.68, 0]), part(new SmoothCylinder(0.24, 0.24, 0.01, 18), done ? M.gold() : M.dark(), [0, 0.752, 0]));
      if (done) g.add(part(new SmoothCone(0.05, 0.16, 10), M.gold(), [0, 0.84, 0]));
      break;
    case 'cage':
      g.add(part(new BevelBox(0.84, 0.05, 0.84), M.iron(), [0, 0.025, 0]), part(new BevelBox(0.84, 0.05, 0.84), M.iron(), [0, 1.05, 0]));
      for (let i = 0; i < 5; i++) for (const s of [-0.38, 0.38]) g.add(part(new SmoothCylinder(0.018, 0.018, 1, 8), M.iron(), [-0.38 + i * 0.19, 0.53, s]), part(new SmoothCylinder(0.018, 0.018, 1, 8), M.iron(), [s, 0.53, -0.38 + i * 0.19]));
      g.add(part(new SmoothSphere(0.24, 16, 12), M.dark(), [0, 0.32, -0.04], undefined, [1, 1.1, 0.9]), part(new BevelBox(0.09, 0.12, 0.05), M.brass(), [0, 0.55, 0.42]));
      for (const x of [-0.06, 0.06]) g.add(part(new SmoothSphere(0.02, 8, 6), M.gold(), [x, 0.44, 0.16]));
      break;
    case 'seventh_guest':
      g.add(part(new BevelBox(0.36, 0.04, 0.36), M.wood(), [0, 0.36, 0]), part(new BevelBox(0.36, 0.5, 0.04), M.wood(), [0, 0.62, -0.17]), part(new BevelBox(0.2, 0.09, 0.14), M.paper(), [0, 0.43, 0]), part(new BevelBox(0.12, 0.08, 0.01), M.paper(), [0, 0.52, 0.02], [-0.3, 0, 0]));
      for (const x of [-0.15, 0.15]) for (const z of [-0.15, 0.15]) g.add(part(new BevelBox(0.04, 0.35, 0.04), M.wood(), [x, 0.17, z]));
      break;
  }
  return finishModel(g);
}
