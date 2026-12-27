import { describe, expect, it } from 'vitest';
import { fireGear, tickGear, type GearCtx } from '../src/core/actions/gear';
import { putOn, takeOff } from '../src/core/actions/wear';
import { AFFIX_BY_ID, AFFIX_DEFS } from '../src/core/affixData';
import { ALCHEMY_RECIPES, createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { isSmallGear, isTrinket, slotsFor } from '../src/core/equipment';
import { hasLineOfSight } from '../src/core/fov';
import { gearStat, wornAffixes } from '../src/core/gearMods';
import { mergeLooseStacks } from '../src/core/inventoryRules';
import { applyRarity, RARITIES, rollLoot } from '../src/core/itemRarity';
import { noticeRange } from '../src/core/light';
import { replaceRetired, RETIRED } from '../src/core/retired';
import { SeededRNG } from '../src/core/rng';
import { sanityOf } from '../src/core/sanity';
import { WORN_ITEMS } from '../src/core/wornItems';
import { placeWornFinds, wornPool } from '../src/core/wornLoot';
import type { DungeonFloor, Enemy, Item } from '../src/core/types';

const small = WORN_ITEMS.filter((d) => d.category !== 'misc');
const trinkets = WORN_ITEMS.filter((d) => d.category === 'misc');

function rig() {
  const e = new GameEngine({ seed: 'WORN', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  e.skipStartBoon();
  const f = e.getFloor();
  f.enemies = [];
  const h = e.state.hero;
  h.shield = 0;
  h.gear = undefined;
  const hurt: number[] = [];
  const ctx: GearCtx = { floor: f, rng: new SeededRNG(1), events: e.events, log: () => {}, hurtFoe: (_x, a) => void hurt.push(a) };
  let n = 0;
  const wear = (id: string) => {
    const it = createItemFromTemplate(id, `w${n++}`);
    h.inventory.push(it);
    expect(putOn(h, it.id, undefined, (o) => h.inventory.push(o)).ok, id).toBe(true);
    return it;
  };
  const foe = (dx: number, over: Partial<Enemy> = {}) => {
    const x = Object.assign(createEnemyFromTemplate('gnoll', `f${n++}`, h.x + dx, h.y, 'normal'), { hp: 100, maxHp: 100 }, over);
    f.enemies.push(x);
    return x;
  };
  return { e, f, h, ctx, hurt, wear, foe, turn: (k = 1) => { for (let i = 0; i < k; i++) tickGear(ctx, h); } };
}

describe('the pieces', () => {
  it('eight helmets, eight pairs of gloves, eight pairs of boots, six trinkets', () => {
    const n = (c: string) => WORN_ITEMS.filter((d) => d.category === c).length;
    expect([n('head'), n('hands'), n('feet'), n('misc')]).toEqual([8, 8, 8, 6]);
  });
  it('small gear hides nothing, has no level or strength need, and says what it does', () => {
    for (const d of small) {
      const it = createItemFromTemplate(d.id, 'x');
      expect([it.identified, it.level, it.strReq, it.cursed], d.id).toEqual([true, 0, undefined, false]);
      expect(it.description ?? ITEM_TEMPLATES[d.id].description, d.id).toContain(d.innate!.text);
      expect(isSmallGear(it) && slotsFor(it).length === 1, d.id).toBe(true);
    }
  });
  it('a trinket works while worn, and its price is written on it', () => {
    for (const d of trinkets) {
      expect(isTrinket({ templateId: d.id }), d.id).toBe(true);
      expect(ITEM_TEMPLATES[d.id].description, d.id).toContain(d.innate!.drawback!);
      const r = rig();
      const it = createItemFromTemplate(d.id, 'x');
      r.h.inventory.push(it);
      expect(wornAffixes(r.h), d.id).toEqual([]);
      putOn(r.h, 'x', undefined, () => {});
      expect(wornAffixes(r.h).map((a) => a.id), d.id).toEqual([`innate:${d.id}`]);
      takeOff(r.h, 'trinket');
      expect(wornAffixes(r.h), d.id).toEqual([]);
    }
  });
  it('every region has small gear for at least two slots, and a trinket', () => {
    for (const r of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const) {
      expect(new Set(wornPool(r, false).map((id) => ITEM_TEMPLATES[id].category)).size, r).toBeGreaterThanOrEqual(2);
      expect(wornPool(r, true).length, r).toBeGreaterThan(0);
    }
  });
  it('the most armor three pieces can add up to is two', () => {
    const r = rig();
    for (const slot of ['head', 'hands', 'feet'] as const) {
      const best = small.filter((d) => d.category === slot).sort((a, b) => flat(a.id) - flat(b.id))[0];
      r.wear(best.id);
    }
    expect(gearStat(r.h, 'flatTaken')).toBeGreaterThanOrEqual(-2);
  });
  const flat = (id: string) => (WORN_ITEMS.find((d) => d.id === id)!.innate!.stats ?? []).filter((s) => s.stat === 'flatTaken').reduce((n, s) => n + s.n, 0);
});

describe('rarity', () => {
  it('stops at Epic, and never brings a level, a curse, an enchantment or a power', () => {
    for (const d of small) for (const rarity of RARITIES) {
      const it = createItemFromTemplate(d.id, `r${rarity}`, { cursed: true });
      applyRarity(it, rarity, new SeededRNG(7));
      expect(['common', 'uncommon', 'rare', 'epic']).toContain(it.rarity);
      expect([it.level, it.cursed, it.enchant, it.glyph, it.title], d.id).toEqual([0, false, undefined, undefined, undefined]);
      const tiers = (it.affixes ?? []).map((a) => AFFIX_BY_ID.get(a)!);
      expect(tiers.every((a) => a.slot === 'worn'), d.id).toBe(true);
      expect(tiers.map((a) => a.tier).sort()).toEqual({ common: [], uncommon: ['minor'], rare: ['notable'], epic: ['minor', 'notable'] }[it.rarity as 'common']);
    }
  });
  it('no weapon, armor or ring draws from the small gear pool', () => {
    for (const id of ['sword', 'mail_armor', 'ring_might']) for (let k = 0; k < 60; k++) {
      const it = rollLoot(createItemFromTemplate(id, `a${k}`), 20, 'boss', k);
      for (const a of it.affixes ?? []) expect(AFFIX_BY_ID.get(a)!.slot).not.toBe('worn');
    }
  });
  it('the pool is small on purpose: no single property moves a number by more than 15%', () => {
    for (const d of AFFIX_DEFS.filter((x) => x.slot === 'worn')) for (const s of d.stats ?? []) {
      if (['noise', 'crit'].includes(s.stat)) continue;
      expect(Math.abs(1 - s.n), d.id).toBeLessThanOrEqual(0.15 + 1e-9);
    }
  });
});

describe('what they do', () => {
  it('Gloamhood: only in the dark, and only then', () => {
    const r = rig();
    r.wear('hood_gloam');
    Object.assign(r.f, { torches: [], flares: [], campfires: [] });
    Object.assign(r.h, { torchFuel: 0, torchStance: 'doused' });
    for (const c of r.f.tiles) c.fire = 0;
    const seen = () => noticeRange(r.h, false, false, r.f);
    const dark = seen();
    r.h.equipment.head = null;
    expect(dark).toBe(seen() - 1);
  });
  it('Rimeheart chills on the fifth hit', () => {
    const r = rig();
    r.wear('artifact_rimeheart');
    const a = r.foe(1);
    for (let i = 0; i < 4; i++) { fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 5 }); r.turn(); }
    expect(a.statuses).toHaveLength(0);
    fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 5 });
    expect(a.statuses.map((s) => s.kind)).toEqual(['slow']);
  });
  it('Coilspring: a wand charges, the next hit arcs, and then it rests', () => {
    const r = rig();
    r.wear('artifact_coilspring');
    const a = r.foe(1);
    r.foe(2);
    fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 });
    expect(r.hurt).toEqual([]);
    fireGear(r.ctx, r.h, 'cast');
    fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 });
    expect(r.hurt).toEqual([8]);
    fireGear(r.ctx, r.h, 'cast');
    fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 });
    expect(r.hurt, 'resting').toEqual([8]);
    r.turn(6);
    fireGear(r.ctx, r.h, 'cast');
    fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 });
    expect(r.hurt).toEqual([8, 8]);
  });
  it('Adderstone deepens poison to 4 and no further', () => {
    const r = rig();
    r.wear('artifact_adderstone');
    const a = r.foe(1);
    a.statuses.push({ kind: 'poison', duration: 20, power: 2 } as never);
    for (let i = 0; i < 6; i++) { fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 5 }); r.turn(); }
    expect(a.statuses[0].power).toBe(4);
  });
  it('Still-Head and the gloves shield you, up to a point', () => {
    const r = rig();
    r.wear('artifact_still_head');
    fireGear(r.ctx, r.h, 'consume');
    expect(r.h.shield).toBe(8);
    r.turn(8);
    fireGear(r.ctx, r.h, 'consume');
    expect(r.h.shield).toBe(12);
    const s = rig();
    s.wear('gloves_herbalist');
    fireGear(s.ctx, s.h, 'sow');
    expect(s.h.shield).toBe(4);
  });
  it('the cap pays for three sconces a floor', () => {
    const r = rig();
    r.wear('cap_lamplighter');
    r.h.sanity = 10;
    for (let i = 0; i < 5; i++) { fireGear(r.ctx, r.h, 'kindle'); r.turn(); }
    expect(sanityOf(r.h)).toBe(28);
  });
});

describe('finds', () => {
  const at = (depth: number, seed: number, opts = {}): DungeonFloor => { let i = 0; return generateFloor(depth, seed, 'normal', () => `i${i++}`, 25, false, 1, [], opts); };
  const loot = (f: DungeonFloor): Item[] => [...f.groundItems.map((g) => g.item), ...f.chests.flatMap((c) => c.items), ...f.enemies.flatMap((e) => e.carriedItems ?? [])];
  const worn = new Set(WORN_ITEMS.map((d) => d.id));

  it('are placed from the seed, never add to the loot, and leave no chest empty', () => {
    for (let d = 2; d < 25; d += 3) {
      const f = at(d, 500 + d);
      const g = structuredClone(f);
      const n = loot(f).length;
      placeWornFinds(f, 9, new Set(f.groundItems));
      placeWornFinds(g, 9, new Set(g.groundItems));
      expect(JSON.stringify(loot(f))).toBe(JSON.stringify(loot(g)));
      expect(loot(f).length).toBeLessThanOrEqual(n);
      for (const c of f.chests) expect(c.items.length > 0 || !c.items).toBe(true);
    }
  });
  it('keep Levitation where a chasm vault needs it', () => {
    let seen = 0;
    for (let s = 0; s < 60 && seen < 3; s++) {
      const f = at(12, 100 + s);
      if (!f.rooms.some((r) => r.kind === 'chasm_vault')) continue;
      seen++;
      expect(loot(f).some((i) => i.templateId === 'potion_levitation'), `seed ${100 + s}`).toBe(true);
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('stay in their regions, turn up often enough to fill the slots, and never in a match', () => {
    let n = 0;
    for (let d = 2; d < 25; d++) for (const s of [1, 2]) {
      const f = at(d, s * 7919 + d);
      for (const i of loot(f).filter((x) => worn.has(x.templateId))) {
        n++;
        expect(WORN_ITEMS.find((w) => w.id === i.templateId)!.regions).toContain(f.region);
      }
    }
    expect(n / 2).toBeGreaterThan(4);
    expect(n / 2).toBeLessThan(20);
    expect(loot(at(8, 4242, { chambers: false })).some((i) => worn.has(i.templateId))).toBe(false);
  }, 30_000);
});

describe('what was put down for a reason', () => {
  it('may become a new piece, but never vanishes, and a floor keeps its light', () => {
    for (let k = 0; k < 40; k++) {
      const things = ['vigil_candle', 'scroll_identify', 'potion_levitation', 'wand_frost', 'ring_might'];
      const f = { depth: 8, region: 'prison', rooms: [], chests: [], enemies: [], groundItems: things.map((t, x) => ({ x, y: 0, item: createItemFromTemplate(t, `g${x}`) })) } as unknown as DungeonFloor;
      placeWornFinds(f, k, new Set());
      expect(f.groundItems.map((g) => g.x)).toEqual([0, 1, 2, 3, 4]);
      expect(f.groundItems[0].item.templateId).toBe('vigil_candle');
    }
  });
});

describe('the fourteen that went', () => {
  it('are nowhere in the catalogue, and what took their place is', () => {
    expect(Object.keys(RETIRED)).toHaveLength(16);
    for (const [was, now] of Object.entries(RETIRED)) {
      expect(ITEM_TEMPLATES[was], was).toBeUndefined();
      expect(ITEM_TEMPLATES[now], now).toBeDefined();
    }
    for (const r of ALCHEMY_RECIPES) for (const id of [r.resultTemplateId, ...r.ingredients]) expect(ITEM_TEMPLATES[id], `${r.id}: ${id}`).toBeDefined();
  });
  it('a saved Wand of Briars keeps its level, tier, charges and mark', () => {
    const it = { ...createItemFromTemplate('wand_frost', 'b'), templateId: 'wand_briars', name: 'Wand of Briars', level: 2, rarity: 'rare', charges: 1, maxCharges: 4, favorite: true, acquired: 7, identified: true } as Item;
    replaceRetired([it]);
    expect(it).toMatchObject({ id: 'b', templateId: 'wand_regrowth', name: ITEM_TEMPLATES.wand_regrowth.name, level: 2, rarity: 'rare', charges: 1, maxCharges: 4, favorite: true, acquired: 7 });
  });
  it('stacks that became the same thing join, and nothing is lost', () => {
    const old = (tpl: string, was: string, id: string, quantity: number) => ({ ...createItemFromTemplate(tpl, id, { quantity }), templateId: was }) as Item;
    const hero = { inventory: [createItemFromTemplate('throwing_bola', 'a', { quantity: 3 }), old('throwing_bola', 'chain_net', 'b', 2), old('smoke_bomb', 'flash_powder', 'c', 4), createItemFromTemplate('sword', 's')], quickslots: ['b', null, null] };
    replaceRetired(hero);
    mergeLooseStacks(hero as never);
    expect(hero.inventory.map((i) => [i.templateId, i.quantity])).toEqual([['throwing_bola', 5], ['smoke_bomb', 4], ['sword', 1]]);
    expect(hero.quickslots[0]).toBe('a');
  });
  it('Teleport lands where no foe can see', () => {
    for (let k = 0; k < 6; k++) {
      const e = new GameEngine({ seed: `TP${k}`, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
      e.skipStartBoon();
      const h = e.state.hero;
      const foes = e.getFloor().enemies.map((x) => ({ x: x.x, y: x.y }));
      const events: { toX: number; toY: number }[] = [];
      e.events.subscribe((ev) => { if (ev.type === 'actor_moved' && ev.actorId === h.id) events.push(ev); });
      h.inventory.push(createItemFromTemplate('scroll_teleport', 't', { identified: true }));
      e.useItem('t');
      const to = events[0] ?? { toX: h.x, toY: h.y };
      for (const f of foes) expect(Math.max(Math.abs(f.x - to.toX), Math.abs(f.y - to.toY)) > 12 || !hasLineOfSight(e.getFloor(), f.x, f.y, to.toX, to.toY)).toBe(true);
    }
  });
});
