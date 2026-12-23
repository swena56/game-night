import type { DungeonFloor } from './types';

/**
 * How much tougher ordinary foes grow from floor 11 on (docs/balance-report.md, 2026-12-23). Merchants let a hero reach
 * the lower regions with about a quarter more gear strength than before, and foes never grew to match. It takes both: health
 * or damage alone barely moves the win rate, because a hero rests back to full between fights.
 * Bosses, allies and competitive matches keep their own numbers.
 */
export const LATE_FOES: { fromDepth: number; hp: number; dmg: number }[] = [
  { fromDepth: 21, hp: 1.4, dmg: 1.4 },
  { fromDepth: 16, hp: 1.4, dmg: 1.4 },
  { fromDepth: 11, hp: 1.4, dmg: 1.2 },
];

export function lateFoeStep(depth: number): { hp: number; dmg: number } {
  return LATE_FOES.find((s) => depth >= s.fromDepth) ?? { hp: 1, dmg: 1 };
}

/** Call once, while a floor is being made. */
export function toughenLateFoes(floor: DungeonFloor, depth: number): void {
  const { hp } = lateFoeStep(depth);
  if (hp === 1) return;
  for (const e of floor.enemies) if (!e.isBoss && !e.isAlly) e.hp = e.maxHp = Math.round(e.maxHp * hp);
}
