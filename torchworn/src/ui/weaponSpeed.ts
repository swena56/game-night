import { getHeroAttackDelay } from '../core/combat';
import { getAttackDelayMultiplier } from '../core/status';
import type { Enemy, Hero, Item } from '../core/types';

/** Compare actual hero delays, including strength, equipment and status modifiers. */
export function weaponSpeedPreview(hero: Hero, weapon: Item, visibleEnemies: Enemy[]) {
  const current = getHeroAttackDelay(hero);
  const candidate = getHeroAttackDelay({ ...hero, equipment: { ...hero.equipment, weapon } });
  const adjacent = visibleEnemies.filter((enemy) => !enemy.isAlly && enemy.hp > 0 && Math.max(Math.abs(enemy.x - hero.x), Math.abs(enemy.y - hero.y)) <= 1);
  // With an already scheduled enemy action, an interval longer than its attack delay can contain two attacks.
  // Timing and enemy behavior still determine whether it actually attacks twice.
  const mayActTwice = adjacent.some((enemy) => candidate > enemy.attackDelay * getAttackDelayMultiplier(enemy.statuses) + 1e-6);
  return { current, candidate, hasAdjacentEnemy: adjacent.length > 0, mayActTwice };
}
