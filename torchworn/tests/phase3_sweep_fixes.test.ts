import { describe, expect, it } from 'vitest';
import { runEnemyTurn } from '../src/core/ai';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { generateBranchFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { TileType } from '../src/core/types';

describe('defects found by the phase 3 bot games', () => {
  it('no two foes share a tile on a side-branch floor (P3-13)', () => {
    let n = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const f = generateBranchFloor(12, seed % 2 ? 1 : 2, 'flooded_undercroft', 'Vaults', seed * 7919, 'normal', () => `id${n++}`, 25);
      const at = f.enemies.map((e) => `${e.x},${e.y}`);
      expect(new Set(at).size, `seed ${seed}`).toBe(at.length);
    }
  }, 30000);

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

  it('co-op: a hero left on a chasm island climbs off, hurt, instead of stranding the party', () => {
    const eng = new CoopEngine('ISL', { seed: 'ISL', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Island' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const h = Object.values(eng.state.heroes)[0];
    const f = eng.getFloor();
    f.enemies = [];
    // the vault's shape: a ring of chasm round one tile, in the middle of a room, away from the stairs
    const at = (x: number, y: number) => f.tiles[y * f.width + x];
    const c = { x: 12, y: 12 };
    for (let y = 8; y <= 16; y++) for (let x = 8; x <= 16; x++) Object.assign(at(x, y), { type: TileType.Floor, fire: 0 });
    Object.assign(f.entrance, { x: 9, y: 9 });
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (x || y) at(c.x + x, c.y + y).type = TileType.Chasm;
    Object.assign(h, c, { hp: h.maxHp, shield: 0 });

    eng.handlePlayerCommand(h.id, { type: 'move', dx: 0, dy: -1 });
    expect([h.x, h.y]).toEqual([12, 10]); // out on the side they reached for
    expect(h.hp).toBeLessThan(h.maxHp);
    expect(h.hp).toBeGreaterThan(0);
    // from solid ground a chasm still stops you, and says why
    Object.assign(h, { x: 12, y: 10, statuses: [] });
    const r = eng.handlePlayerCommand(h.id, { type: 'move', dx: 0, dy: 1 }) as { ok: boolean };
    expect([h.x, h.y]).toEqual([12, 10]);
    expect(JSON.stringify(r)).toContain('Levitation');
  });

  it('a Loot Gremlin never steps onto a foe standing on the loot (P3C-16)', () => {
    const e = new GameEngine({ seed: 'GREMLIN', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    e.skipStartBoon();
    const f = e.getFloor();
    for (let y = 8; y <= 16; y++) for (let x = 8; x <= 20; x++) Object.assign(f.tiles[y * f.width + x], { type: TileType.Floor, fire: 0 });
    f.groundItems = [];
    const thief = createEnemyFromTemplate('scavenger', 'thief', 12, 12, 'normal');
    const other = createEnemyFromTemplate('gnoll', 'other', 13, 12, 'normal');
    f.enemies = [thief, other];
    f.groundItems.push({ item: createItemFromTemplate('potion_healing', 'loot'), x: 13, y: 12 });
    thief.aiState = 'hunting';
    Object.assign(e.state.hero, { x: 19, y: 15 });
    const cb = { damageHero: () => undefined, damageEnemy: () => undefined, alertFloor: () => undefined, addLog: () => undefined };
    for (let i = 0; i < 6; i++) {
      runEnemyTurn(thief, f, e.state.hero, new SeededRNG(i + 1), new EventBus(), cb, {});
      expect([thief.x, thief.y]).not.toEqual([13, 12]);
    }
  });
});
