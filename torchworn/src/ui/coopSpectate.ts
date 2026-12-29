import type { CoopGameState, CoopHero } from '../core/coopTypes';

/** Only choose from the server-filtered view. A fallen competitive player follows their own team. */
export function watchableHeroes(state: CoopGameState, viewerId: string): CoopHero[] {
  const viewer = state.heroes[viewerId];
  return state.heroOrder
    .map((id) => state.heroes[id])
    .filter((hero): hero is CoopHero => Boolean(hero && !hero.dead && !hero.eliminated))
    .filter((hero) => !state.match || !viewer || (hero.team ?? 0) === (viewer.team ?? 0));
}

/** #85: the hero this player's commands move: an absent teammate's while leading them, otherwise their own. */
export function controlledHeroId(state: CoopGameState | null | undefined, playerId: string): string {
  if (!state || state.match) return playerId;
  return state.heroOrder.find((id) => state.heroes[id]?.pilotedBy === playerId && !state.heroes[id].connected && !state.heroes[id].dead) ?? playerId;
}

/** The controlled hero keeps its own view; spectators follow a living permitted hero if one exists. */
export function coopViewId(state: CoopGameState, viewerId: string, selectedId?: string | null): string | null {
  viewerId = controlledHeroId(state, viewerId);
  const viewer = state.heroes[viewerId];
  if (viewer && !viewer.dead && !viewer.eliminated) return viewerId;
  const options = watchableHeroes(state, viewerId);
  return options.find((hero) => hero.id === selectedId)?.id ?? options[0]?.id ?? viewer?.id ?? null;
}

export function mayControlCoop(state: CoopGameState, viewerId: string): boolean {
  const hero = state.heroes[controlledHeroId(state, viewerId)];
  return Boolean(hero && !hero.dead && !hero.eliminated);
}

/** #87: Smoothly cycle between living permitted heroes (forward or backward). */
export function cycleSpectateTarget(
  state: CoopGameState,
  viewerId: string,
  currentSelectedId: string | null | undefined,
  dir: 1 | -1 = 1
): string | null {
  const options = watchableHeroes(state, viewerId);
  if (options.length === 0) return null;
  const cur = coopViewId(state, viewerId, currentSelectedId);
  const idx = options.findIndex((h) => h.id === cur);
  if (idx < 0) return options[0].id;
  const next = (idx + dir + options.length) % options.length;
  return options[next].id;
}

export interface SpectatorDamageRow {
  heroId: string;
  name: string;
  color: string;
  damageDealt: number;
  healingGiven: number;
  kills: number;
  damageTaken: number;
  assists: number;
  pctDamage: number;
}

/** #87: Live damage & support breakdown for spectators. */
export function spectatorDamageBreakdown(state: CoopGameState): SpectatorDamageRow[] {
  const rows = state.heroOrder
    .map((id) => state.heroes[id])
    .filter((h): h is CoopHero => Boolean(h))
    .map((h) => {
      const c = state.contributions?.[h.id];
      const ms = state.match?.stats?.[h.id];
      const damageDealt = c?.damageDealt ?? ms?.damageToRivals ?? h.damageDealt ?? 0;
      const healingGiven = c?.healingGiven ?? ms?.healing ?? 0;
      const kills = c?.kills ?? (ms ? ms.rivalsDefeated + ms.monstersDefeated : h.kills ?? 0);
      const damageTaken = ms?.damageTaken ?? h.damageTaken ?? 0;
      const assists = c?.assists ?? ms?.rescues ?? 0;
      return {
        heroId: h.id,
        name: h.playerName,
        color: h.color,
        damageDealt,
        healingGiven,
        kills,
        damageTaken,
        assists,
        pctDamage: 0,
      };
    });
  const totalDmg = rows.reduce((s, r) => s + r.damageDealt, 0);
  return rows
    .map((r) => ({ ...r, pctDamage: totalDmg > 0 ? Math.round((r.damageDealt / totalDmg) * 100) : 0 }))
    .sort((a, b) => b.damageDealt - a.damageDealt);
}
