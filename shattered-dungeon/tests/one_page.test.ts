import { describe, expect, it } from 'vitest';
import { jumps, onePage } from '../src/sim/onePage';
import { buildReport, rowOf, type ReportFile } from '../src/sim/report';
import { simulate } from '../src/sim/simHarness';

const floor = (depth: number, medianDamage: number, arrived = 100) => ({ depth, medianDamage, arrived }) as never;

describe('one page about a build', () => {
  it('names the floors where the cost jumps, and ignores thin or tiny ones', () => {
    expect(jumps([floor(1, 2), floor(2, 8), floor(3, 40), floor(4, 50), floor(5, 20), floor(6, 90), floor(7, 400, 3)])).toEqual([{ depth: 6, from: 50, to: 90 }]);
  });

  it('prints every section, with the older build beside it', () => {
    const rows = [rowOf(simulate({ seed: 'PAGE-1', heroClass: 'warrior', agent: 'balanced', maxDepth: 3, maxTurns: 250 }))];
    const file: ReportFile = { head: { made: '2026-12-23T00:00:00Z', game: 'test', tuningVersion: '1', harness: 1, command: '--runs 1', seconds: 1, workers: 1, complete: true, planned: 1 }, report: buildReport(rows), rows };
    const text = onePage(file, file);
    for (const h of ['## By floor', '## Guardians', '## Classes', '## Gold, pack and dark', 'warrior']) expect(text).toContain(h);
    expect(text).not.toMatch(/undefined|NaN/);
  }, 30_000);
});
