/** What the deeper floors do by themselves: rare, true, harmless, and the same for the same seed. */
import { describe, expect, it } from 'vitest';
import { stage, type Stage } from '../src/sim/ecoScenarios';
import { APART, disturbancesAt, FIRST_AFTER, tickDisturbances } from '../src/core/disturbances';
import { getTile } from '../src/core/fov';
import { TileType } from '../src/core/types';

const MAP = ['################', '#@......+......#', '################'];
const run = (s: Stage, turns: number) => {
  const said: string[] = [];
  for (let i = 0; i < turns; i++) tickDisturbances({ floor: s.floor, heroes: [s.eng.state.hero], events: s.eng.events, log: (t) => said.push(t) });
  return said;
};
const deep = (depth: number) => {
  const s = stage(MAP, []);
  s.floor.depth = depth;
  s.floor.odd = undefined;
  const d = s.floor.tiles.find((t) => t.type === TileType.DoorClosed)!;
  Object.assign(d, { explored: true, visible: false });
  s.floor.carrion = [{ x: 12, y: 2, turns: 60 }];
  getTile(s.floor, 12, 2)!.visible = false;
  return { s, door: d };
};

describe('disturbances', () => {
  it('each region adds one, and the first has none', () => {
    expect([3, 8, 13, 18, 23].map((d) => disturbancesAt(d).length)).toEqual([0, 1, 2, 3, 4]);
    const { s } = deep(3);
    expect(run(s, 1200)).toEqual([]);
  });

  it('happens for real, is told, and keeps to its limit', () => {
    for (const [depth, most] of [[8, 1], [18, 2], [23, 2]] as const) {
      const { s, door } = deep(depth);
      expect(run(s, FIRST_AFTER - 1)).toEqual([]);
      const said = run(s, APART * 6);
      expect(said.length).toBeGreaterThan(0);
      expect(said.length).toBeLessThanOrEqual(most);
      const did = s.floor.odd!.done;
      if (did.includes('body')) expect(s.floor.carrion).toHaveLength(0);
      if (did.includes('door')) expect(door.type).toBe(TileType.DoorOpen);
      expect(s.eng.state.hero.hp).toBe(s.eng.state.hero.maxHp);
    }
  });

  it('is the same for the same seed, never on boss floors or in matches, and waits out a fight', () => {
    const a = deep(23).s;
    const b = deep(23).s;
    expect(run(a, 700)).toEqual(run(b, 700));
    expect(run(deep(20).s, 700)).toEqual([]);
    const m = deep(23).s;
    m.floor.plainSenses = true;
    expect(run(m, 700)).toEqual([]);
    const f = stage(['##########', '#@..a....#', '##########'], [{ mark: 'a', kind: 'gnoll', state: 'hunting' }]);
    f.floor.depth = 23;
    f.floor.carrion = [{ x: 8, y: 2, turns: 60 }];
    getTile(f.floor, 8, 2)!.visible = false;
    expect(run(f, 700)).toEqual([]);
  });

  it('says what the stairs gave away on the first floor of a region', () => {
    const { s } = deep(11);
    s.floor.region = 'caves';
    expect(run(s, 5)).toHaveLength(1);
  });
});
