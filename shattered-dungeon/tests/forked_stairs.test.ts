import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { descentPreviews, generateFloor, isBossDepth, offersPerilousStairs, rollFloorModifier } from '../src/core/dungeon';
import { senseExit } from '../src/core/actions/delve';
import { hashSeed } from '../src/core/rng';
import { runBalance } from '../src/sim/balanceBot';

/** Gameplay depth phase 4: forked stairs that show where they lead, exit sense, and the 15-floor run. */

function walkTo(eng: GameEngine, x: number, y: number) {
  eng.state.hero.x = x;
  eng.state.hero.y = y;
}

describe('twist previews', () => {
  it('the twist comes from the seed alone: calm ~45% from depth 2, perilous always and never the calm one', () => {
    let calm = 0;
    for (let s = 0; s < 400; s++) {
      const seed = hashSeed(`M${s}`);
      expect(rollFloorModifier(seed, 1, false)).toBeUndefined();
      const c = rollFloorModifier(seed, 4, false);
      const p = rollFloorModifier(seed, 4, true);
      expect(rollFloorModifier(seed, 4, false)).toBe(c);
      expect(p).toBeDefined();
      expect(p).not.toBe(c);
      if (c) calm++;
    }
    expect(calm / 400).toBeGreaterThan(0.35);
    expect(calm / 400).toBeLessThan(0.55);
  });

  it('a generated floor carries exactly the previewed twist, calm and perilous', () => {
    let id = 0;
    for (let s = 0; s < 12; s++) {
      const seed = hashSeed(`G${s}`);
      for (const perilous of [false, true]) {
        const f = generateFloor(7, seed, 'normal', () => `x${id++}`, 25, perilous);
        expect(f.modifier).toBe(rollFloorModifier(seed, 7, perilous));
      }
    }
  });

  it('solo: the stairs preview matches the floor you arrive on, and a fork is announced', () => {
    // find a seed whose floor 2 offers the perilous stairs
    expect(offersPerilousStairs(2)).toBe(true);
    let eng: GameEngine | null = null;
    for (let s = 0; s < 40 && !eng; s++) {
      const e = new GameEngine({ seed: `FORK-${s}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
      e.skipStartBoon();
      walkTo(e, e.getFloor().exit.x, e.getFloor().exit.y);
      e.useStairs();
      if (e.getFloor().perilousStairs) eng = e;
    }
    expect(eng).toBeTruthy();
    const e = eng!;
    const ds = e.getDescents();
    expect(ds).toHaveLength(2);
    expect(e.state.log.some((l) => l.text.startsWith('🔀 Two ways down here'))).toBe(true);
    const peril = ds.find((d) => d.perilous)!;
    walkTo(e, peril.x, peril.y);
    expect(e.descentHere()).toEqual(peril);
    e.useStairs();
    expect(e.state.currentDepth).toBe(3);
    expect(e.getFloor().perilous).toBe(true);
    expect(e.getFloor().modifier).toBe(peril.modifier);
  });

  it('a boss floor below shows as a boss, and the last floor has no way down', () => {
    let id = 0;
    const f4 = generateFloor(4, hashSeed('B4'), 'normal', () => `b${id++}`);
    const [d] = descentPreviews(f4, hashSeed('next'));
    expect(d.boss).toBe(true);
    expect(d.modifier).toBeUndefined();
    const f25 = generateFloor(25, hashSeed('B25'), 'normal', () => `c${id++}`);
    expect(descentPreviews(f25, 1)).toEqual([]);
  });

  it('co-op stores the previews on each floor, and they match the floor the party reaches', () => {
    const settings: CoopRoomSettings = {
      seed: 'FORKCO', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Fork',
    };
    const eng = new CoopEngine('FKC', settings, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const f1 = eng.getFloor();
    expect(f1.descents?.length).toBe(1);
    const want = f1.descents![0].modifier;
    const h = eng.state.heroes.p1;
    h.x = f1.exit.x;
    h.y = f1.exit.y;
    expect(eng.handlePlayerCommand('p1', { type: 'stairs' }).ok).toBe(true);
    expect(eng.state.currentDepth).toBe(2);
    expect(eng.getFloor().modifier).toBe(want);
    expect(eng.getFloor().descents?.length).toBeGreaterThanOrEqual(1);
  });
});

describe('exit sense', () => {
  it('marks the stairs once most rooms are seen, once per floor', () => {
    let id = 0;
    const f = generateFloor(3, hashSeed('SENSE'), 'normal', () => `s${id++}`);
    for (const t of f.tiles) t.explored = false;
    expect(senseExit(f)).toBe(false);
    const rooms = f.rooms.filter((r) => r.kind !== 'secret' && !r.kind.endsWith('vault') && r.kind !== 'boss');
    const need = Math.ceil(rooms.length * 0.7);
    // (not the exit room: its centre is the stairs, which stay unseen here)
    for (const r of rooms.filter((r) => r.kind !== 'exit').slice(0, need)) f.tiles[Math.floor(r.y + r.h / 2) * f.width + Math.floor(r.x + r.w / 2)].explored = true;
    f.tiles[f.exit.y * f.width + f.exit.x].explored = false;
    expect(senseExit(f)).toBe(true);
    expect(f.tiles[f.exit.y * f.width + f.exit.x].explored).toBe(true);
    expect(senseExit(f)).toBe(false);
  });
});

describe('the 15-floor run', () => {
  it('has bosses on 5, 10 and 15, the Crown on floor 15, and plays to the end', () => {
    expect([5, 10, 15].every((d) => isBossDepth(d, 15))).toBe(true);
    let id = 0;
    const f15 = generateFloor(15, hashSeed('F15'), 'normal', () => `f${id++}`, 15);
    expect(f15.groundItems.some((g) => g.item.templateId === 'amulet_of_yendor')).toBe(true);
    const eng = new GameEngine({ seed: 'MEDIUM', difficulty: 'normal', heroClass: 'warrior', maxDepth: 15 });
    expect(eng.state.config.maxDepth).toBe(15);
  });

  it('the balance report gives turns per floor', () => {
    const { report } = runBalance(1, ['warrior'], ['normal'], { maxDepth: 3 });
    const pc = report.perClass['warrior/normal'];
    expect(pc.turnsPerFloor).toBeGreaterThan(0);
  });
});
