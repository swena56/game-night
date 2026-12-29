import { refreshSavedNames } from '../src/core/savedNames';
import { describe, expect, it } from 'vitest';
import { compendium, whereFound } from '../src/core/compendium';
import { ALCHEMY_RECIPES, createItemFromTemplate, getRegionForDepth, ITEM_TEMPLATES } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { ECONOMY, MERCHANT_DEFS, salePrice, type MerchantKind, type ServiceId } from '../src/core/economy';
import { GameEngine } from '../src/core/engine';
import { EXPANSION_BY_ID, EXPANSION_ITEMS } from '../src/core/expansionItems';
import { merchantPool, ownWares, placeRegionalFinds, regionalPool, regionalSwap, STANDS_IN } from '../src/core/expansionLoot';
import { applyRarity } from '../src/core/itemRarity';
import { runDiscoveries } from '../src/core/codexDiscoveries';
import { merchantPlan, openShop } from '../src/core/merchantStock';
import { SeededRNG } from '../src/core/rng';
import { layTradeoff } from '../src/core/variety';
import type { DungeonFloor, Item } from '../src/core/types';

const floorAt = (depth: number, seed: number, opts = {}): DungeonFloor => {
  let i = 0;
  return generateFloor(depth, seed, 'normal', () => `i${i++}`, 25, false, 1, [], opts);
};
const loot = (f: DungeonFloor): Item[] => [...f.groundItems.map((g) => g.item), ...f.chests.flatMap((c) => c.items), ...f.enemies.flatMap((e) => e.carriedItems ?? [])];
const FLOORS = Array.from({ length: 24 }, (_, i) => i + 1).flatMap((d) => [11, 22, 33, 44].map((s) => floorAt(d, s * 1000 + d)));

describe('the catalog', () => {
  it('holds 215 items: 199 before 1.5, less fourteen merged away, and thirty new', () => {
    expect(Object.keys(ITEM_TEMPLATES)).toHaveLength(215);
    expect(EXPANSION_ITEMS).toHaveLength(73);
    expect(Object.values(ITEM_TEMPLATES).filter((t) => t.exotic)).toHaveLength(73);
  });
  it('every new item can be come by', () => {
    for (const d of EXPANSION_ITEMS) expect(d.regions.length + d.sold.length, d.id).toBeGreaterThan(0);
  });
});

describe('on the floors', () => {
  it('stay in their own regions and turn up on most floors past the first', () => {
    let with1 = 0;
    for (const f of FLOORS) {
      const own = loot(f).filter((i) => EXPANSION_BY_ID.has(i.templateId));
      if (own.length) with1++;
      for (const i of own) {
        const d = EXPANSION_BY_ID.get(i.templateId)!;
        if (d.regions.length || !f.merchant) expect(d.regions, `${i.templateId} on ${f.depth}`).toContain(getRegionForDepth(f.depth));
      }
      if (f.depth === 1) expect(own).toEqual([]);
    }
    expect(with1 / FLOORS.length).toBeGreaterThan(0.6);
  });
  it('a swap keeps the count, the level, the curse and the tier', () => {
    for (let k = 0; k < 200; k++) {
      const was = createItemFromTemplate(k % 2 ? 'sword' : 'mail_armor', `x${k}`, { level: k % 3, cursed: k % 5 === 0 });
      const got = regionalSwap(was, 'prison', new SeededRNG(k));
      expect([got.id, got.level, got.cursed, got.identified, got.tier, got.category]).toEqual([was.id, was.level, was.cursed, was.identified, was.tier, was.category]);
    }
  });
  it('placing them twice from the same seed is the same, and moves nothing else', () => {
    const f = floorAt(8, 77, {});
    const spots = f.groundItems.map((g) => [g.x, g.y]);
    const n = loot(f).length;
    placeRegionalFinds(f, 5);
    expect(f.groundItems.map((g) => [g.x, g.y])).toEqual(spots);
    expect(loot(f)).toHaveLength(n);
  });
  it('never takes the place of what a run leans on', () => {
    for (const id of ['potion_levitation', 'potion_liquid_flame', 'potion_healing', 'potion_strength', 'scroll_upgrade', 'scroll_identify', 'scroll_remove_curse', 'seed_sungrass', 'oil_flask', 'ration', 'pack_strap', 'iron_key', 'lore_page']) {
      for (let k = 0; k < 60; k++) expect(regionalSwap(createItemFromTemplate(id, 'a'), (['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const)[k % 5], new SeededRNG(k)).templateId).toBe(id);
    }
    const quest = Object.assign(createItemFromTemplate('sword', 'q'), { questId: 'q1' });
    for (let k = 0; k < 60; k++) expect(regionalSwap(quest, 'prison', new SeededRNG(k))).toBe(quest);
  });
  it('draughts and scrolls go kind for kind, so no pack holds more kinds than before', () => {
    for (const region of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const) {
      const kinds = Object.keys(ITEM_TEMPLATES).filter((t) => /^(potion|scroll)_/.test(t) && !ITEM_TEMPLATES[t].exotic);
      const after = kinds.map((t) => regionalSwap(createItemFromTemplate(t, t), region, new SeededRNG(1)).templateId);
      expect(new Set(after).size, region).toBe(kinds.length);
      // 1.5 took the last region's only draught away
      expect(after.some((t) => EXPANSION_BY_ID.has(t)), region).toBe(region !== 'halls');
    }
    expect(EXPANSION_ITEMS.filter((d) => (d.category === 'potion' || d.category === 'scroll') && d.regions.length).every((d) => STANDS_IN[d.id])).toBe(true);
  });
  it('a match keeps its old loot', () => {
    const f = floorAt(8, 4242, { chambers: false });
    expect(f.classicGear).toBe(true);
    expect(loot(f).filter((i) => EXPANSION_BY_ID.has(i.templateId))).toEqual([]);
  });
  it('every region has a weapon and an armor of its own', () => {
    for (const r of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const) for (const k of ['weapon', 'armor'] as const) {
      expect([1, 2, 3, 4, 5].some((t) => regionalPool(r, k, t).length > 0), `${r} ${k}`).toBe(true);
    }
  });
});

describe('merchants', () => {
  it('own pieces take the place of wares and add none', () => {
    const goods = ['throwing_knife', 'sword', 'mail_armor', 'potion_haste', 'scroll_upgrade'].map((tpl) => ({ tpl }));
    for (const kind of Object.keys(MERCHANT_DEFS) as MerchantKind[]) for (let k = 0; k < 40; k++) {
      const out = ownWares(goods, kind, 12, new SeededRNG(k));
      expect(out).toHaveLength(goods.length);
      expect(out.some((w) => w.tpl === 'scroll_upgrade')).toBe(true);
      for (const w of out.filter((x) => EXPANSION_BY_ID.has(x.tpl))) expect(EXPANSION_BY_ID.get(w.tpl)!.sold).toContain(kind);
    }
  });
  it('every merchant has something nobody else on the floors does, where the set gives them one', () => {
    const only = EXPANSION_ITEMS.filter((d) => !d.regions.length);
    expect(only.map((d) => d.id).sort()).toEqual(['armor_tollkeeper', 'armor_unlit', 'gloves_herbalist', 'hood_gloam', 'mace_tollman', 'ring_broker', 'sandals_pilgrim', 'scroll_rekindling', 'sword_lamplighter', 'wand_hush']);
    for (const d of only) for (const k of d.sold) expect([3, 8, 13, 18, 23].some((x) => merchantPool(k, x).includes(d)), `${d.id} ${k}`).toBe(true);
  });
});

const GEARY: ServiceId[] = ['extract', 'recast'];
function shop(kind: MerchantKind, depth = 1) {
  const e = new GameEngine({ seed: 'RECAST', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  e.skipStartBoon();
  const f = e.getFloor();
  const h = e.state.hero;
  const room = f.rooms[f.tiles[h.y * f.width + h.x].roomId];
  room.kind = 'shop';
  f.region = getRegionForDepth(depth);
  openShop(f, room, f.seed, kind, false);
  h.gold = 5000;
  const price = (service: ServiceId, id: string) => e.getShopServices().find((o) => o.id === service)?.targets.find((t) => t.item.id === id);
  const pay = (service: ServiceId, id: string) => e.useShopService({ service, itemId: id, price: price(service, id)?.price ?? 0 });
  return { e, f, h, price, pay };
}

describe('gold well spent', () => {
  it('a rune drawn out comes back whole, for gold, once', () => {
    const { h, price, pay } = shop('arcanist');
    const w = createItemFromTemplate('sword', 'w', { identified: true });
    h.inventory.push(w);
    expect(price('extract', 'w'), 'nothing to draw out').toBeUndefined();
    w.socketedRune = 'ember';
    const gold = h.gold;
    expect(pay('extract', 'w')).toBe(true);
    expect(w.socketedRune).toBeUndefined();
    expect(h.gold).toBeLessThan(gold);
    expect(h.inventory.filter((i) => i.templateId === 'rune_ember')).toHaveLength(1);
    expect(pay('extract', 'w')).toBe(false);
  });
  it('is refused with a full pack rather than losing the rune', () => {
    const { h, pay } = shop('arcanist');
    const w = Object.assign(createItemFromTemplate('sword', 'w', { identified: true }), { socketedRune: 'ember' as const });
    h.inventory = [w, ...Array.from({ length: 80 }, (_, i) => createItemFromTemplate('sword', `s${i}`, { identified: true }))];
    const gold = h.gold;
    const ok = pay('extract', 'w');
    const loose = h.inventory.some((i) => i.templateId === 'rune_ember');
    expect(ok ? loose : w.socketedRune === 'ember' && h.gold === gold).toBe(true);
  });
  it('cutting a rune and drawing it out again never makes money', () => {
    expect(ECONOMY.services.attune.price + ECONOMY.services.extract.price).toBeGreaterThan(salePrice(createItemFromTemplate('rune_ember', 'r', { identified: true }), 'arcanist'));
  });
  it('a recast piece keeps all it had earned, shows its pattern first, and is done once', () => {
    const { e, h, price, pay } = shop('armorer', 8);
    const w = createItemFromTemplate('sword', 'w', { identified: true, level: 3 });
    applyRarity(w, 'rare', new SeededRNG(3));
    w.socketedRune = 'frost';
    w.enchant = 'blazing' as never;
    h.inventory.push(w);
    const kept = JSON.stringify([w.level, w.tier, w.rarity, w.affixes, w.socketedRune, w.enchant]);
    expect(price('recast', 'w')?.refusal ?? null).toBeNull();
    expect(pay('recast', 'w')).toBe(true);
    const now = h.inventory.find((i) => i.id === 'w')!;
    expect(EXPANSION_BY_ID.get(now.templateId)?.regions).toContain('prison');
    expect(JSON.stringify([now.level, now.tier, now.rarity, now.affixes, now.socketedRune, now.enchant])).toBe(kept);
    expect(pay('recast', 'w')).toBe(false);
    expect(e.state.hero.inventory).toContain(now);
  });
  it('a recast piece keeps its trade, in its numbers and its name, and a reload changes neither', () => {
    for (const [tpl, kind, word] of [['mail_armor', 'heavy', 'Reinforced'], ['sword', 'quick', 'Quick']] as const) {
      const make = (id: string, trade: boolean) => {
        const { e, h, pay } = shop('armorer', 8);
        const w = createItemFromTemplate(tpl, id, { identified: true });
        if (trade) layTradeoff(w, kind);
        h.inventory.push(w);
        expect(pay('recast', id), tpl).toBe(true);
        return { e, now: h.inventory.find((i) => i.id === id)! };
      };
      const plain = make('w', false).now, { e, now } = make('w', true);
      expect(now.name).toBe(`${word} ${plain.name}`);
      if (kind === 'heavy') expect([now.maxDr, now.strReq]).toEqual([plain.maxDr! + 3, plain.strReq! + 2]);
      else expect(now.delayMod).toBeLessThan(plain.delayMod!);
      const before = JSON.stringify(now);
      refreshSavedNames([e.state.hero], e.state.floors);
      expect(JSON.stringify(now)).toBe(before);
    }
  });
  it('recasting costs more than it adds to the sale', () => {
    for (const tpl of ['sword', 'mail_armor', 'battle_axe', 'spear'].filter((t) => ITEM_TEMPLATES[t])) for (const depth of [3, 8, 13, 18, 23]) {
      const { h, price, pay } = shop('armorer', depth);
      const w = createItemFromTemplate(tpl, 'w', { identified: true });
      h.inventory.push(w);
      const q = price('recast', 'w');
      if (!q) continue;
      const was = salePrice(w, 'armorer');
      expect(pay('recast', 'w')).toBe(true);
      expect(salePrice(w, 'armorer') - was, `${tpl} ${depth}`).toBeLessThan(q.price);
    }
  });
  it('someone offers each new service', () => {
    for (const s of GEARY) expect(Object.values(MERCHANT_DEFS).some((m) => m.services.includes(s))).toBe(true);
  });
  it('no recipe turns bought things into more gold than they cost', () => {
    for (const r of ALCHEMY_RECIPES) {
      const cost = r.ingredients.reduce((s, i) => s + ITEM_TEMPLATES[i].value, 0);
      const back = Math.max(...(Object.keys(MERCHANT_DEFS) as MerchantKind[]).map((k) => salePrice(createItemFromTemplate(r.resultTemplateId, 'r', { identified: true }), k))) * r.resultQty;
      if (EXPANSION_BY_ID.has(r.resultTemplateId)) expect(back, r.id).toBeLessThanOrEqual(cost);
    }
  });
});

describe('the compendium', () => {
  const all = compendium();
  it('has a page for every item, each with somewhere to look', () => {
    expect(all).toHaveLength(215);
    for (const e of all) {
      expect(e.text.length, e.id).toBeGreaterThan(5);
      expect(e.where.length, e.id).toBeGreaterThan(0);
      expect(e.where.join(' '), e.id).not.toMatch(/undefined|Somewhere below/);
    }
  });
  it('says truly who sells what', () => {
    const kinds = new Map<string, Set<string>>();
    for (let depth = 2; depth < 25; depth++) for (let s = 0; s < 12; s++) {
      const f = floorAt(depth, 900 + s * 31 + depth);
      if (!f.merchant || !merchantPlan(depth, f.seed)) continue;
      for (const g of f.shopItems) if (EXPANSION_BY_ID.has(g.item.templateId)) (kinds.get(g.item.templateId) ?? kinds.set(g.item.templateId, new Set()).get(g.item.templateId)!).add(MERCHANT_DEFS[f.merchant.kind].name.replace(/^The /, ''));
    }
    expect(kinds.size).toBeGreaterThan(8);
    for (const [id, names] of kinds) for (const name of names) expect(whereFound(id).join(' '), id).toContain(name);
  }, 30_000); // 276 floors generated
  it('a potion in disguise is not written up before it is known', () => {
    const e = new GameEngine({ seed: 'BOOK', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e.state.hero.inventory = [createItemFromTemplate('potion_haste', 'a'), createItemFromTemplate('grave_salt_pouch', 'b')];
    const found = runDiscoveries(e.state).items;
    expect(found).toContain('grave_salt_pouch');
    expect(found).not.toContain('potion_haste');
  });
});
