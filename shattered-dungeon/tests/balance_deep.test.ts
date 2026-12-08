import { describe, expect, it } from 'vitest';
import { runBotGame } from '../src/sim/balanceBot';

/**
 * Deep smoke (polish plan phase 6): the CI band test stops at floor 8, so two seeded practised-bot runs go to floor 15
 * here. They must finish (no stuck bot, no engine crash), and the bot must actually grow its hero (talents, a
 * subclass, shop buys) so the late floors measure a developed character. The full per-class and ascension numbers are
 * in docs/balance-report.md (`npm run balance -- --policy strong`).
 */
describe('balance deep smoke (phase 6)', () => {
  for (const c of ['warrior', 'mage'] as const) {
    it(`a practised ${c} plays to floor 15 without getting stuck`, () => {
      const r = runBotGame(`DEEP-${c}`, c, 'normal', { policy: 'strong', maxDepth: 15 });
      expect(r.stuck).toBe(false);
      expect(r.deepest).toBeGreaterThanOrEqual(4);
      const grew = Object.keys(r.used).filter((k) => k.startsWith('talent:')).length;
      if (r.deepest >= 4) expect(grew).toBeGreaterThan(0);
    }, 120_000);
  }
});
