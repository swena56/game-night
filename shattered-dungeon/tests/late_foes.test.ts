import { describe, expect, it } from 'vitest';
import { ENEMY_TEMPLATES } from '../src/core/content';
import { generateBranchFloor, generateFloor } from '../src/core/dungeon';
import { resolveEnemyAttack } from '../src/core/combat';
import { createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { foeDepth, foeStep, foeThrough, HEAVIES, lateFoeStep, throughArmor } from '../src/core/lateFoes';
import { SeededRNG } from '../src/core/rng';
import type { EnemyKind } from '../src/core/types';

const floor = (depth: number, seed: number, maxDepth = 25) => { let n = 0; return generateFloor(depth, seed, 'normal', () => `e${n++}`, maxDepth, false, 1, [], { cast: `H${seed}` }); };

describe('how much tougher foes get on the way down (1.10)', () => {
  it('leaves floors 1 and 2 alone, for learning on', () => {
    for (const d of [1, 2]) for (const k of ['rat', 'gnoll', 'prison_guard'] as const) expect(lateFoeStep(d, { kind: k })).toEqual({ hp: 1, dmg: 1 });
  });

  it('climbs in steps through the sewers', () => {
    for (const [a, b] of [[2, 3], [3, 4]]) {
      expect(lateFoeStep(b, { kind: 'gnoll' }).hp).toBeGreaterThan(lateFoeStep(a, { kind: 'gnoll' }).hp);
      expect(lateFoeStep(b, { kind: 'gnoll' }).dmg).toBeGreaterThan(lateFoeStep(a, { kind: 'gnoll' }).dmg);
    }
  });

  it('brings the two heavies of the prison up more slowly than the rest, and to the same height by floor 10', () => {
    for (const k of HEAVIES) {
      for (let d = 6; d < 10; d++) {
        expect(lateFoeStep(d, { kind: k }).hp).toBeLessThan(lateFoeStep(d, { kind: 'skeleton' }).hp);
        expect(lateFoeStep(d + 1, { kind: k }).hp).toBeGreaterThanOrEqual(lateFoeStep(d, { kind: k }).hp);
        expect(lateFoeStep(d + 1, { kind: k }).dmg).toBeGreaterThanOrEqual(lateFoeStep(d, { kind: k }).dmg);
      }
      expect(lateFoeStep(10, { kind: k })).toEqual(lateFoeStep(10, { kind: 'skeleton' }));
    }
  });

  it('keeps the numbers of the deeper floors', () => {
    for (const [d, hp, dmg] of [[11, 1.8, 1.85], [16, 1.55, 1.55], [21, 1.6, 1.65]]) {
      expect(lateFoeStep(d).hp).toBeCloseTo(hp);
      expect(lateFoeStep(d).dmg).toBeCloseTo(dmg);
    }
  });

  it('leaves elites and the few hard hitters as strong as they were', () => {
    for (const foe of [{ kind: 'gnoll', isElite: true }, { kind: 'mimic' }] as const) {
      expect([3, 4, 7].map((d) => [lateFoeStep(d, foe).hp, lateFoeStep(d, foe).dmg])).toEqual([[1, 1], [1.25, 1.35], [1.55, 1.65]]);
      expect(throughArmor(4, foe)).toBe(0);
      expect(lateFoeStep(16, foe)).toEqual(lateFoeStep(16));
    }
  });

  it('each foe on a floor has the health of its own step', () => {
    let seen = 0;
    for (let s = 0; s < 12; s++) for (const e of floor(7, s * 37).enemies) {
      if (e.isElite || e.isBoss || e.isAlly || !['prison_guard', 'gaol_bulwark', 'thief', 'spark_automaton'].includes(e.kind)) continue;
      seen++;
      expect(e.maxHp, e.kind).toBeGreaterThanOrEqual(Math.floor(ENEMY_TEMPLATES[e.kind].maxHp * lateFoeStep(7, { kind: e.kind }).hp) - 1);
      expect(e.hp).toBe(e.maxHp);
    }
    expect(seen).toBeGreaterThan(20);
  });

  it('leaves the company of a guardian as strong as it was', () => {
    for (const [depth, dmg] of [[5, 1.35], [10, 1.65]]) {
      const f = floor(depth, 3);
      expect(f.rooms.some((r) => r.kind === 'boss'), `floor ${depth}`).toBe(true);
      expect(foeStep(f, { kind: 'slime' }).dmg).toBe(dmg);
      expect(foeThrough(f, { kind: 'slime' })).toBe(0);
    }
    expect(foeThrough(floor(4, 3), { kind: 'slime' })).toBeGreaterThan(0);
  });

  it('judges a side area in the sewers by the floor it leaves', () => {
    const side = (entry: number, sub: 1 | 2) => { let n = 0; return generateBranchFloor(entry, sub, 'flooded_undercroft', 'Side', 77, 'normal', () => `b${n++}`); };
    expect([side(3, 1), side(3, 2)].map(foeDepth)).toEqual([3, 3]);
    const deep = side(7, 1);
    expect(foeDepth(deep)).toBe(deep.depth);
  });

  it('armour turns only part of an ordinary early blow, all of it on floor 1 and from floor 11', () => {
    const e = new GameEngine({ seed: 'ARMOUR', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const hero = e.state.hero, f = e.getFloor(), foe = f.enemies.find((x) => !x.isBoss)!;
    hero.equipment.armor = createItemFromTemplate('plate_armor', 'pl', { identified: true, level: 3 });
    Object.assign(hero, { strength: 30, shield: 0, maxShield: 0, defenseSkill: 0 });
    Object.assign(foe, { minDmg: 5, maxDmg: 5, attackSkill: 9999, statuses: [], isElite: false, eliteAffix: undefined });
    const least = (depth: number, kind: EnemyKind) => {
      Object.assign(foe, { kind });
      const rng = new SeededRNG(7);
      const hits = Array.from({ length: 60 }, () => resolveEnemyAttack(foe, hero, rng, { floor: { ...f, depth } })).filter((o) => o.hit && !o.graze);
      expect(hits.length).toBeGreaterThan(20);
      return Math.min(...hits.map((o) => o.damage));
    };
    for (const d of [2, 4, 7, 9]) expect(least(d, 'gnoll'), `floor ${d}`).toBeGreaterThanOrEqual(Math.floor(5 * throughArmor(d, { kind: 'gnoll' })));
    expect(least(3, 'gnoll')).toBeGreaterThan(0);
    for (const d of [1, 11, 20]) expect(least(d, 'gnoll'), `floor ${d}`).toBe(0);
    expect(least(7, 'prison_guard')).toBe(0); // they land plenty as it is
  });
});
