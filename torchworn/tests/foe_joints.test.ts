import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createEnemyFromTemplate } from '../src/core/content';
import { attackPose, enemyMove, MOVE_TIMING } from '../src/render/combatAnim';
import { blendPose, foeAttackPose, foePose, foeReaction, foeWalk, goLimp, hasOwnAttack, poseJoints, readiness, rebound, stepHold, type FoeReactionKind } from '../src/render/foeJoints';
import { createEnemyModel, type ActorVisual } from '../src/render/models';
import { disposeObject } from '../src/render/sceneResources';
import type { EnemyKind } from '../src/core/types';

const JOINTED: [EnemyKind, string[]][] = [
  ['rat', ['head', 'jaw', 'tail']],
  ['albino_rat', ['head', 'jaw', 'tail']],
  ['fetid_rat', ['head', 'jaw', 'tail']],
  ['gnoll', ['forelegs', 'head', 'jaw']],
  ['crab', ['clawL', 'clawR', 'pincerL', 'pincerR']],
  ['skeleton', ['armL', 'armR', 'head', 'jaw']],
  ['thief', ['armL', 'armR']],
  ['prison_guard', ['armL', 'armR']],
  ['bat', ['wingL', 'wingR']],
  ['brute', ['armL', 'armR']],
  ['shaman', ['armL', 'armR']],
  ['dwarf_ghoul', ['armL', 'armR']],
  ['monk_enemy', ['armL', 'armR', 'foreL', 'foreR']],
  ['succubus', ['armL', 'armR', 'wingL', 'wingR']],
];
const BITERS = JOINTED.filter(([k]) => ['rat', 'albino_rat', 'fetid_rat', 'gnoll', 'crab'].includes(k));
const WALKING = /^(leg|tripod)/;
const make = (kind: EnemyKind) => createEnemyModel(createEnemyFromTemplate(kind, kind, 1, 1, 'normal'));
const meshes = (vis: ActorVisual) => vis.body.children.filter((o): o is THREE.Mesh => (o as THREE.Mesh).isMesh);
const skinned = (vis: ActorVisual) => meshes(vis).filter((o): o is THREE.SkinnedMesh => (o as THREE.SkinnedMesh).isSkinnedMesh);

/** Where every skinned vertex is drawn, grouped by the bone it follows. */
function drawn(vis: ActorVisual): Map<number, THREE.Vector3[]> {
  vis.root.updateMatrixWorld(true);
  const out = new Map<number, THREE.Vector3[]>();
  for (const m of skinned(vis)) {
    m.skeleton.update();
    const index = m.geometry.attributes.skinIndex;
    for (let i = 0; i < index.count; i++) {
      const v = m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld);
      const bone = index.getX(i);
      if (!out.has(bone)) out.set(bone, []);
      out.get(bone)!.push(v);
    }
  }
  return out;
}

beforeAll(() => {
  const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 1 }) : k === 'createImageData' || k === 'getImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) }) : () => ({ addColorStop() {} })), set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
});
afterAll(() => vi.unstubAllGlobals());

describe('foe joints', () => {
  it.each(JOINTED)('%s has its moving parts and still draws one mesh per material', (kind, names) => {
    const vis = make(kind);
    expect(Object.keys(vis.joints!).filter((n) => !WALKING.test(n)).sort()).toEqual(names);
    const all = meshes(vis);
    expect(new Set(all.map((m) => m.material)).size).toBe(all.length);
    expect(new Set(skinned(vis).map((m) => m.skeleton)).size).toBe(1);
  });

  it.each(JOINTED)('%s at rest stands exactly where its geometry was built', (kind) => {
    const vis = make(kind);
    vis.root.position.set(7, 0, -3);
    vis.body.rotation.y = 1.1;
    drawn(vis);
    for (const m of skinned(vis)) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 7) {
        expect(m.getVertexPosition(i, new THREE.Vector3()).distanceTo(new THREE.Vector3().fromBufferAttribute(p, i))).toBeLessThan(1e-4);
      }
    }
  });

  it.each(JOINTED)('%s moves every joint during its attack, and none of the hull', (kind, names) => {
    const vis = make(kind);
    const rest = drawn(vis);
    poseJoints(vis.joints!, foeAttackPose(kind, 1, 0));
    const wound = drawn(vis);
    const order = skinned(vis)[0].skeleton.bones;
    // the hound's forelegs joint only carries its two front legs, so those are what must move
    const parts = names.flatMap((n) => (n === 'forelegs' ? ['legFL', 'legFR'] : [n]));
    for (const n of parts) expect(rest.has(order.indexOf(vis.joints![n as 'jaw']!)), n).toBe(true);
    for (const [bone, before] of rest) {
      const far = Math.max(...before.map((v, i) => v.distanceTo(wound.get(bone)![i])));
      if (bone === 0) expect(far).toBeLessThan(1e-5);
      else if (parts.includes(order[bone].name)) expect(far, `bone ${order[bone].name}`).toBeGreaterThan(0.03);
    }
    poseJoints(vis.joints!, null);
    const back = drawn(vis);
    for (const [bone, before] of rest) expect(before[0].distanceTo(back.get(bone)![0])).toBeLessThan(1e-5);
  });

  it.each(BITERS)('%s: jaws and pincers are open at the end of the wind-up and shut as the blow lands', (kind) => {
    const hit = MOVE_TIMING.bite.impactAt;
    const at = (p: number) => { const a = attackPose('bite', p); return foeAttackPose(kind, a.wind, a.strike)!; };
    const mouth = (p: number) => Math.max(0, ...(['jaw', 'pincerL', 'pincerR'] as const).flatMap((j) => (at(p).joints[j] ?? [0]).map(Math.abs)));
    expect(mouth(hit * 0.72)).toBeGreaterThan(0.5);
    expect(mouth(hit)).toBeLessThan(0.01);
    // starts and ends at rest, with no jump on the way
    for (const p of [0, 1]) for (const r of Object.values(at(p).joints)) for (const a of r) expect(Math.abs(a)).toBeLessThan(0.01);
    let prev = at(0);
    for (let p = 0.002; p <= 1; p += 0.002) {
      const next = at(p);
      for (const [j, r] of Object.entries(next.joints)) r.forEach((a, i) => expect(Math.abs(a - prev.joints[j as 'jaw']![i])).toBeLessThan(0.06));
      prev = next;
    }
  });

  it('no two of the twelve strike with the same pose', () => {
    const seen = new Map<string, string>();
    for (const [kind] of JOINTED.filter(([k]) => !k.endsWith('_rat'))) {
      const key = JSON.stringify([foeAttackPose(kind, 1, 0), foeAttackPose(kind, 0, 1, 0)]);
      expect(seen.get(key), kind).toBeUndefined();
      seen.set(key, kind);
    }
    expect(seen.size).toBe(12);
  });

  it('leaves other foes as plain meshes', () => {
    const vis = make('golem');
    expect(vis.joints).toBeUndefined();
    expect(skinned(vis)).toHaveLength(0);
    expect(foeAttackPose('golem', 1, 0)).toBeNull();
  });

  it('frees the bone texture with the model', () => {
    const vis = make('rat');
    const { skeleton } = skinned(vis)[0];
    skeleton.computeBoneTexture();
    disposeObject(vis.root);
    expect(skeleton.boneTexture).toBeNull();
  });
});

describe('the stance before the blow', () => {
  it('coils fully for a marked blow, partly for a plain one, and not at all otherwise', () => {
    expect(readiness('windup')).toBe(1);
    expect(readiness('melee')).toBeGreaterThan(0.4);
    expect(readiness('melee')).toBeLessThan(1);
    expect(readiness('ranged')).toBe(readiness('melee'));
    for (const calm of ['hunt', 'sleep', 'recover', 'stunned', 'ally', 'flee']) expect(readiness(calm)).toBe(0);
  });

  it.each(JOINTED)('%s goes from stance into attack and back without a jump', (kind) => {
    const dt = 1 / 480; // fine steps, so a real snap stands out from a fast swing
    const move = enemyMove(kind, false);
    const time = MOVE_TIMING[move].duration;
    let hold = 0;
    let prev: number[] | null = null;
    let deepest = 0;
    for (let t = 0; t < 2.5; t += dt) {
      const p = (t - 1) / time;
      const attack = p >= 0 && p < 1 ? attackPose(move, p) : null;
      hold = stepHold(hold, 0.65, attack?.phase ?? null, dt, false);
      const own = foePose(kind, attack, hold);
      if (!attack) deepest = Math.max(deepest, hold);
      const j = own?.joints ?? {};
      const now = [(own?.pitch ?? 0) + (attack?.pitch ?? 0), own?.lift ?? 0, ...(['head', 'jaw', 'tail', 'forelegs', 'clawL', 'clawR', 'pincerL', 'pincerR', 'armL', 'armR', 'foreL', 'foreR', 'wingL', 'wingR'] as const).flatMap((n) => j[n] ?? [0, 0, 0])];
      if (prev) now.forEach((v, i) => expect(Math.abs(v - prev![i]), `${kind} value ${i} at ${t.toFixed(3)}`).toBeLessThan(0.35));
      if (prev && Math.abs(p) * time < dt) now.forEach((v, i) => expect(Math.abs(v - prev![i]), `${kind} ${i} as the attack starts`).toBeLessThan(0.1));
      prev = now;
    }
    expect(deepest).toBeGreaterThan(0.6);
  });

  it('takes the stance at once, and without a pulse, under reduced motion', () => {
    expect(stepHold(0, 0.65, null, 0.01, true)).toBe(0.65);
    expect(foePose('crab', null, 0)).toBeNull();
    expect(foePose('crab', null, 0.65)!.joints.clawR![1]).toBeGreaterThan(0.3);
  });
});

describe('walking', () => {
  const WALKERS: [EnemyKind, RegExp][] = [
    ['rat', /^leg[FB][LR]$/], ['gnoll', /^leg[FB][LR]$/], ['crab', /^tripod[AB]$/], ['bat', /^wing[LR]$/],
    ...(['skeleton', 'thief', 'prison_guard', 'brute', 'dwarf_ghoul', 'monk_enemy', 'succubus', 'gaol_bulwark', 'chain_binder', 'bell_ringer'] as EnemyKind[]).map((k): [EnemyKind, RegExp] => [k, /^leg[LR]$/]),
  ];

  it.each(WALKERS)('%s moves the parts it goes on, and only those', (kind, parts) => {
    const vis = make(kind);
    const rest = drawn(vis);
    const order = skinned(vis)[0].skeleton.bones;
    const moved = new Map<string, number>();
    for (let i = 0; i < 12; i++) {
      poseJoints(vis.joints!, null, foeWalk(kind, vis.joints, (i / 12) * Math.PI * 2, 1, i * 0.05));
      for (const [bone, now] of drawn(vis)) {
        const before = rest.get(bone)!;
        const far = Math.max(...now.map((v, n) => v.distanceTo(before[n])));
        moved.set(order[bone].name, Math.max(moved.get(order[bone].name) ?? 0, far));
        // nothing is driven through the floor
        expect(Math.min(...now.map((v) => v.y)), `${kind} ${order[bone].name}`).toBeGreaterThan(-0.09);
      }
    }
    for (const [name, far] of moved) {
      if (parts.test(name)) expect(far, name).toBeGreaterThan(0.03);
      else expect(far, name).toBeLessThan(1e-5);
    }
    expect([...moved.keys()].filter((n) => parts.test(n)).length).toBeGreaterThanOrEqual(2);
  });

  it.each([...WALKERS, ['slime', /^$/] as [EnemyKind, RegExp]])('%s runs on without a jump when the stride wraps, and stands still at rest', (kind) => {
    const joints = make(kind).joints;
    const flat = (stride: number, gait: number, time = 0, busy = 0) => {
      const w = foeWalk(kind, joints, stride, gait, time, busy)!;
      return [w.lift, w.roll, w.squash, ...Object.values(w.joints).flat(), ...Object.values(w.slide).flat()];
    };
    const end = flat(Math.PI * 2 - 1e-6, 1);
    flat(0, 1).forEach((v, i) => expect(v).toBeCloseTo(end[i], 4));
    // standing, or a flier needing its wings for a blow
    for (const v of flat(1.3, 0, 0.7, 1)) expect(Math.abs(v)).toBeLessThan(1e-9);
  });

  it('keeps the shared stance for a foe that can walk but has no attack of its own', () => {
    expect(make('bell_ringer').joints).toBeDefined();
    expect(hasOwnAttack('bell_ringer')).toBe(false);
    expect(hasOwnAttack('skeleton')).toBe(true);
    expect(foeWalk('golem', undefined, 1, 1)).toBeNull();
  });
});

describe('answering a blow', () => {
  const KINDS: FoeReactionKind[] = ['hit', 'crit', 'block', 'miss'];
  const ALL: EnemyKind[] = [...JOINTED.map(([k]) => k), 'slime'];

  it.each(ALL)('%s answers a hit, a block and a miss differently, a critical hit hardest, and starts from rest', (kind) => {
    const joints = make(kind).joints;
    const flat = (what: FoeReactionKind, f: number) => {
      const p = foeReaction(kind, joints, what, f)!;
      return [p.pitch, p.lift, p.squash, ...Object.keys(joints ?? {}).flatMap((n) => p.joints[n as 'jaw'] ?? [0, 0, 0])];
    };
    const size = (v: number[]) => Math.hypot(...v);
    for (const what of KINDS) {
      expect(size(flat(what, 0))).toBeLessThan(1e-9);
      expect(size(flat(what, 1)), what).toBeGreaterThan(0.1);
    }
    const apart = (a: FoeReactionKind, b: FoeReactionKind) => { const x = flat(a, 1), y = flat(b, 1); return size(x.map((v, i) => v - y[i])); };
    for (const [a, b] of [['hit', 'block'], ['hit', 'miss'], ['block', 'miss']] as const) expect(apart(a, b), `${a} and ${b}`).toBeGreaterThan(0.15);
    expect(size(flat('crit', 1))).toBeGreaterThan(size(flat('hit', 1)));
  });

  it('jars back from a shield, starting where the blow landed', () => {
    expect(rebound({ wind: 0, strike: 1 })).toMatchObject({ wind: 0, strike: 1 });
    expect(rebound({ wind: 0, strike: 0 })).toMatchObject({ wind: 0, strike: 0 });
    expect(rebound({ wind: 0, strike: 0.5 }).wind).toBeGreaterThan(0.4);
  });

  it('lays a reaction over a stance', () => {
    const a = { pitch: 0.2, lift: 0, joints: { armR: [1, 0, 0] as [number, number, number] } };
    const b = { pitch: 0.1, lift: 0, joints: { armR: [0.5, 0, 0] as [number, number, number], head: [1, 0, 0] as [number, number, number] } };
    expect(blendPose(a, b, 0.5)!.joints).toEqual({ armR: [1, 0, 0], head: [1, 0, 0] });
    expect(blendPose(null, null)).toBeNull();
  });

  it.each(JOINTED)('%s dying lets go of whatever it was doing', (kind) => {
    const loose = make(kind).joints!;
    goLimp(loose, 1);
    const raised = make(kind).joints!;
    poseJoints(raised, foeAttackPose(kind, 1, 0), foeWalk(kind, raised, 1, 1));
    for (let i = 0; i < 60; i++) goLimp(raised, 1 / 60);
    for (const n in raised) {
      const [a, b] = [raised[n as 'jaw']!, loose[n as 'jaw']!];
      expect(Math.abs(a.rotation.x - b.rotation.x) + Math.abs(a.rotation.y - b.rotation.y) + Math.abs(a.rotation.z - b.rotation.z), n).toBeLessThan(0.01);
      expect(a.position.distanceTo(b.position)).toBeLessThan(0.001);
    }
  });
});
