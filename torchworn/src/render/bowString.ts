import * as THREE from 'three';
import { limb, part, sharedMat, SmoothCone, SmoothCylinder, type V3 } from './modelKit';
import { MOVE_TIMING } from './combatAnim';

/** How far back the string comes at full draw, in body units. */
const PULL = 0.17;

/**
 * #2713: a string that bends. Two halves run from the limb tips to the nocking point, and an arrow sits on the string
 * until it is loosed, so a shot starts at the bow.
 */
export function createBowString(top: V3, bottom: V3): THREE.Group {
  const g = new THREE.Group();
  g.name = 'bowString';
  const mat = sharedMat('hero_bowstring', () => new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5 }));
  const half = (from: V3) => {
    const pivot = new THREE.Group();
    pivot.name = 'bowStringHalf'; // named, or mergeParts bakes the two halves into one and nothing can bend
    pivot.position.set(...from);
    // one unit long, hanging down its own -y: posing it is a turn and a stretch
    pivot.add(limb(mat, [0, 0, 0], [0, -1, 0], 0.004, 0.004, 5));
    return pivot;
  };
  g.add(half(top), half(bottom));
  const arrow = new THREE.Group();
  arrow.name = 'nockedArrow';
  const wood = sharedMat('bow_arrow_shaft', () => new THREE.MeshStandardMaterial({ color: 0xb08a5b, roughness: 0.8 }));
  const head = sharedMat('bow_arrow_head', () => new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.5 }));
  arrow.add(part(new SmoothCylinder(0.007, 0.007, 0.34, 6), wood, [0, 0, 0.17], [Math.PI / 2, 0, 0]));
  arrow.add(part(new SmoothCone(0.016, 0.05, 6), head, [0, 0, 0.365], [Math.PI / 2, 0, 0]));
  g.add(arrow);
  poseBowString(g, 0);
  return g;
}

/** `draw` runs 0 (at rest) to 1 (full draw), and dips just below 0 as the loosed string overshoots. */
export function poseBowString(g: THREE.Object3D, draw: number): void {
  const [top, bottom, arrow] = g.children;
  const nockY = (top.position.y + bottom.position.y) / 2;
  const nockZ = top.position.z - PULL * draw;
  for (const p of [top, bottom]) {
    const dy = nockY - p.position.y;
    const dz = nockZ - p.position.z;
    p.scale.y = Math.hypot(dy, dz);
    // turn -y onto the line from the limb tip to the nock
    p.rotation.x = Math.atan2(-dz, -dy);
  }
  arrow.visible = draw > 0.04;
  arrow.position.set(0, nockY, nockZ);
}

/** The draw at a point in the shot's move: back through the wind-up, held, then loosed at the strike frame. */
export function bowDraw(p: number): number {
  const loose = MOVE_TIMING.draw.impactAt;
  if (p <= 0 || p >= 1) return 0;
  if (p < loose) return 1 - Math.pow(1 - Math.min(1, p / (loose * 0.72)), 3);
  const k = (p - loose) / (1 - loose);
  return -0.16 * Math.sin(k * Math.PI * 4) * Math.pow(1 - k, 2);
}
