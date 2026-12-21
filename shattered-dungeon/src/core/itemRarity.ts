/**
 * Item rarity (inventory & loot overhaul): six tiers, the affixes each tier can carry, and how loot rolls them.
 *
 * - Common → Mythic. A tier is told apart by colour AND by a shape glyph and a name, so it reads without colour.
 * - Higher tiers change play, not just numbers: Rare and Epic gear carries a notable affix (a combat rule read by
 *   shared combat code), Legendary gear a named signature power, and Mythic gear a signature plus Awakening (it grows
 *   +1 for each region boss you beat while you carry it).
 * - Rolls are deterministic per item (seeded by the item id and the floor seed) and never touch the floor's own RNG,
 *   so layouts and enemy placement stay the same for a seed.
 * - Old saves: an item with no `rarity` keeps its stats; `itemRarity` derives a tier from what it already has.
 *
 * Everything here is pure, so the solo engine, co-op engine, bots and UI agree.
 */
import { hashSeed, SeededRNG } from './rng';
import { ITEM_TEMPLATES } from './content';
import type { Enemy, Hero, Item } from './types';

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
  common: { id: 'common', name: 'Common', rank: 0, color: '#b8b2a7', glyph: '●', valueMult: 1, blurb: 'Plain make. Can carry a hidden curse.' },
  uncommon: { id: 'uncommon', name: 'Uncommon', rank: 1, color: '#5fd38a', glyph: '▲', valueMult: 1.4, blurb: 'One minor property.' },
  rare: { id: 'rare', name: 'Rare', rank: 2, color: '#6aa9ff', glyph: '◆', valueMult: 2, blurb: 'A notable combat property. Never cursed.' },
  epic: { id: 'epic', name: 'Epic', rank: 3, color: '#c58cff', glyph: '✦', valueMult: 3, blurb: 'A notable property, an enchantment or edge, and +1.' },
  legendary: { id: 'legendary', name: 'Legendary', rank: 4, color: '#f5c04a', glyph: '★', valueMult: 4.5, blurb: 'A named signature power.' },
  mythic: { id: 'mythic', name: 'Mythic', rank: 5, color: '#ff7a59', glyph: '✺', valueMult: 6, blurb: 'A signature power that awakens with each region boss you defeat.' },
};

export function rarityRank(r: Rarity): number {
  return RARITY_DEFS[r].rank;
}

// ---------------------------------------------------------------------------------------------------------------
// Affixes
// ---------------------------------------------------------------------------------------------------------------

export type AffixTier = 'minor' | 'notable' | 'signature' | 'mythic';

export interface AffixDef {
  id: string;
  name: string;
  slot: 'weapon' | 'armor' | 'any';
  tier: AffixTier;
  icon: string;
  text: string;
  /** word put in front of the base name (notables) */
  prefix?: string;
  /** phrase after the base name (minors) */
  suffix?: string;
  /** stats this affix changes on the item when it is rolled (minor affixes) */
  apply?: (item: Item) => void;
}

export const AFFIX_DEFS: readonly AffixDef[] = [
  // minor: rolled straight into the item's numbers
  { id: 'honed', name: 'Honed', slot: 'weapon', tier: 'minor', icon: '🔪', text: '+1 minimum and maximum damage.', suffix: 'of Honing',
    apply: (it) => { it.minDmg = (it.minDmg ?? 1) + 1; it.maxDmg = (it.maxDmg ?? 4) + 1; } },
  { id: 'balanced', name: 'Balanced', slot: 'weapon', tier: 'minor', icon: '⚖️', text: '+8% accuracy.', suffix: 'of Balance',
    apply: (it) => { it.accuracyMod = Math.round((it.accuracyMod ?? 1) * 1.08 * 100) / 100; } },
  { id: 'featherweight', name: 'Featherweight', slot: 'any', tier: 'minor', icon: '🪶', text: 'Needs 1 less strength.', suffix: 'of Lightness',
    apply: (it) => { if (it.strReq) it.strReq = Math.max(8, it.strReq - 1); } },
  { id: 'quickened', name: 'Quickened', slot: 'weapon', tier: 'minor', icon: '⏱️', text: 'Attacks 7% faster.', suffix: 'of Haste',
    apply: (it) => { it.delayMod = Math.round((it.delayMod ?? 1) * 0.93 * 100) / 100; } },
  { id: 'reinforced', name: 'Reinforced', slot: 'armor', tier: 'minor', icon: '🔩', text: '+1 maximum armor.', suffix: 'of Reinforcement',
    apply: (it) => { it.maxDr = (it.maxDr ?? 2) + 1; } },
  { id: 'padded', name: 'Padded', slot: 'armor', tier: 'minor', icon: '🧶', text: '+1 minimum armor.', suffix: 'of Padding',
    apply: (it) => { it.minDr = (it.minDr ?? 0) + 1; it.maxDr = Math.max(it.maxDr ?? 2, (it.minDr ?? 0) + 1); } },
  // notable: combat rules read by combat.ts
  { id: 'executioner', name: 'Executioner', slot: 'weapon', tier: 'notable', icon: '🪓', text: '+25% damage to foes below 30% health.', prefix: "Executioner's" },
  { id: 'giantslayer', name: 'Giantslayer', slot: 'weapon', tier: 'notable', icon: '🐉', text: '+25% damage to elites and bosses.', prefix: 'Giantslayer' },
  { id: 'cruel', name: 'Cruel', slot: 'weapon', tier: 'notable', icon: '🩸', text: '+20% damage to burning, poisoned, bleeding, slowed or paralysed foes.', prefix: 'Cruel' },
  { id: 'reckless', name: 'Reckless', slot: 'weapon', tier: 'notable', icon: '💢', text: '+25% damage, but -10% evasion.', prefix: 'Reckless' },
  { id: 'arcane_edged', name: 'Spell-Etched', slot: 'weapon', tier: 'notable', icon: '✨', text: '+30% damage to burning, poisoned, corroded or slowed foes; -1 min damage.', prefix: 'Spell-Etched',
    apply: (it) => { it.minDmg = Math.max(1, (it.minDmg ?? 1) - 1); } },
  { id: 'bastion', name: 'Bastion', slot: 'armor', tier: 'notable', icon: '🏰', text: 'Take 20% less damage while below 40% health.', prefix: 'Bastion' },
  { id: 'deflecting', name: 'Deflecting', slot: 'armor', tier: 'notable', icon: '🌀', text: '+10% evasion.', prefix: 'Deflecting' },
  { id: 'stalwart', name: 'Stalwart', slot: 'armor', tier: 'notable', icon: '🗿', text: 'Charged smashes and elite blows deal 30% less.', prefix: 'Stalwart' },
  { id: 'thorned', name: 'Briar-Forged', slot: 'armor', tier: 'notable', icon: '🌹', text: 'Reflects 2 damage to melee attackers; -1 max armor.', prefix: 'Briar-Forged',
    apply: (it) => { it.maxDr = Math.max(it.minDr ?? 0, (it.maxDr ?? 1) - 1); } },
  { id: 'nimble_make', name: 'Nimble-Make', slot: 'armor', tier: 'notable', icon: '🍃', text: '+12% evasion and -1 STR requirement; -1 max armor.', prefix: 'Nimble',
    apply: (it) => {
      if (it.strReq) it.strReq = Math.max(8, it.strReq - 1);
      it.maxDr = Math.max(it.minDr ?? 0, (it.maxDr ?? 1) - 1);
    } },
  // signature: Legendary / Mythic powers
  { id: 'kingsbane', name: 'Kingsbane', slot: 'weapon', tier: 'signature', icon: '👑', text: '+40% damage to elites and bosses; +10% to everything else.' },
  { id: 'bloodsong', name: 'Bloodsong', slot: 'weapon', tier: 'signature', icon: '🎶', text: 'Every hit heals you for 15% of the damage dealt.' },
  { id: 'starfall', name: 'Starfall', slot: 'weapon', tier: 'signature', icon: '🌠', text: 'One hit in five strikes twice as hard.' },
  { id: 'undying', name: 'Undying', slot: 'armor', tier: 'signature', icon: '💀', text: 'Once per floor, a killing blow from a foe leaves you at 1 health.' },
  { id: 'wraithweave', name: 'Wraithweave', slot: 'armor', tier: 'signature', icon: '👻', text: 'One blow in eight that would land passes through you.' },
  { id: 'bulwark', name: 'Bulwark', slot: 'armor', tier: 'signature', icon: '🧱', text: 'Every blow that lands deals 2 less damage (never below 1).' },
  { id: 'awakening', name: 'Awakening', slot: 'any', tier: 'mythic', icon: '🔥', text: 'Grows +1 each time you defeat a region boss while carrying it (up to +3).' },
];

export const AFFIX_BY_ID: ReadonlyMap<string, AffixDef> = new Map(AFFIX_DEFS.map((a) => [a.id, a]));

export const AWAKENING_CAP = 3;

const SIGNATURE_TITLES: Record<string, readonly string[]> = {
  kingsbane: ['Crownbreaker', "Tyrant's End", 'Regicide'],
  bloodsong: ['Sanguine Hymn', 'Redthirst', 'Vein Singer'],
  starfall: ['Falling Star', "Comet's Tooth", 'Skyshard'],
  undying: ['Last Breath', 'Gravewarden', 'Deathless Mantle'],
  wraithweave: ['Shroud of Wisps', 'Mistveil', 'Ghostweave'],
  bulwark: ['Iron Vow', 'Rampart', 'Stonewall'],
};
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
  if (item.category === 'wand') return true;
  return isArtifact(item) || CLASS_TOOLS.has(item.templateId);
}

/** Items that roll affixes (weapons and armour) or just levels (rings and wands). */
function rollKind(item: Item): 'gear' | 'trinket' | null {
  if (CLASS_TOOLS.has(item.templateId) || isArtifact(item)) return null;
  if (item.category === 'weapon' || item.category === 'armor') return 'gear';
  if (item.category === 'ring' || item.category === 'wand') return 'trinket';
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
export function rarityWeights(luck: number): Record<Rarity, number> {
  return {
    common: Math.max(8, 62 - 2.2 * luck),
    uncommon: 28,
    rare: 8 + 0.9 * luck,
    epic: Math.max(0, 0.55 * (luck - 4)),
    legendary: Math.max(0, 0.22 * (luck - 9)),
    mythic: Math.max(0, 0.07 * (luck - 15)),
  };
}

export function pickRarity(rng: SeededRNG, depth: number, source: LootSource, cap: Rarity = 'mythic'): Rarity {
  const w = rarityWeights(depth + SOURCE_LUCK[source]);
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

function affixPool(item: Item, tier: AffixTier): AffixDef[] {
  const slot = slotOf(item);
  return AFFIX_DEFS.filter(
    (a) => a.tier === tier && (a.slot === slot || a.slot === 'any') && !item.affixes?.includes(a.id) && (a.id !== 'featherweight' || Boolean(item.strReq))
  );
}

function addAffix(item: Item, def: AffixDef): void {
  item.affixes = [...(item.affixes ?? []), def.id];
  def.apply?.(item);
}

export const WEAPON_ENCHANTS = ['blazing', 'chilling', 'venomous', 'shocking', 'vampiric', 'lucky'] as const;
export const ARMOR_GLYPHS = ['brimstone', 'swiftness', 'thorns', 'viscosity', 'camouflage'] as const;
const WEAPON_EDGES = ['keen', 'vicious', 'sundering'] as const;
const ARMOR_EDGES = ['warded', 'swift', 'tempered'] as const;

/**
 * Give an item a tier and what comes with it. Does nothing to an item that already has one, or to items that carry no
 * tier. Returns the tier.
 */
export function applyRarity(item: Item, rarity: Rarity, rng: SeededRNG): Rarity {
  if (item.rarity) return item.rarity;
  const kind = rollKind(item);
  if (!kind) {
    if (hasRarity(item)) item.rarity = itemRarity(item);
    return item.rarity ?? 'common';
  }
  // trinkets (rings, wands) top out at Legendary
  if (kind === 'trinket' && rarity === 'mythic') rarity = 'legendary';
  item.rarity = rarity;
  const rank = rarityRank(rarity);
  item.value = Math.round(item.value * RARITY_DEFS[rarity].valueMult);
  if (rank >= 2) {
    // Rare and up are never cursed, and never sit below +0
    item.cursed = false;
    item.cursedKnown = item.identified;
    if (item.level < 0) item.level = 0;
  }
  if (kind === 'trinket') {
    const bonus = [0, 1, 1, 2, 3, 3][rank];
    if (!item.cursed) item.level += bonus;
    if (item.category === 'wand' && item.maxCharges && rank >= 2) {
      item.maxCharges += 1;
      item.charges = item.maxCharges;
    }
    if (rarity === 'legendary') item.title = `${item.name} of ${rng.pick(LEGENDARY_TRINKET_TITLES)}`;
    return rarity;
  }

  const slot = slotOf(item);
  const pickAffix = (tier: AffixTier) => {
    const pool = affixPool(item, tier);
    if (pool.length) addAffix(item, rng.pick(pool));
  };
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
    const sig = affixPool(item, 'signature');
    if (sig.length) {
      const def = rng.pick(sig);
      addAffix(item, def);
      item.title = rank === 5 ? rng.pick(MYTHIC_TITLES) : rng.pick(SIGNATURE_TITLES[def.id] ?? [def.name]);
    }
  }
  if (rank === 5) {
    pickAffix('notable');
    addAffix(item, AFFIX_BY_ID.get('awakening')!);
    item.level += 1;
  }
  return rarity;
}

/** Roll an item's tier for where it was found. Same item id + seed → same result, without touching any other RNG. */
export function rollLoot(item: Item, depth: number, source: LootSource, seed: number | string): Item {
  if (item.rarity || !rollKind(item)) {
    if (!item.rarity && hasRarity(item)) item.rarity = itemRarity(item);
    return item;
  }
  const rng = new SeededRNG((hashSeed(`${seed}|${item.id}|loot`) ^ Math.imul(depth + 1, 0x9e3779b1)) >>> 0);
  // a hand-placed enchantment (statue rooms) means at least Rare
  let r = pickRarity(rng, depth, source);
  if ((item.enchant || item.glyph) && rarityRank(r) < 2) r = 'rare';
  applyRarity(item, r, rng);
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
  const notable = defs.find((d) => d.tier === 'notable');
  const minor = defs.find((d) => d.tier === 'minor');
  return `${notable?.prefix ? `${notable.prefix} ` : ''}${baseName}${minor?.suffix && !notable ? ` ${minor.suffix}` : ''}`;
}

// ---------------------------------------------------------------------------------------------------------------
// Combat rules (read by combat.ts, so solo, co-op and bots agree)
// ---------------------------------------------------------------------------------------------------------------

const DEBUFFS = ['burning', 'poison', 'bleeding', 'slow', 'paralysis'];
const ELEMENTAL_DEBUFFS = ['burning', 'poison', 'corrosion', 'slow'];

/** Damage multiplier from the weapon's affixes against this foe. */
export function weaponAffixMult(weapon: Item | null | undefined, enemy: Pick<Enemy, 'hp' | 'maxHp' | 'isElite' | 'isBoss' | 'statuses'>): number {
  if (!weapon?.affixes?.length) return 1;
  let m = 1;
  const big = Boolean(enemy.isElite || enemy.isBoss);
  if (hasAffix(weapon, 'executioner') && enemy.hp < enemy.maxHp * 0.3) m *= 1.25;
  if (hasAffix(weapon, 'giantslayer') && big) m *= 1.25;
  if (hasAffix(weapon, 'cruel') && enemy.statuses.some((s) => DEBUFFS.includes(s.kind))) m *= 1.2;
  if (hasAffix(weapon, 'reckless')) m *= 1.25;
  if (hasAffix(weapon, 'arcane_edged') && enemy.statuses.some((s) => ELEMENTAL_DEBUFFS.includes(s.kind))) m *= 1.3;
  if (hasAffix(weapon, 'kingsbane')) m *= big ? 1.4 : 1.1;
  return m;
}

/** Share of damage dealt that heals the wielder. */
export function weaponLifeShare(weapon: Item | null | undefined): number {
  return hasAffix(weapon, 'bloodsong') ? 0.15 : 0;
}

/** Evasion multiplier from weapon and armour affixes. */
export function armorDodgeMult(armor: Item | null | undefined, weapon?: Item | null): number {
  let m = 1;
  if (hasAffix(armor, 'deflecting')) m *= 1.1;
  if (hasAffix(armor, 'nimble_make')) m *= 1.12;
  if (hasAffix(weapon, 'reckless')) m *= 0.9;
  return m;
}

/** Flat thorns damage reflected by armour affixes. */
export function armorAffixThorns(armor: Item | null | undefined): number {
  return hasAffix(armor, 'thorned') ? 2 : 0;
}

/** Damage-taken multiplier from armour affixes for this blow. */
export function armorTakenMult(armor: Item | null | undefined, hero: Pick<Hero, 'hp' | 'maxHp'>, heavyBlow: boolean): number {
  if (!armor?.affixes?.length) return 1;
  let m = 1;
  if (hasAffix(armor, 'bastion') && hero.hp < hero.maxHp * 0.4) m *= 0.8;
  if (hasAffix(armor, 'stalwart') && heavyBlow) m *= 0.7;
  return m;
}

/**
 * Mythic Awakening: a region boss fell. Every Awakening item the hero carries or wears grows +1 (up to the cap).
 * Returns the items that grew.
 */
export function awakenItems(hero: Pick<Hero, 'inventory' | 'equipment'>): Item[] {
  const grown: Item[] = [];
  const all = [...hero.inventory, hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring];
  for (const it of all) {
    if (!it || !hasAffix(it, 'awakening') || (it.awakened ?? 0) >= AWAKENING_CAP) continue;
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
  const pool = Object.values(ITEM_TEMPLATES).filter((t) => t.category === cat && t.tier === tier && !t.alwaysIdentified);
  return pool.length ? rng.pick(pool).templateId : cat === 'weapon' ? 'longsword' : 'scale_armor';
}
