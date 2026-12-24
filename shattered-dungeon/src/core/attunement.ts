/**
 * Which wands gather charge.
 *
 * Every wand in the pack used to refill at once, so the best plan for all six heroes was the same: carry them all. By
 * floor 10 a hero held six or seven wands and about twenty charges, by floor 25 thirty-six, and both foes and guardians
 * died before they got a turn (docs/descent-1.3.md). Now a hero is attuned to their best one, a cleric to three and a mage to four. The rest
 * keep the charges they were found with: something held back for a bad moment, or sold, or given to a friend.
 *
 * Class foci (the staff, the cloak, the psalter) and artifacts are not wands and always gather. Matches keep the old rule.
 */
import type { Hero, Item } from './types';

export const ATTUNED = { mage: 4, cleric: 3, other: 1 } as const;

type Carrier = Pick<Hero, 'heroClass' | 'inventory'>;

export function attunedLimit(h: Pick<Hero, 'heroClass'>): number {
  return h.heroClass === 'mage' ? ATTUNED.mage : h.heroClass === 'cleric' ? ATTUNED.cleric : ATTUNED.other;
}

/** The wands that gather charge: highest level first, then the ones carried longest (pack order). */
export function attunedWands(h: Carrier): Item[] {
  return h.inventory
    .map((item, at) => ({ item, at }))
    .filter(({ item }) => item.category === 'wand' && Boolean(item.maxCharges))
    .sort((a, b) => b.item.level - a.item.level || a.at - b.at)
    .slice(0, attunedLimit(h))
    .map(({ item }) => item);
}

/** Does this item gather charge in this pack? */
export function gathersCharge(h: Carrier, item: Item): boolean {
  return item.category !== 'wand' || attunedWands(h).includes(item);
}
