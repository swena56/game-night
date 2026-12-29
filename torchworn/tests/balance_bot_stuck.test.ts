import { describe, expect, it } from 'vitest';
import { simulateSteps, type SimConfig, type SimResult } from '../src/sim/simHarness';

/** A run of a minute without a pause starves the test runner's own messages, and it then fails the whole suite. */
async function simulateWithPauses(config: SimConfig): Promise<SimResult> {
  const steps = simulateSteps(config);
  for (let paused = performance.now(); ; ) {
    const r = steps.next();
    if (r.done) return r.value;
    if (performance.now() - paused > 1000) {
      await new Promise<void>((resolve) => setImmediate(resolve));
      paused = performance.now();
    }
  }
}

/** Whole runs on seeds where the balance bot once stopped making progress (nightly: about 15 seconds each). */
describe('the balance bot plays every run to an end', () => {
  const runs = [
    { seed: 'P3-7', heroClass: 'cleric', was: 'waiting on a foe it could see and never reach' },
    { seed: 'P3-8', heroClass: 'warrior', was: 'two sconces swapping places as nearest' },
    { seed: 'P3-10', heroClass: 'duelist', was: 'resting while starving' },
    { seed: 'P3C-1', heroClass: 'mage', was: 'stranded on a chasm island' },
    { seed: 'P3C-6', heroClass: 'warrior', was: 'swatting summoned mites for ever' },
    { seed: 'P3C-19', heroClass: 'cleric', was: 'turning back for a sleeper 23 steps away' },
    { seed: 'P4A-21', heroClass: 'huntress', was: 'shooting into cover for ever' },
    { seed: 'P4A-25', heroClass: 'huntress', was: 'shooting into cover for ever' },
    { seed: 'T2-12', heroClass: 'warrior', was: 'turning back from a spore room that airs out behind it' },
  ] as const;
  for (const { seed, heroClass, was } of runs) {
    it(`${seed} (${heroClass}): ${was}`, async () => {
      const r = await simulateWithPauses({ seed, heroClass, maxDepth: 25, maxTurns: 20000, checkEvery: 0 });
      expect(r.problem?.reason).toBeUndefined();
      expect(r.run!.turns).toBeLessThan(20000);
    }, 240000);
  }
});
