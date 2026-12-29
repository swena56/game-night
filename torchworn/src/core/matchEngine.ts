/** Phase 6: the engine a room runs — one shared dungeon (co-op and most competitive modes) or a race of copies. */
import { CoopEngine, isNewerCoopSave, type CoopRosterEntry } from './coopEngine';
import { modeOf } from './competitive';
import type { CoopGameState, CoopRoomSettings } from './coopTypes';
import { HuntEngine } from './hunt';
import { RaceEngine } from './race';

export type MatchEngine = CoopEngine | RaceEngine | HuntEngine;

export function createEngine(code: string, settings: CoopRoomSettings, roster: CoopRosterEntry[]): MatchEngine {
  const mode = modeOf(settings);
  if (mode === 'race') return new RaceEngine(code, settings, roster);
  if (mode === 'hollow_hunt') return new HuntEngine(code, settings, roster);
  return new CoopEngine(code, settings, roster);
}

export function engineFromState(saved: CoopGameState): MatchEngine {
  if (isNewerCoopSave(saved)) throw new Error(`Save is from a newer version (${saved.version}).`);
  if (saved.raceLanes) return RaceEngine.fromState(saved);
  if (saved.huntDepths) return HuntEngine.fromState(saved);
  return CoopEngine.fromState(saved);
}
