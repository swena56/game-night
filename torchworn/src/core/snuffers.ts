/**
 * Reactive dungeon: foes that fight you for the light.
 *
 * A few light-shy creatures with hands know what a lit sconce is worth to someone whose own flame is low. While they
 * hunt you and you aren't carrying a Bright torch, one that can reach a lit sconce near you goes and pinches it out,
 * once. Lighting it again takes you a turn and steadies you (sanity.ts), so the light in a room is worth holding, worth
 * defending, and a place to know a foe is going. Fire, lava, hearths and your own torch are out of their reach.
 *
 * No random draws. Bosses, competitive matches, ritual rooms and lamps a quest or a vigil needs are left alone.
 */
import { type DungeonFloor, type Enemy, type EnemyKind, type Hero, type SconceData } from './types';
import { chebyshev, hasLineOfSight } from './fov';
import { effectiveStance } from './light';

export const SNUFFERS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['thief', 'shade_duelist', 'succubus', 'necromancer', 'cultist_acolyte']);
/** How far it will go for a flame, and how near the flame must be to the hero to matter. */
export const SNUFF_REACH = 5;

/** The lit sconce this foe would go and put out, or null. Needs the hero a few steps off: nobody turns their back on a blade. */
export function sconceToSnuff(e: Enemy, floor: DungeonFloor, hero: Hero): SconceData | null {
  if (!SNUFFERS.has(e.kind) || e.snuffedOne || floor.plainSenses || e.isElite || e.isBoss) return null;
  if (e.aiState !== 'hunting' && e.aiState !== 'investigating') return null;
  if (effectiveStance(hero) === 'bright' || chebyshev(e.x, e.y, hero.x, hero.y) < 3) return null;
  let best: SconceData | null = null;
  let bestD = SNUFF_REACH + 1;
  for (const s of floor.sconces ?? []) {
    if (!s.lit || s.vigil || floor.rooms[s.roomId]?.kind === 'boss') continue;
    if (floor.rituals?.some((r) => r.roomId === s.roomId && !r.done) || floor.questNpc?.kindleIds?.includes(s.id)) continue;
    const d = chebyshev(e.x, e.y, s.fx, s.fy);
    if (d >= bestD || chebyshev(hero.x, hero.y, s.fx, s.fy) > SNUFF_REACH || chebyshev(hero.x, hero.y, s.fx, s.fy) < 2) continue;
    if (!hasLineOfSight(floor, e.x, e.y, s.fx, s.fy, SNUFF_REACH)) continue;
    best = s;
    bestD = d;
  }
  return best;
}
