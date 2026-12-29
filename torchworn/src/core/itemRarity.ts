/**
 * Item rarity (inventory & loot overhaul): six tiers, the affixes each tier can carry, and how loot rolls them.
 *
 * - Common → Mythic. A tier is told apart by colour AND by a shape glyph and a name, so it reads without colour.
 * - Higher tiers change play, not just numbers: Rare and Epic gear carries a conditional property (rings, a charm),
 *   Legendary gear a named signature power, and Mythic gear a signature plus Awakening (it grows +1 for each region
 *   boss you beat while you carry it).
 * - A curse is not a tier. Cursed gear of any tier, rings too, carries a pact on top of what its tier gives: power at a
 *   price. From Rare up, and on rings, the curse is open: you can read the price before you put it on.
 * - Rolls are deterministic per item (seeded by the item id and the floor seed) and never touch the floor's own RNG,
 *   so layouts and enemy placement stay the same for a seed.
 * - Old saves: an item with no `rarity` keeps its stats; `itemRarity` derives a tier from what it already has.
 *
 * Everything here is pure, so the solo engine, co-op engine, bots and UI agree.
 */
import { isSmallGear, wornItems } from './equipment';
import { knob } from './tuning';
import { hashSeed, SeededRNG } from './rng';
import { AFFIX_BY_ID, AFFIX_DEFS, pactOf, type AffixDef, type AffixTier, type GearTheme } from './affixData';
import { ITEM_TEMPLATES } from './content';
import { itemThemes, wornAffixes } from './gearMods';
import type { Hero, Item } from './types';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export const RARITIES: readonly Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

export interface RarityDef {
  id: Rarity;
  name: string;
  rank: number;
  /** text / border colour on the dark UI */
  color: string;
  /** a shape that tells the tier apart without colour */
  glyph: string;
  /** base value multiplier (sale price and salvage follow it) */
  valueMult: number;
  /** what the tier means for play, shown in the item details */
  blurb: string;
}

export const RARITY_DEFS: Record<Rarity, RarityDef> = {
  common: { id: 'common', name: 'Common', rank: 0, color: '#b8b2a7', glyph: '●', valueMult: 1, blurb: 'Plain make. A smith can work a property of your choosing into it.' },
  uncommon: { id: 'uncommon', name: 'Uncommon', rank: 1, color: '#5fd38a', glyph: '▲', valueMult: 1.4, blurb: 'A small, always-on specialty.' },
  rare: { id: 'rare', name: 'Rare', rank: 2, color: '#6aa9ff', glyph: '◆', valueMult: 2, blurb: 'A property that rewards one way of playing.' },
  epic: { id: 'epic', name: 'Epic', rank: 3, color: '#c58cff', glyph: '✦', valueMult: 3, blurb: 'Such a property, an enchantment to play off it, and +1.' },
  legendary: { id: 'legendary', name: 'Legendary', rank: 4, color: '#f5c04a', glyph: '★', valueMult: 4.5, blurb: 'A named power to build around.' },
  mythic: { id: 'mythic', name: 'Mythic', rank: 5, color: '#ff7a59', glyph: '✺', valueMult: 6, blurb: 'A signature power that awakens with each region boss you defeat.' },
};

export function rarityRank(r: Rarity): number {
  return RARITY_DEFS[r].rank;
}

// ---------------------------------------------------------------------------------------------------------------
// Affixes (the table is affixData.ts, what they do gearMods.ts and actions/gear.ts)
// ---------------------------------------------------------------------------------------------------------------

export { AFFIX_BY_ID, AFFIX_DEFS, type AffixDef, type AffixTier } from './affixData';

export const AWAKENING_CAP = 3;
export const ABYSSAL_AWAKENING_CAP = 5;

export function awakeningCap(endless = false): number {
  return endless ? ABYSSAL_AWAKENING_CAP : AWAKENING_CAP;
}

const MYTHIC_TITLES: readonly string[] = ['Ember of the First Torch', 'Heart of the Shattered Crown', 'Dawnforged', 'Worldroot', 'Ashen Oath', 'Lightbringer'];
const LEGENDARY_TRINKET_TITLES: readonly string[] = ['the Wanderer', 'the Deep King', 'the Lantern Saint', 'the Hollow Moon', 'the Last Warden'];

export function hasAffix(item: Item | null | undefined, id: string): boolean {
  return Boolean(item?.affixes?.includes(id));
}

// ---------------------------------------------------------------------------------------------------------------
// Which items have a rarity
// ---------------------------------------------------------------------------------------------------------------

/** Class tools: never rolled, never junk, never bulk-sold. */
export const CLASS_TOOLS: ReadonlySet<string> = new Set(['mages_staff', 'spirit_bow', 'holy_tome', 'cloak_of_shadows']);

export function isArtifact(item: Pick<Item, 'templateId'>): boolean {
  return item.templateId.startsWith('artifact_');
}

/** Weapons, armour, rings, wands and artifacts carry a tier; consumables, keys and gold do not. */
export function hasRarity(item: Pick<Item, 'category' | 'templateId'>): boolean {
  if (item.category === 'weapon' || item.category === 'armor' || item.category === 'ring') return true;
  if (item.category === 'wand' || isSmallGear(item)) return true;
  return isArtifact(item) || CLASS_TOOLS.has(item.templateId);
}

/** Items that roll affixes (weapons and armour), mostly levels (rings and wands), or a property or two and no level (small gear). */
function rollKind(item: Item): 'gear' | 'trinket' | 'worn' | null {
  if (CLASS_TOOLS.has(item.templateId) || isArtifact(item)) return null;
  if (item.category === 'weapon' || item.category === 'armor') return 'gear';
  if (item.category === 'ring' || item.category === 'wand') return 'trinket';
  if (isSmallGear(item)) return 'worn';
  return null;
}

/** An item's tier. Items from before rarity existed get one from what they already carry; their stats are untouched. */
export function itemRarity(item: Item): Rarity {
  if (item.rarity) return item.rarity;
  if (!hasRarity(item)) return 'common';
  if (CLASS_TOOLS.has(item.templateId) || isArtifact(item)) return 'epic';
  if (item.enchant || item.glyph || (item.edges?.length ?? 0) >= 2) return 'rare';
  if (item.level >= 3) return 'rare';
  if (item.level >= 1 || item.edges?.length) return 'uncommon';
  return 'common';
}

// ---------------------------------------------------------------------------------------------------------------
// Rolling
// ---------------------------------------------------------------------------------------------------------------

/** Where loot came from: better sources roll as if deeper. */
export type LootSource = 'floor' | 'chest' | 'shop' | 'reward' | 'vault' | 'elite' | 'champion' | 'boss';

export const SOURCE_LUCK: Record<LootSource, number> = {
  floor: 0,
  chest: 3,
  shop: 2,
  reward: 4,
  vault: 5,
  elite: 6,
  champion: 8,
  boss: 10,
};

/** The lowest tier a source can give. */
export const SOURCE_FLOOR_TIER: Partial<Record<LootSource, Rarity>> = {
  vault: 'uncommon',
  champion: 'rare',
  boss: 'epic',
};

/** Relative weights of each tier at a given luck (depth + source bonus). Tuned in tests/loot_rarity.test.ts. */
export function rarityWeights(luck: number, classic = false): Record<Rarity, number> {
  // competitive matches keep the table they were balanced on
  if (classic) {
    return {
      common: Math.max(8, 62 - 2.2 * luck), uncommon: 28, rare: 8 + 0.9 * luck, epic: Math.max(0, 0.55 * (luck - 4)),
      legendary: Math.max(0, 0.22 * (luck - 9)), mythic: Math.max(0, 0.07 * (luck - 15)),
    };
  }
  return {
    common: Math.max(8, 62 - 2.2 * luck),
    uncommon: 30,
    // economy round 2: a run picked up more Rare and better pieces than Common ones, so none of them were an event
    rare: 7 + 0.55 * luck,
    epic: Math.max(0, 0.38 * (luck - 4)),
    legendary: Math.max(0, 0.16 * (luck - 9)),
    mythic: Math.max(0, 0.07 * (luck - 15)),
  };
}

export function pickRarity(rng: SeededRNG, depth: number, source: LootSource, cap: Rarity = 'mythic', classic = false): Rarity {
  const w = rarityWeights((depth + SOURCE_LUCK[source]) * (classic ? 1 : knob('lootLuck')), classic);
  const floorRank = rarityRank(SOURCE_FLOOR_TIER[source] ?? 'common');
  const capRank = rarityRank(cap);
  const pool = RARITIES.filter((r) => rarityRank(r) >= Math.min(floorRank, capRank) && rarityRank(r) <= capRank);
  const total = pool.reduce((s, r) => s + w[r], 0);
  if (total <= 0) return pool[0];
  let roll = rng.next() * total;
  for (const r of pool) {
    roll -= w[r];
    if (roll < 0) return r;
  }
  return pool[pool.length - 1];
}

function slotOf(item: Item): 'weapon' | 'armor' {
  return item.category === 'armor' ? 'armor' : 'weapon';
}

/** How a roll is made, apart from its tier. */
export interface RollOptions {
  /** Competitive matches: only the properties they have always had, and no pacts or charms. */
  classic?: boolean;
  /** Whose hands it is falling into. Their themes are a little likelier, and what they already wear a lot less so. */
  lean?: Pick<Hero, 'equipment'>;
  /** Properties already lying on this floor (added to here): another copy is a lot less likely. */
  seen?: Set<string>;
}
/** How much a roll leans. Small on purpose: a run should still be able to turn on an unexpected find. */
export const LEAN = { theme: 1.5, worn: 0.25, seen: 0.25 } as const;

function affixPool(item: Item, tier: AffixTier, o: RollOptions = {}): AffixDef[] {
  const slot = item.category === 'ring' ? 'ring' : isSmallGear(item) ? 'worn' : slotOf(item);
  return AFFIX_DEFS.filter(
    (a) => a.tier === tier && (a.slot === slot || (a.slot === 'any' && slot !== 'worn')) && !item.affixes?.includes(a.id) && (a.id !== 'featherweight' || Boolean(item.strReq)) && (!o.classic || a.classic)
  );
}

/** One property from a pool. One draw, whatever is leaning on it. */
function drawAffix(pool: readonly AffixDef[], rng: SeededRNG, o: RollOptions): AffixDef {
  const worn = o.lean ? wornAffixes(o.lean as Hero) : [];
  const themes = o.lean ? wornItems(o.lean).flatMap(itemThemes) : [];
  const w = pool.map((d) => (themes.includes(d.theme) ? LEAN.theme : 1) * (worn.includes(d) ? LEAN.worn : 1) * (o.seen?.has(d.id) ? LEAN.seen : 1));
  let roll = rng.next() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    roll -= w[i];
    if (roll < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function addAffix(item: Item, def: AffixDef): void {
  item.affixes = [...(item.affixes ?? []), def.id];
  def.apply?.(item);
}

/** Give cursed gear its pact (cursed wares, whose tier is set by hand). */
export function sealPact(item: Item, seed: string): void {
  if (!item.cursed || pactOf(item) || !(rollKind(item) === 'gear' || item.category === 'ring')) return;
  addAffix(item, drawAffix(affixPool(item, 'pact'), new SeededRNG(hashSeed(`${seed}|pact|${item.id}`)), {}));
}

/** A curse nobody hides: what it is and what it costs can be read before it is worn. */
function openCurse(item: Item): void {
  item.identified = true;
  item.cursedKnown = true;
  item.level += 1;
}

/** Why a property can't be worked into this, or null. Plain gear only: finer pieces already have a mind of their own. */
export function imbueRefusal(item: Item): string | null {
  if (rollKind(item) !== 'gear' && item.category !== 'ring') return 'Only weapons, armor and rings take a property.';
  if (rarityRank(itemRarity(item)) > 1) return 'It is too fine a piece to be worked like that.';
  if (item.imbued) return 'A property has been worked into it already.';
  return null;
}

/** The property a smith would work into this for a theme, or undefined. Fixed by the item, so what is quoted is what you get. */
export function imbueResult(item: Item, theme: GearTheme): AffixDef | undefined {
  const pool = affixPool(item, item.category === 'ring' ? 'charm' : 'notable').filter((d) => d.theme === theme);
  return pool.length ? new SeededRNG(hashSeed(`${item.id}|imbue|${theme}`)).pick(pool) : undefined;
}

export function imbue(item: Item, theme: GearTheme): AffixDef | undefined {
  const def = imbueRefusal(item) ? undefined : imbueResult(item, theme);
  if (!def) return undefined;
  addAffix(item, def);
  item.imbued = true;
  return def;
}

/** Times one item can have a property changed, by a merchant or at the anvil. */
export const RETUNES = 2;

/** The property a retune would replace: its conditional one, or a minor one if that is all it has. */
export function retuneTarget(item: Item): AffixDef | null {
  const defs = (item.affixes ?? []).map((a) => AFFIX_BY_ID.get(a)).filter((d): d is AffixDef => Boolean(d));
  return defs.find((d) => d.tier === 'notable' || d.tier === 'charm') ?? defs.find((d) => d.tier === 'minor') ?? null;
}

export function retuneRefusal(item: Item, maxRetunes = RETUNES): string | null {
  if (!retuneTarget(item)) return pactOf(item) ? 'A pact can not be reworked.' : 'It has no property to rework.';
  if ((item.retunes ?? 0) >= maxRetunes) return `It has been reworked ${maxRetunes} times and will take no more.`;
  return null;
}

/**
 * Swap one property for another of the same tier; signature powers, pacts and everything else stay. What it becomes is
 * fixed by the item and how often it was reworked, so asking again after a reload gives the same answer.
 */
export function retune(item: Item, maxRetunes = RETUNES): { from: AffixDef; to: AffixDef } | null {
  const from = retuneTarget(item);
  if (!from || retuneRefusal(item, maxRetunes)) return null;
  const pool = affixPool(item, from.tier);
  if (!pool.length) return null;
  const n = item.retunes ?? 0;
  const to = drawAffix(pool, new SeededRNG(hashSeed(`${item.id}|retune|${n}|${from.id}`)), {});
  from.undo?.(item);
  item.affixes = item.affixes!.map((a) => (a === from.id ? to.id : a));
  to.apply?.(item);
  item.retunes = n + 1;
  return { from, to };
}

export const WEAPON_ENCHANTS = ['blazing', 'chilling', 'venomous', 'shocking', 'vampiric', 'lucky'] as const;
export const ARMOR_GLYPHS = ['brimstone', 'swiftness', 'thorns', 'viscosity', 'camouflage'] as const;
const WEAPON_EDGES = ['keen', 'vicious', 'sundering'] as const;
const ARMOR_EDGES = ['warded', 'swift', 'tempered'] as const;

/**
 * Give an item a tier and what comes with it. Does nothing to an item that already has one, or to items that carry no
 * tier. Returns the tier.
 */
export function applyRarity(item: Item, rarity: Rarity, rng: SeededRNG, o: RollOptions = {}): Rarity {
  if (item.rarity) return item.rarity;
  const kind = rollKind(item);
  if (!kind) {
    if (hasRarity(item)) item.rarity = itemRarity(item);
    return item.rarity ?? 'common';
  }
  const pickAffix = (tier: AffixTier) => {
    const pool = affixPool(item, tier, o);
    if (!pool.length) return undefined;
    const def = drawAffix(pool, rng, o);
    addAffix(item, def);
    if (tier !== 'minor') o.seen?.add(def.id);
    return def;
  };
  if (kind === 'worn') {
    // helmets, gloves and boots stop at Epic, and never gain a level, a curse or an enchantment
    if (rarityRank(rarity) > 3) rarity = 'epic';
    item.rarity = rarity;
    item.value = Math.round(item.value * RARITY_DEFS[rarity].valueMult);
    item.cursed = false;
    if (rarity === 'uncommon' || rarity === 'epic') pickAffix('minor');
    if (rarityRank(rarity) >= 2) pickAffix('notable');
    return rarity;
  }
  // trinkets (rings, wands) top out at Legendary
  if (kind === 'trinket' && rarity === 'mythic') rarity = 'legendary';
  item.rarity = rarity;
  const rank = rarityRank(rarity);
  item.value = Math.round(item.value * RARITY_DEFS[rarity].valueMult);
  if (rank >= 2) {
    // Rare and up never sit below +0. A curse on one is open, and pays for itself with a level
    if (item.level < 0) item.level = 0;
    if (item.cursed && !o.classic && item.category !== 'wand') openCurse(item);
    else {
      item.cursed = false;
      item.cursedKnown = item.identified;
    }
  }
  if (kind === 'trinket') {
    const bonus = [0, 1, 1, 2, 3, 3][rank];
    if (!item.cursed || rank >= 2) item.level += bonus;
    if (item.category === 'wand' && item.maxCharges && rank >= 2) {
      item.maxCharges += 1;
      item.charges = item.maxCharges;
    }
    if (rarity === 'legendary') item.title = `${item.name} of ${rng.pick(LEGENDARY_TRINKET_TITLES)}`;
    // a Rare ring was only an Uncommon one in blue
    if (item.category === 'ring' && rank >= 2 && !o.classic) pickAffix('charm');
    if (item.category === 'ring' && item.cursed && !o.classic) {
      if (rank < 2) openCurse(item);
      pickAffix('pact');
    }
    return rarity;
  }

  const slot = slotOf(item);
  if (rank >= 1) pickAffix('minor');
  if (rank >= 2) pickAffix('notable');
  if (rank === 3 || rank === 5) {
    // Epic and Mythic: an enchantment / glyph if it has none, else an edge
    if (slot === 'weapon' && !item.enchant) item.enchant = rng.pick(WEAPON_ENCHANTS);
    else if (slot === 'armor' && !item.glyph) item.glyph = rng.pick(ARMOR_GLYPHS);
    else {
      const edges = (slot === 'weapon' ? WEAPON_EDGES : ARMOR_EDGES).filter((e) => !item.edges?.includes(e));
      if (edges.length) item.edges = [...(item.edges ?? []), rng.pick(edges)];
    }
  }
  if (rank >= 3) item.level += 1;
  if (rank >= 4) {
    const def = pickAffix('signature');
    if (def) item.title = rank === 5 ? rng.pick(MYTHIC_TITLES) : rng.pick(def.titles ?? [def.name]);
  }
  if (rank === 5) {
    pickAffix('notable');
    addAffix(item, AFFIX_BY_ID.get('awakening')!);
    item.level += 1;
  }
  // last, so the rest of the roll is what it was
  if (item.cursed && !o.classic) pickAffix('pact');
  return rarity;
}

/** Roll an item's tier for where it was found. Same item id + seed → same result, without touching any other RNG. */
export function rollLoot(item: Item, depth: number, source: LootSource, seed: number | string, o: RollOptions = {}): Item {
  if (item.rarity || !rollKind(item)) {
    if (!item.rarity && hasRarity(item)) item.rarity = itemRarity(item);
    return item;
  }
  const rng = new SeededRNG((hashSeed(`${seed}|${item.id}|loot`) ^ Math.imul(depth + 1, 0x9e3779b1)) >>> 0);
  // a hand-placed enchantment (statue rooms) means at least Rare
  let r = pickRarity(rng, depth, source, 'mythic', o.classic);
  if ((item.enchant || item.glyph) && rarityRank(r) < 2) r = 'rare';
  applyRarity(item, r, rng, o);
  return item;
}

// ---------------------------------------------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------------------------------------------

/**
 * The name the player sees. Unidentified gear shows only its base name (and its tier, which you can see from the
 * glow); identified gear shows its title or its affix words.
 */
export function rarityName(item: Item, baseName: string, identified: boolean): string {
  if (!identified || !item.affixes?.length) return item.title && identified ? item.title : baseName;
  if (item.title) return item.title;
  const defs = item.affixes.map((a) => AFFIX_BY_ID.get(a)).filter(Boolean) as AffixDef[];
  const notable = defs.find((d) => d.tier === 'notable' || d.tier === 'pact');
  const minor = defs.find((d) => d.tier === 'minor');
  return `${notable?.prefix ? `${notable.prefix} ` : ''}${baseName}${minor?.suffix && !notable ? ` ${minor.suffix}` : ''}`;
}

/**
 * Mythic Awakening: a region boss fell. Every Awakening item the hero carries or wears grows +1 (up to the cap).
 * Returns the items that grew.
 */
export function awakenItems(hero: Pick<Hero, 'inventory' | 'equipment'>, cap = AWAKENING_CAP): Item[] {
  const grown: Item[] = [];
  const all = [...hero.inventory, ...wornItems(hero)];
  for (const it of all) {
    if (!hasAffix(it, 'awakening') || (it.awakened ?? 0) >= cap) continue;
    it.awakened = (it.awakened ?? 0) + 1;
    it.level += 1;
    grown.push(it);
  }
  return grown;
}

/**
 * A region boss's gear drop: a weapon or armour of the region's tier (one above it past floor 10), whichever slot the
 * hero's worn item is weaker in. Seeded by the run seed and depth, so it never shifts the run's RNG.
 */
export function bossGearTemplate(depth: number, hero: Pick<Hero, 'equipment'>, seed: string | number): string {
  const rng = new SeededRNG(hashSeed(`${seed}|boss-gear|${depth}`));
  const tier = Math.max(2, Math.min(5, Math.ceil(depth / 5) + 1));
  const wTier = hero.equipment.weapon?.tier ?? 0;
  const aTier = hero.equipment.armor?.tier ?? 0;
  const cat = wTier < aTier ? 'weapon' : aTier < wTier ? 'armor' : rng.chance(0.5) ? 'weapon' : 'armor';
  const pool = Object.values(ITEM_TEMPLATES).filter((t) => t.category === cat && t.tier === tier && !t.alwaysIdentified && !t.exotic);
  return pool.length ? rng.pick(pool).templateId : cat === 'weapon' ? 'longsword' : 'scale_armor';
}
