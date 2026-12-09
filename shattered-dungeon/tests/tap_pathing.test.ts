import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { diagonalBlocked, findPath } from '../src/core/pathfinding';
import { TileType, type DungeonFloor } from '../src/core/types';

/** Tap-to-move: a diagonal tap past a wall corner walks around it instead of doing nothing. */

function arena() {
  const eng = new GameEngine({ seed: 'TAPPATH', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.questNpc = undefined;
  for (let y = cy - 6; y <= cy + 6; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
      t.visible = true;
      t.explored = true;
    }
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, cx, cy };
}

const wall = (floor: DungeonFloor, x: number, y: number) => {
  floor.tiles[y * floor.width + x].type = TileType.Wall;
};

describe('tap pathing', () => {
  it('diagonalBlocked flags a step past a wall corner only', () => {
    const { floor, cx, cy } = arena();
    expect(diagonalBlocked(floor, cx, cy, 1, 1)).toBe(false);
    expect(diagonalBlocked(floor, cx, cy, 1, 0)).toBe(false);
    wall(floor, cx + 1, cy);
    expect(diagonalBlocked(floor, cx, cy, 1, 1)).toBe(true);
    expect(diagonalBlocked(floor, cx, cy, 1, -1)).toBe(true);
    expect(diagonalBlocked(floor, cx, cy, -1, 1)).toBe(false);
  });

  it('a corner-blocked diagonal neighbour is reached in two orthogonal steps, and the engine walks them', () => {
    const { eng, floor, cx, cy } = arena();
    wall(floor, cx + 1, cy);
    // the direct step is refused, as before
    expect(eng.moveOrAct(1, 1)).toBe(false);
    const path = eng.planPathTo(cx + 1, cy + 1);
    expect(path).toEqual([
      { x: cx, y: cy + 1 },
      { x: cx + 1, y: cy + 1 },
    ]);
    for (const step of path) {
      const h = eng.state.hero;
      expect(eng.moveOrAct(step.x - h.x, step.y - h.y)).toBe(true);
    }
    expect(eng.state.hero).toMatchObject({ x: cx + 1, y: cy + 1 });
  });

  it('open-room paths are as short as the Chebyshev distance', () => {
    const { floor, cx, cy } = arena();
    expect(findPath(floor, cx - 5, cy - 2, cx + 5, cy + 3).length).toBe(10);
  });

  it('an unreachable tile gives an empty path', () => {
    const { floor, cx, cy } = arena();
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx + 2; x <= cx + 4; x++) if (x !== cx + 3 || y !== cy) wall(floor, x, y);
    expect(findPath(floor, cx, cy, cx + 3, cy)).toEqual([]);
  });
});
