/** Reactive dungeon: the rooms where the systems meet, over many generated floors. */
import { describe, expect, it } from 'vitest';
import { generateFloor } from '../src/core/dungeon';
import { checkFloorCase, floorCases, inspectFloor } from '../src/sim/floorValidator';
import { SITUATIONS, SITUATION_CHANCE, bypassable, situationDef } from '../src/core/situations';
import { TileType, type DungeonFloor } from '../src/core/types';

function gen(depth: number, seed: number, chambers = true): DungeonFloor {
  let n = 0;
  return generateFloor(depth, seed, 'normal', () => `id${n++}`, 25, false, 1, [], { chambers });
}

const DEPTHS = [2, 4, 7, 9, 12, 14, 17, 19, 22, 24];
const floors: { f: DungeonFloor; depth: number; seed: number }[] = [];
for (const depth of DEPTHS) for (let i = 1; i <= 24; i++) floors.push({ f: gen(depth, i * 7919 + depth), depth, seed: i * 7919 + depth });
const placed = floors.filter((o) => o.f.situation);

describe('situations', () => {
  it('turn up often enough to matter and not on every floor', () => {
    const share = placed.length / floors.length;
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThanOrEqual(SITUATION_CHANCE + 0.1);
  });

  it('every one of them is found, with what it is made of', () => {
    const seen = new Set(placed.map((o) => o.f.situation!.id));
    expect([...seen].sort()).toEqual(SITUATIONS.map((s) => s.id).sort());
    for (const { f, depth, seed } of placed) {
      const sit = f.situation!;
      const def = situationDef(sit.id)!;
      const why = `${sit.id} depth ${depth} seed ${seed}`;
      const room = f.tiles.filter((t) => t.roomId === sit.roomId);
      const count = (t: TileType) => room.filter((c) => c.type === t).length;
      expect(def.regions, why).toContain(f.region);
      expect(depth, why).toBeGreaterThanOrEqual(def.minDepth);
      if (sit.id === 'flooded_hall') expect(count(TileType.Water), why).toBeGreaterThanOrEqual(9);
      if (sit.id === 'overgrown_den') expect(count(TileType.HighGrass), why).toBeGreaterThanOrEqual(8);
      if (sit.id === 'powder_store') expect(f.barrels!.filter((b) => b.kind === 'explosive' && f.tiles[b.y * f.width + b.x].roomId === sit.roomId).length, why).toBeGreaterThanOrEqual(3);
      if (sit.id === 'dead_sanctuary') expect(f.sconces!.filter((s) => s.roomId === sit.roomId && !s.lit).length, why).toBeGreaterThanOrEqual(2);
      if (sit.id === 'choked_cellar') {
        expect(f.seeps, why).toHaveLength(1);
        expect(bypassable(f, f.rooms.find((r) => r.id === sit.roomId)!), why).toBe(true);
      }
    }
  });

  it('none of them breaks a floor', () => {
    for (const { f, depth, seed } of placed) expect(inspectFloor(f), `${f.situation!.id} depth ${depth} seed ${seed}`).toEqual([]);
  });

  it('a powder store leaves the way round the lava open (its crate once closed it)', () => {
    for (const c of floorCases(86).filter((o) => o.depth === 22 && o.partySize === 3 && ['VF-18', 'VF-86'].includes(o.seed))) expect(checkFloorCase(c).issues, c.seed).toEqual([]);
  });

  it('the same seed builds the same one, and a match has none', () => {
    const a = placed[0];
    expect(JSON.stringify(gen(a.depth, a.seed))).toBe(JSON.stringify(a.f));
    for (const { depth, seed } of placed.slice(0, 10)) expect(gen(depth, seed, false).situation).toBeUndefined();
  });

  it('each says what it answers to, and has several ways through', () => {
    for (const s of SITUATIONS) {
      expect(s.ways.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.lore.length, s.id).toBeLessThan(190);
    }
  });
});
