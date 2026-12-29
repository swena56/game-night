import { describe, expect, it } from 'vitest';
import { AFFIX_BY_ID, AFFIX_DEFS, pactOf, THEME_META } from '../src/core/affixData';
import { fireGear, GEAR_ALLOWANCE, hazardDamage, tickGear, TRIGGERS_PER_TURN, type GearCtx } from '../src/core/actions/gear';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { affixState, gearStat, itemThemes, LIMITS, lightAt, wornAffixes } from '../src/core/gearMods';
import { applyRarity, retune, retuneRefusal, RETUNES, rollLoot, sealPact } from '../src/core/itemRarity';
import { TORCH_MAX, torchFuel } from '../src/core/light';
import { SeededRNG } from '../src/core/rng';
import { average, bout, power, SETTINGS } from '../src/sim/buildLab';
import { sanityOf } from '../src/core/sanity';
import type { Enemy, Hero, Item, SimEvent } from '../src/core/types';
import type { GearStat } from '../src/core/affixData';

let n = 0;
const piece = (tpl: string, ...affixes: string[]): Item => Object.assign(createItemFromTemplate(tpl, `g${n++}`, { identified: true }), affixes.length ? { affixes } : {});
function solo(seed = 'GEAR'): GameEngine {
  const eng = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  eng.skipStartBoon();
  eng.debugLoadTestMap(6);
  return eng;
}
function wear(h: Hero, weapon: string[] = [], armor: string[] = [], ring: string[] = []): Hero {
  h.equipment = { weapon: piece('sword', ...weapon), armor: piece('mail_armor', ...armor), ring: piece('ring_accuracy', ...ring) };
  h.gear = undefined;
  return h;
}
const dark = (h: Hero) => { h.torchStance = 'doused'; h.torchFuel = 0; };
const ctxOf = (eng: GameEngine, hurt: [string, number][] = []): GearCtx => ({ floor: eng.getFloor(), rng: new SeededRNG(1), events: eng.events, log: () => {}, hurtFoe: (e, a) => void hurt.push([e.id, a]) });
const foe = (over: Partial<Enemy> = {}): Enemy => Object.assign(createEnemyFromTemplate('gnoll', `f${n++}`, 2, 2, 'normal'), over);

describe('property data', () => {
  it('ids are unique, and every one has a theme, a text and something it does', () => {
    expect(AFFIX_BY_ID.size).toBe(AFFIX_DEFS.length);
    for (const d of AFFIX_DEFS) {
      expect(THEME_META[d.theme], d.id).toBeDefined();
      expect(d.text.length, d.id).toBeGreaterThan(5);
      expect(Boolean(d.apply || d.stats?.length || d.triggers?.length || d.tier === 'mythic'), d.id).toBe(true);
      if (d.tier === 'pact') expect(d.drawback, d.id).toBeTruthy();
    }
  });

  it('what changes an item can be undone exactly', () => {
    for (const d of AFFIX_DEFS.filter((x) => x.apply)) {
      const it = piece(d.slot === 'armor' ? 'mail_armor' : d.slot === 'ring' ? 'ring_accuracy' : 'sword');
      const before = JSON.stringify(it);
      if (d.tier === 'mythic') continue;
      expect(d.undo, d.id).toBeDefined();
      d.apply!(it);
      d.undo!(it);
      expect(JSON.stringify(it), d.id).toBe(before);
    }
  });

  it('every trigger that gives something back has a rest, a cost, a cap or an allowance', () => {
    for (const d of AFFIX_DEFS) {
      for (const t of d.triggers ?? []) {
        for (const e of t.do) {
          if (e.kind === 'heal') expect(Boolean(t.rest || t.perFloor), d.id).toBe(true);
          if (e.kind === 'self_status') expect(t.rest ?? 0, d.id).toBeGreaterThan(e.turns);
          if (e.kind === 'foe_status' && /paralysis|frozen|stun/.test(e.status)) expect(t.rest ?? 0, d.id).toBeGreaterThan(e.turns);
        }
      }
    }
  });
});

describe('stacking and limits', () => {
  it('the same property twice counts once, different ones multiply', () => {
    const h = wear(solo().state.hero, ['reckless', 'reckless']);
    expect(gearStat(h, 'damage', { foe: foe() })).toBeCloseTo(1.25);
    wear(h, ['reckless', 'giantslayer']);
    expect(gearStat(h, 'damage', { foe: foe({ isElite: true }) })).toBeCloseTo(1.25 * 1.25);
  });

  it('wearing everything at once stays inside every limit', () => {
    const eng = solo();
    const ids = (s: string) => AFFIX_DEFS.filter((d) => d.slot === s || d.slot === 'any').map((d) => d.id);
    const h = wear(eng.state.hero, ids('weapon'), ids('armor'), ids('ring'));
    for (const lit of [true, false]) for (const sanity of [100, 40]) {
      h.sanity = sanity;
      if (!lit) dark(h);
      for (const stat of Object.keys(LIMITS) as GearStat[]) {
        const v = gearStat(h, stat, { floor: eng.getFloor(), foe: foe({ isElite: true, hp: 1, dr: 9 }), surprise: true, heavyBlow: true, fromAfar: true });
        expect(v, stat).toBeGreaterThanOrEqual(LIMITS[stat][0]);
        expect(v, stat).toBeLessThanOrEqual(LIMITS[stat][1]);
      }
    }
    expect(LIMITS.crit[1]).toBeLessThan(0.5);
    expect(LIMITS.sanityLoss[0]).toBeGreaterThan(0);
  });

  it('hazards never stop hurting, and foes are not hazards', () => {
    const h = wear(solo().state.hero, [], ['insulated']);
    expect(hazardDamage(h, 10, 'burning', false)).toBeLessThan(10);
    expect(hazardDamage(h, 1, 'burning', false)).toBe(1);
    expect(hazardDamage(h, 10, 'Shaman (lightning)', false)).toBe(10);
    expect(hazardDamage(h, 10, 'fire', true)).toBe(10);
  });
});

describe('light and mind', () => {
  it('follow the rules\' light, not a property of the item', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['emberlit'], ['umbral']);
    const f = eng.getFloor();
    for (const c of f.tiles) c.fire = 0;
    f.torches = [];
    h.torchFuel = TORCH_MAX;
    expect(lightAt(f, h)).toBe('lit');
    expect(gearStat(h, 'damage', { floor: f, foe: foe() })).toBeGreaterThan(1);
    expect(affixState(AFFIX_BY_ID.get('emberlit')!, h, f)).toBe('on');
    expect(affixState(AFFIX_BY_ID.get('umbral')!, h, f)).toBe('off');
    dark(h);
    expect(lightAt(f, h)).toBe('dark');
    expect(gearStat(h, 'damage', { floor: f, foe: foe() })).toBeCloseTo(0.9); // its price
    expect(affixState(AFFIX_BY_ID.get('umbral')!, h, f)).toBe('on');
  });

  it('a clear head and a frayed one each have a use', () => {
    const h = wear(solo().state.hero, ['fraying'], [], ['charm_lucid']);
    h.sanity = 100;
    expect([gearStat(h, 'damage', { foe: foe() }), gearStat(h, 'crit')]).toEqual([1, 0.08]);
    h.sanity = 40;
    expect(gearStat(h, 'damage', { foe: foe() })).toBeGreaterThan(1);
    expect(gearStat(h, 'crit')).toBe(0);
  });
});

describe('triggers', () => {
  it('one never sets off another, and a turn holds only so many', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['dawnbrand', 'stormcaller', 'stormtouched'], ['answering']);
    const at = foe({ x: h.x, y: h.y - 1 });
    const near = foe({ x: h.x + 1, y: h.y - 1 });
    eng.getFloor().enemies = [at, near];
    const seen: string[][] = [];
    const ctx: GearCtx = { ...ctxOf(eng), hurtFoe: (e) => void seen.push(fireGear(ctx, h, 'hit', { foe: e, damage: 10 })) };
    let fired = 0;
    const off = eng.events.subscribe((ev) => { if (ev.type === 'gear_trigger') fired++; });
    for (let i = 0; i < 40; i++) fireGear(ctx, h, 'hit', { foe: at, damage: 10 });
    off();
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.flat()).toEqual([]);
    expect(fired).toBeLessThanOrEqual(TRIGGERS_PER_TURN);
  });

  it('no gear feeds itself: a hundred turns of everything stays inside the floor allowance', () => {
    const eng = solo();
    const ids = (s: string) => AFFIX_DEFS.filter((d) => d.slot === s || d.slot === 'any').map((d) => d.id);
    const h = wear(eng.state.hero, ids('weapon'), ids('armor'), ids('ring'));
    const ctx = ctxOf(eng);
    let oil = 0;
    let mind = 0;
    let healed = 0;
    const events = ['kill', 'cast', 'consume', 'discover', 'kindle', 'dodge', 'hurt', 'soaked', 'crit', 'afflict', 'torch_out', 'enter_dark', 'mind_worse', 'mind_better'] as const;
    for (let t = 0; t < 100; t++) {
      for (const on of events) {
        h.torchFuel = 100;
        h.sanity = 40;
        h.hp = 5;
        h.shield = 0;
        fireGear(ctx, h, on, { foe: foe({ x: h.x, y: h.y - 1 }), damage: 8, soaked: 8 });
        oil += Math.max(0, torchFuel(h) - 100);
        mind += Math.max(0, sanityOf(h) - 40);
        healed += h.hp - 5;
      }
      tickGear(ctx, h);
    }
    expect(oil).toBeLessThanOrEqual(GEAR_ALLOWANCE.oil);
    expect(mind).toBeLessThanOrEqual(GEAR_ALLOWANCE.sanity);
    expect(healed / 100).toBeLessThan(2);
  });

  it('taking a piece off and on again does not rest it any faster', () => {
    const eng = solo();
    const h = wear(eng.state.hero, [], ['nightmantle']);
    const ctx = ctxOf(eng);
    expect(fireGear(ctx, h, 'enter_dark')).toEqual(['nightmantle']);
    const mantle = h.equipment.armor;
    h.equipment.armor = null;
    tickGear(ctx, h);
    h.equipment.armor = mantle;
    expect(fireGear(ctx, h, 'enter_dark')).toEqual([]);
    for (let i = 0; i < 15; i++) tickGear(ctx, h);
    expect(fireGear(ctx, h, 'enter_dark')).toEqual(['nightmantle']);
  });

  it('dousing the torch in a real turn sets off Nightmantle', () => {
    const eng = solo();
    const f = eng.getFloor();
    for (const c of f.tiles) c.fire = 0;
    f.torches = [];
    const h = wear(eng.state.hero, [], ['nightmantle']);
    h.torchFuel = TORCH_MAX;
    eng.waitTurn();
    h.torchStance = 'doused';
    eng.waitTurn();
    expect(h.statuses.some((s) => s.kind === 'invisibility')).toBe(true);
  });

  it('works for a co-op hero', () => {
    const room = (over: object = {}) => new CoopEngine('GEAR', { seed: 'GEARC', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Gear', ...over }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const eng = room();
    const h = eng.state.heroes.p1;
    wear(h, ['stormcaller']);
    const seen: SimEvent[] = [];
    eng.events.subscribe((e) => seen.push(e));
    const f = eng.getFloor();
    const at = foe({ x: h.x + 1, y: h.y, hp: 200, maxHp: 200 });
    const near = foe({ x: h.x + 2, y: h.y, hp: 200, maxHp: 200 });
    Object.assign(f.tiles[h.y * f.width + h.x + 1], { type: f.tiles[h.y * f.width + h.x].type });
    f.enemies = [at, near];
    for (let i = 0; i < 12 && !seen.some((e) => e.type === 'gear_trigger'); i++) {
      h.gear = { depth: f.depth, rest: {}, used: {}, count: {}, fired: 0, oil: 0, sanity: 0, charged: 5 };
      h.hp = h.maxHp;
      eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true });
    }
    expect(seen.some((e) => e.type === 'gear_trigger' && e.heroId === h.id)).toBe(true);
  });

  it('classic rules only know the old properties at their old numbers', () => {
    const h = wear(solo().state.hero, ['stormcaller', 'emberlit'], ['deflecting', 'umbral']);
    expect(wornAffixes(h, true).map((d) => d.id)).toEqual(['deflecting']);
    expect(gearStat(h, 'dodge', { classic: true })).toBeCloseTo(1.1);
  });

  it('survives a save, and a save from before has nothing to read', () => {
    const eng = solo();
    const h = wear(eng.state.hero, [], ['nightmantle']);
    fireGear(ctxOf(eng), h, 'enter_dark');
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(eng.exportState())));
    expect(back.state.hero.gear).toEqual(h.gear);
    const old = JSON.parse(JSON.stringify(eng.exportState()));
    delete old.hero.gear;
    expect(() => GameEngine.fromState(old).waitTurn()).not.toThrow();
  });
});

describe('finding and changing properties', () => {
  it('reworking changes one property for another of its kind, twice at most, the same way every time', () => {
    const make = () => { const it = createItemFromTemplate('sword', 'fixed', { identified: true }); applyRarity(it, 'rare', new SeededRNG(9)); return it; };
    const a = make();
    const b = make();
    const was = [...a.affixes!];
    for (let i = 0; i < RETUNES; i++) {
      const r = retune(a)!;
      expect(r.from.tier).toBe(r.to.tier);
      expect(r.to.id).not.toBe(r.from.id);
      retune(b);
    }
    expect(a).toEqual(b);
    expect(a.affixes).toHaveLength(was.length);
    expect(retuneRefusal(a)).toBeTruthy();
    expect(retune(a)).toBeNull();
  });

  it('cursed gear carries a pact, which lifting the curse leaves in place', () => {
    const it = createItemFromTemplate('sword', 'pact', { identified: true });
    it.cursed = true;
    sealPact(it, 'S');
    const p = pactOf(it);
    expect(p?.drawback).toBeTruthy();
    it.cursed = false;
    expect(pactOf(it)).toBe(p);
    sealPact(it, 'S2');
    expect(it.affixes!.filter((x) => AFFIX_BY_ID.get(x)!.tier === 'pact')).toHaveLength(1);
  });

  it('a hero with a lean sees a little more of it, and far from only it', () => {
    const count = (lean?: Pick<Hero, 'equipment'>) => {
      let light = 0;
      let all = 0;
      for (let i = 0; i < 1500; i++) {
        const it = createItemFromTemplate('sword', `l${i}`, { identified: true });
        applyRarity(it, 'rare', new SeededRNG(i), lean ? { lean } : {});
        all++;
        if (itemThemes(it).includes('light')) light++;
      }
      return light / all;
    };
    const plain = count();
    const leaning = count({ equipment: { weapon: null, armor: piece('mail_armor', 'lanternbearer'), ring: null } });
    expect(leaning).toBeGreaterThan(plain);
    expect(leaning).toBeLessThan(plain * 2.2);
    expect(leaning).toBeLessThan(0.5);
  });

  it('the same find rolls the same for everyone', () => {
    const roll = () => rollLoot(createItemFromTemplate('sword', 'same', { identified: true }), 12, 'chest' as never, 'SEED');
    expect(roll()).toEqual(roll());
  });
});

describe('build lab', () => {
  it('gives the same bout for the same seed, and the strongest known pair stays under the ceiling', () => {
    const lit = SETTINGS[0];
    const runs = (ids: string[]) => average(['0', '1', '2', '3'].map((k) => bout(ids, lit, k)));
    const plain = runs([]);
    expect(runs([])).toEqual(plain);
    // healing and flat protection together were 4.9 before both were limited
    expect(power(runs(['bloodsong', 'bulwark']), plain)).toBeLessThan(3);
  }, 30000);
});
