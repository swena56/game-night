/**
 * Two numbers that say whether a seed still means what it did.
 *
 * - `GENERATION` goes up when the same seed no longer gives the same floors.
 * - `RULESET` goes up when the same floors no longer play the same: creatures, items, omens, what things do.
 *
 * They travel with a run's config, its record and its run code, so nothing has to claim that a run from another version
 * can be had again. Neither changes what the engine does. tests/run_code.test.ts holds a fingerprint of each and fails
 * when one has moved without its number: raise the number, then put the new fingerprint in the test.
 */
export const GENERATION = 8;
export const RULESET = 11;

export interface MadeWith {
  gen?: number;
  rules?: number;
}

export const madeNow = (): Required<MadeWith> => ({ gen: GENERATION, rules: RULESET });

/** What differs between where a run or a code came from and this version; null when nothing does. */
export function versionGap(m: MadeWith): 'floors' | 'rules' | 'unknown' | null {
  if (m.gen === undefined) return 'unknown';
  if (m.gen !== GENERATION) return 'floors';
  return m.rules === RULESET ? null : 'rules';
}

/** The same, as a sentence for the player. */
export function versionNote(m: MadeWith): string | null {
  switch (versionGap(m)) {
    case 'floors': return 'From another version of the game: this seed now builds a different dungeon.';
    case 'rules': return 'From another version of the game: the same floors, but some rules have changed since.';
    case 'unknown': return 'From before versions were noted: the dungeon may not be the one it was.';
    default: return null;
  }
}
