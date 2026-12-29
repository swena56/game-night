/**
 * Reactive dungeon: a crack in the floor that keeps breathing toxic gas. The one hazard that doesn't pass by itself,
 * and there are several ways to be rid of it:
 *
 *   fire      the cloud flashes, and the seep burns like a lamp for a while, then is spent for good
 *   frost     ice stops it for a time
 *   cleansing a Potion of Purification seals it for good
 *   doors     gas doesn't pass a shut one
 *
 * It only breathes while a hero is near, a fixed amount a turn, against gas that thins by a fixed share: the cloud
 * grows to a few tiles and no further.
 */
import { TileType, type DungeonFloor } from './types';
import { chebyshev, getTile } from './fov';
import type { EventBus } from './events';

export interface GasSeep {
  x: number;
  y: number;
  roomId: number;
  /** Lit: burning its gas off. Iced: frozen shut. Neither: breathing. */
  state?: 'lit' | 'iced';
  /** Turns left in that state. */
  turns?: number;
}

export const SEEP_BREATH = 2;
export const SEEP_RANGE = 14;
export const SEEP_BURNS = 60;
export const SEEP_FROZEN = 25;

type Log = (text: string, tone: 'info' | 'positive' | 'danger') => void;

/** Once per world turn, before the gas moves. */
export function tickSeeps(floor: DungeonFloor, heroes: readonly { x: number; y: number }[], log: Log): void {
  if (!floor.seeps?.length) return;
  const spent = new Set<GasSeep>();
  for (const s of floor.seeps) {
    const c = getTile(floor, s.x, s.y);
    if (!c) continue;
    if (s.state === 'lit') {
      s.turns = (s.turns ?? 1) - 1;
      if (s.turns > 0) c.fire = Math.max(c.fire, 2);
      else {
        spent.add(s);
        if (c.visible) log('The burning seep gutters and goes out. There is no gas left in it.', 'info');
      }
      continue;
    }
    if (c.fire > 0) {
      s.state = 'lit';
      s.turns = SEEP_BURNS;
      c.fire = Math.max(c.fire, 2);
      if (c.visible) log('🔥 The seep catches and burns with a steady blue flame: no more gas, and light to see by.', 'positive');
      continue;
    }
    if (s.state === 'iced') {
      s.turns = (s.turns ?? 1) - 1;
      if (s.turns > 0) continue;
      s.state = undefined;
      s.turns = undefined;
      if (c.visible) log('☣️ The ice over the seep cracks, and it breathes again.', 'danger');
    }
    if (heroes.some((h) => chebyshev(h.x, h.y, s.x, s.y) <= SEEP_RANGE)) c.toxicGas = Math.min(10, c.toxicGas + SEEP_BREATH);
  }
  if (spent.size) floor.seeps = floor.seeps.filter((s) => !spent.has(s));
}

const near = (s: GasSeep, x: number, y: number, r: number) => chebyshev(s.x, s.y, x, y) <= r;

/** Frost over a seep plugs it. */
export function freezeSeeps(floor: DungeonFloor, x: number, y: number, r: number, events?: EventBus): void {
  for (const s of floor.seeps ?? []) {
    if (!near(s, x, y, r)) continue;
    s.state = 'iced';
    s.turns = SEEP_FROZEN;
    events?.emit({ type: 'ice_changed', x: s.x, y: s.y, frozen: true });
  }
}

/** Cleansing closes it for good. */
export function cleanseSeeps(floor: DungeonFloor, x: number, y: number, r: number): void {
  if (floor.seeps) floor.seeps = floor.seeps.filter((s) => !near(s, x, y, r));
}

export function describeSeep(floor: DungeonFloor, x: number, y: number): { title: string; detail: string } | null {
  const s = floor.seeps?.find((o) => o.x === x && o.y === y);
  if (!s) return null;
  if (s.state === 'lit') return { title: 'Burning Seep', detail: `Burns off its own gas, and gives light, for ${s.turns} more turns. Then it is spent.` };
  if (s.state === 'iced') return { title: 'Frozen Seep', detail: `Ice holds the gas in for ${s.turns} more turns.` };
  return { title: 'Gas Seep', detail: 'Breathes poison for as long as you are near. Fire burns it off in a flash (stand well back), frost plugs it for a while, Purification seals it, and a shut door keeps it in.' };
}

/** Ground a seep may sit in. */
export const seepGround = (t: TileType): boolean => t === TileType.Floor;
