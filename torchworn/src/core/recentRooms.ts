/**
 * Rooms the player walked into on their last runs come up less on the next one (TW-935). There are five or so templates,
 * situations and regional rooms to a region, so without this two runs in a row are bound to share some.
 *
 * The engine never reads the archive: the page puts the list in the run's settings (`GameConfig.recentRooms`), so a floor
 * still follows from its settings alone. With no list every draw is what it always was. Daily, weekly and party runs
 * have none; a run played again from a code or a record carries the list it was first built with (roomCode.ts).
 */
import { hashSeed } from './rng';
import type { DungeonFloor, GameState } from './types';

/** How many earlier runs count as recent. */
export const RECENT_RUNS = 2;
/** The share of floors on which a recent room waits behind the others. Not all of them: a pool of one would repeat. */
export const RECENT_REST = 0.75;

const waits = (id: string, floorSeed: number): boolean => hashSeed(`${floorSeed}:recent:${id}`) % 1000 < RECENT_REST * 1000;

/** The same rooms in the same order, with those met lately last. It draws nothing from the caller's stream. */
export function freshFirst<T extends { id: string }>(defs: readonly T[], recent: readonly string[] | undefined, floorSeed: number): T[] {
  if (!recent?.length) return [...defs];
  const old = (d: T) => recent.includes(d.id) && waits(d.id, floorSeed);
  return [...defs.filter((d) => !old(d)), ...defs.filter(old)];
}

/** The pool without those met lately, or all of it when nothing else is left. */
export function freshPool<T extends { id: string }>(defs: readonly T[], recent: readonly string[] | undefined, floorSeed: number): T[] {
  const fresh = recent?.length ? defs.filter((d) => !(recent.includes(d.id) && waits(d.id, floorSeed))) : [];
  return fresh.length ? fresh : [...defs];
}

/** The set rooms of one floor: what they are, and which room each is in. */
export function setRooms(floor: DungeonFloor): { id: string; roomId: number }[] {
  return [
    ...(floor.vignettes ?? []).map((v) => ({ id: v.templateId, roomId: v.roomId })),
    ...(floor.situation ? [{ id: floor.situation.id, roomId: floor.situation.roomId }] : []),
    ...(floor.strange ? [{ id: floor.strange.id, roomId: floor.strange.roomId }] : []),
    ...(floor.stories ?? []).filter((s) => s.room).map((s) => ({ id: s.id, roomId: s.roomId })),
  ];
}

/** Set rooms whose inside the player saw, over the whole run. A glimpse through the door is not enough: half of it. */
export function roomsMet(state: Pick<GameState, 'floors'>): string[] {
  const met = new Set<string>();
  for (const f of Object.values(state.floors)) {
    const rooms = setRooms(f);
    if (!rooms.length) continue;
    for (const r of rooms) {
      const inside = f.tiles.filter((t) => t.roomId === r.roomId);
      if (inside.length && inside.filter((t) => t.explored).length * 2 >= inside.length) met.add(r.id);
    }
  }
  return [...met].sort();
}

/** What the next ordinary run is told: the rooms of the last runs on this device that kept them. Newest first in the archive. */
export function recentFrom(records: readonly { rooms?: string[]; party?: string[] }[]): string[] {
  return [...new Set(records.filter((r) => !r.party?.length && r.rooms?.length).slice(0, RECENT_RUNS).flatMap((r) => r.rooms!))].sort();
}
