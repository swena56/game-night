/**
 * How hard the music plays for what the hero can see. It used to play a guardian's music for anything at all in view, a
 * sleeping rat or a friend included, so a guardian could never sound like one.
 */
import { getTile } from '../core/fov';
import type { DungeonFloor, EnemyKind } from '../core/types';
import type { CombatIntensityTier } from './types';

export interface FightMusic {
  tier: CombatIntensityTier;
  /** The guardian being fought, and its stage: whose theme this is. */
  guardian: EnemyKind | null;
  stage: 1 | 2 | 3;
}

export const CALM_MUSIC: FightMusic = { tier: 'ambient', guardian: null, stage: 1 };

/** `was` is the last answer: a guardian that blinks behind a pillar keeps its music until it falls or the hero leaves the floor. */
export function fightMusic(floor: DungeonFloor, was: FightMusic = CALM_MUSIC): FightMusic {
  let best: FightMusic = CALM_MUSIC;
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly || e.aiState === 'sleeping') continue;
    const seen = Boolean(getTile(floor, e.x, e.y)?.visible);
    if (e.isBoss && (seen || was.guardian === e.kind)) return { tier: 'boss', guardian: e.kind, stage: e.bossPhase ?? 1 };
    if (!seen) continue;
    if (e.isElite) best = { tier: 'elite', guardian: null, stage: 1 };
    else if (best.tier === 'ambient') best = { tier: 'skirmish', guardian: null, stage: 1 };
  }
  return best;
}
