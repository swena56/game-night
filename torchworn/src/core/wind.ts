import { BIOMES, REGION_IDS } from './biomes';
import { hasRelic } from './relics';
import { hashSeed } from './rng';
import type { DungeonFloor, Hero, RegionId } from './types';

/** TODO #12: subterranean regions whose passages draw wind. */
export const WIND_REGIONS: ReadonlySet<RegionId> = new Set<RegionId>(REGION_IDS.filter((r) => BIOMES[r].windy));
/** A gust lasts this many turns. */
export const GUST_TURNS = 4;
/** About one turn in this many starts a gust (seeded from the floor and turn, so the combat rng is untouched). */
export const GUST_ODDS = 60;

/**
 * Each turn in a wind region: a gust may start (it snuffs every lit sconce not shielded by the Glass Lantern's glass)
 * and keeps the torch of the hero, or of everyone in a party, a tile dimmer while it blows. Returns nothing; sets hero.gusting for the view.
 */
export function tickWind(who: Hero | readonly Hero[], floor: DungeonFloor, turn: number, log: (text: string, tone?: 'info' | 'positive' | 'danger') => void): void {
  const heroes: readonly Hero[] = Array.isArray(who) ? who : [who as Hero];
  if (!WIND_REGIONS.has(floor.region)) {
    for (const h of heroes) h.gusting = false;
    floor.gustTurns = 0;
    return;
  }
  if ((floor.gustTurns ?? 0) > 0) {
    floor.gustTurns = (floor.gustTurns ?? 0) - 1;
  } else if (hashSeed(`${floor.seed}|gust|${turn}`) % GUST_ODDS === 0) {
    floor.gustTurns = GUST_TURNS;
    const shielded = heroes.some((h) => hasRelic(h, 'glass_lantern'));
    let snuffed = 0;
    for (const s of floor.sconces ?? []) {
      if (s.lit && !shielded) {
        s.lit = false;
        snuffed++;
      }
    }
    log(`🌬️ A cold gust rolls down the passage: ${heroes.length > 1 ? 'every torch' : 'your torch'} dims${snuffed ? ` and ${snuffed} sconce${snuffed === 1 ? '' : 's'} gutter out` : ''}.`, 'info');
  }
  for (const h of heroes) h.gusting = (floor.gustTurns ?? 0) > 0;
}
