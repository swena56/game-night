/** Reading the marks on the floor: how far a hero is from being out of an announced attack. */
import { getTile, isPassable } from './fov';
import { diagonalBlocked } from './pathfinding';
import { TileType, type DungeonFloor, type Hero } from './types';

type P = { x: number; y: number };

/** A tile a hero can step on without being hurt by it. */
export function safeStep(floor: DungeonFloor, x: number, y: number): boolean {
  const t = getTile(floor, x, y);
  if (!t || !isPassable(t.type, false)) return false;
  if (t.type === TileType.Lava || t.type === TileType.Chasm || t.type === TileType.TrapRevealed) return false;
  if (t.fire > 0 || t.toxicGas > 0.35) return false;
  return !floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y);
}

/** The shortest way off the marked tiles, as steps (first step first). Empty when already off; null when there is none. */
export function wayOut(floor: DungeonFloor, from: P, marks: readonly P[], limit = 6): P[] | null {
  const w = floor.width;
  const marked = new Set(marks.map((t) => t.y * w + t.x));
  const start = from.y * w + from.x;
  if (!marked.has(start)) return [];
  const prev = new Map<number, number>([[start, -1]]);
  let edge = [start];
  for (let d = 1; d <= limit && edge.length; d++) {
    const next: number[] = [];
    for (const i of edge) {
      const x = i % w;
      const y = (i / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        const k = ny * w + nx;
        if (prev.has(k) || !safeStep(floor, nx, ny) || diagonalBlocked(floor, x, y, dx, dy)) continue;
        prev.set(k, i);
        if (!marked.has(k)) {
          const out: P[] = [];
          for (let at = k; at !== start; at = prev.get(at)!) out.unshift({ x: at % w, y: (at / w) | 0 });
          return out;
        }
        next.push(k);
      }
    }
    edge = next;
  }
  return null;
}

/** Steps a hero needs to be clear of the marks: 0 when already clear, Infinity when boxed in. */
export function stepsToSafety(floor: DungeonFloor, hero: Pick<Hero, 'x' | 'y'>, marks: readonly P[]): number {
  const way = wayOut(floor, hero, marks);
  return way ? way.length : Infinity;
}
