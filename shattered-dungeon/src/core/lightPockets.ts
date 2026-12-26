/**
 * Light to get back to: from anywhere a hero can walk, a flame or a sconce they can light is never far, so the dark can
 * press on a run but not strand it. The generator hangs a sconce where a floor falls short; the floor validator checks.
 */
import { DIRS_4, TileType, type DungeonFloor } from './types';
import { isPassable } from './fov';

/** The most steps any reachable tile may be from a flame or an unlit sconce. */
export const MAX_DARK_WALK = 30;

/** The reachable tile farthest from a flame, and how many steps that is (Infinity when there is none to reach). */
export function darkWalk(floor: DungeonFloor): { x: number; y: number; steps: number } {
  const { width: w, height: h, tiles } = floor;
  const spread = (starts: number[], open: (i: number) => boolean): Int32Array => {
    const d = new Int32Array(w * h).fill(-1);
    for (const s of starts) d[s] = 0;
    const q = [...starts];
    for (let head = 0; head < q.length; head++) {
      const i = q[head], x = i % w, y = (i / w) | 0;
      for (const { dx, dy } of DIRS_4) {
        const nx = x + dx, ny = y + dy, n = ny * w + nx;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || d[n] >= 0 || !open(n)) continue;
        d[n] = d[i] + 1;
        q.push(n);
      }
    }
    return d;
  };
  const start = floor.entrance.y * w + floor.entrance.x;
  const reached = spread([start], (i) => tiles[i].type !== TileType.Chasm && isPassable(tiles[i].type, false));
  // torches hang on walls: start from the open tiles round them
  const near = new Set<number>();
  for (const f of [...floor.torches, ...(floor.sconces ?? []).map((s) => ({ x: s.fx, y: s.fy })), ...(floor.campfires ?? [])]) {
    for (let y = Math.max(0, f.y - 1); y <= Math.min(h - 1, f.y + 1); y++) {
      for (let x = Math.max(0, f.x - 1); x <= Math.min(w - 1, f.x + 1); x++) if (reached[y * w + x] >= 0) near.add(y * w + x);
    }
  }
  const steps = spread([...near], (i) => reached[i] >= 0);
  let worst = start;
  const cost = (i: number) => (steps[i] < 0 ? Infinity : steps[i]);
  for (let i = 0; i < steps.length; i++) if (reached[i] >= 0 && cost(i) > cost(worst)) worst = i;
  return { x: worst % w, y: (worst / w) | 0, steps: cost(worst) };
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
