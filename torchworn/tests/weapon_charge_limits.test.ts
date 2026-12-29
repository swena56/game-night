import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import type { HeroClass } from '../src/core/types';

const classes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const settings: CoopRoomSettings = { seed: 'CHARGE-LIMIT', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Charges' };

describe('Weapon Art charges', () => {
  it.each(classes)('%s starts with the same rechargeable capacity in solo, co-op and after a co-op class switch', (heroClass) => {
    const solo = new GameEngine({ seed: 'CHARGE-LIMIT', difficulty: 'normal', heroClass, maxDepth: 5 });
    const initial = new CoopEngine('START', settings, [{ playerId: 'a', name: 'A', heroClass }]);
    const switched = new CoopEngine('SWITCH', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]);
    switched.state.turnMode = 'exploration';
    switched.state.heroes.a.weaponChargeAccum = 17;
    expect(switched.handlePlayerCommand('a', { type: 'switch_class', heroClass }).ok).toBe(true);
    for (const hero of [solo.state.hero, initial.state.heroes.a, switched.state.heroes.a]) {
      expect(hero.weaponCharges).toBe(2);
      expect(hero.maxWeaponCharges).toBe(2);
      expect(hero.weaponChargeAccum).toBe(0);
    }
  });

  it('Weaponmaster raises the two-charge capacity by two in both engines', () => {
    const solo = new GameEngine({ seed: 'CHARGE-LIMIT', difficulty: 'normal', heroClass: 'duelist', maxDepth: 5 });
    const coop = new CoopEngine('CHAMP', settings, [{ playerId: 'a', name: 'A', heroClass: 'duelist' }]);
    solo.state.hero.level = 3;
    coop.state.heroes.a.level = 3;
    expect(solo.chooseSubclass('champion')).toBe(true);
    expect(coop.handlePlayerCommand('a', { type: 'choose_subclass', subclassId: 'champion' }).ok).toBe(true);
    expect(solo.state.hero.maxWeaponCharges).toBe(4);
    expect(coop.state.heroes.a.maxWeaponCharges).toBe(4);
  });

  it('repairs old saves with an unusable limit without refilling spent charges', () => {
    const coop = new CoopEngine('OLD', settings, [{ playerId: 'a', name: 'A', heroClass: 'mage' }]);
    const saved = coop.exportState();
    saved.heroes.a.maxWeaponCharges = 0;
    saved.heroes.a.weaponCharges = 1;
    const restored = CoopEngine.fromState(saved);
    expect(restored.state.heroes.a.maxWeaponCharges).toBe(2);
    expect(restored.state.heroes.a.weaponCharges).toBe(1);

    const solo = new GameEngine({ seed: 'OLD-CHARGE', difficulty: 'normal', heroClass: 'duelist', maxDepth: 5 });
    const oldSolo = solo.exportState();
    oldSolo.hero.maxWeaponCharges = 3;
    oldSolo.hero.weaponCharges = 3;
    const restoredSolo = GameEngine.fromState(oldSolo);
    expect(restoredSolo.state.hero.maxWeaponCharges).toBe(2);
    expect(restoredSolo.state.hero.weaponCharges).toBe(2);
  });

  it('recharges an Art after a non-duelist co-op class switch', () => {
    const coop = new CoopEngine('RECHARGE', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]);
    coop.getFloor().enemies = [];
    coop.state.turnMode = 'exploration';
    expect(coop.handlePlayerCommand('a', { type: 'switch_class', heroClass: 'mage' }).ok).toBe(true);
    coop.state.heroes.a.weaponCharges = 0;
    for (let i = 0; i < 12; i++) expect(coop.handlePlayerCommand('a', { type: 'wait' }).ok).toBe(true);
    expect(coop.state.heroes.a.weaponCharges).toBeGreaterThan(0);
  });
});
