/** TW-802: a company found awake walks as one; the floor's round is walked by a company; swarms come in companies. */
import { describe, expect, it } from 'vitest';
import { companyTurn, KEEP_WITHIN, LEADER_PATIENCE } from '../src/core/companyWalk';
import { createEnemyFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { chebyshev } from '../src/core/fov';
import { TileType, type DungeonFloor, type Enemy } from '../src/core/types';

const floorOf = (depth: number, seed: number, cast = 'WALK') => { let n = 0; return generateFloor(depth, seed, 'normal', () => `e_${n++}`, 25, false, 1, [], { cast }); };
const companies = (f: DungeonFloor) => { const m = new Map<string, Enemy[]>(); for (const e of f.enemies) if (e.companyId && e.hp > 0) m.set(e.companyId, [...(m.get(e.companyId) ?? []), e]); return m; };
const spread = (c: Enemy[]) => Math.max(...c.filter((e) => e.hp > 0).map((e) => chebyshev(e.x, e.y, c[0].x, c[0].y)));

const solo = (seed: string) => { const e = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 }); e.skipStartBoon(); return { floor: () => e.getFloor(), hero: e.state.hero, wait: () => void e.waitTurn() }; };
const party = (seed: string) => {
  const e = new CoopEngine(seed, { seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [{ playerId: 'a', name: 'Ana', heroClass: 'warrior', isBot: false }]);
  return { floor: () => e.getFloor(), hero: e.state.heroes.a, wait: () => void e.handlePlayerCommand('a', { type: 'wait' }, { confirm: true }) };
};

describe('a company awake', () => {
  for (const [name, make] of [['alone', solo], ['in a party', party]] as const) {
    it(`is still together after 150 turns (${name})`, () => {
      let near = 0, all = 0, far = 0;
      for (const seed of ['W1', 'W2', 'W3']) {
        const g = make(seed), f = g.floor();
        // the hero stands unseen: the floor goes about its own business
        g.hero.hp = g.hero.maxHp = 9999;
        const here = f.tiles[g.hero.y * f.width + g.hero.x].roomId;
        const ground = (id: number) => f.tiles.flatMap((t, i) => (t.roomId === id && t.type === TileType.Floor ? [{ x: i % f.width, y: Math.floor(i / f.width) }] : []));
        const room = f.rooms.filter((r) => r.id !== here && ground(r.id).length >= 12).sort((a, b) => chebyshev(b.x, b.y, g.hero.x, g.hero.y) - chebyshev(a.x, a.y, g.hero.x, g.hero.y))[0];
        const spots = ground(room.id);
        const co = spots.slice(0, 3).map((p, i) => Object.assign(createEnemyFromTemplate('gnoll', f.enemies.filter((e) => !e.isBoss)[i].id, p.x, p.y, 'normal'), { companyId: 'co_t', aiState: 'wandering' }));
        const next = f.rooms.filter((r) => r.id !== room.id && r.id !== here && ground(r.id).length >= 6).sort((a, b) => Math.abs(chebyshev(a.x, a.y, room.x, room.y) - 18) - Math.abs(chebyshev(b.x, b.y, room.x, room.y) - 18))[0]; // far enough to lose each other
        Object.assign(co[0], { patrol: [spots[spots.length - 1], ground(next.id)[3]], patrolIdx: 0 });
        f.enemies = co;
        for (let t = 0; t < 150; t++) {
          g.wait();
          if (t % 10 === 9 && co.every((e) => e.hp <= 0 || e.aiState === 'wandering')) { all++; if (spread(co) <= 4) near++; far = Math.max(far, chebyshev(co[0].x, co[0].y, spots[0].x, spots[0].y)); }
        }
      }
      expect(all).toBeGreaterThan(10);
      expect(far).toBeGreaterThan(8); // the round was walked
      expect(near / all).toBeGreaterThan(0.85);
    });
  }

  it('has one leader, passes the lead on, and does not wait for ever', () => {
    const f = floorOf(6, 11);
    const [a, b, c] = [0, 1, 2].map((i) => Object.assign(createEnemyFromTemplate('gnoll', `c${i}`, 10 + i, 10, 'normal'), { companyId: 'co_t', aiState: 'wandering' as const }));
    f.enemies = [a, b, c];
    expect(companyTurn(a, f)).toBeNull();
    expect(companyTurn(b, f)).toEqual({ lead: a });
    a.hp = 0;
    expect(companyTurn(b, f)).toBeNull();
    expect(companyTurn(c, f)).toEqual({ lead: b });
    c.x = b.x + KEEP_WITHIN + 5; // out of step: it waits, goes on a while, and waits again
    for (let i = 0; i < LEADER_PATIENCE; i++) expect(companyTurn(b, f)).toBe('wait');
    expect(companyTurn(b, f)).toBeNull();
    // one that has heard something is followed, whoever led before
    c.aiState = 'investigating' as never;
    expect(companyTurn(b, f)).toEqual({ lead: c });
    // sleepers that were woken keep their own beds
    b.homeRest = true;
    expect(companyTurn(b, f)).toBeNull();
  });
});

describe('who is on a floor', () => {
  it('most foes belong to a group, pairs at most on the first two floors, and a waking company walks the round', () => {
    let foes = 0, grouped = 0, rounds = 0, alone = 0;
    for (const depth of [1, 2, 4, 8, 12, 17, 22]) for (let s = 0; s < 5; s++) {
      const f = floorOf(depth, 500 + s * 97 + depth, `W${s}`);
      for (const e of f.enemies) {
        if (e.isBoss || e.isAlly) continue;
        foes++;
        if (e.companyId || e.encounterId || e.ambushRoom !== undefined || f.rooms[f.tiles[e.y * f.width + e.x].roomId]?.feature === 'nest') grouped++;
      }
      const cs = [...companies(f).values()];
      for (const c of cs) expect(c.length).toBeLessThanOrEqual(depth <= 2 ? 2 : depth <= 5 ? 3 : 4);
      const awake = cs.filter((c) => c[0].aiState === 'wandering');
      if (awake.some((c) => c.some((e) => e.patrol))) rounds++;
      else if (awake.length && f.enemies.some((e) => e.patrol && !e.companyId && !/Rival/.test(e.name) && !e.encounterId)) alone++;
    }
    expect(grouped / foes).toBeGreaterThan(0.58);
    expect(rounds).toBeGreaterThan(alone);
  }, 60_000);
});
