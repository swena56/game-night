import { describe, expect, it } from 'vitest';
import { downedIdlePose } from '../src/render/combatAnim';

describe('downed ally presentation', () => {
  it('stays prone and breathes gently until revived', () => {
    const inhale = downedIdlePose(Math.PI / 3.6, 0, false);
    const exhale = downedIdlePose(3 * Math.PI / 3.6, 0, false);
    expect(inhale.roll).toBeCloseTo(Math.PI / 2.2);
    expect(exhale.roll).toBe(inhale.roll);
    expect(inhale.breath).toBeGreaterThan(0);
    expect(exhale.breath).toBeLessThan(0);
    expect(Math.abs(inhale.breath)).toBeLessThan(0.03);
  });
  it('keeps the prone pose without animation under reduced motion', () => {
    expect(downedIdlePose(1, 0, true)).toEqual({ roll: Math.PI / 2.2, breath: 0 });
    expect(downedIdlePose(10, 1, true)).toEqual(downedIdlePose(1, 0, true));
  });
});
