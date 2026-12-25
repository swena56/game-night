/**
 * Where Echoes of the Depths turns up. Never more loot: a regional find takes the place of another of its own kind
 * (gear only of the same tier), and a merchant's own piece takes the place of an ordinary ware. Both draw from their
 * own seeded stream, so the layout, foes and other loot of a seed are what they were. Matches see none of it.
 *
 * Never swapped away: healing, strength, upgrades, identify and remove curse, Sunmoss, plain food and oil, anything
 * enchanted, a quest's, or one of a kind.
 */
import { createItemFromTemplate, ITEM_TEMPLATES } from './content';
import { EXPANSION_BY_ID, EXPANSION_ITEMS, type ExpansionItem } from './expansionItems';
import type { MerchantKind } from './economy';
import { hashSeed, SeededRNG } from './rng';
import type { DungeonFloor, Item, RegionId } from './types';

/** Of each thing that can be swapped, the share that is. */
export const SWAP_SHARE = { weapon: 0.45, armor: 0.42, ring: 0.3, wand: 0.2, thrown: 0.35, seed: 0.28, fuel: 0.45, artifact: 0.2 } as const;
type Swappable = keyof typeof SWAP_SHARE | 'potion' | 'scroll';

/**
 * Draughts and scrolls go kind for kind: in its own regions the new one is found instead of the old one nearest to it,
 * always, so a pack holds as many kinds (and slots) as before. The old kind is still found elsewhere, and sold. Never one
 * a floor is built around: Levitation crosses to a chasm vault and Liquid Flame burns through a barricade.
 */
export const STANDS_IN: Readonly<Record<string, string>> = {
  potion_undertow: 'potion_purification',
  potion_dusk: 'potion_invisibility',
  potion_stoneblood: 'potion_haste',
  potion_lanternwine: 'potion_purification',
  scroll_stillness: 'scroll_lullaby',
  scroll_way_back: 'scroll_terror',
};

/** What gives way, by kind. Gear goes by tier instead. */
const GIVES_WAY: Partial<Record<Swappable, ReadonlySet<string>>> = {
  ring: new Set(['ring_might', 'ring_haste', 'ring_furor', 'ring_evasion', 'ring_accuracy', 'ring_regeneration', 'ring_wealth', 'ring_sharpshooting', 'ring_energy']),
  wand: new Set(['wand_magic_missile', 'wand_fireblast', 'wand_frost', 'wand_lightning', 'wand_corruption', 'wand_blast_wave', 'wand_regrowth', 'wand_warding', 'wand_disintegration']),
  thrown: new Set(['throwing_knife', 'fishing_spear', 'throwing_bola', 'smoke_bomb', 'caltrops']),
  seed: new Set(['seed_earthroot', 'seed_firebloom', 'seed_icecap', 'seed_dreamleaf', 'seed_swiftthistle', 'seed_sorrowmoss']),
  fuel: new Set(['oil_brimstone', 'oil_frostwick', 'oil_lumen']),
  artifact: new Set(['artifact_chains', 'artifact_hourglass', 'artifact_chalice', 'artifact_horn', 'artifact_bell', 'artifact_lantern', 'artifact_censer']),
};

const kindOf = (t: { category: string; id?: string; templateId?: string }): Swappable | null => {
  const id = t.id && EXPANSION_BY_ID.has(t.id) ? t.id : t.templateId ?? '';
  if (id.startsWith('artifact_')) return 'artifact';
  return t.category in SWAP_SHARE || t.category === 'potion' || t.category === 'scroll' ? (t.category as Swappable) : null;
};

/** What this region has of one kind. */
export function regionalPool(region: RegionId, kind: Swappable, tier?: number): ExpansionItem[] {
  return EXPANSION_ITEMS.filter((d) => d.regions.includes(region) && kindOf(d) === kind && (kind !== 'weapon' && kind !== 'armor' ? true : d.tier === tier));
}

/** The item that turns up in place of this one, or the same one back. */
export function regionalSwap(item: Item, region: RegionId, rng: SeededRNG): Item {
  const kind = kindOf(item);
  if (!kind || item.questId || item.enchant || item.glyph || item.rarity || EXPANSION_BY_ID.has(item.templateId)) return item;
  if (kind === 'potion' || kind === 'scroll') {
    const to = regionalPool(region, kind).find((d) => STANDS_IN[d.id] === item.templateId);
    return to ? createItemFromTemplate(to.id, item.id, { quantity: item.quantity }) : item;
  }
  const gear = kind === 'weapon' || kind === 'armor';
  if (gear ? ITEM_TEMPLATES[item.templateId]?.alwaysIdentified : !GIVES_WAY[kind]?.has(item.templateId)) return item;
  const pool = regionalPool(region, kind, item.tier);
  if (!pool.length || !rng.chance(SWAP_SHARE[kind])) return item;
  const d = rng.pick(pool);
  const worn = gear || kind === 'ring';
  return createItemFromTemplate(d.id, item.id, {
    level: item.level,
    cursed: item.cursed,
    // two knives are not two firepots
    quantity: d.dmg && !gear ? item.quantity : 1,
    ...(worn ? { identified: item.identified } : {}),
  });
}

/** Run over a finished floor, before its loot rolls rarity. */
export function placeRegionalFinds(floor: DungeonFloor, floorSeed: number): void {
  if (floor.depth < 2) return;
  const rng = new SeededRNG(hashSeed(`${floorSeed}|echoes`));
  for (const g of floor.groundItems) g.item = regionalSwap(g.item, floor.region, rng);
  for (const c of floor.chests) c.items = c.items.map((it) => regionalSwap(it, floor.region, rng));
  for (const e of floor.enemies) if (e.carriedItems) e.carriedItems = e.carriedItems.map((it) => regionalSwap(it, floor.region, rng));
}

// ---- merchants ----------------------------------------------------------------------------------------------------

/** Wares a merchant always keeps: what a hero counts on finding, and what is priced as a decision of its own. */
const KEPT: ReadonlySet<string> = new Set([
  'scroll_upgrade', 'scroll_enchantment', 'potion_strength', 'potion_healing', 'pack_strap', 'keepers_charm', 'vigil_candle', 'wick_cordial', 'stillglass_ward', 'lampblack_salt', 'scroll_magic_mapping',
]);

/** Chance of a first and a second piece of their own on the tables. */
export const OWN_WARE = [0.8, 0.45] as const;

/** What this merchant has of their own at this depth. */
export function merchantPool(kind: MerchantKind, depth: number): ExpansionItem[] {
  const top = Math.max(2, Math.min(5, Math.ceil(depth / 5) + 1));
  return EXPANSION_ITEMS.filter((d) => d.sold.includes(kind) && kindOf(d) !== 'artifact' && (!d.tier || d.category === 'thrown' || (d.tier <= top && d.tier >= top - 1)));
}

/** Put a merchant's own pieces on the table in place of ordinary wares; the number of wares stays the same. */
export function ownWares<W extends { tpl: string; quantity?: number; pact?: boolean }>(goods: W[], kind: MerchantKind, depth: number, rng: SeededRNG): W[] {
  const out = [...goods];
  const pool = merchantPool(kind, depth);
  for (const chance of OWN_WARE) {
    if (!pool.length || !rng.chance(chance)) break;
    const d = pool.splice(rng.int(0, pool.length - 1), 1)[0];
    const open = out.map((w, i) => ({ w, i })).filter(({ w }) => !w.pact && !KEPT.has(w.tpl) && !EXPANSION_BY_ID.has(w.tpl));
    // like for like when there is any, so an armorer does not lose the last blade to a net
    const like = open.filter(({ w }) => ITEM_TEMPLATES[w.tpl].category === d.category);
    const at = like[0] ?? open[open.length - 1];
    if (!at) break;
    out[at.i] = { ...at.w, tpl: d.id, quantity: d.category === 'thrown' ? 2 : undefined };
  }
  return out;
}

/** A charged artifact of this set, for a showpiece table that is about to hold an artifact; undefined for the usual ones. */
export function ownArtifact(kind: MerchantKind, rng: SeededRNG): string | undefined {
  const pool = EXPANSION_ITEMS.filter((d) => d.sold.includes(kind) && kindOf(d) === 'artifact');
  return pool.length && rng.chance(0.4) ? rng.pick(pool).id : undefined;
}
