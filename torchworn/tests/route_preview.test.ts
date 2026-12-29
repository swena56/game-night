import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { knownRouteEstimate } from '../src/core/exploration';
import { TileType } from '../src/core/types';

describe('known map route estimates (#2630)', () => {
  it('estimates a real detour instead of straight-line distance and excludes unexplored tiles', () => {
    const e = new GameEngine({ seed: 'ROUTE', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor(), h = e.state.hero;
    h.x = 3; h.y = 3; f.enemies = [];
    for (let y = 1; y <= 7; y++) for (let x = 1; x <= 7; x++) {
      const t = f.tiles[y * f.width + x]; t.type = TileType.Floor; t.explored = true; t.fire = t.toxicGas = t.paralyticGas = 0;
    }
    for (let y = 2; y <= 5; y++) f.tiles[y * f.width + 4].type = TileType.Wall;
    const detour = knownRouteEstimate(f, h, 5, 3);
    expect(detour).not.toBeNull();
    expect(detour!.turns).toBeGreaterThan(2);
    f.tiles[3 * f.width + 5].explored = false;
    expect(knownRouteEstimate(f, h, 5, 3)).toBeNull();
    f.tiles[3 * f.width + 5].explored = true;
    for (let y = 1; y <= 7; y++) f.tiles[y * f.width + 4].explored = false;
    expect(knownRouteEstimate(f, h, 5, 3)).toBeNull();
  });

  it('reports hazards when the only known route crosses one', () => {
    const e = new GameEngine({ seed: 'ROUTE', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = e.getFloor(), h = e.state.hero;
    h.x = 3; h.y = 3; f.enemies = [];
    for (const t of f.tiles) { t.type = TileType.Wall; t.explored = false; }
    for (let x = 3; x <= 5; x++) { const t = f.tiles[3 * f.width + x]; t.type = TileType.Floor; t.explored = true; t.fire = t.toxicGas = t.paralyticGas = 0; }
    f.tiles[3 * f.width + 4].type = TileType.TrapRevealed;
    expect(knownRouteEstimate(f, h, 5, 3)).toMatchObject({ hazardous: true });
  });
});
