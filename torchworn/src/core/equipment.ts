/**
 * What a hero can wear, and where. Nothing else lists the slots: solo, co-op, the bots and the screens all ask here.
 *
 *   - nine slots: weapon, armor, helmet, gloves, boots, two rings, two trinkets
 *   - two copies of the same ring or trinket count once, the stronger one (`wornRing`, `workingArtifact`)
 *   - an artifact with a lasting or charged power is a trinket: it works while worn, not from the pack. Things that are
 *     used up (the Petition Seal, the Insulator) and class tools still work from the pack
 *   - a competitive match keeps the three slots it was tuned for, and artifacts that work from the pack (`threeSlots`)
 *
 * Putting things on and taking them off is actions/wear.ts.
 */
import { LEGENDARY_DEFS } from './legendaryData';
import { WORN_ITEMS } from './wornItems';
import type { Hero, HeroEquipment, Item, ItemCategory } from './types';

export const SLOTS = ['weapon', 'armor', 'head', 'hands', 'feet', 'ring', 'ring2', 'trinket', 'trinket2'] as const;
export type WornSlot = (typeof SLOTS)[number];

export const SLOT_NAMES: Readonly<Record<WornSlot, string>> = {
  weapon: 'Weapon', armor: 'Armor', head: 'Head', hands: 'Hands', feet: 'Feet', ring: 'Ring', ring2: 'Ring', trinket: 'Trinket', trinket2: 'Trinket',
};

export function isWornSlot(x: unknown): x is WornSlot {
  return typeof x === 'string' && (SLOTS as readonly string[]).includes(x);
}

/** Artifacts that work while worn. */
export const TRINKETS: ReadonlySet<string> = new Set<string>([
  ...LEGENDARY_DEFS.map((d) => d.id),
  'artifact_chains', 'artifact_hourglass', 'artifact_chalice', 'artifact_horn', 'artifact_bell', 'artifact_lantern', 'artifact_censer',
  'artifact_tidestone', 'artifact_dusk_mirror', 'artifact_votive', 'artifact_drain_lantern', 'artifact_turnkey_buckler',
  ...WORN_ITEMS.filter((d) => d.category === 'misc').map((d) => d.id),
]);

type Dressed = { equipment?: Partial<HeroEquipment> | null };
type Kitted = Dressed & { inventory?: Item[]; threeSlots?: boolean };

const OWN_SLOT: Partial<Record<ItemCategory, readonly WornSlot[]>> = {
  weapon: ['weapon'], armor: ['armor'], head: ['head'], hands: ['hands'], feet: ['feet'], ring: ['ring', 'ring2'],
};
const NOWHERE: readonly WornSlot[] = [];
const TRINKET_SLOTS: readonly WornSlot[] = ['trinket', 'trinket2'];
const OLD_THREE: ReadonlySet<WornSlot> = new Set<WornSlot>(['weapon', 'armor', 'ring']);

export function isTrinket(item: Pick<Item, 'templateId'>): boolean {
  return TRINKETS.has(item.templateId);
}

/** Every slot this item could go in, first choice first; none when it isn't worn. */
export function slotsFor(item: Pick<Item, 'templateId' | 'category'>, threeSlots = false): readonly WornSlot[] {
  const all = isTrinket(item) ? TRINKET_SLOTS : OWN_SLOT[item.category] ?? NOWHERE;
  return threeSlots ? all.filter((s) => OLD_THREE.has(s)) : all;
}

export function isWearable(item: Pick<Item, 'templateId' | 'category'>): boolean {
  return slotsFor(item).length > 0;
}

/** Helmets, gloves and boots: one plain effect, no level, no curse. */
export function isSmallGear(item: Pick<Item, 'category'>): boolean {
  return item.category === 'head' || item.category === 'hands' || item.category === 'feet';
}

/** What to call a piece in a sentence: "your helmet", "your gloves". */
export function pieceWord(item: Pick<Item, 'templateId' | 'category'>): string {
  const words: Partial<Record<ItemCategory, string>> = { head: 'helmet', hands: 'gloves', feet: 'boots' };
  return isTrinket(item) ? 'trinket' : words[item.category] ?? item.category;
}

/** What is worn, in slot order. */
export function wornItems(hero: Dressed): Item[] {
  const e = hero.equipment;
  const out: Item[] = [];
  if (e) for (const s of SLOTS) { const it = e[s]; if (it) out.push(it); }
  return out;
}

/** The slot an item is worn in, by id. */
export function slotOf(hero: Dressed, itemId: string | null | undefined): WornSlot | undefined {
  return itemId ? SLOTS.find((s) => hero.equipment?.[s]?.id === itemId) : undefined;
}

/** An item the hero has, worn or carried. */
export function ownItem(hero: Kitted, itemId: string | null | undefined): Item | undefined {
  if (!itemId) return undefined;
  return wornItems(hero).find((i) => i.id === itemId) ?? hero.inventory?.find((i) => i.id === itemId);
}

/** The worn ring of this kind; of two copies the stronger, and only that one counts. */
export function wornRing(hero: Dressed, templateId: string): Item | undefined {
  const a = hero.equipment?.ring?.templateId === templateId ? hero.equipment.ring : undefined;
  const b = hero.equipment?.ring2?.templateId === templateId ? hero.equipment.ring2 : undefined;
  return a && b ? (b.level > a.level ? b : a) : a ?? b;
}

/** The artifacts at work: the worn ones, or in a match the carried ones. */
export function workingArtifacts(hero: Kitted | null | undefined): Item[] {
  if (!hero) return [];
  if (hero.threeSlots) return (hero.inventory ?? []).filter(isTrinket);
  return [hero.equipment?.trinket, hero.equipment?.trinket2].filter((i): i is Item => Boolean(i));
}

export function workingArtifact(hero: Kitted | null | undefined, templateId: string): Item | undefined {
  return workingArtifacts(hero).find((i) => i.templateId === templateId);
}

/** Everything that may gather charge: worn pieces, then what is in the pack and works from there. */
export function chargeable(hero: Pick<Hero, 'equipment' | 'inventory' | 'threeSlots'>): Item[] {
  return [
    ...wornItems(hero).filter((i) => i.maxCharges),
    ...hero.inventory.filter((i) => i.maxCharges && i.templateId !== 'spirit_bow' && (hero.threeSlots || !isTrinket(i))),
  ];
}
