import { describe, expect, it } from 'vitest';
import { planAttackPresentation, projectilePresentationDuration } from '../src/render/combatPresentation';
import { MOVE_TIMING } from '../src/render/combatAnim';

const opts = { move: 'smash' as const, ranged: false, speed: 1, reducedMotion: false, defenderIsHero: false, shielded: false, projectileDuration: 0.3 };
describe('authoritative combat presentation plan', () => {
  it('shares contact timing and outcome across cues', () => {
    const plan = planAttackPresentation({ hit: true, crit: true, damage: 10 }, opts);
    expect(plan.impactDelay).toBeCloseTo(MOVE_TIMING.smash.duration * MOVE_TIMING.smash.impactAt);
    expect(plan.swingDelay).toBeLessThan(plan.impactDelay);
    expect(plan.outcome).toBe('crit');
  });
  it('uses projectile arrival and resolves rapidly in instant mode', () => {
    const event = { hit: false, crit: false, damage: 0 };
    expect(planAttackPresentation(event, { ...opts, ranged: true }).impactDelay).toBe(0.3);
    const quick = planAttackPresentation(event, { ...opts, speed: 4 });
    expect(quick.impactDelay).toBe(0);
    expect(quick.outcome).toBe('miss');
  });
});

it('keeps projectile flight and contact synchronized in instant and reduced-motion modes', () => {
  const ev = { hit: true, crit: false, damage: 2 };
  for (const mode of [{ speed: 4, reducedMotion: false }, { speed: 1, reducedMotion: true }]) {
    expect(planAttackPresentation(ev, { ...opts, ...mode, ranged: true }).impactDelay).toBe(projectilePresentationDuration(0.3, mode.speed, mode.reducedMotion));
  }
});
