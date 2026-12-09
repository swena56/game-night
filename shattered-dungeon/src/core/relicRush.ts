/**
 * Phase 6, stage 7 — Relic Rush: plan a fair relic hunt on an ordinary generated floor.
 *
 * Not symmetric, but validated (spec §9): team starts far apart in their own rooms with no foes beside them,
 * extraction gates about as far from every start, relics placed so each team's reach to the treasure is
 * comparable, the big prizes in risky places (near foes, far from the gates), and everything reachable.
 */
import { bfs } from './arena';
import { SeededRNG } from './rng';
import type { DungeonFloor } from './types';
import { TileType } from './types';
import { isPassable } from './fov';
import type { RelicData } from './coopTypes';

type Pt = { x: number; y: number };

export interface RelicPlan {
  spawns: Pt[];
  gates: Pt[];
  relics: RelicData[];
  /** How even each team's reach to the treasure is: worst/best (1 = perfectly even). */
  reachRatio: number;
}

/** Relic tiers: value, name. The Heart is the one big prize. */
export const RELIC_TIERS = {
  heart: { value: 6, name: 'Heart of the Deep' },
  rare: { value: 3, name: 'Gilded Reliquary' },
  common: { value: 1, name: 'Old Idol' },
} as const;
/** Carrying this much value (or more) makes you glow: every team sees you. */
export const RELIC_GLOW_VALUE = 3;
/** Turns before a fallen hero walks back in at their start (their relics stay where they fell). */
export const RELIC_RESPAWN_TURNS = 12;
/** Gates open after this many turns (no grab-and-go from the start). */
export const GATE_OPEN_TURN = 10;
/** A hero lingering by a gate without treasure this many turns is burned by its wards (anti-camping). */
export const GATE_LINGER_TURNS = 4;
/** Escalation: every this many turns, foes pour in from the dark edges. */
export const RELIC_WAVE_EVERY = 45;

const SAFE = (t: TileType) =>
  isPassable(t, false) && t !== TileType.Lava && t !== TileType.Chasm && t !== TileType.TrapHidden && t !== TileType.TrapRevealed &&
  t !== TileType.StairsDown && t !== TileType.StairsUp;

export function roomCentre(floor: DungeonFloor, r: { x: number; y: number; w: number; h: number }): Pt | null {
  const cx = r.x + Math.floor(r.w / 2);
  const cy = r.y + Math.floor(r.h / 2);
  let best: Pt | null = null;
  let bd = Infinity;
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t || !SAFE(t.type)) continue;
      const d = Math.abs(x - cx) + Math.abs(y - cy);
      if (d < bd) {
        bd = d;
        best = { x, y };
      }
    }
  }
  return best;
}

function combos(n: number, k: number): number[][] {
  const out: number[][] = [];
  const pick = (start: number, acc: number[]) => {
    if (acc.length === k) return void out.push([...acc]);
    for (let i = start; i < n; i++) pick(i + 1, [...acc, i]);
  };
  pick(0, []);
  return out;
}

/** Plan the hunt, or null if this floor cannot host a fair one (the caller tries another floor). */
export let lastRelicFail = '';
export function planRelicRush(floor: DungeonFloor, teamCount: number, seed: string, lenient = false): RelicPlan | null {
  const fail = (why: string) => ((lastRelicFail = why), null);
  const W = floor.width;
  const rng = new SeededRNG(`${seed}:relic-rush`);
  const rooms = floor.rooms.filter((r) => r.w >= 3 && r.h >= 3);
  const centres = rooms.map((r) => roomCentre(floor, r)).filter((p): p is Pt => Boolean(p));
  if (centres.length < teamCount + 3) return fail('rooms');

  // the hub: the room centre nearest to everything; starts sit about as far from it, and far from each other
  const dist = centres.map((c) => bfs(floor, c));
  const dc = (i: number, j: number) => dist[i][centres[j].y * W + centres[j].x];
  let hub = 0;
  let hubEcc = Infinity;
  centres.forEach((_, i) => {
    const ecc = Math.max(...centres.map((__, j) => (dc(i, j) < 0 ? 999 : dc(i, j))));
    if (ecc < hubEcc) {
      hubEcc = ecc;
      hub = i;
    }
  });
  let bestSet: number[] | null = null;
  let bestScore = Infinity;
  const others = centres.map((_, i) => i).filter((i) => i !== hub && dc(hub, i) >= 8);
  for (const set of combos(others.length, teamCount).map((c) => c.map((i) => others[i]))) {
    let mn = Infinity;
    for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) mn = Math.min(mn, dc(set[i], set[j]) < 0 ? -1 : dc(set[i], set[j]));
    if (mn < 12) continue;
    const hd = set.map((i) => dc(hub, i));
    const score = (Math.max(...hd) - Math.min(...hd)) * 3 - mn * 0.5;
    if (score < bestScore) {
      bestScore = score;
      bestSet = set;
    }
  }
  if (!bestSet) return fail('starts');
  const spawns = bestSet.map((i) => centres[i]);
  const D = bestSet.map((i) => dist[i]);
  const slack = 3 + 3 * (teamCount - 2);

  // every tile's fairness: how much nearer one start is than another, and how near the nearest is
  const cand: { k: number; imb: number; near: number }[] = [];
  for (let k = 0; k < floor.tiles.length; k++) {
    if (!SAFE(floor.tiles[k].type) || floor.tiles[k].roomId <= 0) continue;
    const ds = D.map((d) => d[k]);
    if (ds.some((d) => d < 0)) continue;
    cand.push({ k, imb: Math.max(...ds) - Math.min(...ds), near: Math.min(...ds) });
  }
  const at = (k: number): Pt => ({ x: k % W, y: Math.floor(k / W) });

  // gates: a pair, apart from each other and from every start, chosen so every team's nearest gate is about as far
  const gatePool = [
    ...cand.filter((c) => c.near >= 8).sort((a, b) => a.imb - b.imb || b.near - a.near).slice(0, 50),
    ...centres.map((c) => cand.find((x) => x.k === c.y * W + c.x)).filter((c): c is (typeof cand)[number] => Boolean(c) && c!.near >= 8),
  ];
  const nearestGate = (ks: number[]) => D.map((d) => Math.min(...ks.map((k) => d[k])));
  let gatesK: number[] | null = null;
  let gateImb = Infinity;
  const fromCand = new Map<number, Int32Array>();
  for (let i = 0; i < gatePool.length; i++) {
    const solo = nearestGate([gatePool[i].k]);
    const soloImb = Math.max(...solo) - Math.min(...solo);
    if (soloImb < gateImb && soloImb <= 2) {
      gateImb = soloImb;
      gatesK = [gatePool[i].k];
    }
    for (let j = i + 1; j < gatePool.length; j++) {
      const ng = nearestGate([gatePool[i].k, gatePool[j].k]);
      const imb = Math.max(...ng) - Math.min(...ng);
      if (imb >= gateImb) continue;
      let dIJ = fromCand.get(gatePool[i].k);
      if (!dIJ) fromCand.set(gatePool[i].k, (dIJ = bfs(floor, at(gatePool[i].k))));
      if (dIJ[gatePool[j].k] < 12) continue;
      gateImb = imb;
      gatesK = [gatePool[i].k, gatePool[j].k];
    }
  }
  if (!gatesK || (gateImb > slack && !lenient)) return fail('gate imb ' + gateImb);
  const gates = gatesK.map(at);
  const gateDist = gates.map((g) => bfs(floor, g));

  // relics: away from the starts and gates, spread out, and dealt so no team's share of the treasure runs ahead
  const count = 4 + 2 * teamCount;
  const taken: Pt[] = [];
  const free = (k: number, gap: number) => {
    const p = at(k);
    return taken.every((t) => Math.max(Math.abs(t.x - p.x), Math.abs(t.y - p.y)) >= gap) && gateDist.every((g) => g[k] >= 4);
  };
  const pool = rng.shuffle(cand.filter((c) => c.near >= 6));
  const foesNear = (k: number) => {
    const p = at(k);
    return floor.enemies.filter((e) => !e.isAlly && Math.max(Math.abs(e.x - p.x), Math.abs(e.y - p.y)) <= 4).length;
  };
  const relics: RelicData[] = [];
  const reachOf = (t: number) => relics.reduce((sum, r) => sum + r.value / (D[t][r.y * W + r.x] + 6), 0);
  const place = (k: number, tier: keyof typeof RELIC_TIERS) => {
    const p = at(k);
    taken.push(p);
    relics.push({ id: `relic_${relics.length + 1}`, name: RELIC_TIERS[tier].name, value: RELIC_TIERS[tier].value, x: p.x, y: p.y, depth: floor.depth });
  };
  // the Heart: a fair spot far from any gate (a long carry home)
  const gateFar = (k: number) => Math.min(...gateDist.map((g) => g[k]));
  const heart = pool
    .filter((c) => c.imb <= slack + 2 && free(c.k, 4))
    .sort((a, b) => a.imb - b.imb || gateFar(b.k) - gateFar(a.k))[0];
  if (!heart && !lenient) return fail('heart');
  place((heart ?? pool[0]).k, 'heart');
  // two rare reliquaries on fair ground where foes gather
  for (const c of pool.filter((c) => c.imb <= slack + 2).sort((a, b) => foesNear(b.k) - foesNear(a.k))) {
    if (relics.length >= 3) break;
    if (free(c.k, 6)) place(c.k, 'rare');
  }
  // commons: each goes to the side of whichever team is poorest in reach so far
  while (relics.length < count) {
    const reach = D.map((_, t) => reachOf(t));
    const poor = reach.indexOf(Math.min(...reach));
    const pick = pool.find((c) => free(c.k, 4) && (c.imb <= 2 || D[poor][c.k] === Math.min(...D.map((d) => d[c.k]))));
    if (!pick) break;
    place(pick.k, 'common');
  }
  if (relics.length < count - 2) return fail('relics ' + relics.length);

  // fairness: each team's value-weighted reach to the treasure is within 20% of the others'
  const reach = D.map((d) => relics.reduce((s, r) => s + r.value / (d[r.y * W + r.x] + 6), 0));
  const reachRatio = Math.min(...reach) / Math.max(...reach);
  if (reachRatio < 0.8 && !lenient) return fail('reach ' + reachRatio.toFixed(2));
  // both gates reachable from every start
  if (gates.some((g) => D.some((d) => d[g.y * W + g.x] < 0))) return fail('gate unreachable');
  return { spawns, gates, relics, reachRatio };
}

/**
 * The Hollow Hunt's floor 1: team starts in separate rooms, far apart, about as far from the stairs down as each
 * other (null if this floor cannot offer that; the caller tries another).
 */
export function planHuntStarts(floor: DungeonFloor, teamCount: number): Pt[] | null {
  const W = floor.width;
  const toStairs = bfs(floor, floor.exit);
  const centres = floor.rooms
    .filter((r) => r.w >= 3 && r.h >= 3)
    .map((r) => roomCentre(floor, r))
    .filter((p): p is Pt => Boolean(p) && toStairs[p!.y * W + p!.x] >= 10);
  if (centres.length < teamCount) return null;
  const dist = centres.map((c) => bfs(floor, c));
  let best: number[] | null = null;
  let bestScore = Infinity;
  for (const set of combos(centres.length, teamCount)) {
    let mn = Infinity;
    for (let i = 0; i < set.length; i++) {
      for (let j = i + 1; j < set.length; j++) mn = Math.min(mn, dist[set[i]][centres[set[j]].y * W + centres[set[j]].x]);
    }
    if (mn < 12) continue;
    const ds = set.map((i) => toStairs[centres[i].y * W + centres[i].x]);
    const spread = Math.max(...ds) - Math.min(...ds);
    const score = spread * 3 - mn * 0.3;
    if (score < bestScore && spread <= 3 + 2 * (teamCount - 2)) {
      bestScore = score;
      best = set;
    }
  }
  return best ? best.map((i) => centres[i]) : null;
}

/** Clear the starts: no foes within 6 tiles of a team's start, no traps beside it (no spawn camping by monsters). */
export function clearStarts(floor: DungeonFloor, spawns: Pt[]): void {
  floor.enemies = floor.enemies.filter((e) => e.isAlly || spawns.every((s) => Math.max(Math.abs(e.x - s.x), Math.abs(e.y - s.y)) > 6));
  for (const s of spawns) {
    for (let y = s.y - 2; y <= s.y + 2; y++) {
      for (let x = s.x - 2; x <= s.x + 2; x++) {
        const t = floor.tiles[y * floor.width + x];
        if (t && (t.type === TileType.TrapHidden || t.type === TileType.TrapRevealed)) t.type = TileType.Floor;
      }
    }
  }
}
