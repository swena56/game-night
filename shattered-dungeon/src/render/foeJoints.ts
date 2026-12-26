import * as THREE from 'three';
import type { V3 } from './modelKit';

/**
 * Moving parts for foes (TW-502). A foe's body is baked into one mesh per material; splitting a jaw or a claw into its
 * own group would repeat every material it uses and add draw calls. Instead each vertex belongs wholly to one bone, so
 * the parts move and the draw count stays the same. Presentation only: nothing here feeds back into the game.
 */
export type JointName = 'head' | 'jaw' | 'tail' | 'forelegs' | 'clawL' | 'clawR' | 'pincerL' | 'pincerR';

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
    this.bones[up].add(bone);
    const index = this.bones.push(bone) - 1;
    this.pivots.push(at);
    this.joints[name] = bone;
    for (const p of parts) this.owner.set(p, index);
  }

  boneOf(mesh: THREE.Object3D): number {
    return this.owner.get(mesh) ?? 0;
  }

  /** One skinned mesh in body space; `geometry` already carries skinIndex and skinWeight. */
  skin(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.SkinnedMesh {
    this.built ??= new THREE.Skeleton(this.bones, this.pivots.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.bind(this.built, new THREE.Matrix4());
    // Rest-pose bounds, with room for a reach, so three.js never walks the vertices on the CPU to find them
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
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
 * wind-up and shut exactly as the blow lands. Null for a foe without joints.
 */
export function foeAttackPose(kind: string, wind: number, strike: number): FoePose | null {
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
    default:
      return null;
  }
}

/** Put the joints in a pose; with none given they return to rest. */
export function poseJoints(joints: Partial<Record<JointName, THREE.Bone>>, pose: FoePose | null): void {
  for (const name in joints) {
    const r = pose?.joints[name as JointName];
    joints[name as JointName]!.rotation.set(r?.[0] ?? 0, r?.[1] ?? 0, r?.[2] ?? 0);
  }
}
