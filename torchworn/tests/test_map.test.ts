import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { TileType } from '../src/core/types';

describe('dev test map', () => {
  it('loads an open arena, spawns any monster and item on a tile, and god mode stops death', () => {
    const eng = new GameEngine({ seed: 'TESTMAP', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.debugLoadTestMap(11);
    const f = eng.getFloor();
    expect(eng.state.currentDepth).toBe(11);
    expect(f.region).toBe('caves');
    expect(f.enemies).toHaveLength(0);
    expect(eng.state.boonOffer).toBeUndefined();
    const hero = eng.state.hero;
    expect(f.tiles[hero.y * f.width + hero.x].type).toBe(TileType.Floor);

    expect(eng.debugSpawnEnemyAt('skeleton', hero.x + 2, hero.y, { elite: 'swift' })).toBe(true);
    // a wall or the hero's own tile falls back to the nearest open tile
    expect(eng.debugSpawnEnemyAt('brute', 0, 0)).toBe(true);
    expect(eng.debugSpawnEnemyAt('gaol_bulwark', hero.x, hero.y, { asleep: true, ally: true })).toBe(true);
    const [sk, br, gb] = f.enemies;
    expect([sk.x, sk.y, sk.isElite, sk.aiState]).toEqual([hero.x + 2, hero.y, true, 'hunting']);
    expect(f.tiles[br.y * f.width + br.x].type).not.toBe(TileType.Wall);
    expect(gb.isAlly && gb.aiState === 'sleeping').toBe(true);
    expect(gb.x === hero.x && gb.y === hero.y).toBe(false);

    eng.debugDropItemAt('potion_healing', 5, 5, 0, 3);
    expect(f.groundItems.at(-1)).toMatchObject({ x: 5, y: 5, item: { templateId: 'potion_healing', quantity: 3 } });

    eng.debugGodMode = true;
    for (let i = 0; i < 200 && eng.state.status === 'playing'; i++) eng.debugSpawnEnemyAt('ironclad_colossus', hero.x, hero.y - 1);
    for (let i = 0; i < 60; i++) eng.waitTurn();
    expect(eng.state.status).toBe('playing');

    eng.debugClearEnemies();
    expect(eng.getFloor().enemies).toHaveLength(0);
  });
});
