import { beforeAll, describe, expect, it } from 'vitest';
import { ALL_CLASSES, runBalance, type BalanceReport, type RunResult } from '../src/sim/balanceBot';

/**
 * Balance harness (#2585 item 9). A seeded bot plays real runs; the bands below are the report's: no class far
 * behind the best, and no single floor eating the deaths. The bot never wins yet, so 'how far a class gets' stands
 * in for its win rate. Bands the game misses today are `it.fails`: the suite stays green, and turns red the day
 * balance moves into the band, so the band gets promoted to a plain test then. Run `npm run balance` for the full
 * report.
 */
let report: BalanceReport;
let runs: RunResult[];
beforeAll(() => {
  ({ report, runs } = runBalance(20, ALL_CLASSES, ['normal']));
}, 120_000);

describe('balance harness (#2585 item 9)', () => {
  it('plays every class to an end without getting stuck, and fills the report', () => {
    expect(runs.length).toBe(120);
    expect(runs.filter((r) => r.stuck).length).toBe(0);
    for (const c of ALL_CLASSES) expect(report.perClass[`${c}/normal`].runs).toBe(20);
    expect(Object.keys(report.deathsByFloor).length).toBeGreaterThan(0);
    expect(Object.keys(report.deathsByCause).length).toBeGreaterThan(0);
    expect(report.items.potion_healing?.picked ?? 0).toBeGreaterThan(0);
    expect(report.seconds).toBeLessThan(120);
  });

  it('is deterministic for a seed', () => {
    const again = runBalance(1, ['warrior'], ['normal']).runs[0];
    const first = runs.find((r) => r.seed === again.seed)!;
    expect([again.deepest, again.turns, again.cause]).toEqual([first.deepest, first.turns, first.cause]);
  });

  // Known out of band on 2026-12-07: duelist and cleric reach about 0.4 of the warrior's average floor.
  it.fails('band: no class gets under half as deep as the best class', () => {
    const floors = Object.values(report.perClass).map((p) => p.avgFloor);
    const best = Math.max(...floors);
    for (const f of floors) expect(f).toBeGreaterThanOrEqual(best / 2);
  });

  // Known out of band on 2026-12-07: over a quarter of all deaths happen on floor 2 (0.28 here, 0.35 over normal+hard).
  it.fails('band: no floor holds more than 25% of all deaths', () => {
    const total = Object.values(report.deathsByFloor).reduce((a, b) => a + b, 0);
    for (const n of Object.values(report.deathsByFloor)) expect(n / total).toBeLessThanOrEqual(0.25);
  });
});
