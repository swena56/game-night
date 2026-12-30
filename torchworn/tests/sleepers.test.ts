/** The Sleepers: the room that asks for the torch to be put out (sleepers.ts). */
import { describe, expect, it } from 'vitest';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { illuminationAt } from '../src/core/illumination';
import { findPath } from '../src/core/pathfinding';
import { inspectFloor } from '../src/sim/floorValidator';
import { quietReach, SLEEPERS_FROM, SLEEPERS_OIL_FROM } from '../src/core/sleepers';
import { kickSetup } from '../src/core/combatTactics';
import { seenRead } from '../src/ui/hud/lightRead';
import { TileType, type DungeonFloor } from '../src/core/types';

/** Foes put on a floor by hand get no turns until the turn order knows them. */
const schedule = (eng: GameEngine, id: string) => (eng as unknown as { scheduler: { add(id: string, at: number): void } }).scheduler.add(id, eng.state.time + 0.5);
const gen = (depth: number, seed: number, chambers = true): DungeonFloor => {
  let n = 0;
  return generateFloor(depth, seed, 'normal', () => `id${n++}`, 25, false, 1, [], { chambers });
};
const floors: { f: DungeonFloor; depth: number; seed: number }[] = [];
for (const depth of [2, 4, 7, 9, 12, 14, 17, 19, 22, 24]) for (let i = 1; i <= 12; i++) floors.push({ f: gen(depth, i * 6151 + depth), depth, seed: i * 6151 + depth });
const placed = floors.filter((o) => o.f.sleepers);
const asleep = (f: DungeonFloor) => f.enemies.filter((e) => e.hp > 0 && e.aiState === 'sleeping' && f.tiles[e.y * f.width + e.x].roomId === f.sleepers!.roomId);

describe('the sleepers', () => {
  it('are on many floors, in every region, and never on the first', () => {
    const share = placed.length / floors.length;
    console.log('share', share.toFixed(2), [2, 4, 7, 9, 12, 14, 17, 19, 22, 24].map((d) => `${d}:${placed.filter((o) => o.depth === d).length}`).join(' '));
    expect(share).toBeGreaterThan(0.35);
    expect(new Set(placed.map((o) => o.f.region)).size).toBe(5);
    for (let s = 1; s < 6; s++) expect(gen(SLEEPERS_FROM - 1, s).sleepers).toBeUndefined();
  });

  it('lie in the dark, and a quiet way leads to the find past all of them', () => {
    for (const { f, depth, seed } of placed) {
      const why = `depth ${depth} seed ${seed}`;
      const s = f.sleepers!;
      expect(asleep(f).length, why).toBeGreaterThanOrEqual(2);
      expect(f.groundItems.some((g) => g.x === s.x && g.y === s.y), why).toBe(true);
      expect(illuminationAt(f, s.x, s.y).brightness, why).toBeLessThan(0.3);
      expect(quietReach(f, asleep(f)).has(s.y * f.width + s.x), why).toBe(true);
      expect(inspectFloor(f), why).toEqual([]);
    }
  });

  it('bring no foes and no copies of anything, and one flask more where oil is short', () => {
    for (const { f, depth, seed } of placed) {
      const ids = f.groundItems.map((g) => g.item.id);
      expect(new Set(ids).size, `depth ${depth} seed ${seed}`).toBe(ids.length);
      expect(new Set(f.enemies.map((e) => `${e.x},${e.y}`)).size).toBe(f.enemies.length);
      const s = f.sleepers!;
      const oil = f.groundItems.filter((g) => g.item.templateId === 'oil_flask' && Math.max(Math.abs(g.x - s.x), Math.abs(g.y - s.y)) <= 1).length;
      expect(oil).toBe(depth >= SLEEPERS_OIL_FROM ? 1 : 0);
    }
  });

  it('are the same for the same seed, and stay out of matches', () => {
    const a = placed[0];
    expect(JSON.stringify(gen(a.depth, a.seed))).toBe(JSON.stringify(a.f));
    for (const o of placed.slice(0, 6)) expect(gen(o.depth, o.seed, false).sleepers).toBeUndefined();
  });

  /** Walk a real hero through the door and to the find, along the quiet way. How many woke? */
  function walkIn(o: (typeof placed)[number], dark: boolean): { woke: number; there: boolean } {
    const eng = new GameEngine({ seed: `NAP-${o.seed}`, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    eng.skipStartBoon();
    const f = structuredClone(o.f);
    const s = f.sleepers!, beds = asleep(f);
    f.enemies = beds;
    const hero = eng.state.hero;
    hero.maxHp = hero.hp = 9999;
    hero.torchStance = dark ? 'doused' : 'bright';
    hero.sneaking = dark;
    eng.state.floors[eng.state.currentDepth] = f;
    for (const e of beds) schedule(eng, e.id);
    const quiet = quietReach(f, beds);
    const shut = new Set(f.tiles.map((_, i) => i).filter((i) => !quiet.has(i)));
    const way = findPath(f, f.entrance.x, f.entrance.y, s.x, s.y, { occupied: shut });
    if (!way.length) throw new Error(`no way in, depth ${o.depth} seed ${o.seed}`);
    const from = way[Math.max(0, way.length - 9)];
    hero.x = from.x; hero.y = from.y;
    eng.recomputeFOV();
    for (const p of way.slice(Math.max(0, way.length - 9) + 1)) {
      if (beds.some((e) => e.aiState !== 'sleeping')) break;
      eng.moveOrAct(p.x - hero.x, p.y - hero.y);
    }
    return { woke: beds.filter((e) => e.aiState !== 'sleeping').length, there: hero.x === s.x && hero.y === s.y };
  }

  it('sleep on when a dark hero creeps to the find, and wake to a bright one', () => {
    const some = placed.filter((_, i) => i % 3 === 0).slice(0, 14);
    const dark = some.map((o) => walkIn(o, true));
    const bright = some.map((o) => walkIn(o, false));
    console.log('dark', JSON.stringify(dark), 'bright', JSON.stringify(bright));
    expect(dark.filter((r) => r.woke === 0 && r.there).length).toBeGreaterThanOrEqual(some.length * 0.85);
    expect(bright.filter((r) => r.woke > 0).length).toBeGreaterThanOrEqual(some.length * 0.7);
  });
});

describe('what the screen says', () => {
  const ground = (marks: Record<string, TileType>) => {
    const eng = new GameEngine({ seed: 'KICK', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    eng.skipStartBoon();
    const f = eng.getFloor();
    for (const t of f.tiles) Object.assign(t, { type: TileType.Floor, visible: true, explored: true, fire: 0 });
    f.enemies = f.enemies.slice(0, 1);
    Object.assign(f.enemies[0], { x: 10, y: 10, hp: 20, kind: 'rat', isBoss: false, scale: 1, isAlly: false });
    for (const [k, type] of Object.entries(marks)) { const [x, y] = k.split(',').map(Number); f.tiles[y * f.width + x].type = type; }
    return { eng, f, foe: f.enemies[0] };
  };

  it('a kick hint names the ground and the side, and says nothing on plain floor', () => {
    const { f, foe } = ground({ '11,10': TileType.Chasm });
    expect(kickSetup(f, { x: 9, y: 10 }, foe)).toMatchObject({ x: 9, y: 10, now: true, label: 'into the chasm' });
    expect(kickSetup(f, { x: 10, y: 8 }, foe)).toMatchObject({ x: 9, y: 10, now: false });
    f.tiles[10 * f.width + 11].visible = false; // what can't be seen is not given away
    expect(kickSetup(f, { x: 9, y: 10 }, foe)).toBeNull();
    const plain = ground({});
    expect(kickSetup(plain.f, { x: 9, y: 10 }, plain.foe)).toBeNull();
  });

  it('the seen-from tag follows the flame, and warns when other light gives a dark hero away', () => {
    const { eng } = ground({});
    const h = eng.state.hero;
    const read = (torchStance: 'bright' | 'low' | 'doused', lit = false) => seenRead({ ...h, torchFuel: 500, torchStance }, lit);
    expect([read('bright').range, read('low').range, read('doused').range]).toEqual([8, 6, 2]);
    expect(read('doused', true)).toMatchObject({ range: 8, tone: 'warn' });
  });
});
