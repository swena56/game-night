import { describe, expect, it } from 'vitest';
import { generateFloor } from '../src/core/dungeon';
import { isPassable } from '../src/core/fov';
import { hashSeed } from '../src/core/rng';
import { DIRS_4, TileType, type DungeonFloor } from '../src/core/types';

function reachableWithoutHazards(f: DungeonFloor, from = f.entrance): Set<number> {
  const blocked = new Set([TileType.Void, TileType.Wall, TileType.Chasm, TileType.Lava, TileType.Barricade,
    TileType.DoorLocked, TileType.DoorSecret, TileType.SealedDoor, TileType.VaultGate, TileType.PushBlock,
    TileType.Statue, TileType.Bookshelf, TileType.IronBars, TileType.Crystal, TileType.PylonInactive, TileType.PylonActive]);
  const start = from.y * f.width + from.x;
  const seen = new Set([start]);
  const q = [start];
  for (let i = 0; i < q.length; i++) for (const d of DIRS_4) {
    const x = q[i] % f.width + d.dx, y = Math.floor(q[i] / f.width) + d.dy;
    if (x < 0 || y < 0 || x >= f.width || y >= f.height) continue;
    const n = y * f.width + x;
    if (!seen.has(n) && !blocked.has(f.tiles[n].type)) { seen.add(n); q.push(n); }
  }
  return seen;
}

// Follow corridors from the gate until they meet rooms. Let the walk cross one of those rooms on a second pass.
function roomsBeyondGate(f: DungeonFloor, gate: number, vault: number, via?: number): Set<number> {
  const ends = new Set<number>();
  const seen = new Set([gate]);
  const blocked = new Set((f.barrels ?? []).filter((b) => b.intact).map((b) => b.y * f.width + b.x));
  if (f.explorer) blocked.add(f.explorer.y * f.width + f.explorer.x);
  for (const i of seen) {
    const rid = f.tiles[i].roomId;
    if (rid >= 0 && rid !== via) {
      ends.add(rid);
      continue;
    }
    for (const d of DIRS_4) {
      const n = i + d.dy * f.width + d.dx;
      const t = f.tiles[n];
      if (t.roomId !== vault && isPassable(t.type) && t.type !== TileType.Lava && !blocked.has(n)) seen.add(n);
    }
  }
  return ends;
}

describe('level quality', () => {
  it('repeats generated floors for each region, difficulty and party size', () => {
    for (const depth of [2, 7, 12, 17, 22]) for (const difficulty of ['normal', 'hard'] as const)
      for (const party of [1, 4]) for (let seed = 0; seed < 3; seed++) {
        const generate = () => {
          let id = 0;
          return generateFloor(depth, hashSeed(`repeat-${seed}`), difficulty, () => `q${id++}`, 25, false, party);
        };
        expect(generate()).toEqual(generate());
      }
  }, 30000);

  it('produces T-shaped standard rooms facing all four directions', () => {
    const orientations = new Set<number>();
    for (let seed = 0; seed < 1000 && orientations.size < 4; seed++) {
      let id = 0;
      const floor = generateFloor(2, hashSeed(`shape-${seed}`), 'normal', () => `q${id++}`, 25, false, 1, [], { plans: false });
      for (const room of floor.rooms) {
        if (room.kind !== 'standard' || room.w < 6 || room.h < 6) continue;
        for (let direction = 0; direction < 4; direction++) {
          let matches = true;
          for (let y = 0; y < room.h; y++) for (let x = 0; x < room.w; x++) {
            const cut = direction === 0 ? y >= Math.ceil(room.h * 0.45) && (x < 2 || x >= room.w - 2)
              : direction === 1 ? y < Math.floor(room.h * 0.55) && (x < 2 || x >= room.w - 2)
              : direction === 2 ? x >= Math.ceil(room.w * 0.45) && (y < 2 || y >= room.h - 2)
              : x < Math.floor(room.w * 0.55) && (y < 2 || y >= room.h - 2);
            if ((floor.tiles[(room.y + y) * floor.width + room.x + x].roomId === room.id) === cut) matches = false;
          }
          if (matches) orientations.add(direction);
        }
      }
    }
    expect([...orientations].sort()).toEqual([0, 1, 2, 3]);
  }, 30000);

  it('keeps a safe route to the exit and puzzle hazards clear of spawned content across regions and party sizes', () => {
    for (const depth of [2, 7, 12, 17, 22]) for (const party of [1, 4]) for (const difficulty of ['normal', 'hard'] as const) for (let seed = 0; seed < 10; seed++) {
      let id = 0;
      const label = `quality-${depth}-${party}-${difficulty}-${seed}`;
      const floor = generateFloor(depth, hashSeed(label), difficulty, () => `q${id++}`, 25, false, party);
      expect(reachableWithoutHazards(floor).has(floor.exit.y * floor.width + floor.exit.x), label).toBe(true);
      for (const entity of [...floor.enemies, ...floor.groundItems]) {
        const tile = floor.tiles[entity.y * floor.width + entity.x];
        expect(tile.type, `${label} entity at ${entity.x},${entity.y}`).not.toBe(TileType.Chasm);
      }
    }
  }, 120000);

  it('places the scheduled quest giver even when other actors occupy candidate tiles', () => {
    for (const depth of [2, 4, 7, 9, 12, 14, 17, 22]) for (let seed = 0; seed < 10; seed++) {
      let id = 0;
      const floor = generateFloor(depth, hashSeed(`quest-quality-${depth}-${seed}`), 'normal', () => `q${id++}`);
      expect(floor.questNpc, `depth ${depth}, seed ${seed}`).toBeDefined();
    }
  }, 30000);

  it('keeps a normal lever when smashing a brazier would leave no room between the valve and gate', () => {
    let id = 0;
    const floor = generateFloor(17, hashSeed('VF-10|17'), 'normal', () => `q${id++}`, 25, false, 3, [], { plans: false });
    const puzzle = floor.puzzles![0];
    expect(floor.tiles[51 * floor.width + 46].type).toBe(TileType.Brazier);
    expect(puzzle.kind).toBe('lever');
    expect(floor.tiles[puzzle.gateY * floor.width + puzzle.gateX].type).toBe(TileType.VaultGate);
  });

  it.each([1, 4])('generates solvable lever, sluice, block and bridge puzzles across regions for a party of %i', async (party) => {
    const seen = new Set<string>();
    for (const depth of [2, 7, 12, 17, 22]) for (const difficulty of ['normal', 'hard'] as const) for (let seed = 0; seed < 60; seed++) {
      // 600 floors without a pause starve the test runner's own messages, and it then fails the whole run
      if (seed % 10 === 0) await new Promise<void>((resolve) => setImmediate(resolve));
      let id = 0;
      const floor = generateFloor(depth, hashSeed(`puzzle-quality-${depth}-${party}-${seed}`), difficulty, () => `q${id++}`, 25, false, party);
      for (const puzzle of floor.puzzles ?? []) {
        seen.add(puzzle.kind);
        const reach = reachableWithoutHazards(floor);
        const index = (x: number, y: number) => y * floor.width + x;
        if (puzzle.kind === 'lever' || puzzle.kind === 'sluice') {
          const gate = floor.tiles[index(puzzle.gateX, puzzle.gateY)];
          expect(gate.type, `seed ${seed}`).toBe(TileType.VaultGate);
          const lever = index(puzzle.leverX, puzzle.leverY);
          expect(reach.has(lever), `lever seed ${seed}`).toBe(true);
          if (puzzle.kind === 'sluice') {
            const gateIdx = index(puzzle.gateX, puzzle.gateY);
            const first = roomsBeyondGate(floor, gateIdx, puzzle.roomId);
            const valveRoom = floor.tiles[lever].roomId;
            expect(floor.tiles[lever].type).toBe(TileType.LeverOff);
            expect(reach.has(index(floor.exit.x, floor.exit.y))).toBe(true);
            expect(first.has(valveRoom), `short circuit seed ${seed}`).toBe(false);
            expect([...first].some((via) => roomsBeyondGate(floor, gateIdx, puzzle.roomId, via).has(valveRoom)), `two chambers seed ${seed}`).toBe(true);
            expect(floor.tiles.some((t) => t.roomId === puzzle.roomId && t.type === TileType.Water)).toBe(true);
          }
          const room = floor.rooms[puzzle.roomId];
          const cx = Math.floor(room.x + room.w / 2), cy = Math.floor(room.y + room.h / 2);
          expect(reach.has(index(cx, cy)), `ungated reward seed ${seed}`).toBe(false);
          gate.type = TileType.DoorOpen;
          expect(reachableWithoutHazards(floor).has(index(cx, cy)), `unreachable reward seed ${seed}`).toBe(true);
        } else if (puzzle.kind === 'push_block') {
          const x = puzzle.plateX!, y = puzzle.plateY!;
          expect(floor.tiles[index(x - 2, y)].type, `block seed ${seed}`).toBe(TileType.PushBlock);
          expect(floor.tiles[index(x - 1, y)].type, `push path seed ${seed}`).toBe(TileType.Floor);
          expect(reach.has(index(x - 3, y)), `pushing position seed ${seed}`).toBe(true);
        } else if (puzzle.kind === 'bridge') {
          const room = floor.rooms[puzzle.roomId];
          const cx = puzzle.gateX, cy = puzzle.gateY;
          const bridges = floor.tiles.map((t, i) => ({ t, i })).filter(({ t }) => t.type === TileType.CollapsingBridge && t.roomId === room.id);
          expect(bridges, `bridge count seed ${seed}`).toHaveLength(2);
          expect(floor.groundItems.some((p) => p.x === cx && p.y === cy), `bridge reward seed ${seed}`).toBe(true);
          for (const bridge of bridges) {
            bridge.t.type = TileType.Chasm;
            expect(reachableWithoutHazards(floor).has(index(cx, cy)), `remaining entrance seed ${seed}`).toBe(true);
            expect(reachableWithoutHazards(floor, { x: cx, y: cy }).has(index(floor.entrance.x, floor.entrance.y)), `remaining exit seed ${seed}`).toBe(true);
            bridge.t.type = TileType.CollapsingBridge;
          }
          for (const bridge of bridges) bridge.t.type = TileType.Chasm;
          expect(reachableWithoutHazards(floor).has(index(cx, cy)), `bypass seed ${seed}`).toBe(false);
          for (const bridge of bridges) bridge.t.type = TileType.CollapsingBridge;
        }
      }
    }
    expect(seen.has('lever')).toBe(true);
    expect(seen.has('sluice')).toBe(true);
    expect(seen.has('push_block')).toBe(true);
    expect(seen.has('bridge')).toBe(true);
  }, 180000);
});
