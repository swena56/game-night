import { CLASS_TOOLS } from '../src/core/itemRarity';
/** The gear bag and the supply pouches (inventoryRules.ts), in solo and co-op. */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { addToPack, canFit, carried, findsThatFit, fitsWhole, PACK_BASE, PACK_MAX, packCapacity, POUCH_BONUS_MAX, pouchLimit, pouchOf, roomFor, slotsUsed, takesSlot } from '../src/core/inventoryRules';
import { buyBack, buyRefusal, swapWithGround } from '../src/core/merchant';
import { previewSwap } from '../src/core/swapCompare';
import type { Hero, Item } from '../src/core/types';

let n = 0;
const item = (tpl: string, over: Partial<Item> = {}) => createItemFromTemplate(tpl, `po${n++}`, { identified: true, ...over });
const solo = (over: object = {}) => {
  const e = new GameEngine({ seed: 'POUCH', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25, ...over });
  e.skipStartBoon();
  e.getFloor().enemies = [];
  e.getFloor().groundItems = [];
  e.state.hero.inventory = [];
  return e;
};
const coop = (lootMode = 'free_for_all') => {
  const e = new CoopEngine('POUCH', { seed: 'POUCH', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode, turnTimerSec: 0, isPublic: true } as never,
    [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }, { playerId: 'p2', name: 'Bo', heroClass: 'mage' }]);
  e.getFloor().enemies = [];
  e.getFloor().groundItems = [];
  e.state.turnMode = 'exploration';
  for (const h of Object.values(e.state.heroes)) h.inventory = [];
  return e;
};
const count = (h: Hero, tpl: string) => carried(h.inventory, tpl);

describe('what goes where', () => {
  it('gear, wands and artifacts take a slot; what is used up rides in a pouch; the rest has no limit', () => {
    const h = solo().state.hero;
    for (const t of Object.values(ITEM_TEMPLATES)) {
      const it2 = item(t.templateId);
      if (takesSlot(it2)) expect(pouchOf(it2), t.templateId).toBeNull();
      // a hero's own tool never crowds the bag
      if (['weapon', 'armor', 'ring', 'wand'].includes(t.category) && (t.category === 'weapon' || !CLASS_TOOLS.has(t.templateId))) expect(takesSlot(it2), t.templateId).toBe(true);
      if (['potion', 'scroll', 'food', 'fuel', 'seed', 'thrown'].includes(t.category)) expect(takesSlot(it2), t.templateId).toBe(false);
    }
    const lim = (id: string) => pouchLimit(h, item(id));
    expect([lim('potion_healing'), lim('oil_flask'), lim('ration'), lim('potion_haste'), lim('scroll_teleport'), lim('seed_sungrass')]).toEqual([5, 5, 5, 3, 3, 12]);
    for (const id of ['scroll_upgrade', 'potion_strength', 'iron_key', 'lore_page', 'keepers_charm']) if (ITEM_TEMPLATES[id]) expect(takesSlot(item(id)), id).toBe(false);
    for (const id of ['scroll_upgrade', 'potion_strength', 'iron_key']) expect(lim(id), id).toBe(Infinity);
    expect(pouchOf({ category: 'potion', templateId: 'potion_haste', questId: 'q' } as Item)).toBeNull();
  });
  it('a strap adds two slots and one to each pouch, up to a point', () => {
    const h = solo().state.hero;
    addToPack(h, item('pack_strap'));
    expect(packCapacity(h)).toBe(PACK_BASE + 2);
    expect(pouchLimit(h, item('potion_haste'))).toBe(4);
    for (let i = 0; i < 12; i++) addToPack(h, item('pack_strap'));
    expect(packCapacity(h)).toBe(PACK_MAX);
    expect(h.pouchBonus).toBe(POUCH_BONUS_MAX);
    expect(h.inventory).toEqual([]);
  });
  it("Traveler's Burden shrinks both, and never to nothing", () => {
    const h = solo({ challenges: ['small_pack'] }).state.hero;
    expect(packCapacity(h)).toBe(PACK_BASE - 4);
    expect(pouchLimit(h, item('potion_haste'))).toBe(2);
  });
});

describe('limits', () => {
  it('a pouch takes what fits and leaves the rest; rewards always go in', () => {
    const h = solo().state.hero;
    addToPack(h, item('potion_haste', { quantity: 2 }));
    const pile = item('potion_haste', { quantity: 4 });
    expect(roomFor(h, pile)).toBe(1);
    expect([canFit(h, pile), fitsWhole(h, pile)]).toEqual([true, false]);
    expect(addToPack(h, pile, false)).toMatchObject({ kind: 'part', taken: 1 });
    expect([count(h, 'potion_haste'), pile.quantity]).toEqual([3, 3]);
    expect(addToPack(h, pile, false).kind).toBe('full');
    expect(pile.quantity).toBe(3);
    addToPack(h, pile, true);
    expect(count(h, 'potion_haste')).toBe(6);
    expect(slotsUsed(h.inventory)).toBe(0);
  });
  it('splitting one pile again and again never makes two items with one id', () => {
    const [a, b] = Object.values(coop().state.heroes);
    const pile = item('throwing_knife', { quantity: 60 });
    const ids = new Set([pile.id]);
    for (const h of [a, b, a, b]) {
      const res = addToPack(h, pile, false);
      expect(res.kind).toBe('part');
      for (const i of h.inventory) { expect(ids.has(i.id), i.id).toBe(false); ids.add(i.id); }
      h.inventory = [];
    }
    expect(pile.quantity).toBe(12);
  });
  it('finds under foot are counted together', () => {
    const h = solo().state.hero;
    addToPack(h, item('potion_haste', { quantity: 2 }));
    const finds = [item('potion_haste'), item('potion_haste'), item('sword')];
    expect(findsThatFit(h, finds)).toEqual([finds[0], finds[2]]);
  });
  it('solo: walking onto a pile takes part of it, says so, and Explore does not go back for the rest', () => {
    const e = solo();
    const h = e.state.hero;
    const f = e.getFloor();
    addToPack(h, item('potion_haste', { quantity: 2 }));
    const pile = item('potion_haste', { quantity: 3 });
    f.groundItems = [{ x: h.x, y: h.y, item: pile }];
    (e as unknown as { pickupItemsAt(x: number, y: number): void }).pickupItemsAt(h.x, h.y);
    expect(count(h, 'potion_haste')).toBe(3);
    expect(f.groundItems.map((g) => g.item.quantity)).toEqual([2]);
    expect(e.state.log.at(-1)!.text).toMatch(/x1\. Your pouch holds 3 of these\. The other 2 stay here/);
    expect(e.pickupGroundItem(pile.id)).toBe(false);
    expect(pile.quantity).toBe(2);
    expect(f.groundItems).toHaveLength(1);
  });
  it('co-op: the same underfoot, by hand, and from a teammate', () => {
    const e = coop();
    const [a, b] = [e.state.heroes.p1, e.state.heroes.p2];
    const f = e.getFloor();
    const pile = item('potion_haste', { quantity: 5 });
    f.groundItems = [{ x: a.x, y: a.y, item: pile }];
    expect(e.handlePlayerCommand('p1', { type: 'pickup_ground', groundItemId: pile.id }).ok).toBe(true);
    expect([count(a, 'potion_haste'), pile.quantity]).toEqual([3, 2]);
    expect(e.handlePlayerCommand('p1', { type: 'pickup_ground', groundItemId: pile.id }).ok).toBe(false);
    [b.x, b.y] = [a.x + 1, a.y];
    addToPack(b, item('potion_haste', { quantity: 2 }));
    const mine = a.inventory[0];
    expect(e.handlePlayerCommand('p1', { type: 'give_item', targetHeroId: 'p2', itemId: mine.id }).ok).toBe(false);
    expect([count(a, 'potion_haste'), count(b, 'potion_haste')]).toEqual([3, 2]);
    expect(e.handlePlayerCommand('p1', { type: 'give_item', targetHeroId: 'p2', itemId: mine.id, quantity: 1 }).ok).toBe(true);
    expect([count(a, 'potion_haste'), count(b, 'potion_haste')]).toEqual([2, 3]);
  });
  it('co-op, in turn: a pile is shared out until every pouch is full', () => {
    const e = coop('round_robin');
    const a = e.state.heroes.p1;
    const f = e.getFloor();
    f.groundItems = [{ x: a.x, y: a.y, item: item('potion_haste', { quantity: 8 }) }];
    const step = () => (e as unknown as { pickupItemsAt(h: Hero, x: number, y: number): void }).pickupItemsAt(a, a.x, a.y);
    for (let i = 0; i < 4; i++) step();
    expect(Object.values(e.state.heroes).map((h) => count(h, 'potion_haste'))).toEqual([3, 3]);
    expect(f.groundItems[0].item.quantity).toBe(2);
  });
});

describe('shops and swaps', () => {
  it('a full pouch refuses a ware and a buy-back, whatever is traded in', () => {
    const e = solo();
    const h = e.state.hero;
    const f = e.getFloor();
    addToPack(h, item('potion_haste', { quantity: 3 }));
    const spare = item('longsword');
    h.inventory.push(spare);
    const ware = { item: item('potion_haste'), price: 1 } as never;
    expect(buyRefusal(h, f, ware, 999)).toMatch(/pouch holds 3/);
    expect(buyRefusal(h, f, ware, 999, spare)).toMatch(/pouch holds 3/);
    const back = item('potion_haste');
    f.buyback = [{ item: back, price: 1 }] as never;
    expect(buyBack(h, f, back.id, 99).ok).toBe(false);
  });
  it('giving up gear makes no room in a pouch, and the preview says the same', () => {
    const e = solo();
    const h = e.state.hero;
    const f = e.getFloor();
    addToPack(h, item('potion_haste', { quantity: 3 }));
    const spare = item('longsword');
    h.inventory.push(spare);
    const pot = item('potion_haste');
    f.groundItems = [{ x: h.x, y: h.y, item: pot }];
    expect(previewSwap(h, f, pot.id, spare.id).ok).toBe(false);
    expect(swapWithGround(h, f, pot.id, spare.id, 'drop').ok).toBe(false);
    expect(h.inventory).toContain(spare);
    expect(f.groundItems).toHaveLength(1);
  });
});

describe('saves from before', () => {
  it('keep every item, and the bag is cut to the new measure', () => {
    const e = solo();
    const saved = JSON.parse(JSON.stringify(e.exportState()));
    saved.version = 2;
    for (const [old, now] of [[24, 16], [32, 20], [44, 26], [48, 28], [21, 15]]) {
      const s = JSON.parse(JSON.stringify(saved));
      s.hero.packSlots = old;
      s.hero.inventory = [...Array.from({ length: 40 }, () => item('sword')), item('potion_haste', { quantity: 19 })];
      const h = migrateSaveState(s).hero;
      expect(h.packSlots, String(old)).toBe(now);
      expect(h.inventory).toHaveLength(41);
      expect(count(h, 'potion_haste')).toBe(19);
      const again = migrateSaveState(JSON.parse(JSON.stringify({ ...s, hero: h }))).hero;
      expect(again.packSlots).toBe(now);
    }
  });
});
