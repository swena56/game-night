import { describe, expect, it } from 'vitest';
import { runCoopExpedition } from '../src/sim/coopSim';

describe('a follower in a doorway', () => {
  it('goes to a leader who is ready on the stairs, instead of making way for them for ever', () => {
    const r = runCoopExpedition({ seed: 'COOPSIM-1', classes: ['duelist', 'rogue', 'warrior', 'huntress'], humans: 2, targetDepth: 3, maxTicks: 1500 });
    expect(r.depth).toBeGreaterThanOrEqual(3);
  }, 120_000);
});
