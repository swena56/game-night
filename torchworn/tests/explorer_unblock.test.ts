import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { findPath } from '../src/core/pathfinding';
import { TileType, type ExplorerData } from '../src/core/types';

/** A floor whose exit is reached through a one-tile gap, with the explorer standing in it, as old saves could have. */
function blockedSave() {
  const e = new GameEngine({ seed: 'EXPLORER-GAP', heroClass: 'warrior', difficulty: 'normal', maxDepth: 5 });
  const state = e.exportState();
  const f = state.floors[state.currentDepth];
  const way = findPath(f, f.entrance.x, f.entrance.y, f.exit.x, f.exit.y, { avoidHazards: false });
  for (const gap of way.slice(1, -2)) {
    f.explorer = { ...({ id: 'ex', name: 'Tess', state: 'waiting' } as unknown as ExplorerData), x: gap.x, y: gap.y };
    if (!findPath(f, f.entrance.x, f.entrance.y, f.exit.x, f.exit.y, { avoidHazards: false }).length) return { state, f, gap };
  }
  throw new Error('no one-tile gap on this seed');
}

describe('old saves: the wounded explorer in the only way on', () => {
  it('steps aside when the save loads, onto open floor they can be reached on', () => {
    const { state, gap } = blockedSave();
    const f = GameEngine.fromState(state).getFloor();
    const ex = f.explorer!;
    expect([ex.x, ex.y]).not.toEqual([gap.x, gap.y]);
    expect(f.tiles[ex.y * f.width + ex.x].type).toBe(TileType.Floor);
    expect(findPath(f, f.entrance.x, f.entrance.y, f.exit.x, f.exit.y, { avoidHazards: false }).length).toBeGreaterThan(0);
    expect(findPath(f, f.entrance.x, f.entrance.y, ex.x, ex.y, { avoidHazards: false }).length).toBeGreaterThan(0);
  });

  it('stays put when they block nothing', () => {
    const { state, f, gap } = blockedSave();
    f.explorer!.state = 'helped';
    expect(GameEngine.fromState(state).getFloor().explorer).toMatchObject({ x: gap.x, y: gap.y });
  });
});
