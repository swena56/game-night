/**
 * Merchant transactions (inventory & loot overhaul), shared by the solo and co-op engines.
 *
 * Every function here is all-or-nothing: it checks the whole request first and changes nothing when any part of it
 * is refused, so a sale can never take an item without paying, pay twice, or leave a stale quickslot. Gold is
 * returned to the caller, which owns the purse (the hero's gold solo, the party's shared gold in co-op).
 */
import { addToPack, bulkProtection, canFit, salvageRefusal, salvageValue, sellRefusal, unitSalePrice } from './inventoryRules';
import type { EvalContext } from './itemEval';
import type { DungeonFloor, Hero, Item } from './types';

/** How many sold items a merchant keeps for buyback. */
export const BUYBACK_LIMIT = 12;

export type TxResult<T> = { ok: true; value: T } | { ok: false; reason: string };

function clearQuickslots(hero: Pick<Hero, 'quickslots'>, itemId: string): void {
  for (let i = 0; i < hero.quickslots.length; i++) if (hero.quickslots[i] === itemId) hero.quickslots[i] = null;
}

function rememberSale(floor: DungeonFloor, item: Item, price: number): void {
  const list = floor.buyback ?? (floor.buyback = []);
  list.push({ item, price });
  while (list.length > BUYBACK_LIMIT) list.shift();
}

export interface SaleLine {
  item: Item;
  quantity: number;
  price: number;
}

/**
 * Price a set of whole stacks for sale. `bulk` applies the bulk protections (favourites, unidentified, Legendary…);
 * a hand sale only the hard refusals (quest, visibly cursed, locked).
 */
export function quoteSale(hero: Hero, itemIds: readonly string[], ctx: EvalContext, bulk: boolean): TxResult<{ lines: SaleLine[]; total: number }> {
  const seen = new Set<string>();
  const lines: SaleLine[] = [];
  for (const id of itemIds) {
    if (seen.has(id)) return { ok: false, reason: 'The same item was listed twice.' };
    seen.add(id);
    const item = hero.inventory.find((i) => i.id === id);
    if (!item) return { ok: false, reason: 'That item is no longer in your backpack.' };
    const why = bulk ? bulkProtection(hero, item, ctx) : sellRefusal(item);
    if (why) return { ok: false, reason: `${item.name}: ${why}` };
    const quantity = Math.max(1, item.quantity);
    lines.push({ item, quantity, price: unitSalePrice(item) * quantity });
  }
  if (!lines.length) return { ok: false, reason: 'Nothing to sell.' };
  return { ok: true, value: { lines, total: lines.reduce((s, l) => s + l.price, 0) } };
}

/** Sell whole stacks. Returns the gold earned; the caller adds it to the purse. */
export function sellItems(hero: Hero, floor: DungeonFloor, itemIds: readonly string[], ctx: EvalContext, bulk: boolean): TxResult<{ lines: SaleLine[]; total: number }> {
  const quote = quoteSale(hero, itemIds, ctx, bulk);
  if (!quote.ok) return quote;
  for (const line of quote.value.lines) {
    const idx = hero.inventory.indexOf(line.item);
    hero.inventory.splice(idx, 1);
    clearQuickslots(hero, line.item.id);
    // buyback keeps the item as it was, marks cleared
    line.item.junk = undefined;
    rememberSale(floor, line.item, line.price);
  }
  return quote;
}

/** Sell one unit (the old one-at-a-time sale), remembered for buyback too. */
export function sellOneUnit(hero: Hero, floor: DungeonFloor, itemId: string): TxResult<{ item: Item; price: number }> {
  const item = hero.inventory.find((i) => i.id === itemId);
  if (!item) return { ok: false, reason: 'That item is no longer in your backpack.' };
  const why = sellRefusal(item);
  if (why) return { ok: false, reason: why };
  const price = unitSalePrice(item);
  let sold: Item;
  if (item.stackable && item.quantity > 1) {
    item.quantity--;
    sold = { ...item, quantity: 1, id: `${item.id}_s${floor.buyback?.length ?? 0}_${item.quantity}` };
  } else {
    hero.inventory.splice(hero.inventory.indexOf(item), 1);
    clearQuickslots(hero, item.id);
    sold = item;
  }
  sold.junk = undefined;
  rememberSale(floor, sold, price);
  return { ok: true, value: { item, price } };
}

/** Buy back something sold to this merchant, at the price it fetched. Returns the gold to take from the purse. */
export function buyBack(hero: Hero, floor: DungeonFloor, itemId: string, purse: number): TxResult<{ item: Item; price: number }> {
  const list = floor.buyback ?? [];
  const idx = list.findIndex((b) => b.item.id === itemId);
  if (idx < 0) return { ok: false, reason: 'The merchant no longer has that.' };
  const entry = list[idx];
  if (purse < entry.price) return { ok: false, reason: `Not enough gold (need ${entry.price}g).` };
  if (!canFit(hero, entry.item)) return { ok: false, reason: 'Your backpack is full.' };
  list.splice(idx, 1);
  addToPack(hero, entry.item, true);
  return { ok: true, value: { item: entry.item, price: entry.price } };
}

/** Break an item (whole stack) down anywhere for a little gold. */
export function salvageItem(hero: Hero, itemId: string): TxResult<{ item: Item; gold: number }> {
  const item = hero.inventory.find((i) => i.id === itemId);
  if (!item) return { ok: false, reason: 'That item is no longer in your backpack.' };
  const why = salvageRefusal(item);
  if (why) return { ok: false, reason: why };
  hero.inventory.splice(hero.inventory.indexOf(item), 1);
  clearQuickslots(hero, item.id);
  return { ok: true, value: { item, gold: salvageValue(item) } };
}

/** Salvage several at once (all-or-nothing). */
export function salvageItems(hero: Hero, itemIds: readonly string[]): TxResult<{ items: Item[]; gold: number }> {
  const items: Item[] = [];
  for (const id of new Set(itemIds)) {
    const item = hero.inventory.find((i) => i.id === id);
    if (!item) return { ok: false, reason: 'That item is no longer in your backpack.' };
    const why = salvageRefusal(item);
    if (why) return { ok: false, reason: `${item.name}: ${why}` };
    items.push(item);
  }
  if (!items.length) return { ok: false, reason: 'Nothing to salvage.' };
  let gold = 0;
  for (const item of items) {
    hero.inventory.splice(hero.inventory.indexOf(item), 1);
    clearQuickslots(hero, item.id);
    gold += salvageValue(item);
  }
  return { ok: true, value: { items, gold } };
}

/**
 * Full backpack: swap a carried item for one on the floor under the hero. The carried item is dropped where the
 * floor item lay (or salvaged), so nothing is lost by accident.
 */
export function swapWithGround(
  hero: Hero,
  floor: DungeonFloor,
  groundItemId: string,
  dropItemId: string,
  mode: 'drop' | 'salvage'
): TxResult<{ taken: Item; given: Item; gold: number }> {
  const gIdx = floor.groundItems.findIndex((g) => g.item.id === groundItemId && g.x === hero.x && g.y === hero.y);
  if (gIdx < 0) return { ok: false, reason: 'That item is not under you.' };
  const given = hero.inventory.find((i) => i.id === dropItemId);
  if (!given) return { ok: false, reason: 'That item is no longer in your backpack.' };
  if (given.locked) return { ok: false, reason: 'Locked: unlock it first.' };
  if (given.questId || given.templateId === 'amulet_of_yendor') return { ok: false, reason: "That can't be left behind." };
  if (mode === 'salvage') {
    const why = salvageRefusal(given);
    if (why) return { ok: false, reason: why };
  }
  const [ground] = floor.groundItems.splice(gIdx, 1);
  hero.inventory.splice(hero.inventory.indexOf(given), 1);
  clearQuickslots(hero, given.id);
  const gold = mode === 'salvage' ? salvageValue(given) : 0;
  if (mode === 'drop') floor.groundItems.push({ x: hero.x, y: hero.y, item: given });
  addToPack(hero, ground.item, true);
  return { ok: true, value: { taken: ground.item, given, gold } };
}
