/**
 * The economy in one place: every number that decides what gold is worth, and the pure pricing rules built on them.
 * Solo, co-op, bots, the merchant screen and the economy simulation (sim/economySim.ts) all read this file.
 *
 * The rules the numbers must keep (tests/economy.test.ts checks them):
 * - The same thing costs the same on every floor. Deeper merchants are dearer only because they sell better things.
 * - Nothing can be bought and sold back at a profit, whatever discounts stack.
 * - Food, oil and healing stay cheap; power bought twice costs more the second time.
 */
import { knob } from './tuning';
import type { Item, ItemCategory } from './types';

export type MerchantKind = 'quartermaster' | 'armorer' | 'alchemist' | 'arcanist' | 'curio' | 'peddler' | 'archivist' | 'lampless';
export type ServiceId =
  | 'temper' | 'enchant' | 'identify' | 'uncurse' | 'restock' | 'hold' | 'scout' | 'bargain' | 'rework'
  // survival: the lamp, the body, the mind, and a hand for whoever has nothing left
  | 'refuel' | 'mend' | 'steady' | 'alms'
  // specialization
  | 'edge' | 'attune' | 'transmute' | 'survey' | 'charge' | 'imbue' | 'extract' | 'recast'
  // paid for in peace of mind, never coin
  | 'whisper' | 'barter' | 'unname';

export const ECONOMY = {
  /** Gold coming in, beyond the piles and chests the generator places. */
  income: {
    /** foes that carry coin: chance and pile */
    gnoll: { chance: 0.4, min: 6, max: 14 },
    elite: { min: 10, max: 24 },
    lucky: { chance: 0.5, min: 10, max: 25 },
    wealth: { chance: 0.35, chancePerLevel: 0.08, min: 10, max: 22, perLevel: 0.25 },
    boss: { base: 40, perFloor: 5 },
    arenaChest: 50,
    /** a pile this large (or larger, by depth) is a hoard: a bigger flourish and a line in the log */
    hoard: { base: 60, perFloor: 5 },
  },

  /** What the merchant pays, as a share of an item's worth. */
  sell: {
    /** 0.3 before 1.5: with room in the bag everything goes to market, and that bought a level more on worn gear */
    gear: 0.15,
    other: 0.25,
    /** a merchant pays this much more for goods of their own trade */
    specialist: 1.2,
    min: 5,
    /** breaking an item down anywhere gives this share of its plain sale price */
    salvage: 0.4,
    buybackSlots: 40,
  },

  /** What the merchant asks, as a multiple of worth. */
  buy: {
    markup: 1.6,
    /** weapons, armor, rings and wands: power costs more than supplies */
    gear: 2.4,
    showpiece: 3.6,
    pact: 0.6,
    deal: 0.6,
    haggleWin: 0.8,
    haggleLose: 1.1,
    haggleChance: 0.55,
    ascension: 1.15,
    min: 10,
    /** fixed prices for things whose worth says little about what they do for a run */
    fixed: {
      scroll_upgrade: 260,
      potion_strength: 240,
      pack_strap: 130,
      artifact_chains: 620, artifact_hourglass: 780, artifact_chalice: 780, artifact_horn: 560,
      artifact_bell: 620, artifact_lantern: 620, artifact_censer: 620,
      artifact_tidestone: 620, artifact_dusk_mirror: 660, artifact_votive: 640,
    } as Record<string, number>,
  },

  services: {
    /** +1 to a piece of gear: base × growth^(its level), and dearer each time the same smith works */
    temper: { base: 180, growth: 1.8, perVisit: 0.5, perMerchant: 2 },
    /** an edge of the player's own choosing; one bought edge to a piece, three edges in all */
    edge: { base: 200, perTier: 30, most: 3 },
    /** a property of a chosen kind worked into plain gear, once a piece: Common and Uncommon only. `themes` on offer at each smith */
    imbue: { base: 170, perTier: 35, fine: 1.25, themes: 3 },
    /** an elemental rune cut into a weapon or armor */
    attune: { price: 150, replace: 1.4 },
    /** a cut rune taken back out whole, to carry or set elsewhere */
    extract: { price: 95 },
    /** a plain weapon or armor recast in a regional pattern of its tier; once a piece */
    recast: { base: 120, perTier: 55, perRank: 35 },
    /** one piece for another of its kind and tier; once a piece */
    transmute: { base: 90, perRank: 45 },
    /** lamp filled on the spot: cheaper by the drop than flasks, but none of it can be carried off */
    refuel: { perOil: 0.1, least: 60 },
    /** dearer the deeper it is asked for: past the second floor nothing else mends everything (wounds.ts) */
    mend: { base: 65, perFloor: 5 },
    /** a wand filled on the spot, by the charge: the only refill for one the hero isn't attuned to (attunement.ts) */
    charge: { perCharge: 14, perLevel: 0.15 },
    steady: { price: 45, sanity: 40, ward: 40 },
    /** given to a hero who can't pay for the cheapest flask or loaf: once a merchant */
    alms: { oilUnder: 90, purseUnder: 40 },
    survey: { price: 60 },
    /** the Lampless take a share of a mind. `spare` must be left over, so a shaken hero has nothing to sell */
    whisper: { sanity: 25 },
    barter: { sanity: 30 },
    unname: { sanity: 15 },
    sanitySpare: 20,
    /** a chosen enchantment or glyph */
    enchant: { base: 240, perTier: 45, replace: 1.4 },
    /** one property changed for another of its kind; dearer by tier, and the second time */
    rework: { base: 90, perRank: 45, again: 1.6 },
    identify: { price: 30 },
    uncurse: { price: 55 },
    /** #2617: share of the price paid to hold a ware */
    hold: { share: 0.25, min: 5 },
    /** #2618 / TW-931: one true fact and preparation for the next floor */
    scout: { base: 75, perFloor: 7 },
    /** #2615: a curse lifted for nothing now, for pack slots until this many new floors */
    bargain: { slots: 3, floors: 2 },
    /** new wares on the unsold and emptied tables: doubles each time on the same floor */
    restock: { base: 45, perRegion: 15, growth: 2 },
  },

  /** The Altar of Greed: a small offering, or a grand one for gear worthy of a guardian. */
  shrine: { greedBase: 60, greedPerFloor: 6, grandMult: 4.5 },

  /** Which merchant keeps the fixed shop on each shop floor (weights). */
  shops: {
    3: { quartermaster: 45, armorer: 35, alchemist: 20 },
    6: { armorer: 45, alchemist: 25, arcanist: 15, archivist: 15 },
    11: { arcanist: 35, armorer: 25, curio: 20, archivist: 20 },
    16: { armorer: 35, curio: 25, arcanist: 20, archivist: 20 },
    21: { arcanist: 30, armorer: 30, alchemist: 25, archivist: 15 },
  } as Record<number, Partial<Record<MerchantKind, number>>>,
  /** Short expeditions have guardians on the usual shop floors, so their shops stand here instead. */
  shortRunShops: {
    2: { quartermaster: 60, armorer: 40 },
    5: { armorer: 50, alchemist: 50 },
    8: { arcanist: 50, curio: 50 },
  } as Record<number, Partial<Record<MerchantKind, number>>>,
  /** Merchants on the road: seen on ordinary floors away from the fixed shops. */
  wandering: {
    /** floor → chance; likelier late, where the fixed shops have run out but the coin has not */
    floors: { 8: 0.35, 9: 0.3, 13: 0.35, 14: 0.3, 18: 0.35, 19: 0.3, 23: 0.55, 24: 0.55 } as Record<number, number>,
    kinds: { peddler: 30, armorer: 25, arcanist: 20, alchemist: 15, archivist: 10 } as Partial<Record<MerchantKind, number>>,
    wares: 6,
  },
  /** The Lampless: on a floor with no other merchant, and only for a hero whose torch is not held high. */
  lampless: { from: 7, chance: 0.22 },
  /** Chance that a merchant has a showpiece, and what tier it is by depth (weights). */
  showpiece: {
    chance: { quartermaster: 0.2, armorer: 0.65, alchemist: 0.25, arcanist: 0.65, curio: 1, peddler: 0.3, archivist: 0.35, lampless: 1 } as Record<MerchantKind, number>,
    tiers: [
      { from: 1, weights: { rare: 55, epic: 45 } },
      { from: 8, weights: { epic: 78, legendary: 22 } },
      { from: 16, weights: { epic: 48, legendary: 42, mythic: 10 } },
    ],
  },
  strapChance: { quartermaster: 1, curio: 1, armorer: 0.5, alchemist: 0.5, arcanist: 0.5, peddler: 0.3, archivist: 0.3, lampless: 0 } as Record<MerchantKind, number>,

  /** Share of loose gear that stays on the floor (competitive matches keep SCATTER_KEEP in dungeon.ts). */
  scatter: { gear: 0.25, ring: 0.15, wand: 0.35 },
  /**
   * Ordinary chests from floor 3: the share of each kind kept, and how often a supply takes its place. `relic` is for the
   * artifacts: a dungeon held three or four each of the same three, and only one of a kind ever works.
   */
  chests: { fromDepth: 3, keep: { ring: 0.2, wand: 0.3, gear: 0.45, relic: 0.3 }, supplies: 0.3, statue: 0.25, goldFrom: 3, gold: 0.2 },

  /** The unlit rooms each hid a ring, a wand or a relic, ten a dungeon: this share of them hides supplies instead. */
  darkCache: { fromDepth: 3, supplies: 0.7 },
  /** Loose Common weapons and armor from this floor are bag-fillers: this share of them turns up as the coin they sell for. */
  clutter: { fromDepth: 3, toGold: 0.85 },
  /** Merchants sell upgrades now, so fewer lie about: past this floor, this share of loose Upgrade scrolls is a purse instead. */
  looseUpgrades: { fromDepth: 6, toGold: 0.6, purse: 35 },

  /** Run score: gold found counts whether or not it was spent; what is still in the purse counts a little more. */
  score: { found: 1.5, purse: 0.5 },
} as const;

// ---------------------------------------------------------------------------------------------------------------
// Who sells what
// ---------------------------------------------------------------------------------------------------------------

export interface MerchantDef {
  kind: MerchantKind;
  name: string;
  icon: string;
  /** colour of the shop screen's trim */
  tint: string;
  blurb: string;
  greeting: string;
  services: readonly ServiceId[];
  /** item categories this merchant pays extra for */
  trade: readonly ItemCategory[];
  tradeText: string;
}

export const MERCHANT_DEFS: Record<MerchantKind, MerchantDef> = {
  quartermaster: {
    kind: 'quartermaster', name: 'Quartermaster', icon: '🎒', tint: '#c08a4a',
    blurb: 'Food, oil, bandages and bigger bags.',
    greeting: '"Fed, lit and bandaged. That is all anyone down here ever needed."',
    services: ['refuel', 'steady', 'scout', 'identify', 'restock'], trade: ['food', 'fuel', 'thrown'], tradeText: 'food, oil and throwing gear',
  },
  armorer: {
    kind: 'armorer', name: 'Armorer', icon: '⚒️', tint: '#d9773f',
    blurb: 'Weapons, armor and a forge that is still hot.',
    greeting: '"Coin on the anvil and I will put an edge on it. No coin, no edge."',
    services: ['temper', 'edge', 'imbue', 'rework', 'recast', 'scout', 'identify', 'restock'], trade: ['weapon', 'armor', 'head', 'hands', 'feet'], tradeText: 'weapons and armor',
  },
  alchemist: {
    kind: 'alchemist', name: 'Alchemist', icon: '⚗️', tint: '#6fae7c',
    blurb: 'Draughts, seeds and salts that lift a curse.',
    greeting: '"Nothing here will kill you. Not if you read the label."',
    services: ['mend', 'scout', 'identify', 'uncurse', 'bargain', 'restock'], trade: ['potion', 'seed'], tradeText: 'potions and seeds',
  },
  arcanist: {
    kind: 'arcanist', name: 'Arcanist', icon: '🔮', tint: '#8f7fd6',
    blurb: 'Wands, rings, scrolls and enchantments cut to order.',
    greeting: '"Every blade wants to be something more. I only ask what it wants."',
    services: ['charge', 'enchant', 'attune', 'extract', 'temper', 'identify', 'uncurse', 'restock'], trade: ['wand', 'ring', 'scroll'], tradeText: 'wands, rings and scrolls',
  },
  curio: {
    kind: 'curio', name: 'Curio Dealer', icon: '🏺', tint: '#d4b06a',
    blurb: 'One of everything, and never the same one twice.',
    greeting: '"Look, do not touch. Unless you can pay for it."',
    services: ['transmute', 'charge', 'scout', 'identify', 'uncurse', 'bargain', 'restock'], trade: ['ring', 'misc'], tradeText: 'rings and curiosities',
  },
  peddler: {
    kind: 'peddler', name: 'Wandering Peddler', icon: '🧳', tint: '#a8926a',
    blurb: 'A small pack, a short stay, and whatever fell off the last cart.',
    greeting: '"A customer with a pulse! Quickly now, before something hears us."',
    services: ['refuel', 'charge', 'scout', 'identify'], trade: [], tradeText: '',
  },
  archivist: {
    kind: 'archivist', name: 'Archivist', icon: '📚', tint: '#7fa3b8',
    blurb: 'Scrolls, surveys, and a quiet chair under a good lamp.',
    greeting: '"Everything lost down here was written down first. Sit. Which page do you need?"',
    services: ['survey', 'steady', 'scout', 'identify', 'uncurse', 'restock'], trade: ['scroll', 'misc'], tradeText: 'scrolls and curiosities',
  },
  lampless: {
    kind: 'lampless', name: 'The Lampless', icon: '🌑', tint: '#8a86b8',
    blurb: 'Things that were given up. It does not take coin for all of them.',
    greeting: '"There. Easier, is it not, when neither of us can see what the other is."',
    services: ['whisper', 'barter', 'unname'], trade: [], tradeText: '',
  },
};

/** What each smith can temper: the armorer works metal, the arcanist works charms (wands, rings and class foci). */
export function canTemper(kind: MerchantKind, item: Pick<Item, 'category'>): boolean {
  if (kind === 'armorer') return item.category === 'weapon' || item.category === 'armor';
  if (kind === 'arcanist') return item.category === 'wand' || item.category === 'ring';
  return false;
}

// ---------------------------------------------------------------------------------------------------------------
// Prices
// ---------------------------------------------------------------------------------------------------------------

export function tidyPrice(n: number): number {
  return Math.max(ECONOMY.buy.min, Math.round(n / 5) * 5);
}

const GEAR: ReadonlySet<ItemCategory> = new Set(['weapon', 'armor', 'ring', 'wand', 'head', 'hands', 'feet'] as ItemCategory[]);

/**
 * What an item is worth before anyone adds a margin. An unidentified piece is priced as if it were plain +0: the
 * sale price must not whisper a level the player has not learned (and identifying it is worth paying for).
 */
export function itemWorth(item: Pick<Item, 'value' | 'level' | 'category' | 'identified'>): number {
  const hidden = GEAR.has(item.category) && !item.identified;
  return item.value + (hidden ? 0 : item.level * 25);
}

/** What a merchant pays for one unit. `kind` adds the specialist's bonus. */
export function salePrice(item: Pick<Item, 'value' | 'level' | 'category' | 'identified'>, kind?: MerchantKind): number {
  const s = ECONOMY.sell;
  const rate = (GEAR.has(item.category) ? s.gear : s.other) * (kind && MERCHANT_DEFS[kind].trade.includes(item.category) ? s.specialist : 1);
  return Math.max(s.min, Math.round(itemWorth(item) * rate));
}

export interface AskOptions {
  showpiece?: boolean;
  /** a known-cursed bargain */
  pact?: boolean;
}

/** The merchant's plain asking price, before a deal, haggling or ascension. */
export function askingPrice(item: Pick<Item, 'templateId' | 'value' | 'level' | 'category' | 'identified'>, o: AskOptions = {}): number {
  const b = ECONOMY.buy;
  const fixed = b.fixed[item.templateId];
  if (fixed !== undefined) return knob('shopPrice') === 1 ? fixed : tidyPrice(fixed * knob('shopPrice'));
  return tidyPrice(itemWorth({ ...item, identified: true }) * (o.showpiece ? b.showpiece : GEAR.has(item.category) ? b.gear : b.markup) * (o.pact ? b.pact : 1) * knob('shopPrice'));
}

/** Smith's price for the next +1 on an item, after `done` works at this forge already. */
export function temperPrice(level: number, done = 0): number {
  const t = ECONOMY.services.temper;
  return t.base * Math.pow(t.growth, Math.max(0, level)) * (1 + t.perVisit * done);
}

export function enchantPrice(tier: number | undefined, replaces: boolean): number {
  const e = ECONOMY.services.enchant;
  return (e.base + e.perTier * ((tier ?? 1) - 1)) * (replaces ? e.replace : 1);
}

export function reworkPrice(rank: number, done = 0): number {
  const r = ECONOMY.services.rework;
  return (r.base + r.perRank * rank) * Math.pow(r.again, done);
}

/** Working a property into plain gear; `rank` 0 is Common, 1 Uncommon. */
export function imbuePrice(tier: number | undefined, rank: number): number {
  const i = ECONOMY.services.imbue;
  return (i.base + i.perTier * ((tier ?? 1) - 1)) * (rank > 0 ? i.fine : 1);
}

export function mendPrice(depth: number): number {
  const m = ECONOMY.services.mend;
  return m.base + m.perFloor * depth;
}

/** Filling a wand: each missing charge, a little dearer in a finer wand. */
export function chargePrice(item: Pick<Item, 'level' | 'charges' | 'maxCharges'>): number {
  const c = ECONOMY.services.charge;
  return Math.max(0, (item.maxCharges ?? 0) - (item.charges ?? 0)) * c.perCharge * (1 + c.perLevel * Math.max(0, item.level));
}

export function edgePrice(tier: number | undefined): number {
  const e = ECONOMY.services.edge;
  return e.base + e.perTier * ((tier ?? 1) - 1);
}

export function transmutePrice(rank: number): number {
  const t = ECONOMY.services.transmute;
  return t.base + t.perRank * rank;
}

export function restockPrice(depth: number, done = 0): number {
  const r = ECONOMY.services.restock;
  return (r.base + r.perRegion * Math.floor((Math.max(1, depth) - 1) / 5)) * Math.pow(r.growth, done);
}

export function greedPrice(depth: number, grand = false): number {
  const s = ECONOMY.shrine;
  const small = s.greedBase + s.greedPerFloor * (Math.max(1, depth) - 1);
  return grand ? tidyPrice(small * s.grandMult) : small;
}

export function bossGold(depth: number): number {
  return Math.round((ECONOMY.income.boss.base + ECONOMY.income.boss.perFloor * depth) * knob('goldIncome'));
}

export function isHoard(gold: number, depth: number): boolean {
  return gold >= ECONOMY.income.hoard.base + ECONOMY.income.hoard.perFloor * depth;
}

/** Piles of coin a slain foe leaves, rolled in a fixed order so solo and co-op agree. */
export function foeGold(
  foe: { kind: string; isElite?: boolean; isBoss?: boolean; summonerId?: string },
  killer: { ring?: { templateId: string; level: number } | null; weapon?: { enchant?: string } | null },
  rng: { chance: (p: number) => boolean; int: (a: number, b: number) => number }
): number[] {
  const i = ECONOMY.income;
  const piles: number[] = [];
  // what is called up can be called up again: a caller left alive must not be a purse without a bottom
  if (foe.summonerId || foe.kind === 'hollow') return piles;
  if (killer.ring?.templateId === 'ring_wealth' && rng.chance(i.wealth.chance + killer.ring.level * i.wealth.chancePerLevel)) {
    piles.push(Math.round(rng.int(i.wealth.min, i.wealth.max) * (1 + i.wealth.perLevel * (killer.ring.level + 1))));
  }
  if (killer.weapon?.enchant === 'lucky' && rng.chance(i.lucky.chance)) piles.push(rng.int(i.lucky.min, i.lucky.max));
  if (foe.kind === 'gnoll' && rng.chance(i.gnoll.chance)) piles.push(rng.int(i.gnoll.min, i.gnoll.max));
  if (foe.isElite && !foe.isBoss && foe.kind !== 'mimic') piles.push(rng.int(i.elite.min, i.elite.max));
  return knob('goldIncome') === 1 ? piles : piles.map((g) => Math.round(g * knob('goldIncome'))).filter((g) => g > 0);
}

/** Gold's share of the run score. Spending is never punished: found gold counts either way. */
export function goldScore(purse: number, found: number | undefined): number {
  const s = ECONOMY.score;
  return Math.round((found ?? purse) * s.found + purse * s.purse);
}

/**
 * What an elite leaves. One in five is a ring or a wand: at half, a run had six more of the same five kinds. Both engines
 * draw once from it.
 */
export const ELITE_DROPS: readonly string[] = [
  ...['potion_healing', 'potion_strength', 'scroll_upgrade', 'scroll_identify', 'scroll_magic_mapping', 'oil_flask', 'smoke_bomb', 'vigil_candle'].flatMap((t) => [t, t]),
  'ring_might', 'ring_haste', 'ring_furor', 'wand_fireblast',
];
