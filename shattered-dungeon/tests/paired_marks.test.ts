import { describe, expect, it } from 'vitest';
import { stepsToSafety, wayOut } from '../src/core/bossMarks';
import { BOSS_ATTACKS, BOSS_SCRIPTS } from '../src/core/bossScripts';
import { CoopEngine } from '../src/core/coopEngine';
import { arenaTiles } from '../src/core/encounterShapes';
import { chebyshev } from '../src/core/fov';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import type { DungeonFloor, Enemy, Hero } from '../src/core/types';

const setUp = (floor: DungeonFloor, stage: 2 | 3): Enemy => {
  const boss = floor.enemies.find((e) => e.isBoss)!;
  floor.enemies = [boss];
  Object.assign(boss, { aiState: 'hunting', alerted: true, bossPhase: stage, hp: Math.round(boss.maxHp * (stage === 2 ? 0.55 : 0.25)), stageWard: undefined });
  return boss;
};

/** A hero who only walks off the marks, for `turns` turns. */
function solo(depth: number, seed: number, stage: 2 | 3, turns = 45, dodge = true) {
  const e = new GameEngine({ seed: `PAIR-${seed}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  e.state.boonOffer = undefined;
  e.debugJumpFloor(depth);
  const f = e.getFloor();
  const boss = setUp(f, stage);
  const h = e.state.hero;
  h.hp = h.maxHp = 5000;
  Object.assign(h, arenaTiles(f).filter((p) => chebyshev(p.x, p.y, boss.x, boss.y) === 2)[0]);
  const pairs: { lead: string; also: string; steps: number; turns: number }[] = [];
  const caught: string[] = [];
  let land = 0;
  e.events.subscribe((ev) => {
    if (ev.type === 'boss_attack' && ev.result === 'hit') land++;
    if (ev.type === 'damage' && ev.targetId === h.id) caught.push(ev.source);
  });
  for (let t = 0; t < turns && boss.hp > 0; t++) {
    const w = boss.windup;
    if (w?.also && w.total === w.turns) {
      pairs.push({ lead: w.moveId, also: w.also.moveId, steps: stepsToSafety(f, h, w.tiles), turns: w.turns ?? 1 });
      for (const p of [...w.own!, ...w.also.tiles]) expect(w.tiles.some((q) => q.x === p.x && q.y === p.y)).toBe(true);
      expect(w.tiles.length).toBeGreaterThan(w.own!.length);
    }
    const way = dodge && w ? wayOut(f, h, w.tiles) : [];
    boss.hp = Math.max(boss.hp, Math.round(boss.maxHp * (stage === 2 ? 0.4 : 0.1)));
    if (way?.length) e.moveOrAct(way[0].x - h.x, way[0].y - h.y);
    else e.waitTurn();
  }
  return { pairs, caught, land };
}

describe('a guardian attack and another land together (TW-806)', () => {
  it('every pair names attacks that exist and that wind up', () => {
    for (const s of Object.values(BOSS_SCRIPTS)) {
      expect(Object.keys(s.pairs ?? {}).length).toBeGreaterThan(0);
      for (const [lead, list] of Object.entries(s.pairs!)) {
        expect(s.attacks).toContain(lead);
        for (const p of list) {
          expect(s.attacks).toContain(p.with);
          expect(BOSS_ATTACKS[p.with].now).toBeUndefined();
        }
      }
    }
  });

  it.each([5, 10, 15, 20, 25])('floor %i: pairs come, and there is always time to walk off both', (depth) => {
    const got = [1, 2, 3].flatMap((s) => [...solo(depth, s, 2).pairs, ...solo(depth, s, 3).pairs]);
    expect(got.length).toBeGreaterThan(3);
    for (const p of got) expect(p.steps, JSON.stringify(p)).toBeLessThanOrEqual(p.turns + 1);
  });

  it('never in the first stage', () => {
    const e = new GameEngine({ seed: 'PAIR-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    e.debugJumpFloor(10);
    const boss = e.getFloor().enemies.find((x) => x.isBoss)!;
    Object.assign(boss, { aiState: 'hunting', alerted: true });
    e.state.hero.hp = e.state.hero.maxHp = 5000;
    for (let t = 0; t < 60; t++) { e.waitTurn(); if ((boss.bossPhase ?? 1) === 1) expect(boss.windup?.also).toBeUndefined(); }
  });

  it('a hero on both sets of marks is struck once', () => {
    const { pairs, caught, land } = solo(10, 2, 2, 60, false);
    expect(pairs.length).toBeGreaterThan(0);
    const names = Object.values(BOSS_ATTACKS).flatMap((a) => [a.name.toLowerCase(), ...(a.effects ?? []).flatMap((x) => (x.k === 'strike' && x.label ? [x.label] : []))]);
    expect(caught.filter((c) => names.some((n) => c.includes(`(${n})`))).length).toBeLessThanOrEqual(land);
  });

  it('and so in co-op', () => {
    const coop = new CoopEngine('PAIR', { seed: 'PAIR', difficulty: 'normal', maxPlayers: 2, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [
      { playerId: 'a', name: 'Ana', heroClass: 'warrior' }, { playerId: 'b', name: 'Bo', heroClass: 'mage' },
    ]);
    const f = coop.getFloor();
    let n = 0;
    Object.assign(f, generateFloor(10, 5, 'normal', () => `f${n++}`), { depth: 10 });
    const boss = setUp(f, 2);
    const heroes: Hero[] = Object.values(coop.state.heroes);
    const near = arenaTiles(f).filter((p) => chebyshev(p.x, p.y, boss.x, boss.y) === 2);
    heroes.forEach((h, i) => Object.assign(h, { ...near[i * 3], hp: 5000, maxHp: 5000 }));
    (coop as unknown as { scheduler: { add: (id: string, t: number) => void } }).scheduler.add(boss.id, coop.state.time + 1);
    let pairs = 0;
    for (let t = 0; t < 60; t++) {
      const w = boss.windup;
      if (w?.also && w.total === w.turns) { pairs++; for (const h of heroes) expect(stepsToSafety(f, h, w.tiles)).toBeLessThan(5); }
      for (const h of heroes) coop.handlePlayerCommand(h.id, { type: 'wait' });
    }
    expect(pairs).toBeGreaterThan(0);
  });
});
