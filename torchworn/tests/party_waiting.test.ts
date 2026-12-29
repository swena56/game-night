/** How long partners wait, and why (TW-405), and which modes are played (TW-704): server/partyLog.ts, core/waiting.ts. */
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { mainCause, waitCause } from '../src/core/waiting';
import type { CoopGameState } from '../src/core/coopTypes';
import { PartyLog, WaitTally } from '../server/partyLog';
import { CoopRoomManager } from '../server/roomManager';
import { WaitedLine } from '../src/ui/PartyCommand';

const party = (ids = ['a', 'b'], bots: string[] = []) => new CoopEngine('WAIT', { seed: 'WAIT', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' },
  [...ids, ...bots].map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const, isBot: bots.includes(id) })));
/** Nothing in sight: everyone walks as they like. */
const calm = (cs: CoopGameState) => { cs.turnMode = 'exploration'; return cs; };
const fight = (cs: CoopGameState, eligible: string[], confirmed: string[] = []) => {
  cs.turnMode = 'combat';
  cs.eligibleHeroIds = eligible;
  cs.intents = Object.fromEntries(confirmed.map((id) => [id, { confirmed: true } as never]));
};

describe('what holds a hero up', () => {
  it('nothing, while the next move is theirs', () => {
    const cs = party().state;
    expect([waitCause(cs, 'a'), waitCause(cs, 'b'), waitCause(cs, 'nobody')]).toEqual([null, null, null]);
    fight(cs, ['a', 'b']);
    expect([waitCause(cs, 'a'), waitCause(cs, 'b')]).toEqual([null, null]);
  });

  it('in a fight: the others choosing, or their own slower action', () => {
    const cs = party(['a', 'b', 'c']).state;
    fight(cs, ['a', 'b'], ['a']);
    expect(['a', 'b', 'c'].map((id) => waitCause(cs, id))).toEqual(['turn', null, 'recovering']);
    expect(waitCause(cs, 'a', { away: (id) => id === 'b' })).toBe('away');
    expect(waitCause(cs, 'c', { roams: (id) => id === 'c' })).toBeNull(); // not their fight: they walk on
  });

  it('at the stairs, until the others are close by', () => {
    const cs = calm(party().state), { a, b } = cs.heroes;
    a.readyForStairs = true;
    b.x = a.x + 6; b.y = a.y;
    expect([waitCause(cs, 'a'), waitCause(cs, 'b')]).toEqual(['stairs', null]);
    b.x = a.x + 2;
    expect(waitCause(cs, 'a')).toBeNull();
    b.x = a.x + 6; b.connected = false; // nobody waits for a seat that has gone
    expect(waitCause(cs, 'a')).toBeNull();
  });

  it('down, fallen, and with rewards still to be picked', () => {
    const cs = party(['a', 'b', 'c']).state;
    cs.heroes.a.downed = true;
    cs.heroes.b.dead = true;
    expect([waitCause(cs, 'a'), waitCause(cs, 'b')]).toEqual(['downed', 'fallen']);
    const two = party().state;
    two.rush = { stage: 0, drafts: { b: ['potion_healing'] } };
    expect([waitCause(two, 'a'), waitCause(two, 'b')]).toEqual(['draft', null]);
  });

  it('counts a real round: whoever has chosen waits for whoever has not', () => {
    const e = party(), cs = e.state, foe = e.getFloor().enemies[0];
    Object.assign(cs.heroes.b, { x: cs.heroes.a.x, y: cs.heroes.a.y + 1 });
    Object.assign(foe, { x: cs.heroes.a.x + 1, y: cs.heroes.a.y, aiState: 'hunting', alerted: true, hp: 500, maxHp: 500 });
    e.recomputeAllFOV();
    (e as any).updateTurnMode();
    expect(cs.turnMode).toBe('combat');
    expect(e.handlePlayerCommand('a', { type: 'wait' }, { confirm: true, expectedTurnId: cs.turnId }).ok).toBe(true);
    expect([waitCause(e.state, 'a'), waitCause(e.state, 'b')]).toEqual(['turn', null]);
  });
});

/** Looks at the party every 400 ms, as the server does, from `from` for `sec` seconds. */
const watch = (t: WaitTally, cs: CoopGameState, from: number, sec: number, acting: string[]): number => {
  let now = from;
  for (const end = from + sec * 1000; now < end; now += 400) { for (const id of acting) t.act(id, now); t.look(cs, now); }
  return now;
};

describe('the tally', () => {
  it('adds up seconds by cause, and the longest wait', () => {
    const cs = calm(party().state), t = new WaitTally();
    let now = watch(t, cs, 1000, 60, ['a', 'b']);
    cs.heroes.a.readyForStairs = true; cs.heroes.b.x = cs.heroes.a.x + 9;
    now = watch(t, cs, now, 20, ['a', 'b']);
    cs.heroes.a.readyForStairs = false;
    watch(t, cs, now, 20, ['a', 'b']);
    const s = t.summary()!;
    expect(s.people).toBe(2);
    expect(s.minutes).toBeCloseTo(100 / 60, 0);
    expect(s.causes.stairs).toBe(20);
    expect(s.share).toBeCloseTo(0.1, 1); // one of two people, a fifth of the time
    expect([s.longest, mainCause(s)]).toEqual([{ cause: 'stairs', seconds: 20 }, 'stairs']);
  });

  it('calls it "away" when the partner has put the game down, and stops for supper', () => {
    const cs = party().state, t = new WaitTally();
    let now = watch(t, cs, 1000, 60, ['a', 'b']);
    fight(cs, ['a', 'b'], ['a']);
    now = watch(t, cs, now, 60, ['a']);
    const s = t.summary()!;
    expect(s.causes.turn).toBeGreaterThanOrEqual(29);
    expect(s.causes.away).toBeGreaterThanOrEqual(28);
    const before = t.summary()!.minutes;
    watch(t, cs, now, 1800, []); // half an hour with nobody there: two minutes of it count
    expect(t.summary()!.minutes - before).toBeLessThanOrEqual(2.1);
  });

  it('ignores bots, somebody alone with bots, and a stalled server', () => {
    const alone = new WaitTally(), cs = party(['a'], ['bot']).state;
    watch(alone, cs, 1000, 120, ['a']);
    expect(alone.summary()).toBeNull();
    const t = new WaitTally(), two = party(['a', 'b'], ['bot']).state;
    const now = watch(t, two, 1000, 90, ['a', 'b']);
    t.look(two, now + 60_000);
    expect([t.summary()!.people, t.summary()!.minutes]).toEqual([2, 1.5]);
  });
});

describe('what is written down', () => {
  let dir: string;
  beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-party-')); });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('one line a run, with no name, room or seed in it', () => {
    const log = new PartyLog(dir), cs = party(['Astrid', 'Bjorn']).state, t = new WaitTally();
    expect(log.run(cs, t)).toBeNull(); // under a minute: nothing to say
    watch(t, cs, 1000, 90, ['Astrid', 'Bjorn']);
    cs.status = 'victory';
    log.run(cs, t, new Date('2027-01-09T21:00:00Z'));
    const text = fs.readFileSync(log.waitingFile, 'utf-8');
    expect(JSON.parse(text)).toMatchObject({ day: '2027-01-09', end: 'victory', floor: 1, floors: 5, people: 2, minutes: 1.5, share: 0 });
    expect(text).not.toMatch(/Astrid|Bjorn|WAIT|21:00/);
  });

  it('modes by month, and how many were played together', () => {
    const log = new PartyLog(dir), jan = new Date('2027-01-31T10:00:00Z'), feb = new Date('2027-02-01T10:00:00Z');
    log.started('coop', 3, jan); log.started('coop', 1, jan); log.started('last_flame', 2, feb);
    expect(log.modes()).toEqual({ '2027-01': { coop: { matches: 2, together: 1 } }, '2027-02': { last_flame: { matches: 1, together: 1 } } });
  });

  it('a Game Night party: the start is counted once, and the end tells everyone how long they waited', () => {
    const m = new CoopRoomManager(dir), log = new PartyLog(dir);
    const roster = ['a', 'b'].map((id) => ({ playerId: id, name: id.toUpperCase(), heroClass: 'warrior' as const }));
    const join = (id: string) => m.ensureGameNightMatch(`s_${id}`, { code: 'WXYZ', seed: 'EVENING', difficulty: 'normal', maxDepth: 5, roster, myPlayerId: id, myName: id } as never);
    join('a');
    const { room } = join('b');
    const month = new Date().toISOString().slice(0, 7);
    expect(log.modes()).toEqual({ [month]: { coop: { matches: 1, together: 1 } } });
    const t0 = Date.now();
    for (let ms = 0; ms <= 90_000; ms += 400) m.tickTurnTimers(t0 + ms);
    room.engine!.state.status = 'dead';
    expect(room.engine!.state.waited).toBeUndefined();
    (m as any).closeWaits(room);
    expect(room.engine!.state.waited).toMatchObject({ people: 2, minutes: 1.5 });
    (m as any).closeWaits(room);
    expect(fs.readFileSync(log.waitingFile, 'utf-8').trim().split('\n')).toHaveLength(1);
  });

  it('a run nobody comes back to is written down as stopped when the server closes', () => {
    const m = new CoopRoomManager(dir), log = new PartyLog(dir);
    const roster = ['a', 'b'].map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const }));
    for (const id of ['a', 'b']) m.ensureGameNightMatch(`s_${id}`, { code: 'WXYZ', seed: 'EVENING', difficulty: 'normal', maxDepth: 5, roster, myPlayerId: id, myName: id } as never);
    const t0 = Date.now();
    for (let ms = 0; ms <= 90_000; ms += 400) m.tickTurnTimers(t0 + ms);
    m.flushAll();
    expect(JSON.parse(fs.readFileSync(log.waitingFile, 'utf-8')).end).toBe('stopped');
  });
});

describe('the line at the end of an evening', () => {
  const line = (waited: Parameters<typeof WaitedLine>[0]['waited']) => renderToStaticMarkup(createElement(WaitedLine, { waited })).replace(/<[^>]+>/g, '');
  it('says how long, how much of it was waiting, and mostly for what', () => {
    expect(line({ people: 4, minutes: 31.6, share: 0.183, causes: { stairs: 40, turn: 900 } })).toMatch(/^32 minutes together\. Each of you waited 18% of the time, mostly .+\.$/);
    expect(line({ people: 2, minutes: 1.2, share: 0, causes: {} })).toBe('1 minute together. Nobody waited.');
  });
});
