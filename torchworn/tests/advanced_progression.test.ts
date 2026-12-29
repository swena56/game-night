import { describe, expect, it } from 'vitest';
import { canDecoyThrow } from '../src/core/actions/throws';
import { awardXP, claimQuietXP, deductQuietXP, disturbSleeper } from '../src/core/actions/progression';
import { setTalentPin, spendTalent, talentDraft } from '../src/core/actions/heroActions';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { SeededRNG } from '../src/core/rng';
import { DECOY_THROW, canTake } from '../src/core/talentPaths';
import { TileType, type HeroClass } from '../src/core/types';

const config = { seed: 'PROGRESSION', difficulty: 'normal' as const, maxDepth: 5 };
const makeSolo = (heroClass: HeroClass = 'warrior') => new GameEngine({ ...config, heroClass });
const makeParty = () => new CoopEngine('PROGRESS', {
  ...config, maxPlayers: 4, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'test',
}, ['a', 'b'].map((playerId) => ({ playerId, name: playerId, heroClass: 'warrior', isBot: false })));

describe('talent planning', () => {
  it('keeps one pin through a keystone draft and a save, and spends it from the character sheet', () => {
    const engine = makeSolo();
    const hero = engine.state.hero;
    hero.level = 6;
    hero.talents.warrior_arms_mastery = 1;
    hero.talentPoints = 2;
    expect(engine.pinTalent('war_punish')).toBe(false);
    expect(engine.pinTalent('war_wallbreaker')).toBe(true);
    expect(talentDraft(hero, new SeededRNG('draft')).map((c) => c.talentId)).toEqual(['ks_flamekeeper', 'ks_gloomborn']);

    const saved = GameEngine.fromState(engine.exportState());
    expect(saved.state.hero.pinnedTalent).toBe('war_wallbreaker');
    expect(saved.spendTalentPoint('ks_flamekeeper')).toBe(true);
    expect(saved.state.hero.pendingLevelUpChoices?.map((c) => c.talentId)).toContain('war_wallbreaker');
    expect(saved.spendTalentPoint('war_wallbreaker')).toBe(true);
    expect(saved.state.hero.pinnedTalent).toBeUndefined();
  });

  it('keeps a party member’s plan through reconnect without advancing the turn', () => {
    const party = makeParty();
    const hero = party.state.heroes.a;
    hero.talents.warrior_arms_mastery = 1;
    const turn = party.state.turnId;
    expect(party.handlePlayerCommand('a', { type: 'pin_talent', talentId: 'war_wallbreaker' }).ok).toBe(true);
    expect(party.state.turnId).toBe(turn);
    const fresh = CoopEngine.fromState(party.exportState());
    expect(fresh.state.heroes.a.pinnedTalent).toBe('war_wallbreaker');
    expect(fresh.state.heroes.b.pinnedTalent).toBeUndefined();
  });

  it('makes the hybrid and ordinary capstones exclusive in both purchase orders', () => {
    const a = makeSolo('rogue').state.hero;
    Object.assign(a, { talentPoints: 3, talents: { rogue_gloomwalk: 1, rogue_flick: 1 } });
    const b = structuredClone(a);
    expect(setTalentPin(a, DECOY_THROW.id)).toBe(true);
    expect(talentDraft(a, new SeededRNG('draft')).some((c) => c.talentId === DECOY_THROW.id)).toBe(true);
    expect(spendTalent(a, DECOY_THROW.id, false)).toBe(false);
    expect(spendTalent(a, DECOY_THROW.id)).toBe(true);
    expect(canTake(a, 'rogue_from_dark')).toBe(false);
    expect(spendTalent(b, 'rogue_opening_cut')).toBe(true);
    expect(canTake(b, DECOY_THROW.id)).toBe(false);
    const knife = createItemFromTemplate('throwing_knife', 'knife', {});
    expect(canDecoyThrow(a, knife)).toBe(false);
    a.torchStance = 'doused';
    expect(canDecoyThrow(a, knife)).toBe(true);
    a.torchFuel = 0;
    expect(canDecoyThrow(a, knife)).toBe(false);
  });
});

describe('quiet XP', () => {
  function setUp() {
    const eng = makeSolo();
    const floor = eng.getFloor();
    const hero = eng.state.hero;
    const guards = [0, 1].map((i) => createEnemyFromTemplate('rat', `guard-${i}`, hero.x + i + 2, hero.y, 'normal'));
    for (const guard of guards) {
      guard.aiState = 'sleeping';
      guard.alerted = false;
      guard.maxLvl = 99;
    }
    floor.enemies = guards;
    floor.sleepers = { roomId: 1, lore: '', clued: true, x: hero.x, y: hero.y, quiet: {
      prize: 'prize', guards: guards.map((e) => e.id), credit: {},
    } };
    hero.sneaking = true;
    return { eng, floor, hero, guards };
  }

  it('pays an advance once and deducts it from the original sleepers after a save', () => {
    const { eng, floor, hero, guards } = setUp();
    const xp = () => 3;
    const grant = (h: typeof hero, amount: number) => awardXP(h, amount, () => {});
    claimQuietXP(floor, 'prize', hero, [hero], xp, grant);
    expect(hero.exp).toBe(2);
    const saved = GameEngine.fromState(eng.exportState());
    const h = saved.state.hero;
    const f = saved.getFloor();
    claimQuietXP(f, 'prize', h, [h], xp, grant);
    expect(h.exp).toBe(2);
    for (const guard of guards) grant(h, deductQuietXP(f, guard, h, xp()));
    expect(h.exp).toBe(6);
  });

  it('grants experience through a real pickup and remembers disturbed sleepers', () => {
    const { eng, floor, hero, guards } = setUp();
    const item = createItemFromTemplate('potion_healing', 'prize', {});
    floor.groundItems.push({ x: hero.x, y: hero.y, item });
    expect(eng.pickupGroundItem('prize')).toBe(true);
    expect(hero.exp).toBeGreaterThan(0);

    const other = setUp();
    disturbSleeper(other.floor, guards[0].id);
    other.floor.groundItems.push({ x: other.hero.x, y: other.hero.y, item: structuredClone(item) });
    expect(other.eng.pickupGroundItem('prize')).toBe(true);
    expect(other.hero.exp).toBe(0);
  });

  it('shares the XP in co-op and does not award it again when the item is dropped', () => {
    const party = makeParty();
    const floor = party.getFloor();
    const hero = party.state.heroes.a;
    hero.torchStance = 'doused';
    const guard = createEnemyFromTemplate('rat', 'guard', hero.x + 2, hero.y, 'normal');
    Object.assign(guard, { aiState: 'sleeping', alerted: false, exp: 10 });
    floor.enemies = [guard];
    floor.sleepers = { roomId: 1, lore: '', clued: true, x: hero.x, y: hero.y, quiet: {
      prize: 'prize', guards: [guard.id], credit: {},
    } };
    const item = createItemFromTemplate('potion_healing', 'prize', {});
    floor.groundItems.push({ x: hero.x, y: hero.y, item });
    expect(party.handlePlayerCommand('a', { type: 'pickup_ground', groundItemId: item.id }).ok).toBe(true);
    expect(party.state.heroes.a.exp).toBe(2);
    expect(party.state.heroes.b.exp).toBe(2);
    expect(floor.sleepers.quiet?.credit).toEqual({ a: 2, b: 2 });
    floor.groundItems.push({ x: hero.x, y: hero.y, item: structuredClone(item) });
    expect(party.handlePlayerCommand('a', { type: 'pickup_ground', groundItemId: item.id }).ok).toBe(true);
    expect(party.state.heroes.b.exp).toBe(2);
  });

  it('leaves the prize available when a full pack prevents pickup', () => {
    const { eng, floor, hero } = setUp();
    for (let i = 0; i < 40; i++) hero.inventory.push(createItemFromTemplate('worn_shortsword', `full-${i}`, {}));
    const item = createItemFromTemplate('worn_shortsword', 'prize', {});
    floor.groundItems.push({ x: hero.x, y: hero.y, item });
    expect(eng.pickupGroundItem('prize')).toBe(false);
    expect(floor.sleepers?.quiet?.claimed).toBeUndefined();
    expect(hero.exp).toBe(0);
  });
});

describe('expedition upgrade', () => {
  it('lets party members choose separate upgrades without using a turn', () => {
    const party = makeParty();
    const floor = party.getFloor();
    floor.depth = 5;
    party.state.floors[5] = floor;
    party.state.currentDepth = 5;
    const turn = party.state.turnId;
    expect(party.handlePlayerCommand('a', { type: 'choose_expedition_upgrade', choice: 'light' }).ok).toBe(true);
    expect(party.handlePlayerCommand('b', { type: 'choose_expedition_upgrade', choice: 'shield' }).ok).toBe(true);
    expect(party.handlePlayerCommand('a', { type: 'choose_expedition_upgrade', choice: 'shield' }).ok).toBe(false);
    expect(party.state.turnId).toBe(turn);
    expect(party.state.heroes.a.expeditionUpgrade?.choice).toBe('light');
    expect(party.state.heroes.b.expeditionUpgrade?.choice).toBe('shield');
  });

  it('offers a free choice on floor 5, retains it with low oil, and spends it only once', () => {
    const eng = makeSolo();
    expect(eng.chooseExpeditionUpgrade('shield')).toBe(false);
    eng.debugLoadTestMap(5);
    const floor = eng.getFloor();
    const hero = eng.state.hero;
    floor.tiles[hero.y * floor.width + hero.x + 1].type = TileType.Floor;
    eng.debugSpawnEnemyAt('rat', hero.x + 1, hero.y, { asleep: true });
    expect(eng.chooseExpeditionUpgrade('shield')).toBe(true);
    expect(eng.chooseExpeditionUpgrade('light')).toBe(false);
    hero.torchFuel = 14;
    expect(eng.brace()).toBe(true);
    expect(hero.expeditionUpgrade?.used).toBe(false);
    hero.torchFuel = 100;
    expect(eng.brace()).toBe(true);
    expect(hero.expeditionUpgrade?.used).toBe(true);
    const saved = GameEngine.fromState(eng.exportState());
    expect(saved.state.hero.expeditionUpgrade).toEqual({ choice: 'shield', used: true });
  });
});
