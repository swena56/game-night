import { attackOutcome, MOVE_TIMING, type AttackMove } from './combatAnim';

export interface HitStopOptions {
  hit: boolean;
  crit: boolean;
  damage: number;
  maxHp?: number;
  defenderIsHero?: boolean;
  surprise?: boolean;
  isBoss?: boolean;
  isKill?: boolean;
  speed: number;
  reducedMotion: boolean;
}

/**
 * Compute crisp 40–60ms hit-stop duration for heavy crits, boss blows, and surprise/heavy hits.
 * Purely cosmetic: never delays turn input.
 */
export function computeHitStopSec(opts: HitStopOptions): number {
  if (!opts.hit || opts.reducedMotion || !Number.isFinite(opts.speed) || opts.speed > 2.5) return 0;
  const maxHp = opts.maxHp ?? 0;
  const share = maxHp > 0 ? Math.min(1, Math.max(0, opts.damage) / maxHp) : 0;
  if (opts.crit) {
    // 40–60ms hit-stop scaled by impact share
    return Number((0.04 + share * 0.02).toFixed(4));
  }
  if (opts.isBoss && opts.isKill) return 0.06;
  if (opts.defenderIsHero && opts.damage >= Math.max(8, maxHp * 0.18)) return 0.045;
  if (opts.surprise) return 0.04;
  return 0;
}

/** A cosmetic score for one authoritative attack. Never changes simulation state. */
export function planAttackPresentation(
  event: { hit: boolean; crit: boolean; damage: number; surprise?: boolean },
  options: { move: AttackMove; ranged: boolean; speed: number; reducedMotion: boolean; defenderIsHero: boolean; shielded: boolean; projectileDuration: number; maxHp?: number },
) {
  const speed = Number.isFinite(options.speed) && options.speed > 0 ? options.speed : 1;
  const timing = MOVE_TIMING[options.move];
  const duration = timing.duration / speed;
  const quick = options.reducedMotion || speed > 2.5;
  const outcome = attackOutcome(event, options.defenderIsHero, options.shielded);
  return {
    duration,
    swingDelay: quick ? 0 : timing.impactAt * duration * 0.7,
    impactDelay: quick ? 0 : options.ranged ? projectilePresentationDuration(options.projectileDuration, speed, options.reducedMotion) : timing.impactAt * duration,
    outcome,
    hitStopSec: computeHitStopSec({
      hit: outcome === 'hit' || outcome === 'crit',
      crit: outcome === 'crit',
      damage: event.damage,
      maxHp: options.maxHp,
      defenderIsHero: options.defenderIsHero,
      surprise: event.surprise,
      speed,
      reducedMotion: options.reducedMotion,
    }),
  };
}

/** Flight time shares the same accelerated/reduced-motion policy as contact cues. */
export function projectilePresentationDuration(duration: number, speed: number, reducedMotion: boolean): number {
  const safeSpeed = Number.isFinite(speed) && speed > 0 ? speed : 1;
  return reducedMotion || safeSpeed > 2.5 ? 0 : Math.max(0, duration) / safeSpeed;
}
