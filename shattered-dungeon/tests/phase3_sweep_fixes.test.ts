import { describe, expect, it } from 'vitest';
import { generateBranchFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { simulate } from '../src/sim/simHarness';

describe('defects found by the phase 3 bot games', () => {
  it('no two foes share a tile on a side-branch floor (P3-13)', () => {
    let n = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const f = generateBranchFloor(12, seed % 2 ? 1 : 2, 'flooded_undercroft', 'Vaults', seed * 7919, 'normal', () => `id${n++}`, 25);
      const at = f.enemies.map((e) => `${e.x},${e.y}`);
      expect(new Set(at).size, `seed ${seed}`).toBe(at.length);
    }
  });

  it('an ally whose time runs out leaves the floor', () => {
    const e = new GameEngine({ seed: 'ALLY', difficulty: 'normal', heroClass: 'mage', maxDepth: 5 });
    e.skipStartBoon();
    const h = e.state.hero;
    const f = e.getFloor();
    f.enemies = [];
    const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: h.x + dx, y: h.y + dy })).find((p) => e.planPathTo(p.x, p.y).length === 1)!;
    e.debugSpawnEnemyAt('rat', spot.x, spot.y, { ally: true });
    e.getFloor().enemies.find((q) => q.isAlly)!.allyTurnsLeft = 2;
    for (let i = 0; i < 4; i++) e.waitTurn();
    expect(e.getFloor().enemies.filter((q) => q.isAlly)).toEqual([]);
  });

  it('the bot does not wait for ever on a foe it can see and never reach (P3-7 floor 16)', () => {
    const r = simulate({ seed: 'P3-7', heroClass: 'cleric', maxDepth: 25, maxTurns: 20000, checkEvery: 0 });
    expect(r.problem?.reason).toBeUndefined();
    expect(r.run!.turns).toBeLessThan(20000);
  }, 120000);
});
