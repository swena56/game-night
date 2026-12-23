import { describe, it, expect } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { BUILD_SYNERGIES, CHALLENGE_DEFS, createEnemyFromTemplate, createItemFromTemplate, ELITE_AFFIX_META, getActiveSynergiesForHero, applyEliteAffix } from '../src/core/content';
import { interactTrapsWithMagic, shatterImpact, thermalShock } from '../src/core/elements';
import { gearStat } from '../src/core/gearMods';
import type { Hero, Item } from '../src/core/types';
import { swapDeltas } from '../src/core/swapCompare';
import { activateShrine } from '../src/core/actions/shrines';
import { packCapacity } from '../src/core/inventoryRules';
import { applyStatus, hasStatus } from '../src/core/status';
import { TileType } from '../src/core/types';
import { SeededRNG } from '../src/core/rng';
import { EventBus } from '../src/core/events';
import { runEnemyTurn } from '../src/core/ai';

describe('Phase 4: Replayability, Build Diversity & Emergent Gameplay', () => {
  it('supports new cross-category build synergies', () => {
    const eng = new GameEngine({ seed: 'SYN-TEST-1', heroClass: 'duelist', difficulty: 'normal', maxDepth: 25 });
    const h = eng.state.hero;
    h.equipment.weapon = createItemFromTemplate('mace', 'w1', { identified: true });
    h.inventory.push(createItemFromTemplate('wand_frost', 'wf1', { identified: true }));
    const syns = getActiveSynergiesForHero(h);
    expect(syns.some((s) => s.id === 'frostbite_execution')).toBe(true);

    h.equipment.weapon = createItemFromTemplate('dagger', 'w2', { identified: true });
    h.equipment.ring = createItemFromTemplate('ring_haste', 'r1', { identified: true });
    expect(getActiveSynergiesForHero(h).some((s) => s.id === 'ember_monk')).toBe(true);

    h.equipment.weapon.cursed = true;
    h.equipment.ring = createItemFromTemplate('ring_wealth', 'r2', { identified: true });
    expect(getActiveSynergiesForHero(h).some((s) => s.id === 'cursed_pact')).toBe(true);
    expect(BUILD_SYNERGIES.length).toBeGreaterThanOrEqual(13);
  });

  it('applies conditional and trade-off equipment affixes and surfaces them in swapDeltas', () => {
    const recklessAxe = createItemFromTemplate('hand_axe', 'ra1', { identified: true });
    recklessAxe.affixes = ['reckless'];
    const spellSword = createItemFromTemplate('longsword', 'ss1', { identified: true });
    spellSword.affixes = ['arcane_edged'];
    const enemy = createEnemyFromTemplate('rat', 'e1', 2, 2, 'normal');
    const wearing = (weapon: Item | null, armor: Item | null = null) => ({ equipment: { weapon, armor, ring: null }, hp: 20, maxHp: 20 }) as unknown as Hero;
    expect(gearStat(wearing(recklessAxe), 'damage', { foe: enemy })).toBeCloseTo(1.25);

    applyStatus(enemy.statuses, 'burning', 4, 2, 'test');
    expect(gearStat(wearing(spellSword), 'damage', { foe: enemy })).toBeCloseTo(1.3);

    const thornedArmor = createItemFromTemplate('leather_armor', 'ta1', { identified: true });
    thornedArmor.affixes = ['thorned'];
    expect(gearStat(wearing(null, thornedArmor), 'thorns')).toBe(3);

    const nimbleArmor = createItemFromTemplate('cloth_armor', 'na1', { identified: true });
    nimbleArmor.affixes = ['nimble_make'];
    expect(gearStat(wearing(recklessAxe, nimbleArmor), 'dodge')).toBeCloseTo(1.12 * 0.9);

    const deltas = swapDeltas(recklessAxe, createItemFromTemplate('dagger', 'd1', { identified: true }), () => true);
    expect(deltas.some((d) => d.label === 'Reckless')).toBe(true);
  });

  it('resolves thermal shock, shatter impact, and magic-trap interactions deterministically', () => {
    const eng = new GameEngine({ seed: 'ELEM-TEST-1', heroClass: 'mage', difficulty: 'normal', maxDepth: 25 });
    const floor = eng.getFloor();
    const enemy = createEnemyFromTemplate('gnoll', 'e_elem', 5, 5, 'normal');
    applyStatus(enemy.statuses, 'slow', 4, 1, 'frost');
    applyStatus(enemy.statuses, 'rooted', 2, 1, 'ice');

    const shockDmg = thermalShock(enemy, floor.depth);
    expect(shockDmg).toBeGreaterThanOrEqual(2);
    expect(hasStatus(enemy.statuses, 'slow')).toBe(false);
    expect(hasStatus(enemy.statuses, 'rooted')).toBe(false);

    applyStatus(enemy.statuses, 'rooted', 2, 1, 'ice');
    const shatter = shatterImpact(enemy, true);
    expect(shatter.mult).toBe(1.35);
    expect(shatter.shatteredIce).toBe(true);
    expect(hasStatus(enemy.statuses, 'vulnerable')).toBe(true);

    // Trap interactions: frost disarms fire trap, fire detonates toxic vent
    const c1 = floor.tiles[4 * floor.width + 4];
    c1.type = TileType.TrapRevealed;
    c1.trap = { kind: 'fire', triggered: false };
    const msg1 = interactTrapsWithMagic(floor, 4, 4, 1, 'frost', eng.events);
    expect(msg1).toContain('froze and disarmed');
    expect(c1.trap.triggered).toBe(true);

    const c2 = floor.tiles[4 * floor.width + 6];
    c2.type = TileType.TrapRevealed;
    c2.trap = { kind: 'toxic_vent', triggered: false };
    const msg2 = interactTrapsWithMagic(floor, 6, 4, 1, 'fire', eng.events);
    expect(msg2).toContain('detonated');
    expect(c2.trap.triggered).toBe(true);
    expect(c2.toxicGas).toBeGreaterThan(0);
  });

  it('supports new tactical elite modifiers without inflating stats excessively', () => {
    const regen = applyEliteAffix(createEnemyFromTemplate('gnoll', 'el1', 3, 3, 'normal'), 'regenerating');
    expect(regen.eliteAffix).toBe('regenerating');
    expect(ELITE_AFFIX_META.regenerating.label).toBe('Regenerating');
    regen.hp = regen.maxHp - 3;
    regen.aiState = 'hunting';

    const eng = new GameEngine({ seed: 'ELITE-TEST-1', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    const floor = eng.getFloor();
    floor.enemies = [regen];
    const events = new EventBus();
    const rng = new SeededRNG(42);
    runEnemyTurn(regen, floor, eng.state.hero, rng, events, {
      damageHero: () => {},
      damageEnemy: () => {},
      alertFloor: () => {},
      addLog: () => {},
    });
    expect(regen.hp).toBe(regen.maxHp - 1);

    // Burning stops regenerating
    applyStatus(regen.statuses, 'burning', 3, 2, 'fire');
    const hpBeforeBurn = regen.hp;
    runEnemyTurn(regen, floor, eng.state.hero, rng, events, {
      damageHero: () => {},
      damageEnemy: () => {},
      alertFloor: () => {},
      addLog: () => {},
    });
    expect(regen.hp).toBe(hpBeforeBurn);
  });

  it('supports the Altar of the Pale Flame (omen shrine) with clear risk/reward trade-off', () => {
    const eng = new GameEngine({ seed: 'SHRINE-TEST-1', heroClass: 'rogue', difficulty: 'normal', maxDepth: 25 });
    const hero = eng.state.hero;
    hero.torchFuel = 200;
    const shrine = { id: 'sh1', x: hero.x, y: hero.y, kind: 'omen' as const, used: false };
    const ok = activateShrine(
      {
        floor: eng.getFloor(),
        hero,
        rng: new SeededRNG(1),
        events: eng.events,
        difficulty: 'normal',
        log: () => {},
        allocId: () => 'id1',
        recalc: () => {},
        displayName: (i) => i.name,
        giveItem: () => {},
        getGold: () => hero.gold,
        spendGold: () => {},
        addEnemy: () => {},
        occupiedSet: () => new Set(),
      },
      shrine
    );
    expect(ok).toBe(true);
    expect(shrine.used).toBe(true);
    expect(hero.torchFuel).toBe(110);
    expect(hasStatus(hero.statuses, 'haste')).toBe(true);
    expect(hasStatus(hero.statuses, 'barkskin')).toBe(true);
    expect(hasStatus(hero.statuses, 'vulnerable')).toBe(true);
  });

  it('applies new challenge modes and records runStats telemetry deterministically', () => {
    expect(CHALLENGE_DEFS.length).toBeGreaterThanOrEqual(9);
    const eng = new GameEngine({
      seed: 'CHAL-TEST-1',
      heroClass: 'warrior',
      difficulty: 'normal',
      maxDepth: 25,
      challenges: ['small_pack', 'scarce_healing', 'volatile_dungeon'],
    });
    expect(packCapacity(eng.state.hero)).toBe(20);
    eng.chooseSubclass('berserker'); // below level 3 fails
    expect(eng.state.hero.subclass).toBe('none');
    eng.state.hero.level = 3;
    expect(eng.chooseSubclass('berserker')).toBe(true);
    expect(eng.state.runStats?.milestones?.some((m) => m.includes('Bloodrager'))).toBe(true);

    // Deterministic seed check
    const eng2 = new GameEngine({
      seed: 'CHAL-TEST-1',
      heroClass: 'warrior',
      difficulty: 'normal',
      maxDepth: 25,
      challenges: ['small_pack', 'scarce_healing', 'volatile_dungeon'],
    });
    expect(eng.getFloor().exit).toEqual(eng2.getFloor().exit);
    expect(eng.getFloor().enemies.length).toBe(eng2.getFloor().enemies.length);
  });
});
