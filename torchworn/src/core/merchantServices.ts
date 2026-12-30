/**
 * What a merchant does for gold besides selling: tempering, enchanting, identifying, lifting curses and laying out new
 * wares. Shared by the solo and co-op engines. Every service quotes a price first and is refused if the quote no longer
 * holds, so a double tap can never pay twice for something the player did not see the price of.
 */
import { wornItems } from './equipment';
import { layTradeoff } from './variety';
import type { ConsumeCtx } from './actions/consumables';
import { empowerItem } from './actions/consumables';
import { createItemFromTemplate, ITEM_TEMPLATES } from './content';
import { ALL_RINGS, ALL_WANDS } from './dungeon';
import { AFFIX_DEFS, THEME_META, type AffixDef, type GearTheme } from './affixData';
import { canTemper, chargePrice, ECONOMY, edgePrice, enchantPrice, imbuePrice, mendPrice, MERCHANT_DEFS, restockPrice, reworkPrice, temperPrice, tidyPrice, transmutePrice, type ServiceId } from './economy';
import { openSeams } from './hiddenSigns';
import { HUNGER_PECKISH, hungerOf } from './hunger';
import { addToPack } from './inventoryRules';
import { AFFIX_BY_ID, applyRarity, ARMOR_GLYPHS, CLASS_TOOLS, imbue, imbueRefusal, imbueResult, isArtifact, itemRarity, RARITIES, rarityRank, retune, retuneRefusal, RETUNES, retuneTarget, type Rarity } from './itemRarity';
import { addFuel, TORCH_MAX, torchFuel } from './light';
import { applyEdge, EDGE_BY_ID, EDGE_DEFS } from './loot';
import { hashSeed, SeededRNG } from './rng';
import { RUNE_DEFS } from './runes';
import { restoreSanity, SANITY, sanityOf } from './sanity';
import type { TxResult } from './merchant';
import { floorPriceMult, gearPool, merchantOf, restockShop, runesOf } from './merchantStock';
import { FLOOR_MODIFIER_META } from './content';
import { findPath } from './pathfinding';
import { TileType, type RoomRect } from './types';
import { EXPANSION_BY_ID, EXPANSION_ITEMS, type ExpansionItem } from './expansionItems';
import { regionalPool } from './expansionLoot';
import type { ArmorGlyph, DungeonFloor, Hero, Item, RuneId, WeaponEnchant } from './types';

export const SERVICE_META: Record<ServiceId, { name: string; icon: string; text: string }> = {
  temper: { name: 'Temper', icon: '⚒️', text: '+1 to one piece of gear. Dearer the finer it already is, and with each work here.' },
  enchant: { name: 'Enchant', icon: '✨', text: 'Cut an enchantment of your choice into your weapon, or a glyph into your armor.' },
  rework: { name: 'Rework a property', icon: '🔧', text: 'Change one property for another of its kind. What it becomes is the smith’s to find, not yours to choose; each piece takes this twice (four times in the Abyss).' },
  identify: { name: 'Identify', icon: '🔎', text: 'Learn exactly what one item is.' },
  uncurse: { name: 'Lift curse', icon: '🕊️', text: 'Break the curse on one item.' },
  refuel: { name: 'Fill the lamp', icon: '🛢️', text: 'Your torch filled to the brim, here and now. Cheaper than flasks, but none of it goes in the pack.' },
  mend: { name: 'Tend wounds', icon: '🩹', text: 'Full health, and poison, bleeding and burns seen to. Once at each merchant.' },
  charge: { name: 'Refill a wand', icon: '⚡', text: 'One wand filled to the last charge, whether you are attuned to it or not. Priced by the charge.' },
  steady: { name: 'A quiet hour', icon: '🪑', text: `A chair by the lamp and nobody screaming: +${ECONOMY.services.steady.sanity} sanity, and for ${ECONOMY.services.steady.ward} turns the dark weighs a quarter as much. Once at each merchant.` },
  alms: { name: 'A hand up', icon: '🤲', text: 'You have no light or no food, and not the coin for either. This one is on the house.' },
  edge: { name: 'Set an edge', icon: '🗡️', text: 'An edge of your choosing, no level needed. One bought edge to a piece, three edges in all.' },
  imbue: { name: 'Work in a property', icon: '⚒️', text: 'Plain gear takes what finer gear will not: a property of a kind you choose, for a Common or Uncommon piece. Once a piece.' },
  attune: { name: 'Cut a rune', icon: '🔥', text: 'An element cut into a weapon or armor. A new rune takes the place of the old one.' },
  extract: { name: 'Draw out a rune', icon: '🫳', text: 'The rune cut into a weapon or armor comes out whole and goes in your pack, to set into something else.' },
  recast: { name: 'Recast a pattern', icon: '🔥', text: 'A plain weapon or armor melted and poured again as one of the patterns of these floors. Level, tier, properties, enchantments and runes stay. Once a piece.' },
  transmute: { name: 'Exchange a piece', icon: '♻️', text: 'Hand over a piece from your pack for another of the same kind, tier and level. You don’t choose which. Its enchantments and edges are not carried over, and what you get can’t be exchanged again.' },
  survey: { name: 'Survey of this floor', icon: '🗺️', text: 'Every hidden door and hidden trap on this floor, marked. It may be that there are none.' },
  whisper: { name: 'What it has seen', icon: '👁️', text: 'All it knows of the next floor, and every hidden door and trap on this one.' },
  barter: { name: 'Give one up', icon: '⚖️', text: 'Hand over a Rare or Epic piece from your pack. It hands back one of the same kind, a tier finer. You don’t choose which. Once.' },
  unname: { name: 'Unname a curse', icon: '🌑', text: 'It takes a curse off one item, and keeps it.' },
  hold: { name: 'Hold a ware', icon: '🤝', text: 'Leave a quarter of the price: it stays here for you and the deposit comes off the bill.' },
  scout: { name: 'Prepare for the floor ahead', icon: '🧭', text: 'Chart and prepare for the next floor: dangers (traps marked + shielding), prizes (hidden doors & vaults marked), or the way down (stairs marked + oil).' },
  bargain: { name: 'Curse on credit', icon: '📜', text: `Break a curse for nothing now. ${ECONOMY.services.bargain.slots} pack slots are tied up until you have reached ${ECONOMY.services.bargain.floors} new floors.` },
  restock: { name: 'New wares', icon: '🔄', text: 'Clear the trade goods and lay out others. Food, oil and healing are not refilled. Doubles each time.' },
};

/** What each enchantment and glyph does (combat.ts, environment.ts). */
export const ENCHANT_TEXT: Record<string, string> = {
  blazing: '35% of hits set the foe alight',
  chilling: '35% of hits slow the foe',
  venomous: '35% of hits poison',
  shocking: '45% of hits arc to other foes',
  vampiric: '45% of hits heal you for 30% of the damage',
  lucky: 'half of all kills drop extra gold',
  brimstone: 'fire cannot burn you',
  swiftness: 'you walk 20% faster',
  thorns: '40% of blows leave the attacker bleeding',
  viscosity: 'defers 30% of heavy hits over 3 turns',
  camouflage: 'tall grass hides you',
};

export interface ServiceRequest {
  service: ServiceId;
  itemId?: string;
  /** which enchantment or glyph (enchant) */
  enchant?: string;
  /** the price the buyer agreed to */
  price: number;
}

export const SCOUT_KINDS = ['danger', 'prize', 'way'] as const;
export type ScoutKind = (typeof SCOUT_KINDS)[number];

export interface ServiceTarget {
  item: Item;
  price: number;
  /** what it takes from the hero's mind, on top of any gold */
  sanity?: number;
  worn: boolean;
  /** why this one can't be done, or null */
  refusal: string | null;
}

export interface ServiceOffer {
  id: ServiceId;
  targets: ServiceTarget[];
  /** cheapest price that can actually be bought now, or null when there is nothing to do */
  from: number | null;
  /** paid in sanity, not gold */
  sanity?: number;
  /** why a service without targets can't be had right now */
  refusal?: string | null;
}

/** Services done to the hero or the floor, not to an item. */
export const PLAIN_SERVICES: ReadonlySet<ServiceId> = new Set(['refuel', 'mend', 'steady', 'alms', 'survey', 'whisper']);
/** Services that ask for a choice first (sent as `enchant`). */
export function serviceChoices(id: ServiceId, floor: DungeonFloor): { id: string; name: string; slot: 'weapon' | 'armor' | 'any'; text: string }[] {
  if (id === 'enchant') return merchantOf(floor).enchants.map((e) => ({ id: e, name: e[0].toUpperCase() + e.slice(1), slot: isGlyph(e) ? 'armor' : 'weapon', text: ENCHANT_TEXT[e] }));
  if (id === 'edge') return EDGE_DEFS.map((e) => ({ id: e.id, name: `${e.icon} ${e.name}`, slot: e.slot, text: e.text }));
  if (id === 'imbue') return imbueThemes(floor).map((t) => ({ id: t, name: THEME_META[t].name, slot: 'any', text: 'Pick it to see what each piece would gain.' }));
  if (id === 'attune') return runesOf(floor).map((r) => ({ id: r, name: RUNE_DEFS[r].name, slot: 'any', text: `On a weapon: ${RUNE_DEFS[r].weaponDesc}. On armor: ${RUNE_DEFS[r].armorDesc}.` }));
  return [];
}

/** The kinds of property this smith can work today: fixed by the floor, so waiting or reloading changes nothing. */
export function imbueThemes(floor: DungeonFloor): GearTheme[] {
  const has = (t: GearTheme, slot: AffixDef['slot']) => AFFIX_DEFS.some((d) => d.theme === t && d.slot === slot && d.tier === 'notable');
  const all = (Object.keys(THEME_META) as GearTheme[]).filter((t) => has(t, 'weapon') && has(t, 'armor'));
  return new SeededRNG(hashSeed(`${floor.seed}|imbue`)).shuffle(all).slice(0, ECONOMY.services.imbue.themes);
}

/** Does this item already carry that choice? */
export function carriesChoice(id: ServiceId, item: Item, choice: string): boolean {
  if (id === 'enchant') return (item.category === 'armor' ? item.glyph : item.enchant) === choice;
  if (id === 'edge') return Boolean(item.edges?.includes(choice));
  return id === 'attune' && item.socketedRune === choice;
}

const isGear = (i: Item) => (i.category === 'weapon' || i.category === 'armor' || i.category === 'ring' || i.category === 'wand') && !CLASS_TOOLS.has(i.templateId) && !isArtifact(i) && !i.questId;

/** Why this hero can't give up that much of their mind, or null. A shaken hero has nothing to sell. */
export function sanityRefusal(hero: Hero, cost: number): string | null {
  const need = cost + ECONOMY.services.sanitySpare;
  return sanityOf(hero) >= need ? null : `It wants no part of a mind this worn (needs ${need} sanity).`;
}

/** What a plain service would cost this hero, and why it can't be had. Null when it isn't worth showing at all. */
export function plainQuote(id: ServiceId, hero: Hero, floor: DungeonFloor): { price: number; sanity?: number; refusal: string | null } | null {
  const m = merchantOf(floor);
  const s = ECONOMY.services;
  const mult = floorPriceMult(floor);
  const had = (key: string) => m.done?.includes(key) ?? false;
  const mine = had(`${id}:${hero.id}`) ? 'Once at each merchant.' : null;
  switch (id) {
    case 'refuel': {
      const room = Math.round(TORCH_MAX - torchFuel(hero));
      return { price: tidyPrice(room * s.refuel.perOil * mult), refusal: hero.singleLight ? 'Nothing feeds this torch.' : room < s.refuel.least ? 'Your torch is full enough.' : null };
    }
    case 'mend':
      return { price: tidyPrice(mendPrice(floor.depth) * mult), refusal: mine ?? (hero.hp >= hero.maxHp && !hero.statuses.some((x) => HURTS.has(x.kind)) ? 'You are not hurt.' : null) };
    case 'steady':
      return { price: tidyPrice(s.steady.price * mult), refusal: mine ?? (sanityOf(hero) >= SANITY.max && (hero.sanityWard ?? 0) >= s.steady.ward ? 'Your mind is already as steady as it gets.' : null) };
    case 'survey':
      return { price: tidyPrice(s.survey.price * mult), refusal: had(id) ? 'You have had the survey of this floor.' : null };
    case 'alms':
      return !had(id) && almsFor(hero) ? { price: 0, refusal: null } : null;
    case 'whisper':
      return { price: 0, sanity: s.whisper.sanity, refusal: had(id) ? 'It has told you all it knows.' : sanityRefusal(hero, s.whisper.sanity) };
    default:
      return null;
  }
}

/** What a hero with nothing left is given, or null. Light comes first: it is what they can't find in the dark. */
export function almsFor(hero: Hero): 'oil_flask' | 'ration' | null {
  const s = ECONOMY.services.alms;
  if (hero.gold >= s.purseUnder) return null;
  const has = (c: string) => hero.inventory.some((i) => i.category === c);
  if (!hero.singleLight && torchFuel(hero) < s.oilUnder && !has('fuel')) return 'oil_flask';
  return hungerOf(hero) >= HUNGER_PECKISH && !has('food') ? 'ration' : null;
}

/** What a mending takes away. */
const HURTS: ReadonlySet<string> = new Set(['poison', 'bleeding', 'burning', 'weakness', 'slow', 'chill']);

/**
 * What an exchange or a barter gives. Fixed by the item and the floor, so asking again after a reload gives the same
 * answer. An exchange keeps the kind, tier and level; a barter raises the tier.
 */
export function exchanged(item: Item, floor: DungeonFloor, raise: boolean): Item | null {
  const rank = rarityRank(itemRarity(item)) + (raise ? 1 : 0);
  const rarity = RARITIES[rank] as Rarity | undefined;
  if (!rarity) return null;
  const rng = new SeededRNG(hashSeed(`${floor.seed}|merchant|${raise ? 'barter' : 'exchange'}|${item.id}`));
  const gear = item.category === 'weapon' || item.category === 'armor';
  const pool = (item.category === 'ring' ? [...ALL_RINGS] : item.category === 'wand' ? [...ALL_WANDS]
    : raise ? gearPool(item.category as 'weapon' | 'armor', floor.depth)
      : Object.values(ITEM_TEMPLATES).filter((t) => t.category === item.category && t.tier === item.tier && !t.alwaysIdentified && !t.exotic && !CLASS_TOOLS.has(t.templateId)).map((t) => t.templateId)
  ).filter((t) => t !== item.templateId);
  if (!pool.length) return null;
  const out = createItemFromTemplate(rng.pick(pool), `${item.id}_${raise ? 'b' : 'x'}`, { identified: true, level: 0, cursed: false });
  applyRarity(out, rarity, rng, { classic: floor.classicGear });
  out.cursed = false;
  out.cursedKnown = true;
  if (gear || !raise) out.level = Math.max(raise ? out.level : 0, item.level);
  out.transmuted = true;
  return out;
}

/**
 * The pattern this smith would pour a piece into, or undefined. Fixed by the item and the floor, so what is quoted is
 * what comes out. This region's patterns first; past the tier they come in, any region's.
 */
export function recastPattern(item: Item, floor: DungeonFloor): ExpansionItem | undefined {
  const cat = item.category;
  if ((cat !== 'weapon' && cat !== 'armor') || floor.classicGear || item.questId || isArtifact(item) || CLASS_TOOLS.has(item.templateId)) return undefined;
  if (EXPANSION_BY_ID.has(item.templateId) || ITEM_TEMPLATES[item.templateId]?.alwaysIdentified) return undefined;
  const own = regionalPool(floor.region, cat, item.tier);
  const pool = own.length ? own : EXPANSION_ITEMS.filter((d) => d.category === cat && d.tier === item.tier && d.regions.length);
  return pool.length ? new SeededRNG(hashSeed(`${floor.seed}|recast|${item.id}`)).pick(pool) : undefined;
}

/** Pour it: the new pattern's numbers, with everything the piece had earned laid over them again. */
function recastInto(item: Item, d: ExpansionItem): void {
  const plain = createItemFromTemplate(d.id, item.id, { identified: true });
  const worth = plain.value / Math.max(1, ITEM_TEMPLATES[item.templateId]?.value ?? plain.value);
  const { templateId, name, color, description, tier, strReq, minDmg, maxDmg, accuracyMod, delayMod, minDr, maxDr } = plain;
  Object.assign(item, { templateId, name, color, description, tier, strReq, minDmg, maxDmg, accuracyMod, delayMod, minDr, maxDr, value: Math.round(item.value * worth), recast: true });
  if (item.tradeoff) layTradeoff(item, item.tradeoff); // a Reinforced coat stays one: its numbers and its name
  for (const a of item.affixes ?? []) AFFIX_BY_ID.get(a)?.apply?.(item);
  if (item.edges?.includes('vicious')) item.maxDmg = (item.maxDmg ?? 4) + 1;
}

export type ServiceCtx = Pick<ConsumeCtx, 'hero' | 'events' | 'log' | 'identifyTemplate' | 'isIdentified' | 'displayName' | 'recalc' | 'competitive'> & {
  /** The next floor as it will be, without going there; null when there is none. */
  peekNext?: () => DungeonFloor | null;
};

function owned(hero: Hero): { item: Item; worn: boolean }[] {
  const worn = wornItems(hero);
  return [...worn.map((item) => ({ item, worn: true })), ...hero.inventory.map((item) => ({ item, worn: false }))];
}

export function isGlyph(id: string): boolean {
  return (ARMOR_GLYPHS as readonly string[]).includes(id);
}

/** Everything the merchant could do this service for, with its price. */
export function serviceTargets(service: ServiceId, hero: Hero, floor: DungeonFloor, known: (i: Item) => boolean): ServiceTarget[] {
  const m = merchantOf(floor);
  if (m.closed || !MERCHANT_DEFS[m.kind].services.includes(service) || service === 'restock') return [];
  const mult = floorPriceMult(floor);
  const s = ECONOMY.services;
  const out: ServiceTarget[] = [];
  for (const { item, worn } of owned(hero)) {
    const visiblyCursed = item.cursed && item.cursedKnown;
    // an unidentified piece is never priced by its level: that would tell the player what it is
    const gate = !known(item) ? 'Identify it first.' : visiblyCursed ? 'The curse must be lifted first.' : null;
    if (service === 'temper') {
      if (!canTemper(m.kind, item)) continue;
      const waiting = hero.edgeOffer ? 'Choose the edge you were offered first.' : null;
      out.push({ item, worn, price: tidyPrice(temperPrice(known(item) ? item.level : 0, m.tempers) * mult), refusal: gate ?? waiting ?? (m.tempers >= s.temper.perMerchant ? 'The forge is spent. Another smith, another day.' : null) });
    } else if (service === 'edge') {
      if (item.category !== 'weapon' && item.category !== 'armor') continue;
      const full = (item.edges?.length ?? 0) >= s.edge.most ? 'It can hold no more edges.' : null;
      out.push({ item, worn, price: tidyPrice(edgePrice(item.tier) * mult), refusal: gate ?? (item.honed ? 'A smith has already set an edge on it.' : full) });
    } else if (service === 'imbue') {
      const why = imbueRefusal(item);
      const takes = item.category === 'weapon' || item.category === 'armor' || item.category === 'ring';
      // an unread piece stays on the list: leaving it off would tell the player how fine it is
      if (floor.classicGear || !takes || (why && known(item) && !item.imbued)) continue;
      // worked cold: a curse is no hindrance, for those who mean to keep it
      out.push({ item, worn, price: tidyPrice(imbuePrice(item.tier, known(item) ? rarityRank(itemRarity(item)) : 0) * mult), refusal: !known(item) ? 'Identify it first.' : why });
    } else if (service === 'attune') {
      if (item.category !== 'weapon' && item.category !== 'armor') continue;
      out.push({ item, worn, price: tidyPrice(s.attune.price * (item.socketedRune ? s.attune.replace : 1) * mult), refusal: gate });
    } else if (service === 'extract') {
      if (!item.socketedRune) continue;
      out.push({ item, worn, price: tidyPrice(s.extract.price * mult), refusal: gate });
    } else if (service === 'recast') {
      const to = recastPattern(item, floor);
      if (!to) continue;
      const rank = rarityRank(itemRarity(item));
      const kept = item.recast ? 'It has been recast once already.' : rank >= 4 ? 'No smith would melt that down.' : null;
      out.push({ item, worn, price: tidyPrice((s.recast.base + s.recast.perTier * (item.tier ?? 1) + s.recast.perRank * (known(item) ? rank : 0)) * mult), refusal: gate ?? kept });
    } else if (service === 'transmute' || service === 'barter') {
      if (worn || !isGear(item)) continue;
      const rank = rarityRank(itemRarity(item));
      const raise = service === 'barter';
      if (raise && (rank < 2 || rank > 3)) continue;
      const kept = item.locked ? 'Locked: unlock it first.' : item.favorite ? 'Favourite.' : null;
      const spent = raise ? (m.done?.includes('barter') ? 'Once was enough.' : sanityRefusal(hero, s.barter.sanity)) : item.transmuted ? 'It has been exchanged once already.' : null;
      out.push({ item, worn, price: raise ? 0 : tidyPrice(transmutePrice(rank) * mult), ...(raise ? { sanity: s.barter.sanity } : {}), refusal: gate ?? kept ?? spent });
    } else if (service === 'charge') {
      if (item.category !== 'wand' || !item.maxCharges || (known(item) && (item.charges ?? 0) >= item.maxCharges)) continue;
      out.push({ item, worn, price: gate ? 0 : tidyPrice(chargePrice(item) * mult), refusal: gate });
    } else if (service === 'unname') {
      if (!visiblyCursed) continue;
      out.push({ item, worn, price: 0, sanity: s.unname.sanity, refusal: sanityRefusal(hero, s.unname.sanity) });
    } else if (service === 'enchant') {
      if (item.category !== 'weapon' && item.category !== 'armor') continue;
      const has = item.category === 'weapon' ? item.enchant : item.glyph;
      out.push({ item, worn, price: tidyPrice(enchantPrice(item.tier, Boolean(has)) * mult), refusal: gate });
    } else if (service === 'rework') {
      if (!retuneTarget(item)) continue;
      out.push({ item, worn, price: tidyPrice(reworkPrice(rarityRank(itemRarity(item)), item.retunes) * mult), refusal: gate ?? retuneRefusal(item, floor.depth > 25 ? 4 : RETUNES) });
    } else if (service === 'identify') {
      if (known(item) || item.questId) continue;
      out.push({ item, worn, price: tidyPrice(ECONOMY.services.identify.price * mult), refusal: null });
    } else if (service === 'bargain') {
      if (!visiblyCursed) continue;
      out.push({ item, worn, price: 0, refusal: hero.packDebt ? 'Settle the last debt first.' : null });
    } else if (service === 'uncurse') {
      if (!visiblyCursed) continue;
      out.push({ item, worn, price: tidyPrice(ECONOMY.services.uncurse.price * mult), refusal: null });
    }
  }
  return out;
}

export function restockQuote(floor: DungeonFloor): number {
  return tidyPrice(restockPrice(floor.depth, merchantOf(floor).restocks) * floorPriceMult(floor));
}

/** What holding this ware costs, or null when it can't be held. */
export function holdDeposit(floor: DungeonFloor, itemId: string): number | null {
  const ware = floor.shopItems.find((s) => s.item.id === itemId);
  if (!ware || ware.held || merchantOf(floor).closed) return null;
  const { share, min } = ECONOMY.services.hold;
  const due = Math.max(min, Math.ceil(ware.price * share));
  return due < ware.price ? due : null;
}

export function scoutPrice(floor: DungeonFloor): number {
  const { base, perFloor } = ECONOMY.services.scout;
  return tidyPrice((base + perFloor * floor.depth) * floorPriceMult(floor));
}

const WORDS: Partial<Record<NonNullable<RoomRect['kind']>, string>> = {
  treasure: 'a treasure room', chasm_vault: 'a vault across a chasm', barricade_vault: 'a vault behind a barricade', puzzle_vault: 'a puzzle vault',
  timed_arena: 'an arena', library: 'a library', garden: 'a garden', shop: 'a merchant',
};

/** Record a next-floor preparation bought from a merchant (TW-931). Shared by solo and co-op. */
export function recordFloorPrep(hero: Hero, nextDepth: number, kind: ScoutKind): void {
  if (!hero.nextFloorPrep || hero.nextFloorPrep.depth !== nextDepth) {
    hero.nextFloorPrep = { depth: nextDepth, kinds: [kind] };
  } else if (!hero.nextFloorPrep.kinds.includes(kind)) {
    hero.nextFloorPrep.kinds.push(kind);
  }
}

/** Apply any merchant preparation bought for this floor upon arrival (TW-931). Shared by solo and co-op. */
export function applyFloorPrep(hero: Hero, floor: DungeonFloor, log: (t: string, tone: 'positive' | 'info') => void): void {
  const prep = hero.nextFloorPrep;
  if (!prep || prep.depth !== floor.depth) return;
  hero.nextFloorPrep = undefined;
  for (const kind of prep.kinds) {
    if (kind === 'danger') {
      const ward = Math.max(12, Math.round(hero.maxHp * 0.35));
      hero.shield = Math.max(hero.shield ?? 0, ward);
      let traps = 0;
      for (const t of floor.tiles) {
        if (t.type === TileType.TrapHidden) {
          t.type = TileType.TrapRevealed;
          t.explored = true;
          traps++;
        }
      }
      log(`🧭 Forewarned: a ward of +${ward} shielding holds for this floor${traps ? `, and ${traps} hidden ${traps === 1 ? 'trap is' : 'traps are'} marked` : ''}.`, 'positive');
    } else if (kind === 'prize') {
      const seams = openSeams(floor);
      for (const c of floor.chests) {
        const cell = floor.tiles[c.y * floor.width + c.x];
        if (cell) cell.explored = true;
      }
      log(`🧭 Charted: ${floor.chests.length ? `${floor.chests.length} ${floor.chests.length === 1 ? 'chest' : 'chests'}` : 'the vaults'}${seams ? ` and ${seams} hidden ${seams === 1 ? 'thing' : 'things'}` : ''} marked on this floor.`, 'positive');
    } else if (kind === 'way') {
      const exitCell = floor.tiles[floor.exit.y * floor.width + floor.exit.x];
      if (exitCell) exitCell.explored = true;
      const oil = Math.round(addFuel(hero, 25));
      log(`🧭 Waymarked: the stair down is marked${oil > 0 ? ` and your lamp topped up (+${oil} oil)` : ''}.`, 'positive');
    }
  }
}

/** #2618: one true fact about a floor, read off the floor itself. */
export function scoutFact(next: DungeonFloor, kind: ScoutKind): string {
  const at = `Floor ${next.depth}`;
  if (kind === 'danger') {
    const boss = next.enemies.find((e) => e.isBoss);
    if (boss) return `${at}: ${boss.name} holds it.`;
    const mod = next.modifier ? FLOOR_MODIFIER_META[next.modifier] : null;
    if (mod) return `${at}: ${mod.name}. ${mod.desc}`;
    const elite = next.enemies.find((e) => e.eliteAffix);
    if (elite) return `${at}: ${elite.name} hunts there. Go in ready.`;
    const traps = next.tiles.filter((t) => t.type === TileType.TrapHidden || t.type === TileType.TrapRevealed).length;
    return `${at}: ${next.enemies.length} foes and ${traps} ${traps === 1 ? 'trap' : 'traps'}. Nothing out of the ordinary.`;
  }
  if (kind === 'prize') {
    const rooms = [...new Set(next.rooms.map((r) => r.kind && WORDS[r.kind]).filter(Boolean))];
    const chests = next.chests.filter((c) => !c.opened).length;
    const parts = [...rooms, ...(chests ? [`${chests} ${chests === 1 ? 'chest' : 'chests'}`] : [])];
    return parts.length ? `${at}: ${parts.join(', ')}.` : `${at}: little worth the walk.`;
  }
  const dx = next.exit.x - next.entrance.x;
  const dy = next.exit.y - next.entrance.y;
  const ns = Math.abs(dy) * 2 > Math.abs(dx) ? (dy < 0 ? 'north' : 'south') : '';
  const ew = Math.abs(dx) * 2 > Math.abs(dy) ? (dx < 0 ? 'west' : 'east') : '';
  const steps = findPath(next, next.entrance.x, next.entrance.y, next.exit.x, next.exit.y, {}).length;
  return `${at}: the way down lies ${ns}${ns && ew ? '-' : ''}${ew} of where you arrive${steps ? `, about ${steps} steps` : ''}.`;
}

/** `hero.gold` is the purse that pays (co-op hands in the party's). */
export function serviceOffers(hero: Hero, floor: DungeonFloor, known: (i: Item) => boolean): ServiceOffer[] {
  const m = merchantOf(floor);
  if (m.closed) return [];
  const alms = plainQuote('alms', hero, floor);
  const ids: ServiceId[] = [...(alms && m.kind !== 'lampless' ? (['alms'] as const) : []), ...MERCHANT_DEFS[m.kind].services];
  return ids.map((id): ServiceOffer => {
    if (PLAIN_SERVICES.has(id)) {
      const q = plainQuote(id, hero, floor)!;
      return { id, targets: [], from: q.refusal ? null : q.price, refusal: q.refusal, ...(q.sanity ? { sanity: q.sanity } : {}) };
    }
    if (id === 'restock') return { id, targets: [], from: restockQuote(floor) };
    if (id === 'scout') return { id, targets: [], from: scoutPrice(floor) };
    const targets = serviceTargets(id, hero, floor, known);
    const open = targets.filter((t) => !t.refusal).map((t) => t.price);
    const sanity = targets[0]?.sanity;
    return { id, targets, from: open.length ? Math.min(...open) : null, ...(sanity ? { sanity } : {}) };
  });
}

/** Exactly what was quoted, whatever gear says about gaining sanity. */
function payInMind(hero: Hero, cost: number): void {
  hero.sanity = Math.max(0, sanityOf(hero) - cost);
}

function performPlain(ctx: ServiceCtx, floor: DungeonFloor, purse: number, req: ServiceRequest): TxResult<{ paid: number; upgraded?: boolean }> {
  const { hero } = ctx;
  const m = merchantOf(floor);
  const no = (reason: string) => ({ ok: false as const, reason });
  // co-op buys from the party's purse, which is the one that decides who needs a hand
  const q = plainQuote(req.service, req.service === 'alms' ? { ...hero, gold: purse } : hero, floor);
  if (!q) return no('There is nothing to do.');
  if (q.refusal) return no(q.refusal);
  if (req.price !== q.price) return no('The price has changed.');
  if (purse < q.price) return no(`Not enough gold (need ${q.price}g).`);
  const s = ECONOMY.services;
  const once = (key: string) => (m.done ??= []).push(key);
  switch (req.service) {
    case 'refuel': {
      const got = Math.round(addFuel(hero, TORCH_MAX));
      ctx.log(`🛢️ The lamp is filled to the brim (+${got} oil).`, 'positive');
      break;
    }
    case 'mend': {
      const got = hero.maxHp - hero.hp;
      hero.hp = hero.maxHp;
      hero.statuses = hero.statuses.filter((x) => !HURTS.has(x.kind));
      once(`mend:${hero.id}`);
      ctx.recalc();
      ctx.log(`🩹 Cleaned, stitched and salted (+${got} HP).`, 'positive');
      break;
    }
    case 'steady': {
      const got = Math.round(restoreSanity(hero, s.steady.sanity));
      hero.sanityWard = Math.max(hero.sanityWard ?? 0, s.steady.ward);
      once(`steady:${hero.id}`);
      ctx.log(`🪑 You sit where the light is good and nobody asks you anything${got > 0 ? ` (+${got} sanity)` : ''}. For ${s.steady.ward} turns the dark weighs a quarter as much.`, 'positive');
      break;
    }
    case 'alms': {
      const tpl = almsFor({ ...hero, gold: purse })!;
      const gift = createItemFromTemplate(tpl, `alms_${floor.depth}_${hero.id}`, { identified: true });
      once('alms');
      ctx.log(`🤲 "${tpl === 'ration' ? 'Eat' : 'Take a light'}. Pay whoever is next in need of it." You are given ${gift.name}.`, 'positive');
      addToPack(hero, gift, true);
      break;
    }
    case 'survey':
    case 'whisper': {
      once(req.service);
      if (req.service === 'whisper') {
        payInMind(hero, s.whisper.sanity);
        ctx.log(`👁️ It tells you, in your own voice (−${s.whisper.sanity} sanity).`, 'danger');
        const next = ctx.peekNext?.() ?? null;
        if (next) {
          for (const k of SCOUT_KINDS) {
            ctx.log(`👁️ ${scoutFact(next, k)}`, 'info');
            recordFloorPrep(hero, next.depth, k);
          }
        }
      }
      const n = openSeams(floor);
      ctx.log(n ? `🗺️ ${n} hidden ${n === 1 ? 'thing is' : 'things are'} marked on this floor.` : '🗺️ Nothing on this floor is hidden.', 'positive');
      break;
    }
  }
  return { ok: true, value: { paid: q.price } };
}

/** Do the work. Nothing changes unless it all can; the caller takes `paid` from the purse. */
export function performService(ctx: ServiceCtx, floor: DungeonFloor, purse: number, req: ServiceRequest): TxResult<{ paid: number; upgraded?: boolean }> {
  const m = merchantOf(floor);
  const no = (reason: string) => ({ ok: false as const, reason });
  if (req.service === 'hold') {
    const due = holdDeposit(floor, String(req.itemId ?? ''));
    if (due === null) return no('That can not be held.');
    if (req.price !== due) return no('The price has changed.');
    if (purse < due) return no(`Not enough gold (need ${due}g).`);
    const ware = floor.shopItems.find((s) => s.item.id === req.itemId)!;
    ware.held = true;
    ware.price -= due;
    ctx.log(`🤝 ${ctx.displayName(ware.item)} is put by for you: ${ware.price}g to pay.`, 'loot');
    return { ok: true, value: { paid: due } };
  }
  const alms = req.service === 'alms' && m.kind !== 'lampless';
  if (m.closed || (!alms && !MERCHANT_DEFS[m.kind].services.includes(req.service))) return no('This merchant does not do that.');
  if (PLAIN_SERVICES.has(req.service)) return performPlain(ctx, floor, purse, req);
  if (req.service === 'scout') {
    const kind = SCOUT_KINDS.find((k) => k === req.enchant);
    if (!kind) return no('Ask about one thing.');
    if (m.scouted?.[kind]) return no('You have had that report.');
    const price = scoutPrice(floor);
    if (req.price !== price) return no('The price has changed.');
    if (purse < price) return no(`Not enough gold (need ${price}g).`);
    const next = ctx.peekNext?.() ?? null;
    if (!next) return no('Nobody has been further down than this.');
    const text = scoutFact(next, kind);
    m.scouted = { ...m.scouted, [kind]: text };
    recordFloorPrep(ctx.hero, next.depth, kind);
    ctx.log(`🧭 ${text}`, 'info');
    return { ok: true, value: { paid: price } };
  }
  if (req.service === 'restock') {
    const price = restockQuote(floor);
    if (req.price !== price) return no('The price has changed.');
    if (purse < price) return no(`Not enough gold (need ${price}g).`);
    restockShop(floor);
    ctx.log(`🔄 The ${MERCHANT_DEFS[m.kind].name} clears the tables and lays out new wares.`, 'loot');
    return { ok: true, value: { paid: price } };
  }
  const t = serviceTargets(req.service, ctx.hero, floor, ctx.isIdentified).find((x) => x.item.id === req.itemId);
  if (!t) return no('There is nothing to do for that.');
  if (t.refusal) return no(t.refusal);
  if (req.price !== t.price) return no('The price has changed.');
  if (purse < t.price) return no(`Not enough gold (need ${t.price}g).`);
  const { item } = t;
  const choice = String(req.enchant ?? '');
  const once = (key: string) => (m.done ??= []).push(key);
  const name = ctx.displayName(item);
  switch (req.service) {
    case 'temper':
      m.tempers++;
      empowerItem(ctx, item, `⚒️ The smith works ${name}: it is now %s.`);
      return { ok: true, value: { paid: t.price, upgraded: true } };
    case 'enchant': {
      const id = String(req.enchant ?? '');
      if (!m.enchants.includes(id) || isGlyph(id) !== (item.category === 'armor')) return no('That enchantment is not on offer for this.');
      if ((item.category === 'armor' ? item.glyph : item.enchant) === id) return no('It already carries that.');
      if (item.category === 'armor') item.glyph = id as ArmorGlyph;
      else item.enchant = id as WeaponEnchant;
      ctx.recalc();
      ctx.events.emit({ type: 'item_upgraded', itemId: item.id, itemName: ctx.displayName(item), level: item.level, kind: 'enchant', x: ctx.hero.x, y: ctx.hero.y });
      ctx.log(`✨ Runes settle into ${name}: ${id[0].toUpperCase()}${id.slice(1)}.`, 'positive');
      return { ok: true, value: { paid: t.price } };
    }
    case 'rework': {
      const done = retune(item, floor.depth > 25 ? 4 : RETUNES);
      if (!done) return no('There is nothing else it could become.');
      ctx.recalc();
      ctx.events.emit({ type: 'item_upgraded', itemId: item.id, itemName: ctx.displayName(item), level: item.level, kind: 'enchant', x: ctx.hero.x, y: ctx.hero.y });
      ctx.log(`🔧 ${name}: ${done.from.name} is worked into ${done.to.name}. ${done.to.text}`, 'positive');
      return { ok: true, value: { paid: t.price } };
    }
    case 'imbue': {
      if (!(imbueThemes(floor) as string[]).includes(choice)) return no('That is not something this smith can do.');
      if (!imbueResult(item, choice as GearTheme)) return no('Nothing of that kind fits it.');
      const def = imbue(item, choice as GearTheme)!;
      ctx.recalc();
      ctx.events.emit({ type: 'item_upgraded', itemId: item.id, itemName: ctx.displayName(item), level: item.level, kind: 'enchant', x: ctx.hero.x, y: ctx.hero.y });
      ctx.log(`⚒️ ${name} takes the work: ${def.name}. ${def.text}`, 'positive');
      return { ok: true, value: { paid: t.price, upgraded: true } };
    }
    case 'edge': {
      const def = EDGE_BY_ID.get(choice);
      if (!def || def.slot !== item.category) return no('Choose an edge that fits it.');
      if (!applyEdge(item, choice)) return no('It already carries that.');
      item.honed = true;
      ctx.recalc();
      ctx.events.emit({ type: 'item_upgraded', itemId: item.id, itemName: name, level: item.level, kind: 'enchant', x: ctx.hero.x, y: ctx.hero.y });
      ctx.log(`🗡️ The smith sets a ${def.name} edge on ${name}. ${def.text}`, 'positive');
      return { ok: true, value: { paid: t.price, upgraded: true } };
    }
    case 'charge': {
      const got = (item.maxCharges ?? 0) - (item.charges ?? 0);
      if (got <= 0) return no('It is full.');
      item.charges = item.maxCharges;
      ctx.log(`⚡ ${name} hums again (+${got} charge${got === 1 ? '' : 's'}).`, 'positive');
      return { ok: true, value: { paid: t.price } };
    }
    case 'attune': {
      if (!runesOf(floor).includes(choice as RuneId)) return no('That rune is not on offer here.');
      if (item.socketedRune === choice) return no('It already carries that.');
      item.socketedRune = choice as RuneId;
      ctx.recalc();
      ctx.events.emit({ type: 'item_upgraded', itemId: item.id, itemName: name, level: item.level, kind: 'enchant', x: ctx.hero.x, y: ctx.hero.y });
      ctx.log(`🔥 ${RUNE_DEFS[choice as RuneId].name} is cut into ${name}.`, 'positive');
      return { ok: true, value: { paid: t.price } };
    }
    case 'extract': {
      const rune = item.socketedRune!;
      item.socketedRune = undefined;
      addToPack(ctx.hero, createItemFromTemplate(RUNE_DEFS[rune].templateId, `${item.id}_rune_${floor.depth}_${m.done?.length ?? 0}`, { identified: true }), true);
      once(`extract:${item.id}`);
      ctx.recalc();
      ctx.log(`🫳 The ${RUNE_DEFS[rune].name} comes out of ${name} whole, and into your pack.`, 'positive');
      return { ok: true, value: { paid: t.price } };
    }
    case 'recast': {
      const to = recastPattern(item, floor);
      if (!to) return no('There is no pattern here for that.');
      recastInto(item, to);
      ctx.recalc();
      ctx.events.emit({ type: 'item_upgraded', itemId: item.id, itemName: ctx.displayName(item), level: item.level, kind: 'enchant', x: ctx.hero.x, y: ctx.hero.y });
      ctx.log(`🔥 ${name} goes into the fire and comes out ${ctx.displayName(item)}. ${to.innate!.text}`, 'positive');
      return { ok: true, value: { paid: t.price } };
    }
    case 'transmute':
    case 'barter': {
      const raise = req.service === 'barter';
      const got = exchanged(item, floor, raise);
      if (!got) return no('There is nothing to give you for that.');
      // out and in within one step: the pack never holds both, and never neither
      const at = ctx.hero.inventory.indexOf(item);
      ctx.hero.inventory.splice(at, 1);
      for (let i = 0; i < ctx.hero.quickslots.length; i++) if (ctx.hero.quickslots[i] === item.id) ctx.hero.quickslots[i] = null;
      addToPack(ctx.hero, got, true);
      if (raise) {
        (m.done ??= []).push('barter');
        payInMind(ctx.hero, ECONOMY.services.barter.sanity);
      }
      ctx.log(raise ? `⚖️ It takes ${name} from your hands without touching them, and ${ctx.displayName(got)} is there instead (−${ECONOMY.services.barter.sanity} sanity).` : `♻️ ${name} goes under the counter. ${ctx.displayName(got)} comes up.`, 'loot');
      return { ok: true, value: { paid: t.price } };
    }
    case 'unname':
      item.cursed = false;
      item.cursedKnown = true;
      payInMind(ctx.hero, ECONOMY.services.unname.sanity);
      ctx.recalc();
      ctx.log(`🌑 It says a word you can't keep hold of, and the curse on ${item.name} is not there any more (−${ECONOMY.services.unname.sanity} sanity).`, 'positive');
      return { ok: true, value: { paid: 0 } };
    case 'identify':
      item.identified = true;
      item.cursedKnown = true;
      if (item.category === 'potion' || item.category === 'scroll') ctx.identifyTemplate(item.templateId);
      ctx.log(`🔎 Identified: ${ctx.displayName(item)}.`, 'positive');
      return { ok: true, value: { paid: t.price } };
    case 'bargain': {
      const { slots, floors } = ECONOMY.services.bargain;
      ctx.hero.packDebt = { slots, floors };
      item.cursed = false;
      item.cursedKnown = true;
      ctx.recalc();
      ctx.log(`📜 The curse on ${item.name} breaks. ${slots} pack slots are tied up for ${floors} new floors.`, 'positive');
      return { ok: true, value: { paid: 0 } };
    }
    default:
      item.cursed = false;
      item.cursedKnown = true;
      ctx.recalc();
      ctx.log(`🕊️ The curse on ${item.name} breaks.`, 'positive');
      return { ok: true, value: { paid: t.price } };
  }
}
