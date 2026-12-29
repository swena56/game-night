import { describe, expect, it } from 'vitest';
import { fireGear, tickGear, TRIGGERS_PER_TURN, type GearCtx } from '../src/core/actions/gear';
import { AFFIX_BY_ID, type GearCond, type GearStat } from '../src/core/affixData';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { slotsFor } from '../src/core/equipment';
import { EXPANSION_ITEMS, INNATES } from '../src/core/expansionItems';
import { affixState, gearStat, itemThemes, LIMITS, wornAffixes, type GearMoment } from '../src/core/gearMods';
import { hasProperties } from '../src/core/itemEval';
import { TORCH_MAX, torchFuel } from '../src/core/light';
import { SeededRNG } from '../src/core/rng';
import { sanityOf } from '../src/core/sanity';
import { swapDeltas } from '../src/core/swapCompare';
import { WORN_ITEMS } from '../src/core/wornItems';
import { TileType, type Enemy, type Hero, type Item } from '../src/core/types';

/** A big empty hall, dark or lit, with the hero in the middle. */
function hall(light: 'lit' | 'dark' = 'lit') {
  const e = new GameEngine({ seed: 'ECHO', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  e.skipStartBoon();
  const f = e.getFloor();
  Object.assign(f, { enemies: [], barrels: [], groundItems: [], chests: [], torches: [], traps: [], flares: [] });
  for (const c of f.tiles) Object.assign(c, { type: TileType.Wall });
  for (let y = 4; y < 22; y++) for (let x = 4; x < 26; x++) Object.assign(f.tiles[y * f.width + x], { type: TileType.Floor, fire: 0, visible: true });
  const h = e.state.hero;
  h.shield = 0;
  h.x = 14;
  h.y = 12;
  h.equipment = { weapon: null, armor: null, ring: null } as Hero['equipment'];
  h.gear = undefined;
  h.torchFuel = light === 'lit' ? TORCH_MAX : 0;
  h.torchStance = light === 'lit' ? 'bright' : 'doused';
  const hurt: [string, number][] = [];
  const ctx: GearCtx = { floor: f, rng: new SeededRNG(1), events: e.events, log: () => {}, hurtFoe: (x, a) => void hurt.push([x.id, a]) };
  let n = 0;
  const foe = (dx: number, dy: number, over: Partial<Enemy> = {}) => {
    const x = Object.assign(createEnemyFromTemplate('gnoll', `f${n++}`, h.x + dx, h.y + dy, 'normal'), { hp: 100, maxHp: 100 }, over);
    f.enemies.push(x);
    return x;
  };
  const at = (dx: number, dy: number) => f.tiles[(h.y + dy) * f.width + h.x + dx];
  const wear = (id: string, level = 0) => {
    const it = createItemFromTemplate(id, `w${n++}`, { identified: true, level });
    h.equipment[slotsFor(it)[0]] = it;
    return it;
  };
  return { e, f, h, ctx, hurt, foe, at, wear };
}
type Hall = ReturnType<typeof hall>;

/** What makes each condition true, and what the moment then looks like. */
const SETS: Record<string, (r: Hall, m: GearMoment) => void> = {
  heroInWater: (r) => { r.at(0, 0).type = TileType.Water; },
  byWall: (r) => { r.at(1, 0).type = TileType.Wall; },
  shielded: (r) => { r.h.shield = 5; },
  crowded: (r) => { r.foe(-1, 0); r.foe(-1, 1); },
  foeInWater: (r) => { r.at(3, 0).type = TileType.Water; },
  foeWetOrChilled: (r) => { r.at(3, 0).type = TileType.Water; },
  foeWindup: (r, m) => { (m.foe as Enemy).pumpedUp = 1; },
  foeAlone: () => {},
  sanityBelow: (r) => { r.h.sanity = 20; },
  charged: (r) => { r.h.gear = { depth: r.f.depth, rest: {}, used: {}, count: {}, fired: 0, oil: 0, sanity: 0, charged: 3 }; },
  heavyBlow: (r, m) => { m.heavyBlow = true; },
  light: () => {},
  surprise: (r, m) => { m.surprise = true; },
  foeStatus: (r, m) => { (m.foe as Enemy).statuses.push({ kind: 'burning', duration: 5, power: 1 } as never); },
  cursesWorn: (r) => { for (const [i, s] of (['weapon', 'armor', 'ring'] as const).entries()) r.h.equipment[s] = createItemFromTemplate(['sword', 'mail_armor', 'ring_might'][i], `c${i}`, { cursed: true }); },
};
/** The one condition that holds until something is put in its way. */
const spoil = (r: Hall, c: GearCond) => { if (c.foeAlone) r.foe(4, 0); };

describe('worn gear: every number does what it says, and only when it says', () => {
  for (const d of EXPANSION_ITEMS.filter((x) => x.innate?.stats)) {
    for (const [i, s] of d.innate!.stats!.entries()) {
      it(`${d.name}: ${s.stat} ${i}`, () => {
        const wants = s.when?.light;
        const run = (hold: boolean) => {
          const r = hall(wants ? (hold ? wants : wants === 'lit' ? 'dark' : 'lit') : 'lit');
          r.wear(d.id);
          const m: GearMoment = { floor: r.f, foe: r.foe(3, 0) };
          if (hold) for (const k of Object.keys(s.when ?? {})) SETS[k](r, m);
          else spoil(r, s.when ?? {});
          return gearStat(r.h, s.stat, m);
        };
        const [lo, hi] = LIMITS[s.stat];
        const same = d.innate!.stats!.filter((o) => o.stat === s.stat && !o.when);
        expect(run(true)).toBeCloseTo(Math.max(lo, Math.min(hi, s.n)), 5);
        if (s.when) expect(run(false)).toBeCloseTo(same.length ? same[0].n : ['crit', 'critBonus', 'notice', 'noise', 'flatTaken'].includes(s.stat) ? 0 : 1, 5);
      });
    }
  }

  it('a ring grows by its own step for each level, and stays inside the shared limits', () => {
    for (const d of EXPANSION_ITEMS.filter((x) => x.category === 'ring')) {
      for (const s of d.innate!.stats ?? []) {
        expect(s.perLevel, d.id).toBeDefined();
        const at = (level: number) => {
          const r = hall();
          r.wear(d.id, level);
          const m: GearMoment = { floor: r.f, foe: r.foe(3, 0) };
          for (const k of Object.keys(s.when ?? {})) SETS[k](r, m);
          return gearStat(r.h, s.stat, m);
        };
        expect(at(3) - at(0), d.id).toBeCloseTo(s.perLevel! * 3, 5);
        const [lo, hi] = LIMITS[s.stat as GearStat];
        expect(at(50), d.id).toBeGreaterThanOrEqual(lo);
        expect(at(50), d.id).toBeLessThanOrEqual(hi);
      }
    }
  });
});

describe('worn gear: every trigger', () => {
  const turn = (r: Hall, n = 1) => { for (let i = 0; i < n; i++) tickGear(r.ctx, r.h); };
  const has = (x: { statuses: { kind: string }[] }, k: string) => x.statuses.some((s) => s.kind === k);
  const nth = (id: string, times: number, light: 'lit' | 'dark' = 'lit') => {
    const r = hall(light);
    r.wear(id);
    const foe = r.foe(1, 0);
    const did: number[] = [];
    for (let i = 1; i <= times; i++) {
      if (fireGear(r.ctx, r.h, 'hit', { foe, damage: 10 }).length) did.push(i);
      turn(r);
    }
    return { r, foe, did };
  };

  it('Warrant Axe sunders on every third hit', () => {
    const { foe, did } = nth('axe_warrant', 7);
    expect(did).toEqual([3, 6]);
    expect(has(foe, 'sundered')).toBe(true);
  });
  it('Rimewater Spear chills on every third hit', () => {
    const { foe, did } = nth('spear_rime', 6);
    expect(did).toEqual([3, 6]);
    expect(has(foe, 'slow')).toBe(true);
  });
  it("Lamplighter's Sword burns oil to light a foe on every fourth hit, only in light", () => {
    const { r, foe, did } = nth('sword_lamplighter', 4);
    expect(did).toEqual([4]);
    expect(has(foe, 'burning')).toBe(true);
    expect(torchFuel(r.h)).toBeLessThanOrEqual(TORCH_MAX - 5);
    expect(nth('sword_lamplighter', 8, 'dark').did).toEqual([]);
  });
  it('Cinder Greataxe sweeps only when crowded, then rests', () => {
    const r = hall();
    r.wear('axe_great_cinder');
    const a = r.foe(1, 0);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 })).toEqual([]);
    const b = r.foe(1, 1);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 })).toHaveLength(1);
    expect(r.hurt).toEqual([[b.id, 7]]);
    turn(r);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 })).toEqual([]);
    turn(r);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 20 })).toHaveLength(1);
  });
  it("Caver's Glaive cripples a foe caught winding up, and not twice in a row", () => {
    const r = hall();
    r.wear('glaive_caver');
    const a = r.foe(1, 0);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a })).toEqual([]);
    a.pumpedUp = 1;
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a })).toHaveLength(1);
    expect(has(a, 'crippled')).toBe(true);
    turn(r, 5);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a })).toEqual([]);
    turn(r);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a })).toHaveLength(1);
  });
  it('Gutter Dagger bleeds only from surprise', () => {
    const r = hall();
    r.wear('dagger_gutter');
    const a = r.foe(1, 0);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a })).toEqual([]);
    expect(fireGear(r.ctx, r.h, 'hit', { foe: a, surprise: true })).toHaveLength(1);
    expect(has(a, 'bleeding')).toBe(true);
  });
  it('Gloamfang hides you after a kill in the dark, and never for longer than it rests', () => {
    const lit = hall('lit');
    lit.wear('dagger_gloamfang');
    expect(fireGear(lit.ctx, lit.h, 'kill', { foe: lit.foe(1, 0) })).toEqual([]);
    const r = hall('dark');
    r.wear('dagger_gloamfang');
    expect(fireGear(r.ctx, r.h, 'kill', { foe: r.foe(1, 0) })).toHaveLength(1);
    expect(has(r.h, 'invisibility')).toBe(true);
    turn(r, 19);
    expect(fireGear(r.ctx, r.h, 'kill', { foe: r.foe(1, 0) })).toEqual([]);
    turn(r);
    expect(fireGear(r.ctx, r.h, 'kill', { foe: r.foe(1, 0) })).toHaveLength(1);
  });
  it("Tollman's Mace: a soaked blow charges one hit, which spends it", () => {
    const r = hall();
    r.wear('mace_tollman');
    const a = r.foe(1, 0);
    const mult = () => gearStat(r.h, 'damage', { floor: r.f, foe: a });
    expect(mult()).toBe(1);
    fireGear(r.ctx, r.h, 'soaked', { foe: a, soaked: 3 });
    expect(mult()).toBeCloseTo(1.4);
    fireGear(r.ctx, r.h, 'hit', { foe: a, damage: 9 });
    expect(mult()).toBe(1);
    fireGear(r.ctx, r.h, 'soaked', { foe: a, soaked: 3 });
    expect(mult(), 'it rests before it can charge again').toBe(1);
  });
  it("Tollkeeper's Mail answers at most 4, beside you, and rests", () => {
    const r = hall();
    r.wear('armor_tollkeeper');
    const a = r.foe(1, 0);
    expect(fireGear(r.ctx, r.h, 'soaked', { foe: a, soaked: 30 })).toHaveLength(1);
    expect(r.hurt).toEqual([[a.id, 4]]);
    expect(fireGear(r.ctx, r.h, 'soaked', { foe: a, soaked: 30 })).toEqual([]);
    turn(r, 2);
    expect(fireGear(r.ctx, r.h, 'soaked', { foe: r.foe(4, 0), soaked: 30 })).toEqual([]);
  });
  it('Ring of the Last Candle steadies you once a floor', () => {
    const r = hall('dark');
    r.wear('ring_last_candle');
    r.h.sanity = 40;
    fireGear(r.ctx, r.h, 'torch_out');
    expect(sanityOf(r.h)).toBeGreaterThan(40);
    const was = sanityOf(r.h);
    turn(r, 50);
    r.h.sanity = was;
    fireGear(r.ctx, r.h, 'torch_out');
    expect(sanityOf(r.h)).toBe(was);
  });
  it("Broker's Ring pays oil for two finds a floor", () => {
    const r = hall();
    r.wear('ring_broker');
    r.h.torchFuel = 100;
    const got = [0, 0, 0].map(() => { const was = torchFuel(r.h); turn(r); r.h.torchFuel = was; fireGear(r.ctx, r.h, 'discover'); return torchFuel(r.h) - was; });
    expect(got[0]).toBeGreaterThan(0);
    expect(got[1]).toBeGreaterThan(0);
    expect(got[2]).toBe(0);
  });
  it('Last Word: a kill with a frayed mind steadies it, after a rest', () => {
    const r = hall();
    r.wear('dirk_last_word');
    r.h.sanity = 80;
    expect(fireGear(r.ctx, r.h, 'kill', { foe: r.foe(1, 0) })).toHaveLength(0);
    r.h.sanity = 30;
    expect(fireGear(r.ctx, r.h, 'kill', { foe: r.foe(1, 0) })).toHaveLength(1);
    expect(sanityOf(r.h)).toBe(36);
    expect(fireGear(r.ctx, r.h, 'kill', { foe: r.foe(1, 0) })).toHaveLength(0);
    turn(r, 3);
    expect(fireGear(r.ctx, r.h, 'kill', { foe: r.foe(1, 0) })).toHaveLength(1);
  });
  it('every trigger in the set is one of those above', () => {
    expect(EXPANSION_ITEMS.filter((d) => d.innate?.triggers && !WORN_ITEMS.includes(d)).map((d) => d.id).sort()).toEqual([
      'armor_tollkeeper', 'axe_great_cinder', 'axe_warrant', 'dagger_gloamfang', 'dagger_gutter', 'dirk_last_word', 'glaive_caver', 'mace_tollman', 'ring_broker', 'ring_last_candle', 'spear_rime', 'sword_lamplighter',
    ]);
  });
  it('shares the four-a-turn cap with rolled properties', () => {
    const r = hall();
    const w = r.wear('dagger_gutter');
    w.affixes = ['stormcaller'];
    const a = r.foe(1, 0);
    let n = 0;
    for (let i = 0; i < 12; i++) n += fireGear(r.ctx, r.h, 'hit', { foe: a, surprise: true, damage: 5 }).length;
    expect(n).toBeLessThanOrEqual(TRIGGERS_PER_TURN);
  });
});

describe('living with everything else', () => {
  it('no pattern both hits harder and is easier to carry than the plain weapon of its tier: the condition is the point', () => {
    const plain = (tier: number, delay: number) => Math.max(...Object.values(ITEM_TEMPLATES).filter((t) => t.category === 'weapon' && !t.exotic && !t.alwaysIdentified && t.tier === tier && (t.delayMod ?? 1) === delay).map((t) => ((t.minDmg! + t.maxDmg!) / 2) * (t.accuracyMod ?? 1)));
    for (const d of EXPANSION_ITEMS.filter((x) => x.category === 'weapon')) {
      const best = plain(d.tier!, d.delay!);
      if (Number.isFinite(best)) expect(((d.dmg![0] + d.dmg![1]) / 2) * d.acc!, d.id).toBeLessThanOrEqual(best * 1.02);
    }
    for (const d of EXPANSION_ITEMS.filter((x) => x.category === 'armor')) {
      const best = Math.max(...Object.values(ITEM_TEMPLATES).filter((t) => t.category === 'armor' && !t.exotic && t.tier === d.tier).map((t) => t.maxDr ?? 0));
      expect(d.dr![1], d.id).toBeLessThanOrEqual(best);
    }
  });

  it('a match knows nothing of them', () => {
    for (const d of EXPANSION_ITEMS.filter((x) => x.innate)) {
      const r = hall();
      r.wear(d.id);
      expect(wornAffixes(r.h, true), d.id).toEqual([]);
    }
  });

  it('nothing is written on the item, and an old item reads as it did', () => {
    const it2 = createItemFromTemplate('axe_sluice', 'x', { identified: true });
    expect(it2.affixes).toBeUndefined();
    expect(JSON.stringify(it2)).not.toContain('innate');
    expect(AFFIX_BY_ID.has('innate:axe_sluice')).toBe(false);
    const r = hall();
    r.wear('sword');
    expect(wornAffixes(r.h)).toEqual([]);
  });

  it('shows up where gear is judged: state, theme, junk marks and comparison', () => {
    for (const [id, d] of INNATES) {
      const r = hall();
      const piece = r.wear(id);
      expect(['always', 'on', 'off', 'moment'], id).toContain(affixState(d, r.h, r.f));
      expect(itemThemes(piece), id).toContain(d.theme);
      expect(hasProperties(piece), id).toBe(true);
    }
    const mk = (t: string): Item => createItemFromTemplate(t, t, { identified: true });
    expect(swapDeltas(mk('axe_warrant'), mk('sword'), () => true).some((c) => c.label === 'Break the Seal')).toBe(true);
  });

  it('works in a real fight in water, for each class', () => {
    for (const heroClass of ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'] as const) {
      const e = new GameEngine({ seed: `ECHO${heroClass}`, heroClass, difficulty: 'normal', maxDepth: 25 });
      e.skipStartBoon();
      const h = e.state.hero;
      h.equipment.weapon = createItemFromTemplate('axe_warrant', 'w', { identified: true });
      h.strength = 20;
      h.hp = h.maxHp = 9999;
      const f = e.getFloor();
      f.enemies = [];
      const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([x, y]) => f.tiles[(h.y + y) * f.width + h.x + x].type === TileType.Floor)!;
      const foe = Object.assign(createEnemyFromTemplate('gnoll', 'g', h.x + dx, h.y + dy, 'normal'), { hp: 9999, maxHp: 9999, aiState: 'hunting' });
      f.enemies.push(foe);
      let sundered = false;
      for (let i = 0; i < 40 && !sundered; i++) {
        e.moveOrAct(dx, dy);
        sundered = foe.statuses.some((s) => s.kind === 'sundered');
        [foe.x, foe.y] = [h.x + dx, h.y + dy];
      }
      expect(sundered, heroClass).toBe(true);
    }
  });
});
