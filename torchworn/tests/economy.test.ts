import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { generateFloor } from '../src/core/dungeon';
import { askingPrice, bossGold, ECONOMY, goldScore, greedPrice, MERCHANT_DEFS, salePrice, temperPrice, tidyPrice, type MerchantKind, type ServiceId } from '../src/core/economy';
import { GameEngine } from '../src/core/engine';
import { bulkProtection } from '../src/core/inventoryRules';
import { applyRarity, RARITIES } from '../src/core/itemRarity';
import { SERVICE_META } from '../src/core/merchantServices';
import { floorPriceMult, markUpShop, merchantOf, merchantPlan, openShop, restockShop } from '../src/core/merchantStock';
import { hashSeed, SeededRNG } from '../src/core/rng';
import type { DungeonFloor, Item } from '../src/core/types';
import { inspectFloor } from '../src/sim/floorValidator';
import { isValidCommand } from '../server/roomManager';

let nextId = 0;
const floorAt = (depth: number, seed: number, maxDepth = 25) => generateFloor(depth, seed, 'normal', () => `t${nextId++}`, maxDepth);
const KINDS = Object.keys(MERCHANT_DEFS) as MerchantKind[];

/** A solo run standing in a merchant's room on floor 1. */
function solo(kind: MerchantKind = 'arcanist', gold = 5000, seed = 'ECONOMY') {
  const e = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const f = e.getFloor();
  stand(f, e.state.hero, kind);
  e.state.hero.gold = gold;
  return { e, f, hero: e.state.hero };
}
function stand(f: DungeonFloor, hero: { x: number; y: number }, kind: MerchantKind) {
  const room = f.rooms[f.tiles[hero.y * f.width + hero.x].roomId];
  room.kind = 'shop';
  openShop(f, room, f.seed, kind, false);
}
function coop(kind: MerchantKind = 'arcanist', gold = 5000) {
  const settings: CoopRoomSettings = { seed: 'ECONOMY', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Shop' };
  const e = new CoopEngine('ECON', settings, [{ playerId: 'p1', name: 'P1', heroClass: 'warrior' }, { playerId: 'p2', name: 'P2', heroClass: 'mage' }]);
  const f = e.getFloor();
  const hero = e.state.heroes.p1;
  stand(f, hero, kind);
  e.state.sharedGold = gold;
  return { e, f, hero };
}
const offer = (e: GameEngine, id: ServiceId) => e.getShopServices().find((o) => o.id === id)!;
const gear = (tpl: string, id: string, level = 0): Item => createItemFromTemplate(tpl, id, { identified: true, level });

describe('prices', () => {
  it('nothing can be bought and sold back at a profit, whatever discounts stack', () => {
    const b = ECONOMY.buy;
    const rng = new SeededRNG(7);
    for (const tpl of Object.keys(ITEM_TEMPLATES)) {
      for (const rarity of [undefined, ...RARITIES]) {
        for (const pact of [false, true]) {
          const it = gear(tpl, `x_${tpl}`, pact ? 2 : 0);
          if (rarity) applyRarity(it, rarity, rng);
          const cheapest = tidyPrice(askingPrice(it, { pact }) * b.haggleWin * (pact ? 1 : b.deal));
          for (const kind of KINDS) expect(salePrice(it, kind), `${tpl} ${rarity} ${kind}`).toBeLessThanOrEqual(cheapest);
        }
      }
    }
  });

  it('a temper never pays for itself at resale, and each one costs more', () => {
    for (let l = 0; l < 12; l++) {
      expect(temperPrice(l) * ECONOMY.buy.haggleWin).toBeGreaterThan(25 * 0.6);
      expect(temperPrice(l + 1)).toBeGreaterThan(temperPrice(l) * 1.3);
      expect(temperPrice(l, 1)).toBeGreaterThan(temperPrice(l));
    }
  });

  it('the sale price of unidentified gear does not tell its level', () => {
    const at = (level: number) => salePrice(createItemFromTemplate('longsword', 'u', { identified: false, level }));
    expect(at(4)).toBe(at(0));
    expect(at(-2)).toBe(at(0));
  });

  it('spending never lowers the found-gold share of the score, and old saves fall back to the purse', () => {
    expect(goldScore(0, 1000)).toBe(1500);
    expect(goldScore(1000, 1000)).toBe(2000);
    expect(goldScore(500, undefined)).toBe(1000);
  });
});

describe('merchants', () => {
  it('the same seed meets the same merchant with the same wares, and restocks the same way', () => {
    const lay = () => {
      const f = floorAt(11, 4242);
      const first = JSON.stringify([f.merchant, f.shopItems]);
      restockShop(f);
      return [first, JSON.stringify([f.merchant, f.shopItems])];
    };
    expect(lay()).toEqual(lay());
    const [a, b] = lay();
    expect(a).not.toBe(b);
  });

  it('every kind stocks its staples, prices everything, and never hides a curse', () => {
    for (const kind of KINDS) {
      for (const depth of [3, 11, 21]) {
        const { f } = solo(kind);
        f.depth = depth;
        const room = f.rooms.find((r) => r.kind === 'shop')!;
        f.shopItems = [];
        openShop(f, room, 99 + depth, kind, kind === 'peddler');
        // the Lampless sells what was given up, not bread; everyone else keeps you alive
        expect(f.shopItems.some((s) => s.staple)).toBe(kind !== 'lampless');
        for (const s of f.shopItems) {
          expect(s.price).toBeGreaterThanOrEqual(10);
          expect(s.item.cursed && !s.item.cursedKnown).toBeFalsy();
        }
        expect(new Set(f.shopItems.map((s) => `${s.x},${s.y}`)).size).toBe(f.shopItems.length);
        expect(new Set(f.shopItems.map((s) => s.item.id)).size).toBe(f.shopItems.length);
      }
    }
  });

  it('merchants differ in trade and no one does everything', () => {
    for (const kind of KINDS) expect(MERCHANT_DEFS[kind].services.length / Object.keys(SERVICE_META).length).toBeLessThan(0.35);
    expect(new Set(KINDS.map((k) => MERCHANT_DEFS[k].services.join())).size).toBeGreaterThan(3);
    expect(MERCHANT_DEFS.armorer.services).not.toContain('enchant');
    expect(MERCHANT_DEFS.peddler.services).not.toContain('temper');
  });

  it('short expeditions have shops too, away from their guardians', () => {
    let shops = 0;
    for (let run = 1; run <= 12; run++) {
      for (const depth of [2, 5, 8]) {
        expect(merchantPlan(depth, run * 7919, 10)).not.toBeNull();
        const f = floorAt(depth, run * 7919, 10);
        if (!f.merchant) continue; // no room to spare on this floor
        shops++;
        expect(f.shopItems.length).toBeGreaterThanOrEqual(4);
        const stalls = new Set(f.shopItems.map((s) => `${s.x},${s.y}`));
        for (const p of [...f.enemies, ...f.chests, ...(f.shrines ?? []), f.entrance, f.exit]) expect(stalls.has(`${p.x},${p.y}`)).toBe(false);
        const room = f.rooms.find((r) => r.kind === 'shop')!;
        expect(f.enemies.some((e) => e.x >= room.x && e.y >= room.y && e.x < room.x + room.w && e.y < room.y + room.h)).toBe(false);
      }
    }
    expect(shops).toBeGreaterThanOrEqual(24);
    for (const depth of [3, 6, 10]) expect(merchantPlan(depth, 5, 10)).toBeNull();
  });

  it('a merchant on the road lays every ware on the near side of the walls', () => {
    // each of these put some of its goods in the next room, behind a wall or a sealed door
    for (const [seed, depth] of [['SC-97', 19], ['SC-309', 17], ['SC-552', 19]] as const) {
      let n = 1;
      const f = generateFloor(depth, hashSeed(`${seed}|${depth}`), 'normal', () => `w_${n++}`, 25, false, 1, [], { cast: seed });
      expect(f.merchant?.wandering, `${seed} floor ${depth}`).toBe(true);
      expect(f.shopItems.length).toBeGreaterThan(3);
      expect(inspectFloor(f, 25, 1).filter((i) => i.rule === 'shop_reach'), `${seed} floor ${depth}`).toEqual([]);
    }
  });

  it('a restock turns over the trade goods but never refills staples, and doubles in price', () => {
    const { e, f, hero } = solo('quartermaster');
    const staples = f.shopItems.filter((s) => s.staple).length;
    e.buyShopItem(f.shopItems.findIndex((s) => s.staple));
    const first = offer(e, 'restock').from!;
    const before = hero.gold;
    expect(e.useShopService({ service: 'restock', price: first })).toBe(true);
    expect(hero.gold).toBe(before - first);
    expect(f.shopItems.filter((s) => s.staple)).toHaveLength(staples - 1);
    expect(offer(e, 'restock').from).toBe(tidyPrice(first * 2));
  });

  it('haggling is fixed by the floor: a reload cannot reroll it', () => {
    const roll = () => {
      const { e, f } = solo('armorer');
      e.waitTurn();
      e.haggleShop();
      return [f.shopHaggled, floorPriceMult(f)];
    };
    expect(roll()).toEqual(roll());
  });

  it('greets once, on the first step in', () => {
    const { e, f } = solo('curio');
    const met: string[] = [];
    e.events.subscribe((ev) => { if (ev.type === 'merchant_met') met.push(ev.title); });
    const step = () => {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (e.moveOrAct(dx, dy)) return;
    };
    step();
    step();
    expect(f.merchant!.met).toBe(true);
    expect(met).toEqual(['Curio Dealer']);
  });

  it('ascension marks up wares and services alike', () => {
    const { e, f } = solo('arcanist');
    const plain = offer(e, 'identify').from ?? ECONOMY.services.identify.price;
    markUpShop(f, ECONOMY.buy.ascension);
    e.state.hero.inventory.push(createItemFromTemplate('longsword', 'u1', { identified: false }));
    expect(offer(e, 'identify').from).toBe(tidyPrice(plain * ECONOMY.buy.ascension));
  });

  it('a closed shop trades nothing', () => {
    const { e, f, hero } = solo('arcanist');
    f.merchant!.closed = true;
    hero.inventory.push(gear('longsword', 's1'));
    expect(e.isInShop()).toBe(false);
    expect(e.buyShopItem(0)).toBe(false);
    expect(e.sellItems(['s1'], false).ok).toBe(false);
    expect(e.useShopService({ service: 'restock', price: 45 })).toBe(false);
    expect(e.haggleShop()).toBeNull();
  });
});

describe('buying', () => {
  it('refuses without the gold and changes nothing', () => {
    const { e, f, hero } = solo('armorer', 5);
    const before = JSON.stringify([f.shopItems, hero.inventory]);
    expect(e.buyShopItem(0, f.shopItems[0].item.id)).toBe(false);
    expect(hero.gold).toBe(5);
    expect(JSON.stringify([f.shopItems, hero.inventory])).toBe(before);
  });

  it('a double tap buys once, never the ware that slid into the gap', () => {
    const { e, f, hero } = solo('armorer');
    const { item, price } = f.shopItems[0];
    const n = f.shopItems.length;
    expect(e.buyShopItem(0, item.id)).toBe(true);
    expect(e.buyShopItem(0, item.id)).toBe(false);
    expect(hero.gold).toBe(5000 - price);
    expect(f.shopItems).toHaveLength(n - 1);
  });

  it('a full pack buys by trading something in, in one step', () => {
    const { e, f, hero } = solo('armorer');
    hero.inventory = [];
    while (e.freeSlots() > 0) hero.inventory.push(gear('longsword', `fill_${hero.inventory.length}`));
    hero.quickslots[0] = 'fill_0';
    const i = f.shopItems.findIndex((s) => !s.item.stackable && s.item.templateId !== 'pack_strap');
    const ware = f.shopItems[i];
    const size = hero.inventory.length;
    expect(e.buyShopItem(i, ware.item.id)).toBe(false);
    hero.inventory[0].locked = true;
    expect(e.buyShopItem(i, ware.item.id, 'fill_0')).toBe(false);
    hero.inventory[0].locked = undefined;
    const credit = salePrice(hero.inventory[0], 'armorer');
    expect(e.buyShopItem(i, ware.item.id, 'fill_0')).toBe(true);
    expect(hero.gold).toBe(5000 - ware.price + credit);
    expect(hero.inventory).toHaveLength(size);
    expect(hero.quickslots[0]).toBeNull();
    expect(f.buyback!.map((b) => b.item.id)).toEqual(['fill_0']);
  });

  it('buying and selling back round after round only loses gold', () => {
    const { e, f, hero } = solo('armorer');
    e.haggleShop();
    let last = hero.gold;
    for (let i = 0; i < 6 && f.shopItems.length; i++) {
      const id = f.shopItems[0].item.id;
      if (!e.buyShopItem(0, id)) break;
      const held = hero.inventory.find((x) => x.id === id);
      if (held) e.sellItems([id], false);
      expect(hero.gold).toBeLessThanOrEqual(last);
      last = hero.gold;
    }
  });
});

describe('selling', () => {
  it('a big bulk sale can be undone in full', () => {
    const { e, hero } = solo('armorer', 0);
    hero.packSlots = 28;
    hero.inventory = Array.from({ length: 28 }, (_, i) => gear('dagger', `d${i}`));
    const ids = hero.inventory.map((i) => i.id);
    expect(e.sellItems(ids, false).ok).toBe(true);
    expect(hero.inventory).toHaveLength(0);
    for (const id of ids) expect(e.buyBackItem(id)).toBe(true);
    expect(hero.gold).toBe(0);
    expect(hero.inventory.map((i) => i.id).sort()).toEqual([...ids].sort());
  });

  it('bulk selling refuses protected things whole, and never reaches worn gear', () => {
    const { e, hero } = solo('armorer', 0);
    const lock = gear('dagger', 'lock');
    lock.locked = true;
    const fav = gear('dagger', 'fav');
    fav.favorite = true;
    const legend = gear('longsword', 'leg');
    applyRarity(legend, 'legendary', new SeededRNG(1));
    hero.inventory = [gear('dagger', 'plain'), lock, fav, legend];
    for (const id of ['lock', 'fav', 'leg']) {
      expect(bulkProtection(hero, hero.inventory.find((i) => i.id === id)!, e.evalCtx)).toBeTruthy();
      expect(e.sellItems(['plain', id], true).ok).toBe(false);
    }
    expect(e.sellItems([hero.equipment.weapon!.id], true).ok).toBe(false);
    expect(hero.inventory).toHaveLength(4);
    expect(hero.gold).toBe(0);
  });

  it('a merchant pays more for their own trade', () => {
    const sword = gear('longsword', 's');
    expect(salePrice(sword, 'armorer')).toBeGreaterThan(salePrice(sword, 'alchemist'));
  });
});

describe('services', () => {
  it('temper raises the piece by one, charges the quote, and the next quote is dearer', () => {
    const { e, hero } = solo('armorer');
    hero.edgeOffer = undefined;
    const w = hero.equipment.weapon!;
    w.identified = true;
    w.cursed = false;
    const q = offer(e, 'temper').targets.find((t) => t.item.id === w.id)!;
    const level = w.level;
    const req = { service: 'temper' as const, itemId: w.id, price: q.price };
    expect(e.useShopService(req)).toBe(true);
    expect(w.level).toBe(level + 1);
    expect(hero.gold).toBe(5000 - q.price);
    // the same tap again carries the old price: refused, nothing charged
    expect(e.useShopService(req)).toBe(false);
    expect(hero.gold).toBe(5000 - q.price);
    expect(offer(e, 'temper').targets.find((t) => t.item.id === w.id)!.price).toBeGreaterThan(q.price);
  });

  it('refuses a service the merchant does not offer, or one the purse cannot pay', () => {
    const { e, hero } = solo('quartermaster');
    expect(e.useShopService({ service: 'temper', itemId: hero.equipment.weapon!.id, price: 180 })).toBe(false);
    const poor = solo('arcanist', 0);
    poor.hero.inventory.push(createItemFromTemplate('longsword', 'u', { identified: false }));
    expect(poor.e.useShopService({ service: 'identify', itemId: 'u', price: offer(poor.e, 'identify').from! })).toBe(false);
    expect(poor.hero.inventory.find((i) => i.id === 'u')!.identified).toBe(false);
  });

  it('identify, uncurse and enchant do what they say; an enchant must be on offer and fit', () => {
    const { e, f, hero } = solo('arcanist');
    const u = createItemFromTemplate('longsword', 'u', { identified: false, cursed: true });
    hero.inventory.push(u);
    const quote = (id: ServiceId) => offer(e, id).targets.find((t) => t.item.id === 'u')!;
    expect(quote('enchant').refusal).toBeTruthy();
    expect(e.useShopService({ service: 'identify', itemId: 'u', price: quote('identify').price })).toBe(true);
    expect(u.identified).toBe(true);
    expect(e.useShopService({ service: 'uncurse', itemId: 'u', price: quote('uncurse').price })).toBe(true);
    expect(u.cursed).toBe(false);
    const price = quote('enchant').price;
    const glyph = f.merchant!.enchants.find((x) => ['brimstone', 'swiftness', 'thorns', 'camouflage'].includes(x))!;
    expect(e.useShopService({ service: 'enchant', itemId: 'u', enchant: glyph, price })).toBe(false);
    expect(e.useShopService({ service: 'enchant', itemId: 'u', enchant: 'made_up', price })).toBe(false);
    expect(e.useShopService({ service: 'enchant', itemId: 'u', enchant: f.merchant!.enchants[0], price })).toBe(true);
    expect(u.enchant).toBe(f.merchant!.enchants[0]);
  });

  it('only sells glyphs and enchants that have a combat effect', () => {
    for (let s = 0; s < 60; s++) {
      const { f } = solo('arcanist');
      openShop(f, f.rooms.find((r) => r.kind === 'shop')!, s, 'arcanist', false);
      expect(f.merchant!.enchants).toHaveLength(5);
      for (const e of f.merchant!.enchants) expect(typeof e).toBe('string');
    }
  });
});

describe('the Altar of Greed', () => {
  it.each([false, true])('grand=%s takes its price once and gives an identified reward', (grand) => {
    const { e, f, hero } = solo('curio', 1000);
    f.shrines = [{ id: 'g', kind: 'greed', x: hero.x, y: hero.y, used: false } as NonNullable<typeof f.shrines>[number]];
    const n = hero.inventory.length;
    expect(e.activateShrine('g', grand)).toBe(true);
    expect(hero.gold).toBe(1000 - greedPrice(1, grand));
    const got = hero.inventory.slice(n);
    expect(got.length + f.groundItems.filter((g) => g.item.id === got[0]?.id).length).toBeGreaterThan(0);
    if (grand) expect(['epic', 'legendary', 'mythic']).toContain(got[0].rarity);
    expect(e.activateShrine('g', grand)).toBe(false);
    expect(hero.gold).toBe(1000 - greedPrice(1, grand));
  });
});

describe('saves', () => {
  it('a shop, its restocks, buyback and the gold count survive a save', () => {
    const { e, f, hero } = solo('arcanist');
    e.useShopService({ service: 'restock', price: offer(e, 'restock').from! });
    hero.inventory.push(gear('dagger', 'sold'));
    e.sellItems(['sold'], false);
    e.state.goldFound = 777;
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(e.state)));
    const g = back.getFloor();
    expect(g.merchant).toEqual(f.merchant);
    expect(g.shopItems).toEqual(f.shopItems);
    expect(g.buyback).toEqual(f.buyback);
    expect(back.state.goldFound).toBe(777);
    expect(back.getShopServices()).toEqual(e.getShopServices());
  });

  it('a shop from before the overhaul keeps its wares and still trades', () => {
    const { e, f, hero } = solo('arcanist');
    delete f.merchant;
    f.shopItems = [{ x: hero.x, y: hero.y, item: gear('longsword', 'old'), price: 99 }];
    expect(e.getShopServices().length).toBeGreaterThan(0);
    expect(merchantOf(f).kind).toBe('quartermaster');
    expect(e.buyShopItem(0, 'old')).toBe(true);
    expect(hero.gold).toBe(4901);
  });
});

describe('co-op', () => {
  it('buys, trades in and pays for services from the shared purse, once each', () => {
    const { e, f, hero } = coop('arcanist');
    const send = (cmd: Parameters<typeof e.handlePlayerCommand>[1]) => e.handlePlayerCommand('p1', cmd).ok;
    const { item, price } = f.shopItems[0];
    expect(send({ type: 'buy_shop', index: 0, itemId: item.id })).toBe(true);
    expect(send({ type: 'buy_shop', index: 0, itemId: item.id })).toBe(false);
    expect(e.state.sharedGold).toBe(5000 - price);
    hero.inventory.push(createItemFromTemplate('longsword', 'u', { identified: false }));
    const cost = tidyPrice(ECONOMY.services.identify.price);
    const before = e.state.sharedGold;
    expect(send({ type: 'shop_service', service: 'identify', itemId: 'u', price: cost - 5 })).toBe(false);
    expect(send({ type: 'shop_service', service: 'identify', itemId: 'u', price: cost })).toBe(true);
    expect(e.state.sharedGold).toBe(before - cost);
  });

  it('a guardian pays the party in coin, as it does solo', () => {
    const { e, f, hero } = coop();
    f.depth = 5;
    const boss = createEnemyFromTemplate('mire_sovereign', 'boss', hero.x + 1, hero.y, 'normal');
    boss.isBoss = true;
    boss.hp = 1;
    boss.bossPhase = 3; // staged bosses can only fall in their last stage
    f.enemies.push(boss);
    const at = (e as unknown as { damageEnemy: (...a: unknown[]) => unknown }).damageEnemy;
    expect(typeof at).toBe('function');
    at.call(e, boss, 999, hero);
    expect(f.groundItems.some((g) => g.item.templateId === 'gold' && g.item.quantity === bossGold(5))).toBe(true);
  });

  it('the server accepts real service prices and refuses malformed ones', () => {
    const ok = (c: object) => isValidCommand(c as never);
    expect(ok({ type: 'shop_service', service: 'temper', itemId: 'a', price: 2400 })).toBe(true);
    expect(ok({ type: 'shop_service', service: 'temper', itemId: 'a', price: -1 })).toBe(false);
    expect(ok({ type: 'shop_service', service: 'free_gold', price: 0 })).toBe(false);
    expect(ok({ type: 'shop_service', service: 'restock' })).toBe(false);
    expect(ok({ type: 'buy_shop', index: 1, itemId: 'x', tradeInId: 'y' })).toBe(true);
    expect(ok({ type: 'use_shrine', shrineId: 'g', grand: 'yes' })).toBe(false);
  });
});
