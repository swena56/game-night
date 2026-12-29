import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { replayBundle, simulate } from '../src/sim/simHarness';

describe('production readiness §6: simulation harness', () => {
  it('records a bot run and replays its action history to the identical state', () => {
    const r = simulate({ seed: 'SIMT-1', heroClass: 'rogue', maxDepth: 3, maxTurns: 1500, keepHistory: true });
    expect(r.problem).toBeNull();
    expect(r.actions).toBeGreaterThan(100);
    const rp = replayBundle(r.history!);
    expect(rp.applied).toBe(r.actions);
    expect(rp.ok).toBe(true);
    // a partial replay stops early and therefore differs
    expect(replayBundle(r.history!, Math.floor(r.steps / 2)).hash).not.toBe(r.history!.hash);
  }, 60000);

  it('a stall is detected, preserved as a bundle with state and log, and the bundle reproduces', () => {
    // stallSteps 1: every bot decision that leaves the turn unchanged counts — forces the detector to fire
    const r = simulate({ seed: 'SIMT-2', heroClass: 'mage', maxDepth: 3, maxTurns: 1500, stallSteps: 1 });
    expect(r.problem?.reason.kind).toBe('stall');
    const b = JSON.parse(JSON.stringify(r.problem));
    expect(b.engineConfig.seed).toBe('SIMT-2');
    expect(b.logTail.length).toBeGreaterThan(0);
    expect(b.state).toBeTruthy();
    expect(replayBundle(b).ok).toBe(true);
  }, 60000);

  it('the bot declines an edge through the engine (replayable), not by writing state', () => {
    const bot = readFileSync('src/sim/balanceBot.ts', 'utf8');
    expect(bot).not.toMatch(/hero\.edgeOffer = undefined/);
    expect(bot).toMatch(/eng\.declineEdge\(\)/);
  });
});
