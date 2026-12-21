import { attackOutcome, MOVE_TIMING, type AttackMove } from './combatAnim';

/** A cosmetic score for one authoritative attack. Never changes simulation state. */
export function planAttackPresentation(
  event: { hit: boolean; crit: boolean; damage: number },
  options: { move: AttackMove; ranged: boolean; speed: number; reducedMotion: boolean; defenderIsHero: boolean; shielded: boolean; projectileDuration: number },
) {
  const speed = Number.isFinite(options.speed) && options.speed > 0 ? options.speed : 1;
  const timing = MOVE_TIMING[options.move];
  const duration = timing.duration / speed;
  const quick = options.reducedMotion || speed > 2.5;
  return {
    duration,
    swingDelay: quick ? 0 : timing.impactAt * duration * 0.7,
    impactDelay: quick ? 0 : options.ranged ? projectilePresentationDuration(options.projectileDuration, speed, options.reducedMotion) : timing.impactAt * duration,
    outcome: attackOutcome(event, options.defenderIsHero, options.shielded),
  };
}

/** Flight time shares the same accelerated/reduced-motion policy as contact cues. */
export function projectilePresentationDuration(duration: number, speed: number, reducedMotion: boolean): number {
  const safeSpeed = Number.isFinite(speed) && speed > 0 ? speed : 1;
  return reducedMotion || safeSpeed > 2.5 ? 0 : Math.max(0, duration) / safeSpeed;
}
