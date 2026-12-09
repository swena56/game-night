import { chebyshev } from '../fov';
import { applyStatus } from '../status';
import type { EventBus } from '../events';
import type { DungeonFloor, Hero } from '../types';

/** Turns of invisibility a Smoke Bomb gives the thrower, and of blindness for foes caught in the smoke. */
export const SMOKE_HIDE_TURNS = 5;
export const SMOKE_BLIND_TURNS = 3;

/**
 * Smoke Bomb, shared by the solo and co-op engines (#2760: "should help you run away"). Before, it hid you but every
 * chasing foe kept your last tile as its target and walked straight onto you, the blindness it dealt did nothing,
 * and in co-op it was thrown like a rock. Now:
 *  - the thrower is invisible for SMOKE_HIDE_TURNS;
 *  - foes within 2 of the burst or of the thrower are blinded (blind foes can't see anyone, see ai.ts);
 *  - every foe hunting the thrower loses the trail: thrown away from you it draws them to the burst (a decoy);
 *    thrown at your feet they just lose you and wander.
 * Returns how many foes lost the trail.
 */
export function burstSmoke(floor: DungeonFloor, hero: Hero, landX: number, landY: number, events: EventBus): number {
  applyStatus(hero.statuses, 'invisibility', SMOKE_HIDE_TURNS, 1, 'smoke bomb');
  events.emit({ type: 'explosion', x: landX, y: landY, radius: 2, color: '#94a3b8' });
  if (chebyshev(landX, landY, hero.x, hero.y) > 1) events.emit({ type: 'explosion', x: hero.x, y: hero.y, radius: 1, color: '#94a3b8' });
  const decoy = chebyshev(landX, landY, hero.x, hero.y) >= 3;
  let lost = 0;
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly) continue;
    if (chebyshev(e.x, e.y, landX, landY) <= 2 || chebyshev(e.x, e.y, hero.x, hero.y) <= 2) {
      applyStatus(e.statuses, 'blindness', SMOKE_BLIND_TURNS, 1, 'smoke bomb');
    }
    const onTrail = e.aiState === 'hunting' || e.aiState === 'investigating';
    if (!onTrail || chebyshev(e.x, e.y, hero.x, hero.y) > 10) continue;
    lost++;
    if (decoy) {
      e.aiState = 'investigating';
      e.targetX = landX;
      e.targetY = landY;
    } else {
      e.aiState = 'wandering';
      e.targetX = null;
      e.targetY = null;
    }
    events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'lost', x: e.x, y: e.y });
  }
  return lost;
}
