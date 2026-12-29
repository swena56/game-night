import { describe, expect, it } from 'vitest';
import { burnCharm, CHARM } from '../src/core/actions/darkness';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { generateFloor } from '../src/core/dungeon';
import { bossGold, ECONOMY, foeGold, MERCHANT_DEFS, mendPrice, salePrice, tidyPrice, transmutePrice, type MerchantKind, type ServiceId } from '../src/core/economy';
import { GameEngine } from '../src/core/engine';
import { GAMBLE_TIERS, gambleRefusal, type GambleTier } from '../src/core/gambling';
import { slotsUsed } from '../src/core/inventoryRules';
import { applyRarity, itemRarity, rarityRank, RARITIES } from '../src/core/itemRarity';
import { TORCH_MAX, torchFuel } from '../src/core/light';
import { EDGE_DEFS } from '../src/core/loot';
import { exchanged, SERVICE_META, serviceChoices } from '../src/core/merchantServices';
import { merchantPlan, openShop, runesOf, tradesWith } from '../src/core/merchantStock';
import { SeededRNG } from '../src/core/rng';
import { TileType, type DungeonFloor, type Item } from '../src/core/types';
import { isValidCommand } from '../server/roomManager';

const KINDS = Object.keys(MERCHANT_DEFS) as MerchantKind[];
const S = ECONOMY.services;
/** Every shop here stands on floor 1. */
const MEND = tidyPrice(mendPrice(1));

function stand(f: DungeonFloor, hero: { x: number; y: number }, kind: MerchantKind) {
  const room = f.rooms[f.tiles[hero.y * f.width + hero.x].roomId];
  room.kind = 'shop';
  openShop(f, room, f.seed, kind, false);
}
function solo(kind: MerchantKind, gold = 5000, seed = 'SERVICES') {
  const e = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const f = e.getFloor();
  const hero = e.state.hero;
  stand(f, hero, kind);
  hero.gold = gold;
  if (kind === 'lampless') hero.torchStance = 'low';
  return { e, f, hero };
}
const gear = (tpl: string, id: string, rarity: (typeof RARITIES)[number] = 'common', level = 0): Item => {
  const it = createItemFromTemplate(tpl, id, { identified: true, level });
  applyRarity(it, rarity, new SeededRNG(7));
  return it;
};
const quote = (e: GameEngine, id: ServiceId) => e.getShopServices().find((o) => o.id === id);
const pay = (e: GameEngine, id: ServiceId, itemId?: string, enchant?: string) => {
  const o = quote(e, id);
  const price = itemId ? o?.targets.find((t) => t.item.id === itemId)?.price ?? 0 : o?.from ?? 0;
  return e.useShopService({ service: id, itemId, enchant, price });
};

describe('survival services', () => {
  it('fills the lamp for what is missing, and never past the brim', () => {
    const { e, hero } = solo('quartermaster');
    hero.torchFuel = 50;
    const price = tidyPrice((TORCH_MAX - 50) * S.refuel.perOil);
    expect(pay(e, 'refuel')).toBe(true);
    expect(torchFuel(hero)).toBe(TORCH_MAX);
    expect(hero.gold).toBe(5000 - price);
    expect(pay(e, 'refuel')).toBe(false);
    expect(hero.gold).toBe(5000 - price);
  });

  it('refills one wand, charge by charge, whether the hero is attuned to it or not', () => {
    const { e, hero } = solo('arcanist');
    const [best, spare] = [3, 0].map((level, i) => Object.assign(createItemFromTemplate('wand_frost', `w${i}`, { identified: true, level }), { charges: 1 }));
    hero.inventory.push(best, spare);
    const price = quote(e, 'charge')!.targets.find((t) => t.item.id === spare.id)!.price;
    expect(price).toBe(tidyPrice((spare.maxCharges! - 1) * S.charge.perCharge));
    expect(quote(e, 'charge')!.targets.find((t) => t.item.id === best.id)!.price).toBeGreaterThan(price);
    expect(pay(e, 'charge', spare.id)).toBe(true);
    expect(spare.charges).toBe(spare.maxCharges);
    expect(hero.gold).toBe(5000 - price);
    expect(pay(e, 'charge', spare.id)).toBe(false);
    expect(hero.gold).toBe(5000 - price);
  });

  it('asks more for mending the deeper it is', () => {
    expect(mendPrice(20)).toBeGreaterThan(mendPrice(3));
  });

  it('mends and steadies once at each merchant, reload or not', () => {
    const { e, hero } = solo('alchemist');
    hero.hp = 1;
    expect(pay(e, 'mend')).toBe(true);
    expect(hero.hp).toBe(hero.maxHp);
    hero.hp = 1;
    const again = GameEngine.fromState(structuredClone(e.state));
    expect(quote(again, 'mend')!.refusal).toMatch(/once/i);
    expect(again.useShopService({ service: 'mend', price: MEND })).toBe(false);
    expect(again.state.hero.hp).toBe(1);

    const b = solo('archivist');
    b.hero.sanity = 30;
    expect(pay(b.e, 'steady')).toBe(true);
    expect(b.hero.sanity).toBeGreaterThanOrEqual(30 + S.steady.sanity);
    b.hero.sanity = 10;
    expect(b.e.useShopService({ service: 'steady', price: S.steady.price })).toBe(false);
    expect(b.hero.sanity).toBe(10);
  });

  it('a hero with no light, no food and no coin is always given a hand, once', () => {
    for (const kind of KINDS.filter((k) => k !== 'lampless')) {
      const { e, hero } = solo(kind, 0);
      hero.torchFuel = 0;
      hero.inventory = hero.inventory.filter((i) => i.category !== 'fuel' && i.category !== 'food');
      expect(quote(e, 'alms'), kind).toBeDefined();
      expect(pay(e, 'alms'), kind).toBe(true);
      expect(hero.inventory.some((i) => i.templateId === 'oil_flask'), kind).toBe(true);
      hero.inventory = hero.inventory.filter((i) => i.category !== 'fuel');
      expect(e.useShopService({ service: 'alms', price: 0 }), kind).toBe(false);
    }
    // and not to one who can pay
    const rich = solo('quartermaster', 500);
    rich.hero.torchFuel = 0;
    rich.hero.inventory = [];
    expect(quote(rich.e, 'alms')).toBeUndefined();
    expect(rich.e.useShopService({ service: 'alms', price: 0 })).toBe(false);
  });

  it("a Keeper's Charm burns once, only when it is needed", () => {
    const { hero } = solo('archivist');
    const log = () => {};
    hero.inventory.push(createItemFromTemplate('keepers_charm', 'kc', { quantity: 2 }));
    expect(burnCharm({ log }, hero)).toBe(false);
    hero.torchFuel = 0;
    expect(burnCharm({ log }, hero)).toBe(true);
    expect(torchFuel(hero)).toBe(CHARM.oil);
    expect(hero.inventory.find((i) => i.templateId === 'keepers_charm')!.quantity).toBe(1);
    hero.sanity = 10;
    expect(burnCharm({ log }, hero)).toBe(true);
    expect(hero.sanity).toBeGreaterThanOrEqual(35);
    hero.sanity = 10;
    expect(burnCharm({ log }, hero)).toBe(false);
  });

  it('a survey marks every hidden door and trap, and is sold once', () => {
    const { e, f } = solo('archivist');
    const spot = f.tiles.findIndex((t) => t.type === TileType.Floor);
    f.tiles[spot].type = TileType.TrapHidden;
    expect(pay(e, 'survey')).toBe(true);
    expect(f.tiles.some((t) => t.type === TileType.TrapHidden || t.type === TileType.DoorSecret)).toBe(false);
    expect(e.useShopService({ service: 'survey', price: S.survey.price })).toBe(false);
  });
});

describe('specializing gear', () => {
  it('sets one edge of the player’s choosing, and refuses the wrong slot, a repeat and a second', () => {
    const { e, hero } = solo('armorer');
    const w = hero.equipment.weapon!;
    w.identified = true;
    w.edges = undefined;
    expect(pay(e, 'edge', w.id, 'warded')).toBe(false);
    expect(pay(e, 'edge', w.id, 'nonsense')).toBe(false);
    expect(hero.gold).toBe(5000);
    expect(pay(e, 'edge', w.id, 'keen')).toBe(true);
    expect(w.edges).toEqual(['keen']);
    const left = hero.gold;
    expect(pay(e, 'edge', w.id, 'vicious')).toBe(false);
    expect(hero.gold).toBe(left);
    expect(serviceChoices('edge', e.getFloor())).toHaveLength(EDGE_DEFS.length);
  });

  it('cuts only the two runes on offer, the same two after a reload', () => {
    const { e, f, hero } = solo('arcanist');
    const w = hero.equipment.weapon!;
    w.identified = true;
    const on = runesOf(f);
    expect(on).toHaveLength(2);
    expect(runesOf(GameEngine.fromState(structuredClone(e.state)).getFloor())).toEqual(on);
    const off = ['ember', 'frost', 'venom', 'storm'].find((r) => !on.includes(r as never))!;
    expect(pay(e, 'attune', w.id, off)).toBe(false);
    expect(pay(e, 'attune', w.id, on[0])).toBe(true);
    expect(w.socketedRune).toBe(on[0]);
    expect(pay(e, 'attune', w.id, on[0])).toBe(false);
  });

  it('a forge tires, so one full purse can not buy one endless blade', () => {
    const { e, hero } = solo('armorer', 1e6);
    const w = hero.equipment.weapon!;
    w.identified = true;
    let n = 0;
    while (n < 20) {
      hero.edgeOffer = undefined;
      if (!pay(e, 'temper', w.id)) break;
      n++;
    }
    expect(n).toBe(S.temper.perMerchant);
  });
});

describe('exchanges', () => {
  it('keep kind, tier and level, give the same answer after a reload, and can not be chained', () => {
    const { e, f, hero } = solo('curio');
    const a = gear('longsword', 'a', 'rare', 2);
    hero.inventory.push(a);
    const want = exchanged(a, f, false)!;
    expect(exchanged(structuredClone(a), structuredClone(f), false)).toEqual(want);
    const n = hero.inventory.length;
    expect(pay(e, 'transmute', 'a')).toBe(true);
    const got = hero.inventory.find((i) => i.id === want.id)!;
    expect(hero.inventory).toHaveLength(n);
    expect(hero.inventory.some((i) => i.id === 'a')).toBe(false);
    expect([got.category, itemRarity(got), got.level]).toEqual(['weapon', 'rare', a.level]);
    expect(got.templateId).not.toBe('longsword');
    expect(pay(e, 'transmute', got.id)).toBe(false);
  });

  it('no exchange can be resold at a profit, for any item and tier', () => {
    const { f } = solo('curio');
    for (const t of Object.values(ITEM_TEMPLATES)) {
      if (!['weapon', 'armor', 'ring', 'wand'].includes(t.category) || t.alwaysIdentified) continue;
      for (const r of RARITIES) for (let k = 0; k < 4; k++) {
        const it = gear(t.templateId, `x${k}`, r);
        const got = exchanged(it, f, false);
        if (!got) continue;
        const fee = transmutePrice(rarityRank(itemRarity(it))) * ECONOMY.buy.haggleWin * 0.75;
        expect(salePrice(got, 'armorer') - salePrice(it, 'armorer'), `${t.templateId} ${r} -> ${got.templateId}`).toBeLessThan(fee);
      }
    }
  });

  it('never takes what is worn, locked, a favourite or a class tool', () => {
    const { e, hero } = solo('curio');
    const locked = { ...gear('longsword', 'l'), locked: true };
    const loved = { ...gear('longsword', 'v'), favorite: true };
    hero.inventory.push(locked, loved);
    const before = JSON.stringify(hero.inventory);
    for (const id of ['l', 'v', hero.equipment.weapon!.id]) expect(pay(e, 'transmute', id), id).toBe(false);
    expect(JSON.stringify(hero.inventory)).toBe(before);
    expect(hero.gold).toBe(5000);
  });
});

describe('the Lampless', () => {
  it('deals with nobody who holds a torch high', () => {
    const { e, f, hero } = solo('lampless');
    expect(e.isInShop()).toBe(true);
    hero.torchStance = 'bright';
    expect(tradesWith(f, hero)).toBe(false);
    expect(e.isInShop()).toBe(false);
    expect(e.getShopServices()).toEqual([]);
    expect(e.buyShopItem(0)).toBe(false);
    expect(pay(e, 'whisper')).toBe(false);
  });

  it('is paid in exactly the sanity it quotes, and wants none of a worn mind', () => {
    const { e, hero } = solo('lampless');
    hero.sanity = 100;
    const cursed = gear('longsword', 'c');
    cursed.cursed = cursed.cursedKnown = true;
    hero.inventory.push(cursed, gear('longsword', 'r', 'rare'));
    expect(pay(e, 'unname', 'c')).toBe(true);
    expect(cursed.cursed).toBe(false);
    expect(hero.sanity).toBe(100 - S.unname.sanity);
    expect(pay(e, 'barter', 'r')).toBe(true);
    expect(hero.sanity).toBe(100 - S.unname.sanity - S.barter.sanity);
    expect(hero.inventory.filter((i) => i.id.startsWith('r_b')).map(itemRarity)).toEqual(['epic']);
    expect(hero.gold).toBe(5000);
    // the worse the mind, the less it can buy: despair is never the good deal
    hero.sanity = S.whisper.sanity + S.sanitySpare - 1;
    expect(pay(e, 'whisper')).toBe(false);
    hero.sanity = S.whisper.sanity + S.sanitySpare;
    expect(pay(e, 'whisper')).toBe(true);
    expect(hero.sanity).toBe(S.sanitySpare);
  });

  it('is no comfort to stand beside, and never on an early floor', () => {
    let met = 0;
    for (let s = 0; s < 400; s++) for (const d of [4, 7, 12, 17, 22]) {
      const p = merchantPlan(d, s * 97 + d);
      if (p?.kind !== 'lampless') continue;
      met++;
      expect(d).toBeGreaterThanOrEqual(ECONOMY.lampless.from);
      expect(p.wandering).toBe(true);
    }
    expect(met).toBeGreaterThan(100);
    for (let s = 0; s < 200; s++) expect(merchantPlan(12, s, 25, false)).toBeNull();
  });
});

describe('sealed boxes', () => {
  it('one of each to a merchant, only from a dealer, and the same find after a reload', () => {
    const { e, hero } = solo('curio', 1e5);
    const twin = GameEngine.fromState(structuredClone(e.state));
    twin.waitTurn(); // spending turns first used to change what came out
    for (const t of Object.keys(GAMBLE_TIERS) as GambleTier[]) {
      const a = e.gambleCurioChest(t);
      const b = twin.gambleCurioChest(t);
      expect(a.ok && b.ok, t).toBe(true);
      expect(b.item!.templateId).toBe(a.item!.templateId);
      const left = hero.gold;
      expect(e.gambleCurioChest(t).ok).toBe(false);
      expect(hero.gold).toBe(left);
    }
    expect(gambleRefusal(solo('armorer').hero, solo('armorer').f, 'curio')).not.toBeNull();
  });

  it('never overfills the pack or pays for itself on average', () => {
    const { e, f, hero } = solo('curio');
    let n = 0;
    while (slotsUsed(hero.inventory) < e.packCapacity()) hero.inventory.push(gear('dagger', `f${n++}`));
    expect(e.gambleCurioChest('curio').ok).toBe(false);
    expect(hero.gold).toBe(5000);
    for (const t of Object.keys(GAMBLE_TIERS) as GambleTier[]) {
      let back = 0;
      for (let s = 0; s < 40; s++) {
        // another floor's dealer each time, without building the floor
        f.seed = 1000 + s;
        f.merchant!.wagers = [];
        hero.inventory = [];
        hero.gold = 5000;
        back += salePrice(e.gambleCurioChest(t).item!, 'curio');
      }
      expect(back / 40, t).toBeLessThan(GAMBLE_TIERS[t].cost * 0.6);
    }
  });
});

describe('no way to make money from nothing', () => {
  it('called-up foes leave no coin, however lucky the hero', () => {
    const killer = { ring: { templateId: 'ring_wealth', level: 9 }, weapon: { enchant: 'lucky' } };
    const always = { chance: () => true, int: (_a: number, b: number) => b };
    expect(foeGold({ kind: 'crystal_mite', summonerId: 'caller' }, killer, always)).toEqual([]);
    expect(foeGold({ kind: 'hollow' }, killer, always)).toEqual([]);
    expect(foeGold({ kind: 'rat' }, killer, always).length).toBeGreaterThan(0);
  });

  it('a guardian pays once, however often it is struck down', () => {
    const { e, f, hero } = solo('curio');
    f.depth = 5;
    const boss = createEnemyFromTemplate('mire_sovereign', 'boss', hero.x + 1, hero.y, 'normal');
    Object.assign(boss, { isBoss: true, hp: 1, bossPhase: 3 });
    f.enemies.push(boss);
    const purse = () => f.groundItems.filter((g) => g.item.templateId === 'gold' && g.item.quantity === bossGold(5)).length;
    const hit = (g: GameEngine) => (g as unknown as { applyDamageToEnemy: (...a: unknown[]) => unknown }).applyDamageToEnemy(boss, 999, 'test', true);
    hit(e);
    expect(purse()).toBe(1);
    hit(e);
    expect(purse()).toBe(1);

    const settings: CoopRoomSettings = { seed: 'SERVICES', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Boss' };
    const c = new CoopEngine('BOSS', settings, [{ playerId: 'p1', name: 'P1', heroClass: 'warrior' }]);
    const cf = c.getFloor();
    cf.depth = 5;
    const foe = createEnemyFromTemplate('mire_sovereign', 'boss', c.state.heroes.p1.x + 1, c.state.heroes.p1.y, 'normal');
    Object.assign(foe, { isBoss: true, hp: 1, bossPhase: 3 });
    cf.enemies.push(foe);
    for (let i = 0; i < 2; i++) (c as unknown as { damageEnemy: (...a: unknown[]) => unknown }).damageEnemy(foe, 999, c.state.heroes.p1);
    expect(cf.groundItems.filter((g) => g.item.templateId === 'gold' && g.item.quantity === bossGold(5))).toHaveLength(1);
  });

  it('leaving, saving and opening the shop again never turn the tables over', () => {
    const { e, f } = solo('peddler');
    e.buyShopItem(0);
    const tables = JSON.stringify(f.shopItems);
    let g = e;
    for (let i = 0; i < 4; i++) {
      g = GameEngine.fromState(JSON.parse(JSON.stringify(g.state)));
      g.getShopServices();
      g.waitTurn();
    }
    expect(JSON.stringify(g.getFloor().shopItems)).toBe(tables);
  });

  it('no run of trades and services ever leaves a hero worth more than before', () => {
    const { e, f, hero } = solo('curio', 4000);
    for (const kind of ['armorer', 'arcanist', 'curio', 'quartermaster', 'archivist', 'alchemist', 'peddler'] as MerchantKind[]) {
      f.shopHaggled = undefined;
      f.buyback = [];
      stand(f, hero, kind);
      f.merchant!.reputation = 7; // the largest loyalty discount
      hero.gold = 4000;
      hero.inventory = [gear('longsword', `${kind}1`, 'rare'), gear('dagger', `${kind}2`), gear('ring_might', `${kind}3`, 'epic')];
      hero.equipment.weapon!.identified = hero.equipment.armor!.identified = true;
      const rng = new SeededRNG(kind.length * 31);
      const worth = () => hero.gold + [...hero.inventory, hero.equipment.weapon!, hero.equipment.armor!].reduce((n, i) => n + salePrice(i, kind) * Math.max(1, i.quantity), 0);
      let last = worth();
      const ids = () => new Set(hero.inventory.map((i) => i.id));
      for (let step = 0; step < 220; step++) {
        const what = rng.int(0, 6);
        const mine = hero.inventory.length ? rng.pick(hero.inventory).id : '';
        let slack = 0;
        if (what === 0 && f.shopItems.length) e.buyShopItem(rng.int(0, f.shopItems.length - 1), undefined, rng.chance(0.3) ? mine : undefined);
        else if (what === 1) e.sellItems([mine], false);
        else if (what === 2) e.sellInventoryItem(mine);
        else if (what === 3 && f.buyback?.length) e.buyBackItem(rng.pick(f.buyback).item.id);
        else if (what === 4 && step > 100) e.haggleShop();
        else if (what === 5) e.salvageItems([mine]);
        else {
          const o = rng.pick(e.getShopServices());
          const t = o.targets.length ? rng.pick(o.targets) : undefined;
          const choice = serviceChoices(o.id, f);
          hero.edgeOffer = undefined;
          e.useShopService({ service: o.id, itemId: t?.item.id, price: t?.price ?? o.from ?? 0, enchant: choice.length ? rng.pick(choice).id : 'danger' });
        }
        // salvage rounds each unit up to a whole coin
        if (what === 5) slack = 1;
        const now = worth();
        expect(now, `${kind} step ${step} action ${what}`).toBeLessThanOrEqual(last + slack);
        expect(hero.gold).toBeGreaterThanOrEqual(0);
        expect(ids().size, 'no item twice').toBe(hero.inventory.length);
        last = now;
      }
    }
  });
});

describe('co-op and the wire', () => {
  it('the server takes every service there is, and nothing else', () => {
    for (const id of Object.keys(SERVICE_META)) expect(isValidCommand({ type: 'shop_service', service: id, itemId: 'a', enchant: 'keen', price: 10 } as never), id).toBe(true);
    for (const id of ['free_gold', 'toString', '__proto__', 'constructor']) expect(isValidCommand({ type: 'shop_service', service: id, price: 0 } as never), id).toBe(false);
  });

  it('pays from the shared purse, mends each hero once, and gives alms by the party’s purse', () => {
    const settings: CoopRoomSettings = { seed: 'SERVICES', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Shop' };
    const e = new CoopEngine('SERV', settings, [{ playerId: 'p1', name: 'P1', heroClass: 'warrior' }, { playerId: 'p2', name: 'P2', heroClass: 'mage' }]);
    const f = e.getFloor();
    const { p1, p2 } = e.state.heroes;
    stand(f, p1, 'alchemist');
    e.state.sharedGold = 1000;
    p2.x = p1.x;
    p2.y = p1.y;
    p1.hp = p2.hp = 1;
    const send = (id: string, service: ServiceId, price: number) => e.handlePlayerCommand(id, { type: 'shop_service', service, price }).ok;
    expect(send('p1', 'mend', MEND)).toBe(true);
    expect(send('p1', 'mend', MEND)).toBe(false);
    expect(send('p2', 'mend', MEND)).toBe(true);
    expect(e.state.sharedGold).toBe(1000 - 2 * MEND);
    p1.torchFuel = 0;
    p1.inventory = [];
    expect(send('p1', 'alms', 0)).toBe(false);
    e.state.sharedGold = 0;
    expect(send('p1', 'alms', 0)).toBe(true);
    expect(p1.inventory.map((i) => i.templateId)).toEqual(['oil_flask']);
  });
});

describe('every merchant', () => {
  it('describes all it offers, holds no curse unsaid, and quotes no floor count', () => {
    const { e, f, hero } = solo('curio');
    for (const kind of KINDS) {
      stand(f, hero, kind);
      hero.torchStance = kind === 'lampless' ? 'low' : 'bright';
      expect(f.shopItems.length, kind).toBeGreaterThan(0);
      for (const o of e.getShopServices()) expect(SERVICE_META[o.id].text.length, o.id).toBeGreaterThan(20);
      for (const s of f.shopItems) expect(!s.item.cursed || s.item.cursedKnown, `${kind} ${s.item.name}`).toBe(true);
    }
    const said = [...Object.values(MERCHANT_DEFS).flatMap((d) => [d.blurb, d.greeting]), ...Object.values(SERVICE_META).map((s) => s.text)].join(' ');
    expect(said).not.toMatch(/\b(25|last floor|final floor|bottom floor)\b/i);
  });

  it('gives the same shop for the same floor, new trades included', () => {
    for (let s = 1; s <= 3; s++) for (const d of [6, 12, 18]) {
      let n = 0;
      const make = () => generateFloor(d, s * 131, 'normal', () => `g${n++}`, 25);
      const a = make();
      n = 0;
      const b = make();
      expect(b.merchant).toEqual(a.merchant);
      expect(b.shopItems).toEqual(a.shopItems);
    }
  });
});
