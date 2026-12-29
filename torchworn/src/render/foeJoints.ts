import * as THREE from 'three';
import type { V3 } from './modelKit';
import { attackPose, enemyMove, MOVE_TIMING } from './combatAnim';

/**
 * Moving parts for foes (TW-502). A foe's body is baked into one mesh per material; splitting a jaw or a claw into its
 * own group would repeat every material it uses and add draw calls. Instead each vertex belongs wholly to one bone, so
 * the parts move and the draw count stays the same. Presentation only: nothing here feeds back into the game.
 */
export type JointName =
  | 'head' | 'jaw' | 'tail' | 'forelegs' | 'clawL' | 'clawR' | 'pincerL' | 'pincerR'
  | 'armL' | 'armR' | 'foreL' | 'foreR' | 'wingL' | 'wingR' // L is the -x side
  | 'legL' | 'legR' | 'legFL' | 'legFR' | 'legBL' | 'legBR' | 'tripodA' | 'tripodB'; // walking (foeWalk)

export class FoeRig {
  /** Bone 0 holds everything that never moves on its own. */
  readonly bones: THREE.Bone[] = [new THREE.Bone()];
  readonly joints: Partial<Record<JointName, THREE.Bone>> = {};
  private readonly pivots: THREE.Vector3[] = [new THREE.Vector3()];
  private readonly owner = new Map<THREE.Object3D, number>();
  private built?: THREE.Skeleton;

  get used(): boolean {
    return this.bones.length > 1;
  }

  /** Hang `parts` (direct children of the body, placed as usual) on a joint at `pivot`, in body space. */
  attach(name: JointName, pivot: V3, parts: THREE.Object3D[], parent?: JointName): void {
    const bone = new THREE.Bone();
    bone.name = name;
    const at = new THREE.Vector3(...pivot);
    const up = parent ? this.bones.indexOf(this.joints[parent]!) : 0;
    bone.position.copy(at).sub(this.pivots[up]);
    bone.userData.rest = bone.position.clone();
    this.bones[up].add(bone);
    const index = this.bones.push(bone) - 1;
    this.pivots.push(at);
    this.joints[name] = bone;
    for (const p of parts) this.owner.set(p, index);
  }

  boneOf(mesh: THREE.Object3D): number {
    return this.owner.get(mesh) ?? 0;
  }

  private skeleton(): THREE.Skeleton {
    return new THREE.Skeleton(this.bones, this.pivots.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
  }

  /** The same joints at rest, for another of the same shape. */
  copy(): FoeRig {
    const out = new FoeRig();
    out.pivots.push(...this.pivots.slice(1));
    for (const bone of this.bones.slice(1)) {
      const twin = new THREE.Bone();
      twin.name = bone.name;
      twin.position.copy(bone.userData.rest as THREE.Vector3);
      twin.userData.rest = twin.position.clone();
      out.bones[this.bones.indexOf(bone.parent as THREE.Bone)].add(twin);
      out.bones.push(twin);
      out.joints[bone.name as JointName] = twin;
    }
    return out;
  }

  /** One skinned mesh in body space; `geometry` already carries skinIndex and skinWeight. */
  skin(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.SkinnedMesh {
    // Rest-pose bounds, with room for a reach, so three.js never walks the vertices on the CPU to find them
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return this.wear(geometry, material);
  }

  /** A mesh on these joints from a geometry that `skin` has prepared, here or on the rig this one was copied from. */
  wear(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.SkinnedMesh {
    this.built ??= this.skeleton();
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.bind(this.built, new THREE.Matrix4());
    mesh.boundingBox = geometry.boundingBox!.clone();
    mesh.boundingSphere = geometry.boundingSphere!.clone();
    mesh.boundingSphere.radius += 0.3;
    return mesh;
  }
}

/** Every vertex of a part follows one bone completely. */
export function tagBone(g: THREE.BufferGeometry, bone: number): void {
  const n = g.attributes.position.count;
  const index = new Uint8Array(n * 4);
  const weight = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    index[i * 4] = bone;
    weight[i * 4] = 255;
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4, true));
}

export interface FoePose {
  /** Added to the attack's own body pitch and height. */
  pitch: number;
  lift: number;
  joints: Partial<Record<JointName, V3>>;
}

/**
 * What a foe's own parts do during its attack. `wind` rises 0..1 through the wind-up and falls through the strike;
 * `strike` is 1 at the blow and eases back to 0 (both from attackPose). Jaws and pincers are widest at the end of the
 * wind-up and shut exactly as the blow lands. `second` is the other hand of a two-blow move. Null for a foe without
 * joints. An arm turned by -x swings forward and up; +x draws it back.
 */
export function foeAttackPose(kind: string, wind: number, strike: number, second = 0): FoePose | null {
  switch (kind) {
    case 'rat':
    case 'albino_rat':
    case 'fetid_rat': // a bite: head thrown back with the mouth open, then snapped down; the tail whips for balance
      return {
        pitch: -0.3 * strike,
        lift: 0.05 * strike,
        joints: { head: [-0.5 * wind + 0.18 * strike, 0, 0], jaw: [0.75 * wind, 0, 0], tail: [0.35 * wind - 0.2 * strike, 0.4 * wind - 0.6 * strike, 0] },
      };
    case 'gnoll': // a pounce: sinks on its forelegs, then rears with both paws out and bites down over them
      return {
        pitch: 0.34 * wind - 0.95 * strike,
        lift: -0.03 * wind + 0.13 * strike,
        joints: { forelegs: [0.35 * wind - 0.95 * strike, 0, 0], head: [-0.4 * wind + 0.5 * strike, 0, 0], jaw: [0.6 * wind, 0, 0] },
      };
    case 'crab': { // a pinch: claws up and wide, then clapped together in front of a level shell
      const claw = (s: number): V3 => [-0.55 * wind + 0.05 * strike, s * (0.75 * wind - 0.35 * strike), 0];
      const pincer = (s: number): V3 => [0, -s * 0.7 * wind, 0];
      return {
        pitch: 0.12 * wind - 0.32 * strike,
        lift: 0.04 * wind + 0.03 * strike,
        joints: { clawL: claw(-1), clawR: claw(1), pincerL: pincer(-1), pincerR: pincer(1) },
      };
    }
    case 'skeleton': // a slash: sword up behind the shoulder, then down across the body; the buckler swings clear
      return {
        pitch: 0,
        lift: 0,
        joints: { head: [-0.16 * wind + 0.2 * strike, 0.25 * wind - 0.2 * strike, 0], armR: [-0.95 * wind + 1.05 * strike, 0.5 * wind - 0.9 * strike, 0], armL: [-0.3 * wind + 0.2 * strike, 0.35 * wind - 0.4 * strike, 0], jaw: [0.35 * wind, 0, 0] },
      };
    case 'thief': { // two quick stabs from a crouch: the knife drawn back low, the off hand up as a guard
      const stab = Math.max(strike, second);
      return {
        pitch: 0.24 * wind + 0.05 * stab,
        lift: 0,
        joints: { armR: [0.95 * wind - 0.4 * stab, -0.3 * stab, 0], armL: [-0.75 * wind + 0.35 * stab, 0, 0] },
      };
    }
    case 'prison_guard': // the flail goes right over the helm and comes down; the shield opens to let it past
      return {
        pitch: -0.08 * wind + 0.1 * strike,
        lift: 0,
        joints: { armR: [-2.3 * wind + 0.3 * strike, -0.15 * strike, 0], armL: [-0.25 * wind, 0.3 * wind - 0.45 * strike, 0] },
      };
    case 'bat': { // a swoop: wings high, then clapped down and forward round the target
      const wing = (s: number): V3 => [0, s * (0.25 * wind - 0.6 * strike), s * (0.85 * wind - 0.6 * strike)];
      return { pitch: -0.2 * wind, lift: 0.14 * wind - 0.1 * strike, joints: { wingL: wing(-1), wingR: wing(1) } };
    }
    case 'brute': { // both fists over its head, then the floor
      const arm = (s: number): V3 => [-2.4 * wind - 0.45 * strike, s * -0.35 * (wind + strike), 0];
      return { pitch: -0.05 * wind + 0.12 * strike, lift: 0, joints: { armL: arm(-1), armR: arm(1) } };
    }
    case 'shaman': // staff tipped back and the free hand called up, then both thrown at the target
      return {
        pitch: 0,
        lift: 0,
        joints: { armR: [-0.4 * wind + 0.6 * strike, 0, 0], armL: [-1.7 * wind - 1.1 * strike, 0.2 * strike, 0] },
      };
    case 'dwarf_ghoul': { // a clawing leap: low, with both arms high and wide, then raked down and in
      const arm = (s: number): V3 => [-1.6 * wind - 0.35 * strike, s * (0.55 * wind - 0.35 * strike), 0];
      return { pitch: 0.42 * wind - 0.1 * strike, lift: 0.12 * strike, joints: { armL: arm(-1), armR: arm(1) } };
    }
    case 'monk_enemy': // one palm and then the other: elbow drawn back, arm straightened from shoulder and elbow together
      return {
        pitch: -0.1 * wind + 0.12 * Math.max(strike, second),
        lift: 0,
        joints: {
          armR: [1.1 * wind - 1.1 * strike, 0, 0],
          foreR: [-0.5 * wind + 1.7 * strike, 0, 0],
          armL: [-0.7 * wind + 0.9 * strike * (1 - second) - 1.1 * second, 0, 0], // held out, then back as the other lands
          foreL: [1.2 * wind - 0.4 * strike * (1 - second) + 1.7 * second, 0, 0],
        },
      };
    case 'succubus': { // wings thrown open and one hand raised, then the wings close as the nails come across
      const wing = (s: number): V3 => [0, s * (0.35 * wind - 0.75 * strike), s * (0.45 * wind - 0.15 * strike)];
      return {
        pitch: 0,
        lift: 0.05 * wind,
        joints: { wingL: wing(-1), wingR: wing(1), armR: [-1.3 * wind + 0.35 * strike, 0.35 * wind - 0.8 * strike, 0], armL: [0.5 * wind - 0.3 * strike, 0, 0] },
      };
    }
    default:
      return null;
  }
}

/** How far a foe's own kind of attack tips its whole body at the end of the wind-up (attackPose). */
function windPitch(kind: string): number {
  const move = enemyMove(kind, false);
  return attackPose(move, MOVE_TIMING[move].impactAt * 0.72).pitch;
}

/** True for a foe that attacks with its own parts; the rest keep the shared lean while they wait to strike. */
export function hasOwnAttack(kind: string): boolean {
  return foeAttackPose(kind, 0, 0) !== null;
}

export interface FoeWalk {
  joints: Partial<Record<JointName, V3>>;
  /** Moved rather than turned: a crab's feet lift and reach. */
  slide: Partial<Record<JointName, V3>>;
  lift: number;
  roll: number;
  /** Jelly: + squashed flat and wide, - drawn up tall. */
  squash: number;
}

/**
 * How a foe goes along, from the parts it has. `stride` advances by PI a tile and wraps at 2 PI, so a cadence has to be
 * a whole number to run on without a jump. Everything scales with `gait` (0 standing, 1 at full pace), except a
 * flier's wings, which beat in place too; `busy` (0..1) stills those while they are needed for a blow. Null for a foe
 * with nothing of its own to walk with.
 */
export function foeWalk(kind: string, joints: Partial<Record<JointName, unknown>> | undefined, stride: number, gait: number, time = 0, busy = 0): FoeWalk | null {
  const out: FoeWalk = { joints: {}, slide: {}, lift: 0, roll: 0, squash: 0 };
  if (kind === 'slime') {
    // gathers itself, then spreads as it lands: one heave a tile
    out.squash = 0.16 * Math.sin(stride * 2) * gait;
    out.lift = 0.05 * Math.max(0, -Math.sin(stride * 2)) * gait;
    return out;
  }
  if (!joints) return null;
  if (joints.tripodA) {
    // a scuttle: three feet down while the other three lift and reach
    const p = stride * 3;
    const feet = (a: number): V3 => [0, 0.06 * Math.max(0, Math.sin(a)) * gait, 0.07 * Math.cos(a) * gait];
    out.slide = { tripodA: feet(p), tripodB: feet(p + Math.PI) };
    out.roll = 0.035 * Math.sin(p) * gait;
    return out;
  }
  if (joints.legFL) {
    // a trot: opposite corners together. Short legs have to go round faster
    const p = stride * (kind === 'gnoll' ? 2 : 3);
    const swing = 0.75 * Math.sin(p) * gait;
    out.joints = { legFL: [swing, 0, 0], legBR: [swing, 0, 0], legFR: [-swing, 0, 0], legBL: [-swing, 0, 0] };
    out.lift = 0.03 * Math.abs(Math.cos(p)) * gait;
    return out;
  }
  if (joints.legL) {
    // two steps a tile, which is about what legs this long cover without sliding
    const p = stride * 2;
    const swing = 0.65 * Math.sin(p) * gait;
    out.joints = { legL: [swing, 0, 0], legR: [-swing, 0, 0] };
    out.lift = 0.035 * Math.abs(Math.cos(p)) * gait;
    out.roll = 0.04 * Math.sin(p) * gait;
    return out;
  }
  if (joints.wingL) {
    const beat = Math.sin(time * 15) * (0.35 + 0.15 * gait) * (1 - busy);
    out.joints = { wingL: [0, 0, -beat], wingR: [0, 0, beat] };
    out.lift = -0.05 * beat;
    return out;
  }
  return null;
}

/** Put the joints in a pose, with the walk added to it; with neither they return to rest. */
export function poseJoints(joints: Partial<Record<JointName, THREE.Bone>>, pose: FoePose | null, walk: FoeWalk | null = null): void {
  for (const key in joints) {
    const name = key as JointName;
    const bone = joints[name]!;
    const r = pose?.joints[name];
    const w = walk?.joints[name];
    const s = walk?.slide[name];
    bone.rotation.set((r?.[0] ?? 0) + (w?.[0] ?? 0), (r?.[1] ?? 0) + (w?.[1] ?? 0), (r?.[2] ?? 0) + (w?.[2] ?? 0));
    bone.position.copy(bone.userData.rest as THREE.Vector3);
    if (s) bone.position.set(bone.position.x + s[0], bone.position.y + s[1], bone.position.z + s[2]);
  }
}

/** How far wound up a foe stands while it waits to strike or shoot, by what it means to do next: a marked blow coils fully. */
export function readiness(intent: string): number {
  return intent === 'windup' || intent === 'charge' ? 1 : intent === 'melee' || intent === 'ranged' || intent === 'pull' ? 0.65 : 0;
}

/** Ease the held stance toward `ready`; the blow spends it, so it builds again from rest afterwards. */
export function stepHold(hold: number, ready: number, phase: string | null, dt: number, still: boolean): number {
  if (phase !== null && phase !== 'windup') return 0;
  if (phase === 'windup') return hold; // the attack takes over from the stance; it must not sag first
  return still ? ready : hold + (ready - hold) * Math.min(1, dt * 8);
}

/**
 * The foe's parts right now: the attack if there is one, and the held stance under it. The stance is the start of the
 * same wind-up, so an attack goes on from where the foe already stood. `pulse` (-1..1) keeps a held stance alive.
 */
export function foePose(kind: string, attack: { wind: number; strike: number; second?: number } | null, hold: number, pulse = 0): FoePose | null {
  const from = attack?.wind ?? 0;
  const wind = Math.max(from, Math.min(1, hold * (1 + 0.08 * pulse)));
  if (wind === 0 && !attack) return null;
  const pose = foeAttackPose(kind, wind, attack?.strike ?? 0, attack?.second ?? 0);
  // the attack's own body pitch covers `from`; the stance supplies the rest
  if (pose && wind > from) pose.pitch += windPitch(kind) * (wind - from);
  return pose;
}

export type FoeReactionKind = 'hit' | 'crit' | 'block' | 'miss';

/** Seconds each reaction takes. Presentation only: nothing waits for one. */
export const REACTION_TIME: Record<FoeReactionKind, number> = { hit: 0.24, crit: 0.45, block: 0.32, miss: 0.32 };

/** Foes that carry something to take a blow on; the rest have only their arms. */
const SHIELDED = new Set(['skeleton', 'prison_guard']);

/**
 * What a foe's parts do when a blow comes at it, `f` 0..1..0 through the reaction. A hit throws the parts back and open
 * (a critical one further), a block closes them up in front, and a miss has the foe draw itself out of the way. Built
 * from the parts it has, so it holds for any foe with joints. `side` is 1 or -1: which way it slips. Null for a foe
 * with nothing to react with.
 */
export function foeReaction(kind: string, joints: Partial<Record<JointName, unknown>> | undefined, what: FoeReactionKind, f: number, side = 1): FoePose & { squash: number } | null {
  const out: FoePose & { squash: number } = { pitch: 0, lift: 0, joints: {}, squash: 0 };
  if (kind === 'slime') {
    // struck, it dents and spreads; a blow it shrugs off only draws it up firm; a miss passes over it
    out.squash = f * (what === 'crit' ? 0.34 : what === 'hit' ? 0.22 : what === 'block' ? -0.12 : 0.42);
    return out;
  }
  if (!joints) return null;
  const force = what === 'crit' ? 1.6 : 1;
  const set = (name: JointName, x: number, y = 0, z = 0) => { if (joints[name]) out.joints[name] = [x * f, y * f, z * f]; };
  if (what === 'hit' || what === 'crit') {
    set('head', -0.38 * force, 0.18 * side * force);
    set('jaw', 0.4 * force);
    set('tail', -0.4 * force, 0.3 * side);
    for (const [n, s] of [['L', -1], ['R', 1]] as const) {
      set(`arm${n}`, -0.35 * force, s * 0.45 * force); // flung out
      set(`wing${n}`, 0, s * 0.3 * force, -s * 0.55 * force); // a beat missed
      set(`claw${n}`, -0.2 * force, s * 0.4 * force);
      set(`pincer${n}`, 0, -s * 0.5);
      set(`leg${n}`, (s === side ? 0.3 : -0.12) * force); // one foot back to stay up
      set(`legF${n}`, -0.25 * force);
      set(`legB${n}`, -0.2 * force);
    }
    out.lift = -0.02 * f * force;
  } else if (what === 'block') {
    set('head', 0.4); // tucked down
    set('forelegs', 0.12);
    for (const [n, s] of [['L', -1], ['R', 1]] as const) {
      if (SHIELDED.has(kind)) {
        if (n === 'L') set('armL', -0.7, 0.55); // the shield across
      } else set(`arm${n}`, -1.0, -s * 0.5); // both arms up in front
      set(`wing${n}`, 0, -s * 0.8, -s * 0.2); // wrapped round itself
      set(`claw${n}`, -0.35, -s * 0.5); // folded over the face
      set(`leg${n}`, s * 0.16);
    }
    out.pitch = 0.1 * f;
  } else {
    set('head', -0.12, 0.45 * side);
    set('tail', 0, -0.5 * side);
    set('tripodA', 0, 0.12 * side);
    for (const [n, s] of [['L', -1], ['R', 1]] as const) {
      set(`arm${n}`, 0.35, s * 0.15); // drawn back out of reach
      set(`wing${n}`, 0, 0, s * 0.5);
      set(`claw${n}`, -0.15, s * 0.15);
      set(`leg${n}`, s === side ? 0.4 : -0.3);
      set(`legF${n}`, 0.3);
      set(`legB${n}`, -0.3);
    }
    out.pitch = -0.16 * f;
    out.lift = (joints.wingL && !joints.legL ? 0.16 : 0.05) * f;
  }
  return out;
}

/** Two poses together; `keep` is how much of the first is left. */
export function blendPose(a: FoePose | null, b: FoePose | null, keep = 1): FoePose | null {
  if (!a || !b) return b ?? a;
  const joints: FoePose['joints'] = { ...b.joints };
  for (const key in a.joints) {
    const name = key as JointName;
    const p = a.joints[name]!;
    const q = b.joints[name] ?? [0, 0, 0];
    joints[name] = [p[0] * keep + q[0], p[1] * keep + q[1], p[2] * keep + q[2]];
  }
  return { pitch: a.pitch * keep + b.pitch, lift: a.lift * keep + b.lift, joints };
}

/**
 * After a blow stopped on a shield, the foe's parts jar back rather than follow through. Starts exactly where the strike
 * landed (wind 0, strike 1), so nothing jumps.
 */
export function rebound(attack: { wind: number; strike: number; second?: number }): { wind: number; strike: number; second?: number } {
  const s = Math.max(0, Math.min(1, attack.strike));
  return { wind: 0.45 * Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2)), strike: s * s, second: attack.second };
}

const LIMP: Partial<Record<JointName, V3>> = {
  head: [-0.3, 0.25, 0], jaw: [0.35, 0, 0], tail: [0.1, 0.3, 0],
  armL: [-0.25, -0.55, 0], armR: [-0.35, 0.45, 0], wingL: [0, 0, 0.45], wingR: [0, 0, -0.45],
  clawL: [0.2, -0.45, 0], clawR: [0.25, 0.35, 0], legL: [0.12, 0, 0], legR: [-0.2, 0, 0], legFL: [-0.4, 0, 0], legFR: [-0.25, 0, 0], legBL: [0.3, 0, 0], legBR: [0.45, 0, 0],
};

/** A dying foe lets go: whatever its parts were doing, they ease to hanging loose as it falls. */
export function goLimp(joints: Partial<Record<JointName, THREE.Bone>>, dt: number): void {
  const k = Math.min(1, dt * 9);
  for (const key in joints) {
    const bone = joints[key as JointName]!;
    const to = LIMP[key as JointName] ?? [0, 0, 0];
    const r = bone.rotation;
    r.set(r.x + (to[0] - r.x) * k, r.y + (to[1] - r.y) * k, r.z + (to[2] - r.z) * k);
    bone.position.lerp(bone.userData.rest as THREE.Vector3, k);
  }
}
