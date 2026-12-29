/**
 * The deeper floors do things. Rarely, and never the same floor over and over: a door you shut is standing open, a body
 * you left is gone, a lamp you lit is out, every creature in sight stops and looks the same way.
 *
 * What sets these apart from a frightened mind's inventions (psyche.ts) is that they are true. Each one really happens
 * to the floor, a hero is told only what can be seen or checked, and none of it costs anything or helps anyone hunt.
 * Regions 2 to 5 each add one kind to those above them, and only the last two may do it twice on a floor.
 *
 * Decided by the floor's seed and how long the heroes have been on it, so a replay is haunted in the same places.
 */
import type { WorksCtx } from './regionMechanics';
import { BIOMES, REGION_IDS } from './biomes';
import { chebyshev, getTile } from './fov';
import { hashSeed } from './rng';
import { applyStatus, hasStatus } from './status';
import { compass } from './darkOmens';
import { TileType, type DungeonFloor } from './types';

export type DisturbanceId = 'body' | 'lamp' | 'door' | 'hush';

export interface DisturbanceLog {
  /** World turns spent on the floor. */
  t: number;
  done: DisturbanceId[];
}

/** Turns on a floor before anything stirs, and between one and the next. */
export const FIRST_AFTER = 45;
export const APART = 110;

/** Which kinds a depth can have, oldest first. */
export function disturbancesAt(depth: number): DisturbanceId[] {
  return (['body', 'lamp', 'door', 'hush'] as const).filter((_, i) => depth > 5 * (i + 1));
}

const allowed = (depth: number) => (depth > 15 ? 2 : depth > 5 ? 1 : 0);

type Act = (ctx: WorksCtx) => string | null;

const hidden = (f: DungeonFloor, x: number, y: number) => !getTile(f, x, y)?.visible;
const fighting = (ctx: WorksCtx) => ctx.floor.enemies.some((e) => e.hp > 0 && !e.isAlly && e.aiState === 'hunting' && ctx.heroes.some((h) => chebyshev(h.x, h.y, e.x, e.y) <= 9));

const ACTS: Record<DisturbanceId, Act> = {
  body: ({ floor }) => {
    const c = floor.carrion?.find((o) => hidden(floor, o.x, o.y));
    if (!c) return null;
    floor.carrion = floor.carrion!.filter((o) => o !== c);
    return '🩶 Behind you, something you killed is no longer lying where it fell. Nothing dragged it.';
  },
  lamp: ({ floor, heroes }) => {
    const h = heroes[0];
    const s = floor.sconces?.find((o) => o.lit && !o.vigil && floor.rooms[o.roomId]?.kind !== 'boss' && hidden(floor, o.fx, o.fy) && chebyshev(h.x, h.y, o.fx, o.fy) > 6 && !floor.rituals?.some((r) => r.roomId === o.roomId && !r.done) && !floor.questNpc?.kindleIds?.includes(o.id));
    if (!s) return null;
    s.lit = false;
    return `🩶 To the ${compass(s.fx - h.x, s.fy - h.y)}, a lamp you left burning goes out. There was no draught.`;
  },
  door: ({ floor, heroes }) => {
    const h = heroes[0];
    for (let y = Math.max(1, h.y - 14); y < Math.min(floor.height - 1, h.y + 15); y++) {
      for (let x = Math.max(1, h.x - 14); x < Math.min(floor.width - 1, h.x + 15); x++) {
        const c = getTile(floor, x, y)!;
        if (c.type !== TileType.DoorClosed || !c.explored || c.visible || c.latched || chebyshev(h.x, h.y, x, y) < 5) continue;
        c.type = TileType.DoorOpen;
        return `🩶 To the ${compass(x - h.x, y - h.y)}, a door you had passed is standing open. You didn't hear the hinge.`;
      }
    }
    return null;
  },
  hush: ({ floor }) => {
    const calm = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && !e.isBoss && e.kind !== 'hollow' && e.aiState === 'wandering' && !hidden(floor, e.x, e.y));
    if (calm.length < 2) return null;
    for (const e of calm) if (!hasStatus(e.statuses, 'paralysis')) applyStatus(e.statuses, 'paralysis', 2, 1, 'the hush');
    return '🩶 Every creature in sight stops where it is and turns its head the same way: toward the stairs. Then they go on.';
  },
};

/** Once a world turn, beside the region's own mechanic. Returns whether what is seen may have changed. */
export function tickDisturbances(ctx: WorksCtx): boolean {
  const { floor } = ctx;
  if (floor.plainSenses || !ctx.heroes.length || floor.depth % 5 === 0) return false;
  const log = (floor.odd ??= { t: 0, done: [] });
  if (log.t++ === 0 && floor.depth > 1 && floor.depth % 5 === 1) {
    // the first floor of a region: what gave it away on the stairs
    const sign = BIOMES[REGION_IDS[REGION_IDS.indexOf(floor.region) - 1]]?.border?.sign;
    if (sign) ctx.log(`🪧 ${sign}`, 'info');
  }
  const kinds = disturbancesAt(floor.depth).filter((k) => !log.done.includes(k));
  if (!kinds.length || log.done.length >= allowed(floor.depth)) return false;
  const seed = hashSeed(`${floor.seed}:${floor.depth}:odd:${log.done.length}`) >>> 0;
  const due = (log.done.length ? APART * (log.done.length + 1) : FIRST_AFTER) + (seed % 60);
  // tried now and then once it is due, and only while nothing is after anybody
  if (log.t < due || (log.t - due) % 6 !== 0 || fighting(ctx)) return false;
  for (let i = 0; i < kinds.length; i++) {
    const k = kinds[(seed + i) % kinds.length];
    const said = ACTS[k](ctx);
    if (!said) continue;
    log.done.push(k);
    ctx.log(said, 'info');
    ctx.events.emit({ type: 'region_fx', kind: 'odd', x: ctx.heroes[0].x, y: ctx.heroes[0].y });
    return true;
  }
  return false;
}
