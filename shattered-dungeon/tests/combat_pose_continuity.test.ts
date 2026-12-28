import { describe, expect, it } from 'vitest';
import { attackPose, MOVE_TIMING, type AttackMove } from '../src/render/combatAnim';

describe('attack transitions', () => {
  it('keeps every pose continuous across windup, contact and recovery', () => {
    for (const move of Object.keys(MOVE_TIMING) as AttackMove[]) {
      const impact = MOVE_TIMING[move].impactAt;
      for (const point of [impact * 0.72, impact]) {
        const before = attackPose(move, point - 0.00001);
        const after = attackPose(move, point + 0.00001);
        for (const key of ['reach', 'pitch', 'lift', 'twist', 'stance', 'weaponX', 'weaponZ'] as const) {
          expect(Math.abs(before[key] - after[key]), `${move} ${key} at ${point}`).toBeLessThan(0.002);
        }
      }
    }
  });
});

import { deathPose, guardReaction, type DeathStyle } from '../src/render/combatAnim';

describe('death and guard transitions', () => {
  it('starts each death at rest and settles into a distinct silhouette', () => {
    const styles: DeathStyle[] = ['topple', 'keel', 'collapse', 'crumble', 'dissolve'];
    for (const style of styles) {
      const start = deathPose(style, 0, 1);
      const next = deathPose(style, 0.001, 1);
      expect(Math.abs(next.pitch - start.pitch)).toBeLessThan(0.001);
      expect(Math.abs(next.sink - start.sink)).toBeLessThan(0.001);
    }
    expect(deathPose('collapse', 1, 1).scaleY).toBeLessThan(deathPose('topple', 1, 1).scaleY);
    expect(deathPose('dissolve', 1, 1).sink).toBeGreaterThan(0);
    expect(deathPose('crumble', 1, 1).sink).toBeLessThan(0);
  });
  it('raises and lowers the guard smoothly', () => {
    expect(guardReaction(0)).toBeCloseTo(0);
    expect(guardReaction(1)).toBeCloseTo(0);
    expect(guardReaction(0.5)).toBeCloseTo(1);
  });
});

describe('heavy weapon momentum', () => {
  it('carries a smash through contact before returning to a neutral stance', () => {
    const contact = MOVE_TIMING.smash.impactAt;
    const hit = attackPose('smash', contact);
    const follow = attackPose('smash', contact + 0.08);
    expect(follow.weaponX).toBeGreaterThan(hit.weaponX);
    expect(follow.pitch).toBeGreaterThan(hit.pitch);
    expect(attackPose('smash', 1).weaponX).toBeCloseTo(0);
  });
});
