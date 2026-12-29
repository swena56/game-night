import { describe, expect, it } from 'vitest';
import { walkingLegPose } from '../src/render/combatAnim';

describe('shallow water movement', () => {
  it('raises alternate leading knees higher at the same stride phases', () => {
    const land = walkingLegPose(Math.PI / 2, 1, false, false);
    const first = walkingLegPose(Math.PI / 2, 1, true, false);
    const second = walkingLegPose(3 * Math.PI / 2, 1, true, false);
    expect(first.left).toBeGreaterThan(land.left);
    expect(second.right).toBeCloseTo(first.left);
    expect(Math.abs(first.right)).toBeLessThan(first.left);
    expect(walkingLegPose(0, 0, true, false)).toEqual({ left: 0, right: -0 });
  });
  it('does not exaggerate the step with reduced motion', () => {
    expect(walkingLegPose(Math.PI / 2, 1, true, true)).toEqual(walkingLegPose(Math.PI / 2, 1, false, true));
  });
});
