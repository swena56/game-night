import { describe, expect, it } from 'vitest';
import { impactRecoil } from '../src/render/animationCues';

describe('impact recoil', () => {
  it('responds to damage, weapon weight and critical hits', () => {
    const base = impactRecoil(2, 20, 'arc', 'flesh', false);
    expect(impactRecoil(10, 20, 'arc', 'flesh', false)).toBeGreaterThan(base);
    expect(impactRecoil(2, 20, 'smash', 'flesh', false)).toBeGreaterThan(base);
    expect(impactRecoil(2, 20, 'arc', 'flesh', true)).toBeGreaterThan(base);
  });
  it('restrains massive bodies and bounds visual displacement', () => {
    expect(impactRecoil(10, 20, 'smash', 'stone', false)).toBeLessThan(impactRecoil(10, 20, 'smash', 'flesh', false));
    expect(impactRecoil(1000, 1, 'smash', 'flesh', true)).toBeLessThanOrEqual(0.25);
    expect(Number.isFinite(impactRecoil(1, 0, 'arc', 'flesh', false))).toBe(true);
  });
});
