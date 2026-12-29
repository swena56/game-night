/**
 * What the two heroes who fight at arm's length bring to it: the Vanguard's Aegis Sigil and the Lampbearer's light.
 *
 * The Sigil: how much it holds, and how fast it knits back.
 *
 * It held about ten points on every floor and got one back in twelve turns, so by the Underhold, where one blow is worth
 * three times that, the hero who is meant to stand at the front stood there with nothing (docs/descent-1.3.md). Now it grows
 * with the hero, and mends by a share of itself, so a full Sigil is always about as many turns away.
 *
 * Both classes were promised strength in melee ("melee mastery", "radiant strikes") and had none outside one path each: with
 * the same spear the nimblest hero did 25 a swing, a Vanguard 14 and a Lampbearer 15. A pack of wands used to hide it.
 * Duels and other matches keep the old numbers.
 */
import { ownTalent } from './content';
import { effectiveStance } from './light';
import type { Hero } from './types';

/** The Sigil gains this much for each hero level past the first. */
export const SIGIL_PER_LEVEL = 1;
/** An empty Sigil is whole again after this many mending beats (12 turns each; Ember Oath halves that). */
export const SIGIL_BEATS = 6;

type Bearer = Pick<Hero, 'heroClass' | 'talents' | 'level' | 'equipment' | 'maxShield'>;

export function sigilHolds(h: Bearer, match = false): number {
  const armor = h.equipment.armor;
  if (!armor?.hasSeal) return 0;
  return 4 + (armor.tier ?? 1) + armor.level + ownTalent(h as Hero, 'warrior', 'iron_will') * 2 + (match ? 0 : Math.floor((h.level - 1) * SIGIL_PER_LEVEL));
}

/** What one beat gives back. */
export function sigilKnits(h: Pick<Hero, 'maxShield'>, match = false): number {
  return match ? 1 : Math.max(1, Math.round(h.maxShield / SIGIL_BEATS));
}

/** While the Sigil holds anything at all, a Vanguard's blows land this much harder: a reason to step back and let it knit. */
export const SIGIL_MIGHT = 1.25;

export function sigilMight(h: Pick<Hero, 'heroClass' | 'shield' | 'equipment'>): number {
  return h.heroClass === 'warrior' && h.shield > 0 && h.equipment.armor?.hasSeal ? SIGIL_MIGHT : 1;
}

/** What a Bright torch adds to each of a Lampbearer's blows. It costs oil, and it is seen from further off. */
export function radiantBlow(h: Hero): number {
  return h.heroClass === 'cleric' && effectiveStance(h) === 'bright' ? 2 + Math.floor(h.level / 3) : 0;
}
