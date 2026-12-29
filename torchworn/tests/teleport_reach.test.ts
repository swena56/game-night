import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { walkableFromEntrance } from '../src/core/actions/consumables';
import { TileType } from '../src/core/types';

describe('teleport destination reachability', () => {
  it('excludes floor reachable only by cutting a wall corner while allowing closed doors', () => {
    const eng = new GameEngine({ seed: 'TELEPORT-CORNER', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    const floor = eng.getFloor();
    for (const tile of floor.tiles) tile.type = TileType.Wall;
    floor.entrance = { x: 2, y: 2 };
    const set = (x: number, y: number, type: TileType) => { floor.tiles[y * floor.width + x].type = type; };
    set(2, 2, TileType.Floor);
    set(3, 3, TileType.Floor); // diagonal pocket bounded by walls
    set(1, 2, TileType.DoorClosed);
    set(1, 1, TileType.Floor);
    const reachable = walkableFromEntrance(floor);
    expect(reachable[3 * floor.width + 3]).toBe(0);
    expect(reachable[1 * floor.width + 1]).toBe(1);
  });
});
