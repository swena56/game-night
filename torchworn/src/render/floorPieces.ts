import * as THREE from 'three';
import type { TrapKind } from '../core/types';
import { sharedPbrMat } from './assetPipeline';
import { Bake, cutBox, noise } from './bakedParts';
import { sharedMat, type V3 } from './modelKit';

/**
 * Small things on, in and under the floor: drains, pipes, moss, mushrooms, bones, chasm edges, cracks and traps.
 * Each is baked once into one shared geometry with its colours in the vertices, so a piece costs one draw call (a trap
 * two: the body and whatever glows) and a batch of them still costs one.
 */

const BAKED = new Map<string, THREE.BufferGeometry>();
function baked(key: string, build: (b: Bake) => void): THREE.BufferGeometry {
  let g = BAKED.get(key);
  if (!g) {
    const b = new Bake();
    build(b);
    BAKED.set(key, (g = b.done()));
  }
  return g;
}

const painted = (key: string, surface: 'stone' | 'metal', roughness: number, metalness: number): THREE.MeshStandardMaterial => {
  const m = sharedPbrMat(key, surface, 0xffffff, { roughness, metalness });
  m.vertexColors = true;
  return m;
};
export const paintedIron = (): THREE.Material => painted('floor_iron', 'metal', 0.72, 0.4);
export const paintedStone = (): THREE.Material => painted('floor_stone', 'stone', 0.94, 0.02);
// Baked floor pieces use non-indexed faceted geometry; omitting flatShading lets floor_plain share
// the vertex-colored MeshStandardMaterial program with floor_fungus and wall niches.
const plain = (): THREE.Material => sharedMat('floor_plain', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
export const paintedPlain = plain;
export const fungusGlow = (): THREE.Material =>
  sharedMat('floor_fungus', () => new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x1a8f80, emissiveIntensity: 0.4, roughness: 0.65 }));

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/** A rusted drain set in the floor: a worn frame, a dark shaft, bars (one bent) and a bolt at each corner. */
export const grateGeometry = (): THREE.BufferGeometry =>
  baked('grate', (b) => {
    b.paint(0x07080a, (p) => p.add(box(0.46, 0.012, 0.46), [0, 0.001, 0]));
    b.paint(0x5a4030, (p) => {
      for (const s of [-1, 1]) {
        p.add(cutBox(0.56, 0.034, 0.066, 0.008), [0, 0.01, s * 0.247]);
        p.add(cutBox(0.066, 0.034, 0.43, 0.008), [s * 0.247, 0.01, 0]);
      }
    });
    b.paint(0x4b3a30, (p) => {
      for (let i = -2; i <= 2; i++) p.add(box(0.03, 0.02, 0.45), [i * 0.083, 0.011, 0], [0, i === 1 ? 0.13 : 0, 0]);
      p.add(box(0.45, 0.014, 0.03), [0, 0.014, 0.05]);
    });
    b.paint(0x7a5a42, (p) => {
      for (const x of [-1, 1]) for (const z of [-1, 1]) p.add(new THREE.CylinderGeometry(0.016, 0.02, 0.014, 6), [x * 0.247, 0.032, z * 0.247]);
    });
  });

/** The mouth of a drain pipe leaving the wall along +z: flange and bolts, lip, dark bore, a stain of rust below. */
export const pipeGeometry = (): THREE.BufferGeometry =>
  baked('pipe', (b) => {
    const lie: V3 = [Math.PI / 2, 0, 0];
    b.paint(0x6b4432, (p) => p.add(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 10, 1, true), [0, 0, 0.02], lie));
    b.paint(0x7d5540, (p) => {
      p.add(new THREE.CylinderGeometry(0.125, 0.125, 0.035, 10), [0, 0, -0.035], lie);
      p.add(new THREE.TorusGeometry(0.082, 0.017, 5, 10), [0, 0, 0.14]);
    });
    b.paint(0x4a352b, (p) => {
      for (let i = 0; i < 4; i++) p.add(box(0.026, 0.026, 0.03), [Math.cos(i * 1.571 + 0.785) * 0.104, Math.sin(i * 1.571 + 0.785) * 0.104, -0.01]);
    });
    b.paint(0x07080a, (p) => p.add(new THREE.CircleGeometry(0.078, 10), [0, 0, 0.125]));
    b.paint(0x55301f, (p) => p.add(box(0.05, 0.16, 0.012), [0.012, -0.17, -0.05]));
  });

/** A low cushion of moss: one large mound and smaller ones round it, in two greens. */
export const mossGeometry = (): THREE.BufferGeometry =>
  baked('moss', (b) => {
    const r = noise(4);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35, d = i ? 0.09 : 0;
      b.paint(i % 2 ? 0x4c7a45 : 0x3b6344, (p) => p.add(new THREE.IcosahedronGeometry(i ? 0.05 + r(i) * 0.025 : 0.1, 0).scale(1, 0.55, 1), [Math.cos(a) * d, 0, Math.sin(a) * d], [0, r(i + 7) * 3, 0]));
    }
  });

/** Three mushrooms on leaning stems. `glow` ones are the pale teal kind that light damp corners. */
export const mushroomGeometry = (glow: boolean): THREE.BufferGeometry =>
  baked(`mushroom${glow}`, (b) => {
    const at: [number, number, number][] = [[0, 0, 1], [0.085, 0.035, 0.72], [-0.05, 0.07, 0.55]];
    at.forEach(([x, z, s], i) => {
      const lean = (i - 1) * 0.14;
      b.paint(glow ? 0x9fc9bd : 0xcfc3a8, (p) => p.add(new THREE.CylinderGeometry(0.014 * s, 0.022 * s, 0.09 * s, 5), [x, 0.045 * s, z], [0, 0, lean]));
      b.paint(glow ? 0x5eead4 : 0x9a4b32, (p) => p.add(new THREE.SphereGeometry(0.062 * s, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.8, 1), [x - lean * 0.06, 0.082 * s, z], [0, i, lean]));
      b.paint(glow ? 0x2f8f84 : 0xb9a98c, (p) => p.add(new THREE.CircleGeometry(0.06 * s, 8), [x - lean * 0.06, 0.083 * s, z], [Math.PI / 2, 0, 0]));
    });
  });

/** Crossed long bones with knuckled ends, a few ribs, and a skull with dark sockets. */
export const bonesGeometry = (): THREE.BufferGeometry =>
  baked('bones', (b) => {
    b.paint(0xd9d3c4, (p) => {
      for (const [x, z, rot, y] of [[-0.08, 0.06, 0.6, 0.024], [0.09, -0.04, -0.7, 0.03], [0.03, 0.12, 1.4, 0.046]]) {
        p.add(new THREE.CylinderGeometry(0.017, 0.017, 0.27, 6), [x, y, z], [0, rot, Math.PI / 2]);
        for (const e of [-1, 1]) p.add(new THREE.IcosahedronGeometry(0.031, 0), [x + e * Math.cos(rot) * 0.14, y + 0.004, z - e * Math.sin(rot) * 0.14]);
      }
      for (let i = 0; i < 3; i++) p.add(new THREE.TorusGeometry(0.07, 0.01, 4, 6, Math.PI * 0.8), [0.15 + i * 0.045, 0.0, 0.09 - i * 0.02], [0, 1.2, 0]);
    });
    b.paint(0xe7e2d4, (p) => {
      p.add(new THREE.IcosahedronGeometry(0.082, 1).scale(0.92, 0.95, 1.1), [-0.1, 0.085, -0.1], [0, 0.5, 0]);
      p.add(cutBox(0.075, 0.05, 0.06, 0.012), [-0.068, 0.035, -0.037], [0, 0.5, 0]);
    });
    b.paint(0x1a1714, (p) => {
      for (const e of [-1, 1]) p.add(new THREE.OctahedronGeometry(0.021, 0), [-0.062 + e * 0.03, 0.09, -0.024 - e * 0.016]);
    });
  });

// ---------- storeroom goods ----------
// Vertex colours here are shares of the instance's own timber colour, so one geometry serves dark and pale wood alike.

const grey = (v: number) => new THREE.Color(v, v, v).getHex(THREE.LinearSRGBColorSpace);
/** Iron as a share of brown timber: darker, and pulled toward blue. */
const BAND = new THREE.Color(0.42, 0.55, 0.85).getHex(THREE.LinearSRGBColorSpace);

/** A coopered cask, 0.44 tall on y = 0: bulging staves in uneven tones, four hoops, a sunken head and a bung. */
export const caskGeometry = (): THREE.BufferGeometry =>
  baked('cask', (b) => {
    const r = noise(17), N = 12;
    const rings: [number, number][] = [[0.142, 0], [0.166, 0.11], [0.175, 0.22], [0.166, 0.33], [0.142, 0.44]];
    for (let i = 0; i < N; i++)
      b.paint(grey(0.74 + r(i) * 0.26), (p) => {
        p.add(new THREE.LatheGeometry(rings.map(([x, y]) => new THREE.Vector2(x, y)), 1, (i / N) * Math.PI * 2, (Math.PI * 2) / N), [0, 0, 0]);
      });
    b.paint(BAND, (p) => {
      for (const [y, a, c] of [[0.035, 0.152, 0.157], [0.125, 0.171, 0.174], [0.315, 0.174, 0.171], [0.405, 0.157, 0.152]]) p.add(new THREE.CylinderGeometry(c, a, 0.034, N, 1, true), [0, y, 0]);
    });
    b.paint(grey(0.42), (p) => p.add(new THREE.CircleGeometry(0.14, N), [0, 0.422, 0], [-Math.PI / 2, 0, 0]));
    b.paint(grey(0.85), (p) => {
      for (let i = -1; i < 2; i++) p.add(box(0.072, 0.008, i ? 0.21 : 0.265), [i * 0.077, 0.424, 0]);
      p.add(new THREE.CylinderGeometry(0.02, 0.024, 0.02, 6), [0, 0.22, 0.177], [Math.PI / 2, 0, 0]);
    });
  });

/** A nailed crate, one unit each way, standing on y = 0: gapped boards in a frame, one brace a side, iron corners. */
export const crateGeometry = (): THREE.BufferGeometry =>
  baked('storecrate', (b) => {
    const r = noise(29);
    b.paint(grey(0.14), (p) => p.add(box(0.88, 0.9, 0.88), [0, 0.48, 0]));
    for (let s = 0; s < 4; s++) {
      const a = (s * Math.PI) / 2, sin = Math.sin(a), cos = Math.cos(a);
      const side = (g: THREE.BufferGeometry, x: number, y: number, z: number, rz = 0) => {
        if (rz) g.rotateZ(rz);
        b.add(g, [cos * x + sin * z, y, -sin * x + cos * z], [0, a, 0]);
      };
      for (let i = 0; i < 4; i++) b.paint(grey(0.72 + r(s * 4 + i) * 0.28), () => side(box(0.84, 0.17, 0.05), 0, 0.2 + i * 0.2, 0.445));
      b.paint(grey(0.56), () => {
        for (const y of [0.075, 0.925]) side(box(0.84, 0.13, 0.05), 0, y, 0.468);
        side(box(0.98, 0.1, 0.035), 0, 0.5, 0.472, (s % 2 ? 1 : -1) * 0.72);
        side(box(0.13, 1, 0.13), 0.432, 0.5, 0.432);
      });
      b.paint(BAND, () => {
        for (const y of [0.09, 0.91]) side(box(0.17, 0.1, 0.17), 0.425, y, 0.425);
      });
    }
    for (let i = 0; i < 5; i++) b.paint(grey(0.74 + r(i + 40) * 0.26), (p) => p.add(box(0.178, 0.05, 0.98), [(i - 2) * 0.19, 1.0 + r(i + 50) * 0.012, 0]));
    b.paint(grey(0.56), (p) => {
      for (const z of [-0.3, 0.3]) p.add(box(0.96, 0.035, 0.11), [0, 1.035, z]);
    });
  });

// ---------- chasms ----------

/** How far down the dark lies. */
export const CHASM_DEPTH = 0.95;

/**
 * One side of a chasm tile: broken paving at the lip, then rough courses falling away into the dark. Built for the -z side
 * (the wall stands at z = -0.5 and faces +z); the scene turns it for the others.
 */
export const chasmEdgeGeometry = (variant: number): THREE.BufferGeometry =>
  baked(`chasm${variant}`, (b) => {
    const r = noise(variant * 31 + 8);
    // backing face, darkening in steps so the drop fades out rather than ending
    const rows = [0x4e4a45, 0x35322f, 0x1f1e1d, 0x0d0e10];
    const h = CHASM_DEPTH / rows.length;
    rows.forEach((c, i) => b.paint(c, (p) => p.add(box(1, h, 0.04), [0, -0.012 - h * (i + 0.5), -0.5])));
    // the lip: split paving stones, uneven and jutting
    let x = -0.5;
    for (let i = 0; i < 4; i++) {
      const w = i === 3 ? 0.5 - x : 0.2 + r(i) * 0.09;
      const out = 0.06 + r(i + 5) * 0.09;
      const t = 0.1 + r(i + 9) * 0.05;
      b.paint(i % 2 ? 0x7f7a71 : 0x6d6961, (p) => p.add(cutBox(w - 0.012, t, out + 0.04, 0.016, 1, i), [x + w / 2, -0.012 - t / 2, -0.52 + (out + 0.04) / 2], [r(i + 13) * 0.09, (r(i + 17) - 0.5) * 0.12, 0]));
      x += w;
    }
    // a few courses standing proud below it
    for (let i = 0; i < 5; i++) {
      const y = -0.24 - i * 0.12;
      b.paint(rows[Math.min(3, 1 + (i >> 1))], (p) => p.add(cutBox(0.2 + r(i + 20) * 0.16, 0.09, 0.07 + r(i + 25) * 0.05, 0.014), [(r(i + 30) - 0.5) * 0.66, y, -0.465]));
    }
  });
export const CHASM_EDGE_VARIANTS = 3;

export interface ChasmEdge { x: number; y: number; dx: number; dy: number }

/** The sides of the known chasm that meet something other than chasm. `pit(x, y)`: true chasm, false ground, null unknown. */
export function chasmEdges(tiles: readonly { x: number; y: number }[], pit: (x: number, y: number) => boolean | null): ChasmEdge[] {
  const out: ChasmEdge[] = [];
  for (const { x, y } of tiles) for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) if (pit(x + dx, y + dy) === false) out.push({ x, y, dx, dy });
  return out;
}

/** All of them, one draw per look. */
export function createChasmEdges(edges: readonly ChasmEdge[]): THREE.Group {
  const root = new THREE.Group();
  const by: ChasmEdge[][] = Array.from({ length: CHASM_EDGE_VARIANTS }, () => []);
  for (const e of edges) by[(e.x * 7 + e.y * 13 + e.dx * 3 + e.dy * 5 + 80) % CHASM_EDGE_VARIANTS].push(e);
  const m = new THREE.Matrix4();
  by.forEach((list, v) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(chasmEdgeGeometry(v), paintedStone(), list.length);
    list.forEach((e, i) => mesh.setMatrixAt(i, m.makeRotationY(Math.atan2(-e.dx, -e.dy)).setPosition(e.x, 0, e.y)));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
  });
  return root;
}

// ---------- walls and stairs ----------

/** A hairline crack climbing a wall face (in the xy plane, facing +z): the hint of a hidden door, so it stays thin. */
export const crackGeometry = (variant: number): THREE.BufferGeometry =>
  baked(`crack${variant}`, (b) => {
    const r = noise(variant * 11 + 2);
    const line = (pts: [number, number][], w0: number, w1: number) => {
      const pos: number[] = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
        const l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l;
        const wa = w0 + ((w1 - w0) * i) / (pts.length - 1), wb = w0 + ((w1 - w0) * (i + 1)) / (pts.length - 1);
        pos.push(ax - nx * wa, ay - ny * wa, 0, bx - nx * wb, by - ny * wb, 0, bx + nx * wb, by + ny * wb, 0);
        pos.push(ax - nx * wa, ay - ny * wa, 0, bx + nx * wb, by + ny * wb, 0, ax + nx * wa, ay + ny * wa, 0);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      b.add(g, [0, 0, 0]);
    };
    const main: [number, number][] = [];
    for (let i = 0; i <= 7; i++) main.push([(i % 2 ? 1 : -1) * (0.02 + r(i) * 0.045) + (i - 3.5) * 0.018, -0.38 + i * 0.108]);
    line(main, 0.017, 0.006);
    line([main[2], [main[2][0] - 0.1, main[2][1] + 0.07], [main[2][0] - 0.13, main[2][1] + 0.17]], 0.01, 0.003);
    line([main[4], [main[4][0] + 0.09, main[4][1] + 0.05], [main[4][0] + 0.15, main[4][1] + 0.03]], 0.009, 0.003);
  });

/** The ring of leaning iron spikes round perilous stairs. */
export const spikeRingGeometry = (): THREE.BufferGeometry =>
  baked('spikes', (b) => {
    const r = noise(6);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, h = 0.26 + r(k) * 0.12;
      const x = Math.cos(a) * 0.46, z = Math.sin(a) * 0.46;
      b.paint(0x4a4046, (p) => p.add(new THREE.ConeGeometry(0.036, h, 4), [x, h / 2, z], [Math.sin(a) * 0.22, a, -Math.cos(a) * 0.22]));
      b.paint(0x2e282b, (p) => p.add(cutBox(0.1, 0.05, 0.1, 0.014), [x, 0.022, z], [0, a, 0]));
    }
  });

// ---------- traps ----------

const TRAP_GLOW: Record<TrapKind, [number, number]> = {
  poison_dart: [0x86efac, 0x16a34a],
  fire: [0xf97316, 0xea580c],
  alarm: [0xf59e0b, 0xd97706],
  chilling: [0x38bdf8, 0x0284c7],
  toxic_vent: [0x4ade80, 0x16a34a],
  gripping: [0xef4444, 0xb91c1c],
};

/** A trap's glowing marks: drawn flat and wide, so the kind reads from its shape as well as its colour. */
function trapGlow(b: Bake, kind: TrapKind): void {
  const flat: V3 = [Math.PI / 2, 0, 0];
  const ring = (r: number, w: number) => b.add(new THREE.TorusGeometry(r, w, 4, 16), [0, 0.048, 0], flat);
  if (kind === 'poison_dart') {
    for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]]) b.add(new THREE.ConeGeometry(0.021, 0.06, 5), [x, 0.17, z]);
  } else if (kind === 'fire') {
    ring(0.25, 0.017);
    // three tongues of flame round the vent
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      b.add(new THREE.OctahedronGeometry(0.05, 0).scale(0.8, 0.45, 2), [Math.sin(a) * 0.13, 0.05, Math.cos(a) * 0.13], [0, a, 0]);
    }
  } else if (kind === 'chilling') {
    ring(0.25, 0.013);
    for (let i = 0; i < 3; i++) b.add(box(0.03, 0.016, 0.4), [0, 0.05, 0], [0, (i * Math.PI) / 3, 0]);
    for (let i = 0; i < 6; i++) b.add(new THREE.OctahedronGeometry(0.03, 0).scale(1, 1.9, 1), [Math.sin((i * Math.PI) / 3) * 0.19, 0.07, Math.cos((i * Math.PI) / 3) * 0.19]);
  } else if (kind === 'toxic_vent') {
    for (let i = -2; i <= 2; i++) b.add(box(0.04, 0.008, 0.36 - Math.abs(i) * 0.06), [i * 0.085, 0.04, 0]);
  } else if (kind === 'alarm') {
    ring(0.25, 0.014);
    b.add(new THREE.IcosahedronGeometry(0.036, 0), [0, 0.19, 0]);
  } else b.add(new THREE.CylinderGeometry(0.055, 0.06, 0.02, 8), [0, 0.056, 0]);
}

function trapBody(b: Bake, kind: TrapKind): void {
  // a stone frame let into the floor, round a sunken plate
  b.paint(0x4a4d52, (p) => {
    for (const s of [-1, 1]) {
      p.add(cutBox(0.68, 0.046, 0.085, 0.01), [0, 0.018, s * 0.2975]);
      p.add(cutBox(0.085, 0.046, 0.51, 0.01), [s * 0.2975, 0.018, 0]);
    }
  });
  const plate = kind === 'fire' ? 0x2a2220 : kind === 'chilling' ? 0x3b4a55 : kind === 'toxic_vent' ? 0x14201a : 0x3c4046;
  b.paint(plate, (p) => p.add(box(0.52, 0.03, 0.52), [0, 0.016, 0]));
  b.paint(0x6b7280, (p) => {
    if (kind === 'poison_dart') {
      for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]]) {
        p.add(new THREE.CylinderGeometry(0.012, 0.02, 0.12, 5), [x, 0.085, z]);
        p.add(new THREE.CylinderGeometry(0.05, 0.056, 0.016, 8), [x, 0.036, z]);
      }
    } else if (kind === 'toxic_vent') {
      for (const s of [-1, 1]) p.add(box(0.48, 0.026, 0.035), [0, 0.046, s * 0.12]);
      for (let i = -2; i <= 3; i++) p.add(cutBox(0.036, 0.034, 0.48, 0.006), [i * 0.085 - 0.0425, 0.046, 0]);
    } else if (kind === 'gripping') {
      // two toothed jaws lying open on a spring bar
      p.add(box(0.5, 0.022, 0.05), [0, 0.04, 0]);
      for (const f of [-1, 1]) {
        p.add(new THREE.TorusGeometry(0.21, 0.018, 4, 9, Math.PI), [0, 0.05, f * 0.012], [f * 1.25, 0, 0]);
        for (let i = 1; i < 7; i++) {
          const a = (i / 7) * Math.PI;
          p.add(new THREE.ConeGeometry(0.021, 0.085, 4), [Math.cos(a) * 0.205, 0.095 + Math.sin(a) * 0.065, f * Math.sin(a) * 0.2], [f * -0.35, 0, 0]);
        }
        p.add(new THREE.CylinderGeometry(0.034, 0.034, 0.05, 6), [f * 0.225, 0.05, 0]);
      }
    } else if (kind === 'fire') p.add(new THREE.CylinderGeometry(0.06, 0.085, 0.04, 8), [0, 0.045, 0]);
  });
  if (kind === 'alarm')
    b.paint(0xb47b38, (p) => {
      p.add(new THREE.CylinderGeometry(0.035, 0.06, 0.06, 10), [0, 0.14, 0]);
      p.add(new THREE.CylinderGeometry(0.06, 0.105, 0.075, 10), [0, 0.075, 0]);
      for (const s of [-1, 1]) p.add(box(0.44, 0.012, 0.022), [0, 0.038, 0], [0, s * 0.785, 0]);
    });
  b.paint(0x9a7440, (p) => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) p.add(cutBox(0.05, 0.03, 0.05, 0.01), [x * 0.2975, 0.045, z * 0.2975]);
  });
}

/** A discovered trap. `kind` picks the works and the colour; anything unknown reads as a dart trap. */
export function createTrapMesh(kind?: string): THREE.Group {
  const k: TrapKind = kind && kind in TRAP_GLOW ? (kind as TrapKind) : 'poison_dart';
  const [color, emissive] = TRAP_GLOW[k];
  const g = new THREE.Group();
  g.add(
    new THREE.Mesh(baked(`trap_${k}`, (b) => trapBody(b, k)), paintedIron()),
    new THREE.Mesh(baked(`trapglow_${k}`, (b) => trapGlow(b, k)), sharedMat(`trap_glow_${k}`, () => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.72, roughness: 0.35 })))
  );
  return g;
}
