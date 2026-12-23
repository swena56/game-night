import { describe, it, expect } from 'vitest';
import { GameEngine } from '../src/core/engine';
import {
  spendExcessShield,
  relicOverflowShield,
  relicSpellDamageMult,
  relicTakenMult,
  relicWandRechargeMult,
  RELIC_DEFS,
} from '../src/core/relics';
import {
  ALT_LOADOUTS,
  buyUnlock,
  emptyHearth,
  recordMastery,
  TROPHY_BY_BOSS,
  MAX_MEMORIALS,
  recordMemorial,
  recordTrophy,
  startKit,
  startWeapon,
  TROPHY_DEFS,
} from '../src/core/hearth';
import { formatHeroTitle, getSubclassVisual, SUBCLASS_VISUALS } from '../src/core/talentPaths';
import {
  isWeaponMasteryUnlocked,
  recordWeaponMasteryKill,
  WEAPON_MASTERY_DEFS,
  weaponTrimFor,
} from '../src/core/loot';
import { abyssalScaling, evaluateAbyssalContract, rollAbyssalContract } from '../src/core/bounty';
import { createEnemyFromTemplate, SHRINE_META, WARD_STANCE_META } from '../src/core/content';
import { runEnemyTurn } from '../src/core/ai';
import { EventBus } from '../src/core/events';
import { CODEX_BOSSES } from '../src/core/codexDiscoveries';
import { SeededRNG } from '../src/core/rng';
import { deriveHeroGearFlags } from '../src/render/models';
import type { HeroClass, SubclassId } from '../src/core/types';

describe('Section 5 (#41-#50): Endgame, Meta & Replayability', () => {
  // #41 Cross-class relic synergies
  it('#41: cross-class synergy relics bridge archetypes with real mechanical hooks', () => {
    expect(RELIC_DEFS.filter((r) => r.synergy).length).toBeGreaterThanOrEqual(5);

    const hero = { runRelics: ['aegis_conduit', 'blood_canticle', 'arcane_duel'], maxHp: 30, hp: 30, shield: 15, maxShield: 6, arcaneDuelTurns: 4, weaponCharges: 0 };
    expect(spendExcessShield(hero)).toBe(3); // 9 over the maximum
    expect(hero.shield).toBe(6);
    expect(spendExcessShield(hero)).toBe(0);
    expect(relicWandRechargeMult(hero)).toBe(0.8);
    expect(relicOverflowShield(hero, 12)).toBe(6);
    expect(relicSpellDamageMult(hero, 'bright')).toBe(1.25);
    expect(relicTakenMult(hero, 'bright')).toBeCloseTo(1.1);
  });

  // #42 Alternate starting loadouts per class
  it('#42: alternate starting loadouts are bought at the Hearth and change weapon & kit', () => {
    const classes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
    for (const c of classes) {
      expect(ALT_LOADOUTS[c]).toBeDefined();
      const base = [{ tpl: 'potion_healing', qty: 1 }, { tpl: 'ration', qty: 1 }];
      const kit = startKit(base, c, true);
      expect(kit.length).toBeGreaterThan(0);
    }
    expect(startWeapon('worn_shortsword', 'warrior', true)).toBe('spear');
    expect(startWeapon('rapier', 'duelist', true)).toBe('hand_axe');

    const save = buyUnlock({ ...emptyHearth(), embers: 40 }, 'kit_warrior');
    expect(save.unlocked).toContain('kit_warrior');

    const eng = new GameEngine({
      seed: 'ALT-LOADOUT-TEST',
      difficulty: 'normal',
      heroClass: 'warrior',
      maxDepth: 25,
      unlockedKits: ['warrior'],
      altKit: true,
    });
    const st = eng.exportState();
    expect(st.hero.equipment.weapon?.templateId).toBe('spear');
    expect(st.hero.inventory.some((i) => i.templateId === 'throwing_bola')).toBe(true);
  });

  // #43 Talent respec shrine (Mirror of Unmaking)
  it('#43: Mirror of Unmaking shrine refunds spent talent points once per expedition', () => {
    expect(SHRINE_META.mirror.name).toBe('Mirror of Unmaking');
    const eng = new GameEngine({ seed: 'MIRROR-TEST', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const st = eng.exportState();
    st.hero.talentPoints = 2;
    const eng2 = GameEngine.fromState(st);
    expect(eng2.spendTalentPoint('warrior_iron_will')).toBe(true);
    expect(eng2.spendTalentPoint('warrior_arms_mastery')).toBe(true);
    expect(eng2.exportState().hero.talentPoints).toBe(0);

    const floor = eng2.getFloor();
    floor.shrines = [{ id: 'shrine_mirror_1', x: eng2.exportState().hero.x + 1, y: eng2.exportState().hero.y, kind: 'mirror', used: false }];
    // Ensure adjacent tile is within bounds
    const s = floor.shrines[0];
    if (s.x >= floor.width) s.x = eng2.exportState().hero.x - 1;
    expect(eng2.activateShrine('shrine_mirror_1')).toBe(true);
    const after = eng2.exportState();
    expect(after.hero.mirrorUsed).toBe(true);
    expect(after.hero.talentPoints).toBe(2);
    expect(Object.keys(after.hero.talents)).toHaveLength(0);
    expect(after.hero.pendingLevelUpChoices?.length).toBeGreaterThan(0);

    // Second mirror cannot be used in the same expedition
    floor.shrines.push({ id: 'shrine_mirror_2', x: s.x, y: s.y, kind: 'mirror', used: false });
    expect(eng2.activateShrine('shrine_mirror_2')).toBe(false);
  });

  // #45 Subclass visual aura & title badges
  it('#45: every subclass has visual aura & title badge metadata wired into hero gear flags', () => {
    const subs: Exclude<SubclassId, 'none'>[] = [
      'berserker', 'gladiator', 'battlemage', 'warlock', 'assassin', 'freerunner',
      'sniper', 'warden', 'champion', 'monk', 'priest', 'paladin',
    ];
    for (const s of subs) {
      const vis = getSubclassVisual(s);
      expect(vis).toBeDefined();
      expect(vis!.auraColor).toMatch(/^#/);
      expect(vis!.lanternHue).toMatch(/^#/);
      expect(SUBCLASS_VISUALS[s].titleBadge.length).toBeGreaterThan(0);
    }
    expect(getSubclassVisual('none')).toBeNull();
    expect(formatHeroTitle('Aria', 'paladin')).toContain('Oathkeeper');
    const flags = deriveHeroGearFlags({ heroClass: 'cleric', subclass: 'paladin' });
    expect(flags.subclass).toBe('paladin');
  });

  // #47 Hearth trophy room & run memorials
  it('#47: Hearth trophy room tracks boss trophies and victorious run memorials', () => {
    let save = emptyHearth();
    for (const t of TROPHY_DEFS) {
      save = recordTrophy(save, t.bossKind);
    }
    for (let i = 0; i < MAX_MEMORIALS + 5; i++) {
      save = recordMemorial(save, {
        id: `run-${i}`,
        date: '2026-12-22',
        heroName: `Hero${i}`,
        heroClass: 'warrior',
        subclass: 'berserker',
        level: 20,
        deepest: 25,
        turns: 1000 + i,
        score: 5000 + i * 10,
        relics: ['cinder_heart'],
      });
    }
    expect(save.trophies).toHaveLength(TROPHY_DEFS.length);
    expect(save.memorials).toHaveLength(MAX_MEMORIALS);
    expect(save.memorials![0].score).toBeGreaterThan(save.memorials![1].score);
    // every guardian the game can record as slain has a pedestal
    for (const kind of CODEX_BOSSES) expect(TROPHY_BY_BOSS.has(kind)).toBe(true);
    // one run's feat kills add to the last run's
    expect(recordMastery(recordMastery(save, { spear: 14 }), { spear: 3, axe: 1 }).weaponMastery).toEqual({ spear: 17, axe: 1 });
  });

  // #48 Mastery challenges per weapon family
  it('#48: weapon family mastery feats unlock cosmetic trims and codex lore', () => {
    let prog: Record<string, number> = {};
    const target = WEAPON_MASTERY_DEFS.spear.target;
    for (let i = 0; i < target - 1; i++) {
      const r = recordWeaponMasteryKill(prog, 'spear', true);
      prog = r.progress;
      expect(r.unlockedNow).toBe(false);
    }
    const final = recordWeaponMasteryKill(prog, 'spear', true);
    expect(final.unlockedNow).toBe(true);
    expect(isWeaponMasteryUnlocked(final.progress, 'spear')).toBe(true);
    const trim = weaponTrimFor(final.progress, { templateId: 'spear' });
    expect(trim?.trimName).toBe('Gilded Ferrule');
  });

  // #49 Companion & ward customization
  it('#49: ward customization supports flanker, bodyguard, and lantern-bearer stances', () => {
    expect(Object.keys(WARD_STANCE_META)).toEqual(['flanker', 'bodyguard', 'lantern_bearer']);
    const eng = new GameEngine({ seed: 'WARD-TEST', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    expect(eng.setWardStance('bodyguard')).toBe(true);
    expect(eng.getWardStance()).toBe('bodyguard');

    const floor = eng.getFloor();
    const hero = eng.exportState().hero;
    const ward = createEnemyFromTemplate('arcane_ward', 'ward_1', hero.x + 1, hero.y, 'normal');
    ward.isAlly = true;
    ward.wardStance = 'bodyguard';
    floor.enemies.push(ward);

    const events = new EventBus();
    const rng = new SeededRNG(42);
    const cb = {
      damageEnemy: () => {},
      damageHero: () => {},
      addLog: () => {},
      alertFloor: () => {},
    };
    runEnemyTurn(ward, floor, hero, rng, events, cb);
    expect(hero.shield).toBe(2);

    ward.wardStance = 'lantern_bearer';
    hero.torchFuel = 100;
    hero.dread = 10;
    runEnemyTurn(ward, floor, hero, rng, events, cb);
    expect(hero.torchFuel).toBe(102);
    expect(hero.dread).toBe(8);
  });

  // #50 Endless "Abyssal Descent" post-win mode
  it('#50: Endless Abyssal Descent scales depths > 25 and rolls escalating floor contracts', () => {
    const s26 = abyssalScaling(26);
    const s30 = abyssalScaling(30);
    expect(s30.hpMult).toBeGreaterThan(s26.hpMult);
    expect(s30.dmgMult).toBeGreaterThan(s26.dmgMult);

    const eng = new GameEngine({ seed: 'ABYSSAL-TEST', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const st = eng.exportState();
    st.status = 'victory';
    st.ascending = false;
    const eng2 = GameEngine.fromState(st);
    expect(eng2.canContinueEndless()).toBe(true);
    expect(eng2.continueEndless()).toBe(true);

    const after = eng2.exportState();
    expect(after.config.endless).toBe(true);
    expect(after.currentDepth).toBe(26);
    expect(after.abyssalContract).toBeDefined();
    expect(after.abyssalContract!.depth).toBe(26);

    const c = rollAbyssalContract('ABYSSAL-TEST', 30, after.hero);
    expect(c.kind).toBe('boss_echo');
    expect(evaluateAbyssalContract(c, { ...after.hero, kills: c.startKills + 8 })).toBe('done');
  });
});
