import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { TileType } from '../src/core/types';
import { hasBridgeEscape } from '../src/core/bridgeSafety';

describe('bridge vault movement', () => {
  it('collapses a crossing after leaving it and permits escape by the second bridge', () => {
    const engine = new GameEngine({ seed: 'bridge-vault', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = engine.getFloor(), hero = engine.state.hero;
    floor.enemies = []; floor.barrels = []; floor.chests = []; floor.groundItems = []; floor.sconces = []; floor.explorer = undefined;
    for (let y = 7; y <= 13; y++) for (let x = 8; x <= 16; x++) floor.tiles[y * floor.width + x].type = TileType.Floor;
    for (let y = 9; y <= 11; y++) for (let x = 11; x <= 13; x++) if (x !== 12 || y !== 10) floor.tiles[y * floor.width + x].type = TileType.Chasm;
    const left = floor.tiles[10 * floor.width + 11], right = floor.tiles[10 * floor.width + 13];
    left.type = right.type = TileType.CollapsingBridge;
    floor.entrance = { x: 9, y: 10 };
    floor.exit = { x: 9, y: 10 };
    hero.x = 10; hero.y = 10;
    expect(engine.moveOrAct(1, 0)).toBe(true);
    expect(left.type).toBe(TileType.CollapsingBridge);
    expect(engine.moveOrAct(1, 0)).toBe(true);
    expect(left.type).toBe(TileType.Chasm);
    expect(engine.moveOrAct(1, 0)).toBe(true);
    expect(engine.moveOrAct(1, 0)).toBe(true);
    expect(right.type).toBe(TileType.Chasm);
    expect([hero.x, hero.y]).toEqual([14, 10]);
  });

  it('keeps the last crossing intact if a player retreated over the other one', () => {
    const engine = new GameEngine({ seed: 'bridge-retreat', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = engine.getFloor(), hero = engine.state.hero;
    floor.enemies = []; floor.barrels = []; floor.chests = []; floor.groundItems = []; floor.sconces = []; floor.explorer = undefined;
    for (let y = 7; y <= 13; y++) for (let x = 8; x <= 16; x++) floor.tiles[y * floor.width + x].type = TileType.Floor;
    for (let y = 9; y <= 11; y++) for (let x = 11; x <= 13; x++) if (x !== 12 || y !== 10) floor.tiles[y * floor.width + x].type = TileType.Chasm;
    const left = floor.tiles[10 * floor.width + 11], right = floor.tiles[10 * floor.width + 13];
    left.type = right.type = TileType.CollapsingBridge;
    floor.entrance = { x: 9, y: 10 }; floor.exit = { x: 9, y: 10 };
    hero.x = 11; hero.y = 10;
    expect(engine.moveOrAct(-1, 0)).toBe(true);
    expect(left.type).toBe(TileType.Chasm);
    hero.x = 14; hero.y = 10;
    expect(engine.moveOrAct(-1, 0)).toBe(true);
    expect(engine.moveOrAct(-1, 0)).toBe(true);
    expect(right.type).toBe(TileType.CollapsingBridge);
    expect(engine.moveOrAct(1, 0)).toBe(true);
    expect(engine.moveOrAct(1, 0)).toBe(true);
    expect(right.type).toBe(TileType.Chasm);
  });

  it('does not count a lava-only route as a safe escape', () => {
    const engine = new GameEngine({ seed: 'bridge-lava', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = engine.getFloor();
    for (const tile of floor.tiles) tile.type = TileType.Wall;
    floor.entrance = { x: 2, y: 2 }; floor.exit = { x: 2, y: 2 };
    floor.tiles[2 * floor.width + 2].type = TileType.StairsUp;
    floor.tiles[2 * floor.width + 3].type = TileType.Lava;
    floor.tiles[2 * floor.width + 4].type = TileType.Floor;
    expect(hasBridgeEscape(floor, 4, 2)).toBe(false);
    floor.tiles[2 * floor.width + 3].type = TileType.Floor;
    expect(hasBridgeEscape(floor, 4, 2)).toBe(true);
  });
});
