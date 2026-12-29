import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { TileType, type DungeonFloor, type GameConfig } from '../src/core/types';

const config = (seed: string): GameConfig => ({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 }) as GameConfig;

/** Put the hero `off` tiles beside a way down, which is known; `which` picks the ordinary or the perilous one. */
function byStairs(e: GameEngine, off: number, which: 'exit' | 'perilous' = 'exit'): { x: number; y: number } {
  const f = e.getFloor();
  const at = which === 'perilous' ? f.perilousStairs! : { x: f.exit.x, y: f.exit.y };
  f.tiles[at.y * f.width + at.x].type = TileType.StairsDown;
  f.tiles[at.y * f.width + at.x].explored = true;
  f.bossDefeated = true;
  e.state.hero.x = at.x - off;
  e.state.hero.y = at.y;
  return at;
}
const descend = (e: GameEngine, at: { x: number; y: number }): void => {
  e.state.hero.x = at.x;
  e.state.hero.y = at.y;
  expect(e.useStairs()).toBe(true);
};
const all = (e: GameEngine): string => JSON.stringify(e.state);

describe('the floor below, made ahead of the stairs', () => {
  it('is the floor the stairs would have made, for ten floors on end', () => {
    for (const seed of ['AHEAD-1', 'AHEAD-2']) {
      const plain = new GameEngine(config(seed));
      const ahead = new GameEngine(config(seed));
      for (let d = 1; d <= 10; d++) {
        const a = byStairs(plain, 0);
        const b = byStairs(ahead, 2);
        const before = all(ahead);
        expect(ahead.prepareNextFloor()).toBe(true);
        expect(all(ahead)).toBe(before); // nothing in the run has changed
        expect(ahead.prepareNextFloor()).toBe(false); // once is enough
        const made = (ahead as unknown as { aheadFloor: { floor: DungeonFloor } }).aheadFloor.floor;
        descend(plain, a);
        descend(ahead, b);
        expect(ahead.getFloor()).toBe(made);
        expect(all(ahead)).toBe(all(plain));
      }
    }
  }, 60000);

  it('is made again when something else was made in between, or the other stairs are taken', () => {
    const onFloor = (seed: string, depth: number) => {
      const e = new GameEngine(config(seed));
      e.debugJumpFloor(depth);
      return e;
    };
    let [seed, depth] = ['', 0];
    for (let i = 0; !seed && i < 40; i++) {
      depth = 2 + (i % 3);
      const f = onFloor(`AHEAD-P${i}`, depth).getFloor();
      if (f.perilousStairs && !f.regionExit) seed = `AHEAD-P${i}`;
    }
    const [plain, ahead] = [onFloor(seed, depth), onFloor(seed, depth)];
    byStairs(ahead, 0);
    expect(ahead.prepareNextFloor()).toBe(true);
    descend(ahead, byStairs(ahead, 0, 'perilous'));
    byStairs(plain, 0);
    descend(plain, byStairs(plain, 0, 'perilous'));
    expect(all(ahead)).toBe(all(plain));

    byStairs(ahead, 1);
    ahead.prepareNextFloor();
    ahead.debugSpawnItem('dagger');
    plain.debugSpawnItem('dagger');
    const [a, b] = [byStairs(plain, 0), byStairs(ahead, 0)];
    descend(plain, a);
    descend(ahead, b);
    expect(all(ahead)).toBe(all(plain));
  }, 60000);

  it('waits until the stairs are near and known, and does nothing at the bottom', () => {
    const e = new GameEngine(config('AHEAD-3'));
    const at = byStairs(e, 1);
    const f = e.getFloor();
    for (const t of f.tiles) if (t.type === TileType.StairsDown) t.explored = false;
    expect(e.prepareNextFloor()).toBe(false);
    f.tiles[at.y * f.width + at.x].explored = true;
    e.state.hero.x = at.x > 12 ? at.x - 9 : at.x + 9;
    f.perilousStairs = undefined;
    expect(e.prepareNextFloor()).toBe(false);
    e.state.config.maxDepth = 1;
    e.state.hero.x = at.x;
    expect(e.prepareNextFloor()).toBe(false);
  });
});
