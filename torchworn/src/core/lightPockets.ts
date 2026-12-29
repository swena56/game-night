/**
 * Light to get back to: from anywhere a hero can walk, a flame or a sconce they can light is never far, so the dark can
 * press on a run but not strand it. The generator hangs a sconce where a floor falls short; the floor validator checks.
 */
import { DIRS_4, TileType, type DungeonFloor } from './types';
import { isPassable } from './fov';

/** The most steps any reachable tile may be from a flame or an unlit sconce. */
export const MAX_DARK_WALK = 30;

let darkQueueBuf = new Int32Array(4096);

/** The reachable tile farthest from a flame, and how many steps that is (Infinity when there is none to reach). */
export function darkWalk(floor: DungeonFloor): { x: number; y: number; steps: number } {
  const { width: w, height: h, tiles } = floor;
  const len = w * h;
  if (darkQueueBuf.length < len) darkQueueBuf = new Int32Array(len);
  const q = darkQueueBuf;

  const reached = new Int32Array(len).fill(-1);
  const start = floor.entrance.y * w + floor.entrance.x;
  reached[start] = 0;
  q[0] = start;
  let head = 0;
  let tail = 1;
  while (head < tail) {
    const i = q[head++];
    const nextD = reached[i] + 1;
    const x = i % w;
    const y = (i - x) / w;
    if (y > 0) { const n = i - w; if (reached[n] < 0 && tiles[n].type !== TileType.Chasm && isPassable(tiles[n].type, false)) { reached[n] = nextD; q[tail++] = n; } }
    if (x + 1 < w) { const n = i + 1; if (reached[n] < 0 && tiles[n].type !== TileType.Chasm && isPassable(tiles[n].type, false)) { reached[n] = nextD; q[tail++] = n; } }
    if (y + 1 < h) { const n = i + w; if (reached[n] < 0 && tiles[n].type !== TileType.Chasm && isPassable(tiles[n].type, false)) { reached[n] = nextD; q[tail++] = n; } }
    if (x > 0) { const n = i - 1; if (reached[n] < 0 && tiles[n].type !== TileType.Chasm && isPassable(tiles[n].type, false)) { reached[n] = nextD; q[tail++] = n; } }
  }

  // torches hang on walls: start from the open tiles round them
  const steps = new Int32Array(len).fill(-1);
  tail = 0;
  const seedAround = (fx: number, fy: number) => {
    const y0 = Math.max(0, fy - 1), y1 = Math.min(h - 1, fy + 1);
    const x0 = Math.max(0, fx - 1), x1 = Math.min(w - 1, fx + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * w;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (reached[idx] >= 0 && steps[idx] < 0) {
          steps[idx] = 0;
          q[tail++] = idx;
        }
      }
    }
  };
  for (const t of floor.torches) seedAround(t.x, t.y);
  for (const s of floor.sconces ?? []) seedAround(s.fx, s.fy);
  for (const c of floor.campfires ?? []) seedAround(c.x, c.y);

  head = 0;
  while (head < tail) {
    const i = q[head++];
    const nextD = steps[i] + 1;
    const x = i % w;
    const y = (i - x) / w;
    if (y > 0) { const n = i - w; if (steps[n] < 0 && reached[n] >= 0) { steps[n] = nextD; q[tail++] = n; } }
    if (x + 1 < w) { const n = i + 1; if (steps[n] < 0 && reached[n] >= 0) { steps[n] = nextD; q[tail++] = n; } }
    if (y + 1 < h) { const n = i + w; if (steps[n] < 0 && reached[n] >= 0) { steps[n] = nextD; q[tail++] = n; } }
    if (x > 0) { const n = i - 1; if (steps[n] < 0 && reached[n] >= 0) { steps[n] = nextD; q[tail++] = n; } }
  }

  let worst = start;
  let worstCost = steps[start] < 0 ? Infinity : steps[start];
  for (let i = 0; i < len; i++) {
    if (reached[i] >= 0) {
      const c = steps[i] < 0 ? Infinity : steps[i];
      if (c > worstCost) {
        worst = i;
        worstCost = c;
      }
    }
  }
  return { x: worst % w, y: (worst / w) | 0, steps: worstCost };
}

/** The tiles of the walk a wall inscription describes, from its foot to the place to search. Nothing goes down on them. */
export function signWalk(floor: DungeonFloor): number[] {
  const m = floor.inscription;
  if (!m) return [];
  const n = Math.max(Math.abs(m.searchX - m.fx), Math.abs(m.searchY - m.fy));
  return Array.from({ length: n + 1 }, (_, k) => (m.fy + Math.sign(m.searchY - m.fy) * k) * floor.width + m.fx + Math.sign(m.searchX - m.fx) * k);
}

/** Hang cold sconces until no reachable tile is too far from one. No random draws; most floors need none. */
export function hangMissingSconces(floor: DungeonFloor): void {
  for (let n = 0; n < 6; n++) {
    const far = darkWalk(floor);
    if (far.steps <= MAX_DARK_WALK) return;
    const { width: w, height: h, tiles } = floor;
    const taken = new Set([...(floor.sconces ?? []), ...floor.torches, ...(floor.ways ?? []), ...(floor.veiled ? [floor.veiled] : [])].map((s) => s.y * w + s.x));
    let best: { x: number; y: number; fx: number; fy: number; d: number } | null = null;
    if (floor.plan) {
      // on a road over lava the nearest wall as the crow flies may be a long walk off: take the nearest on foot
      const clear = new Set(signWalk(floor));
      const seen = new Set([far.y * w + far.x]);
      const q = [...seen];
      for (let head = 0; head < q.length && !best; head++) {
        const x = q[head] % w, y = (q[head] / w) | 0;
        if (tiles[q[head]].type === TileType.Floor && !clear.has(q[head])) {
          const wall = DIRS_4.find(({ dx, dy }) => tiles[(y + dy) * w + x + dx]?.type === TileType.Wall && !taken.has((y + dy) * w + x + dx));
          if (wall) best = { x: x + wall.dx, y: y + wall.dy, fx: x, fy: y, d: 0 };
        }
        for (const { dx, dy } of DIRS_4) {
          const n = (y + dy) * w + x + dx;
          if (seen.has(n) || !tiles[n] || !isPassable(tiles[n].type, false)) continue;
          seen.add(n);
          q.push(n);
        }
      }
    } else for (let y = Math.max(1, far.y - 4); y <= Math.min(h - 2, far.y + 4); y++) {
      for (let x = Math.max(1, far.x - 4); x <= Math.min(w - 2, far.x + 4); x++) {
        if (tiles[y * w + x].type !== TileType.Floor) continue;
        const d = Math.abs(x - far.x) + Math.abs(y - far.y);
        if (best && d >= best.d) continue;
        const wall = DIRS_4.find(({ dx, dy }) => tiles[(y + dy) * w + x + dx].type === TileType.Wall && !taken.has((y + dy) * w + x + dx));
        if (wall) best = { x: x + wall.dx, y: y + wall.dy, fx: x, fy: y, d };
      }
    }
    if (!best) return;
    const { x, y, fx, fy } = best;
    (floor.sconces ??= []).push({ id: `sconce_${x}_${y}`, x, y, fx, fy, lit: false, roomId: tiles[fy * w + fx].roomId });
  }
}
