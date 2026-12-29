/**
 * Putting gear on and taking it off: one set of rules for solo, co-op and the bots. No turns, logs or events here; the
 * engines spend and tell. The slots themselves are equipment.ts.
 */
import { isSmallGear, isTrinket, slotsFor, wornItems, wornRing, type WornSlot } from '../equipment';
import { heldByCurse } from '../gearMods';
import { itemRarity, rarityRank } from '../itemRarity';
import type { Hero, Item } from '../types';

export type WearResult =
  | { ok: true; item: Item; slot: WornSlot; off: Item | null; /** the Aegis Sigil went over to the new armor */ sigil: boolean }
  | { ok: false; why: 'nowhere' }
  | { ok: false; why: 'cursed'; held: Item };

/** Of two worn pieces, the one to give up first: the less rare, then the lower level. */
const worth = (it: Item): number => rarityRank(itemRarity(it)) * 100 + it.level;

/**
 * The slot an item goes in: the one asked for if it fits there, else where a copy of it is already worn (two count
 * once), else an empty one, else the lesser of the pieces that can come off. Undefined when it can't be worn.
 */
export function slotFor(hero: Hero, item: Item, asked?: WornSlot): WornSlot | undefined {
  const slots = slotsFor(item, hero.threeSlots);
  if (asked) return slots.includes(asked) ? asked : undefined;
  if (slots.length < 2) return slots[0];
  const at = (s: WornSlot) => hero.equipment[s] ?? null;
  const copy = slots.find((s) => at(s)?.templateId === item.templateId && !heldByCurse(hero, at(s)));
  if (copy) return copy;
  const empty = slots.find((s) => !at(s));
  if (empty) return empty;
  const free = slots.filter((s) => !heldByCurse(hero, at(s)));
  return (free.length ? free : slots).reduce((a, b) => (worth(at(b)!) < worth(at(a)!) ? b : a), (free[0] ?? slots[0]));
}

/** Put a carried item on. What was there goes into the pack, whatever the pack holds. */
export function putOn(hero: Hero, itemId: string, asked: WornSlot | undefined, stow: (item: Item) => void): WearResult {
  const idx = hero.inventory.findIndex((i) => i.id === itemId);
  const item = hero.inventory[idx];
  const slot = item && slotFor(hero, item, asked);
  if (!slot) return { ok: false, why: 'nowhere' };
  const off = hero.equipment[slot] ?? null;
  if (off && heldByCurse(hero, off)) {
    off.cursedKnown = true;
    return { ok: false, why: 'cursed', held: off };
  }
  const sigil = slot === 'armor' && Boolean(off?.hasSeal);
  if (sigil) {
    off!.hasSeal = false;
    item.hasSeal = true;
    // the sigil carries up to +1 with it
    if (item.level === 0 && off!.level > 0) item.level = 1;
  }
  hero.inventory.splice(idx, 1);
  if (off) stow(off);
  hero.equipment[slot] = item;
  item.cursedKnown = true;
  return { ok: true, item, slot, off, sigil };
}

export function takeOff(hero: Hero, slot: WornSlot): { ok: true; item: Item } | { ok: false; why: 'nowhere' } | { ok: false; why: 'cursed'; held: Item } {
  const item = hero.equipment[slot];
  if (!item) return { ok: false, why: 'nowhere' };
  if (heldByCurse(hero, item)) {
    item.cursedKnown = true;
    return { ok: false, why: 'cursed', held: item };
  }
  hero.equipment[slot] = null;
  hero.inventory.push(item);
  return { ok: true, item };
}

// ---------------------------------------------------------------------------------------------------------------
// Rings make themselves known
// ---------------------------------------------------------------------------------------------------------------

export const RING_KNOWN_AFTER = 15;

/** Once a turn: count each unidentified worn ring, and return the ones that have just become known. */
export function wearRings(hero: Hero): Item[] {
  return [hero.equipment.ring, hero.equipment.ring2].filter((r): r is Item => {
    if (!r || r.identified) return false;
    r.wornTurns = (r.wornTurns ?? 0) + 1;
    if (r.wornTurns < RING_KNOWN_AFTER) return false;
    r.identified = true;
    r.wornTurns = undefined;
    return true;
  });
}

// ---------------------------------------------------------------------------------------------------------------
// What a test player wears
// ---------------------------------------------------------------------------------------------------------------

const trinketWorth = (it: Item): number => rarityRank(itemRarity(it)) * 10000 + it.value;

/** Would this carried ring, trinket or piece of small gear be an easy yes? Weapons and armor are weighed by the bot itself. */
export function wantsToWear(hero: Hero, item: Item): boolean {
  if (item.cursed && item.cursedKnown) return false;
  const slots = slotsFor(item, hero.threeSlots);
  if (!slots.length || item.category === 'weapon' || item.category === 'armor') return false;
  const worn = slots.map((s) => hero.equipment[s]).filter((i): i is Item => Boolean(i));
  const copy = item.category === 'ring' ? wornRing(hero, item.templateId) : worn.find((i) => i.templateId === item.templateId);
  if (copy) return item.level > copy.level && item.identified && !heldByCurse(hero, copy);
  if (worn.length < slots.length) return true;
  if (isTrinket(item)) return worn.some((i) => trinketWorth(item) > trinketWorth(i));
  return isSmallGear(item) && worth(item) > worth(worn[0]);
}

export interface BotWearRules {
  /** how good a weapon or armor is, to this bot */
  score: (item: Item) => number;
  /** leave alone what the hero is not strong enough for */
  needStrength?: boolean;
}

/** The next thing in the pack a bot should put on, or undefined when it already wears its best. */
export function bestToWear(hero: Hero, rules: BotWearRules): Item | undefined {
  for (const cat of ['weapon', 'armor'] as const) {
    const now = hero.equipment[cat];
    if (now && heldByCurse(hero, now)) continue;
    const floor = now ? rules.score(now) : -1;
    let best: Item | undefined;
    for (const i of hero.inventory) {
      if (i.category !== cat || (i.cursed && i.cursedKnown) || (rules.needStrength && (i.strReq ?? 10) > hero.strength)) continue;
      if (rules.score(i) > (best ? rules.score(best) : floor + 0.5)) best = i;
    }
    if (best) return best;
  }
  const rest = hero.inventory.filter((i) => wantsToWear(hero, i));
  return rest.length ? rest.reduce((a, b) => (isTrinket(a) && isTrinket(b) && trinketWorth(b) > trinketWorth(a) ? b : a)) : undefined;
}

/** The slot a bot names for a trinket: the plainer of the two when both are taken. Undefined leaves it to slotFor. */
export function trinketSlot(hero: Hero, item: Item): WornSlot | undefined {
  const { trinket, trinket2 } = hero.equipment;
  if (!isTrinket(item) || !trinket || !trinket2) return undefined;
  return trinketWorth(trinket2) < trinketWorth(trinket) ? 'trinket2' : 'trinket';
}

// ---------------------------------------------------------------------------------------------------------------
// Saves from before 1.5
// ---------------------------------------------------------------------------------------------------------------

/** Artifacts used to work from the pack: the two best go on, so a run in progress keeps most of what it had. */
export function dressOldSave(hero: Hero): void {
  if (hero.ringEquipTurns && hero.equipment.ring && !hero.equipment.ring.identified) hero.equipment.ring.wornTurns = hero.ringEquipTurns;
  hero.ringEquipTurns = undefined;
  if (hero.threeSlots) return;
  const carried = hero.inventory.filter(isTrinket).sort((a, b) => trinketWorth(b) - trinketWorth(a));
  for (const it of carried) {
    if (hero.equipment.trinket && hero.equipment.trinket2) break;
    if (wornItems(hero).some((w) => w.templateId === it.templateId)) continue;
    putOn(hero, it.id, undefined, (o) => hero.inventory.push(o));
  }
}

