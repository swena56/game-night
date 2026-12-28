import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { aimText } from '../src/ui/hud/AimBanner';
import { worksOnSelf } from '../src/ui/targeting';

/** A keyboard player confirms with Enter, and the marker starts nowhere: for things that work on their holder that means yourself. */
describe('aiming at yourself', () => {
  it('is for the things that do something there, and the banner says so', () => {
    const eng = new GameEngine({ seed: 'SELF', difficulty: 'normal', heroClass: 'cleric', maxDepth: 5 });
    const h = eng.state.hero, tome = [...h.inventory, ...Object.values(h.equipment)].find((i) => i?.templateId === 'holy_tome')!;
    expect(worksOnSelf(tome)).toBe(true);
    expect(eng.zapItem(tome.id, h.x, h.y)).toBe(true);
    expect(h.shield).toBeGreaterThan(0);
    expect(aimText('zap', { item: 'Ember Psalter', self: true }).how).toContain('yourself');
    expect(aimText('zap', { item: 'Wand of Frost', self: false }).how).toBe('Pick a target');
    expect(worksOnSelf({ templateId: 'wand_frost' })).toBe(false);
    expect(worksOnSelf(null)).toBe(false);
  });
});
