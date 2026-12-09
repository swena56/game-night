/**
 * Phase 6, stage 9 — The Last Flame: darkness eats the dungeon from the edges in (spec §5).
 *
 * One ordinary generated floor with no stairs. Its hearth is the room at the floor's centre (the room whose worst
 * walk to anywhere is shortest); every tile's walking distance to the hearth is fixed at the start. The safe ring is
 * "walking distance ≤ radius", and the radius shrinks in announced steps. Every step is warned DARK_WARN_SPARE turns
 * more than the walk it asks for, so anyone who heads for the hearth when the warning sounds is safe in time: walking
 * one step toward the hearth always lowers the distance by one. Standing in the dark hurts, a little at first and
 * more each turn, so a slip costs health, not a life. Teams start in rooms about equally far from the hearth.
 */
import type { DungeonFloor } from './types';
import { isPassable } from './fov';
import { planHuntStarts, roomCentre } from './relicRush';
import type { FlameState } from './coopTypes';

type Pt = { x: number; y: number };

/** Turns of light before the first warning. */
export const FLAME_GRACE = 30;
/** A warning gives the walk it asks for plus this many turns. */
export const DARK_WARN_SPARE = 5;
/** Turns between a shrink and the next warning (the dark steps in, then holds a while). */
export const FLAME_HOLD = 14;
/** The ring stops at this radius for a while (the hearth room), then gutters out a step at a time. */
export const FLAME_MIN_RADIUS = 4;
/** Big steps from the start down to the hearth room. */
export const FLAME_STEPS = 6;
/** Darkness damage: 1 a turn, one more every this many turns in the dark, never more than DARK_MAX_BITE. */
export const DARK_RAMP_EVERY = 3;
export const DARK_MAX_BITE = 6;
/** Sight in the dark: you see only what is right around you. */
export const DARK_SIGHT = 2;

/** Walking distance (8-way, no corner cutting) from one tile over everything a hero can stand on; -1 = unreachable. */
export function walkDistances(floor: DungeonFloor, from: Pt): number[] {
  const W = floor.width;
  const dist = new Array<number>(floor.tiles.length).fill(-1);
  const pass = (k: number) => isPassable(floor.tiles[k].type, false);
  dist[from.y * W + from.x] = 0;
  const q = [from.y * W + from.x];
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    const x = c % W;
    const y = (c - x) / W;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= floor.height) continue;
      const k = ny * W + nx;
      if (dist[k] >= 0 || !pass(k)) continue;
      if (dx && dy && (!pass(y * W + nx) || !pass(ny * W + x))) continue;
      dist[k] = dist[c] + 1;
      q.push(k);
    }
  }
  return dist;
}

export interface FlamePlan {
  hearth: Pt;
  starts: Pt[];
  dist: number[];
  maxDist: number;
  width?: number;
}

/** Pick the hearth (the most central room) and fair starts around it; null when this floor cannot host a fair match. */
export function planLastFlame(floor: DungeonFloor, teamCount: number): FlamePlan | null {
  let hearth: Pt | null = null;
  let dist: number[] = [];
  let ecc = Infinity;
  const cands = floor.rooms
    .filter((r) => r.w >= 3 && r.h >= 3)
    .map((r) => roomCentre(floor, r))
    .filter((c): c is Pt => Boolean(c))
    .map((c) => {
      const d = walkDistances(floor, c);
      return { c, d, reach: d.filter((x) => x >= 0).length, far: Math.max(...d) };
    });
  // the hearth must reach (nearly) the whole floor — a sealed vault is not the centre of anything
  const most = Math.max(0, ...cands.map((k) => k.reach));
  for (const k of cands) {
    if (k.reach < most * 0.9) continue;
    if (k.far < ecc) {
      ecc = k.far;
      hearth = k.c;
      dist = k.d;
    }
  }
  if (!hearth || ecc < 16) return null;
  // starts: rooms far from the hearth and from each other, all about as far from the hearth (planHuntStarts
  // balances distance to floor.exit, so point it at the hearth for the plan)
  const exit = floor.exit;
  floor.exit = hearth;
  const starts = planHuntStarts(floor, teamCount);
  floor.exit = exit;
  if (!starts) return null;
  return { hearth, starts, dist, maxDist: ecc, width: floor.width };
}

/**
 * The radii the ring steps through: FLAME_STEPS big steps to the hearth room, then one tile at a time to -1 (all
 * dark). Fairness: the ring never rests between the teams' start distances [lo, hi] — a step that would land there
 * goes on past them all, so every start room goes dark at the same step.
 */
export function flameRadii(maxDist: number, starts?: { lo: number; hi: number }): number[] {
  const out: number[] = [];
  const drop = Math.max(1, Math.ceil((maxDist - FLAME_MIN_RADIUS) / FLAME_STEPS));
  for (let r = maxDist - drop; r > FLAME_MIN_RADIUS; r -= drop) out.push(starts && r >= starts.lo && r < starts.hi ? starts.lo - 1 : r);
  for (let r = FLAME_MIN_RADIUS; r >= -1; r--) out.push(r);
  return out.filter((r, i) => r < maxDist && (i === 0 || r < out[i - 1]));
}

export function newFlame(plan: FlamePlan): FlameState {
  const ds = plan.starts.map((p) => plan.dist[p.y * (plan.width ?? 0) + p.x]).filter((d) => d >= 0);
  const radii = flameRadii(plan.maxDist, ds.length ? { lo: Math.min(...ds), hi: Math.max(...ds) } : undefined);
  return {
    hx: plan.hearth.x,
    hy: plan.hearth.y,
    radius: plan.maxDist,
    radii,
    step: 0,
    next: null,
    warnAt: FLAME_GRACE,
    shrinkAt: null,
  };
}

/** How long the warning for a drop from `from` to `to` lasts: the walk plus the spare. */
export function warnTurns(from: number, to: number): number {
  return Math.max(1, from - Math.max(0, to)) + DARK_WARN_SPARE;
}

/** Safe = within the ring. (Unreachable tiles count as dark.) */
export function inLight(flame: FlameState, d: number): boolean {
  return d >= 0 && d <= flame.radius;
}

/** Bite of the dark after `turns` turns in it (1, 1, 1, 2, 2, 2, 3 …). */
export function darkBite(turns: number): number {
  return Math.min(DARK_MAX_BITE, 1 + Math.floor(Math.max(0, turns - 1) / DARK_RAMP_EVERY));
}
