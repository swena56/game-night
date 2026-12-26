/**
 * Which wands gather charge.
 *
 * Every wand in the pack used to refill at once, so the best plan for all six heroes was the same: carry them all. By
 * floor 10 a hero held six or seven wands and about twenty charges, by floor 25 thirty-six, and both foes and guardians
 * died before they got a turn (docs/descent-1.3.md). Now a hero is attuned to their best one, a cleric to three and a mage to four. The rest
 * keep the charges they were found with: something held back for a bad moment, or sold, or given to a friend.
 *
 * The player may name the wand instead (#2795): a chosen wand goes before the best, and with every place chosen the one
 * chosen longest ago gives way. Only with no foe awake in sight, so a fight is fought with what was picked before it.
 *
 * Class foci (the staff, the cloak, the psalter) and artifacts are not wands and always gather. Matches keep the old rule.
 */
import type { Enemy, Hero, Item } from './types';

export const ATTUNED = { mage: 4, cleric: 3, other: 1 } as const;

type Carrier = Pick<Hero, 'heroClass' | 'inventory' | 'attuned'>;

export function attunedLimit(h: Pick<Hero, 'heroClass'>): number {
  return h.heroClass === 'mage' ? ATTUNED.mage : h.heroClass === 'cleric' ? ATTUNED.cleric : ATTUNED.other;
}

/** The wands that gather charge: chosen ones, then highest level first, then the ones carried longest (pack order). */
export function attunedWands(h: Carrier): Item[] {
  const chosen = h.attuned ?? [];
  return h.inventory
    .map((item, at) => ({ item, at }))
    .filter(({ item }) => item.category === 'wand' && Boolean(item.maxCharges))
    .sort((a, b) => Number(chosen.includes(b.item.id)) - Number(chosen.includes(a.item.id)) || b.item.level - a.item.level || a.at - b.at)
    .slice(0, attunedLimit(h))
    .map(({ item }) => item);
}

/** Does this item gather charge in this pack? */
export function gathersCharge(h: Carrier, item: Item): boolean {
  return item.category !== 'wand' || attunedWands(h).includes(item);
}

/** Why this wand can't be attuned now, or null. `foes` are the ones in sight. */
export function attuneRefusal(h: Carrier, itemId: string, foes: readonly Pick<Enemy, 'isAlly' | 'aiState'>[]): string | null {
  const wand = h.inventory.find((i) => i.id === itemId);
  if (!wand || wand.category !== 'wand' || !wand.maxCharges) return 'Only a wand you carry can be attuned.';
  if (gathersCharge(h, wand)) return 'You are attuned to that wand already.';
  if (foes.some((e) => !e.isAlly && e.aiState !== 'sleeping')) return 'Not with a foe in sight.';
  return null;
}

/** Attune to this wand; check attuneRefusal first. Newest choice first, never more of them than the class has places. */
export function attuneWand(h: Carrier, itemId: string): void {
  const carried = (h.attuned ?? []).filter((id) => id !== itemId && h.inventory.some((i) => i.id === id));
  h.attuned = [itemId, ...carried].slice(0, attunedLimit(h));
}
