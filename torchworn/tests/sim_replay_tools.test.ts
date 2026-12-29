import { afterEach, describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { minimize, signature } from '../src/sim/minimize';
import { checkResume, momentOf } from '../src/sim/resume';
import { compareReports, compareRuns, ENOUGH, meanShift, rateShift, rowOf, type RunRow } from '../src/sim/report';
import { configError, replayBundle, simulate } from '../src/sim/simHarness';

const proto = GameEngine.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
const honest = { moveOrAct: proto.moveOrAct, fromState: GameEngine.fromState };
afterEach(() => { proto.moveOrAct = honest.moveOrAct; GameEngine.fromState = honest.fromState; });

/** A planted defect: a step onto the third floor's first new tile breaks the purse. */
function plant(): void {
  proto.moveOrAct = function (this: GameEngine, ...a: unknown[]) {
    const r = honest.moveOrAct.apply(this, a);
    if (this.state.turn > 120 && this.state.hero.x % 7 === 3 && r) this.state.hero.gold = NaN;
    return r;
  };
}

describe('cutting a failure down', () => {
  it('keeps the commands that matter, and the result is a bundle that replays', () => {
    plant();
    const r = simulate({ seed: 'MIN-1', heroClass: 'warrior', agent: 'strategist', maxTurns: 600, checkEvery: 5 });
    expect(r.problem?.reason.kind).toBe('invariant');
    const m = minimize(r.problem!, 20_000);
    if (typeof m === 'string') throw new Error(m);
    expect(m.from).toBeGreaterThan(60);
    expect(m.to).toBeLessThanOrEqual(2); // one step is enough to break it
    expect(signature(m.bundle.reason as { kind: 'invariant'; detail: string })).toBe(signature(r.problem!.reason as { kind: 'invariant'; detail: string }));
    expect(replayBundle(m.bundle).ok).toBe(true);
    // and says so when the defect is gone
    proto.moveOrAct = honest.moveOrAct;
    expect(minimize(r.problem!, 20_000)).toMatch(/does not go wrong/);
  }, 60_000);

  it('says why a stall cannot be cut down', () => {
    const r = simulate({ seed: 'MIN-2', heroClass: 'rogue', agent: 'strategist', maxTurns: 200, keepHistory: true });
    const b = { ...r.history!, reason: { kind: 'stall' as const, detail: '', step: 1, turn: 1, depth: 1 } };
    expect(minimize(b as never)).toMatch(/decisions/);
  });

  it('reads the same failure in other numbers as the same', () => {
    expect(signature({ kind: 'invariant', detail: 'd3 t120: health 41 is over the maximum of 40' })).toBe(signature({ kind: 'invariant', detail: 'd9 t8: health 12 is over the maximum of 10' }));
    expect(signature({ kind: 'invariant', detail: 'd3 t120: sanity is 101, outside 0-100' })).not.toBe(signature({ kind: 'invariant', detail: 'd3 t120: hunger is 101, outside 0-100' }));
  });
});

describe('a run that is saved, closed and opened again', () => {
  const tape = (seed: string, agent: string, heroClass: 'warrior' | 'huntress') => simulate({ seed, heroClass, agent, maxTurns: 350, keepHistory: true, checkEvery: 0 }).history!;

  it('plays on exactly as if it had not stopped', () => {
    for (const [seed, agent, cls] of [['RES-0', 'strategist', 'warrior'], ['RES-3', 'random', 'huntress']] as const) {
      const c = checkResume(tape(seed, agent, cls), 8);
      expect(c.saves).toBeGreaterThan(5);
      expect(c.faults).toEqual([]);
    }
  }, 60_000);

  it('is caught when the engine forgets something', () => {
    GameEngine.fromState = (s, o) => { const e = honest.fromState.call(GameEngine, s, o); e.state.hero.lastHeroAction = undefined; for (const f of Object.values(e.state.floors)) for (const x of f.enemies) x.awareness = 0; return e; };
    const c = checkResume(tape('RES-0', 'strategist', 'warrior'), 8);
    expect(c.faults.length).toBeGreaterThan(0);
    expect(c.faults[0].difference).toMatch(/^state\./);
  }, 60_000);

  it('remembers what a foe and a hero were in the middle of', () => {
    const e = new GameEngine({ seed: 'FORGET', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e.skipStartBoon();
    e.waitTurn();
    expect(e.state.hero.lastHeroAction).toBe('wait');
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(e.exportState())));
    back.waitTurn();
    expect(back.state.hero.lastHeroAction).toBe('wait'); // a load used to make the first wait look like a step, and echoes copied it
    // a save from before the field was kept still loads, and guesses the tile it stands on
    const old = JSON.parse(JSON.stringify(e.exportState()));
    delete old.actedFrom;
    const older = GameEngine.fromState(old);
    older.waitTurn();
    expect(older.state.hero.lastHeroAction).toBe('wait');
  });

  it('knows what kind of moment it is', () => {
    const e = new GameEngine({ seed: 'M', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    expect(momentOf(e)).toBe('choice');
  });
});

describe('comparing versions', () => {
  const row = (seed: string, extra: Partial<RunRow> = {}): RunRow => ({ ...base, seed, ...extra });
  const base = rowOf(simulate({ seed: 'CMP', heroClass: 'warrior', agent: 'speedrunner', maxTurns: 60, checkEvery: 0 }));

  it('does not pair runs under other omens or of another length', () => {
    const c = compareRuns([row('A'), row('B', { challenges: ['on_diet'] }), row('C', { maxDepth: 10 })], [row('A'), row('B'), row('C')]);
    expect(c.pairs).toBe(1);
    expect(c.unpaired).toBe(4);
  });

  it('speaks of a difference only with enough runs behind it', () => {
    expect(rateShift('x', [1, 5], [5, 5]).verdict).toBe('too few');
    expect(rateShift('x', [20, 200], [60, 200]).verdict).toBe('changed');
    expect(rateShift('x', [20, 200], [24, 200]).verdict).toBe('no difference shown');
    const xs = Array.from({ length: ENOUGH }, (_, i) => i % 5);
    expect(meanShift('x', xs, xs.map((x) => x + 10)).verdict).toBe('changed');
    expect(meanShift('x', xs, xs).verdict).toBe('no difference shown');
  });

  it('finds nothing between a batch and itself', () => {
    const rows = Array.from({ length: 24 }, (_, i) => row(`S${i}`));
    expect(Object.values(compareReports(rows, rows)).flat().filter((s) => s.verdict === 'changed')).toEqual([]);
  });
});

it('an omen that does not exist is refused, not ignored', () => {
  expect(configError({ seed: 'x', heroClass: 'warrior', challenges: ['blood_moon'] as never })).toMatch(/no omen/);
  expect(configError({ seed: 'x', heroClass: 'warrior', challenges: ['on_diet'] })).toBeNull();
});
