/**
 * What discoveries look like (core/hiddenSigns, echoes, strangeRooms, veiled). Built from the same shared shapes and
 * materials as everything else in the dungeon. Nothing here spins, bobs or carries an icon: a sign is a stain until it
 * is read, a strange room is a thing standing in the middle of a room, and a veiled thing is a paler piece of wall.
 */
import * as THREE from 'three';
import type { SeeBy } from '../core/hiddenSigns';
import type { StrangeId } from '../core/strangeRooms';
import type { VeiledKind } from '../core/veiled';
import { BevelBox, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, part, sharedMat, type V3 } from './modelKit';
import { figmentTexture, finishModel } from './models';

const std = (key: string, color: number, roughness = 0.9, metalness = 0) => sharedMat(`disc_${key}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));
const lit = (key: string, color: number, opacity = 1) =>
  sharedMat(`disc_lit_${key}`, () => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));

const M = {
  stone: () => std('stone', 0x6f675d),
  dark: () => std('dark', 0x24211f, 1),
  wood: () => std('wood', 0x5a4029, 0.86),
  iron: () => std('iron', 0x44484f, 0.5, 0.6),
  bronze: () => std('bronze', 0x8f6c36, 0.42, 0.7),
  cloth: () => std('cloth', 0x6d3b34, 0.95),
  paper: () => std('paper', 0xcdbf9d, 0.95),
  soot: () => std('soot', 0x14110f, 1),
};

/** A small steady flame: a bright core in a soft shell. */
function flame(g: THREE.Group, at: V3, s: number, core: number, shell: number): void {
  g.add(part(new SmoothSphere(0.06 * s, 10, 8), lit(`core_${core}`, core), at, undefined, [1, 1.7, 1]));
  g.add(part(new SmoothSphere(0.11 * s, 10, 8), lit(`shell_${shell}`, shell, 0.4), [at[0], at[1] + 0.02 * s, at[2]], undefined, [1, 1.75, 1]));
}

function plinth(g: THREE.Group, h: number, r = 0.26): void {
  g.add(part(new BevelBox(r * 2.4, 0.1, r * 2.4), M.stone(), [0, 0.05, 0]));
  g.add(part(new SmoothCylinder(r * 0.72, r * 0.86, h - 0.18, 10), M.stone(), [0, h / 2, 0]));
  g.add(part(new BevelBox(r * 2.1, 0.08, r * 2.1), M.stone(), [0, h - 0.05, 0]));
}

export function createStrangeFocal(id: StrangeId, done: boolean): THREE.Group {
  const g = new THREE.Group();
  switch (id) {
    case 'wick_shrine': {
      plinth(g, 0.62);
      g.add(part(new SmoothCylinder(0.3, 0.16, 0.16, 20), M.bronze(), [0, 0.7, 0]));
      g.add(part(new SmoothCylinder(0.25, 0.25, 0.02, 20), done ? lit('oil', 0xffb04a) : M.soot(), [0, 0.775, 0]));
      g.add(part(new SmoothTorus(0.16, 0.016, 8, 26), M.bronze(), [0, 0.38, 0.215]));
      if (done) flame(g, [0, 0.86, 0], 1.1, 0xfff0c2, 0xffa03c);
      break;
    }
    case 'fractured_altar': {
      // two leaning halves with a blade in the gap; they meet when it is spent
      const gap = done ? 0.005 : 0.07;
      for (const x of [-1, 1]) {
        g.add(part(new BevelBox(0.38, 0.5, 0.56), M.stone(), [x * (0.19 + gap), 0.25, 0], [0, 0, done ? 0 : x * -0.07]));
        g.add(part(new BevelBox(0.42, 0.07, 0.64), M.stone(), [x * (0.2 + gap), 0.53, 0], [0, 0, done ? 0 : x * -0.07]));
      }
      g.add(part(new BevelBox(done ? 0.012 : 0.05, 0.012, 0.6), lit('choir', 0xe0866a), [0, 0.575, 0]));
      if (!done) {
        g.add(part(new BevelBox(0.055, 0.72, 0.016), M.iron(), [0, 0.72, 0]));
        g.add(part(new BevelBox(0.24, 0.035, 0.045), M.bronze(), [0, 1.08, 0]));
        g.add(part(new SmoothCylinder(0.02, 0.02, 0.17, 8), M.wood(), [0, 1.18, 0]));
        g.add(part(new SmoothSphere(0.035, 8, 6), M.bronze(), [0, 1.28, 0]));
      }
      break;
    }
    case 'gilded_clock': {
      g.add(part(new BevelBox(0.5, 0.12, 0.36), M.iron(), [0, 0.06, 0]));
      g.add(part(new BevelBox(0.36, 0.72, 0.26), M.bronze(), [0, 0.48, 0]));
      g.add(part(new BevelBox(0.48, 0.44, 0.32), M.bronze(), [0, 1.04, 0]));
      g.add(part(new BevelBox(0.54, 0.05, 0.38), M.iron(), [0, 1.285, 0]));
      g.add(part(new SmoothCylinder(0.17, 0.17, 0.02, 24), M.paper(), [0, 1.04, 0.165], [Math.PI / 2, 0, 0]));
      g.add(part(new SmoothTorus(0.175, 0.016, 8, 26), M.iron(), [0, 1.04, 0.172]));
      // a minute to, until somebody winds it
      const hand = (len: number, turn: number) => g.add(part(new BevelBox(0.014, len, 0.008), M.soot(), [Math.sin(turn) * len / 2, 1.04 + Math.cos(turn) * len / 2, 0.18], [0, 0, -turn]));
      hand(0.13, done ? 2.1 : -0.1);
      hand(0.09, done ? 0.7 : -0.01);
      g.add(part(new BevelBox(0.18, 0.4, 0.01), M.soot(), [0, 0.48, 0.133]));
      g.add(part(new SmoothSphere(0.05, 10, 8), done ? lit('brass_hot', 0xffc766) : M.iron(), [done ? 0.05 : 0, 0.36, 0.142]));
      break;
    }
    case 'peddlers_rest': {
      // a counter with a shutter half down over it
      g.add(part(new BevelBox(0.84, 0.46, 0.4), M.wood(), [0, 0.23, 0]));
      g.add(part(new BevelBox(0.92, 0.05, 0.5), M.wood(), [0, 0.48, 0]));
      for (const x of [-0.41, 0.41]) g.add(part(new BevelBox(0.05, 0.72, 0.05), M.wood(), [x, 0.84, -0.16]));
      g.add(part(new BevelBox(0.96, 0.05, 0.5), M.cloth(), [0, 1.2, 0.02], [0.24, 0, 0]));
      g.add(part(new BevelBox(0.8, done ? 0.62 : 0.24, 0.03), M.wood(), [0, done ? 0.84 : 1.02, -0.16]));
      g.add(part(new BevelBox(0.18, 0.13, 0.14), M.iron(), [-0.27, 0.565, 0.04]));
      g.add(part(new BevelBox(0.2, 0.025, 0.16), M.paper(), [0.28, 0.515, 0.06], [0, 0.3, 0]));
      if (!done) g.add(part(new BevelBox(0.17, 0.12, 0.13), M.paper(), [0.02, 0.56, 0.02], [0, 0.2, 0]));
      break;
    }
    case 'sealed_grave': {
      g.add(part(new BevelBox(0.62, 0.34, 0.94), M.stone(), [0, 0.17, 0]));
      g.add(part(new BevelBox(0.46, 0.02, 0.78), M.soot(), [0, 0.345, 0]));
      const lid = new THREE.Group();
      lid.add(part(new BevelBox(0.68, 0.09, 1), M.stone()), part(new BevelBox(0.08, 0.03, 0.62), M.iron(), [0, 0.055, 0]), part(new BevelBox(0.34, 0.03, 0.08), M.iron(), [0, 0.055, -0.14]));
      if (done) { lid.position.set(0.44, 0.24, 0.02); lid.rotation.z = -1.1; } else lid.position.set(0, 0.4, 0);
      g.add(lid);
      break;
    }
    case 'glass_flame': {
      plinth(g, 0.5);
      if (done) {
        for (let i = 0; i < 7; i++) g.add(part(new BevelBox(0.05, 0.012, 0.09), lit('glass', 0xbfd8dc, 0.4), [Math.cos(i * 0.9) * 0.17, 0.52, Math.sin(i * 0.9) * 0.17], [0.2, i, 0.3]));
        g.add(part(new SmoothCylinder(0.2, 0.2, 0.006, 20), M.soot(), [0, 0.505, 0]));
      } else {
        flame(g, [0, 0.72, 0], 1.3, 0xffffff, 0xcfe4ff);
        g.add(part(new SmoothCylinder(0.2, 0.2, 0.34, 20, 1, true), lit('glass', 0xbfd8dc, 0.4), [0, 0.68, 0]));
        g.add(part(new SmoothSphere(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), lit('glass', 0xbfd8dc, 0.4), [0, 0.85, 0]));
        g.add(part(new SmoothSphere(0.035, 8, 6), M.bronze(), [0, 1.07, 0]));
      }
      break;
    }
    case 'unlit_library': {
      g.add(part(new BevelBox(0.1, 0.62, 0.1), M.wood(), [0, 0.31, 0]), part(new BevelBox(0.44, 0.07, 0.36), M.wood(), [0, 0.035, 0]));
      const desk = new THREE.Group();
      desk.add(part(new BevelBox(0.72, 0.05, 0.5), M.wood()));
      if (!done) for (const s of [-1, 1]) desk.add(part(new BevelBox(0.27, 0.035, 0.34), M.paper(), [s * 0.14, 0.045, 0], [0, 0, s * 0.09]));
      else desk.add(part(new BevelBox(0.3, 0.06, 0.36), M.cloth(), [0, 0.055, 0], [0, 0.15, 0]));
      desk.position.set(0, 0.68, 0);
      desk.rotation.x = 0.34;
      g.add(desk);
      break;
    }
    case 'choir_circle': {
      g.add(part(new SmoothCylinder(0.34, 0.4, 0.3, 9), M.stone(), [0, 0.15, 0]));
      const mark = done ? lit('choir', 0xe0866a) : std('chalk', 0xbdb6a6);
      g.add(part(new THREE.TorusGeometry(0.22, 0.016, 6, 30, done ? Math.PI * 2 : Math.PI * 1.7), mark, [0, 0.305, 0], [-Math.PI / 2, 0, 0.45]));
      g.add(part(new SmoothSphere(0.035, 8, 6), mark, [0, 0.31, 0]));
      break;
    }
    case 'black_hearth': {
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.add(part(new SmoothSphere(0.12, 8, 6), M.stone(), [Math.cos(a) * 0.33, 0.07, Math.sin(a) * 0.33], [0, a, 0], [1, 0.8, 1])); }
      for (let i = 0; i < 4; i++) g.add(part(new SmoothCylinder(0.04, 0.05, 0.5, 8), M.soot(), [0, 0.13, 0], [1.25, (i * Math.PI) / 4, 0]));
      if (done) for (const [x, z, s] of [[0, 0, 2], [0.11, 0.05, 1.3], [-0.1, -0.04, 1.4]] as const) flame(g, [x, 0.24 + s * 0.05, z], s, 0xfff0c2, 0xff9a3a);
      else for (const [x, z, s] of [[0, 0, 2.1], [0.11, 0.05, 1.4], [-0.1, -0.04, 1.5]] as const) g.add(part(new SmoothCone(0.1 * s, 0.32 * s, 10), lit('blackfire', 0x0b0712, 0.86), [x, 0.12 + 0.16 * s, z]), part(new SmoothCone(0.12 * s, 0.35 * s, 10), lit('blackrim', 0x5b4a8c, 0.22), [x, 0.12 + 0.17 * s, z]));
      break;
    }
    case 'eternal_flame': {
      plinth(g, 0.78, 0.22);
      g.add(part(new SmoothTorus(0.24, 0.02, 8, 30), M.bronze(), [0, 1.06, 0]));
      g.add(part(new SmoothCylinder(0.14, 0.08, 0.12, 16), M.bronze(), [0, 0.84, 0]));
      if (!done) flame(g, [0, 1.04, 0], 2, 0xffffff, 0xffc46a);
      break;
    }
    case 'singing_stone': {
      g.add(part(new BevelBox(0.5, 1.36, 0.34), M.stone(), [0, 0.68, 0], [0, 0.2, 0.03]));
      g.add(part(new BevelBox(0.38, 0.22, 0.28), M.stone(), [0.02, 1.42, 0], [0, 0.35, 0.12]));
      // the polished hollow at the height of a mouth
      g.add(part(new SmoothSphere(0.12, 14, 10), done ? lit('voice', 0xa9b8d8) : std('polished', 0x3c3a40, 0.25, 0.1), [0.035, 1.02, 0.165], [0, 0.2, 0], [1.2, 0.7, 0.3]));
      break;
    }
    case 'tenth_camp': {
      g.add(part(new BevelBox(0.8, 0.14, 0.62), M.stone(), [0, 0.07, 0], [0, 0.12, 0]));
      for (let i = 0; i < 3; i++) g.add(part(new BevelBox(0.42 - i * 0.07, 0.006, 0.022), M.dark(), [-0.05 + i * 0.02, 0.143, 0.1 + i * 0.07], [0, 0.12, 0]));
      if (!done) {
        g.add(part(new BevelBox(0.26, 0.17, 0.2), M.paper(), [0.05, 0.225, -0.12], [0, 0.4, 0]));
        g.add(part(new BevelBox(0.27, 0.175, 0.025), M.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]), part(new BevelBox(0.025, 0.175, 0.21), M.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]));
      } else g.add(part(new BevelBox(0.3, 0.012, 0.24), M.paper(), [0.05, 0.148, -0.12], [0, 0.4, 0]));
      break;
    }
  }
  return finishModel(g);
}

/** Set in a wall face. `clear`: this hero can deal with it now; otherwise only the pale outline is left. */
export function createVeiledMesh(kind: VeiledKind, used: boolean, clear: boolean, dx: number, dz: number): THREE.Group {
  const g = new THREE.Group();
  const pale = new THREE.MeshBasicMaterial({ color: 0xaeb6d6, transparent: true, opacity: used ? 0.12 : clear ? 0.55 : 0.2, depthWrite: false, fog: false });
  const frame = (w: number, h: number) => {
    g.add(part(new BevelBox(0.05, h, 0.05), pale, [-w / 2, h / 2, 0.03]), part(new BevelBox(0.05, h, 0.05), pale, [w / 2, h / 2, 0.03]), part(new BevelBox(w + 0.05, 0.05, 0.05), pale, [0, h, 0.03]));
  };
  if (kind === 'door') {
    if (!used) {
      frame(0.62, 0.98);
      if (clear) g.add(part(new BevelBox(0.54, 0.92, 0.03), M.dark(), [0, 0.47, 0.02]), part(new SmoothSphere(0.03, 8, 6), M.bronze(), [0.18, 0.46, 0.05]));
    }
  } else if (kind === 'shrine') {
    frame(0.56, 0.96);
    if (clear || used) {
      g.add(part(new SmoothSphere(0.17, 16, 12), std('faceless', 0x9a948e, 0.7), [0, 0.7, 0.05], undefined, [0.85, 1.15, 0.5]));
      for (const s of [-1, 1]) g.add(part(new SmoothSphere(0.08, 10, 8), std('faceless', 0x9a948e, 0.7), [s * 0.07, 0.33, 0.12], undefined, [1, 0.45, 0.8]));
      if (!used) g.add(part(new SmoothCone(0.07, 0.06, 10), std('dust', 0x77728c, 1), [0, 0.38, 0.13]));
    }
  } else {
    frame(0.66, 1);
    if (clear && !used) {
      g.add(part(new BevelBox(0.58, 0.96, 0.02), M.soot(), [0, 0.49, 0.015]));
      const shawl = std('shawl', 0x4c4658, 0.96);
      g.add(part(new SmoothCone(0.2, 0.62, 14), shawl, [0.04, 0.31, 0.12]), part(new SmoothSphere(0.12, 14, 10), shawl, [0.04, 0.68, 0.12]));
      g.add(part(new SmoothSphere(0.085, 12, 8), std('unface', 0xb7b0a8, 0.8), [0.04, 0.67, 0.18], undefined, [0.85, 1.05, 0.7]));
      g.add(part(new BevelBox(0.12, 0.12, 0.1), M.wood(), [-0.17, 0.06, 0.16]));
    }
  }
  g.rotation.y = Math.atan2(dx, dz);
  g.position.set(dx * 0.5, 0, dz * 0.5);
  const root = new THREE.Group();
  root.add(g);
  return finishModel(root);
}

const TRACE_HEX: Record<SeeBy, number> = { flame: 0x17120e, fire: 0x9b8f74, cold: 0x6f8a94, dark: 0x4a4440, fray: 0x6d6880 };
const READ_HEX: Record<SeeBy, number> = { flame: 0xe0a458, fire: 0xf0d9a0, cold: 0xa8dcea, dark: 0xa9a3c9, fray: 0xc4b5e8 };

/** Rows of cut marks lying on the floor: a stain at first, legible once read. Never a glow. */
export function createSignMesh(by: SeeBy, read: boolean, seed: number): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: read ? READ_HEX[by] : TRACE_HEX[by], transparent: true, opacity: read ? 0.55 : 0.34, depthWrite: false });
  let r = seed >>> 0;
  const rnd = () => ((r = Math.imul(r ^ (r >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296;
  for (let row = 0; row < 4; row++) {
    for (let x = -0.32; x < 0.3; ) {
      const w = 0.03 + rnd() * 0.08;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.018 + rnd() * 0.05), mat);
      m.rotation.set(-Math.PI / 2, 0, (rnd() - 0.5) * 0.35);
      m.position.set(x + w / 2, 0, -0.21 + row * 0.14 + (rnd() - 0.5) * 0.015);
      if (read || rnd() < 0.62) g.add(m); else m.geometry.dispose();
      x += w + 0.025 + rnd() * 0.02;
    }
  }
  g.rotation.y = (rnd() - 0.5) * 0.5;
  return g;
}

let paleTex: THREE.DataTexture | null = null;
/** The figment's own outline in pale light, thinning toward the feet: a memory, where a figment is a shadow. */
function echoTexture(): THREE.DataTexture {
  if (paleTex) return paleTex;
  const src = (figmentTexture() as THREE.DataTexture).image as { data: Uint8Array; width: number; height: number };
  const data = new Uint8Array(src.data);
  for (let j = 0; j < src.height; j++) for (let i = 0; i < src.width; i++) {
    const o = (j * src.width + i) * 4, v = j / src.height;
    data.set([214, 224, 240, Math.round(data[o + 3] * (0.15 + 0.85 * Math.min(1, v / 0.55)))], o);
  }
  paleTex = new THREE.DataTexture(data, src.width, src.height, THREE.RGBAFormat);
  paleTex.colorSpace = THREE.SRGBColorSpace;
  paleTex.magFilter = paleTex.minFilter = THREE.LinearFilter;
  paleTex.userData.shared = true;
  paleTex.needsUpdate = true;
  return paleTex;
}

export function createEchoFigure(tall: boolean): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({ map: echoTexture(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false });
  const geo = new THREE.PlaneGeometry(tall ? 0.95 : 0.78, tall ? 1.9 : 1.3);
  geo.translate(0, tall ? 0.95 : 0.65, 0); // stands on its feet, so bowing and swaying pivot there
  return new THREE.Mesh(geo, mat);
}

/** An earlier hero of the player's own (core/legacy.ts): bones laid out by nobody, a burnt-out torch, a scratched name. */
export function createRemains(seed: number): THREE.Group {
  const g = new THREE.Group();
  const bone = std('bone', 0xc9bea4, 0.82);
  const laid = new THREE.Group();
  laid.add(part(new SmoothSphere(0.1, 14, 10), bone, [0, 0.08, 0.3], [0.5, 0.3, 0], [1.05, 0.95, 1.1]));
  for (const x of [-0.036, 0.036]) laid.add(part(new SmoothSphere(0.024, 8, 6), M.soot(), [x + 0.02, 0.105, 0.39]));
  for (let i = 0; i < 4; i++) laid.add(part(new SmoothTorus(0.11 - i * 0.012, 0.014, 6, 16), bone, [0, 0.04, 0.14 - i * 0.07], [0, 0, 0], [1, 0.6, 1]));
  for (const [x, z, a, l] of [[-0.09, -0.3, 0.12, 0.34], [0.09, -0.28, -0.2, 0.32], [-0.23, 0.08, 0.7, 0.26], [0.24, 0.12, -0.9, 0.24]] as const) {
    laid.add(part(new SmoothCylinder(0.017, 0.021, l, 8), bone, [x, 0.028, z], [Math.PI / 2, 0, a]));
  }
  // a rag of the cloak under them, and the torch just past the hand
  laid.add(part(new BevelBox(0.42, 0.012, 0.6), M.cloth(), [0, 0.012, 0.02], [0, 0.2, 0]));
  laid.add(part(new SmoothCylinder(0.022, 0.028, 0.36, 10), M.wood(), [0.36, 0.035, 0.2], [Math.PI / 2, 0, 0.5]));
  laid.add(part(new SmoothSphere(0.05, 10, 8), M.soot(), [0.27, 0.05, 0.36]));
  laid.rotation.y = ((seed % 628) / 100);
  g.add(laid);
  return finishModel(g);
}
