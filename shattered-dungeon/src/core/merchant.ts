/**
 * Merchant transactions (inventory & loot overhaul), shared by the solo and co-op engines.
 *
 * Every function here is all-or-nothing: it checks the whole request first and changes nothing when any part of it
 * is refused, so a sale can never take an item without paying, pay twice, or leave a stale quickslot. Gold is
 * returned to the caller, which owns the purse (the hero's gold solo, the party's shared gold in co-op).
 */
import { ECONOMY, type MerchantKind } from './economy';
import { addToPack, bulkProtection, fitsWhole, fullLine, PACK_STRAP, pouchOf, salvageRefusal, salvageValue, sellRefusal, strapsDone, takesSlot, unitSalePrice } from './inventoryRules';
import type { EvalContext } from './itemEval';
import type { DungeonFloor, Hero, Item, ShopItem } from './types';

/** How many sold items a merchant keeps for buyback. */
export const BUYBACK_LIMIT = ECONOMY.sell.buybackSlots;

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
export function quoteSale(hero: Hero, itemIds: readonly string[], ctx: EvalContext, bulk: boolean, merchant?: MerchantKind): TxResult<{ lines: SaleLine[]; total: number }> {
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
    lines.push({ item, quantity, price: unitSalePrice(item, merchant) * quantity });
  }
  if (!lines.length) return { ok: false, reason: 'Nothing to sell.' };
  return { ok: true, value: { lines, total: lines.reduce((s, l) => s + l.price, 0) } };
}

/** Sell whole stacks. Returns the gold earned; the caller adds it to the purse. */
export function sellItems(hero: Hero, floor: DungeonFloor, itemIds: readonly string[], ctx: EvalContext, bulk: boolean): TxResult<{ lines: SaleLine[]; total: number }> {
  const quote = quoteSale(hero, itemIds, ctx, bulk, floor.merchant?.kind);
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
  const price = unitSalePrice(item, floor.merchant?.kind);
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

/** Why this ware can't be bought right now with this purse and pack, or null. `tradeIn` is sold in the same breath. */
export function buyRefusal(hero: Hero, floor: DungeonFloor, ware: ShopItem, purse: number, tradeIn?: Item): string | null {
  if (tradeIn) {
    const why = sellRefusal(tradeIn);
    if (why) return `${tradeIn.name}: ${why}`;
  }
  const credit = tradeIn ? unitSalePrice(tradeIn, floor.merchant?.kind) * Math.max(1, tradeIn.quantity) : 0;
  if (purse + credit < ware.price) return `Not enough gold (need ${ware.price}g).`;
  if (ware.item.templateId === PACK_STRAP) return strapsDone(hero) ? 'Your bag and pouches are already as big as they get.' : null;
  const pack = tradeIn ? { ...hero, inventory: hero.inventory.filter((i) => i !== tradeIn) } : hero;
  return fitsWhole(pack, ware.item) ? null : `${fullLine(hero, ware.item)}${takesSlot(ware.item) ? ' Sell or salvage something first.' : ''}`;
}

/**
 * Buy a ware, by its place and (when given) its id: with an id, a stale list or a second tap can never buy whatever
 * slid into the gap. With `tradeInId` a carried item is sold in the same step, which is how a full pack buys. Returns
 * what the purse pays (negative when the trade-in is worth more); the caller puts the ware in the pack.
 */
export function buyWare(hero: Hero, floor: DungeonFloor, index: number, purse: number, itemId?: string, tradeInId?: string): TxResult<{ ware: ShopItem; pay: number; traded?: Item }> {
  const ware = floor.shopItems[index];
  if (!ware || (itemId !== undefined && ware.item.id !== itemId)) return { ok: false, reason: 'That has already been sold.' };
  const tradeIn = tradeInId === undefined ? undefined : hero.inventory.find((i) => i.id === tradeInId);
  if (tradeInId !== undefined && !tradeIn) return { ok: false, reason: 'That item is no longer in your backpack.' };
  const why = buyRefusal(hero, floor, ware, purse, tradeIn);
  if (why) return { ok: false, reason: why };
  let credit = 0;
  if (tradeIn) {
    credit = unitSalePrice(tradeIn, floor.merchant?.kind) * Math.max(1, tradeIn.quantity);
    hero.inventory.splice(hero.inventory.indexOf(tradeIn), 1);
    clearQuickslots(hero, tradeIn.id);
    tradeIn.junk = undefined;
    rememberSale(floor, tradeIn, credit);
  }
  floor.shopItems.splice(index, 1);
  return { ok: true, value: { ware, pay: ware.price - credit, traded: tradeIn } };
}

/** Buy back something sold to this merchant, at the price it fetched. Returns the gold to take from the purse. */
export function buyBack(hero: Hero, floor: DungeonFloor, itemId: string, purse: number): TxResult<{ item: Item; price: number }> {
  const list = floor.buyback ?? [];
  const idx = list.findIndex((b) => b.item.id === itemId);
  if (idx < 0) return { ok: false, reason: 'The merchant no longer has that.' };
  const entry = list[idx];
  if (purse < entry.price) return { ok: false, reason: `Not enough gold (need ${entry.price}g).` };
  if (!fitsWhole(hero, entry.item)) return { ok: false, reason: fullLine(hero, entry.item) };
  list.splice(idx, 1);
  addToPack(hero, entry.item, true);
  return { ok: true, value: { item: entry.item, price: entry.price } };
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

/** Break down an item lying under the hero without taking it (#2793): a full pack is no reason to leave it. */
export function salvageGround(hero: Hero, floor: DungeonFloor, groundItemId: string): TxResult<{ item: Item; gold: number }> {
  const at = floor.groundItems.findIndex((g) => g.item.id === groundItemId && g.x === hero.x && g.y === hero.y);
  if (at < 0) return { ok: false, reason: 'That item is not under you.' };
  const { item } = floor.groundItems[at];
  const why = salvageRefusal(item);
  if (why) return { ok: false, reason: why };
  floor.groundItems.splice(at, 1);
  return { ok: true, value: { item, gold: salvageValue(item) } };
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
  const found = floor.groundItems[gIdx].item;
  // giving up gear makes no room in a pouch
  if (pouchOf(found) && !fitsWhole({ ...hero, inventory: hero.inventory.filter((i) => i !== given) }, found)) return { ok: false, reason: fullLine(hero, found) };
  const [ground] = floor.groundItems.splice(gIdx, 1);
  hero.inventory.splice(hero.inventory.indexOf(given), 1);
  clearQuickslots(hero, given.id);
  const gold = mode === 'salvage' ? salvageValue(given) : 0;
  if (mode === 'drop') floor.groundItems.push({ x: hero.x, y: hero.y, item: given });
  addToPack(hero, ground.item, true);
  return { ok: true, value: { taken: ground.item, given, gold } };
}
