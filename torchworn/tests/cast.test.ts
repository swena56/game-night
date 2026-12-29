// Each run draws a cast (roadmap TW-404): a quarter of a region's creatures sit a run out, and only the seed decides which.
import { describe, expect, it } from 'vitest';
import { castOut, LESSON_KINDS, MIN_FLOOR_KINDS } from '../src/core/cast';
import { generateFloor, regionSpawnTable } from '../src/core/dungeon';
import { ENCOUNTER_DEFS, encounterPool } from '../src/core/encounters';
import { GameEngine } from '../src/core/engine';
import { hashSeed } from '../src/core/rng';
import type { EnemyKind, RegionId } from '../src/core/types';

const REGIONS: RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];
const tables = (r: RegionId) => [1, 2, 3, 4, 5].map((l) => regionSpawnTable(r, l));
const seeds = Array.from({ length: 60 }, (_, i) => `CAST-${i}`);

describe('each run draws a cast', () => {
  it('leaves some kinds out of every region, the same ones for the same seed', () => {
    for (const r of REGIONS) {
      const seen = new Set<string>();
      for (const s of seeds) {
        const out = castOut(s, r, tables(r));
        expect(out.size, `${r} ${s}`).toBeGreaterThan(0);
        expect([...castOut(s, r, tables(r))]).toEqual([...out]);
        seen.add([...out].sort().join());
      }
      expect(seen.size, r).toBeGreaterThan(8);
    }
  });

  it('never empties a floor: each keeps four kinds, or all it had', () => {
    for (const r of REGIONS) for (const s of seeds) {
      const out = castOut(s, r, tables(r));
      for (const t of tables(r)) {
        const had = t.filter((e) => e.weight > 0);
        expect(had.filter((e) => !out.has(e.item)).length).toBeGreaterThanOrEqual(Math.min(MIN_FLOOR_KINDS, had.length));
      }
    }
  });

  it('lets every kind sit out sometimes, but for those a thin floor cannot spare', () => {
    for (const r of REGIONS) {
      const all = new Set(tables(r).flat().filter((e) => e.weight > 0).map((e) => e.item));
      const thin = new Set<EnemyKind>(tables(r).map((t) => t.filter((e) => e.weight > 0)).filter((t) => t.length <= MIN_FLOOR_KINDS).flat().map((e) => e.item));
      const everOut = new Set(Array.from({ length: 400 }, (_, i) => [...castOut(`E${i}`, r, tables(r))]).flat());
      expect([...all].filter((k) => !thin.has(k) && !LESSON_KINDS.has(k) && !everOut.has(k)), r).toEqual([]);
      for (const k of LESSON_KINDS) expect(everOut.has(k), `${k} teaches floors 1 and 2`).toBe(false);
    }
  });

  it('keeps a set piece away when one of its creatures is, and never leaves a region without one', () => {
    for (const r of REGIONS) for (const s of seeds) {
      const away = castOut(s, r, tables(r));
      const pool = encounterPool(r, ENCOUNTER_DEFS.map((d) => d.id), away);
      expect(pool.length).toBeGreaterThan(0);
      const clean = encounterPool(r, ENCOUNTER_DEFS.map((d) => d.id)).filter((d) => !d.members.some((m) => away.has(m.kind)));
      if (clean.length) expect(pool).toEqual(clean);
    }
  });

  it('changes who is there and not the floor itself', () => {
    let changed = 0;
    for (let i = 0; i < 12; i++) {
      let a = 0, b = 0;
      const seed = hashSeed(`floor|${i}`);
      const plain = generateFloor(8, seed, 'normal', () => `a${a++}`);
      const cast = generateFloor(8, seed, 'normal', () => `a${b++}`, 25, false, 1, [], { cast: `CAST-${i}` });
      expect(cast.width).toBe(plain.width);
      expect(cast.entrance).toEqual(plain.entrance);
      if (cast.enemies.map((e) => e.kind).join() !== plain.enemies.map((e) => e.kind).join()) changed++;
    }
    expect(changed).toBeGreaterThan(6);
  }, 60000);

  it('the engine uses it: wanderers on ordinary floors come from the cast', () => {
    let strangers = 0, wanderers = 0;
    for (const s of seeds.slice(0, 6)) {
      const eng = new GameEngine({ seed: s, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 } as ConstructorParameters<typeof GameEngine>[0]);
      eng.debugJumpFloor(8);
      const f = eng.getFloor();
      if (f.depth !== 8) continue;
      const away = castOut(s, 'prison', tables('prison'));
      for (const e of f.enemies) { wanderers++; if (away.has(e.kind)) strangers++; }
    }
    expect(wanderers).toBeGreaterThan(20);
    // quest targets, nests and marked rooms still ask for a creature by name
    expect(strangers / wanderers).toBeLessThan(0.12);
  }, 60000);
});
