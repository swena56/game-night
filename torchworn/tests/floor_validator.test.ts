import { describe, expect, it } from 'vitest';
import { generateFloor, lastFloorGen } from '../src/core/dungeon';
import { isPassable } from '../src/core/fov';
import { hashSeed } from '../src/core/rng';
import { checkFloorCase, floorCases, inspectFloor } from '../src/sim/floorValidator';
import { TileType } from '../src/core/types';
import { tryBlock } from '../src/core/variety';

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
    expect(r.generator).toMatch(/^g\d+$/);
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

describe('simulation QA: locks are played, not assumed open', () => {
  it('floors that shipped broken are whole: a treasury key burnt with its keeper, rooms cut off by gaol bars', () => {
    for (const [seed, depth, perilous, party] of [['VF-7', 3, true, 4], ['VF-71', 9, true, 4], ['VF-53', 8, false, 2], ['VF-58', 8, false, 3]] as const) {
      expect(checkFloorCase({ seed, depth, maxDepth: 25, perilous, partySize: party }).issues, `${seed} d${depth}`).toEqual([]);
    }
  });
  it('a gate with a lever that can be reached is no dead end', () => {
    for (const [seed, depth, party] of [['VF-33', 19, 2], ['VF-112', 17, 1]] as const) expect(checkFloorCase({ seed, depth, maxDepth: 25, perilous: false, partySize: party }).issues, seed).toEqual([]);
  });
  it('notices a missing key, a key behind its own door, and a walled-off room', () => {
    const make = () => {
      for (let i = 0; ; i++) {
        let n = 1;
        const f = generateFloor(4, hashSeed(`LOCK-${i}|4`), 'normal', () => `l${n++}`);
        if (f.tiles.some((t) => t.type === TileType.DoorLocked) && !(f.puzzles ?? []).length) return f;
      }
    };
    const rules = (f: ReturnType<typeof make>) => inspectFloor(f).map((i) => i.rule);
    expect(rules(make())).not.toContain('key_order');
    const none = make();
    none.groundItems = none.groundItems.filter((g) => g.item.templateId !== 'iron_key');
    expect(rules(none)).toContain('key_order');
    const inside = make();
    const vault = inside.rooms.find((r) => r.kind === 'treasure')!;
    Object.assign(inside.groundItems.find((g) => g.item.templateId === 'iron_key')!, { x: vault.x + 1, y: vault.y + 1 });
    expect(rules(inside)).toContain('key_order');
    const walled = make();
    walled.tiles.forEach((t) => { if (t.type === TileType.DoorLocked) t.type = TileType.Wall; });
    expect(rules(walled)).toContain('cut_off');
  });
});

describe('nothing walls ground off', () => {
  it('no cover stands on the tile a wall lamp is used from (LAMP-1 floor 24 and others)', () => {
    for (const [seed, depth, partySize, perilous] of [['LAMP-1', 24, 2, false], ['LAMP-10', 8, 3, false], ['LAMP-27', 4, 4, true]] as const)
      expect(checkFloorCase({ seed, depth, maxDepth: 25, perilous, partySize }).issues, seed).toEqual([]);
  });
  it('a statue is not set where a brazier already fills the other way round (FRESH2-83 floor 13)', () => {
    expect(checkFloorCase({ seed: 'FRESH2-83', depth: 13, maxDepth: 25, perilous: true, partySize: 4 }).issues).toEqual([]);
  });
  it.each([TileType.Crate, TileType.Pillar, TileType.Brazier, TileType.Mirror])('tryBlock counts cover (%i) as solid', (cover) => {
    // two ways from left to right; cover fills one, so the other may not be blocked
    const rows = ['#####', '#...#', '#.#.#', '#...#', '#####'];
    const tiles = rows.flatMap((r) => [...r].map((c) => ({ type: c === '#' ? TileType.Wall : TileType.Floor, visible: false, explored: false, fire: 0, toxicGas: 0, paralyticGas: 0, variant: 0, roomId: 0 })));
    const g = { tiles, width: 5, height: 5 };
    tiles[1 * 5 + 2].type = cover;
    expect(tryBlock(g, 1, 1, [{ x: 2, y: 3 }], TileType.Statue)).toBe(false);
    tiles[1 * 5 + 2].type = TileType.Floor;
    expect(tryBlock(g, 1, 1, [{ x: 2, y: 3 }], TileType.Statue)).toBe(true);
  });
});

describe('the first sweep of 1.4.0 on GitHub (160 MAIN seeds)', () => {
  it.each([
    ['MAIN-7', 14, true, 4, 'the sleepers put out the lamp nearby'],
    ['MAIN-26', 3, false, 3, 'the same'],
    ['MAIN-63', 13, true, 4, 'the same'],
    ['MAIN-158', 12, false, 3, 'the same'],
    ['MAIN-16', 17, false, 1, 'perilous stairs behind crates'],
    ['MAIN-133', 21, false, 2, 'a crate across the only way round the lava'],
    ['MAIN-53', 14, false, 2, 'a sealed way entered from solid rock'],
  ] as const)('%s floor %i is whole', (seed, depth, perilous, partySize, _why) => {
    expect(checkFloorCase({ seed, depth, maxDepth: 25, perilous, partySize }).issues).toEqual([]);
  });
});
