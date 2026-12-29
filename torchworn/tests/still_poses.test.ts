import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate } from '../src/core/content';
import { animateActor, type Stage } from '../src/render/actorFrame';
import { MOVE_TIMING, STILL_POSE_SECONDS, stillAttackPose, type AttackMove, type Motion } from '../src/render/combatAnim';
import { createEnemyModel, createHeroModel, type ActorVisual } from '../src/render/models';

const pen = new Proxy({}, { get: () => () => ({ addColorStop: () => {} }), set: () => true });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) });

const MOVES = Object.keys(MOVE_TIMING) as AttackMove[];
const engine = new GameEngine({ seed: 'STILL', heroClass: 'warrior', difficulty: 'normal' } as ConstructorParameters<typeof GameEngine>[0]);
const { x, y } = engine.state.hero;

function stageFor(vis: ActorVisual, reduceMotion: boolean): Stage {
  const at = { curX: x, curZ: y, targetX: x, targetZ: y, vel: 0 } as unknown as Motion;
  return {
    engine, reduceMotion, elapsed: 0, animSpeed: 1, heroVisual: vis, heroContinuousWalk: false, heroAutoWalking: false, rig: { view: new THREE.PerspectiveCamera() } as unknown as Stage['rig'],
    actorPositions: new Map([['a', at]]), bossMood: new Map(), nearestThreat: () => null, groundYAt: () => 0, wadeFx: () => {}, endGesture: () => {},
  };
}
/** Every place and turn in the figure that a blow could change. */
const picture = (vis: ActorVisual) => {
  const out: number[] = [];
  vis.root.traverse((o) => out.push(...o.position.toArray(), o.rotation.x, o.rotation.y, o.rotation.z));
  return out.map((v) => +v.toFixed(4)).join();
};

describe('a blow with reduced motion (#2749)', () => {
  it('has a pose for every move, and none of them travels, spins or jumps', () => {
    for (const move of MOVES) {
      const p = stillAttackPose(move);
      expect([p.reach, p.twist, p.lift], move).toEqual([0, 0, 0]);
      expect(Math.abs(p.pitch) + Math.abs(p.weaponX) + Math.abs(p.weaponZ) + Math.abs(p.kick) + p.strike, move).toBeGreaterThan(0.1);
    }
  });

  for (const [who, make, move] of [
    ['a hero', () => createHeroModel('warrior'), 'arc'],
    ['a skeleton', () => createEnemyModel(createEnemyFromTemplate('skeleton', 'a', x, y, 'normal')), 'arc'],
    ['a rat', () => createEnemyModel(createEnemyFromTemplate('rat', 'a', x, y, 'normal')), 'bite'],
  ] as const) it(`${who} shows it at once, holds it without moving, and lets go`, () => {
    const vis = make(), stage = stageFor(vis, true);
    const step = () => animateActor(stage, 'a', vis, 1 / 60, 1 / 60);
    for (let i = 0; i < 120; i++) step();
    const rest = picture(vis);
    vis.lunge = { dx: 0, dz: 0, t: 1, style: move, speed: 1 / STILL_POSE_SECONDS };
    step();
    const blow = picture(vis);
    expect(blow).not.toBe(rest);
    for (let i = 0; i < 18; i++) { step(); expect(picture(vis)).toBe(blow); }
    expect(vis.root.position.x).toBe(x);
    for (let i = 0; i < 120; i++) step();
    expect(picture(vis)).toBe(rest);
  });
});
