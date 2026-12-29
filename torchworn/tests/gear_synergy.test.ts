import { describe, expect, it } from 'vitest';
import { AFFIX_BY_ID, AFFIX_DEFS, pactOf, THEME_META, type GearTheme } from '../src/core/affixData';
import { fireGear, gearOnBlow, gearOnStruck, tickGear, TRIGGERS_PER_TURN, type GearCtx } from '../src/core/actions/gear';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { askingPrice, ECONOMY, imbuePrice, salePrice } from '../src/core/economy';
import { GameEngine } from '../src/core/engine';
import { evaluateItem } from '../src/core/itemEval';
import { gearLinks, limitsOf, playChange, readProperty, worksWithWorn } from '../src/core/gearLinks';
import { affixState, cursesWorn, gearStat, heldByCurse, itemThemes, lightAt } from '../src/core/gearMods';
import { applyRarity, imbue, imbueRefusal, imbueResult, itemRarity, rarityName, retuneTarget, rollLoot, sealPact } from '../src/core/itemRarity';
import { swapLoadout } from '../src/core/loadouts';
import { imbueThemes, performService, serviceTargets } from '../src/core/merchantServices';
import { SeededRNG } from '../src/core/rng';
import { darknessMult } from '../src/core/sanity';
import { BUILDS } from '../src/sim/buildLab';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from '../src/core/types';

let n = 0;
const piece = (tpl: string, ...affixes: string[]): Item => Object.assign(createItemFromTemplate(tpl, `s${n++}`, { identified: true }), affixes.length ? { affixes } : {});
function solo(seed = 'SYN'): GameEngine {
  const eng = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  eng.skipStartBoon();
  eng.debugLoadTestMap(6);
  eng.getFloor().enemies = [];
  return eng;
}
function wear(h: Hero, weapon: string[] = [], armor: string[] = [], ring: string[] = []): Hero {
  h.equipment = { weapon: piece('sword', ...weapon), armor: piece('mail_armor', ...armor), ring: piece('ring_accuracy', ...ring) };
  h.gear = undefined;
  h.shield = 0;
  return h;
}
const foe = (over: Partial<Enemy> = {}): Enemy => Object.assign(createEnemyFromTemplate('gnoll', `y${n++}`, 2, 2, 'normal'), { hp: 100, maxHp: 100 }, over);
const beside = (h: Hero, dx: number, dy = 0, over: Partial<Enemy> = {}) => foe({ x: h.x + dx, y: h.y + dy, ...over });
const st = (kind: Enemy['statuses'][number]['kind'], power = 2, duration = 5) => ({ kind, power, duration });
function ctxOf(eng: GameEngine, hurt: [string, number][] = []): GearCtx {
  return { floor: eng.getFloor(), rng: new SeededRNG(1), events: eng.events, log: () => {}, hurtFoe: (e, a) => { hurt.push([e.id, a]); e.hp -= a; } };
}
const blow = (over = {}) => ({ hit: true, surprise: false, crit: false, damage: 10, blockedByShield: 0, ...over });
const flood = (f: DungeonFloor) => { for (const c of f.tiles) if (c.type === TileType.Floor) c.type = TileType.Water; };
const quench = (f: DungeonFloor) => { for (const c of f.tiles) { c.fire = 0; if (c.type === TileType.Lava || c.type === TileType.Brazier) c.type = TileType.Floor; } f.torches = []; f.campfires = []; f.sconces = []; f.flares = []; f.stations = []; };

describe('property data, second round', () => {
  it('every number a text promises is in the data, and every rest and limit is in the text', () => {
    for (const d of AFFIX_DEFS) {
      const text = `${d.text} ${d.drawback ?? ''}`;
      for (const s of d.stats ?? []) {
        if (['crit', 'phase', 'life', 'critBonus', 'thorns', 'flatTaken', 'noise', 'notice', 'deathward', 'unbound'].includes(s.stat)) continue;
        if (s.when?.cursesWorn && s.when.cursesWorn > 1) continue;
        const pct = Math.abs(Math.round((s.n - 1) * 100));
        const said = text.includes(`${pct}%`) || (pct === 50 && /half/.test(text)) || (pct === 100 && /twice/.test(text));
        // two stats on one property can multiply up to the number that is told (Kingsbane, Famished Pact)
        const product = Math.abs(Math.round(((d.stats ?? []).filter((x) => x.stat === s.stat).reduce((m, x) => m * x.n, 1) - 1) * 100));
        expect(said || text.includes(`${product}%`), `${d.id} ${s.stat} ${pct}%`).toBe(true);
      }
      for (const t of d.triggers ?? []) {
        if (t.rest) expect(text, d.id).toContain(`every ${t.rest} turns`);
        if (t.perFloor) expect(text, d.id).toContain(`${t.perFloor} times a floor`);
        for (const e of t.do) if (e.kind === 'arc' || (e.kind === 'burst' && e.share)) expect(/half/.test(text) || text.includes(`${Math.round(e.share * 100)}%`), `${d.id} share`).toBe(true);
      }
    }
  });

  it('each of the ten ways of playing has weapon and armor properties, and one a smith can work in', () => {
    const lines: GearTheme[] = ['fire', 'frost', 'storm', 'venom', 'dark', 'light', 'curse', 'defence', 'consumable', 'precision'];
    for (const t of lines) {
      const of = AFFIX_DEFS.filter((d) => d.theme === t && d.tier !== 'minor');
      expect(of.length, t).toBeGreaterThanOrEqual(4);
      expect(of.some((d) => d.slot === 'weapon') && of.some((d) => d.slot === 'armor'), t).toBe(true);
    }
    for (const b of BUILDS) for (const id of [...b.early, ...b.late]) expect(AFFIX_BY_ID.has(id), id).toBe(true);
    for (const d of AFFIX_DEFS) expect(THEME_META[d.theme], d.id).toBeDefined();
  });

  it('a property that arrives with a price says so', () => {
    for (const d of AFFIX_DEFS.filter((x) => x.tier === 'pact')) expect(d.drawback, d.id).toBeTruthy();
  });
});

describe('fire', () => {
  it('a foe that dies burning passes the fire on, and one death does it once', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['pyrebound']);
    const near = beside(h, 2);
    const far = beside(h, 5);
    eng.getFloor().enemies = [near, far];
    const dead = beside(h, 1, 0, { hp: 0, statuses: [st('burning')] });
    expect(fireGear(ctxOf(eng), h, 'kill', { foe: dead })).toEqual(['pyrebound']);
    expect(near.statuses.map((s) => s.kind)).toEqual(['burning']);
    expect(far.statuses).toEqual([]);
    expect(near.hp).toBe(100); // only the fire, no free blow
    expect(fireGear(ctxOf(eng), h, 'kill', { foe: dead })).toEqual([]);
  });

  it('Candlewake leaves real light: gear, sanity and sight all see it', () => {
    const eng = solo();
    const f = eng.getFloor();
    quench(f);
    const h = wear(eng.state.hero, ['candlewake', 'emberlit']);
    h.torchStance = 'doused';
    h.torchFuel = 0;
    expect(lightAt(f, h)).toBe('dark');
    fireGear(ctxOf(eng), h, 'kill', { foe: beside(h, 1, 0, { hp: 0, statuses: [st('burning')] }) });
    expect(lightAt(f, h)).toBe('lit');
    expect(affixState(AFFIX_BY_ID.get('emberlit')!, h, f)).toBe('on');
  });

  it('Hearthbound holds the dark off only by a flame', () => {
    const eng = solo();
    const f = eng.getFloor();
    quench(f);
    const h = wear(eng.state.hero, [], ['hearthbound']);
    const cold = darknessMult(h, f);
    f.tiles[h.y * f.width + h.x + 2].fire = 3;
    expect(darknessMult(h, f)).toBeCloseTo(cold / 2);
    expect(gearStat(h, 'taken', { floor: f, foe: foe() })).toBeCloseTo(0.88);
    f.tiles[h.y * f.width + h.x + 2].fire = 0;
    f.enemies = [beside(h, 2, 0, { statuses: [st('burning')] })];
    expect(darknessMult(h, f)).toBeCloseTo(cold / 2);
  });
});

describe('frost, storm and venom', () => {
  it('Rimebound chills every third hit and holds a foe standing in water', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['rimebound']);
    flood(eng.getFloor());
    const at = beside(h, 1);
    eng.getFloor().enemies = [at];
    const ctx = ctxOf(eng);
    gearOnBlow(ctx, h, at, blow());
    gearOnBlow(ctx, h, at, blow());
    expect(at.statuses).toEqual([]);
    gearOnBlow(ctx, h, at, blow());
    expect(at.statuses.map((s) => s.kind).sort()).toEqual(['rooted', 'slow']);
    // the chill is frost by name, so fire on it still cracks
    expect(at.statuses.find((s) => s.kind === 'slow')!.source).toBe('frost');
  });

  it('Winterbite pins on a critical, but never a guardian, and its chill does not spend that rest', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['winterbite']);
    const ctx = ctxOf(eng);
    const crit = (e: Enemy) => { eng.getFloor().enemies = [e]; gearOnBlow(ctx, h, e, blow({ crit: true })); return e.statuses.some((s) => s.kind === 'rooted'); };
    expect(crit(beside(h, 1, 0, { isBoss: true, statuses: [st('slow')] }))).toBe(false);
    h.gear = undefined;
    expect(crit(beside(h, 1, 0, { statuses: [st('slow')] }))).toBe(true);
    expect(crit(beside(h, 1, 0, { statuses: [st('slow')] }))).toBe(false);
  });

  it('lightning reaches twice as far through a flooded room, and no further on dry ground', () => {
    for (const wet of [false, true]) {
      const eng = solo();
      const h = wear(eng.state.hero, ['stormtouched']);
      if (wet) flood(eng.getFloor());
      const at = beside(h, 1, 0, { statuses: [st('slow')] });
      const near = beside(h, 3);
      const far = beside(h, 5);
      eng.getFloor().enemies = [at, near, far];
      for (const e of [at, near, far]) if (wet) eng.getFloor().tiles[e.y * eng.getFloor().width + e.x].type = TileType.Water;
      const hurt: [string, number][] = [];
      gearOnBlow(ctxOf(eng, hurt), h, at, blow());
      expect(hurt.map(([id]) => id)).toEqual(wet ? [near.id, far.id] : [near.id]);
    }
  });

  it('Plaguewright deepens poison to its cap and no further', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['plaguewright']);
    const at = beside(h, 1);
    eng.getFloor().enemies = [at];
    const ctx = ctxOf(eng);
    for (let i = 0; i < 30; i++) { gearOnBlow(ctx, h, at, blow()); tickGear(ctx, h); }
    expect(at.statuses.find((s) => s.kind === 'poison')!.power).toBe(5);
  });

  it('Toadskin answers a blow from beside you, not an arrow', () => {
    const eng = solo();
    const h = wear(eng.state.hero, [], ['toadskin']);
    const archer = beside(h, 4);
    const brute = beside(h, 1);
    gearOnStruck(ctxOf(eng), h, archer, blow());
    expect(archer.statuses).toEqual([]);
    gearOnStruck(ctxOf(eng), h, brute, blow());
    expect(brute.statuses.map((s) => s.kind)).toEqual(['poison']);
  });
});

describe('one charge, many sources', () => {
  it('blocking with Retort charges the blow Stormcaller spends', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['stormcaller'], ['retort']);
    const at = beside(h, 1);
    const near = beside(h, 2);
    eng.getFloor().enemies = [at, near];
    const hurt: [string, number][] = [];
    const ctx = ctxOf(eng, hurt);
    expect(gearStat(h, 'damage', { foe: at })).toBe(1);
    gearOnStruck(ctx, h, at, blow({ blockedByShield: 5, damage: 0 }));
    expect(gearStat(h, 'damage', { foe: at })).toBeCloseTo(1.3 * 1.25);
    tickGear(ctx, h);
    gearOnBlow(ctx, h, at, blow());
    // spent once: Stormcaller's arc, and not Retort's burst on top
    expect(hurt).toHaveLength(1);
    expect(h.gear!.charged).toBeUndefined();
  });

  it('a charge fades by itself, and evading, seeds and potions each make one', () => {
    for (const [armor, weapon, on] of [['sidestep', '', 'dodge'], ['', 'distilled', 'sow'], ['', 'distilled', 'consume']] as const) {
      const eng = solo();
      const h = wear(eng.state.hero, weapon ? [weapon] : [], armor ? [armor] : []);
      const ctx = ctxOf(eng);
      fireGear(ctx, h, on, { foe: beside(h, 1) });
      expect(h.gear!.charged, on).toBeGreaterThan(0);
      for (let i = 0; i < 6; i++) tickGear(ctx, h);
      expect(h.gear!.charged, on).toBeUndefined();
    }
  });

  it('eating and throwing a seed reach gear in the real game, solo and co-op', () => {
    const eng = solo();
    const h = wear(eng.state.hero, [], [], ['charm_gardener']);
    const seed = () => { const s = piece('seed_earthroot'); return s; };
    const a = seed();
    h.inventory.push(a);
    eng.useItem(a.id);
    expect(h.shield).toBeGreaterThan(0);
    h.shield = 0;
    h.gear = undefined;
    const b = seed();
    h.inventory.push(b);
    eng.throwItem(b.id, h.x + 2, h.y);
    expect(h.shield).toBeGreaterThan(0);

    const co = new CoopEngine('SYN', { seed: 'SYNC', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'S' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const p = co.state.heroes.p1;
    wear(p, [], [], ['charm_gardener']);
    const c = seed();
    p.inventory.push(c);
    co.handlePlayerCommand('p1', { type: 'use_item', itemId: c.id }, { confirm: true });
    expect(p.shield).toBeGreaterThan(0);
  });

  it('nothing chains without end: a crowd on fire and poison burns down in bounded steps', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['pyrebound', 'festering', 'candlewake', 'plaguewright', 'dawnbrand', 'stormcaller'], ['retort', 'wyrmheart', 'toadskin'], ['charm_coil', 'pact_thirst']);
    const crowd = Array.from({ length: 12 }, (_, i) => beside(h, (i % 4) + 1, Math.floor(i / 4), { hp: 1, statuses: [st('burning'), st('poison')] }));
    eng.getFloor().enemies = crowd;
    let fired = 0;
    const off = eng.events.subscribe((e) => { if (e.type === 'gear_trigger') fired++; });
    const ctx: GearCtx = { ...ctxOf(eng), hurtFoe: (e, a) => { e.hp -= a; if (e.hp <= 0) fireGear(ctx, h, 'kill', { foe: e }); } };
    for (const e of crowd) { e.hp = 0; fireGear(ctx, h, 'kill', { foe: e }); }
    off();
    expect(fired).toBeLessThanOrEqual(TRIGGERS_PER_TURN);
  });
});

describe('fire and alchemy stand on their own', () => {
  it('Pyrebound lights its own foes, without a fire enchantment', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['pyrebound']);
    const at = beside(h, 1);
    eng.getFloor().enemies = [at];
    const ctx = ctxOf(eng);
    for (let i = 0; i < 3; i++) { expect(at.statuses).toEqual([]); gearOnBlow(ctx, h, at, blow()); }
    expect(at.statuses.map((s) => s.kind)).toEqual(['burning']);
    expect(gearStat(h, 'damage', { foe: at })).toBeCloseTo(1.2);
  });

  it('Distilled holds for eight turns after a draught, and splashes once', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['distilled']);
    const [at, near] = [beside(h, 1), beside(h, 2)];
    eng.getFloor().enemies = [at, near];
    const hurt: [string, number][] = [];
    const ctx = ctxOf(eng, hurt);
    fireGear(ctx, h, 'consume');
    tickGear(ctx, h); // the turn the draught itself took
    let turns = 0;
    while (gearStat(h, 'damage', { foe: at }) > 1) { turns++; gearOnBlow(ctx, h, at, blow()); tickGear(ctx, h); }
    expect(turns).toBe(8);
    expect(hurt).toEqual([[near.id, 4]]);
  });

  it('what rouses you is linked to what waits for it', () => {
    const h = wear(solo().state.hero, ['distilled']);
    h.inventory = [];
    expect(gearLinks(h, piece('ring_might', 'charm_reliquary')).links.some((l) => l.token === 'roused')).toBe(true);
  });
});

describe('darkness and the mind', () => {
  it('a critical on a foe caught unaware steadies you, five times a floor and no more', () => {
    const eng = solo();
    const h = wear(eng.state.hero, [], [], ['charm_quiet']);
    h.sanity = 20;
    const ctx = ctxOf(eng);
    gearOnBlow(ctx, h, beside(h, 1), blow({ crit: true }));
    expect(h.sanity).toBe(20);
    for (let i = 0; i < 12; i++) { gearOnBlow(ctx, h, beside(h, 1), blow({ crit: true, surprise: true })); tickGear(ctx, h); }
    expect(h.sanity).toBe(40);
    expect(limitsOf(AFFIX_BY_ID.get('charm_quiet')!, h)).toContain('0 of 5 left');
  });
});

describe('curses', () => {
  it('a curse is not a tier: finer gear keeps its curse openly, with a pact and a level for it', () => {
    const roll = (cursed: boolean, rarity: 'rare' | 'legendary') => { const it = createItemFromTemplate('sword', 'cur', { cursed }); applyRarity(it, rarity, new SeededRNG(5)); return it; };
    for (const r of ['rare', 'legendary'] as const) {
      const [plain, cursed] = [roll(false, r), roll(true, r)];
      expect(pactOf(plain)).toBeUndefined();
      expect(pactOf(cursed)).toBeDefined();
      expect(cursed).toMatchObject({ cursed: true, cursedKnown: true, identified: true, rarity: r });
      expect(cursed.level).toBe(plain.level + 1);
      expect(cursed.affixes!.slice(0, plain.affixes!.length)).toEqual(plain.affixes);
    }
    // matches keep the old rule
    const old = createItemFromTemplate('sword', 'cur', { cursed: true });
    applyRarity(old, 'rare', new SeededRNG(5), { classic: true });
    expect(old.cursed).toBe(false);
  });

  it('a cursed ring carries a pact too, and says so', () => {
    const it = createItemFromTemplate('ring_might', 'cr', { cursed: true });
    applyRarity(it, 'common', new SeededRNG(3));
    expect(pactOf(it)?.slot).toBe('ring');
    expect(it.cursedKnown && it.identified).toBe(true);
    const ware = createItemFromTemplate('ring_might', 'cw', { cursed: true, identified: true });
    sealPact(ware, 'S');
    expect(pactOf(ware)).toBeDefined();
    const h = wear(solo().state.hero);
    const ev = evaluateItem(h, it, { known: () => true });
    expect(ev.verdict).toBe('sidegrade'); // it was "junk" before it had anything to offer
    expect(ev.reasons.join(' ')).toContain(pactOf(it)!.drawback!);
  });

  it('Malison and Penitent count every bound piece, and lifting a curse does not undo a pact', () => {
    const h = wear(solo().state.hero, ['malison', 'pact_leech'], ['penitent'], ['pact_lure']);
    expect(cursesWorn(h)).toBe(2);
    expect(gearStat(h, 'damage', { foe: foe() })).toBeCloseTo(1.12 ** 2);
    expect(gearStat(h, 'taken', { foe: foe() })).toBeCloseTo(0.9 ** 2);
    h.equipment.armor!.cursed = true;
    expect(cursesWorn(h)).toBe(3);
  });

  it('Penitent lets cursed gear come off, by hand and by set; nothing else does', () => {
    for (const free of [false, true]) {
      const eng = solo();
      const h = wear(eng.state.hero, ['pact_hunger'], free ? ['penitent'] : []);
      h.equipment.weapon!.cursed = true;
      expect(heldByCurse(h, h.equipment.weapon)).toBe(!free);
      const spare = piece('dagger');
      h.inventory.push(spare);
      h.loadouts = [{ name: 'a', weaponId: spare.id, offhandId: h.equipment.ring!.id }];
      expect(swapLoadout(structuredClone(h), 0).ok).toBe(free);
      expect(eng.unequipSlot('weapon')).toBe(free);
    }
  });

  it('Reliquary rouses cursed gear on a creature that shuns light, and does nothing for clean gear', () => {
    const eng = solo();
    const h = wear(eng.state.hero, [], [], ['charm_reliquary']);
    const ctx = ctxOf(eng);
    fireGear(ctx, h, 'kill', { foe: foe({ hp: 0 }) });
    expect(h.gear?.fervor).toBeUndefined();
    fireGear(ctx, h, 'kill', { foe: Object.assign(createEnemyFromTemplate('bat', 'b1', 1, 1, 'normal'), { hp: 0 }) });
    expect(h.gear!.fervor).toBeGreaterThan(0);
    expect(gearStat(h, 'damage', { foe: foe() })).toBe(1);
    h.equipment.armor!.cursed = true;
    expect(gearStat(h, 'damage', { foe: foe() })).toBeCloseTo(1.25);
  });

  it('Sanguine cuts healing but never to nothing', () => {
    const eng = solo();
    const heal = (armor: string[]) => {
      const h = wear(eng.state.hero, [], armor);
      h.maxHp = 100;
      h.hp = 10;
      const p = piece('potion_healing');
      h.inventory.push(p);
      eng.useItem(p.id);
      return h.hp - 10;
    };
    const plain = heal([]);
    eng.state.turn += 500;
    expect(plain).toBeGreaterThan(0);
    expect(gearStat(wear(eng.state.hero, [], ['pact_sanguine']), 'mend')).toBeCloseTo(0.6);
  });
});

describe('working a property into plain gear', () => {
  const shop = () => {
    const eng = solo();
    const f = eng.getFloor();
    f.merchant = { kind: 'armorer', slots: [], tempers: 0, restocks: 0, enchants: [] } as unknown as DungeonFloor['merchant'];
    const h = wear(eng.state.hero);
    h.equipment.weapon!.rarity = 'common';
    h.equipment.armor!.rarity = 'rare';
    const ctx = { hero: h, events: eng.events, log: () => {}, identifyTemplate: () => {}, isIdentified: () => true, displayName: (i: Item) => i.name, recalc: () => {} };
    return { eng, f, h, ctx };
  };

  it('is for Common and Uncommon, once, and gives exactly what was quoted', () => {
    const { f, h, ctx } = shop();
    const t = serviceTargets('imbue', h, f, () => true);
    expect(t.map((x) => x.item)).not.toContain(h.equipment.armor);
    const mine = t.find((x) => x.item === h.equipment.weapon)!;
    // unread, the Rare armor is listed like any other: its absence would give it away
    expect(serviceTargets('imbue', h, f, () => false).find((x) => x.item === h.equipment.armor)?.refusal).toBe('Identify it first.');
    const theme = imbueThemes(f).find((x) => imbueResult(mine.item, x))!;
    const quoted = imbueResult(mine.item, theme)!;
    const req = { service: 'imbue' as const, itemId: mine.item.id, enchant: theme, price: mine.price };
    expect(performService(ctx, f, mine.price - 1, req).ok).toBe(false);
    expect(performService(ctx, f, 999, { ...req, enchant: 'nonsense' }).ok).toBe(false);
    expect(performService(ctx, f, 999, req)).toMatchObject({ ok: true, value: { paid: mine.price } });
    expect(mine.item.affixes).toEqual([quoted.id]);
    expect(itemRarity(mine.item)).toBe('common');
    expect(rarityName(mine.item, 'Sword', true)).toContain(quoted.prefix!);
    expect(performService(ctx, f, 999, req).ok).toBe(false);
    expect(imbueRefusal(mine.item)).toBeTruthy();
    expect(retuneTarget(mine.item)).toBe(quoted);
  });

  it('offers the same few kinds however often it is asked, and never pays for itself', () => {
    const { f } = shop();
    expect(imbueThemes(f)).toEqual(imbueThemes(f));
    expect(imbueThemes(f)).toHaveLength(ECONOMY.services.imbue.themes);
    for (const tpl of ['sword', 'mail_armor', 'plate_armor', 'ring_might']) {
      const it = piece(tpl);
      it.rarity = 'common';
      const before = salePrice(it);
      for (const th of Object.keys(THEME_META) as GearTheme[]) if (imbue(it, th)) break;
      expect(it.imbued, tpl).toBe(true);
      expect(salePrice(it) - before).toBeLessThan(imbuePrice(it.tier, 0));
      expect(salePrice(it)).toBeLessThan(askingPrice(it));
    }
  });
});

describe('telling the player', () => {
  it('links come from the data: what makes and what needs', () => {
    const h = wear(solo().state.hero);
    h.inventory = [];
    h.equipment.weapon!.enchant = 'blazing';
    const armor = piece('mail_armor', 'hearthbound');
    const r = gearLinks(h, armor);
    expect(r.links.map((l) => [l.kind, l.token])).toEqual([['works', 'burning']]);
    expect(r.links[0].text).toContain('Blazing on your weapon sets foes alight');
    expect(worksWithWorn(h, armor)).toEqual([h.equipment.weapon]);
    h.equipment.weapon!.enchant = null as never;
    expect(gearLinks(h, armor).lacks[0]).toContain('sets foes alight');
    expect(worksWithWorn(h, armor)).toEqual([]);
  });

  it('a wand in the pack counts, and an unread piece gives nothing away', () => {
    const h = wear(solo().state.hero);
    const sword = piece('sword', 'pyrebound');
    h.inventory = [piece('wand_fireblast')];
    expect(gearLinks(h, sword).links[0].with.templateId).toBe('wand_fireblast');
    expect(gearLinks(h, sword, (i) => i !== sword)).toEqual({ links: [], lacks: [] });
    expect(gearLinks(h, sword, (i) => i === sword).links).toEqual([]);
  });

  it('warns where two pieces pull against each other', () => {
    const clash = (weapon: string[], armor: string[], ring: string[] = []) => { const h = wear(solo().state.hero, weapon, [], ring); h.inventory = []; return gearLinks(h, piece('mail_armor', ...armor)).links.filter((l) => l.kind === 'clash').map((l) => l.text).join(' '); };
    expect(clash(['emberlit'], ['umbral'])).toContain('Only one works at a time');
    expect(clash(['bloodsong'], ['pact_sanguine'])).toContain('cuts what Bloodsong heals');
    expect(clash(['stormcaller'], ['retort'])).toContain('share one charge');
    expect(clash(['duskfang'], ['pact_veil'])).toContain('gives you away');
    expect(clash(['fraying'], ['steeled'], ['charm_lucid'])).toContain('frayed mind');
    expect(clash(['honed'], ['padded'])).toBe('');
  });

  it('no piece is said to work with, or clash with, the piece it replaces', () => {
    const h = wear(solo().state.hero, ['emberlit'], [], []);
    h.inventory = [];
    expect(gearLinks(h, piece('sword', 'gloamforged')).links).toEqual([]);
  });

  it('what a swap gives and takes is told in properties', () => {
    const c = playChange(piece('sword', 'pyrebound', 'honed'), piece('sword', 'keen_eyed'), () => '');
    expect(c.gains.map((g) => g.name)).toEqual(['Pyrebound']);
    expect(c.loses.map((g) => g.name)).toEqual(['Keen-Eyed']);
  });

  it('every property can be read, and none needs something nothing can give', () => {
    const made = new Set(AFFIX_DEFS.flatMap((d) => [...readProperty(d).makes]));
    for (const d of AFFIX_DEFS) for (const t of readProperty(d).needs) expect(made.has(t) || ['cast', 'draught', 'dark', 'light', 'wound', 'burning', 'chill', 'poison'].includes(t), `${d.id}: ${t}`).toBe(true);
  });
});

describe('saves and seeds', () => {
  it('a run in full swing survives a save, and older items load as they were', () => {
    const eng = solo();
    const h = wear(eng.state.hero, ['pact_hunger'], ['retort']);
    fireGear(ctxOf(eng), h, 'kill', { foe: foe({ hp: 0 }) });
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(eng.exportState())));
    expect(back.state.hero.gear).toEqual(h.gear);
    const old = createItemFromTemplate('sword', 'old', { identified: true, cursed: true });
    old.rarity = 'rare';
    expect(rollLoot(structuredClone(old), 9, 'floor', 'S')).toEqual(old);
  });

  it('enchantments pull loot too, so a build can start from any find', () => {
    const w = piece('sword');
    w.enchant = 'chilling';
    expect(itemThemes(w)).toEqual(['frost']);
  });
});
