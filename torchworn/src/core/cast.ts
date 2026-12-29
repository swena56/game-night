/**
 * Each run draws a cast (roadmap TW-404).
 *
 * Nearly every creature of a region used to turn up in every full run, so the fifth run looked like the first. Now the run's
 * seed leaves about a quarter of each region's creatures at home, and the set pieces built round them stay away too.
 *
 * Only the run's seed decides: a shared seed, a daily or a replay gives everyone the same cast. Matches use the full tables.
 */
import { SeededRNG, hashSeed } from './rng';
import type { EnemyKind, RegionId } from './types';

/** The share of a region's kinds that sit a run out. */
export const CAST_OUT = 0.25;
/** A floor keeps at least this many kinds, or all it had if that was fewer. */
export const MIN_FLOOR_KINDS = 4;

type Table = { item: EnemyKind; weight: number }[];

/** The lessons of floors 1 and 2 are taught by these two (companies.ts), so every run has them. */
export const LESSON_KINDS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['rat', 'gnoll']);

/** The kinds that stay away from `region` in the run with this seed. `tables` are the region's five spawn tables. */
export function castOut(runSeed: string, region: RegionId, tables: readonly Table[]): Set<EnemyKind> {
  const perFloor = tables.map((t) => t.filter((e) => e.weight > 0).map((e) => e.item));
  const kinds = [...new Set(perFloor.flat())];
  const rng = new SeededRNG(hashSeed(`${runSeed}|cast|${region}`));
  rng.shuffle(kinds);
  const want = Math.round(kinds.length * CAST_OUT);
  const out = new Set<EnemyKind>();
  for (const kind of kinds) {
    if (out.size >= want) break;
    if (LESSON_KINDS.has(kind)) continue;
    const fits = perFloor.every((floor) => !floor.includes(kind) || floor.filter((k) => k !== kind && !out.has(k)).length >= Math.min(MIN_FLOOR_KINDS, floor.length));
    if (fits) out.add(kind);
  }
  return out;
}
