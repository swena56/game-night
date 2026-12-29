import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { hasLineOfSight, shotReaches } from '../src/core/fov';
import { TileType, type GameConfig } from '../src/core/types';

/** Cover stops a shot without hiding the foe behind it: Quick Throw, the aim line and the bot must all know. */
function scene(between: TileType) {
  const eng = new GameEngine({ seed: 'SHOT', heroClass: 'huntress', difficulty: 'normal', hardcore: false, maxDepth: 25 } as GameConfig);
  const floor = eng.getFloor();
  const hero = eng.state.hero;
  floor.enemies = [];
  for (let y = 5; y <= 9; y++) for (let x = 5; x <= 12; x++) Object.assign(floor.tiles[y * floor.width + x], { type: TileType.Floor, visible: true, explored: true, steam: 0, ward: 0, ajar: false });
  hero.x = 6;
  hero.y = 7;
  const foe = createEnemyFromTemplate('rat', 'foe', 10, 7);
  floor.enemies.push(foe);
  floor.tiles[7 * floor.width + 8].type = between;
  hero.inventory.push(createItemFromTemplate('throwing_knife', 'knife'));
  return { eng, floor, foe };
}

describe('shots and cover', () => {
  for (const t of [TileType.Crate, TileType.Pillar, TileType.Statue]) {
    it(`a ${TileType[t] ?? t} leaves the foe in sight but out of reach, and Quick Throw does not offer it`, () => {
      const { eng, floor } = scene(t);
      expect(hasLineOfSight(floor, 6, 7, 10, 7)).toBe(true);
      expect(shotReaches(floor, 6, 7, 10, 7)).toBe(false);
      expect(eng.getQuickThrowOption()).toBeNull();
    });
  }

  it('open floor and iron bars let the shot through', () => {
    for (const t of [TileType.Floor, TileType.IronBars]) {
      const { eng, floor, foe } = scene(t);
      expect(shotReaches(floor, 6, 7, 10, 7)).toBe(true);
      expect(eng.getQuickThrowOption()?.enemy.id).toBe(foe.id);
    }
  });
});
