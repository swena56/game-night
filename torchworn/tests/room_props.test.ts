/** TW-805: companies stand by something that can be used on them, and a keg beside them can be set off from afar. */
import { describe, expect, it } from 'vitest';
import { kegShot, missileFor } from '../src/core/actions/barrels';
import { edgeReady, kegReady, nudgeCompanyProps, usableNear } from '../src/core/companies';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { inspectFloor } from '../src/sim/floorValidator';
import { GameEngine } from '../src/core/engine';
import { TileType, type DungeonFloor } from '../src/core/types';

/** A bare lit room around the hero. */
function stage() {
  const eng = new GameEngine({ seed: 'KEGS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const f = eng.getFloor(), h = eng.state.hero;
  h.x = f.width >> 1; h.y = f.height >> 1;
  Object.assign(f, { enemies: [], barrels: [], covers: [], groundItems: [], chests: [], sconces: [] });
  for (let y = h.y - 6; y <= h.y + 6; y++) for (let x = h.x - 6; x <= h.x + 6; x++) Object.assign(f.tiles[y * f.width + x], { type: TileType.Floor, visible: true, explored: true, fire: 0, toxicGas: 0, oil: 0, trap: undefined });
  return { eng, f, h };
}
const foe = (f: DungeonFloor, id: string, x: number, y: number) => { const e = createEnemyFromTemplate('rat', id, x, y, 'normal'); e.aiState = 'hunting'; f.enemies.push(e); return e; };

describe('rooms that matter', () => {
  it('companies gather by something usable, with kegs shared out and none added', () => {
    let companies = 0, near = 0;
    for (let depth = 2; depth <= 24; depth++) {
      if (depth % 5 === 0) continue;
      for (let i = 0; i < 3; i++) {
        let n = 0;
        const f = generateFloor(depth, 7000 + i * 13 + depth, 'normal', () => `k${n++}`);
        expect((f.barrels ?? []).filter((b) => b.kind === 'explosive' || b.kind === 'oil').length).toBeLessThanOrEqual(7);
        const by = new Map<string, typeof f.enemies>();
        for (const e of f.enemies) if (e.companyId) by.set(e.companyId, [...(by.get(e.companyId) ?? []), e]);
        for (const ms of by.values()) {
          companies++;
          if (ms.some((m) => usableNear(f, m.x, m.y, ms.map((q) => q.kind)) !== null)) near++;
        }
      }
    }
    expect(companies).toBeGreaterThan(60);
    expect(near / companies).toBeGreaterThan(0.8);
  }, 30_000);

  it('a quarter of the groups on a floor stand by a keg or an edge that would work at once, and nobody stands on anybody', () => {
    let groups = 0, ready = 0;
    for (const depth of [2, 4, 7, 9, 12, 14, 17, 19, 22, 24]) for (let i = 0; i < 5; i++) {
      let n = 0;
      const f = generateFloor(depth, 31000 + i * 17 + depth, 'normal', () => `k${n++}`), why = `depth ${depth} seed ${31000 + i * 17 + depth}`;
      expect(inspectFloor(f), why).toEqual([]);
      const foes = f.enemies.filter((e) => !e.isBoss), kegs = (f.barrels ?? []).filter((b) => b.kind === 'explosive');
      const solid = [...foes, ...(f.barrels ?? [])].map((o) => `${o.x},${o.y}`);
      expect(new Set(solid).size, why).toBe(solid.length);
      const by = new Map<string, typeof foes>();
      for (const e of foes) { const k = e.companyId ?? `r${f.tiles[e.y * f.width + e.x].roomId}`; by.set(k, [...(by.get(k) ?? []), e]); }
      for (const ms of by.values()) { groups++; if (kegs.some((k) => kegReady(f, k, ms)) || ms.some((m) => edgeReady(f, m, m))) ready++; }
    }
    console.log(`ready ${ready} of ${groups}`);
    expect(ready / groups).toBeGreaterThan(0.2);
  }, 30_000);

  it('a keg is rolled up beside a sleeper, and a sleeper is stood by the chasm in its room', () => {
    const { f, h } = stage();
    for (const t of f.tiles) if (t.type !== TileType.Floor) t.roomId = undefined as never;
    const x0 = h.x - 6, y0 = h.y - 6;
    f.rooms = [{ ...f.rooms[0], id: 0, x: x0, y: y0, w: 13, h: 13 }];
    for (let y = y0; y < y0 + 13; y++) for (let x = x0; x < x0 + 13; x++) f.tiles[y * f.width + x].roomId = 0;
    Object.assign(f, { entrance: { x: x0, y: y0 }, exit: { x: x0 + 12, y: y0 }, encounters: [] });
    const e = foe(f, 'a', h.x + 1, h.y + 1);
    e.aiState = 'sleeping';
    const keg = { id: 'keg', x: x0 + 2, y: y0 + 10, kind: 'explosive' as const, intact: true };
    f.barrels = [keg];
    nudgeCompanyProps(f, 1);
    expect(Math.max(Math.abs(keg.x - e.x), Math.abs(keg.y - e.y))).toBe(1);
    Object.assign(keg, { x: x0 + 2, y: y0 + 10 });
    f.tiles[(h.y + 1) * f.width + h.x + 4].type = TileType.Chasm;
    expect(edgeReady(f, e, e)).toBe(false);
    nudgeCompanyProps(f, 1);
    expect(edgeReady(f, e, e)).toBe(true);
    expect([keg.x, keg.y]).toEqual([x0 + 2, y0 + 10]); // the edge will do
  });

  it('plain water and grass are not something to use; water is when one of them carries a charge', () => {
    const { f, h } = stage();
    f.tiles[h.y * f.width + h.x + 1].type = TileType.Water;
    f.tiles[h.y * f.width + h.x + 2].type = TileType.HighGrass;
    expect(usableNear(f, h.x, h.y, ['rat'])).toBeNull();
    expect(usableNear(f, h.x, h.y, ['spark_automaton'])).toBe(1);
  });

  it('a keg shot is offered only with foes beside it and the hero clear, and it does what it says', () => {
    const { eng, f, h } = stage();
    const keg = { id: 'keg', x: h.x + 4, y: h.y, kind: 'explosive' as const, intact: true };
    f.barrels = [keg];
    expect(kegShot(f, h)).toBeNull();
    const a = foe(f, 'a', h.x + 5, h.y), b = foe(f, 'b', h.x + 4, h.y + 1);
    a.hp = a.maxHp = b.hp = b.maxHp = 200;
    expect(kegShot(f, h)).toMatchObject({ x: keg.x, y: keg.y, foes: 2 });
    h.inventory.push(createItemFromTemplate('throwing_stone', 'st', { identified: true, quantity: 2 }));
    const stone = missileFor(h)!;
    expect(eng.throwItem(stone.id, keg.x, keg.y)).toBe(true);
    expect(keg.intact).toBe(false);
    expect(Math.min(200 - a.hp, 200 - b.hp)).toBeGreaterThan(5);
    f.barrels = [{ ...keg, x: h.x + 2, intact: true }];
    expect(kegShot(f, h), 'too close to be safe').toBeNull();
    a.isAlly = true;
    f.barrels = [{ ...keg, intact: true }];
    expect(kegShot(f, h), 'a friend beside it').toBeNull();
  });
});
