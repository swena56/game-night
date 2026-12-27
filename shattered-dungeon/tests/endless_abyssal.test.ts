import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canPartyGoOn } from '../src/core/runModes';
import { rollRushDraftItems, rushDepth } from '../src/core/bossRush';
import { abyssalScaling, evaluateAbyssalContract, rollAbyssalContract } from '../src/core/bounty';
import { createEnemyFromTemplate, createItemFromTemplate, getRegionForDepth, UNIVERSAL_TALENTS } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor, isBossDepth } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { buyCharter, canBuyCharter, CHARTER_COST, emptyHearth, HEARTH_UNLOCKS } from '../src/core/hearth';
import { AFFIX_BY_ID, awakeningCap, RETUNES } from '../src/core/itemRarity';
import { serviceTargets } from '../src/core/merchantServices';
import { applyOrigin } from '../src/core/origins';
import { relicSlots } from '../src/core/relics';
import { SeededRNG } from '../src/core/rng';
import { spendTalent, talentDraft } from '../src/core/actions/heroActions';
import { ABYSSAL_INFUSIONS, CLASS_KEYSTONES, openTalents, pendingKeystoneLevel } from '../src/core/talentPaths';
import { TileType, type HeroClass } from '../src/core/types';
import { WEEKLY_THEMES, weeklyTheme } from '../src/core/weeklyThemes';
import { settleRun } from '../src/save/settle';
import { loadEndlessHallOfFame, loadHearth } from '../src/save/storage';
import { computeTurnPreview } from '../src/ui/turnPreview';

describe('Endless Abyssal Descent & Extended Play', () => {
  let store: Record<string, string>;

  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v; },
      removeItem: (k: string) => { delete store[k]; },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('cycles all 5 regions below depth 25 while preserving depths 1..25', () => {
    expect(getRegionForDepth(1)).toBe('sewers');
    expect(getRegionForDepth(25)).toBe('halls');
    expect(getRegionForDepth(26)).toBe('sewers');
    expect(getRegionForDepth(30)).toBe('sewers');
    expect(getRegionForDepth(31)).toBe('prison');
    expect(getRegionForDepth(36)).toBe('caves');
    expect(getRegionForDepth(41)).toBe('metropolis');
    expect(getRegionForDepth(46)).toBe('halls');
    expect(getRegionForDepth(51)).toBe('sewers');
  });

  it('spawns Abyssal Guardian Echoes every 5 depths >= 30 with traits, stairs, 3rd relic slot & +5 awakening cap', () => {
    expect(isBossDepth(26, 999)).toBe(false);
    expect(isBossDepth(30, 999)).toBe(true);
    expect(isBossDepth(35, 999)).toBe(true);
    expect(isBossDepth(30, 25)).toBe(false);

    let seq = 1;
    for (const depth of [30, 35, 40, 45, 50]) {
      const f = generateFloor(depth, 1000 + depth, 'normal', () => `e_${seq++}`, 999);
      const boss = f.enemies.find((e) => e.isBoss);
      expect(boss, `echo on depth ${depth}`).toBeTruthy();
      expect(boss!.abyssalEchoTrait).toBeTruthy();
      expect(f.abyssalEchoTrait).toBe(boss!.abyssalEchoTrait);
      const hasDownStair = f.tiles.some((t) => t.type === TileType.StairsDown);
      const hasPedestal = f.tiles.some((t) => t.type === TileType.Pedestal);
      expect(hasDownStair).toBe(true);
      expect(hasPedestal).toBe(false);
    }

    expect(awakeningCap(false)).toBe(3);
    expect(awakeningCap(true)).toBe(5);

    const eng = new GameEngine({ seed: 'ECHO-30', difficulty: 'normal', heroClass: 'warrior', maxDepth: 999, abyssalStart: true, endless: true });
    eng.debugJumpFloor(30);
    const boss = eng.getFloor().enemies.find((e) => e.isBoss)!;
    boss.bossPhase = 3;
    const priv = eng as unknown as { applyDamageToEnemy(e: unknown, dmg: number, src: string, silent: boolean): void };
    priv.applyDamageToEnemy(boss, boss.hp + 9999, 'test', false);
    expect(eng.getFloor().bossDefeated).toBe(true);
    expect(relicSlots(eng.state.hero)).toBe(3);
  });

  it('keeps abyssalScaling anti-sponge and preserves XP progression via elevated enemy maxLvl', () => {
    const s26 = abyssalScaling(26);
    const s35 = abyssalScaling(35);
    const s50 = abyssalScaling(50);
    expect(s26.hpMult).toBeGreaterThanOrEqual(1);
    expect(s35.hpMult).toBeLessThanOrEqual(2.35);
    expect(s50.hpMult).toBeLessThanOrEqual(2.45);
    expect(s50.dmgMult).toBeLessThanOrEqual(2.1);
    expect(s50.accMult).toBeLessThanOrEqual(1.25);

    let seq = 1;
    const f32 = generateFloor(32, 3232, 'normal', () => `s_${seq++}`, 999);
    const regular = f32.enemies.filter((e) => !e.isBoss && !e.isAlly);
    expect(regular.length).toBeGreaterThan(0);
    for (const foe of regular) {
      expect(foe.maxLvl).toBeGreaterThanOrEqual(38);
    }
    expect(f32.modifier).toBeTruthy();
  });

  it('evaluates live Abyssal Contracts and opens/resolves the 3-choice Abyssal Cache', () => {
    const eng = new GameEngine({ seed: 'CONTRACT-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 999, abyssalStart: true, endless: true });
    eng.state.abyssalContract = { depth: 26, kind: 'blood_tithe', name: 'Contract: Blood Tithe', desc: 'Slay foes', status: 'active', startKills: eng.state.hero.kills, killTarget: 1, rewardGold: 100, rewardItem: 'scroll_upgrade' };
    eng.state.hero.kills += 1;
    const evalDone = evaluateAbyssalContract(eng.state.abyssalContract, eng.state.hero, false, eng.getFloor(), { envKills: 0, darkKills: 0 });
    expect(evalDone).toBe('done');
    (eng as unknown as { updateAbyssalContract(b: boolean): void }).updateAbyssalContract(false);
    expect(eng.state.abyssalContract?.status).toBe('done');
    expect(eng.state.hero.abyssalCacheOffer?.length).toBe(3);

    const picked = eng.state.hero.abyssalCacheOffer![0];
    expect(eng.chooseAbyssalCache(picked)).toBe(true);
    expect(eng.state.hero.abyssalCacheOffer).toBeUndefined();
  });

  it('allows Endless continuation after any 25F non-Ascent victory, supports Standalone Start & Endless Rush', () => {
    const eng = new GameEngine({ seed: 'ANY-WIN', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    eng.state.status = 'victory';
    eng.state.ending = 'rekindled';
    eng.state.ascending = false;
    expect(eng.canContinueEndless()).toBe(true);
    expect(eng.continueEndless()).toBe(true);
    expect(eng.state.currentDepth).toBe(26);
    expect(eng.state.abyssalContract).toBeTruthy();

    const asc = new GameEngine({ seed: 'ASC-NO', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    asc.state.status = 'victory';
    asc.state.ascending = true;
    expect(asc.canContinueEndless()).toBe(false);

    // Standalone Abyssal Descent
    const standalone = new GameEngine({ seed: 'ABYSS-26', difficulty: 'normal', heroClass: 'duelist', maxDepth: 999, abyssalStart: true, endless: true });
    expect(standalone.state.currentDepth).toBe(26);
    expect(standalone.state.hero.level).toBe(20);
    expect(standalone.state.hero.relicOffer?.length).toBe(3);
    expect(standalone.state.abyssalContract).toBeTruthy();

    // Endless Boss Rush Stage 6+
    const rush = new GameEngine({ seed: 'RUSH-END', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, bossRush: true });
    rush.state.rush = { stage: 4, draft: [] };
    rush.state.status = 'victory';
    expect(rush.canContinueEndlessRush()).toBe(true);
    expect(rush.continueEndlessRush()).toBe(true);
    expect(rush.state.config.endlessRush).toBe(true);
    expect(rush.state.rush?.stage).toBe(5);
    expect(rushDepth(5)).toBe(30);
    const stage5Pool = rollRushDraftItems(new SeededRNG(42), 5);
    expect(stage5Pool.length).toBe(3);
  });

  it('provides 12 Level-18 Class Keystones, 4 Abyssal Infusions, and 4 Endless merchant reworks', () => {
    const classes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
    expect(Object.values(CLASS_KEYSTONES).flat().length).toBe(12);
    expect(ABYSSAL_INFUSIONS.length).toBe(4);

    for (const heroClass of classes) {
      const e = new GameEngine({ seed: `KS-${heroClass}`, difficulty: 'normal', heroClass, maxDepth: 999, abyssalStart: true, endless: true });
      const h = e.state.hero;
      // the routine picks are made; the three keystones and three more are the player's
      expect(h.talentPoints).toBe(6);
      for (const lvl of [6, 12, 18] as const) {
        expect(pendingKeystoneLevel(h)).toBe(lvl);
        const choices = talentDraft(h, new SeededRNG(7));
        expect(choices.every((c) => c.talentId.startsWith('ks_'))).toBe(true);
        expect(spendTalent(h, choices[0].talentId)).toBe(true);
      }
      expect(CLASS_KEYSTONES[heroClass].filter((k) => h.talents[k.id]).length).toBe(1);
      // with every other talent taken, level-ups offer the infusions
      for (let guard = 0; guard < 80; guard++) {
        const id = openTalents(h, UNIVERSAL_TALENTS.map((t) => t.id))[0];
        if (id.startsWith('infuse_')) break;
        h.talentPoints = 1;
        expect(spendTalent(h, id)).toBe(true);
      }
      h.talentPoints = 1;
      expect(talentDraft(h, new SeededRNG(8)).every((c) => c.talentId.startsWith('infuse_'))).toBe(true);
      const beforeCap = h.maxWeaponCharges;
      expect(spendTalent(h, 'infuse_charges')).toBe(true);
      (e as unknown as { recalcHeroDerived(): void }).recalcHeroDerived();
      expect(h.abyssalInfusions?.['infuse_charges']).toBe(1);
      expect(h.maxWeaponCharges).toBe(beforeCap + 1);
    }

    // Merchant Rework limit: 2 on normal floors vs 4 on Endless floors (> 25)
    const item = createItemFromTemplate('longsword', 'sw-1', { identified: true, level: 2 });
    item.rarity = 'rare';
    item.affixes = [[...AFFIX_BY_ID.values()].find((d) => d.tier === 'notable')!.id];
    item.retunes = RETUNES;
    const eng = new GameEngine({ seed: 'REWORK-END', difficulty: 'normal', heroClass: 'warrior', maxDepth: 26, abyssalStart: true, endless: true });
    eng.state.hero.inventory.push(item);
    const floor3 = generateFloor(3, 333, 'normal', () => 'm3', 25);
    floor3.merchant = { kind: 'armorer', closed: false, tempers: 0, restocks: 0, enchants: [] } as never;
    const f3Rework = serviceTargets('rework', eng.state.hero, floor3, () => true).find((t) => t.item.id === 'sw-1');
    expect(f3Rework?.refusal).toBeTruthy();

    const floor26 = eng.getFloor();
    floor26.merchant = { kind: 'armorer', closed: false, tempers: 0, restocks: 0, enchants: [] } as never;
    const f26Rework = serviceTargets('rework', eng.state.hero, floor26, () => true).find((t) => t.item.id === 'sw-1');
    expect(f26Rework?.refusal).toBeNull();
  });

  it('activates Crown Ascent Pursuers across region boundaries during climb back to Floor 1', () => {
    const eng = new GameEngine({ seed: 'PURSUIT-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.debugJumpFloor(25);
    eng.state.hasAmulet = true;
    eng.beginAmuletAscent();
    expect(eng.state.ascending).toBe(true);
    eng.debugJumpFloor(20);
    eng.state.floors[19] = generateFloor(19, 1919, 'normal', () => 'p19', 25);
    const f20 = eng.getFloor();
    eng.state.hero.x = f20.entrance.x;
    eng.state.hero.y = f20.entrance.y;
    expect(eng.useStairs()).toBe(true);
    expect(eng.state.currentDepth).toBe(19);
    expect(eng.getFloor().enemies.some((e) => e.pursuer)).toBe(true);
    // beating it, or relighting a flame, quiets the Crown once
    const f19 = eng.getFloor();
    const hunter = f19.enemies.find((e) => e.pursuer)!;
    eng.state.hero.hp = 1;
    const oil = (eng.state.hero.torchFuel = 200);
    (eng as unknown as { applyDamageToEnemy(e: unknown, n: number, s: string, m: boolean): void }).applyDamageToEnemy(hunter, 9999, 'test', false);
    expect(f19.crownPursuerCleared).toBe(true);
    expect(eng.state.hero.hp).toBeGreaterThan(1);
    expect(eng.state.hero.torchFuel).toBe(oil + 30);
  });

  it('supports Co-op side-branches, Co-op Endless continuation, and downed Spirit Spark', () => {
    const coop = new CoopEngine(
      'ROOM-END',
      {
        seed: 'COOP-ENDLESS',
        difficulty: 'normal',
        maxPlayers: 2,
        maxDepth: 25,
        hardcore: false,
        lootMode: 'free_for_all',
        turnTimerSec: 0,
        isPublic: false,
        roomName: 'Abyss Party',
      },
      [
        { playerId: 'p1', name: 'Alice', heroClass: 'warrior', connected: true },
        { playerId: 'p2', name: 'Bob', heroClass: 'mage', connected: true },
      ]
    );
    // Floor 3+ in co-op expeditions can generate branchStairs and enter Sub-Depth 1/2 -> 2/2 -> Relic Draft
    let seq = 1;
    let foundBranchDepth: number | null = null;
    for (let d = 2; d <= 9 && foundBranchDepth === null; d++) {
      const f = (coop as unknown as { buildScaledFloor(d: number, seed: number, diff: 'normal', n: number, id: () => string): { branchStairs?: unknown } }).buildScaledFloor(d, 700 + d, 'normal', 2, () => `b_${d}_${seq++}`);
      if (f.branchStairs) foundBranchDepth = d;
    }
    expect(foundBranchDepth).not.toBeNull();

    // Downed ally Spirit Spark utility: shields adjacent ally +2 and cools down for 3 turns
    const h1 = coop.state.heroes['p1'];
    const h2 = coop.state.heroes['p2'];
    h2.downed = true;
    h2.hp = 0;
    const baseShield = h1.shield;
    const sparkRes = coop.handlePlayerCommand('p2', { type: 'spirit_spark', tx: h1.x, ty: h1.y });
    expect(sparkRes.ok).toBe(true);
    expect(h1.shield).toBe(baseShield + 2);
    expect(coop.state.spiritSparks?.length).toBeGreaterThan(0);
    // Cooldown prevents immediate recast on same turn
    expect(coop.handlePlayerCommand('p2', { type: 'spirit_spark', tx: h1.x, ty: h1.y }).ok).toBe(false);

    // Co-op Endless continuation after Floor 25 victory
    coop.state.status = 'victory';
    coop.state.ascending = false;
    expect(coop.canContinueEndless()).toBe(true);
    coop.state.settings.maxDepth = 10; // a short win ends there, and the summary offers no button for it
    expect(canPartyGoOn(coop.state)).toBe(false);
    coop.state.settings.maxDepth = 25;
    const contRes = coop.handlePlayerCommand('p1', { type: 'continue_endless' });
    expect(contRes.ok).toBe(true);
    expect(coop.state.status).toBe('playing');
    expect(coop.state.currentDepth).toBe(26);
    expect(coop.state.settings.endless).toBe(true);
    expect(coop.state.abyssalContract).toBeTruthy();
  });

  it('cycles all 12 weekly themes, settles Endless Embers & Hall of Fame, supports Charters, and renders TurnPreview notes', () => {
    expect(WEEKLY_THEMES).toHaveLength(12);
    const seen = new Set(Array.from({ length: 12 }, (_, i) => weeklyTheme(`2027-W${String(i + 1).padStart(2, '0')}`).id));
    expect(seen.size).toBe(12);

    // Hearth Tier-2 + repeatable Charter sink
    expect(HEARTH_UNLOCKS.some((u) => u.id === 'mode_abyssal_start')).toBe(true);
    expect(HEARTH_UNLOCKS.some((u) => u.id === 'relic_mirror_shackle')).toBe(true);
    let hSave = { ...emptyHearth(), embers: 100 };
    expect(canBuyCharter(hSave)).toBe(true);
    hSave = buyCharter(hSave);
    expect(hSave.embers).toBe(100 - CHARTER_COST);
    expect(hSave.charterCount).toBe(1);

    // Settle an Endless leg
    const eng = new GameEngine({ seed: 'SETTLE-END', difficulty: 'normal', heroClass: 'rogue', maxDepth: 999, abyssalStart: true, endless: true });
    eng.state.status = 'dead';
    eng.state.hero.deepestFloor = 34;
    const f30 = eng.getFloor();
    f30.depth = 30;
    f30.bossDefeated = true;
    const settlement = settleRun(eng.state, (i) => i.name);
    expect(settlement.embers).toBeGreaterThan(0);
    expect(loadHearth().endlessMilestones).toContain('trophy_abyss_30');
    const hall = loadEndlessHallOfFame();
    expect(hall.some((e) => e.seed === 'SETTLE-END' && e.depth === 34 && e.mode === 'standalone')).toBe(true);

    // TurnPreview tactical note on wet water multi-shock tile
    const tp = new GameEngine({ seed: 'TP-WET', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    const f = tp.getFloor();
    const h = tp.state.hero;
    const spare = createItemFromTemplate('wand_lightning', 'wl', { identified: true });
    spare.charges = 2;
    h.inventory.push(spare);
    const wx = Math.min(f.width - 2, h.x + 1);
    const wy = h.y;
    f.tiles[wy * f.width + wx].type = TileType.Water;
    f.tiles[wy * f.width + wx].explored = true;
    f.tiles[wy * f.width + wx].visible = true;
    const e1 = createEnemyFromTemplate('rat', 'w1', wx, wy, 'normal');
    const e2 = createEnemyFromTemplate('rat', 'w2', Math.min(f.width - 2, wx + 1), wy, 'normal');
    f.tiles[e2.y * f.width + e2.x].type = TileType.Water;
    f.enemies.push(e1, e2);
    const preview = computeTurnPreview(tp.state, wx, wy);
    expect(preview?.tacticalNote).toContain('wet foes');
    expect(applyOrigin).toBeTypeOf('function');
    expect(rollAbyssalContract).toBeTypeOf('function');
  });
});
