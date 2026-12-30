import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import { fightPairs, pairwiseBuilds, wearablePairs } from '../src/sim/gearPairs';

describe('gear properties, two by two', () => {
  it('the builds hold every pair that can be worn together, and are the same every time', () => {
    const left = wearablePairs();
    const builds = pairwiseBuilds();
    for (const b of builds) b.forEach((x, i) => b.slice(i + 1).forEach((y) => left.delete(x < y ? `${x}+${y}` : `${y}+${x}`)));
    expect([...left]).toEqual([]);
    expect(builds.length).toBeLessThan(120);
    expect(pairwiseBuilds()).toEqual(builds);
  });

  // Measured 2026-12-25 over 47 builds: least harm taken 1.38 a turn, healing at most 49% of harm, at most 3 triggers in a turn.
  it('no pair breaks a rule, feeds itself, or makes a hero who cannot be hurt', async () => {
    const parts = 8;
    for (let part = 0; part < parts; part++, await breathe()) for (const { ids, setting, bout, faults } of fightPairs(part, parts)) {
      const who = `${ids.join(', ')} (${setting.id})`;
      expect(faults, who).toEqual([]);
      for (const v of Object.values(bout)) expect(Number.isFinite(v), who).toBe(true);
      expect(bout.taken, `${who}: harm taken`).toBeGreaterThan(0.7);
      expect(bout.healed / bout.taken, `${who}: healing against harm`).toBeLessThan(0.75);
      expect(bout.peak, `${who}: triggers in one turn`).toBeLessThanOrEqual(5);
      expect(bout.dealt, `${who}: damage dealt`).toBeLessThan(30);
    }
  }, 90_000);
});
