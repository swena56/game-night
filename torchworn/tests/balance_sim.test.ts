import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { beforeAll, describe, expect, it } from 'vitest';
import { ALL_CLASSES, runBalance, runBotGame, type BalanceReport, type RunResult } from '../src/sim/balanceBot';

/**
 * Balance harness (#2585 item 9). A seeded bot plays real runs; the bands below are the report's: no class far
 * behind the best, and no single floor eating the deaths. The bot never wins yet, so 'how far a class gets' stands
 * in for its win rate. Bands the game misses today are `it.fails`: the suite stays green, and turns red the day
 * balance moves into the band, so the band gets promoted to a plain test then. Run `npm run balance` for the full
 * report.
 */
let report: BalanceReport;
let runs: RunResult[];
// Capped at floor 8 so the suite stays quick on the single-core dev box (#2589 item 5: the bot now uses wands, throws,
// seeds and keys and gets much deeper, so full-length runs take ~5 s each). `npm run balance` does the full descent.
// One process per class, three at a time: in one thread the sweep outlasts its limit on a busy host.
const part = async (heroClass: string): Promise<{ report: BalanceReport; runs: RunResult[] }> => {
  const { stdout } = await promisify(execFile)(process.execPath, ['--import', 'tsx', 'scripts/balancePart.ts', heroClass, '6', '8'], { maxBuffer: 64 << 20 });
  return JSON.parse(stdout);
};
beforeAll(async () => {
  runs = [];
  const parts: Awaited<ReturnType<typeof part>>[] = [];
  let next = 0;
  await Promise.all([0, 1, 2].map(async () => {
    for (let i = next++; i < ALL_CLASSES.length; i = next++) parts[i] = await part(ALL_CLASSES[i]);
  }));
  for (const part of parts) {
    runs.push(...part.runs);
    if (!report) {
      report = part.report;
      continue;
    }
    report.seconds += part.report.seconds;
    Object.assign(report.perClass, part.report.perClass);
    for (const [floor, count] of Object.entries(part.report.deathsByFloor)) report.deathsByFloor[Number(floor)] = (report.deathsByFloor[Number(floor)] ?? 0) + count;
    for (const [cause, count] of Object.entries(part.report.deathsByCause)) report.deathsByCause[cause] = (report.deathsByCause[cause] ?? 0) + count;
    for (const [id, counts] of Object.entries(part.report.items)) {
      const total = report.items[id] ??= { picked: 0, used: 0, useRate: 0 };
      total.picked += counts.picked;
      total.used += counts.used;
      total.useRate = total.picked ? +(total.used / total.picked).toFixed(2) : 0;
    }
  }
}, 600_000);

const DOT = /gas|bleeding|burning|ooze|starvation|poison/;

describe('balance harness (#2585 item 9, #2589)', () => {
  it('plays every class to an end without getting stuck, and fills the report', () => {
    expect(runs.length).toBe(36);
    expect(runs.filter((r) => r.stuck).length).toBe(0);
    for (const c of ALL_CLASSES) expect(report.perClass[`${c}/normal`].runs).toBe(6);
    // every run ends in a death (recorded by floor and cause) or reaches the floor-8 cap; since phase 4 a whole sweep
    // can reach the cap with no deaths, so an empty death table is fine as long as every run is accounted for
    const deaths = Object.values(report.deathsByFloor).reduce((a, b) => a + b, 0);
    expect(deaths + runs.filter((r) => !r.cause && r.deepest >= 8).length).toBe(36);
    expect(Object.values(report.deathsByCause).reduce((a, b) => a + b, 0)).toBe(deaths);
    expect(report.items.potion_healing?.picked ?? 0).toBeGreaterThan(0);
    // turns, not seconds: a stopwatch only measures how busy the machine is
    expect(Math.max(...runs.map((r) => r.turns))).toBeLessThan(12_000);
  });

  it('is deterministic for a seed', () => {
    const again = runBalance(1, ['warrior'], ['normal'], { maxDepth: 8 }).runs[0];
    const first = runs.find((r) => r.seed === again.seed)!;
    expect([again.deepest, again.turns, again.cause]).toEqual([first.deepest, first.turns, first.cause]);
  }, 60_000);

  // #2589 item 4: was rogue 2.6 vs Vanguard 6.2 (0.42). Now every class within 60% of the best.
  it('band: every class gets at least 60% as deep as the best class', () => {
    const floors = Object.values(report.perClass).map((p) => p.avgFloor);
    const best = Math.max(...floors);
    for (const f of floors) expect(f).toBeGreaterThanOrEqual(best * 0.6);
  });

  // #2589 item 1: floors 1-2 held 57% of all bot deaths before the softer start.
  it('band: floors 1-2 hold under 35% of deaths', () => {
    const total = Object.values(report.deathsByFloor).reduce((a, b) => a + b, 0);
    const early = (report.deathsByFloor[1] ?? 0) + (report.deathsByFloor[2] ?? 0);
    // as with the damage-over-time band: a ratio over a handful of deaths says nothing, so with fewer than 5 allow one
    if (total >= 5) expect(early / total).toBeLessThan(0.35);
    else expect(early).toBeLessThanOrEqual(1);
  });

  // #2589 item 2: gas, bleeding, burning, ooze and starvation were 34% of deaths.
  it('band: damage over time causes under 20% of deaths', () => {
    const total = Object.values(report.deathsByCause).reduce((a, b) => a + b, 0);
    const dot = Object.entries(report.deathsByCause).filter(([c]) => DOT.test(c)).reduce((n, [, v]) => n + v, 0);
    // most capped runs now end alive, and a ratio over a handful of deaths says nothing: with fewer than 5, allow one
    if (total >= 5) expect(dot / total).toBeLessThan(0.2);
    else expect(dot).toBeLessThanOrEqual(1);
  });

  // a seep or a spore room across the only way: the bot stepped in, turned back and planned the same route until it died
  it.each([0, 7, 25])('crosses gas that never clears instead of stepping in and out of it (duelist %i)', (i) => {
    expect(runBotGame(`BAL-normal-duelist-${i}`, 'duelist', 'normal', { maxDepth: 8 }).cause ?? '').not.toMatch(/toxic gas/);
  }, 60_000);

  // #2589 item 5: the bot used to pick up wands, throwables and seeds and never use them.
  it('the bot uses the wands, throwables and seeds it finds', () => {
    const tools = Object.entries(report.items).filter(([t, v]) => /^(wand_|throwing_|caltrops|fishing_spear|seed_)/.test(t) && v.picked >= 3);
    expect(tools.length).toBeGreaterThan(4);
    for (const [t, v] of tools) expect([t, v.used > 0]).toEqual([t, true]);
  });

  // Polish plan phase 6: no boss takes 40% or more of the deaths in its region (the Mire Sovereign here, floors 1-5).
  it('band: the floor-5 boss holds under 40% of region-1 deaths', () => {
    const region = [1, 2, 3, 4, 5].reduce((n, f) => n + (report.deathsByFloor[f] ?? 0), 0);
    const boss = report.deathsByFloor[5] ?? 0;
    // a ratio over a handful of deaths says nothing: with fewer than 5 in the region, just keep the boss to 2 kills
    if (region >= 5) expect(boss / region).toBeLessThan(0.4);
    else expect(boss).toBeLessThanOrEqual(2);
  });

  // Polish plan phase 6: the bot grows its hero like a player (talents, subclass, shop buys), not just fights.
  it('the bot spends talents and shops', () => {
    expect(Object.keys(report.items).some((k) => k.startsWith('talent:'))).toBe(true);
    expect(Object.keys(report.items).some((k) => k.startsWith('shop:'))).toBe(true);
  });

  // The 15-35% win band needs 120 runs to mean anything (16 of them miss it 4 times in 10 at a true 25%): it has its own
  // nightly step, scripts/balanceBand.ts.
});
