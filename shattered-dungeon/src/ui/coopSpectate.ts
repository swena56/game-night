import type { CoopGameState, CoopHero } from '../core/coopTypes';

/** Only choose from the server-filtered view. A fallen competitive player follows their own team. */
export function watchableHeroes(state: CoopGameState, viewerId: string): CoopHero[] {
  const viewer = state.heroes[viewerId];
  return state.heroOrder
    .map((id) => state.heroes[id])
    .filter((hero): hero is CoopHero => Boolean(hero && !hero.dead && !hero.eliminated))
    .filter((hero) => !state.match || !viewer || (hero.team ?? 0) === (viewer.team ?? 0));
}

/** The controlled hero keeps its own view; spectators follow a living permitted hero if one exists. */
export function coopViewId(state: CoopGameState, viewerId: string, selectedId?: string | null): string | null {
  const viewer = state.heroes[viewerId];
  if (viewer && !viewer.dead && !viewer.eliminated) return viewerId;
  const options = watchableHeroes(state, viewerId);
  return options.find((hero) => hero.id === selectedId)?.id ?? options[0]?.id ?? viewer?.id ?? null;
}

export function mayControlCoop(state: CoopGameState, viewerId: string): boolean {
  const hero = state.heroes[viewerId];
  return Boolean(hero && !hero.dead && !hero.eliminated);
}
