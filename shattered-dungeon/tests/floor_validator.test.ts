import { describe, expect, it } from 'vitest';
import { generateFloor, lastFloorGen } from '../src/core/dungeon';
import { isPassable } from '../src/core/fov';
import { hashSeed } from '../src/core/rng';
import { checkFloorCase, floorCases, inspectFloor } from '../src/sim/floorValidator';
import { TileType } from '../src/core/types';

describe('production readiness §5: final-floor validation', () => {
  it('a prison room template no longer stamps a gallows post onto the rescue quest-giver (VF-5/VF-6/VF-17 floor 9)', () => {
    for (const [seed, party] of [['VF-5', 2], ['VF-6', 3], ['VF-17', 2]] as const) {
      let n = 1;
      const f = generateFloor(9, hashSeed(`${seed}|9`), 'normal', () => `t${n++}`, 25, false, party);
      const q = f.questNpc!;
      expect(q, seed).toBeTruthy();
      expect(isPassable(f.tiles[q.y * f.width + q.x].type), `${seed} quest NPC tile is ${TileType[f.tiles[q.y * f.width + q.x].type]}`).toBe(true);
      if (q.prisonerX !== undefined) expect(isPassable(f.tiles[q.prisonerY! * f.width + q.prisonerX].type)).toBe(true);
      expect(inspectFloor(f, 25, party).filter((i) => !i.rule.startsWith('warn:'))).toEqual([]);
    }
  });

  it('records attempts and fallback for every generated floor', () => {
    const r = checkFloorCase({ seed: 'VF-0', depth: 3, maxDepth: 25, perilous: false, partySize: 1 });
    expect(r.attempts).toBeGreaterThanOrEqual(1);
    expect(r.attempts).toBe(lastFloorGen.attempts);
    expect(r.fallback).toBe(false);
    expect(r.generator).toMatch(/^\d{4}-\d\d-\d\d/);
  });

  it('every depth of both run lengths, party sizes 1–4 and perilous floors pass all rules (6 seeds)', () => {
    const bad = floorCases(6, 'VFT').map(checkFloorCase).filter((r) => r.issues.length);
    expect(bad.map((r) => `${r.seed} d${r.depth}/${r.maxDepth}: ${r.issues.map((i) => i.detail).join('; ')}`)).toEqual([]);
  }, 60000);

  it('flags a stamped block on an actor and a stranded exit', () => {
    let n = 1;
    const f = generateFloor(2, hashSeed('VF-neg|2'), 'normal', () => `n${n++}`);
    const e = f.enemies.find((x) => !x.isBoss)!;
    f.tiles[e.y * f.width + e.x].type = TileType.Wall;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) f.tiles[(f.exit.y + dy) * f.width + f.exit.x + dx].type = TileType.Wall;
    const rules = inspectFloor(f).map((i) => i.rule);
    expect(rules).toContain('enemy_tile');
    expect(rules).toContain('core');
  });
});

describe('production readiness §5: quest-givers outside vaults', () => {
  it('VF-50 floor 22 and VF-112 floor 17 put the quest-giver in a reachable ordinary room', () => {
    for (const [seed, depth, party] of [['VF-50', 22, 3], ['VF-112', 17, 1]] as const) {
      const r = checkFloorCase({ seed, depth, maxDepth: 25, perilous: false, partySize: party });
      expect(r.issues, seed).toEqual([]);
    }
  });
});

describe('production readiness §5: world stamps are validated too', () => {
  it('story scenes, regional rooms and loose documents keep out of barred vaults and cut-off cave pockets', () => {
    const cases = [['VF-130', 8, false, 3], ['VF-183', 6, true, 4], ['VF-185', 6, false, 2], ['VF-261', 13, false, 2], ['REL1-143', 13, true, 4]] as const;
    for (const [seed, depth, perilous, party] of cases) {
      const r = checkFloorCase({ seed, depth, maxDepth: 25, perilous, partySize: party });
      expect(r.issues, `${seed} d${depth}`).toEqual([]);
    }
  });

  it('story scenes and landmarks placed after the core check cannot strand items or force lava (VG sweep)', () => {
    const cases = [['VG-205', 11, false, 2], ['VG-239', 8, true, 4], ['VG-270', 22, false, 3], ['VG-291', 9, true, 4], ['VG-370', 8, false, 3]] as const;
    for (const [seed, depth, perilous, party] of cases) {
      const r = checkFloorCase({ seed, depth, maxDepth: 25, perilous, partySize: party });
      expect(r.issues, `${seed} d${depth}`).toEqual([]);
    }
  });
});
