import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { challengeConflict, sanitizeChallenges } from '../src/core/content';
import type { ChallengeId, GameConfig } from '../src/core/types';

const cfg = (challenges: ChallengeId[]): GameConfig =>
  ({ seed: 'CHAL-1', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25, challenges, unlockedBoons: ['b1'], unlockedEncounters: ['x'] }) as unknown as GameConfig;

describe('content expansion omens', () => {
  it('conflicting omens: the second is refused, and a run started with both keeps the first', () => {
    expect(challengeConflict(['silent_depths'], 'restricted_gear')?.other).toBe('silent_depths');
    expect(challengeConflict(['into_darkness'], 'restricted_gear')).toBeNull();
    expect(sanitizeChallenges(['silent_depths', 'restricted_gear', 'silent_depths', 'nope' as ChallengeId])).toEqual(['silent_depths']);
    const e = new GameEngine(cfg(['restricted_gear', 'silent_depths']));
    expect(e.state.config.challenges).toEqual(['restricted_gear']);
  });

  it('Silent Depths: no quest-giver, explorer or merchant stock on any floor', () => {
    const e = new GameEngine(cfg(['silent_depths']));
    for (const d of [2, 4, 7, 9, 12]) {
      e.debugJumpFloor(d);
      const f = e.getFloor();
      expect(f.questNpc, `${d}`).toBeUndefined();
      expect(f.explorer).toBeUndefined();
      expect(f.shopItems.length).toBe(0);
    }
  });

  it('Iron Expedition: no boon offer, no Hearth unlocks, no starting potions', () => {
    const e = new GameEngine(cfg(['iron_expedition']));
    expect(e.state.boonOffer).toBeFalsy();
    expect(e.state.config.unlockedEncounters).toEqual([]);
    expect(e.state.hero.inventory.some((i) => i.category === 'potion')).toBe(false);
    const plain = new GameEngine(cfg([]));
    expect(plain.state.hero.inventory.some((i) => i.category === 'potion')).toBe(true);
  });

  it('The Forgotten: nothing starts identified', () => {
    const e = new GameEngine(cfg(['forgotten']));
    expect(e.state.identifiedTemplates).toEqual([]);
    expect(e.state.hero.inventory.filter((i) => i.category === 'potion' || i.category === 'scroll').every((i) => !i.identified)).toBe(true);
  });
});
