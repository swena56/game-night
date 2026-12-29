import { describe, expect, it } from 'vitest';
import { generateSewerFloor, validateFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { TileType } from '../src/core/types';

describe('Procedural Sewer Dungeon Generation', () => {
  it('reproduces identical layouts for identical seeds', () => {
    let idA = 1;
    let idB = 1;
    const f1 = generateSewerFloor(2, hashSeed('DET-SEED-42'), 'normal', () => `a_${idA++}`);
    const f2 = generateSewerFloor(2, hashSeed('DET-SEED-42'), 'normal', () => `a_${idB++}`);

    expect(f1.tiles.map((t) => t.type)).toEqual(f2.tiles.map((t) => t.type));
    expect(f1.entrance).toEqual(f2.entrance);
    expect(f1.exit).toEqual(f2.exit);
    expect(f1.enemies.map((e) => [e.kind, e.x, e.y])).toEqual(f2.enemies.map((e) => [e.kind, e.x, e.y]));
    expect(f1.groundItems.map((g) => [g.item.templateId, g.x, g.y])).toEqual(
      f2.groundItems.map((g) => [g.item.templateId, g.x, g.y])
    );
  });

  // 1,000 floors, 200 a region: one test for them all ran into its time limit on a busy machine
  it.each([0, 1, 2, 3, 4])('validates 1,000 generated floors with zero unreachable exits or keys (region %i of 0-4)', async (region) => {
    const bossByDepth: Record<number, string> = {
      5: 'mire_sovereign',
      10: 'razor_phantom',
      15: 'ironclad_colossus',
      20: 'sovereign_auric',
      25: 'vaelor',
    };
    let checked = 0;
    for (let i = 0; i < 1000; i++) {
      // let the worker report in: vitest gives up on one that is silent for a minute
      if (i % 50 === 0) await new Promise((r) => setImmediate(r));
      const depth = (i % 25) + 1;
      if (Math.floor((depth - 1) / 5) !== region) continue;
      checked++;
      let seq = 1;
      const floor = generateSewerFloor(depth, hashSeed(`SEED-25-${i}`), 'normal', () => `e_${seq++}`);
      const res = validateFloor(floor);
      expect(res.valid, `Seed ${i} depth ${depth} failed: ${res.reason}`).toBe(true);
      if (depth % 5 === 0) {
        expect(floor.enemies.some((e) => e.isBoss && e.kind === bossByDepth[depth])).toBe(true);
        expect(floor.tiles.some((t) => t.type === TileType.BossExitLocked)).toBe(true);
        if (depth === 15) {
          expect(floor.tiles.filter((t) => t.type === TileType.PylonInactive).length).toBe(4);
        }
        if (depth === 25) {
          expect(floor.tiles.some((t) => t.type === TileType.Lava)).toBe(true);
        }
      }
    }
    expect(checked).toBe(200);
  }, 120000);

  it('generates puzzle rooms (barricade, chasm, library, statue) with guaranteed reachable solutions', () => {
    let sawBarricade = false;
    let sawChasm = false;
    let sawLibrary = false;
    let sawStatue = false;
    for (let i = 0; i < 60; i++) {
      let seq = 1;
      const floor = generateSewerFloor(2, hashSeed(`PUZZLE-${i}`), 'normal', () => `p_${seq++}`);
      expect(validateFloor(floor).valid).toBe(true);
      if (floor.rooms.some((r) => r.kind === 'barricade_vault')) sawBarricade = true;
      if (floor.rooms.some((r) => r.kind === 'chasm_vault')) sawChasm = true;
      if (floor.rooms.some((r) => r.kind === 'library')) sawLibrary = true;
      if (floor.rooms.some((r) => r.kind === 'statue')) sawStatue = true;
    }
    expect(sawBarricade).toBe(true);
    expect(sawChasm).toBe(true);
    expect(sawLibrary).toBe(true);
    expect(sawStatue).toBe(true);
  });
});
