/**
 * Phase 6 — The Crucible: compact, fair PvP arenas.
 *
 * Arenas are generated from a seed with rotational symmetry (half-turn for two teams, quarter-turn for three or
 * four), so every team gets the same pillars, chokepoints, cover and hazards from its own corner. Each arena is
 * validated before use: every spawn reaches every other by at least two separate routes, no hazard sits near a
 * spawn, spawns are far apart, and the middle holds something worth contesting. A seed that fails is re-rolled.
 */
import { createItemFromTemplate } from './content';
import { getRegionForDepth } from './content';
import { isPassable } from './fov';
import { SeededRNG, hashSeed } from './rng';
import { TileType, type DungeonFloor, type SconceData, type TileCell } from './types';

export interface ArenaBuild {
  floor: DungeonFloor;
  /** One spawn centre per team slot (index = team id). */
  spawns: { x: number; y: number }[];
  /** Which variant layout was used and how many re-rolls validation needed (for tests and the log). */
  attempts: number;
  name: string;
}

const ARENA_NAMES = ['the Ember Pit', 'the Drowned Ring', 'the Pillared Hall', 'the Ashen Court', 'the Bone Gallery', 'the Lantern Yard'];
/** Tiles kept clear of hazards and walls around every spawn. */
const SPAWN_CLEAR = 3;

type Pt = { x: number; y: number };

function images(x: number, y: number, W: number, H: number, fold: 2 | 4): Pt[] {
  if (fold === 2) return [{ x, y }, { x: W - 1 - x, y: H - 1 - y }];
  // quarter turns on a square
  return [
    { x, y },
    { x: W - 1 - y, y: x },
    { x: W - 1 - x, y: H - 1 - y },
    { x: y, y: H - 1 - x },
  ];
}

export function buildArena(seed: string, teamCount: number, region?: DungeonFloor['region']): ArenaBuild {
  for (let attempt = 0; attempt < 40; attempt++) {
    const built = tryArena(`${seed}#${attempt}`, teamCount, region);
    if (built && validateArena(built.floor, built.spawns).ok) return { ...built, attempts: attempt + 1 };
  }
  // the plain ring always validates: it is open floor with four pillars
  const plain = tryArena(`${seed}#plain`, teamCount, region, true)!;
  return { ...plain, attempts: 41 };
}

function tryArena(seed: string, teamCount: number, region: DungeonFloor['region'] | undefined, plain = false): Omit<ArenaBuild, 'attempts'> | null {
  const rng = new SeededRNG(hashSeed(seed));
  const fold: 2 | 4 = teamCount > 2 ? 4 : 2;
  const W = fold === 4 ? 25 : 27;
  const H = fold === 4 ? 25 : 19;
  const tiles: TileCell[] = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      tiles.push({ type: edge ? TileType.Wall : TileType.Floor, visible: false, explored: false, fire: 0, toxicGas: 0, paralyticGas: 0, variant: (x * 7 + y * 13) % 4, roomId: edge ? -1 : 0 });
    }
  }
  const spawnsAll: Pt[] =
    fold === 2
      ? [{ x: 3, y: Math.floor(H / 2) }, { x: W - 4, y: H - 1 - Math.floor(H / 2) }]
      : [{ x: 3, y: 3 }, { x: W - 4, y: 3 }, { x: W - 4, y: H - 4 }, { x: 3, y: H - 4 }];
  const nearSpawn = (x: number, y: number) => spawnsAll.some((s) => Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) <= SPAWN_CLEAR);
  const inner = (x: number, y: number) => x > 0 && y > 0 && x < W - 1 && y < H - 1;
  const set = (x: number, y: number, type: TileType, extra: Partial<TileCell> = {}) => {
    for (const p of images(x, y, W, H, fold)) {
      if (!inner(p.x, p.y) || nearSpawn(p.x, p.y)) continue;
      Object.assign(tiles[p.y * W + p.x], { type, roomId: type === TileType.Wall ? -1 : 0 }, JSON.parse(JSON.stringify(extra)));
    }
  };
  // place in the "source" part of the arena; symmetry copies it to the others
  const srcX = () => rng.int(2, fold === 2 ? W - 3 : Math.floor(W / 2));
  const srcY = () => rng.int(2, fold === 2 ? Math.floor(H / 2) : Math.floor(H / 2));

  const cx = Math.floor(W / 2);
  const cy = Math.floor(H / 2);
  // four pillars around the middle: cover for the contested centre in every arena
  for (const [dx, dy] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) set(cx + dx, cy + dy, TileType.Wall);

  if (!plain) {
    // chokepoints: short wall runs with the gap left open (2-3 of them)
    const runs = rng.int(2, 3);
    for (let i = 0; i < runs; i++) {
      const x0 = srcX();
      const y0 = srcY();
      const horiz = rng.chance(0.5);
      const len = rng.int(3, 4);
      for (let k = 0; k < len; k++) set(horiz ? x0 + k : x0, horiz ? y0 : y0 + k, TileType.Wall);
    }
    // statues and pillars for cover
    for (let i = rng.int(2, 4); i > 0; i--) set(srcX(), srcY(), rng.chance(0.5) ? TileType.Statue : TileType.Wall);
    // tall grass: hide in it (it blocks sight)
    for (let i = rng.int(1, 2); i > 0; i--) {
      const x0 = srcX();
      const y0 = srcY();
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) set(x0 + dx, y0 + dy, TileType.HighGrass);
    }
    // a hazard: lava pool or a chasm (knock a rival in with a kick or a blast wave)
    const hazard = rng.pick([TileType.Lava, TileType.Chasm, TileType.Water]);
    const hx = srcX();
    const hy = srcY();
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) set(hx + dx, hy + dy, hazard, hazard === TileType.Water ? { waterDepth: 1 } : {});
    // a couple of revealed traps on the flanks
    for (let i = rng.int(1, 2); i > 0; i--) {
      set(srcX(), srcY(), TileType.TrapRevealed, { trap: { kind: rng.pick(['poison_dart', 'chilling', 'gripping'] as const), triggered: false } });
    }
  }
  // keep the centre open for the prize
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) Object.assign(tiles[(cy + dy) * W + cx + dx], { type: TileType.Floor, roomId: 0 });

  // wall sconces on the outer wall, one set per team side (cold: light one to expose a doused rival)
  const sconces: SconceData[] = [];
  const sconcePts: Pt[] = fold === 2 ? [{ x: Math.floor(W / 2) - 4, y: 0 }, { x: Math.floor(W / 2) + 4, y: 0 }] : [{ x: Math.floor(W / 2), y: 0 }];
  for (const s of sconcePts) {
    for (const p of images(s.x, s.y, W, H, fold)) {
      const fx = p.x === 0 ? 1 : p.x === W - 1 ? W - 2 : p.x;
      const fy = p.y === 0 ? 1 : p.y === H - 1 ? H - 2 : p.y;
      const ft = tiles[fy * W + fx];
      if (ft.type !== TileType.Floor) ft.type = TileType.Floor;
      sconces.push({ id: `sc_${p.x}_${p.y}`, x: p.x, y: p.y, fx, fy, lit: false, roomId: 0 });
    }
  }
  const torches: Pt[] = [];
  for (let x = 4; x < W - 2; x += 7) torches.push({ x, y: 0 }, { x: W - 1 - x, y: H - 1 });

  const spawns = spawnsAll.slice(0, fold === 2 ? 2 : 4);
  const centrePrize = createItemFromTemplate('potion_healing', `arena_prize_0`, { identified: true });
  const regions: DungeonFloor['region'][] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];
  const floor: DungeonFloor = {
    depth: 1,
    region: region ?? regions[rng.int(0, regions.length - 1)] ?? getRegionForDepth(1),
    width: W,
    height: H,
    tiles,
    rooms: [{ id: 0, x: 1, y: 1, w: W - 2, h: H - 2, kind: 'timed_arena' } as DungeonFloor['rooms'][number]],
    entrance: spawns[0],
    exit: { x: cx, y: cy },
    enemies: [],
    groundItems: [{ x: cx, y: cy, item: centrePrize }],
    chests: [],
    shopItems: [],
    shrines: [],
    barrels: [],
    bossDefeated: true,
    bossAwakened: false,
    torches,
    sconces,
    seed: hashSeed(seed),
  };
  return { floor, spawns, name: ARENA_NAMES[hashSeed(seed) % ARENA_NAMES.length] };
}

export interface ArenaCheck {
  ok: boolean;
  reasons: string[];
}

const SAFE = (t: TileType) => isPassable(t, false) && t !== TileType.Lava && t !== TileType.Chasm && t !== TileType.TrapRevealed && t !== TileType.TrapHidden;

export function bfs(floor: DungeonFloor, from: Pt, blocked?: Set<number>): Int32Array {
  const W = floor.width;
  const dist = new Int32Array(floor.tiles.length).fill(-1);
  const start = from.y * W + from.x;
  dist[start] = 0;
  const q = [start];
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    const x = c % W;
    const y = (c - x) / W;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= floor.height) continue;
      const k = ny * W + nx;
      if (dist[k] >= 0 || blocked?.has(k) || !SAFE(floor.tiles[k].type)) continue;
      // no cutting a wall corner diagonally
      if (dx && dy && (!isPassable(floor.tiles[y * W + nx].type, false) || !isPassable(floor.tiles[ny * W + x].type, false))) continue;
      dist[k] = dist[c] + 1;
      q.push(k);
    }
  }
  return dist;
}

/** Fairness checks for a competitive layout (also used for dungeon-mode start areas). */
export function validateArena(floor: DungeonFloor, spawns: Pt[]): ArenaCheck {
  const reasons: string[] = [];
  const W = floor.width;
  for (const s of spawns) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const t = floor.tiles[(s.y + dy) * W + s.x + dx];
        if (!t || !SAFE(t.type)) reasons.push(`spawn ${s.x},${s.y} has a blocked or hazardous neighbour`);
      }
    }
  }
  const d0 = bfs(floor, spawns[0]);
  const lens: number[] = [];
  for (let i = 1; i < spawns.length; i++) {
    const s = spawns[i];
    const d = d0[s.y * W + s.x];
    if (d < 0) reasons.push(`spawn ${i} unreachable`);
    else lens.push(d);
    if (Math.max(Math.abs(s.x - spawns[0].x), Math.abs(s.y - spawns[0].y)) < 10) reasons.push(`spawn ${i} too close`);
  }
  // two routes: block the middle third of the shortest path and the spawns must still connect
  for (let i = 1; i < spawns.length && reasons.length === 0; i++) {
    const path = tracePath(floor, d0, spawns[i]);
    const cut = new Set(path.slice(Math.floor(path.length / 3), Math.ceil((path.length * 2) / 3)));
    // widen the cut by one tile so a parallel lane right beside it doesn't count as a separate route
    for (const k of [...cut]) {
      const x = k % W;
      const y = (k - x) / W;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cut.add((y + dy) * W + x + dx);
    }
    for (const s of spawns) cut.delete(s.y * W + s.x);
    const d = bfs(floor, spawns[0], cut);
    if (d[spawns[i].y * W + spawns[i].x] < 0) reasons.push(`spawn ${i} has only one route`);
  }
  // every spawn equally far from the centre prize (symmetry should guarantee it)
  const prize = floor.exit;
  const toPrize = spawns.map((s) => bfs(floor, s)[prize.y * W + prize.x]);
  if (toPrize.some((d) => d < 0)) reasons.push('centre unreachable');
  else if (Math.max(...toPrize) - Math.min(...toPrize) > 1) reasons.push(`unequal distance to the centre (${toPrize.join('/')})`);
  return { ok: reasons.length === 0, reasons };
}

function tracePath(floor: DungeonFloor, dist: Int32Array, to: Pt): number[] {
  const W = floor.width;
  let cur = to.y * W + to.x;
  const out = [cur];
  while (dist[cur] > 0) {
    const x = cur % W;
    const y = (cur - x) / W;
    let next = -1;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const k = (y + dy) * W + x + dx;
      if (k >= 0 && k < dist.length && dist[k] === dist[cur] - 1) {
        next = k;
        break;
      }
    }
    if (next < 0) break;
    cur = next;
    out.push(cur);
  }
  return out;
}
