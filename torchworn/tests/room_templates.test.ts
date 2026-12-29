import { describe, expect, it } from 'vitest';
import { generateFloor } from '../src/core/dungeon';
import { ROOM_TEMPLATES } from '../src/core/roomTemplates';
import { isPassable } from '../src/core/fov';
import { TileType, type DungeonFloor } from '../src/core/types';

/** Dungeon identity round: handcrafted room templates inside procedural floors. */

function gen(depth: number, seed: number): DungeonFloor {
  let n = 0;
  return generateFloor(depth, seed, 'normal', () => `id${n++}`, 25);
}

function reach(floor: DungeonFloor): Uint8Array {
  const seen = new Uint8Array(floor.width * floor.height);
  const q = [floor.entrance.y * floor.width + floor.entrance.x];
  seen[q[0]] = 1;
  for (let h = 0; h < q.length; h++) {
    const x = q[h] % floor.width;
    const y = (q[h] - x) / floor.width;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
      const k = ny * floor.width + nx;
      const t = floor.tiles[k].type;
      const open = isPassable(t, false) || t === TileType.DoorSecret || t === TileType.DoorLocked || t === TileType.SealedDoor || t === TileType.Barricade || t === TileType.VaultGate;
      if (seen[k] || !open || t === TileType.Lava || t === TileType.Chasm) continue;
      seen[k] = 1;
      q.push(k);
    }
  }
  return seen;
}

describe('handcrafted room templates', () => {
  // standard (non-boss) depths in every region
  const depths = [2, 3, 7, 8, 12, 13, 17, 18, 22, 23];
  const floors: DungeonFloor[] = [];
  for (const d of depths) for (let s = 1; s <= 30; s++) floors.push(gen(d, s * 1013 + d));

  it('every region gets its template on some floors, and only its own', () => {
    const byRegion: Record<string, Set<string>> = {};
    for (const f of floors) for (const v of f.vignettes ?? []) (byRegion[f.region] ??= new Set()).add(v.templateId);
    for (const t of ROOM_TEMPLATES) expect(byRegion[t.region]?.has(t.id), t.id).toBe(true);
    for (const f of floors) for (const v of f.vignettes ?? []) expect(ROOM_TEMPLATES.find((t) => t.id === v.templateId)?.region).toBe(f.region);
    const share = floors.filter((f) => f.vignettes?.length).length / floors.length;
    expect(share).toBeGreaterThan(0.12);
    expect(share).toBeLessThan(0.7);
  });

  it('places a reward, marks the room, and never cuts off the exit or the reward', () => {
    for (const f of floors) {
      for (const v of f.vignettes ?? []) {
        expect(f.rooms[v.roomId].template).toBe(v.templateId);
        expect(f.groundItems.some((g) => g.x === v.x && g.y === v.y)).toBe(true);
        const r = reach(f);
        expect(r[f.exit.y * f.width + f.exit.x], `exit on ${f.depth}`).toBe(1);
        expect(r[v.y * f.width + v.x], `reward on ${f.depth} ${v.templateId}`).toBe(1);
        // no enemy stands inside a blocking template tile
        for (const e of f.enemies) expect(isPassable(f.tiles[e.y * f.width + e.x].type, true) || e.kind === 'mimic').toBe(true);
      }
    }
  });

  it('same seed, same floor', () => {
    const a = gen(12, 4242);
    const b = gen(12, 4242);
    expect(a.vignettes).toEqual(b.vignettes);
    expect(a.tiles.map((t) => t.type)).toEqual(b.tiles.map((t) => t.type));
  });
});
