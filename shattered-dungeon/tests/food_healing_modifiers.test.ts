import { describe, expect, it } from 'vitest';
import { eatFood } from '../src/core/actions/food';
import { createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import type { CoopRoomSettings } from '../src/core/coopTypes';

const settings: CoopRoomSettings = { seed: 'FOOD', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Food' };

describe('food healing modifiers', () => {
  it.each(['solo', 'coop'] as const)('applies talent and relic modifiers to stew in %s', (mode) => {
    const hero = mode === 'solo'
      ? new GameEngine({ seed: 'FOOD', difficulty: 'normal', heroClass: 'cleric', maxDepth: 5 }).state.hero
      : new CoopEngine('FOOD', settings, [{ playerId: 'a', name: 'A', heroClass: 'cleric' }]).state.heroes.a;
    hero.maxHp = 100;
    hero.hp = 1;
    hero.talents.cler_ember_mend = 1;
    hero.runRelics = ['thorned_vow'];
    eatFood(hero, createItemFromTemplate('honeyed_stew', 'stew'), new SeededRNG('food'), new EventBus(), () => {});
    expect(hero.hp).toBe(1 + Math.round(35 * 1.5 * 0.75));
  });

  it.each([['pasty', 4], ['meat_pie', 12], ['ration', 6]] as const)('%s scales its healing duration with Thin Oil and Ember Mend', (food, turns) => {
    const hero = new GameEngine({ seed: 'FOOD', difficulty: 'normal', heroClass: 'cleric', maxDepth: 5 }).state.hero;
    hero.talents.cler_ember_mend = 1;
    eatFood(hero, createItemFromTemplate(food, 'meal'), new SeededRNG('food'), new EventBus(), () => {}, 0.5);
    expect(hero.statuses.find((s) => s.kind === 'healing')?.duration).toBe(Math.round(turns * 0.75));
  });

  it.each(['pasty', 'meat_pie', 'honeyed_stew', 'ration'] as const)('Grave Salt prevents healing from %s', (food) => {
    const hero = new GameEngine({ seed: 'FOOD', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 }).state.hero;
    hero.hp = 1;
    hero.runRelics = ['grave_salt'];
    eatFood(hero, createItemFromTemplate(food, 'meal'), new SeededRNG('food'), new EventBus(), () => {});
    expect(hero.hp).toBe(1);
    expect(hero.statuses.some((s) => s.kind === 'healing')).toBe(false);
  });
});
