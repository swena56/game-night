import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createEnemyFromTemplate } from '../src/core/content';
import { stage } from '../src/sim/ecoScenarios';
import { NOTES_MAX_AGE, notesText, parseNotes, PlayNotebook, undoes, type TapMark } from '../src/ui/playNotes';

const data = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k) });
const room = () => stage(['##########', '#@.......#', '#........#', '##########'], []);

describe('play notes', () => {
  beforeEach(() => { data.clear(); vi.useRealTimers(); });

  it('keeps the time of a floor and a run through a reload, and starts again with a new run', () => {
    const { eng } = room();
    eng.state.turn = 40;
    const a = new PlayNotebook();
    a.time(eng.state, 5); a.time(eng.state, 5); a.flush();
    const b = new PlayNotebook();
    b.time(eng.state, 5);
    expect(b.read().floors[1]).toEqual({ sec: 15, runs: 1 });
    expect(b.read().run.sec).toBe(15);
    eng.state.turn = 0;
    b.time(eng.state, 5);
    expect(b.read().floors[1]).toEqual({ sec: 20, runs: 2 });
    expect(b.read().run.sec).toBe(5);
  });

  it('notes a guardian fight, whichever way it ends', () => {
    const { eng, floor } = room();
    const n = new PlayNotebook();
    const { hero } = eng.state;
    const boss = createEnemyFromTemplate('mire_sovereign', 'boss', hero.x + 2, hero.y, 'normal');
    boss.isBoss = true;
    floor.enemies.push(boss);
    floor.tiles[boss.y * floor.width + boss.x].visible = true;
    n.event({ type: 'state_updated' }, eng.state);
    eng.state.turn += 12; hero.damageTaken += 30;
    n.event({ type: 'death', actorId: 'boss', x: 0, y: 0, isHero: false, isBoss: true }, eng.state);
    boss.id = 'again';
    n.event({ type: 'state_updated' }, eng.state);
    n.event({ type: 'death', actorId: hero.id, x: 0, y: 0, isHero: true }, eng.state);
    expect(n.read().guardians[1]).toEqual({ won: 1, lost: 1, left: 0, turns: 12, hpLost: 30 });
    expect(n.read().counts.deaths).toBe(1);
  });

  it('sorts large heals by the health they were used at, and leaves out trickles', () => {
    const { eng } = room();
    const n = new PlayNotebook();
    const h = eng.state.hero;
    h.maxHp = 100;
    const heal = (to: number, amount: number) => { h.hp = to; n.event({ type: 'heal', targetId: h.id, amount, x: 0, y: 0 }, eng.state); };
    heal(60, 50); heal(90, 30); heal(91, 1);
    expect(n.read().heals).toEqual([1, 0, 1, 0]);
  });

  it('counts a tap that did nothing, and not one that did', () => {
    const { eng } = room();
    const n = new PlayNotebook();
    n.tapped(n.tap(eng.state, 5, 2), eng.state, false);
    n.tapped(n.tap(eng.state, 5, 2), eng.state, true);
    const t = n.tap(eng.state, 5, 2);
    eng.state.turn++;
    n.tapped(t, eng.state, false);
    expect(n.read().counts).toEqual({ taps: 3, deadTaps: 1 });
  });

  it('knows a tap that takes back the one before', () => {
    const tap = (turn: number, from: [number, number], to: [number, number], calm = true): TapMark => ({ turn, from: { x: from[0], y: from[1] }, to: { x: to[0], y: to[1] }, calm, said: '' });
    const first = tap(10, [2, 2], [8, 2]);
    expect(undoes(first, tap(11, [3, 2], [2, 2]))).toBe(true);
    expect(undoes(first, tap(11, [3, 2], [9, 2]))).toBe(false); // on the way
    expect(undoes(first, tap(14, [6, 2], [2, 2]))).toBe(false); // a change of mind, not a slip
    expect(undoes(first, tap(11, [3, 2], [2, 2], false))).toBe(false); // a foe came into sight
    expect(undoes(null, first)).toBe(false);
  });

  it('is gone after 30 days, when cleared, and when storage holds nonsense', () => {
    vi.useFakeTimers();
    const n = new PlayNotebook();
    n.count('deaths'); n.flush();
    data.set('torchworn_local_playtest_counts_v1', '{}');
    vi.advanceTimersByTime(NOTES_MAX_AGE);
    expect(n.any()).toBe(false);
    expect(new PlayNotebook().any()).toBe(false);
    n.clear();
    expect(data.size).toBe(0);
    for (const bad of ['x', '[]', '{"started":"now"}', '{"started":1e99}']) expect(parseNotes(bad)).toBeNull();
    const odd = parseNotes(JSON.stringify({ started: Date.now(), counts: { taps: 'many', deaths: 2, seed: 9 }, floors: { 1: 5 }, heals: [1], runs: 'no', run: null }))!;
    expect(odd.counts).toEqual({ deaths: 2 });
    expect(odd.floors).toEqual({});
  });

  it('reads as plain text and names nobody', () => {
    const { eng } = room();
    const n = new PlayNotebook();
    n.time(eng.state, 90);
    n.event({ type: 'run_end', outcome: 'dead', x: 0, y: 0 }, eng.state);
    const text = notesText(n.read(), 'test');
    expect(text).toContain('F1 1.5 min');
    expect(text).toContain('died on floor 1 after 1.5 min');
    expect(text).not.toContain(eng.state.config.seed);
  });
});
