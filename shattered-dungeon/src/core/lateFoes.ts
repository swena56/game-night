import { knob } from './tuning';
import type { DungeonFloor, EnemyKind } from './types';

/**
 * How much tougher ordinary foes are than their templates (docs/balance-report.md, docs/simulation-qa-findings.md).
 * Merchants let a hero reach the lower regions with about a quarter more gear strength than before, and foes never grew
 * to match. It takes both: health or damage alone barely moves the win rate, because a hero rests back to full between fights.
 * Floors 4-15 were the soft part: of 192 capable simulated runs only 18 died in the first fifteen floors, and the whole
 * difficulty waited on floor 16. The first two stay as they are, for learning on.
 * 1.3 first eased these steps, and full runs went from 22% won to 39%: fair warnings, creatures arriving a few at a time and
 * marked heavy blows had already taken the unfair part out. So they stand as they were, the last a touch higher (docs/descent-1.3.md).
 * 1.10: a whole floor from 1 to 5 cost a capable hero 4 to 9 health, for its foes died in two blows, four in five without
 * striking once, and armour turned most of what landed. Then the prison's two heavies cost 60. So floors 3 to 5 take a larger step than
 * the prison does (their creatures are lighter to begin with), and the heavies come up to theirs by floor 10.
 * Bosses, allies and competitive matches keep their own numbers.
 */
export const LATE_FOES: { fromDepth: number; hp: number; dmg: number }[] = [
  { fromDepth: 21, hp: 1.6, dmg: 1.65 },
  { fromDepth: 16, hp: 1.55, dmg: 1.55 },
  { fromDepth: 11, hp: 1.8, dmg: 1.85 },
  { fromDepth: 6, hp: 1.55, dmg: 1.65 },
  { fromDepth: 4, hp: 1.7, dmg: 1.8 },
  { fromDepth: 3, hp: 1.35, dmg: 1.4 },
];

/** The Gaol Bulwark and the Prison Guard on the way into the prison: they live long enough to land every blow they have. */
const HEAVY_STEPS: { fromDepth: number; hp: number; dmg: number }[] = [
  { fromDepth: 8, hp: 1.4, dmg: 1.5 },
  { fromDepth: 4, hp: 1.25, dmg: 1.35 },
];
export const HEAVIES: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['prison_guard', 'gaol_bulwark']);

/** A ten-floor run is over before the curve bites: capable simulated heroes won 47 of 48 (docs/simulation-qa-findings.md). Its floors count for more. */
const SHORT_RUN_PACE = 1.6;

/** The depth a floor's foes are judged by: its own, or further on in a short run. */
export function foeDepth(floor: Pick<DungeonFloor, 'depth' | 'foeDepth'>): number {
  return floor.foeDepth ?? floor.depth;
}

export function lateFoeStep(depth: number, kind?: EnemyKind): { hp: number; dmg: number } {
  if (depth >= 4 && depth < 10 && kind && HEAVIES.has(kind)) return HEAVY_STEPS.find((x) => depth >= x.fromDepth)!;
  const s = LATE_FOES.find((x) => depth >= x.fromDepth) ?? { hp: 1, dmg: 1 };
  if (depth < 16 || depth > 20) return s;
  return { hp: 1 + (s.hp - 1) * knob('lateHealth'), dmg: 1 + (s.dmg - 1) * knob('lateDamage') };
}

/** Call once, while a floor is being made. */
export function toughenLateFoes(floor: DungeonFloor, depth: number, maxDepth = 25): void {
  if (maxDepth < 25) floor.foeDepth = Math.min(25, Math.round(depth * SHORT_RUN_PACE));
  for (const e of floor.enemies) if (!e.isBoss && !e.isAlly) e.hp = e.maxHp = Math.round(e.maxHp * lateFoeStep(foeDepth(floor), e.kind).hp * knob('foeHealth'));
}
