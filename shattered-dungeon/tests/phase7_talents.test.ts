import { describe, expect, it } from 'vitest';
import { eatFood } from '../src/core/actions/food';
import { settleArcaneSurge, spendTalent } from '../src/core/actions/heroActions';
import { boltTalentBonus, createItemFromTemplate, getWeaponFamilyArt, ownTalent } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import type { HeroClass } from '../src/core/types';

const hero = (cls: HeroClass) => {
  const eng = new GameEngine({ seed: `TAL-${cls}`, difficulty: 'normal', heroClass: cls, maxDepth: 25 });
  return { eng, h: eng.state.hero };
};

// Phase 7 §4: class talents act only for their own class, and do what their tooltips say
describe('phase 7 talent audit', () => {
  it('a talent in a shared slot powers only its own class effect', () => {
    const { h } = hero('warrior');
    h.talents.warrior_iron_will = 2;
    h.talents.warrior_arms_mastery = 2;
    expect(ownTalent(h, 'warrior', 'iron_will')).toBe(2);
    expect(ownTalent(h, 'duelist', 'iron_will')).toBe(0);
    // the warrior's own Arms Mastery covers wand zaps (its tooltip says so), but not another class's tool
    expect(boltTalentBonus(h, { templateId: 'wand_magic_missile', category: 'wand' })).toBe(4);
    expect(boltTalentBonus(h, { templateId: 'mages_staff' })).toBe(0);
    expect(boltTalentBonus(h, { templateId: 'spirit_bow' })).toBe(0);
    const { h: r } = hero('rogue');
    r.talents.rogue_arms_mastery = 2;
    expect(boltTalentBonus(r, { templateId: 'wand_magic_missile', category: 'wand' })).toBe(0);
    const { h: m } = hero('mage');
    m.talents.mage_arms_mastery = 2;
    expect(boltTalentBonus(m, { templateId: 'wand_magic_missile', category: 'wand' })).toBe(4);
    expect(boltTalentBonus(m, { templateId: 'spirit_bow' })).toBe(0);
  });

  it("a warrior's weapon art grants no duelist parry shield; a duelist's does", () => {
    for (const [cls, expectShield] of [['warrior', false], ['duelist', true]] as const) {
      const { eng, h } = hero(cls);
      eng.debugLoadTestMap(3);
      eng.debugClearEnemies();
      h.talents[`${cls}_iron_will`] = 2;
      h.weaponCharges = Math.max(1, h.weaponCharges);
      h.shield = 0;
      eng.debugSpawnEnemyAt('golem', h.x + 1, h.y);
      const foe = eng.getFloor().enemies[0];
      foe.hp = foe.maxHp = 999;
      expect(eng.useWeaponArt(foe.x, foe.y), getWeaponFamilyArt(h.equipment.weapon).name).toBe(true);
      expect(h.shield >= 6, cls).toBe(expectShield);
    }
  });

  it('Hearty Meal follows each class tooltip', () => {
    const eat = (cls: HeroClass, hpFrac: number) => {
      const { h } = hero(cls);
      h.talents[`${cls}_hearty_meal`] = 1;
      h.maxHp = 40;
      h.hp = Math.round(40 * hpFrac);
      const before = h.hp;
      eatFood(h, createItemFromTemplate('ration', 'r1'), new SeededRNG(1), new EventBus(), () => {});
      return h.hp - before;
    };
    expect(eat('warrior', 0.55)).toBe(0); // only below 50%
    expect(eat('warrior', 0.4)).toBeGreaterThanOrEqual(3);
    expect(eat('rogue', 0.9)).toBeGreaterThanOrEqual(3); // whenever wounded
    expect(eat('huntress', 0.9)).toBeGreaterThanOrEqual(3);
    expect(eat('mage', 0.5)).toBeGreaterThanOrEqual(2); // +2 HP alongside the staff charge
  });

  it('Arcane Surge reaches wands found after the talent, and a traded wand settles to its new holder', () => {
    const { h } = hero('mage');
    h.talentPoints = 3;
    expect(spendTalent(h, 'arcane_surge')).toBe(true);
    const wand = createItemFromTemplate('wand_magic_missile', 'w-late', { identified: true });
    const base = wand.maxCharges!;
    settleArcaneSurge(h, wand);
    expect(wand.maxCharges).toBe(base + 1);
    settleArcaneSurge(h, wand); // idempotent
    expect(wand.maxCharges).toBe(base + 1);
    settleArcaneSurge({ talents: {} }, wand); // handed to someone without the talent
    expect(wand.maxCharges).toBe(base);
  });

  it('an older-save wand that already got its surge is not counted twice, and still gains the next rank', () => {
    const { h } = hero('mage');
    h.talents.arcane_surge = 1;
    const wand = createItemFromTemplate('wand_magic_missile', 'w-old', { identified: true });
    delete wand.surgeApplied;
    wand.maxCharges = (wand.maxCharges ?? 3) + 1; // the old spendTalent bump
    const had = wand.maxCharges;
    h.inventory.push(wand);
    settleArcaneSurge(h, wand);
    expect(wand.maxCharges).toBe(had);
    h.talentPoints = 1;
    spendTalent(h, 'arcane_surge');
    expect(wand.maxCharges).toBe(had + 1);
  });

  it('Arcane Surge affects wand recharge, not charged artifacts, in solo and co-op', () => {
    const solo = hero('rogue');
    solo.eng.debugClearEnemies();
    const coop = new CoopEngine('SURGE', { seed: 'SURGE', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Surge' }, [{ playerId: 'a', name: 'A', heroClass: 'rogue' }]);
    coop.getFloor().enemies = [];
    coop.state.turnMode = 'exploration';
    for (const [h, wait] of [
      [solo.h, () => solo.eng.waitTurn()],
      [coop.state.heroes.a, () => coop.handlePlayerCommand('a', { type: 'wait' }, { confirm: true })],
    ] as const) {
      h.talents.arcane_surge = 2;
      const wand = createItemFromTemplate('wand_magic_missile', 'surge-wand');
      const artifact = createItemFromTemplate('artifact_hourglass', 'surge-artifact');
      wand.charges = 0;
      artifact.charges = 0;
      h.inventory.push(wand);
      h.equipment.trinket = artifact;
      wait();
      expect(wand.maxCharges).toBe(6);
      expect(wand.chargeAccum).toBe(1.5);
      expect(artifact.maxCharges).toBe(4);
      expect(artifact.chargeAccum).toBe(1);
      // Repair a tracked bonus from an earlier save without touching the item's base capacity.
      artifact.maxCharges = 6;
      artifact.surgeApplied = 2;
      settleArcaneSurge(h, artifact);
      expect(artifact.maxCharges).toBe(4);
    }
  });
});
