import { describe, expect, it } from 'vitest';
import { steppedExpedition } from './steppedExpedition';

describe('a follower in a doorway', () => {
  it('goes to a leader who is ready on the stairs, instead of making way for them for ever', async () => {
    const r = await steppedExpedition({ seed: 'COOPSIM-1', classes: ['duelist', 'rogue', 'warrior', 'huntress'], humans: 2, targetDepth: 3, maxTicks: 1500 });
    expect(r.depth).toBeGreaterThanOrEqual(3);
  }, 120_000);
});
