/** TW-801: what counts as a fight, and who is given a kill. */
import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { TileType } from '../src/core/types';
import { FIGHT_GAP, watchRun } from '../src/sim/metrics';

function stage() {
  const eng = new GameEngine({ seed: 'FIGHTS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const f = eng.getFloor(), h = eng.state.hero;
  const cx = f.width >> 1, cy = f.height >> 1;
  f.tiles.forEach((t, i) => {
    const x = i % f.width, y = (i / f.width) | 0, inside = Math.abs(x - cx) <= 5 && Math.abs(y - cy) <= 3;
    Object.assign(t, { type: inside ? TileType.Floor : TileType.Wall, visible: inside, explored: inside, fire: 0, toxicGas: 0, oil: 0 });
  });
  Object.assign(f, { enemies: [], barrels: [], chests: [], groundItems: [], sconces: [], signs: undefined, sleepers: undefined, situation: undefined, works: undefined, seeps: [], puzzles: [], explorer: undefined });
  Object.assign(h, { x: cx, y: cy, accuracy: 999, hp: 500, maxHp: 500 });
  const book = watchRun(eng);
  const act = (m: 'moveOrAct' | 'waitTurn', ...a: number[]) => {
    const t = eng.state.turn;
    book.beginCommand(m, a);
    (eng[m] as (...x: number[]) => unknown)(...a);
    book.endCommand(m, a, eng.state.turn - t);
    book.tick();
  };
  let n = 0;
  const foe = (hp = 1, over = {}) => {
    const e = Object.assign(createEnemyFromTemplate('rat', `f${n++}`, cx + 1, cy, 'normal'), { hp, maxHp: hp, dr: 0, defenseSkill: 0, aiState: 'hunting', alerted: true }, over);
    f.enemies = [...f.enemies.filter((q) => q.hp > 0), e];
    return e;
  };
  const slay = (e: { hp: number }) => { for (let i = 0; i < 40 && e.hp > 0; i++) act('moveOrAct', 1, 0); expect(e.hp).toBeLessThanOrEqual(0); };
  return { eng, f, book, act, foe, slay, rest: (turns: number) => { for (let i = 0; i < turns; i++) act('waitTurn'); }, fights: () => book.finish().fightStats! };
}

describe('fight metrics', () => {
  it('two foes with a short breath between them are one fight, and a long one makes two', () => {
    for (const [breath, want] of [[FIGHT_GAP - 4, 1], [FIGHT_GAP + 4, 2]]) {
      const s = stage();
      s.slay(s.foe());
      s.rest(breath);
      s.slay(s.foe());
      expect(s.fights().byBand['1-5'].fights).toBe(want);
    }
  });

  it('resting afterwards is no part of the fight', () => {
    const s = stage();
    s.slay(s.foe());
    s.rest(60);
    const { actions, byBand } = s.fights();
    expect(actions.wait).toBe(0);
    expect(actions.blow).toBeGreaterThan(0);
    expect(byBand['1-5'].turns).toBeLessThan(FIGHT_GAP);
  });

  it('a kill goes to the blow, to the room, or to somebody else', () => {
    const s = stage(), hurt = (e: unknown, source: string) => (s.eng as unknown as { applyDamageToEnemy(e: unknown, n: number, source: string, melee: boolean): void }).applyDamageToEnemy(e, 99, source, false);
    s.slay(s.foe());
    hurt(s.foe(5), 'Powder Keg explosion');
    s.foe(50, { name: 'Rival' });
    hurt(s.foe(5), 'Rival');
    hurt(s.foe(5), 'burning');
    expect(s.fights().kills).toEqual({ blow: 1, art: 0, wand: 0, throw: 0, room: 2, other: 1 });
  });

  it('a company is booked once, with the mates who were near', () => {
    const s = stage();
    const co = { companyId: 'co_1', aiState: 'wandering' as const };
    s.foe(30, co); s.foe(30, { ...co, x: s.eng.state.hero.x + 3 }); s.foe(30, { ...co, x: 1, y: 1 });
    const book = watchRun(s.eng);
    s.f.enemies[0].aiState = 'hunting';
    book.beginCommand('waitTurn', []); s.eng.waitTurn(); book.endCommand('waitTurn', [], 1); book.tick(); book.tick();
    expect(book.finish().fightStats!.companies.wandering).toEqual({ met: 1, mates: 2, near: 1 });
  });

  it('a keg by a foe and an edge behind it are chances the place gave, and a kick over the edge takes one', () => {
    const s = stage();
    const e = s.foe(20), at = (x: number, y: number) => s.f.tiles[y * s.f.width + x];
    s.act('waitTurn');
    at(e.x + 1, e.y).type = TileType.Chasm;
    s.f.barrels = [{ id: 'b', x: e.x + 1, y: e.y + 1, kind: 'explosive', intact: true }];
    s.act('waitTurn');
    const h = s.eng.state.hero;
    Object.assign(e, { x: h.x + 1, y: h.y });
    const t = s.eng.state.turn;
    s.book.beginCommand('kickAt', [e.x, e.y]);
    s.eng.kickAt(e.x, e.y);
    s.book.endCommand('kickAt', [e.x, e.y], s.eng.state.turn - t);
    s.book.tick();
    const { room, ownFire } = s.fights();
    const row = Object.values(room!)[0];
    expect(row).toMatchObject({ fights: 1, near: { keg: 1, drop: 1, setup: 1 }, ready: { drop: 1, keg: 0, setup: 1 }, used: { drop: 1, keg: 0, setup: 1 } });
    expect(ownFire).toBe(0);
  });

  it('a keg is ready only from a safe distance', () => {
    for (const [away, ready] of [[1, 0], [4, 1]]) {
      const s = stage();
      const h = s.eng.state.hero, e = s.foe(20, { x: h.x + away, y: h.y, statuses: [{ kind: 'rooted', duration: 99, power: 1 }] });
      s.f.barrels = [{ id: 'b', x: e.x, y: e.y + 1, kind: 'explosive', intact: true }];
      s.act('waitTurn');
      const row = Object.values(s.fights().room!)[0];
      expect(row.near.keg).toBe(1);
      expect(row.ready.keg).toBe(ready);
    }
  });
});
