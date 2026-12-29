import { describe, expect, it } from 'vitest';
import { heroShieldCovers, SHIELD_BLOCK_KEEP } from '../src/core/combatTactics';

const hero = (over: Record<string, unknown> = {}) =>
  ({ x: 5, y: 5, maxShield: 4, shieldUp: true, facingX: 1, facingY: 0, ...over }) as never;

describe('shield arc (TODO #2)', () => {
  it('covers the three tiles in front of a raised shield', () => {
    expect(heroShieldCovers(hero(), 6, 5)).toBe(true);
    expect(heroShieldCovers(hero(), 6, 4)).toBe(true);
    expect(heroShieldCovers(hero(), 6, 6)).toBe(true);
  });

  it('does not cover the sides or the back', () => {
    expect(heroShieldCovers(hero(), 5, 4)).toBe(false);
    expect(heroShieldCovers(hero(), 4, 5)).toBe(false);
    expect(heroShieldCovers(hero(), 4, 4)).toBe(false);
  });

  it('needs a shield-bearer with the shield held up', () => {
    expect(heroShieldCovers(hero({ shieldUp: false }), 6, 5)).toBe(false);
    expect(heroShieldCovers(hero({ maxShield: 0 }), 6, 5)).toBe(false);
  });

  it('has no arc before the hero has faced a way', () => {
    expect(heroShieldCovers(hero({ facingX: undefined, facingY: undefined }), 6, 5)).toBe(false);
  });

  it('keeps about half of a blocked blow', () => {
    expect(SHIELD_BLOCK_KEEP).toBe(0.5);
  });
});
