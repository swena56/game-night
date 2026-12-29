/** A foe on its way down: what tips, what stays on the floor, and bones that come apart. The timing is deathPose (combatAnim.ts). */
import * as THREE from 'three';
import { deathDuration, deathPose, deathStyle, deathTurn, type DeathShape, type DeathStyle } from './combatAnim';
import { goLimp, type JointName } from './foeJoints';

export interface Fallen {
  root: THREE.Group;
  body: THREE.Group;
  /** Between the two: only this tips, so the shadow under the body stays flat on the floor. */
  frame: THREE.Group;
  shadow?: THREE.Object3D;
  joints?: Partial<Record<JointName, THREE.Bone>>;
  style: DeathStyle;
  shape: DeathShape;
  baseScale: number;
  /** Seconds the whole death takes at animation speed 1. */
  duration: number;
  /** World direction of the killing blow; the way the body falls, or the length it rolls about (keel); and the way it faced. */
  blow: number;
  yaw: number;
  facing: number;
  side: number;
  from: THREE.Vector3;
}

interface Dying {
  kind: string;
  root: THREE.Group;
  body: THREE.Group;
  joints?: Partial<Record<JointName, THREE.Bone>>;
  baseScale: number;
}

/** Robes are open below, which only shows when their wearer lies with the feet toward you: the radius of a dark lining. */
const LINING: Record<string, number> = { sovereign_auric: 0.3, gilded_chaplain: 0.26, shard_caller: 0.25, dwarf_warlock: 0.24, shaman: 0.24 };
const lining = new THREE.CircleGeometry(1, 20).rotateX(Math.PI / 2);
const liningMat = new THREE.MeshBasicMaterial({ color: 0x0d0a12 });
lining.userData.shared = liningMat.userData.shared = true;

const box = new THREE.Box3();
const part = new THREE.Box3();
const corner = new THREE.Vector3();

/** The body's own box before it is scaled or turned. Its geometry is shared by its kind, so the measuring is done once. */
function measure(body: THREE.Group): THREE.Box3 {
  box.makeEmpty();
  body.updateMatrixWorld(true);
  const back = body.matrixWorld.clone().invert();
  body.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    box.union(part.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld).applyMatrix4(back));
  });
  return box.isEmpty() ? box.set(corner.set(-0.3, 0, -0.3), new THREE.Vector3(0.3, 1, 0.3)) : box;
}

/** `toward` is where the killing blow was going. Takes the body off its root, hides what floats about it, and leaves the shadow. */
export function beginDeath(vis: Dying, toward: { x: number; z: number }, boss: boolean, chance = Math.random()): Fallen {
  const { root, body, joints, baseScale, kind } = vis;
  const style = deathStyle(kind);
  const blow = Math.atan2(toward.x, toward.z);
  const facing = body.rotation.y;
  const size = measure(body);
  let shadow: THREE.Object3D | undefined;
  for (const child of root.children) {
    if (child.name === 'shadow') shadow = child;
    else if (child !== body) child.visible = false; // bars, rings and marks belong to the living
  }
  const frame = new THREE.Group();
  frame.rotation.order = 'YXZ';
  root.rotation.set(0, 0, 0);
  root.add(frame);
  frame.add(body);
  body.position.set(0, 0, 0);
  if (kind in LINING) {
    const cloth = new THREE.Mesh(lining, liningMat);
    cloth.scale.setScalar(LINING[kind]);
    cloth.position.y = 0.03;
    body.add(cloth);
  }
  // over to the side the blow pushes it, or either way when it came from straight ahead
  const across = Math.sin(blow - facing);
  const side = style === 'keel' && Math.abs(across) > 0.3 ? -Math.sign(across) : chance < 0.5 ? 1 : -1;
  const turn = deathTurn(kind, style);
  // Machines and statues go over sideways: forward would be onto whoever felled them. The rest of the upright fall away from the blow
  const yaw = style === 'keel' ? facing : style === 'crumble' ? blow + (side * Math.PI) / 2 : blow;
  // how far it reaches toward the floor once it lies: a part of that, as arms, capes and tails give way
  let under: number;
  let over: number;
  if (style === 'keel') {
    const down = (x: number, y: number) => -(side * x * Math.sin(turn) + y * Math.cos(turn));
    const ys = [size.min.x, size.max.x].flatMap((x) => [size.min.y, size.max.y].map((y) => down(x, y)));
    under = Math.max(...ys);
    over = -Math.min(...ys);
  } else {
    const rel = facing - yaw;
    const zs = [size.min.x, size.max.x].flatMap((x) => [size.min.z, size.max.z].map((z) => -x * Math.sin(rel) + z * Math.cos(rel)));
    under = Math.max(...zs);
    over = -Math.min(...zs);
  }
  const give = style === 'keel' ? 0.82 : 0.6;
  // a scorpion on its back would balance on its tail: that folds under it instead
  const rest = turn < 0.6 ? -0.22 * baseScale : Math.max(0.03, Math.min(kind === 'scorpio' ? 0.24 : 1, under * give) * baseScale);
  const thick = turn < 0.6 ? size.max.y * baseScale : rest + Math.max(0.1, over * baseScale);
  return { root, body, frame, shadow, joints, style, shape: { turn, rest, thick }, baseScale, duration: deathDuration(style, boss), blow, yaw, facing, side, from: root.position.clone() };
}

/** The body at `p` (0..1) of its death, `dt` seconds after the last picture. */
export function poseDeath(f: Fallen, p: number, dt: number): void {
  const pose = deathPose(f.style, p, f.side, f.shape);
  const loose = f.style === 'crumble' && Boolean(f.joints);
  if (f.joints && !loose) goLimp(f.joints, dt);
  f.frame.rotation.set(loose ? 0 : -pose.pitch, f.yaw, loose ? 0 : pose.roll);
  f.body.rotation.set(0, f.facing - f.yaw + (loose ? 0 : pose.spin), 0);
  const gone = Math.max(0, (p - 0.76) / 0.24);
  f.frame.position.y = loose ? -0.55 * gone ** 1.6 : pose.sink;
  f.body.scale.set(f.baseScale * pose.scaleXZ, f.baseScale * Math.max(0.02, pose.scaleY), f.baseScale * pose.scaleXZ);
  if (loose) comeApart(f, p);
  f.root.position.set(f.from.x + Math.sin(f.blow) * pose.slide, f.from.y, f.from.z + Math.cos(f.blow) * pose.slide);
  if (f.shadow) {
    const away = loose ? 0 : -pose.pitch * 0.2;
    f.shadow.position.x = Math.sin(f.yaw) * away;
    f.shadow.position.z = Math.cos(f.yaw) * away;
    f.shadow.userData.size ??= f.shadow.scale.x;
    f.shadow.scale.setScalar((f.shadow.userData.size as number) * Math.max(0.001, 1 - gone));
  }
}

/** Where each part of a skeleton ends up beside its ribs, in body space, and when it starts to fall. */
const LANDING: Partial<Record<JointName, { at: [number, number, number]; turn: [number, number, number]; start: number }>> = {
  legL: { at: [-0.12, 0.05, 0.12], turn: [-1.5, 0.5, 0], start: 0.1 },
  legR: { at: [0.16, 0.05, 0.02], turn: [-1.5, -0.7, 0], start: 0.13 },
  armL: { at: [-0.3, 0.08, 0], turn: [0, 0.6, -1.4], start: 0.2 },
  armR: { at: [0.3, 0.08, 0.06], turn: [0, -0.5, 1.45], start: 0.24 },
  head: { at: [0.06, 0.1, 0.5], turn: [0.5, 0.4, 1.3], start: 0.28 },
};
const ribs = new THREE.Matrix4();
const ribsBack = new THREE.Matrix4();
const ribsAt = new THREE.Vector3();
const ribsTurn = new THREE.Quaternion();
const place = new THREE.Matrix4();
const spot = new THREE.Vector3();
const turned = new THREE.Quaternion();
const twist = new THREE.Euler();
const ONE = new THREE.Vector3(1, 1, 1);

/**
 * Bones let go of each other: the legs first, then the ribs drop and lean over, and the skull last, with a bounce and a
 * roll. The ribs are the whole body, as parts without a joint don't follow a bone; the others are moved back out of it.
 */
function comeApart(f: Fallen, p: number): void {
  const joints = f.joints!;
  const base = (joints.head ?? joints.armL ?? joints.legL)?.parent;
  const drop = Math.min(1, Math.max(0, (p - 0.16) / 0.26)) ** 2;
  const hip = (joints.legL?.userData.rest as THREE.Vector3 | undefined)?.y ?? 0.3;
  ribsAt.set(0, -hip * 0.86 * drop, 0);
  ribsTurn.setFromEuler(twist.set(-0.5 * drop, 0, 0.75 * drop * f.side));
  ribsBack.copy(ribs.compose(ribsAt, ribsTurn, ONE)).invert();
  f.body.position.y = ribsAt.y * f.baseScale;
  f.body.quaternion.multiply(ribsTurn);
  for (const key in joints) {
    const bone = joints[key as JointName]!;
    const to = LANDING[key as JointName];
    if (!to || bone.parent !== base) {
      // a jaw or a forearm hangs as it will
      bone.rotation.set(bone.rotation.x * 0.9, bone.rotation.y * 0.9, bone.rotation.z * 0.9);
      continue;
    }
    const rest = bone.userData.rest as THREE.Vector3;
    const t = Math.min(1, Math.max(0, (p - to.start) / 0.3));
    if (t === 0) continue; // still where the last blow left it, on the ribs
    const after = Math.min(1, Math.max(0, (p - to.start - 0.3) / 0.16));
    const bounce = Math.sin(Math.PI * after) * (key === 'head' ? 0.09 : 0.03);
    // left goes left and right goes right, whichever way the ribs lean; only the skull rolls to their side
    const over = key === 'head' ? f.side : 1;
    spot.set(rest.x + (to.at[0] * over - rest.x) * t, rest.y + (to.at[1] - rest.y) * t * t + bounce, rest.z + (to.at[2] - rest.z) * t);
    turned.setFromEuler(twist.set(to.turn[0] * t, to.turn[1] * t * over, to.turn[2] * t * over));
    place.compose(spot, turned, ONE).premultiply(ribsBack).decompose(bone.position, bone.quaternion, corner);
  }
}
