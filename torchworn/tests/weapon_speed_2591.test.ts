import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { getHeroAttackDelay } from '../src/core/combat';
import { weaponSpeedPreview } from '../src/ui/weaponSpeed';

describe('weapon timing comparison (#2591)', () => {
  it('uses the actual attack cost including a weapon strength penalty', () => {
    const hero = new GameEngine({ seed: 'TIMING', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 }).state.hero;
    hero.strength = 5;
    const weapon = { ...createItemFromTemplate('worn_shortsword', 'candidate'), delayMod: 1.5 };
    const preview = weaponSpeedPreview(hero, weapon, []);
    expect(preview.current).toBe(getHeroAttackDelay(hero));
    expect(preview.candidate).toBe(getHeroAttackDelay({ ...hero, equipment: { ...hero.equipment, weapon } }));
    expect(preview.candidate).toBeGreaterThan(1.5);
    expect(preview.hasAdjacentEnemy).toBe(false);
  });

  it('only warns for visible adjacent hostile foes whose attack timing permits two attacks', () => {
    const hero = new GameEngine({ seed: 'TIMING', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 }).state.hero;
    const weapon = { ...createItemFromTemplate('worn_shortsword', 'candidate'), delayMod: 1.5 };
    const enemy = createEnemyFromTemplate('gnoll', 'foe', hero.x + 1, hero.y, 'normal');
    enemy.attackDelay = 1;
    expect(weaponSpeedPreview(hero, weapon, [enemy]).mayActTwice).toBe(true);
    enemy.attackDelay = 2;
    expect(weaponSpeedPreview(hero, weapon, [enemy]).mayActTwice).toBe(false);
    enemy.x += 2;
    expect(weaponSpeedPreview(hero, weapon, [enemy]).hasAdjacentEnemy).toBe(false);
  });
});
