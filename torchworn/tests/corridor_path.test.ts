import { describe, expect, it } from 'vitest';
import { corridorPath } from '../src/core/corridorPath';
import { SeededRNG } from '../src/core/rng';
import { DIRS_4 } from '../src/core/types';

/** The search floors were dug with until 1.6.1: a plain list, read from end to end for every tile. */
function byList(width: number, height: number, start: number, goal: number, stepCost: (tile: number) => number): number[] {
  const cost = new Float32Array(width * height).fill(1e9);
  const from = new Int32Array(width * height).fill(-1);
  cost[start] = 0;
  const open = [start];
  while (open.length > 0) {
    let best = 0;
    for (let i = 1; i < open.length; i++) if (cost[open[i]] < cost[open[best]]) best = i;
    const cur = open.splice(best, 1)[0];
    if (cur === goal) break;
    const cx = cur % width;
    const cy = Math.floor(cur / width);
    for (const d of DIRS_4) {
      const nx = cx + d.dx;
      const ny = cy + d.dy;
      if (nx <= 1 || ny <= 1 || nx >= width - 2 || ny >= height - 2) continue;
      const next = ny * width + nx;
      const c = cost[cur] + stepCost(next);
      if (c < cost[next]) {
        cost[next] = c;
        from[next] = cur;
        open.push(next);
      }
    }
  }
  const path: number[] = [];
  for (let cur = goal; cur !== -1; cur = from[cur]) {
    path.push(cur);
    if (cur === start) break;
  }
  return path;
}

describe('corridors keep to the way they always took', () => {
  const W = 46;
  const H = 34;
  const grounds: Record<string, (rng: SeededRNG) => number[]> = {
    // the costs of a real floor: rock 1, rooms 22 and 90, and older corridors 0.7, which a 32-bit float rounds up
    'rooms and older corridors': (rng) => {
      const ground = Array.from({ length: W * H }, () => 1);
      for (let k = 0; k < 9; k++) {
        const [x0, y0, w, h, c] = [rng.int(2, W - 12), rng.int(2, H - 10), rng.int(3, 9), rng.int(3, 7), rng.next() < 0.7 ? 22 : 90];
        for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) ground[y * W + x] = c;
      }
      for (let k = 0; k < 6; k++) {
        const [y, x] = [rng.int(3, H - 4), rng.int(3, W - 4)];
        if (k % 2) for (let i = 3; i < W - 3; i++) ground[y * W + i] = 0.7;
        else for (let i = 3; i < H - 3; i++) ground[i * W + x] = 0.7;
      }
      return ground;
    },
    'open rock, where every way costs the same': () => Array.from({ length: W * H }, () => 1),
    'soft and hard ground': (rng) => { const a = rng.next() * 6.3; return Array.from({ length: W * H }, (_, i) => 2.5 + Math.sin((i % W) * 0.71 + a) + 0.5 * Math.sin(Math.floor(i / W) * 0.83 + a)); },
  };
  for (const [name, make] of Object.entries(grounds)) {
    it(name, () => {
      for (let seed = 1; seed <= 25; seed++) {
        const rng = new SeededRNG(seed);
        const ground = make(rng);
        const spot = () => rng.int(2, H - 4) * W + rng.int(2, W - 4);
        const [start, goal] = [spot(), spot()];
        expect(corridorPath(W, H, start, goal, (t) => ground[t])).toEqual(byList(W, H, start, goal, (t) => ground[t]));
      }
    });
  }

  it('gives the goal alone when there is no way to it', () => {
    expect(corridorPath(W, H, 5 * W + 5, 0, () => 1)).toEqual([0]);
  });
});
