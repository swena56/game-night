import * as THREE from 'three';
import type { GestureKind, GesturePose } from './animationCues';
import { BevelBox, SmoothCylinder, SmoothSphere, SmoothTorus, part, sharedMat } from './modelKit';

const mat = (key: string, color: number, roughness = 0.6, metalness = 0) => sharedMat(`gesture_${key}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));

/** Shared geometry, made once: a gesture prop is built and dropped many times in a run. */
const cache = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = cache.get(key);
  if (!g) {
    g = make();
    g.userData.shared = true;
    cache.set(key, g);
  }
  return g;
}

/** What the hands hold: a small stand-in for the item, tinted like the bottle or food being used. */
export function buildGestureProp(kind: GestureKind, color?: string): THREE.Object3D | null {
  const g = new THREE.Group();
  g.name = `gesture:${kind}`;
  if (kind === 'drink' || kind === 'pour') {
    const hex = new THREE.Color(color ?? '#c0563b').getHex();
    g.add(part(geo('flask', () => new SmoothSphere(0.06, 10, 8)), mat(`flask_${hex.toString(16)}`, hex, 0.25), [0, 0, 0]));
    g.add(part(geo('neck', () => new SmoothCylinder(0.018, 0.022, 0.07, 8)), mat('glass', 0xd8e4e6, 0.2), [0, 0.075, 0]));
  } else if (kind === 'eat') {
    const hex = new THREE.Color(color ?? '#b98a4a').getHex();
    g.add(part(geo('bite', () => new BevelBox(0.11, 0.05, 0.08)), mat(`food_${hex.toString(16)}`, hex, 0.9), [0, 0, 0]));
  } else if (kind === 'read') {
    const sheet = part(geo('sheet', () => new THREE.BoxGeometry(0.3, 0.2, 0.006)), mat('paper', 0xe2d5b0, 0.95), [0, 0, 0]);
    sheet.name = 'sheet';
    g.add(sheet);
    for (const side of [-1, 1]) {
      const roll = part(geo('roll', () => new SmoothCylinder(0.02, 0.02, 0.24, 8)), mat('rod', 0x6b4526, 0.7), [0, 0, 0]);
      roll.name = side < 0 ? 'rollL' : 'rollR';
      g.add(roll);
    }
  } else if (kind === 'unlock') {
    const iron = mat('key', 0x9aa0a8, 0.4, 0.7);
    g.add(part(geo('shaft', () => new SmoothCylinder(0.011, 0.011, 0.15, 8)), iron, [0, 0, 0.05], [Math.PI / 2, 0, 0]));
    g.add(part(geo('bow', () => new SmoothTorus(0.032, 0.01, 6, 12)), iron, [0, 0, -0.05]));
    g.add(part(geo('bit', () => new BevelBox(0.035, 0.012, 0.02)), iron, [0.022, 0, 0.11]));
  } else if (kind === 'give') {
    g.add(part(geo('parcel', () => new BevelBox(0.13, 0.1, 0.1)), mat('parcel', 0x8a6a43, 0.9), [0, 0, 0]));
  } else return null;
  return g;
}

export function poseGestureProp(o: THREE.Object3D, p: GesturePose): void {
  o.position.set(p.hand[0], p.hand[1], p.hand[2]);
  o.rotation.set(p.tilt, 0, p.roll);
  const sheet = o.getObjectByName('sheet');
  if (!sheet) return;
  sheet.scale.x = Math.max(0.08, p.open);
  o.getObjectByName('rollL')?.position.setX(-0.15 * p.open - 0.012);
  o.getObjectByName('rollR')?.position.setX(0.15 * p.open + 0.012);
}

/**
 * One tile's share of a stillglass ward: a standing pane on each side that faces out, so the tiles together read as one
 * fence. `edges` are the outward sides (dx, dy).
 */
export function createWardPane(turnsLeft: number, edges: readonly (readonly [number, number])[]): THREE.Object3D {
  const g = new THREE.Group();
  const glass = sharedMat(`ward_wall_${turnsLeft}`, () => new THREE.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.08 + turnsLeft * 0.022, side: THREE.DoubleSide, depthWrite: false }));
  const line = sharedMat('ward_line', () => new THREE.MeshBasicMaterial({ color: 0xd1fae5, transparent: true, opacity: 0.8 }));
  for (const [dx, dy] of edges) {
    const turn: [number, number, number] = [0, dx ? Math.PI / 2 : 0, 0];
    g.add(part(geo('wardWall', () => new THREE.PlaneGeometry(1, 0.8)), glass, [dx * 0.5, 0.4, dy * 0.5], turn));
    for (const y of [0.025, 0.8]) g.add(part(geo('wardLine', () => new THREE.BoxGeometry(1.02, 0.022, 0.022)), line, [dx * 0.5, y, dy * 0.5], turn));
  }
  return g;
}

/** The sides of a ward tile that face out: not toward another ward tile, nor toward the ground the ring encloses. */
export function wardEdges(hasWard: (x: number, y: number) => boolean, x: number, y: number): [number, number][] {
  const inside = (cx: number, cy: number) => {
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && hasWard(cx + dx, cy + dy)) n++;
    return n >= 5;
  };
  return ([[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]).filter(([dx, dy]) => !hasWard(x + dx, y + dy) && !inside(x + dx, y + dy));
}
