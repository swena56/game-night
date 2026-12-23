import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { TileType, type EnemyKind } from '../src/core/types';
import type { CoopRoomSettings } from '../src/core/coopTypes';

const settings: CoopRoomSettings = { seed: 'REACTIONS', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Reactions' };

function setup(kind: EnemyKind, match = false) {
  const game = new CoopEngine('REACT', settings, [
    { playerId: 'a', name: 'A', heroClass: 'warrior' },
    { playerId: 'b', name: 'B', heroClass: 'mage' },
  ]);
  const floor = game.getFloor();
  const hero = game.state.heroes.a;
  const other = game.state.heroes.b;
  const x = hero.x, y = hero.y;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    floor.tiles[(y + dy) * floor.width + x + dx].type = TileType.Floor;
  }
  other.x = x + 1; other.y = y; other.downed = true;
  const enemy = createEnemyFromTemplate(kind, 'target', x, y, 'normal');
  enemy.hp = enemy.maxHp = 100;
  floor.enemies = [enemy];
  if (match) (game as any).state.match = { mode: 'duel', teams: {}, scores: {} };
  (game as any).rng.chance = () => true;
  const damage = (amount: number, melee = true) => (game as any).damageEnemy(enemy, amount, hero, melee);
  return { game, floor, hero, other, enemy, damage };
}

describe('co-op enemy encounter reactions', () => {
  it('splits a surviving swarm on melee hits without spawning on a downed teammate', () => {
    const { floor, enemy, other, damage } = setup('swarm');
    damage(10);
    const clone = floor.enemies.find((e) => e !== enemy)!;
    expect(clone.kind).toBe('swarm');
    expect(enemy.hp + clone.hp).toBe(90);
    expect(clone.splitCount).toBe(1);
    expect([`${other.x},${other.y}`, `${enemy.x},${enemy.y}`]).not.toContain(`${clone.x},${clone.y}`);
  });

  it('does not split from ranged damage', () => {
    const { floor, damage } = setup('swarm');
    damage(10, false);
    expect(floor.enemies).toHaveLength(1);
  });

  it('releases gas when a surviving fetid rat is struck', () => {
    const { floor, enemy, damage } = setup('fetid_rat');
    damage(1);
    expect(floor.tiles[enemy.y * floor.width + enemy.x].toxicGas).toBeGreaterThan(0);
  });

  it('in a match, activates a pylon at half health and blocks melee until it is destroyed', () => {
    const { game, floor, hero, enemy, damage } = setup('ironclad_colossus', true);
    const pylon = floor.tiles[enemy.y * floor.width + enemy.x - 1];
    pylon.type = TileType.PylonInactive;
    enemy.bossPhase = 2; // past the first stage line, which one blow can't cross (bossStages.ts)
    damage(50);
    expect(pylon.type).toBe(TileType.PylonActive);
    (game as any).heroAttackEnemy(hero, enemy);
    expect(enemy.hp).toBe(50);
    pylon.type = TileType.Floor;
    (game as any).heroAttackEnemy(hero, enemy);
    expect(enemy.hp).toBeLessThan(50);
  });

  it('in a match, summons Auric’s retainers into an unoccupied tile', () => {
    const { floor, enemy, other, damage } = setup('sovereign_auric', true);
    damage(1);
    const ghoul = floor.enemies.find((e) => e !== enemy)!;
    expect(ghoul.kind).toBe('dwarf_ghoul');
    expect(`${ghoul.x},${ghoul.y}`).not.toBe(`${other.x},${other.y}`);
  });

  it('leaves both old reactions out of a dungeon run, where the guardians have stages', () => {
    const col = setup('ironclad_colossus');
    const pylon = col.floor.tiles[col.enemy.y * col.floor.width + col.enemy.x - 1];
    pylon.type = TileType.PylonInactive;
    col.enemy.bossPhase = 2;
    col.damage(50);
    expect(pylon.type).toBe(TileType.PylonInactive);
    const auric = setup('sovereign_auric');
    const before = auric.floor.enemies.length;
    for (let i = 0; i < 20; i++) auric.damage(1);
    expect(auric.floor.enemies).toHaveLength(before);
  });

  it('awards the killer’s wealth and lucky bonuses and guaranteed elite treasure', () => {
    const { floor, hero, enemy, damage } = setup('rat');
    floor.groundItems = [];
    hero.equipment.ring = createItemFromTemplate('ring_wealth', 'wealth', { level: 0 });
    hero.equipment.weapon!.enchant = 'lucky';
    enemy.isElite = true;
    damage(100);
    expect(floor.groundItems.filter((g) => g.item.templateId === 'gold')).toHaveLength(3);
    expect(floor.groundItems).toHaveLength(4);
  });
});
