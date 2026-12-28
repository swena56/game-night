import { describe, expect, it } from 'vitest';
import { ENEMY_TEMPLATES } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { HEAVIES, lateFoeStep } from '../src/core/lateFoes';

const floor = (depth: number, seed: number, maxDepth = 25) => { let n = 0; return generateFloor(depth, seed, 'normal', () => `e${n++}`, maxDepth, false, 1, [], { cast: `H${seed}` }); };

describe('how much tougher foes get on the way down (1.10)', () => {
  it('leaves floors 1 and 2 alone, for learning on', () => {
    for (const d of [1, 2]) for (const k of ['rat', 'gnoll', 'prison_guard'] as const) expect(lateFoeStep(d, k)).toEqual({ hp: 1, dmg: 1 });
  });

  it('climbs in steps through the sewers', () => {
    for (const [a, b] of [[2, 3], [3, 4]]) {
      expect(lateFoeStep(b, 'gnoll').hp).toBeGreaterThan(lateFoeStep(a, 'gnoll').hp);
      expect(lateFoeStep(b, 'gnoll').dmg).toBeGreaterThan(lateFoeStep(a, 'gnoll').dmg);
    }
  });

  it('brings the two heavies of the prison up more slowly than the rest, and to the same height by floor 10', () => {
    for (const k of HEAVIES) {
      for (let d = 6; d < 10; d++) {
        expect(lateFoeStep(d, k).hp).toBeLessThan(lateFoeStep(d, 'skeleton').hp);
        expect(lateFoeStep(d + 1, k).hp).toBeGreaterThanOrEqual(lateFoeStep(d, k).hp);
        expect(lateFoeStep(d + 1, k).dmg).toBeGreaterThanOrEqual(lateFoeStep(d, k).dmg);
      }
      expect(lateFoeStep(10, k)).toEqual(lateFoeStep(10, 'skeleton'));
    }
  });

  it('keeps the numbers of the deeper floors', () => {
    for (const [d, hp, dmg] of [[11, 1.8, 1.85], [16, 1.55, 1.55], [21, 1.6, 1.65]]) {
      expect(lateFoeStep(d).hp).toBeCloseTo(hp);
      expect(lateFoeStep(d).dmg).toBeCloseTo(dmg);
    }
  });

  it('each foe on a floor has the health of its own step', () => {
    let seen = 0;
    for (let s = 0; s < 12; s++) for (const e of floor(7, s * 37).enemies) {
      if (e.isElite || e.isBoss || e.isAlly || !['prison_guard', 'gaol_bulwark', 'thief', 'spark_automaton'].includes(e.kind)) continue;
      seen++;
      expect(e.maxHp, e.kind).toBeGreaterThanOrEqual(Math.floor(ENEMY_TEMPLATES[e.kind].maxHp * lateFoeStep(7, e.kind).hp) - 1);
      expect(e.hp).toBe(e.maxHp);
    }
    expect(seen).toBeGreaterThan(20);
  });
});
