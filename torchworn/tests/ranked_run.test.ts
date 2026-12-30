import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createCoopServer } from '../server/index';
import { dailyKey } from '../src/core/rankedRun';
import { GameEngine } from '../src/core/engine';
import { botGameSteps } from '../src/sim/balanceBot';
import {
  attachRecorder,
  boardOpen,
  canonicalRankedConfig,
  insertEntry,
  isoWeekKey,
  rankedBoardForSeed,
  rankedConfigProblem,
  verifyRankedRun,
  type RankedLog,
  type RankedSubmission,
} from '../src/core/rankedRun';

const NOW = new Date('2026-12-20T12:00:00Z');

/** End the run the way a player's ends: walk on with no healing and take what comes; a foe that can't get through the armour is cut down. Works on any day's seed. */
function playToDeath(e: GameEngine): void {
  let stood = 0;
  for (let i = 0; i < 6000 && e.state.status === 'playing'; i++) {
    const h = e.state.hero;
    if (e.state.boonOffer?.length) e.skipStartBoon();
    const near = e.getVisibleEnemies().find((f) => !f.isAlly && Math.max(Math.abs(f.x - h.x), Math.abs(f.y - h.y)) <= 1);
    if (near) {
      if (++stood > 150) e.moveOrAct(near.x - h.x, near.y - h.y);
      else e.waitTurn();
      continue;
    }
    stood = 0;
    const floor = e.getFloor();
    // gold seen from one tile and not from the next sent it to and fro for ever: every other thousand steps it only wants the stairs
    const next = (i % 2000 < 1000 && e.findAutoExploreTarget()) || floor.exit;
    const step = e.planPathTo(next.x, next.y)[0];
    if (step) e.moveOrAct(step.x - h.x, step.y - h.y);
    else if (h.x === floor.exit.x && h.y === floor.exit.y) e.useStairs();
    else e.waitTurn();
  }
}

function playRanked(seed: string, maxTurns = 4000): RankedSubmission {
  const cfg = canonicalRankedConfig(seed, 'warrior');
  const e = new GameEngine(cfg);
  const log: RankedLog = { v: 1, confirmDangers: e.confirmDangers, actions: [] };
  e.state.rankedLog = log;
  attachRecorder(e, log);
  e.confirmDangers = false; // a mid-run settings change is recorded too
  const steps = botGameSteps(seed, 'warrior', 'normal', { engine: e, maxDepth: 25, maxTurns, floorTurns: 400 });
  for (let i = 0; i < 200000; i++) if (steps.next().done) break;
  playToDeath(e);
  const st = e.exportState();
  return { name: 'Tester', config: cfg, log, claimed: { score: st.score, depth: st.hero.deepestFloor, turns: st.turn, status: st.status } };
}

describe('verified daily / weekly boards', () => {
  it('periods: daily and ISO weekly keys, boards open for their period and the one after', () => {
    expect(isoWeekKey(new Date('2026-12-20T00:00:00Z'))).toBe('2026-W51');
    expect(isoWeekKey(new Date('2027-01-01T00:00:00Z'))).toBe('2026-W53');
    expect(rankedBoardForSeed('DAILY-2026-12-20')?.id).toBe('daily:2026-12-20');
    expect(rankedBoardForSeed('WEEKLY-2026-W51')?.kind).toBe('weekly');
    expect(rankedBoardForSeed('ABC-123')).toBeNull();
    expect(boardOpen(rankedBoardForSeed('DAILY-2026-12-19')!, NOW)).toBe(true);
    expect(boardOpen(rankedBoardForSeed('DAILY-2026-12-17')!, NOW)).toBe(false);
  });

  it('only the canonical setup is ranked', () => {
    expect(rankedConfigProblem(canonicalRankedConfig('DAILY-2026-12-20', 'mage'))).toBeNull();
    expect(rankedConfigProblem({ ...canonicalRankedConfig('DAILY-2026-12-20', 'mage'), challenges: ['forgotten'] })).toMatch(/omens/);
    expect(rankedConfigProblem({ ...canonicalRankedConfig('DAILY-2026-12-20', 'mage'), unlockedBoons: ['x'] })).toMatch(/Hearth/);
  });

  it('a recorded run replays to the same result and is ranked from the replay; a doctored claim is refused', async () => {
    const sub = playRanked('DAILY-2026-12-20');
    await breathe();
    expect(sub.log.actions.length).toBeGreaterThan(10);
    const ok = verifyRankedRun(sub, NOW);
    expect(ok.ok, ok.ok ? '' : ok.reason).toBe(true);
    if (ok.ok) expect(ok.entry.score).toBe(sub.claimed.score);
    await breathe();
    expect(verifyRankedRun({ ...sub, claimed: { ...sub.claimed, score: sub.claimed.score + 5000 } }, NOW)).toEqual({ ok: false, reason: 'the replay does not match the claimed result' });
    const cheat = { ...sub, log: { ...sub.log, actions: [{ m: 'debugJumpFloor', a: [25] }, ...sub.log.actions] } };
    expect(verifyRankedRun(cheat, NOW).ok).toBe(false);
  }, 120000);

  it('boards keep one best entry per name, best first', () => {
    const base = { heroClass: 'warrior' as const, depth: 3, turns: 100, status: 'dead' as const, at: '' };
    let b = insertEntry([], { ...base, name: 'A', score: 100 }).board;
    b = insertEntry(b, { ...base, name: 'B', score: 300 }).board;
    const r = insertEntry(b, { ...base, name: 'A', score: 50 });
    expect(r.rank).toBe(0);
    expect(r.board.map((x) => `${x.name}${x.score}`)).toEqual(['B300', 'A100']);
    expect(insertEntry(b, { ...base, name: 'A', score: 500 }).rank).toBe(1);
  });
});

describe('leaderboard server', () => {
  it('POST replays and ranks; GET returns the board; a doctored score is refused with a reason', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-lb-'));
    process.env.LEADERBOARD_DIR = path.join(tmp, 'boards');
    const srv = await createCoopServer({ port: 0, saveDir: path.join(tmp, 'saves') });
    try {
      const seed = `DAILY-${dailyKey(new Date())}`;
      const sub = playRanked(seed, 1500);
      const base = `http://localhost:${srv.port}/leaderboard`;
      const bad = await fetch(base, { method: 'POST', body: JSON.stringify({ ...sub, claimed: { ...sub.claimed, score: 999999 } }) });
      expect(bad.status).toBe(422);
      expect((await bad.json()).reason).toMatch(/does not match/);
      await new Promise((r) => setTimeout(r, 5100)); // one submission every few seconds per address
      const good = await fetch(base, { method: 'POST', body: JSON.stringify(sub) });
      const body = await good.json();
      expect(body.ok, body.reason).toBe(true);
      expect(body.rank).toBe(1);
      const board = await (await fetch(`${base}?board=daily:${dailyKey(new Date())}`)).json();
      expect(board.entries[0].score).toBe(sub.claimed.score);
      expect(fs.readdirSync(path.join(tmp, 'boards')).length).toBe(1);
    } finally {
      await srv.close();
      delete process.env.LEADERBOARD_DIR;
    }
  }, 120000);
});
