/** Round 2 Hearth: what a new run (or a co-op room the player hosts) draws on, read from storage. */
import { unlocksFor } from '../core/hearth';
import type { GameConfig, HeroClass } from '../core/types';
import { loadHearth } from '../save/storage';

/** Config fields for a solo run. `shared`: a daily or typed-in seed, which keeps the base pools. */
export function hearthConfig(heroClass: HeroClass, shared: boolean): Partial<GameConfig> {
  const save = loadHearth();
  const u = unlocksFor(save, shared);
  return {
    unlockedBoons: u.boons,
    unlockedRelics: u.relics,
    unlockedEncounters: u.encounters,
    unlockedKits: u.kits,
    altKit: !shared && u.kits.includes(heroClass) && Boolean(save.altKits?.includes(heroClass)),
  };
}

/** The pools a co-op room hosted by this player uses. */
export function hearthPools(): { boons: string[]; relics: string[]; encounters: string[] } {
  const u = unlocksFor(loadHearth());
  return { boons: u.boons, relics: u.relics, encounters: u.encounters };
}
