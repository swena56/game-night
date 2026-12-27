/**
 * Living dungeon: how a foe comes to know a hero is there, and what it does when it loses them.
 *
 *   unaware        asleep, on patrol, or about its own business
 *   suspicious     it caught something at the edge of its senses; one more look settles it
 *   investigating  on its way to a sound or a light
 *   engaged        it knows where you are (or just did)
 *   searching      it reached the last place it was sure of, and is looking round in its own way (senses.ts)
 *   disengaged     it gave up and is going back to its territory
 *
 * The state is read off the fields ai.ts already works with (aiState, target, search), so nothing can disagree.
 * No random draws, and nothing moves unless a turn does. Bosses, The Hollow and competitive matches don't use this.
 */
import { DIRS_8, TileType, type DungeonFloor, type Enemy, type Hero } from './types';
import { chebyshev, getTile, isPassable } from './fov';
import type { EventBus } from './events';
import { sensesOf, vigilance } from './senses';

export type AwarenessState = 'unaware' | 'suspicious' | 'investigating' | 'engaged' | 'searching' | 'disengaged';

/** What the mark over a foe's head says: spotted you, gave up, caught something, or turned over in its sleep. */
export type AlertCue = 'alert' | 'lost' | 'suspicious' | 'stirs';

export const AWARENESS_INFO: Record<AwarenessState, { icon: string; label: string }> = {
  unaware: { icon: '🚶', label: 'Unaware of you' },
  suspicious: { icon: '❔', label: 'Suspicious: it noticed something' },
  investigating: { icon: '❓', label: 'Investigating a disturbance' },
  engaged: { icon: '🎯', label: 'Hunting — closing distance' },
  searching: { icon: '🔎', label: 'Searching: it lost sight of you' },
  disengaged: { icon: '↩️', label: 'Gave up, heading back to its territory' },
};

export function awarenessState(e: Enemy): AwarenessState {
  if (e.aiState === 'hunting' || e.aiState === 'fleeing') return 'engaged';
  if (e.aiState === 'investigating') return e.search?.arrived ? 'searching' : 'investigating';
  if (e.goingHome) return 'disengaged';
  return (e.awareness ?? 0) > 0 ? 'suspicious' : 'unaware';
}

/** Awareness lost each turn with nothing to back it up. */
export const FADE = 20;
/** Turns hunting blind before a foe that can't reach its prey starts to search instead. */
export const BLIND_LIMIT = 12;

/** Remember where a foe lives, the first time it takes a turn. */
export function settleIn(e: Enemy): void {
  if (e.homeX !== undefined) return;
  e.homeX = e.x;
  e.homeY = e.y;
  if (e.aiState === 'sleeping') e.homeRest = true;
}

/**
 * Turn a glimpse into knowledge. `seen`: this turn it could make the hero out, `dist` tiles away, with `range` the
 * farthest it could have and `sureShare` how much of that it needs no second look for (senses.ts vigilance). Returns whether it is now sure. A foe already on the hunt, or searching, needs no convincing.
 */
export function notice(e: Enemy, seen: boolean, dist: number, range: number, sureShare: number, events: EventBus): boolean {
  if (e.aiState === 'hunting' || e.aiState === 'fleeing') {
    if (seen) e.awareness = 100;
    return seen;
  }
  const before = e.awareness ?? 0;
  if (!seen) {
    if (before > 0 && e.aiState !== 'investigating') {
      if (before > FADE) e.awareness = before - FADE;
      else delete e.awareness;
    }
    return false;
  }
  const sure = dist <= Math.max(2, Math.floor(range * sureShare)) || e.search?.arrived;
  e.awareness = Math.min(100, before + (sure ? 100 : 50));
  if (e.awareness >= 100) return true;
  events.emit({ type: 'enemy_alert', enemyId: e.id, state: e.aiState === 'sleeping' ? 'stirs' : 'suspicious', x: e.x, y: e.y });
  return false;
}

/** Note which way the prey is moving while it is in sight. Call before writing the new target. */
export function trackHeading(e: Enemy, hero: Hero): void {
  e.lostFor = undefined;
  if (e.targetX === null || e.targetY === null || (e.targetX === hero.x && e.targetY === hero.y)) return;
  if (chebyshev(e.targetX, e.targetY, hero.x, hero.y) > 2) return; // it was looking somewhere else
  e.headX = Math.sign(hero.x - e.targetX);
  e.headY = Math.sign(hero.y - e.targetY);
}

const walkable = (floor: DungeonFloor, x: number, y: number): boolean => {
  const c = getTile(floor, x, y);
  return Boolean(c && isPassable(c.type) && c.fire <= 0 && c.toxicGas <= 0.35 && c.type !== TileType.Lava && c.type !== TileType.TrapRevealed);
};

/** Walk from (x, y) along (dx, dy) while the ground allows, up to n tiles. */
function along(floor: DungeonFloor, x: number, y: number, dx: number, dy: number, n: number): { x: number; y: number } {
  let at = { x, y };
  for (let i = 0; i < n && walkable(floor, at.x + dx, at.y + dy); i++) at = { x: at.x + dx, y: at.y + dy };
  return at;
}

const isDoorway = (t: TileType | undefined) => t === TileType.DoorOpen || t === TileType.DoorClosed;

/** Doorways within `r` tiles of (x, y), nearest first. */
function doorsNear(floor: DungeonFloor, x: number, y: number, r: number): { x: number; y: number }[] {
  const out: { x: number; y: number; d: number }[] = [];
  for (let ty = y - r; ty <= y + r; ty++) {
    for (let tx = x - r; tx <= x + r; tx++) {
      if (isDoorway(getTile(floor, tx, ty)?.type)) out.push({ x: tx, y: ty, d: chebyshev(x, y, tx, ty) });
    }
  }
  return out.sort((a, b) => a.d - b.d || a.y - b.y || a.x - b.x);
}

/** The next tile worth looking at, by the creature's own way of searching. Null: stay put and listen. */
function nextLook(e: Enemy, floor: DungeonFloor): { x: number; y: number } | null {
  const s = e.search!;
  switch (sensesOf(e.kind).tracking) {
    case 'scent': {
      // the freshest tile of the trail within a couple of steps; it can smell no further than that
      const trail = floor.scent ?? [];
      for (let i = trail.length - 1; i >= 0; i--) {
        const x = trail[i] % floor.width;
        const y = (trail[i] - x) / floor.width;
        const d = chebyshev(x, y, e.x, e.y);
        if (d === 0) return null; // nothing fresher than where it stands
        if (d <= 3 && walkable(floor, x, y)) {
          s.left = Math.max(s.left, 4); // a trail that leads on keeps it going; the trail itself is only so long
          return { x, y };
        }
      }
      return null;
    }
    case 'cunning': {
      if (s.step === 0 && (e.headX || e.headY)) {
        const p = along(floor, s.x, s.y, e.headX ?? 0, e.headY ?? 0, 5);
        if (p.x !== e.x || p.y !== e.y) return p;
      }
      const doors = doorsNear(floor, s.x, s.y, 7).filter((d) => d.x !== e.x || d.y !== e.y);
      return doors[(s.step + (e.headX || e.headY ? 0 : 1)) % Math.max(1, doors.length)] ?? null;
    }
    case 'restless': {
      const d = DIRS_8[(s.step * 3 + s.x + s.y) % 8];
      const p = along(floor, s.x, s.y, d.dx, d.dy, 3);
      return p.x === e.x && p.y === e.y ? null : p;
    }
    default:
      return null;
  }
}

/** Give up: forget the prey and turn for home. The next blow from the dark is a surprise again. */
export function disengage(e: Enemy, events: EventBus): void {
  e.aiState = 'wandering';
  e.targetX = null;
  e.targetY = null;
  delete e.search;
  delete e.lostFor;
  delete e.headX;
  delete e.headY;
  delete e.awareness;
  e.alerted = false;
  if (e.patrol?.length) delete e.goingHome;
  else e.goingHome = true;
  events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'lost', x: e.x, y: e.y });
}

/** A hunter has reached the last place it saw its prey, or can't get there: from here on it searches. */
export function beginSearch(e: Enemy, floor: DungeonFloor, events: EventBus): void {
  const patience = sensesOf(e.kind).patience + vigilance(floor.region).patience;
  const x = e.targetX ?? e.x;
  const y = e.targetY ?? e.y;
  e.aiState = 'investigating';
  e.lostFor = undefined;
  // a noise alone earns half the patience of someone it saw
  e.search = { left: e.search && !e.search.arrived ? Math.ceil(patience / 2) : patience, x, y, step: 0, arrived: true };
  events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'suspicious', x: e.x, y: e.y });
}

/**
 * One turn of looking, for a foe that doesn't see its prey. Returns false when it is time to give up. Sets the target
 * tile to walk to; a target of null means it stands and listens this turn.
 */
export function searchTurn(e: Enemy, floor: DungeonFloor): boolean {
  const s = e.search;
  if (!s || --s.left <= 0) return false;
  if (!s.arrived) return true;
  if (e.targetX !== null && e.targetY !== null && (e.targetX !== e.x || e.targetY !== e.y)) return true;
  const p = nextLook(e, floor);
  s.step++;
  e.targetX = p?.x ?? null;
  e.targetY = p?.y ?? null;
  return true;
}

/** Quiet turns at home before a creature that was resting settles down again. */
export const REST_AFTER = 12;

/** A calm foe's turn at home: back to its post, then in time back to rest. Returns the tile to walk to, or null. */
export function homeward(e: Enemy): { x: number; y: number } | null {
  if (e.homeX === undefined || e.homeY === undefined) return null;
  if (e.goingHome) {
    if (chebyshev(e.x, e.y, e.homeX, e.homeY) > 1) return { x: e.homeX, y: e.homeY };
    e.goingHome = undefined;
    if (e.homeRest) e.restIn = REST_AFTER;
    return null;
  }
  if (e.restIn !== undefined && !e.awareness) {
    if (--e.restIn <= 0) {
      e.restIn = undefined;
      e.aiState = 'sleeping';
      e.alerted = false;
    }
  }
  return null;
}
