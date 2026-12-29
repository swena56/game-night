import { expect, it } from 'vitest';
import { runBotGame } from '../src/sim/balanceBot';

it('uses the Nightblade mantle during a seeded run', () => {
  const run = runBotGame('BAL-normal-rogue-0', 'rogue', 'normal', { maxDepth: 2, policy: 'strong' });
  expect(run.used.cloak_of_shadows).toBeGreaterThan(0);
  expect(run.stuck).toBe(false);
}, 30_000);
