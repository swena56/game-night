import { hostile, isPvp } from '../core/competitive';
import { getTile } from '../core/fov';
import type { CoopGameState, CoopHero } from '../core/coopTypes';

/** Only use the viewer-filtered state received from the server; never reconstruct hidden rivals. */
export function visibleAimRivals(state: CoopGameState | null, viewerId: string): CoopHero[] {
  if (!state || !isPvp(state)) return [];
  const viewer = state.heroes[viewerId];
  const floor = state.floors[state.currentDepth];
  if (!viewer || !floor) return [];
  return state.heroOrder.map((id) => state.heroes[id]).filter((hero): hero is CoopHero =>
    Boolean(hero && !hero.dead && !hero.downed && !hero.eliminated && hostile(state, viewer, hero) && getTile(floor, hero.x, hero.y)?.visible)
  );
}
