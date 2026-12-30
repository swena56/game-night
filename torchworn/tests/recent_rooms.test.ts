import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { generateFloor } from '../src/core/dungeon';
import { freshFirst, freshPool, recentFrom, roomsMet, setRooms } from '../src/core/recentRooms';
import { hashSeed } from '../src/core/rng';
import { packRooms, unpackRooms } from '../src/core/roomCode';
import { readRunCode, setupOf, setupOfRecord, writeRunCode } from '../src/core/runCode';
import { buildRunRecord, migrateRecord } from '../src/core/runRecord';
import type { GameConfig } from '../src/core/types';

const DEPTHS = [2, 4, 7, 9, 12, 14, 17, 22];
const run = (seed: string, recent?: string[]) =>
  DEPTHS.map((d) => { let n = 0; return generateFloor(d, (hashSeed(seed) ^ hashSeed(`floor-${d}`)) >>> 0, 'normal', () => `r${n++}`, 25, false, 1, [], { cast: seed, recent }); });
const rooms = (seed: string, recent?: string[]) => [...new Set(run(seed, recent).flatMap((f) => setRooms(f).map((r) => r.id)))];

describe('rooms met lately', () => {
  it('change nothing when there are none', () => {
    expect(JSON.stringify(run('RECENT-0', []))).toBe(JSON.stringify(run('RECENT-0')));
  });

  it('wait behind the others, and still come when nothing else is left', () => {
    const defs = ['a', 'b', 'c'].map((id) => ({ id }));
    expect(freshFirst(defs, undefined, 5)).toEqual(defs);
    let behind = 0;
    for (let s = 0; s < 200; s++) {
      expect(freshFirst(defs, ['a'], s)).toHaveLength(3);
      if (freshFirst(defs, ['a'], s)[2].id === 'a') behind++;
      expect(freshPool(defs, ['a', 'b', 'c'], s).length).toBeGreaterThan(0);
    }
    expect(behind).toBeGreaterThan(120);
    expect(behind).toBeLessThan(180);
  });

  it('are shared less by two runs in a row, and the same settings build the same floors', () => {
    let before = 0;
    let after = 0;
    let all = 0;
    let held = 0;
    for (let i = 0; i < 8; i++) {
      const first = rooms(`RECENT-A${i}`);
      const plain = rooms(`RECENT-B${i}`);
      const next = rooms(`RECENT-B${i}`, first);
      before += plain.filter((r) => first.includes(r)).length;
      after += next.filter((r) => first.includes(r)).length;
      all += plain.length;
      held += next.length;
    }
    expect(after).toBeLessThan(before * 0.65);
    // held back, not taken away: a run has about as many set rooms as before
    expect(held).toBeGreaterThan(all * 0.9);
    expect(JSON.stringify(run('RECENT-B1', rooms('RECENT-A1')))).toBe(JSON.stringify(run('RECENT-B1', rooms('RECENT-A1'))));
  }, 60000);

  it('are counted once walked into, kept on the record, and handed on from the last two runs that were not a party', () => {
    const cfg: GameConfig = { seed: 'RECENT-REC', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, recentRooms: ['flooded_crypt', ...rooms('RECENT-A1')].sort() };
    const eng = new GameEngine(cfg);
    const f = eng.getFloor();
    const far = f.rooms.find((r) => !f.tiles.some((t) => t.roomId === r.id && t.explored))!.id;
    f.strange = { id: 'peddlers_rest', roomId: far, x: 1, y: 1, props: [] };
    expect(roomsMet(eng.state)).not.toContain('peddlers_rest');
    for (const t of f.tiles) if (t.roomId === far) t.explored = true;
    expect(roomsMet(eng.state)).toContain('peddlers_rest');
    const rec = buildRunRecord(eng.state, { id: 'x', date: '' });
    expect(rec.rooms).toContain('peddlers_rest');
    expect(setupOfRecord(migrateRecord(JSON.parse(JSON.stringify(rec)))!).recentRooms).toEqual(rooms('RECENT-A1').sort());
    expect(recentFrom([{ rooms: ['p'], party: ['Ann'] }, { rooms: ['b'] }, {}, { rooms: ['a', 'b'] }, { rooms: ['c'] }])).toEqual(['a', 'b']);
  });

  it('travel in a run code, so whoever plays it gets the same floors', () => {
    const recentRooms = rooms('RECENT-A2').sort();
    const cfg: GameConfig = { seed: 'RECENT-CODE', difficulty: 'normal', heroClass: 'mage', maxDepth: 25, recentRooms };
    const back = readRunCode(writeRunCode(setupOf(cfg)));
    expect(back.ok && back.setup.recentRooms).toEqual(recentRooms);
    expect(writeRunCode(setupOf({ ...cfg, recentRooms: [] }))).not.toContain('rooms=');
    expect(unpackRooms('zz')).toBeUndefined();
    expect(unpackRooms(packRooms(['no_such_room']))).toBeUndefined();
  });
});
