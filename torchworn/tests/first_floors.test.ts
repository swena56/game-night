import { describe, expect, it } from 'vitest';
import { HEAVIES_PAIR_FROM, lessonCompany } from '../src/core/companies';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { readRunCode, setupOf, writeRunCode } from '../src/core/runCode';
import type { DungeonFloor, GameConfig } from '../src/core/types';
import { standing } from '../src/sim/earlyCost';
import { nextContextTip } from '../src/ui/contextTips';

const floorOf = (depth: number, seed: number, lessons = true): DungeonFloor => {
  let n = 0;
  return generateFloor(depth, seed, 'normal', () => `e${n++}`, 25, false, 1, [], { cast: `L${seed}`, lessons });
};
const taught = (f: DungeonFloor) => f.enemies.filter((e) => e.companyId === lessonCompany(f.depth));

describe('the first three floors ask something (TW-809)', () => {
  it('each holds one sleeping pair that teaches, and no more foes than without it', () => {
    for (const depth of [1, 2, 3]) {
      let has = 0, foes = 0, plain = 0;
      for (let s = 0; s < 25; s++) {
        const f = floorOf(depth, s * 977 + depth);
        const pair = taught(f);
        foes += f.enemies.length;
        plain += floorOf(depth, s * 977 + depth, false).enemies.length;
        if (!pair.length) continue;
        has++;
        expect(pair).toHaveLength(2);
        expect(pair.every((e) => e.aiState === 'sleeping' && !e.isElite)).toBe(true);
        expect(Math.hypot(pair[0].x - f.entrance.x, pair[0].y - f.entrance.y)).toBeGreaterThan(5);
        if (depth === 2) expect(pair[0].kind).toBe('gnoll');
      }
      expect(has).toBeGreaterThanOrEqual(depth === 3 ? 17 : 23);
      expect(Math.abs(foes - plain) / plain).toBeLessThan(0.05);
    }
  }, 30000);

  it('is gone from floor 4 on, and for those who know the genre', () => {
    for (let s = 0; s < 10; s++) {
      expect(taught(floorOf(4, s))).toHaveLength(0);
      expect(taught(floorOf(2, s, false))).toHaveLength(0);
    }
    const cfg: GameConfig = { seed: 'GENRE-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 };
    expect(taught(new GameEngine(cfg).getFloor())).toHaveLength(2);
    expect(taught(new GameEngine({ ...cfg, knowsGenre: true }).getFloor())).toHaveLength(0);
  });

  it('a party meets the same lesson as a lone hero', () => {
    const e = new CoopEngine('GEN', { seed: 'GENRE-1', difficulty: 'normal', maxPlayers: 2, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
    expect(taught(e.state.floors[1])).toHaveLength(2);
  });

  it('a run code carries the setting, because it changes the floors', () => {
    const cfg: GameConfig = { seed: 'GENRE-2', difficulty: 'normal', heroClass: 'mage', maxDepth: 25, knowsGenre: true };
    const back = readRunCode(writeRunCode(setupOf(cfg)));
    expect(back.ok && back.setup.knowsGenre).toBe(true);
    expect(writeRunCode(setupOf({ ...cfg, knowsGenre: undefined }))).not.toContain('seasoned');
  });

  it('says its one line when the pair is first seen', () => {
    const e = new GameEngine({ seed: 'GENRE-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor();
    expect(nextContextTip(e.state, ['first_threat'])?.id).not.toBe('lesson_1');
    const p = taught(f)[0];
    f.tiles[p.y * f.width + p.x].visible = true;
    expect(nextContextTip(e.state, ['first_threat'])?.id).toBe('lesson_1');
  });
});

describe('early groups are not all alike (1.10)', () => {
  const count = (depth: number, floors: number) => {
    const t = { foes: 0, alone: 0, groups: 0, oneRole: 0 };
    for (let s = 0; s < floors; s++) for (const [k, v] of Object.entries(standing(floorOf(depth, s * 7919 + depth)))) t[k as keyof typeof t] += v;
    return t;
  };

  it('floors 1 and 2 hold more than plain packs, and few foes stand alone', () => {
    const [one, two] = [count(1, 40), count(2, 40)];
    expect(one.oneRole / one.groups).toBeLessThan(0.82); // 94% before
    expect(two.oneRole / two.groups).toBeLessThan(0.65); // 77% before
    for (const t of [one, two, count(4, 25)]) expect(t.alone / t.foes).toBeLessThan(0.4);
  }, 30000);

  it('the first floors of the prison never set two of its heavies side by side in one group', () => {
    let groups = 0;
    for (const depth of [6, HEAVIES_PAIR_FROM - 1]) for (let s = 0; s < 30; s++) {
      const by = new Map<string, number>();
      for (const e of floorOf(depth, s * 131 + depth).enemies) {
        if (!e.companyId) continue;
        groups++;
        if (e.kind === 'prison_guard' || e.kind === 'gaol_bulwark') by.set(e.companyId, (by.get(e.companyId) ?? 0) + 1);
      }
      for (const n of by.values()) expect(n).toBe(1);
    }
    expect(groups).toBeGreaterThan(60);
  }, 30000);
});
