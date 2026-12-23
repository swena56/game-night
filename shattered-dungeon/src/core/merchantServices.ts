/**
 * What a merchant does for gold besides selling: tempering, enchanting, identifying, lifting curses and laying out new
 * wares. Shared by the solo and co-op engines. Every service quotes a price first and is refused if the quote no longer
 * holds, so a double tap can never pay twice for something the player did not see the price of.
 */
import type { ConsumeCtx } from './actions/consumables';
import { empowerItem } from './actions/consumables';
import { canTemper, ECONOMY, enchantPrice, MERCHANT_DEFS, restockPrice, reworkPrice, temperPrice, tidyPrice, type ServiceId } from './economy';
import { ARMOR_GLYPHS, itemRarity, rarityRank, retune, retuneRefusal, retuneTarget } from './itemRarity';
import type { TxResult } from './merchant';
import { floorPriceMult, merchantOf, restockShop } from './merchantStock';
import { FLOOR_MODIFIER_META } from './content';
import { findPath } from './pathfinding';
import { TileType, type RoomRect } from './types';
import type { ArmorGlyph, DungeonFloor, Hero, Item, WeaponEnchant } from './types';

export const SERVICE_META: Record<ServiceId, { name: string; icon: string; text: string }> = {
  temper: { name: 'Temper', icon: '⚒️', text: '+1 to one piece of gear. Dearer the finer it already is, and with each work here.' },
  enchant: { name: 'Enchant', icon: '✨', text: 'Cut an enchantment of your choice into your weapon, or a glyph into your armor.' },
  rework: { name: 'Rework a property', icon: '🔧', text: 'Change one property for another of its kind. What it becomes is the smith’s to find, not yours to choose; each piece takes this twice at most.' },
  identify: { name: 'Identify', icon: '🔎', text: 'Learn exactly what one item is.' },
  uncurse: { name: 'Lift curse', icon: '🕊️', text: 'Break the curse on one item.' },
  hold: { name: 'Hold a ware', icon: '🤝', text: 'Leave a quarter of the price: it stays here for you and the deposit comes off the bill.' },
  scout: { name: 'Scouting report', icon: '🧭', text: 'One true thing about the next floor: its dangers, its prizes, or the way through.' },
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
  worn: boolean;
  /** why this one can't be done, or null */
  refusal: string | null;
}

export interface ServiceOffer {
  id: ServiceId;
  targets: ServiceTarget[];
  /** cheapest price that can actually be bought now, or null when there is nothing to do */
  from: number | null;
}

export type ServiceCtx = Pick<ConsumeCtx, 'hero' | 'events' | 'log' | 'identifyTemplate' | 'isIdentified' | 'displayName' | 'recalc' | 'competitive'> & {
  /** The next floor as it will be, without going there; null when there is none. */
  peekNext?: () => DungeonFloor | null;
};

function owned(hero: Hero): { item: Item; worn: boolean }[] {
  const worn = [hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring].filter((i): i is Item => Boolean(i));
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
  const out: ServiceTarget[] = [];
  for (const { item, worn } of owned(hero)) {
    const visiblyCursed = item.cursed && item.cursedKnown;
    // an unidentified piece is never priced by its level: that would tell the player what it is
    const gate = !known(item) ? 'Identify it first.' : visiblyCursed ? 'The curse must be lifted first.' : null;
    if (service === 'temper') {
      if (!canTemper(m.kind, item)) continue;
      const waiting = hero.edgeOffer ? 'Choose the edge you were offered first.' : null;
      out.push({ item, worn, price: tidyPrice(temperPrice(known(item) ? item.level : 0, m.tempers) * mult), refusal: gate ?? waiting });
    } else if (service === 'enchant') {
      if (item.category !== 'weapon' && item.category !== 'armor') continue;
      const has = item.category === 'weapon' ? item.enchant : item.glyph;
      out.push({ item, worn, price: tidyPrice(enchantPrice(item.tier, Boolean(has)) * mult), refusal: gate });
    } else if (service === 'rework') {
      if (!retuneTarget(item)) continue;
      out.push({ item, worn, price: tidyPrice(reworkPrice(rarityRank(itemRarity(item)), item.retunes) * mult), refusal: gate ?? retuneRefusal(item) });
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

export function serviceOffers(hero: Hero, floor: DungeonFloor, known: (i: Item) => boolean): ServiceOffer[] {
  const m = merchantOf(floor);
  if (m.closed) return [];
  return MERCHANT_DEFS[m.kind].services.map((id) => {
    if (id === 'restock') return { id, targets: [], from: restockQuote(floor) };
    if (id === 'scout') return { id, targets: [], from: scoutPrice(floor) };
    const targets = serviceTargets(id, hero, floor, known);
    const open = targets.filter((t) => !t.refusal).map((t) => t.price);
    return { id, targets, from: open.length ? Math.min(...open) : null };
  });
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
  if (m.closed || !MERCHANT_DEFS[m.kind].services.includes(req.service)) return no('This merchant does not do that.');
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
      const done = retune(item);
      if (!done) return no('There is nothing else it could become.');
      ctx.recalc();
      ctx.events.emit({ type: 'item_upgraded', itemId: item.id, itemName: ctx.displayName(item), level: item.level, kind: 'enchant', x: ctx.hero.x, y: ctx.hero.y });
      ctx.log(`🔧 ${name}: ${done.from.name} is worked into ${done.to.name}. ${done.to.text}`, 'positive');
      return { ok: true, value: { paid: t.price } };
    }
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
