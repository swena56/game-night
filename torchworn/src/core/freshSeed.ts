/**
 * A new run should not look like the last few. Before one begins, the page offers a handful of random seeds and takes
 * the one that shares least with the player's last three: which layouts the guardians' halls have, and which boons are
 * held out at the start. The run is still nothing but its seed, so it can be shared and replayed like any other.
 */
import { ARENA_PLANS, arenaPlan } from './arenaPlans';
import { rollBoonOffer } from './boons';
import { hashSeed } from './rng';

export const RECENT_RUNS = 3;
export const SEED_TRIES = 8;

/** What can be told of a dungeon without building it. */
export function seedTraits(seed: string, maxDepth: number): string[] {
  const out = rollBoonOffer(seed).map((b) => `boon:${b}`);
  for (const d of Object.keys(ARENA_PLANS).map(Number)) {
    if (d <= maxDepth) out.push(`hall:${d}:${JSON.stringify(arenaPlan(d, (hashSeed(seed) ^ hashSeed(`floor-${d}`)) >>> 0))}`);
  }
  return out;
}

export function freshSeed(make: () => string, recent: readonly string[], maxDepth: number): string {
  const seen = new Map<string, number>();
  // the last run weighs most
  recent.slice(0, RECENT_RUNS).forEach((s, i) => { for (const t of seedTraits(s, maxDepth)) seen.set(t, (seen.get(t) ?? 0) + RECENT_RUNS - i); });
  let best = make();
  if (!seen.size) return best;
  const cost = (s: string) => seedTraits(s, maxDepth).reduce((n, t) => n + (seen.get(t) ?? 0), 0);
  let low = cost(best);
  for (let i = 1; i < SEED_TRIES && low > 0; i++) {
    const s = make();
    const c = cost(s);
    if (c < low) { best = s; low = c; }
  }
  return best;
}
