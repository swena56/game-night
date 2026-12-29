import { describe, expect, it } from 'vitest';
import { generateFloor, validateFloor } from '../src/core/dungeon';
import { noticeChamber } from '../src/core/actions/world';
import { chamberKindFor, insideChamber } from '../src/core/secretChambers';
import { EventBus } from '../src/core/events';
import { TileType, type DungeonFloor, type Hero, type SimEvent } from '../src/core/types';

let n = 0;
const alloc = () => `sc${n++}`;
function find(depth: number, kind: string): DungeonFloor {
  for (let s = 0; s < 200; s++) {
    const f = generateFloor(depth, (depth * 7919 + s * 104729) >>> 0, 'normal', alloc);
    if (f.chamber?.kind === kind) return f;
  }
  throw new Error(`no ${kind} chamber at depth ${depth}`);
}
function ctxFor(floor: DungeonFloor, heroes: { x: number; y: number }[]) {
  const events: SimEvent[] = [];
  const bus = new EventBus();
  bus.subscribe((e) => events.push(e));
  const logs: string[] = [];
  return { ctx: { floor, events: bus, log: (t: string) => logs.push(t), heroes: () => heroes as Hero[] }, events, logs };
}

describe('secret chambers', () => {
  it('a reliquary sits behind a secret door with a tell in front of it, and holds the region legendary', () => {
    const f = find(3, 'relic');
    const c = f.chamber!;
    expect(f.tiles[c.door.y * f.width + c.door.x].type).toBe(TileType.DoorSecret);
    expect(f.tiles[c.clue.y * f.width + c.clue.x].type).toBe(TileType.Water); // cistern seep
    const relic = f.groundItems.find((g) => insideChamber(c, g.x, g.y));
    expect(relic?.item.templateId).toBe('artifact_emberbox');
    expect(relic?.item.rarity).toBe('legendary');
    expect(validateFloor(f, 25).valid).toBe(true);
  });

  it('is seen, marked, entered and recorded; never twice', () => {
    const f = find(3, 'relic');
    const c = f.chamber!;
    f.tiles[c.clue.y * f.width + c.clue.x].visible = true;
    const hero = { x: c.clue.x, y: c.clue.y };
    const { ctx, events, logs } = ctxFor(f, [hero]);
    noticeChamber(ctx);
    expect(c.clueSeen).toBe(true);
    expect(logs[0]).toContain('Search beside it');
    expect(f.mapNotes?.some((m) => m.x === c.clue.x && m.y === c.clue.y)).toBe(true);
    hero.x = c.x + 1;
    hero.y = c.y + 1;
    noticeChamber(ctx);
    noticeChamber(ctx);
    expect(events.filter((e) => e.type === 'discovery' && e.entry === 'chamber_reliquary').length).toBe(1);
    expect(f.mapNotes?.some((m) => m.x === c.clue.x && m.y === c.clue.y)).toBe(false);
  });

  it("a lair holds the region's named miniboss with its hoard; its death is noted", () => {
    const f = find(7, 'lair');
    const c = f.chamber!;
    const boss = f.enemies.find((e) => e.id === c.minibossId)!;
    expect(boss.name).toBe('The Redactor');
    expect(boss.isElite).toBe(true);
    expect(boss.carriedItems?.length).toBe(2);
    expect(insideChamber(c, boss.x, boss.y)).toBe(true);
    const { ctx, logs } = ctxFor(f, [{ x: 0, y: 0 }]);
    noticeChamber(ctx);
    expect(c.defeated).toBeFalsy();
    boss.hp = 0;
    noticeChamber(ctx);
    expect(c.defeated).toBe(true);
    expect(logs.some((l) => l.includes('lair falls silent'))).toBe(true);
  });

  it('chambers are seeded: the same floor seed always cuts the same chamber', () => {
    const a = generateFloor(13, 99991, 'normal', alloc);
    const b = generateFloor(13, 99991, 'normal', alloc);
    expect(JSON.stringify(a.chamber)).toBe(JSON.stringify(b.chamber));
    expect(chamberKindFor(28, 1)).toBeNull(); // endless: no second reliquary
  });

  it('every region can produce its reliquary and its lair', () => {
    for (const [d, legendary] of [[3, 'artifact_emberbox'], [8, 'artifact_brinkdancer'], [13, 'artifact_ascetic'], [18, 'artifact_mirrorcloth'], [23, 'artifact_emberwake']] as const) {
      const f = find(d, 'relic');
      expect(f.groundItems.filter((g) => g.item.rarity === 'legendary').map((g) => g.item.templateId), `${d}`).toContain(legendary);
    }
    for (const d of [2, 7, 12, 17, 22]) {
      const f = find(d, 'lair');
      expect(f.enemies.some((e) => e.id === f.chamber!.minibossId), `${d}`).toBe(true);
    }
  });
});
