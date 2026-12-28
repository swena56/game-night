/**
 * The cheapest way for a corridor, one tile at a time in the four directions (Dijkstra's method).
 *
 * Every floor ever shared by its seed depends on which of two equally cheap ways is taken, so the order is part of the
 * rules: of the tiles waiting with the lowest cost, the one that was added first goes first, and a tile that gets
 * cheaper keeps the places it already had in the queue. The costs are kept as 32-bit floats for the same reason.
 * tests/corridor_path.test.ts compares this with the plain list it replaced, which looked through all of it each time.
 */
export function corridorPath(width: number, height: number, start: number, goal: number, stepCost: (tile: number) => number): number[] {
  const total = width * height;
  const cost = new Float32Array(total).fill(1e9);
  const from = new Int32Array(total).fill(-1);
  const waiting = new Queue(cost);
  cost[start] = 0;
  waiting.add(start);

  for (let tile = waiting.take(); tile !== -1 && tile !== goal; tile = waiting.take()) {
    const x = tile % width;
    const y = Math.floor(tile / width);
    for (let d = 0; d < 4; d++) {
      const nx = x + STEP_X[d];
      const ny = y + STEP_Y[d];
      if (nx <= 1 || ny <= 1 || nx >= width - 2 || ny >= height - 2) continue;
      const next = ny * width + nx;
      const c = cost[tile] + stepCost(next);
      if (c < cost[next]) {
        const before = cost[next];
        cost[next] = c;
        from[next] = tile;
        if (cost[next] !== before) waiting.cheaper(next);
        waiting.add(next);
      }
    }
  }

  const path: number[] = [];
  for (let tile = goal; tile !== -1; tile = from[tile]) {
    path.push(tile);
    if (tile === start) break;
  }
  return path;
}

/** In the order of DIRS_4. */
const STEP_X = [0, 1, 0, -1];
const STEP_Y = [-1, 0, 1, 0];

/** A binary heap by cost, then by place in the queue. A tile can wait in several places at once. */
class Queue {
  private readonly costs: number[] = [];
  private readonly places: number[] = [];
  private readonly tiles: number[] = [];
  /** The places each tile waits in; an entry of the heap whose place is gone, or whose cost is old, is skipped. */
  private readonly held = new Map<number, number[]>();
  private nextPlace = 0;

  constructor(private readonly cost: Float32Array) {}

  add(tile: number): void {
    const place = this.nextPlace++;
    const held = this.held.get(tile);
    if (held) held.push(place);
    else this.held.set(tile, [place]);
    this.push(this.cost[tile], place, tile);
  }

  /** The tile's cost has dropped: it moves up from every place it had. */
  cheaper(tile: number): void {
    for (const place of this.held.get(tile) ?? []) this.push(this.cost[tile], place, tile);
  }

  /** The cheapest tile, or -1 when none is left. */
  take(): number {
    while (this.tiles.length > 0) {
      const cost = this.costs[0];
      const place = this.places[0];
      const tile = this.tiles[0];
      this.pop();
      if (cost !== this.cost[tile]) continue;
      const held = this.held.get(tile)!;
      const at = held.indexOf(place);
      if (at < 0) continue;
      held.splice(at, 1);
      return tile;
    }
    return -1;
  }

  private before(i: number, cost: number, place: number): boolean {
    return this.costs[i] < cost || (this.costs[i] === cost && this.places[i] < place);
  }

  private set(i: number, cost: number, place: number, tile: number): void {
    this.costs[i] = cost;
    this.places[i] = place;
    this.tiles[i] = tile;
  }

  private push(cost: number, place: number, tile: number): void {
    let i = this.tiles.length;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.before(up, cost, place)) break;
      this.set(i, this.costs[up], this.places[up], this.tiles[up]);
      i = up;
    }
    this.set(i, cost, place, tile);
  }

  private pop(): void {
    const cost = this.costs.pop()!;
    const place = this.places.pop()!;
    const tile = this.tiles.pop()!;
    const n = this.tiles.length;
    if (n === 0) return;
    let i = 0;
    for (;;) {
      let down = 2 * i + 1;
      if (down >= n) break;
      if (down + 1 < n && this.before(down + 1, this.costs[down], this.places[down])) down++;
      if (!this.before(down, cost, place)) break;
      this.set(i, this.costs[down], this.places[down], this.tiles[down]);
      i = down;
    }
    this.set(i, cost, place, tile);
  }
}
