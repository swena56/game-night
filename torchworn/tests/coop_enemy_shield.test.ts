import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createEnemyFromTemplate } from '../src/core/content';
import type { CoopRoomSettings } from '../src/core/coopTypes';

const settings: CoopRoomSettings = { seed: 'SHIELDS', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Shields' };

describe('co-op enemy shields', () => {
  it('absorbs damage before health, including indirect damage, until the shield breaks', () => {
    const engine = new CoopEngine('SHIELD', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]);
    const hero = engine.state.heroes.a;
    const enemy = createEnemyFromTemplate('rat', 'shielded', hero.x + 1, hero.y, 'normal');
    enemy.hp = enemy.maxHp = 20;
    enemy.shield = 8;
    engine.getFloor().enemies = [enemy];

    (engine as any).damageEnemy(enemy, 5, hero, true);
    expect(enemy.shield).toBe(3);
    expect(enemy.hp).toBe(20);
    expect(engine.getFloor().enemies).toContain(enemy);

    (engine as any).damageEnemy(enemy, 6, hero, false);
    expect(enemy.shield).toBe(0);
    expect(enemy.hp).toBe(17);

    (engine as any).damageEnemy(enemy, 17, hero, true);
    expect(engine.getFloor().enemies).not.toContain(enemy);
    expect(hero.kills).toBe(1);
  });
});
