import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { awarenessState } from '../src/core/awareness';
import { leaveCarrion } from '../src/core/ecosystem';
import { makeNoise } from '../src/core/noise';
import { createEnemyFromTemplate } from '../src/core/content';
import { stage } from '../src/sim/ecoScenarios';

const MAP = [
  '###################',
  '#......#..........#',
  '#...@..+....a.....#',
  '#......#..........#',
  '#......#..c....b..#',
  '###################',
];

/** What must be the same whether or not the run was saved in between. */
const mind = (eng: GameEngine) => eng.getFloor().enemies.map((e) => [e.id, e.x, e.y, e.hp, e.aiState, awarenessState(e), e.search, e.homeX, e.homeY, e.awareness, e.restIn, e.goingHome]);

describe('living dungeon: saves', () => {
  it('a run saved in the middle of a search plays on exactly as it would have', () => {
    const s = stage(MAP, [{ mark: 'a', kind: 'prison_guard' }, { mark: 'b', kind: 'gnoll', state: 'sleeping' }], { torch: 'doused' });
    leaveCarrion(s.floor, createEnemyFromTemplate('thief', 'dead', s.at('c').x, s.at('c').y, 'normal'));
    makeNoise(s.floor, s.at('@').x + 1, s.at('@').y, 20);
    for (let i = 0; i < 3; i++) s.eng.waitTurn();
    expect(s.floor.enemies.some((e) => e.search)).toBe(true);
    const resumed = GameEngine.fromState(s.eng.exportState());
    expect(mind(resumed)).toEqual(mind(s.eng));
    for (let i = 0; i < 25; i++) {
      s.eng.waitTurn();
      resumed.waitTurn();
      expect(mind(resumed), `turn ${i}`).toEqual(mind(s.eng));
    }
    expect(resumed.getFloor().carrion).toEqual(s.eng.getFloor().carrion);
    expect(resumed.getFloor().scent).toEqual(s.eng.getFloor().scent);
  });
});

function room(mode: CoopRoomSettings['mode']): CoopEngine {
  const settings: CoopRoomSettings = { seed: 'ECO-COOP', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Eco', mode };
  return new CoopEngine('ECO', settings, [
    { playerId: 'a', name: 'A', heroClass: 'warrior', team: 0 },
    { playerId: 'b', name: 'B', heroClass: 'mage', team: 1 },
  ]);
}
const waitAll = (eng: CoopEngine) => { for (const h of eng.getAliveHeroes()) eng.handlePlayerCommand(h.id, { type: 'wait' }, { confirm: true }); };

describe('living dungeon: co-op and matches', () => {
  it('co-op floors keep noise, scent and awareness, the same way every time', () => {
    const play = () => {
      const eng = room('coop');
      const h = eng.getAliveHeroes()[0];
      makeNoise(eng.getFloor(), h.x, h.y, 14);
      for (let i = 0; i < 10; i++) waitAll(eng);
      return eng;
    };
    const one = play();
    const floor = one.getFloor();
    expect(one.state.turnId - floor.tendedAt!).toBeLessThanOrEqual(1); // the count moves on after the floor's tick
    expect(floor.scent?.length).toBeGreaterThan(0);
    expect(floor.enemies.some((e) => e.homeX !== undefined)).toBe(true);
    expect(JSON.stringify(play().getFloor().enemies.map((e) => [e.kind, e.x, e.y, e.hp, e.aiState, e.search]))).toBe(JSON.stringify(floor.enemies.map((e) => [e.kind, e.x, e.y, e.hp, e.aiState, e.search])));
  });

  it('a competitive match picks up none of it', () => {
    const eng = room('crucible');
    for (let i = 0; i < 10; i++) waitAll(eng);
    const floor = eng.getFloor();
    expect(floor.plainSenses).toBe(true);
    expect([floor.scent, floor.stir, floor.carrion, floor.feuds]).toEqual([undefined, undefined, undefined, undefined]);
    expect(floor.enemies.every((e) => e.homeX === undefined && e.search === undefined && e.awareness === undefined)).toBe(true);
  });
});
