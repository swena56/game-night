import { dressOldSave, putOn, takeOff, wearRings } from './actions/wear';
import { chargeable, isSmallGear, isTrinket, ownItem, slotsFor, workingArtifact, wornItems, wornRing, type WornSlot } from './equipment';
import { askFloor } from './floorHeart';
import type { TieId } from './encounterTies';
import { sigilHolds, sigilKnits } from './aegis';
import { aidMults, sanitizeAids } from './aids';
import { replaceRetired } from './retired';
import { attuneRefusal, attunedWands, attuneWand } from './attunement';
import { bumpWayside } from './wayside';
import { bumpDiscovery } from './actions/discovery';
import { applyRegionRoute, bumpSocket, liftShortcut, previewFall, rescueCall, tickSetPieces } from './actions/setpieces';
import { describeInscription, noticeInscription, readInscription } from './inscriptions';
import { fireGear, gearOnBlow, gearOnStruck, tickGear, type GearCtx } from './actions/gear';
import { softened } from './actions/hurt';
import { AFFIX_BY_ID } from './affixData';
import { gearStat } from './gearMods';
import { artifactRechargeTurns, artifactWandRechargeMult, bossTrophy, emberwakeOil, hasArtifact, makeLegendary, prismSplitTarget } from './legendaries';
import { benefitsFromArcaneSurge, settleArcaneSurge, spendTalent, talentDraft, applyPity, closableDoors, grantBoon, haggle, imbueStaff, shutDoors, useWeaponArt as useWeaponArtShared } from './actions/heroActions';
import { startKit, startWeapon } from './hearth';
import { applyEdge, EDGE_BY_ID, recordWeaponMasteryKill, weaponFamily } from './loot';
import { dropGoneRelics, hasRelic, RELIC_BY_ID, relicArtUsed, relicKillHeal, relicPool, relicRadiantAmbush, relicSpellDamageMult, relicWandRechargeMult, relicZapCharge, rollRelicOffer, spendExcessShield, takeRelic, tickRelics } from './relics';
import { addToPack, autoSalvageMatches, canFit, freeSlots, fullLine, migratePack, packCapacity, shrinkOldPack, strapLine, takesSlot, PACK_BASE, PACK_STRAP, expandPack, salvageValue, sanitizeAutoPickup, sanitizeAutoSalvage, setMark, shouldAutoPickup, type AddResult, type AutoPickupConfig, type AutoSalvageRules, type ItemMark } from './inventoryRules';
import { buyBack, buyWare, salvageGround, salvageItems, sellItems, sellOneUnit, swapWithGround } from './merchant';
import { bossGold, ECONOMY, ELITE_DROPS, foeGold, greedPrice, goldScore, isHoard, MERCHANT_DEFS } from './economy';
import { applyReputationToShop, markUpShop, merchantIntro, merchantOf, reputationDiscount, shyMerchant, tradesWith } from './merchantStock';
import { quickCompareGroundItem, type GroundCompare } from './swapCompare';
import { RUNE_DEFS, RUNE_TEMPLATES, socketRune } from './runes';
import { saveLoadout, swapLoadout, type LoadoutSlot } from './loadouts';
import { grantSalvageMaterials, reinforceWithScrap, rerollAffixesWithDust } from './crafting';
import { openBox, type GambleTier } from './gambling';
import { performService, serviceOffers, type ServiceCtx, type ServiceOffer, type ServiceRequest } from './merchantServices';
import { evaluateItem, type EvalContext, type ItemEvaluation } from './itemEval';
import { awakenItems, awakeningCap, bossGearTemplate, hasRarity, itemRarity, rarityName, rarityRank, rollLoot, sealPact } from './itemRarity';
import { eatFood, pourOil } from './actions/food';
import { hungerBlocksRegen, hungerRechargeMult, hungerWarningText, RENDER_DELAY, renderFood, starvationBites, tickHunger } from './hunger';
import { normalizeWeaponCharges } from './weaponCharges';
import { burstSmoke, SMOKE_HIDE_TURNS } from './actions/smoke';
import { burstSeed, eatSeed, foragedGold, guardedHit, hasLantern, lanternSweep, syncShieldStatus, trySecondWind, useChargedArtifact, wardBetween, wardRefusal } from './actions/items';
import { activateShrine as activateShrineShared } from './actions/shrines';
import { answerMeeting as answerMeetingShared, meetingBeside } from './actions/meetings';
import { shoveFoe } from './actions/shove';
import { dropThrown, HEAVY_THROWS, landSpecial, throwRider, type ThrowCtx } from './actions/throws';
import { newThreads, placeMeeting, spreadWord, type PlacedMeeting } from './meetings';
import { detonateBarrel, igniteBurningBarrels, kickBarrel, strikeBarrel, type BarrelCtx } from './actions/barrels';
import { COVER_HINT, isCover, smashCover } from './cover';
import { tickColouredOils } from './oils';
import { burstPouch, EXOTIC_BOLTS, exoticBolt, exoticGathers, exoticLanding, hatchetHit, isUnliving, shatterExotic, tickArtifactBreath, tickPuddles } from './actions/expansion';
import { EXOTIC_RECHARGE } from './expansionItems';
import { tickWind } from './wind';
import { bounceBeam, burstPuffShroom, lightFlora } from './flora';
import { igniteSconcesAlong } from './sconceFire';
import { tickBlackout } from './blackout';
import { fadeTrails, leaveTrail } from './trail';
import { applyPotion, applyScroll, needsTarget, scrollTargets, usableFromFloor, walkableFromEntrance, type ConsumeCtx } from './actions/consumables';
import { acceptQuest, claimQuest, isQuestDone, questKind, questOnHeroHit, questOnKill, questOnStep } from './quests';
import { floorNumber, bumpRunCounter, markFlawless, recordBossCounterplay, recordFloor, recordHealing, recordHeroDamage, recordMilestone, recordTacticalHit, recordTelegraphEvaded, recordTorchOil } from './runStats';
import { achievementsFor } from './meta';
import { arrowPasses, bastionCounters, capstoneBlow, capstoneKill, conduitArc, inPyreLight, PYRE_MULT, riftSpark } from './capstones';
import {
  DIRS_8,
  TileType,
  type AbyssalCacheOptionId,
  type ChallengeRoomData,
  type DungeonFloor,
  type EliteAffix,
  type Enemy,
  type EnemyKind,
  type GameConfig,
  type GameState,
  type Hero,
  type Item,
  type LogEntry,
} from './types';
import { hashSeed, SeededRNG } from './rng';
import { EventBus } from './events';
import { TurnScheduler } from './scheduler';
import { dragReaches, bresenhamLine, chebyshev, computeFOV, getTile, potNear, hasLineOfSight, inBounds, isOpaque, isPassable, isSolid, shotReaches, stopsProjectile } from './fov';
import { diagonalBlocked, findPath, pathCost } from './pathfinding';
import { hasBridgeEscape } from './bridgeSafety';
import { describeVault, gateHint, noticeSluice, pullLever } from './actions/vaults';
import {
  ABYSSAL_ECHO_TRAITS,
  ALCHEMY_RECIPES,
  ASCENSION_DEFS,
  CHALLENGE_DEFS,
  sanitizeChallenges,
  createEnemyFromTemplate,
  createItemFromTemplate,
  getArmorTrait,
  createScaledMimic,
  FLOOR_MODIFIER_META,
  generateAliases,
  getActiveSynergiesForHero,
  getRegionForDepth,
  getWeaponFamilyArt,
  HERO_CLASS_DEFS,
  ITEM_TEMPLATES,
  LORE_PAGES,
  REGION_META,
  SHRINE_META,
  CHALLENGE_ROOM_META,
  ELITE_AFFIX_TELL,
  UNIVERSAL_TALENTS,
  classTalentId,
  migrateTalentIds,
  migrateFloorEnemyIds,
  migrateEnemyKind,
  LEGACY_ACHIEVEMENT_IDS,
  talentRank,
  ownTalent,
  boltTalentBonus,
  applyEliteAffix,
} from './content';
import { collectLorePage } from '../save/storage';
import { migrateChronicle, newChronicle, noteDeed, type DeedId, noteFind, noteKill, observe, tickChronicle } from './chronicle';
import { canReturnHeart, DEED_WEIGHT, endingFor, leanOf, leanWhisper, NO_RETURN, RETURN_OFFER, settleEndingFloor, type CrownChoice } from './endings';
import { cleanTraces, placeLegacy, tickLegacy, type LegacyTrace } from './legacy';
import { applyOrigin, ORIGIN_BY_ID } from './origins';
import { ALL_RINGS, ALL_WANDS, describeForks, descentPreviews, generateBranchFloor, generateFloor, isBossDepth, type DescentPreview } from './dungeon';
import { activateCraftStation, applyCampfireRestBonus, breachWeakWall, campOffer, stationOffer, type StationOffer } from './section4Features';
import { TRADEOFF_PREFIX } from './variety';
import { afterBossSlain, bumpVigilLamp } from './actions/world';
import { mendHere, mendTick, type Mend, restLine } from './wounds';
import { bossDamage, measured, explainBoss, forceAttack, recordFloorCounterplay } from './bossScripts';
import { relitInBattle, type Choice } from './encounter';
import { arenaTiles, bossRoom } from './encounterShapes';
import type { MoveCtx } from './enemyMoves';
import { QUEST_VOICES } from './npcVoices';
import { approachCue, NPC_ENTRY, REGION_ARRIVAL_SUBTITLE } from './worldLore';
import { afterChestOpened, afterHeroStep, isLit, bumpExplorer, describeDelveTile, explorerAt, FLARE_OIL_COST, FLARE_TURNS, lightSconce, placeFlare, computeTorchFOV, unblockExplorer, senseExit, tickFlares, type DelveCtx } from './actions/delve';
import { applyStatus, forecastStatusDamage, hasStatus, removeStatus, tickStatuses, type DotForecast } from './status';
import { abyssalScaling, claimAbyssalCache, bountyLabel, evaluateAbyssalContract, evaluateBounty, rollAbyssalCacheOffer, rollAbyssalContract, rollFloorBounty, BOUNTY_META } from './bounty';
import { boonRing, getBoon, rollBoonOffer } from './boons';
import { rollRushDraftItems } from './bossRush';
import { stageLines, releaseWardSource, wardStatus } from './bossStages';
import { bossPractice, isSideRun, lengthXpMult, ONE_EMBER, practiceBossName } from './runModes';
import { buildTestMapFloor } from './testMap';
import { describeGround } from './groundState';
import { describeLatch, doorLine } from './doors';
import { tickDisturbances } from './disturbances';
import { bumpWorks, sweepFoe, tickWorks, type WorksCtx } from './regionMechanics';
import { hazardLine } from './hazards';
import { conductShock, ICE_SLIDE, igniteOil, interactTrapsWithMagic, OIL_TURNS, shatterImpact, sparkWays, spawnOilSlick, thermalShock, type ShockCtx } from './elements';
import { hearOmen } from './darkOmens';
import { tickDarkness } from './actions/darkness';
import { hollowSlain, summonHollow, type HollowCtx } from './hollow';
import { migrateSanity, restoreSanity, SANITY, sanityOf, sanityTier } from './sanity';
import { readMark } from './spectral';
import { addFuel, burnTorch, effectiveStance, isGuttering, SCONCE_KINDLE, TORCH_LOW, TORCH_MAX, torchFuel, torchViewRadius, type TorchStance } from './light';
import { applyTacticalBonus, awardOpeningCharge, braceAgainst, braceHero, describeEnemyTrigger, evaluateAdaptiveGuard, isPinned, kickSetup, soloFlank, STAGGER_GUARD_TURNS, staggerSlammed, weaponArtMoment } from './combatTactics';
import { onNewDepth, takePrep } from './actions/prep';
import { clearCacheNote, crackDoor, doorsToCrack, layDown } from './actions/heroActions';
import { botTalentScore, isInfusion, isKeystone, openTalents, beaconTick, EMBERHEART_COST, flankBonusFor, getPathNode, has, kindleFor, openingBonusFor, regenEveryFor, sealRegenEveryFor, slamMultFor, staggerGuardFor, staggerShieldFor, tryEmberHeart, tryTempo } from './talentPaths';
import { blowLoudness, zapLoudness, cleaveRatio, computeHitChance, estimateThreat, galeFletching, type ThreatRating, getEffectiveStrength, getHeroAttackDelay, getHeroMoveDelay, psalterRange, resolveHeroAttack, spiritBowRange, weaponPoise, willSurpriseAttack } from './combat';
import {
  adjacentOpenTile,
  frostBurst,
  igniteArea,
  purifyArea,
  releaseGas,
  tickEnvironment,
  triggerTrap,
  type EnvDamageCallback,
} from './environment';
import { sensesLine } from './senses';
import { ALARM_RESPONDERS, LOUDNESS, makeNoise } from './noise';
import { leaveCarrion, settleFloor, tickEcosystem } from './ecosystem';
import { getEnemyIntent, getEnemyIntentLabel, isShieldFacing, isWarded, propagateNoise, runEnemyTurn } from './ai';
import { crackShell, foeMoveInfo } from './enemyMoves';
import { breakSwarmMorale } from './foeTactics';

/** 3 = Torchworn 1.5: nine worn slots, artifacts that work while worn, pouches. 2 = Torchworn 1.0: bosses in stages, sanity, new foes and bounties. An older build refuses such a run instead of crashing on it. */
export const SAVE_VERSION = 3;
const MAX_LOG_ENTRIES = 120;

/** A saved run that can't be restored (damaged, or written by a newer build). */
export class SaveLoadError extends Error {}

/**
 * Bring a stored run up to the current save format, or throw SaveLoadError when it isn't a usable run.
 * Add a step here (and bump SAVE_VERSION) whenever GameState changes shape: `if (v < 3) { ... }`.
 */
export function migrateSaveState(raw: unknown): GameState {
  if (!raw || typeof raw !== 'object') throw new SaveLoadError('Save is empty.');
  const s = raw as Partial<GameState> & Record<string, unknown>;
  const v = typeof s.version === 'number' ? s.version : 1;
  if (v > SAVE_VERSION) throw new SaveLoadError(`Save is from a newer version (${v}).`);
  const cfg = s.config as GameState['config'] | undefined;
  if (!cfg || typeof cfg.seed !== 'string' || typeof cfg.heroClass !== 'string') throw new SaveLoadError('Save has no run settings.');
  const hero = s.hero as GameState['hero'] | undefined;
  if (!hero || typeof hero.hp !== 'number' || typeof hero.x !== 'number' || !Array.isArray(hero.inventory)) {
    throw new SaveLoadError('Save has no hero.');
  }
  const depth = s.currentDepth;
  const floors = s.floors as GameState['floors'] | undefined;
  if (typeof depth !== 'number' || !floors || !floors[depth] || !Array.isArray(floors[depth].tiles)) {
    throw new SaveLoadError('Save is missing the current floor.');
  }
  if (s.status !== 'playing' && s.status !== 'victory' && s.status !== 'dead') throw new SaveLoadError('Save has no run status.');
  if (v < 2) dropGoneRelics(hero);
  // Fields added after version 1 shipped: fill the defaults older saves lack
  s.log = Array.isArray(s.log) ? s.log : [];
  s.scheduler = Array.isArray(s.scheduler) ? s.scheduler : [];
  s.identifiedTemplates = Array.isArray(s.identifiedTemplates) ? s.identifiedTemplates : [];
  s.discoveredEnemies = Array.isArray(s.discoveredEnemies) ? s.discoveredEnemies : [];
  s.visitedRegions = Array.isArray(s.visitedRegions) ? s.visitedRegions : ['sewers'];
  s.itemNotes = s.itemNotes && typeof s.itemNotes === 'object' ? s.itemNotes : {};
  s.partialClues = s.partialClues && typeof s.partialClues === 'object' ? s.partialClues : {};
  migrateTalentIds(hero);
  normalizeWeaponCharges(hero);
  // Gameplay depth phase 2: the torch replaced hunger (a fed hero starts with a full flame). Hunger came back as its
  // own need later, so a pre-torch save turns its hunger into oil once and starts the new meter fed.
  if (typeof hero.torchFuel !== 'number') {
    hero.torchFuel = torchFuel(hero);
    hero.hunger = 0;
  }
  hero.torchStance = hero.torchStance ?? 'bright';
  migrateSanity(hero);
  replaceRetired([hero, floors]);
  // Inventory overhaul: a pack size earned so far, and every item kept (even past the limit)
  if (v < 3) shrinkOldPack(hero);
  migratePack(hero, depth, cfg.maxDepth);
  if (v < 3) dressOldSave(hero);
  // Originality pass (phase 4): old enemy and badge ids
  migrateFloorEnemyIds(floors);
  s.discoveredEnemies = (s.discoveredEnemies as string[]).map((k) => migrateEnemyKind(k)) as GameState['discoveredEnemies'];
  if (Array.isArray(s.runAchievements)) s.runAchievements = s.runAchievements.map((a) => LEGACY_ACHIEVEMENT_IDS[a] ?? a);
  s.version = SAVE_VERSION;
  return s as GameState;
}

/** Damage sources the early-floor save covers (#2589 item 2): ticks and clouds, not hits. */
const DOT_SOURCES = new Set(['poison', 'burning', 'bleeding', 'caustic ooze', 'toxic gas', 'starvation', 'the dark', 'fire']);

/** Who this hero is: the run's own id where it has one, or its seed. */
const nameKey = (c: GameConfig): string => `${c.runId ?? c.seed}|${c.heroClass}`;

/** A floor of its own. Its tiles are thousands of flat records, copied as they are: by way of text they were most of a save. */
function copyFloor(floor: DungeonFloor): DungeonFloor {
  const copy = JSON.parse(JSON.stringify({ ...floor, tiles: null })) as DungeonFloor;
  copy.tiles = floor.tiles.map((t) => (t.trap ? { ...t, trap: { ...t.trap } } : { ...t }));
  return copy;
}

export class GameEngine {
  public state: GameState;
  public readonly events: EventBus;
  private rng: SeededRNG;
  private scheduler: TurnScheduler;
  private logSeq = 1;
  /** Ask before stepping onto a revealed trap or lava, or drinking an unknown potion next to a foe (#2585 item 5). */
  public confirmDangers = true;
  /** The action waiting for its confirming repeat, e.g. 'move:3:10,12' or 'potion:<itemId>'. */
  private pendingConfirm: string | null = null;
  /** The forge station being walked over without working it (stepPastStation), for the length of that one step. */
  private steppingPast: string | null = null;

  constructor(config: GameConfig, existingState?: GameState, opts: { preserveFov?: boolean } = {}) {
    this.events = new EventBus();
    // Run summary bookkeeping: note each floor arrival from the one place every floor change announces itself
    this.events.subscribe((ev) => {
      if (ev.type === 'floor_changed' && this.state) recordFloor(this.state, ev.depth);
      if (ev.type === 'telegraph_evaded' && this.state && ev.heroId === this.state.hero.id) recordTelegraphEvaded(this.state);
      if (this.state?.chronicle) observe(this.state.chronicle, ev, this.state.floors[this.state.currentDepth], this.state.turn);
      if (ev.type === 'heal' && this.state && ev.targetId === this.state.hero.id && ev.amount > 0) recordHealing(this.state, ev.amount);
      if (ev.type === 'attack' && this.state && ev.attackerId === this.state.hero.id && ev.hit && ev.tactical) recordTacticalHit(this.state, ev.tactical);
      // Achievements (phase 4): re-checked whenever the run's state settles; each one announced once per run
      if ((ev.type === 'state_updated' || ev.type === 'death' || ev.type === 'floor_changed') && this.state) this.checkAchievements();
    });

    if (existingState) {
      this.state = JSON.parse(JSON.stringify(existingState)) as GameState;
      this.state.chronicle = migrateChronicle(this.state.chronicle, nameKey(this.state.config));
      this.rng = new SeededRNG(this.state.rngState);
      this.rng.setState(this.state.rngState);
      this.scheduler = new TurnScheduler(this.state.scheduler);
      this.logSeq = (this.state.log[this.state.log.length - 1]?.id ?? 0) + 1;
      this.state.actedFrom ??= this.heroSpot();
      replaceRetired([this.state.hero, this.state.floors]);
      GameEngine.refreshSavedNames(this.state);
      if (!opts.preserveFov) {
        this.recomputeFOV();
      }
      return;
    }

    // content expansion §10: drop conflicting omens; the Iron Expedition leaves the Hearth's gifts behind
    if (config.challenges?.length) config = { ...config, challenges: sanitizeChallenges(config.challenges) };
    if (config.challenges?.includes('iron_expedition')) config = { ...config, unlockedEncounters: [], unlockedBoons: [], altKit: false, origin: undefined };
    // an origin is for an ordinary run; traces only ever arrive clean
    if (config.origin && (isSideRun(config) || config.bossRush || !ORIGIN_BY_ID.has(config.origin))) config = { ...config, origin: undefined };
    if (config.legacy) config = { ...config, legacy: cleanTraces(config.legacy) };
    this.rng = new SeededRNG(config.seed);
    this.scheduler = new TurnScheduler();
    const aliases = generateAliases(this.rng);

    let nextEntityId = 1;
    const allocId = () => `e_${nextEntityId++}`;

    // Initialize chosen Hero Class from HERO_CLASS_DEFS
    const classDef = HERO_CLASS_DEFS[config.heroClass] ?? HERO_CLASS_DEFS.warrior;
    const practice = bossPractice(config.practice);
    const fixedKit = practice ?? (config.scenario === 'one_ember' ? ONE_EMBER : null);
    const useAltKit = Boolean(config.altKit && config.unlockedKits?.includes(config.heroClass));
    const startWeaponTpl = fixedKit?.weapon ?? startWeapon(classDef.weapon, config.heroClass, useAltKit);
    const startWeaponItem = createItemFromTemplate(startWeaponTpl, allocId(), { identified: true });
    const startArmor = createItemFromTemplate(fixedKit?.armor ?? 'cloth_armor', allocId(), {
      identified: true,
      hasSeal: classDef.hasSeal,
    });
    const startInv = (practice?.consumables ?? (config.scenario ? [] : startKit(classDef.startItems, config.heroClass, useAltKit)))
      .map((entry) => createItemFromTemplate(entry.tpl, allocId(), { quantity: entry.qty ?? 1, identified: true }))
      .filter((it) => !((config.heroic || config.challenges?.includes('iron_expedition')) && it.category === 'potion')) // Heroic / Iron: no starting potions
      .map((it) => (config.challenges?.includes('forgotten') && (it.category === 'potion' || it.category === 'scroll') ? { ...it, identified: false } : it));
    const quickslots: (string | null)[] = [
      startInv[0]?.id ?? null,
      startInv[1]?.id ?? null,
      startInv[2]?.id ?? null,
      startWeaponItem.templateId === 'mages_staff' ? startWeaponItem.id : startInv[3]?.id ?? null,
    ];

    const asc = config.ascensionLevel ?? 0;
    const startMaxHp = Math.max(8, Math.round(((asc >= 5 ? 18 : 20) + (classDef.bonusHp ?? 0)) * (config.heroic ? 0.75 : 1)));
    const hero: Hero = {
      id: 'hero',
      heroClass: classDef.id,
      subclass: 'none',
      name: classDef.name,
      x: 0,
      y: 0,
      hp: startMaxHp,
      maxHp: startMaxHp,
      shield: classDef.hasSeal ? 4 : 0,
      maxShield: classDef.hasSeal ? 4 : 0,
      shieldRegenAccum: 0,
      weaponCharges: 2,
      maxWeaponCharges: 2,
      weaponChargeAccum: 0,
      comboCount: 0,
      rage: 0,
      level: 1,
      exp: 0,
      expToNext: 10,
      // a fixed kit is always one the hero can carry
      strength: Math.max(10, ...(fixedKit ? [startWeaponItem.strReq ?? 10, startArmor.strReq ?? 10] : [])),
      singleLight: config.scenario === 'one_ember' || undefined,
      hunger: 0,
      torchFuel: TORCH_MAX,
      torchStance: 'bright',
      sanity: SANITY.max,
      gold: 0,
      packSlots: config.challenges?.includes('small_pack') ? PACK_BASE - 4 : PACK_BASE,
      ...(config.challenges?.includes('small_pack') ? { pouchBonus: -1 } : {}),
      attackSkill: 10,
      defenseSkill: 5,
      viewDistance: 8,
      equipment: {
          weapon: startWeaponItem,
        armor: startArmor,
        ring: null,
      },
      inventory: startInv,
      quickslots,
      statuses: [],
      dewVial: 0,
      maxDewVial: 10,
      talentPoints: 0,
      talents: {
        [classTalentId(config.heroClass, 'hearty_meal')]: 0,
        [classTalentId(config.heroClass, 'arms_mastery')]: 0,
        [classTalentId(config.heroClass, 'iron_will')]: 0,
        shadow_step: 0,
        keen_eye: 0,
        arcane_surge: 0,
      },
      pendingLevelUpChoices: [],
      sneaking: false,
      lastTargetEnemyId: null,
      kills: 0,
      damageDealt: 0,
      damageTaken: 0,
      itemsUsed: 0,
      deepestFloor: 1,
    };
    const omens = config.challenges ?? [];
    if (omens.includes('keen_hunters') || omens.includes('restless_dark') || omens.includes('thin_mind')) {
      hero.trial = {
        notice: omens.includes('keen_hunters') ? 2 : undefined,
        hollow: omens.includes('restless_dark') ? 2 : undefined,
        drain: omens.includes('thin_mind') ? 1.5 : undefined,
      };
    }
    hero.aid = aidMults(sanitizeAids(config.aids));
    const learned = applyOrigin(hero, config, (tpl, qty = 1) => createItemFromTemplate(tpl, allocId(), { quantity: qty, identified: true }));

    if (config.abyssalStart) {
      config = { ...config, endless: true, maxDepth: 999 };
    }
    const startDepth = config.abyssalStart ? 26 : 1;
    const floor1Seed = (hashSeed(config.seed) ^ hashSeed(`floor-${startDepth}`)) >>> 0;
    const floor1 = generateFloor(startDepth, floor1Seed, config.difficulty, allocId, config.maxDepth, false, 1, config.unlockedEncounters ?? [], { cast: config.seed, lessons: !config.knowsGenre });
    hero.x = floor1.entrance.x;
    hero.y = floor1.entrance.y;
    hero.deepestFloor = startDepth;

    if (config.mysteryConsumables) {
      for (const it of hero.inventory) {
        if (it.category === 'potion' || it.category === 'scroll') it.identified = false;
      }
    }

    const initialIdentified =
      config.challenges?.includes('forgotten')
        ? []
        : config.mysteryConsumables
          ? classDef.identified.filter((id) => {
              const t = ITEM_TEMPLATES[id];
              return t && t.category !== 'potion' && t.category !== 'scroll';
            })
          : [...classDef.identified];

    this.state = {
      version: SAVE_VERSION,
      config,
      turn: 0,
      time: 0,
      currentDepth: startDepth,
      floors: { [startDepth]: floor1 },
      hero,
      scheduler: [],
      identifiedTemplates: [...new Set([...initialIdentified, ...learned])],
      potionAliases: aliases.potionAliases,
      scrollAliases: aliases.scrollAliases,
      itemNotes: {},
      partialClues: {},
      visitedRegions: [getRegionForDepth(startDepth)],
      rngState: this.rng.getState(),
      nextEntityId,
      log: [],
      status: 'playing',
      causeOfDeath: '',
      score: 0,
      discoveredEnemies: [],
      chronicle: newChronicle(nameKey(config)),
    };

    this.state.actedFrom = this.heroSpot();
    this.initSchedulerForFloor(floor1);
    this.applyChallengesToFloor(floor1);
    this.recomputeFOV();
    if (config.abyssalStart) {
      this.setupAbyssalStart(floor1);
    } else {
      this.addLog(`You descend into the ${REGION_META.sewers.name} as a ${classDef.name} (Seed: ${config.seed}).`, 'system');
      this.addLog(classDef.tagline, 'info');
    }
    if (asc > 0) {
      const aDef = ASCENSION_DEFS[Math.min(5, asc)];
      this.addLog(`Ascension ${asc} active: ${aDef.rule}`, 'boss');
    }
    if (config.origin) this.addLog(`${ORIGIN_BY_ID.get(config.origin)!.icon} ${ORIGIN_BY_ID.get(config.origin)!.name}: ${ORIGIN_BY_ID.get(config.origin)!.gives} ${ORIGIN_BY_ID.get(config.origin)!.takes}`, 'info');
    placeLegacy(floor1, config, allocId);
    if (config.abyssalStart) {
      // Standalone Abyssal Descent initializes its own starter gear, relics, and contract.
    } else if (practice) {
      this.matchLevel(3 + practice.stage * 4);
      this.enterBossTrial(practice.stage);
      this.addLog(`⚔️ Practice: ${practiceBossName(practice)}. Nothing here counts toward your record.`, 'boss');
    } else if (config.scenario === 'one_ember') {
      this.addLog(`${ONE_EMBER.icon} ${ONE_EMBER.title}: ${ONE_EMBER.goal}`, 'boss');
    } else if (config.bossRush && config.maxDepth === 25) {
      this.state.rush = { stage: 0, draft: this.rollRushDraft(0) };
      this.addLog('⚔️ Boss Rush: draft a piece of kit, then face the five bosses back to back.', 'boss');
    } else {
      // Pick 1 of 3 starting boons (#2589 item 8), seeded so the daily run offers everyone the same three
      if (!config.challenges?.includes('iron_expedition')) this.state.boonOffer = rollBoonOffer(config.seed, config.unlockedBoons ?? []);
      this.startFloorBounty(floor1);
    }
    this.syncMeta();
    recordFloor(this.state, this.state.currentDepth);
    if (!practice && !config.abyssalStart) this.events.emit({
      type: 'region_enter',
      region: 'sewers',
      depth: 1,
      title: `${REGION_META.sewers.name} — Floor 1`,
      subtitle: 'Damp stone tunnels beneath the sunken citadel',
      chapter: true,
    });
  }

  private setupAbyssalStart(floor: DungeonFloor): void {
    const hero = this.state.hero;
    hero.strength = Math.max(hero.strength, 17);
    const tier4Wep = ({ warrior: 'longsword', mage: 'mages_staff', rogue: 'dirk', huntress: 'longsword', duelist: 'runic_blade', cleric: 'war_hammer' } as Record<string, string>)[hero.heroClass] ?? 'longsword';
    const wTpl = ITEM_TEMPLATES[tier4Wep] ? tier4Wep : 'longsword';
    if (hero.heroClass !== 'mage') {
      const wep = rollLoot(createItemFromTemplate(wTpl, this.allocId(), { level: 4, identified: true }), 24, 'boss', this.state.config.seed, { lean: hero });
      hero.equipment.weapon = wep;
    } else if (hero.equipment.weapon) {
      hero.equipment.weapon.level = 5;
      hero.equipment.weapon.maxCharges = 7;
      hero.equipment.weapon.charges = 7;
    }
    hero.equipment.armor = rollLoot(createItemFromTemplate('scale_armor', this.allocId(), { level: 4, identified: true }), 24, 'boss', this.state.config.seed, { lean: hero });
    for (const [tpl, qty] of [['potion_healing', 3], ['oil_flask', 2], ['ration', 2], ['scroll_upgrade', 2], ['wand_lightning', 1]] as const) {
      if (!ITEM_TEMPLATES[tpl]) continue;
      const item = createItemFromTemplate(tpl, this.allocId(), { quantity: qty, level: tpl.startsWith('wand_') ? 3 : 0, identified: true });
      if (item.category === 'wand') item.charges = item.maxCharges;
      this.addItemToInventory(item);
      this.identifyTemplate(tpl);
    }
    hero.gold += 250;
    // twenty levels are thirteen routine picks and six that make the build: only the last are worth asking about
    this.matchLevel(20);
    while (hero.talentPoints > 6) {
      const next = openTalents(hero, UNIVERSAL_TALENTS.map((t) => t.id)).filter((id) => !isKeystone(id) && !isInfusion(id)).sort((a, b) => botTalentScore(hero, a) - botTalentScore(hero, b))[0];
      if (!next || !spendTalent(hero, next)) break;
    }
    hero.pendingLevelUpChoices = this.generateLevelUpChoices();
    this.recalcHeroDerived();
    hero.hp = hero.maxHp;
    hero.relicOffer = rollRelicOffer(this.state.config.seed, 26, [], relicPool(this.state.config.unlockedRelics));
    this.state.abyssalContract = rollAbyssalContract(this.state.config.seed, 26, hero, { envKills: this.state.envKills, darkKills: this.state.darkKills });
    const rMeta = REGION_META[floor.region];
    this.addLog(`🌀 Standalone Abyssal Descent begins at ${rMeta.name} — Floor 26 (Level 20 draft)!`, 'boss');
    this.addLog(`🌀 ${this.state.abyssalContract.name}: ${this.state.abyssalContract.desc}`, 'loot');
    this.events.emit({
      type: 'region_enter',
      region: floor.region,
      depth: 26,
      title: `Abyssal ${rMeta.name} — Floor 26`,
      subtitle: REGION_ARRIVAL_SUBTITLE[floor.region],
      chapter: true,
    });
  }

  private announcing = false;

  /** Emit an 'achievement' event for each badge this run has newly earned. */
  public checkAchievements(): void {
    if (this.announcing) return;
    this.announcing = true;
    try {
      const have = new Set(this.state.runAchievements ?? []);
      for (const id of achievementsFor(this.state)) {
        if (have.has(id)) continue;
        have.add(id);
        this.state.runAchievements = [...have];
        this.events.emit({ type: 'achievement', id });
      }
    } finally {
      this.announcing = false;
    }
  }

  /** Restore a run; throws SaveLoadError when the save can't be used (see migrateSaveState). */
  static fromState(saved: GameState, opts: { preserveFov?: boolean } = {}): GameEngine {
    const state = migrateSaveState(saved);
    for (const floor of Object.values(state.floors)) unblockExplorer(floor);
    return new GameEngine(state.config, state, opts);
  }

  /** Cached immutable clones of inactive floors (d !== currentDepth) for fast incremental autosaves. */
  private readonly sealedFloorSnapshots = new Map<number, { source: DungeonFloor; snapshot: DungeonFloor }>();

  private setCurrentDepth(depth: number): void {
    // A revisit can change a floor and end before the next autosave.
    this.sealedFloorSnapshots.delete(depth);
    this.state.currentDepth = depth;
  }

  /**
   * Co-op mirror (polish plan phase 5): take a new projected state in place of building a fresh engine per packet.
   * The packet is already a private copy, so no deep clone; FOV comes from the host, so it is kept as sent.
   */
  loadMirrorState(projected: GameState): void {
    this.sealedFloorSnapshots.clear();
    // the player's own notes on unknown items live only in this mirror, so they carry over between packets
    const notes = this.state.itemNotes;
    const clues = this.state.partialClues;
    const quickslots = this.state.hero.id === projected.hero.id ? this.state.hero.quickslots : null;
    this.state = migrateSaveState(projected);
    if (quickslots) {
      const hero = this.state.hero;
      const available = new Set([...hero.inventory, ...Object.values(hero.equipment).filter((item): item is Item => !!item)].map((item) => item.id));
      hero.quickslots = quickslots.map((id) => id && available.has(id) ? id : null);
    }
    if (notes) this.state.itemNotes = notes;
    if (clues) this.state.partialClues = clues;
    this.rng.setState(this.state.rngState);
    this.scheduler = new TurnScheduler(this.state.scheduler);
    this.logSeq = (this.state.log[this.state.log.length - 1]?.id ?? 0) + 1;
    this.pendingConfirm = null;
  }

  exportState(): GameState {
    this.syncMeta();
    return JSON.parse(JSON.stringify(this.state)) as GameState;
  }

  /**
   * Fast read-only checkpoint snapshot for incremental per-floor autosaves: clones the envelope and current floor
   * fresh while reusing cached immutable clones of untouched non-current floors (~50x faster on deep runs).
   * Callers must not mutate the returned floor objects.
   */
  exportSaveState(): GameState {
    this.syncMeta();
    const curDepth = this.state.currentDepth;
    this.sealedFloorSnapshots.delete(curDepth);
    const { floors, ...envelope } = this.state;
    const clonedEnvelope = JSON.parse(JSON.stringify(envelope)) as Omit<GameState, 'floors'>;
    const clonedFloors: Record<number, DungeonFloor> = {};
    const depths = Object.keys(floors);
    for (let i = 0; i < depths.length; i++) {
      const d = Number(depths[i]);
      const floor = floors[d];
      if (!floor) continue;
      if (d === curDepth) {
        clonedFloors[d] = copyFloor(floor);
      } else {
        const cached = this.sealedFloorSnapshots.get(d);
        if (cached && cached.source === floor) {
          clonedFloors[d] = cached.snapshot;
        } else {
          const snap = copyFloor(floor);
          this.sealedFloorSnapshots.set(d, { source: floor, snapshot: snap });
          clonedFloors[d] = snap;
        }
      }
    }
    // Prune any cached depths that were removed from state.floors
    for (const d of this.sealedFloorSnapshots.keys()) {
      if (!(d in floors)) this.sealedFloorSnapshots.delete(d);
    }
    return { ...clonedEnvelope, floors: clonedFloors } as GameState;
  }

  getFloor(): DungeonFloor {
    return this.state.floors[this.state.currentDepth];
  }

  getDisplayName(item: Item): string {
    const isId = this.isItemIdentified(item);
    if (item.category === 'potion' && !isId) {
      const alias = this.state.potionAliases[item.templateId];
      return alias ? `${alias.label} Potion` : 'Unidentified Potion';
    }
    if (item.category === 'scroll' && !isId) {
      const alias = this.state.scrollAliases[item.templateId];
      return alias ? `Scroll of ${alias.label}` : 'Unidentified Scroll';
    }
    const lvlStr = item.level > 0 && isId ? ` +${item.level}` : '';
    const curseStr = item.cursed && item.cursedKnown ? ' [Cursed]' : '';
    const enchantStr = item.enchant && isId && !item.title ? `${item.enchant[0].toUpperCase() + item.enchant.slice(1)} ` : '';
    return `${enchantStr}${rarityName(item, item.name, isId)}${lvlStr}${curseStr}`;
  }

  /** Inventory overhaul: what the evaluation and merchant rules need to know about identification. */
  get evalCtx(): EvalContext {
    return { known: (it) => this.isItemIdentified(it) };
  }

  evaluateItem(item: Item): ItemEvaluation {
    return evaluateItem(this.state.hero, item, this.evalCtx);
  }

  packCapacity(): number {
    return packCapacity(this.state.hero);
  }

  freeSlots(): number {
    return freeSlots(this.state.hero);
  }

  getItemDisplayColor(item: Item): string {
    const isId = this.isItemIdentified(item);
    if (item.category === 'potion' && !isId) {
      return this.state.potionAliases[item.templateId]?.color ?? item.color;
    }
    return item.color;
  }

  isItemIdentified(item: Item): boolean {
    if (this.state.config.mysteryConsumables && (item.category === 'potion' || item.category === 'scroll')) {
      return this.state.identifiedTemplates.includes(item.templateId);
    }
    return item.identified || this.state.identifiedTemplates.includes(item.templateId);
  }

  /** #57: Toggle classic roguelike unidentified potions/scrolls mode. */
  private allocId(): string {
    return `e_${this.state.nextEntityId++}`;
  }

  private hasChallenge(id: string): boolean {
    return Boolean(this.state.config.challenges?.includes(id as any));
  }

  /** Tiles reachable on foot from the floor's entrance (closed doors count as open; barricades, locked doors don't). */
  private walkableFromEntrance(floor: DungeonFloor): Uint8Array {
    return walkableFromEntrance(floor);
  }

  /**
   * Gameplay depth phase 4: where each Stairs Down on this floor leads — the next floor's twist (or a boss). Co-op
   * stores it on the floor; solo works it out from the seed it will build the next floor from.
   */
  public getDescents(): DescentPreview[] {
    const f = this.getFloor();
    if (f.descents) return f.descents;
    if (this.state.rush || this.state.config.endless && f.depth >= this.state.config.maxDepth) return [];
    const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${f.depth + 1}`)) >>> 0;
    const out = descentPreviews(f, nextSeed, this.state.config.maxDepth);
    // already been below: every way down leads to the floor that is there
    const below = this.state.floors[f.depth + 1];
    return below ? out.map((d) => ({ ...d, modifier: below.modifier })) : out;
  }

  /** The descent under the hero, if they stand on a Stairs Down. */
  public descentHere(): DescentPreview | undefined {
    const h = this.state.hero;
    const here = this.getDescents().filter((d) => d.x === h.x && d.y === h.y);
    // the descent itself treats a shared tile as the perilous way down, so the preview does too
    return here.find((d) => d.perilous) ?? here[0];
  }

  /** True when the hero stands on this floor's perilous stairs (#2585 item 6). */
  public isOnPerilousStairs(): boolean {
    const f = this.getFloor();
    const h = this.state.hero;
    return !!f.perilousStairs && f.perilousStairs.x === h.x && f.perilousStairs.y === h.y;
  }

  /** The perilous floor (#2585 item 6): a forced twist (from generation), one elite, and a guaranteed upgrade scroll. */
  private makePerilous(floor: DungeonFloor, reward = true): void {
    floor.perilous = true;
    const pool = floor.enemies.filter((e) => !e.isBoss && !e.isElite && !e.isAlly);
    if (pool.length > 0) {
      const e = pool[Math.floor(this.rng.next() * pool.length)];
      applyEliteAffix(e, this.rng.pick(['vampiric', 'explosive', 'swift', 'shielded'] as const));
      e.maxHp = Math.round(e.maxHp * 1.25);
      e.hp = e.maxHp;
    }
    if (!reward) return; // a region's short way out pays in steps, not scrolls
    const far = floor.rooms
      .map((r) => ({ x: Math.floor(r.x + r.w / 2), y: Math.floor(r.y + r.h / 2) }))
      .filter((p) => getTile(floor, p.x, p.y)?.type === TileType.Floor)
      .sort((a, b) => Math.hypot(b.x - floor.entrance.x, b.y - floor.entrance.y) - Math.hypot(a.x - floor.entrance.x, a.y - floor.entrance.y))[0];
    const at = far ?? floor.exit;
    floor.groundItems.push({ x: at.x, y: at.y, item: createItemFromTemplate('scroll_upgrade', this.allocId()) });
  }

  /** True for finds that change a build: gear, rings, wands, artifacts and upgrade scrolls. */
  public static isNotableFind(item: Item): boolean {
    return (
      item.category === 'weapon' ||
      item.category === 'armor' ||
      isSmallGear(item) ||
      item.category === 'ring' ||
      item.category === 'wand' ||
      item.templateId.startsWith('artifact_') ||
      item.templateId === 'scroll_upgrade'
    );
  }

  /**
   * Pity timer (#2585 item 11): after 2 new floors without a notable find, the next new floor hides one in a room
   * (a ring, wand or upgrade scroll, +1 on deeper floors), and the hero gets a hint on arrival.
   */
  private applyPityToFloor(floor: DungeonFloor): void {
    this.state.pityDry = applyPity(floor, this.state.pityDry ?? 0, this.state.config.maxDepth, this.rng, () => this.allocId());
  }

  /** Who might be waiting on a floor just made (meetings.ts): it depends on the run so far, so the generator can't say. */
  private settleMeeting(floor: DungeonFloor): void {
    placeMeeting(floor, (this.state.threads ??= newThreads()), this.state.config.seed, this.state.config.maxDepth);
    spreadWord(floor, this.state.threads);
  }

  /** The meeting beside the hero, while it still wants an answer. */
  public getAdjacentMeeting(): PlacedMeeting | null {
    return meetingBeside(this.getFloor(), this.state.hero);
  }

  /** Answer it. Costs a turn; false, and nothing changed, when that answer can't be given. */
  public answerMeeting(option: string): boolean {
    if (this.state.status !== 'playing') return false;
    const threads = this.state.threads ?? newThreads(); // kept only if the answer was taken: a refusal changes nothing
    const ctx = { ...this.delveCtx(), threads, recalc: () => this.recalcHeroDerived() };
    if (!answerMeetingShared(ctx, option, this.state.hero, 'You')) return false;
    this.state.threads = threads;
    this.finishHeroAction(1);
    return true;
  }

  private announcePity(): void {
    const floor = this.getFloor();
    if (!floor.pityHint) return;
    floor.pityHint = false;
    this.addLog('✨ Your luck turns: something worth finding lies on this floor.', 'positive');
  }

  /** Stairs tally (#2585 item 11): what was picked up here, and what is still lying on explored tiles. */
  public getFloorTally(): { items: number; gold: number; notable: string[]; leftBehind: number } {
    const floor = this.getFloor();
    const f = this.state.floorFinds?.[floor.depth] ?? { items: 0, gold: 0, notable: [] };
    const leftBehind = floor.groundItems.filter((g) => floor.tiles[g.y * floor.width + g.x]?.explored).length;
    return { ...f, leftBehind };
  }

  /** Gold found (not traded for): goes in the purse and counts towards the score whether or not it is spent. */
  private gainGold(n: number): void {
    const hero = this.state.hero;
    this.state.goldFound = (this.state.goldFound ?? hero.gold) + n;
    hero.gold += n;
  }

  private recordFind(item: Item, gold = 0): void {
    const d = this.state.currentDepth;
    this.state.floorFinds ??= {};
    const f = (this.state.floorFinds[d] ??= { items: 0, gold: 0, notable: [] });
    if (gold) {
      f.gold += gold;
      return;
    }
    f.items += 1;
    if (hasRarity(item) && rarityRank(itemRarity(item)) >= 2) noteFind(this.state.chronicle, this.getDisplayName(item));
    if (GameEngine.isNotableFind(item)) {
      f.notable.push(this.getDisplayName(item));
      this.state.pityDry = 0;
    }
  }

  private applyChallengesToFloor(floor: DungeonFloor): void {
    const ch = this.state.config.challenges ?? [];
    const asc = this.state.config.ascensionLevel ?? 0;
    for (const e of floor.enemies) {
      if (asc >= 1) {
        e.maxHp = Math.round(e.maxHp * 1.1);
        e.hp = e.maxHp;
        e.attackSkill = Math.round(e.attackSkill * 1.1);
      }
      if (asc >= 4 && e.isBoss) {
        e.maxHp = Math.round(e.maxHp * 1.3);
        e.hp = e.maxHp;
      }
      if (asc >= 3 && !e.isBoss && !e.isElite && floor.depth >= 2 && this.rng.chance(0.16)) {
        applyEliteAffix(e, this.rng.pick(['vampiric', 'explosive', 'swift', 'shielded'] as const));
      }
      if (e.isBoss && ch.includes('badder_bosses')) {
        e.maxHp = Math.round(e.maxHp * 1.35);
        e.hp = e.maxHp;
        e.maxDmg = Math.round(e.maxDmg * 1.2);
      } else if (!e.isBoss && ch.includes('hostile_champions') && this.rng.chance(0.2)) {
        e.isElite = true;
        e.name = `Elite ${e.name}`;
        e.maxHp = Math.round(e.maxHp * 1.4);
        e.hp = e.maxHp;
        e.maxDmg = Math.round(e.maxDmg * 1.3);
        e.accentColor = '#facc15';
      }
    }
    if (asc >= 2) {
      markUpShop(floor, ECONOMY.buy.ascension);
    }
    if (ch.includes('lean_markets') && floor.shopItems.length) {
      floor.shopItems = floor.shopItems.slice(0, Math.max(2, Math.ceil(floor.shopItems.length / 2)));
      const before = floor.merchant?.markup ?? 1;
      markUpShop(floor, 1.33);
      if (floor.merchant) floor.merchant.markup = before * 1.33;
    }
    if (ch.includes('volatile_dungeon')) {
      const trapKinds = ['fire', 'toxic_vent', 'chilling', 'poison_dart'] as const;
      let placed = 0;
      for (const cell of floor.tiles) {
        if (placed >= 3) break;
        if (cell.type === TileType.Floor && !cell.trap && this.rng.chance(0.02)) {
          cell.type = TileType.TrapHidden;
          cell.trap = { kind: this.rng.pick(trapKinds), triggered: false };
          placed++;
        }
      }
    }
    // the watch lamps of a guardian's hall belong to its fight; a vigil lamp is unlit already
    if (ch.includes('cold_lamps') && !floor.enemies.some((e) => e.isBoss)) for (const s of floor.sconces ?? []) s.lit = false;
    if (ch.includes('bound_gear')) {
      const found = [...floor.groundItems.map((g) => g.item), ...floor.chests.flatMap((c) => c.items), ...floor.enemies.flatMap((e) => e.carriedItems ?? [])];
      for (const item of found) {
        if ((item.category !== 'weapon' && item.category !== 'armor') || rarityRank(itemRarity(item)) > 1) continue;
        item.cursed = true;
        item.cursedKnown = item.identified;
        sealPact(item, String(floor.seed));
      }
    }
    if (ch.includes('silent_depths')) {
      floor.questNpc = undefined;
      floor.explorer = undefined;
      floor.shopItems = [];
      if (floor.merchant) floor.merchant.closed = true;
    }
    if (ch.includes('restricted_gear')) {
      floor.groundItems = floor.groundItems.filter((g) => {
        if (g.item.category !== 'weapon' && g.item.category !== 'armor') return true;
        return this.rng.chance(0.6);
      });
    }
  }

  private syncMeta(): void {
    this.state.rngState = this.rng.getState();
    this.state.scheduler = this.scheduler.exportState();
    const h = this.state.hero;
    const baseScore =
      h.deepestFloor * 250 +
      h.level * 120 +
      h.kills * 35 +
      goldScore(h.gold, this.state.goldFound) +
      (this.state.hasAmulet ? 1500 : 0) +
      (this.state.status === 'victory' ? (this.state.ascending ? 3500 : 1500) : 0);
    const chMult =
      1 +
      (this.state.config.challenges ?? []).reduce(
        (sum, cid) => sum + (CHALLENGE_DEFS.find((c) => c.id === cid)?.scoreBonus ?? 0),
        0
      );
    const asc = Math.max(0, Math.min(5, this.state.config.ascensionLevel ?? 0));
    const ascMult = ASCENSION_DEFS[asc]?.scoreMult ?? 1.0;
    this.state.score = Math.round(baseScore * chMult * ascMult * (this.state.config.heroic ? 1.5 : 1));
  }

  /** Set how brightly the torch burns (free action): bright, low or doused (gameplay depth phase 2). */
  public setTorchStance(stance: TorchStance): boolean {
    const hero = this.state.hero;
    if (this.state.status !== 'playing' || (hero.torchStance ?? 'bright') === stance) return false;
    hero.torchStance = stance;
    this.addLog(
      isGuttering(hero)
        ? '🕯️ Your torch has guttered out — find lamp oil or kindle a sconce.'
        : stance === 'bright'
          ? '🔥 You let the torch burn bright: you see far, and are seen from far.'
          : stance === 'low'
            ? '🕯️ You turn the torch low: shorter sight, half the oil.'
            : '🌑 You douse the torch: you see little, but foes must come close to notice you.',
      'info'
    );
    this.recomputeFOV();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /**
   * Toss a burning flare onto a visible passable tile within range 7, spending 30 torch oil
   * to illuminate a 3-tile radius for 8 turns, reveal hidden traps/doors, and lure/scatter foes.
   */
  public tossFlare(tx: number, ty: number): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const floor = this.getFloor();
    if (torchFuel(hero) < FLARE_OIL_COST) {
      this.addLog(`You need at least ${FLARE_OIL_COST} torch oil to toss a flare.`, 'danger');
      return false;
    }
    const cell = getTile(floor, tx, ty);
    if (!cell || isSolid(cell.type) || chebyshev(hero.x, hero.y, tx, ty) > 7 || !hasLineOfSight(floor, hero.x, hero.y, tx, ty, 7)) {
      this.addLog('You cannot toss a flare there.', 'info');
      return false;
    }
    addFuel(hero, -FLARE_OIL_COST);
    const { revealed, lured } = placeFlare(floor, tx, ty, FLARE_TURNS, this.events);
    this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: tx, toY: ty, color: '#fb923c' });
    const notes = [
      revealed > 0 ? `revealed ${revealed} hidden ${revealed === 1 ? 'secret' : 'secrets'}` : '',
      lured > 0 ? `drew ${lured} ${lured === 1 ? 'foe' : 'foes'} toward the light` : '',
    ].filter(Boolean);
    this.addLog(`🔥 You toss a burning flare onto the floor${notes.length ? ` (${notes.join(', ')})` : ''}!`, 'positive');
    this.recomputeFOV();
    this.finishHeroAction(1);
    return true;
  }

  public toggleSneak(): boolean {
    const hero = this.state.hero;
    hero.sneaking = !hero.sneaking;
    this.addLog(
      hero.sneaking ? 'You crouch into stealth — footsteps are silent.' : 'You stand up and resume normal pace.',
      'info'
    );
    this.events.emit({ type: 'state_updated' });
    return hero.sneaking;
  }

  public setItemNote(templateId: string, note: string): void {
    if (!this.state.itemNotes) this.state.itemNotes = {};
    const clean = note.trim().slice(0, 48);
    if (!clean) {
      delete this.state.itemNotes[templateId];
    } else {
      this.state.itemNotes[templateId] = clean;
    }
    this.events.emit({ type: 'state_updated' });
  }

  public getItemNote(templateId: string): string {
    return this.state.itemNotes?.[templateId] ?? '';
  }

  public getPartialClue(templateId: string): string {
    return this.state.partialClues?.[templateId] ?? '';
  }

  public recordPartialClue(templateId: string, clue: string): void {
    if (this.state.identifiedTemplates.includes(templateId)) return;
    if (!this.state.partialClues) this.state.partialClues = {};
    if (!this.state.partialClues[templateId]) {
      this.state.partialClues[templateId] = clue;
    }
  }

  private addLog(text: string, tone: LogEntry['tone'] = 'info'): void {
    const entry: LogEntry = { id: this.logSeq++, turn: this.state.turn, text, tone };
    this.state.log.push(entry);
    if (this.state.log.length > MAX_LOG_ENTRIES) {
      this.state.log.shift();
    }
    this.events.emit({ type: 'log', entry });
  }

  private initSchedulerForFloor(floor: DungeonFloor): void {
    settleFloor(floor, this.state.turn - (floor.tendedAt ?? this.state.turn), [this.state.hero]);
    this.scheduler.clear();
    this.scheduler.add(this.state.hero.id, this.state.time);
    for (const e of floor.enemies) {
      if (e.hp > 0) {
        this.scheduler.add(e.id, this.state.time + 0.5);
      }
    }
    this.state.scheduler = this.scheduler.exportState();
  }

  public recomputeFOV(): void {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const baseView = this.hasChallenge('into_darkness') ? 4 : hero.viewDistance;
    const radius = hasStatus(hero.statuses, 'blindness') ? 1 : torchViewRadius(hero, baseView);
    computeTorchFOV(floor, hero.x, hero.y, radius, baseView);
    lightFlora(floor, hero.x, hero.y); // TODO #15: glowing fungus and crystals light their neighbours
    if (floor.puzzles?.length) noticeSluice(this.delveCtx());
    if (floor.inscription && !floor.inscription.seen) noticeInscription(this.delveCtx());
    if (!this.state.rush && senseExit(floor)) this.addLog('🧭 You sense the way down — the stairs are marked on your map.', 'info');
    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      const cell = getTile(floor, e.x, e.y);
      if (cell?.visible && !this.state.discoveredEnemies.includes(e.kind)) {
        this.state.discoveredEnemies.push(e.kind);
      }
    }
  }

  public getVisibleEnemies(): Enemy[] {
    const floor = this.getFloor();
    return floor.enemies.filter((e) => e.hp > 0 && Boolean(getTile(floor, e.x, e.y)?.visible));
  }

  public getEnemyAt(x: number, y: number): Enemy | undefined {
    return this.getFloor().enemies.find((e) => e.hp > 0 && e.x === x && e.y === y);
  }

  public isNearAlchemyPot(): boolean {
    const floor = this.getFloor();
    const { x, y } = this.state.hero;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (getTile(floor, x + dx, y + dy)?.type === TileType.AlchemyPot) return true;
      }
    }
    if (floor.stations?.some((s) => !s.used && s.kind === 'distillation' && Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) <= 1)) {
      return true;
    }
    return false;
  }

  public isInShop(): boolean {
    const floor = this.getFloor();
    const cell = getTile(floor, this.state.hero.x, this.state.hero.y);
    if (!cell || cell.roomId < 0) return false;
    return floor.rooms[cell.roomId]?.kind === 'shop' && tradesWith(floor, this.state.hero);
  }

  public planPathTo(tx: number, ty: number): { x: number; y: number }[] {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const occupied = new Set<number>();
    for (const e of floor.enemies) {
      // allies swap places when bumped (moveOrAct), so they never block a route; counting a ward only while it was in
      // sight flipped the route with every step past a corner (phase 6 §6: BAL-normal-rogue-1 shuffled for 18k turns)
      if (e.hp > 0 && !e.isAlly && getTile(floor, e.x, e.y)?.visible) {
        occupied.add(e.y * floor.width + e.x);
      }
    }
    const route = (blocked: Set<number>) =>
      findPath(floor, hero.x, hero.y, tx, ty, {
        levitating: hasStatus(hero.statuses, 'levitation'),
        avoidHazards: true,
        occupied: blocked,
        allowGoalOccupied: true,
      });
    // walk round whatever a step would set off (a forge station, a trader, a keg); through it only when there is no other way
    const bumps = this.bumpTiles();
    if (bumps.size) {
      const around = route(new Set([...occupied, ...bumps]));
      if (around.length) return around;
    }
    return route(occupied);
  }

  /** Known tiles where a step does something other than walk: unused stations, a campfire trader, intact barrels. */
  public bumpTiles(): Set<number> {
    const floor = this.getFloor();
    const at = (o: { x: number; y: number }) => o.y * floor.width + o.x;
    return new Set([
      ...(floor.stations ?? []).filter((s) => !s.used).map(at),
      ...(floor.campfires ?? []).filter((c) => c.npc && !c.npc.traded).map(at),
      ...(floor.barrels ?? []).filter((b) => b.intact && floor.tiles[at(b)]?.explored).map(at),
    ]);
  }

  /** The intact barrel on a tile the hero knows, if any: walking on would kick it. */
  public knownBarrelAt(x: number, y: number): import('./types').BarrelData | null {
    const floor = this.getFloor();
    return getTile(floor, x, y)?.explored ? floor.barrels?.find((b) => b.intact && b.x === x && b.y === y) ?? null : null;
  }

  /**
   * Computes a path to the nearest unexplored walkable tile or visible ground item. Ground behind a barrel that fills
   * the only passage comes last: whoever walks there has to kick it.
   */
  public findAutoExploreTarget(inReach?: (x: number, y: number) => boolean): { x: number; y: number } | null {
    const open = this.exploreTarget(true, inReach);
    return open || !this.getFloor().barrels?.some((b) => this.knownBarrelAt(b.x, b.y)) ? open : this.exploreTarget(false, inReach);
  }

  /** `inReach` narrows it to some tiles: with no light, only what is in sight (exploreRun.ts). */
  private exploreTarget(roundBarrels: boolean, inReach?: (x: number, y: number) => boolean): { x: number; y: number } | null {
    const floor = this.getFloor();
    const hero = this.state.hero;
    // a visible foe stops auto-explore; a visible ally (a ward, a charmed creature) no longer does (phase 6 §4)
    if (this.getVisibleEnemies().some((e) => !e.isAlly)) return null;
    // only targets you can walk to without wading through lava or dropping into a chasm: a pocket behind a lava pool
    // pulled the hero in again and again until it burned to death
    const reach = this.safeReach(roundBarrels);
    // Phase 6 §6: rank targets by walking distance over known ground, not straight-line distance. Two frontiers on
    // either side of a wall swapped places as "nearest" with every step and the hero shuffled between two tiles.
    const walk = this.exploreDistances(roundBarrels);
    const w = floor.width;
    // a station, a trader or a keg is the player's call: never a place to explore to
    const bumps = this.bumpTiles();
    const station = (x: number, y: number) => bumps.has(y * w + x);

    // 1. Check nearby visible ground items first
    const items: { x: number; y: number; d: number }[] = [];
    for (const gi of floor.groundItems) {
      if (gi.cached || station(gi.x, gi.y) || (inReach && !inReach(gi.x, gi.y))) continue; // left there on purpose (#2616)
      const c = getTile(floor, gi.x, gi.y);
      // phase 6 §6: with a full pack, an item that can't be picked up kept pulling auto-explore back onto it (step on,
      // "Backpack full", step off, repeat — 15 of 18 bot runs looped this way). Leave it for the bag's swap sheet.
      if (!canFit(hero, gi.item) && gi.item.templateId !== PACK_STRAP && !gi.item.loreId && !autoSalvageMatches(hero, gi.item, this.evalCtx)) continue;
      // skip items over a chasm or in lava: you can't walk there, and chasing one left auto-explore stuck
      if (c?.explored && c.type !== TileType.Chasm && c.type !== TileType.Lava && reach[gi.y * w + gi.x] && !(gi.x === hero.x && gi.y === hero.y)) {
        const d = walk[gi.y * w + gi.x] >= 0 ? walk[gi.y * w + gi.x] : 1000 + chebyshev(hero.x, hero.y, gi.x, gi.y);
        items.push({ x: gi.x, y: gi.y, d });
      }
    }
    const item = this.cheapestRoute(items);
    if (item) return item;

    // 2. Find nearest explored tile adjacent to an unexplored passable tile
    // (never inside a sealed challenge room: you can see in through the seal, but it's optional and unreachable)
    const sealedRooms = new Set(
      (floor.challengeRooms ?? [])
        .filter((c) => c.doorCoords?.some((d) => getTile(floor, d.x, d.y)?.type === TileType.SealedDoor))
        .map((c) => c.roomId)
    );
    const frontiers: { x: number; y: number; d: number }[] = [];
    for (let y = 1; y < floor.height - 1; y++) {
      for (let x = 1; x < floor.width - 1; x++) {
        const cell = floor.tiles[y * floor.width + x];
        if (!cell.explored || !isPassable(cell.type, false) || !reach[y * w + x]) continue;
        if (sealedRooms.has(cell.roomId) && !(this.getFloor().tiles[hero.y * floor.width + hero.x].roomId === cell.roomId)) continue;
        if ((x === hero.x && y === hero.y) || station(x, y) || (inReach && !inReach(x, y))) continue;
        let touchesUnexplored = false;
        for (const d of DIRS_8) {
          const nb = getTile(floor, x + d.dx, y + d.dy);
          if (nb && !nb.explored && nb.type !== TileType.Wall && nb.type !== TileType.Void) {
            touchesUnexplored = true;
            break;
          }
        }
        if (touchesUnexplored) {
          const dist = walk[y * w + x] >= 0 ? walk[y * w + x] : 1000 + chebyshev(hero.x, hero.y, x, y);
          frontiers.push({ x, y, d: dist });
        }
      }
    }
    return this.cheapestRoute(frontiers);
  }

  /**
   * The spot with the cheapest real route, not the smallest walk count `d`: the count cuts corners and ignores traps the
   * route goes round, so two targets swapped places as "nearest" with every step (FIN-3 floor 9). A spot with no route is
   * passed over, not a reason to give up on the rest (SIM-16). No route is cheaper than its walk count: stop there.
   */
  private cheapestRoute(spots: { x: number; y: number; d: number }[]): { x: number; y: number } | null {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const lev = hasStatus(hero.statuses, 'levitation');
    let best: { x: number; y: number } | null = null;
    let bestCost = Infinity;
    let tries = 0;
    // stable order: distance, then the order given
    for (const f of [...spots].sort((a, b) => a.d - b.d)) {
      if (f.d >= bestCost || (best && tries >= 12) || tries >= 40) break;
      tries++;
      const path = this.planPathTo(f.x, f.y);
      if (!path.length) continue;
      const cost = pathCost(floor, hero.x, hero.y, path, lev);
      if (cost < bestCost) {
        bestCost = cost;
        best = { x: f.x, y: f.y };
      }
    }
    return best;
  }

  /** Steps from the hero to each tile over explored, safe ground (-1 = not reachable that way). */
  private exploreDistances(roundBarrels: boolean): Int32Array {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const lev = hasStatus(hero.statuses, 'levitation');
    const w = floor.width;
    const dist = new Int32Array(w * floor.height).fill(-1);
    const start = hero.y * w + hero.x;
    dist[start] = 0;
    const q = [start];
    for (let qi = 0; qi < q.length; qi++) {
      const x = q[qi] % w;
      const y = (q[qi] / w) | 0;
      for (const d of DIRS_8) {
        const nx = x + d.dx;
        const ny = y + d.dy;
        if (!inBounds(floor, nx, ny)) continue;
        const j = ny * w + nx;
        if (dist[j] >= 0) continue;
        const cell = floor.tiles[j];
        if (!cell.explored || !isPassable(cell.type, lev) || (!lev && (cell.type === TileType.Lava || cell.type === TileType.Chasm))) continue;
        if (roundBarrels && this.knownBarrelAt(nx, ny)) continue;
        dist[j] = dist[q[qi]] + 1;
        q.push(j);
      }
    }
    return dist;
  }

  /** Tiles the hero can walk to from here without stepping on lava (unless levitating) or into a chasm. */
  private safeReach(roundBarrels: boolean): Uint8Array {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const lev = hasStatus(hero.statuses, 'levitation');
    const w = floor.width;
    const seen = new Uint8Array(w * floor.height);
    const start = hero.y * w + hero.x;
    seen[start] = 1;
    // the spore room (#2623) kills anyone who isn't timing their steps: going in is the player's call, never auto-explore's
    const spores = floor.breathing && floor.tiles[start].roomId !== floor.breathing.roomId ? floor.breathing.roomId : undefined;
    const q = [start];
    for (let qi = 0; qi < q.length; qi++) {
      const x = q[qi] % w;
      const y = (q[qi] / w) | 0;
      for (const d of DIRS_8) {
        const nx = x + d.dx;
        const ny = y + d.dy;
        if (!inBounds(floor, nx, ny)) continue;
        const j = ny * w + nx;
        if (seen[j]) continue;
        const t = floor.tiles[j].type;
        if (!isPassable(t, lev) || (!lev && (t === TileType.Lava || t === TileType.Chasm))) continue;
        if (roundBarrels && this.knownBarrelAt(nx, ny)) continue;
        if (spores !== undefined && floor.tiles[j].roomId === spores) continue;
        seen[j] = 1;
        q.push(j);
      }
    }
    return seen;
  }

  // ---------------- PLAYER ACTIONS ----------------

  public moveOrAct(dx: number, dy: number): boolean {
    if (this.state.status !== 'playing') return false;
    if (!Number.isInteger(dx) || !Number.isInteger(dy) || Math.abs(dx) > 1 || Math.abs(dy) > 1) return false; // one step at a time
    return this.keepStanceIfRefused(() => this.stepOrAct(dx, dy));
  }

  /**
   * A refused action is free, and costs nothing else either: walking into a wall or being asked "are you sure?" used to
   * lower a raised shield and end a spear's run-up (found by the exploit agent, sim/agents.ts).
   */
  private keepStanceIfRefused(act: () => boolean): boolean {
    const hero = this.state.hero;
    const { shieldUp, momentum } = hero;
    const turn = this.state.turn;
    const ok = act();
    if (!ok && this.state.turn === turn) {
      hero.shieldUp = shieldUp;
      hero.momentum = momentum;
    }
    return ok;
  }

  private stepOrAct(dx: number, dy: number): boolean {
    if (dx === 0 && dy === 0) return this.waitTurn();

    const hero = this.state.hero;
    hero.shieldUp = false; // TODO #2: moving or striking lowers the shield
    // TODO #7: the run so far, read before this action spends it
    const run = hero.momentum ?? 0;
    const straight = !!hero.momentumDir && hero.momentumDir.dx === dx && hero.momentumDir.dy === dy;
    hero.momentum = 0;
    if (hasStatus(hero.statuses, 'paralysis')) {
      this.addLog('You are paralyzed and cannot move!', 'danger');
      this.finishHeroAction(1);
      return true;
    }

    const floor = this.getFloor();
    const nx = hero.x + dx;
    const ny = hero.y + dy;
    const cell = getTile(floor, nx, ny);
    if (!cell) return false;

    // TODO #4 & #25: cover gives way to a heavy blow (poise 3+); disguised crate mimics spring on bump!
    if (isCover(cell.type) && !diagonalBlocked(floor, hero.x, hero.y, dx, dy)) {
      const mIdx = floor.mimicDisguises?.findIndex((m) => m.x === nx && m.y === ny) ?? -1;
      if (mIdx !== -1 && floor.mimicDisguises) {
        floor.mimicDisguises.splice(mIdx, 1);
        cell.type = TileType.Floor;
        const mimic = createScaledMimic(this.allocId(), nx, ny, floor.depth, this.state.config.difficulty);
        mimic.name = 'Supply Crate Mimic';
        floor.enemies.push(mimic);
        this.scheduler.add(mimic.id, this.state.time + 1);
        const biteDmg = Math.max(3, Math.round(mimic.maxDmg * 0.8));
        this.events.emit({ type: 'attack', attackerId: mimic.id, defenderId: hero.id, damage: biteDmg, hit: true, graze: false, surprise: true, crit: false, x: hero.x, y: hero.y });
        this.damageHero(biteDmg, 'Supply Crate Mimic ambush');
        this.addLog(`📦 AMBUSH! The supply crate sprouts teeth and bites you for ${biteDmg} damage!`, 'danger');
        this.finishHeroAction(1);
        return true;
      }
      if (weaponPoise(hero.equipment.weapon) >= 3) {
        const line = smashCover(floor, nx, ny);
        makeNoise(floor, nx, ny, LOUDNESS.smash, this.events);
        if (line) this.addLog(line, 'positive');
        this.finishHeroAction(getHeroAttackDelay(hero));
        return true;
      }
      if (cell.type !== TileType.Bookshelf) {
        this.addLog(COVER_HINT[cell.type] ?? 'It blocks the way.', 'info');
        return false;
      }
    }
    if (cell.type === TileType.Bookshelf && !diagonalBlocked(floor, hero.x, hero.y, dx, dy)) {
      const found = searchBookshelf(floor, cell, hero.x, hero.y, this.rng, () => this.allocId());
      this.addLog(found === 'searched' ? 'You already searched this bookshelf.' : found === 'scroll' ? 'You find a scroll among the old books!' : 'You search the bookshelf, but find no scroll.', found === 'scroll' ? 'loot' : 'info');
      if (found === 'searched') return false;
      this.finishHeroAction(1);
      return true;
    }

    // 1. Enemy on target tile -> Swap if Ally, else Melee Attack!
    const enemy = this.getEnemyAt(nx, ny);
    if (enemy) {
      if (enemy.isAlly) {
        // every ally swaps places, Arcane Wards too: a ward in a corridor used to wall the hero in until it expired
        const ox = hero.x;
        const oy = hero.y;
        hero.x = enemy.x;
        hero.y = enemy.y;
        enemy.x = ox;
        enemy.y = oy;
        this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: hero.x, toY: hero.y });
        this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: hero.x, fromY: hero.y, toX: ox, toY: oy });
        this.addLog(`You swap places with allied ${enemy.name}.`, 'info');
        if (cell.type === TileType.LeverOff) pullLever(this.delveCtx(), nx, ny);
        this.finishHeroAction(getHeroMoveDelay(hero));
        return true;
      }
      return this.attackEnemy(enemy, straight && run >= 2);
    }

    // 1c. Push-Block Puzzle (#2580 item 5)
    if (cell.type === TileType.PushBlock) {
      const pushX = nx + dx;
      const pushY = ny + dy;
      const destCell = getTile(floor, pushX, pushY);
      if (
        destCell &&
        (destCell.type === TileType.Floor || destCell.type === TileType.PressurePlate) &&
        !this.getEnemyAt(pushX, pushY) &&
        !floor.barrels?.some((b) => b.intact && b.x === pushX && b.y === pushY)
      ) {
        const landedOnPlate = destCell.type === TileType.PressurePlate;
        cell.type = TileType.Floor;
        destCell.type = TileType.PushBlock;
        this.addLog('You shove the heavy stone block across the floor.', 'info');
        if (landedOnPlate) {
          const puzzle = floor.puzzles?.find((p) => !p.solved && p.kind === 'push_block' && p.plateX === pushX && p.plateY === pushY);
          if (puzzle) {
            puzzle.solved = true;
            const reward = createItemFromTemplate(
              this.rng.pick(['ring_evasion', 'ring_accuracy', 'ring_energy', 'wand_blast_wave', 'wand_disintegration', 'scroll_upgrade']),
              this.allocId(),
              { level: 1 }
            );
            floor.groundItems.push({ x: hero.x, y: hero.y, item: reward });
            this.events.emit({ type: 'explosion', x: pushX, y: pushY, radius: 1, color: '#facc15' });
            this.addLog('✨ CLICK! The pressure plate locks down — a hidden cache drops at your feet!', 'loot');
          }
        }
        propagateNoise(floor, nx, ny, 4, this.events);
        this.finishHeroAction(1);
        return true;
      }
      this.addLog('The stone block will not budge in that direction.', 'info');
      return false;
    }

    // 1c. Rune seal on an optional challenge room: show the bargain instead of moving (no turn spent)
    if (cell.type === TileType.SealedDoor) {
      const ch = this.getChallengeAtSeal(nx, ny);
      if (ch && !ch.accepted) {
        this.events.emit({ type: 'challenge_prompt', challengeId: ch.id });
      } else {
        this.addLog('The seal holds fast until the champion falls!', 'info');
      }
      return false;
    }

    // 1d. Locked Vault Gate (opened by Lever, Sluice, or #34 Crystal Key)
    if (cell.type === TileType.VaultGate) {
      const treasury = floor.treasuries?.find((tr) => !tr.opened && tr.gateX === nx && tr.gateY === ny);
      if (treasury) {
        const keyIdx = hero.inventory.findIndex(
          (it) => it.templateId === 'crystal_key' && (it.keyDepth === undefined || it.keyDepth === floor.depth)
        );
        if (keyIdx >= 0) {
          this.consumeInventoryItem(hero.inventory[keyIdx].id, 1);
          treasury.opened = true;
          cell.type = TileType.DoorOpen;
          this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
          this.addLog('💎 You unlock the sealed treasury vault with the Crystal Key!', 'positive');
          this.finishHeroAction(1);
          return true;
        }
      }
      this.addLog(gateHint(floor, nx, ny), 'info');
      return false;
    }

    // 1b. Active Crystal Pylon -> smash it to strip the Ironclad Colossus's shield!
    if (cell.type === TileType.PylonActive) {
      cell.type = TileType.Floor;
      this.events.emit({ type: 'explosion', x: nx, y: ny, radius: 1, color: '#facc15' });
      this.addLog('⚡ You shatter the charged pylon! What it was feeding goes without.', 'boss');
      this.finishHeroAction(getHeroAttackDelay(hero));
      return true;
    }

    // 2. Locked door -> unlock if hero has an Iron Key for this depth
    if (cell.type === TileType.DoorLocked) {
      const keyIdx = hero.inventory.findIndex(
        (it) => it.templateId === 'iron_key' && (it.keyDepth === undefined || it.keyDepth === floor.depth)
      );
      if (keyIdx >= 0) {
        this.consumeInventoryItem(hero.inventory[keyIdx].id, 1);
        cell.type = TileType.DoorOpen;
        this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
        this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'unlock', x: hero.x, y: hero.y, toX: nx, toY: ny });
        this.addLog('You unlock the iron door with an Iron Key.', 'positive');
        this.finishHeroAction(1);
        return true;
      }
      const seal = hero.inventory.find((it) => it.templateId === 'artifact_petition_seal');
      if (seal) {
        this.consumeInventoryItem(seal.id, 1);
        cell.type = TileType.DoorOpen;
        this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
        this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'unlock', x: hero.x, y: hero.y, toX: nx, toY: ny });
        this.addLog('🔏 You press the Petition Seal to the lock. It opens, and the seal breaks.', 'positive');
        this.finishHeroAction(1);
        return true;
      }
      this.addLog('This door is locked. Find an Iron Key on this floor.', 'info');
      return false;
    }

    // 3. Locked Boss Exit
    if (cell.type === TileType.BossExitLocked) {
      this.addLog('The exit is sealed by the Mire Sovereign. Defeat it first!', 'boss');
      return false;
    }

    // 4b. Intact Barrel on target tile -> kick it 1..3 tiles into enemies or walls! (#2563)
    const barrel = floor.barrels?.find((b) => b.intact && b.x === nx && b.y === ny);
    if (barrel) {
      this.events.emit({ type: 'kick', actorId: hero.id, x: nx, y: ny, dx, dy });
      kickBarrel(this.barrelCtx(), barrel, dx, dy);
      this.finishHeroAction(1);
      return true;
    }

    if (cell.type === TileType.Wall && floor.inscription && readInscription(this.delveCtx(), hero, nx, ny)) {
      this.finishHeroAction(1);
      return true;
    }

    // #37 Secret wall-breach shortcut via Miner's Pickaxe
    if (cell.type === TileType.Wall && hero.inventory.some((it) => it.templateId === 'pickaxe')) {
      if (breachWeakWall(floor, nx, ny, this.events, (m, t) => this.addLog(m, t))) {
        this.finishHeroAction(1);
        return true;
      }
    }

    // #36 Interactive alchemy & forge stations (bump to use)
    const station = floor.stations?.find((s) => !s.used && s.x === nx && s.y === ny);
    if (station && station.id !== this.steppingPast) {
      // ask first: a step used to take two potions or replace an enchantment unannounced
      if (this.confirmDangers && this.getStationOffer(station.id)) {
        this.events.emit({ type: 'station_prompt', stationId: station.id });
        return false;
      }
      return this.activateStation(station.id);
    }

    // #38 Campfire wandering NPC (bump to greet/trade)
    const cfBump = floor.campfires?.find((c) => c.npc && !c.npc.traded && c.x === nx && c.y === ny);
    if (cfBump?.npc && cfBump.id !== this.steppingPast) {
      // the same question as a station: walking into the trader used to spend the gold at once
      if (this.confirmDangers) {
        cfBump.npc.greeted = true;
        this.events.emit({ type: 'station_prompt', stationId: cfBump.id });
        return false;
      }
      if (!cfBump.npc.greeted) {
        cfBump.npc.greeted = true;
        this.addLog(`🔥 ${cfBump.npc.name}: "Care to trade? ${cfBump.npc.price}g for my ${cfBump.npc.offerItem.name}."`, 'info');
        return false;
      }
      if (this.tradeAtCampfire(cfBump.id)) return true;
    }

    if (liftShortcut(floor, nx, ny, (t, tone) => this.addLog(t, tone))) {
      this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
      this.finishHeroAction(1);
      return true;
    }
    const worked = floor.works && bumpWorks({ floor, heroes: [this.state.hero], events: this.events, log: (t, tone) => this.addLog(t, tone) }, this.state.hero, nx, ny);
    if (worked === 'free') return false;
    if (worked) {
      this.recomputeFOV();
      this.finishHeroAction(1);
      return true;
    }
    if (floor.power && bumpSocket(this.delveCtx(), this.state.hero, nx, ny)) {
      this.finishHeroAction(1);
      return true;
    }

    // 4b2. Content expansion §6: a wayside event carved into the wall (offer, then bargain)
    if (floor.wayside && floor.wayside.x === nx && floor.wayside.y === ny && bumpWayside(this.delveCtx(), floor.wayside, this.state.hero, 'You')) {
      this.finishHeroAction(1);
      return true;
    }

    // 4b3. a strange room's focal, or a thing in the wall only a frayed mind has seen
    if (bumpDiscovery(this.delveCtx(), nx, ny, this.state.hero, 'You')) {
      this.finishHeroAction(1);
      return true;
    }

    // 4c. Phase 4: a cold sconce on the wall -> relight it; the wounded explorer -> hear them out / help them
    const sconce = floor.sconces?.find((s) => !s.lit && s.x === nx && s.y === ny);
    if (sconce?.vigil && bumpVigilLamp(this.delveCtx(), sconce, this.state.hero, 'You')) {
      this.finishHeroAction(1);
      return true;
    }
    if (sconce) {
      lightSconce(this.delveCtx(), sconce, 'You');
      this.calmCrown(floor);
      if (relitInBattle(floor, sconce, this.state.hero) >= 1) this.addLog('🕯️ The flame takes, and your breathing slows with it.', 'positive');
      const kin = kindleFor(this.state.hero, SCONCE_KINDLE);
      const got = addFuel(this.state.hero, kin.oil);
      if (got > 0) this.addLog(`🔥 You feed your torch from the sconce (+${Math.round(got)} oil).`, 'positive');
      this.applyKindleTalents(kin);
      fireGear(this.gearCtx(), this.state.hero, 'kindle');
      this.finishHeroAction(1);
      return true;
    }
    const explorer = explorerAt(floor, nx, ny);
    if (explorer) {
      const wasHelped = explorer.state === 'helped';
      const helpedNow = bumpExplorer(
        {
          ...this.delveCtx(),
          hero,
          heroName: 'You',
          takeOne: (ids) => {
            const it = ids.map((id) => hero.inventory.find((i) => i.templateId === id)).find(Boolean);
            if (!it) return null;
            const name = this.getDisplayName(it);
            this.consumeInventoryItem(it.id, 1);
            return name;
          },
          giveItem: (i) => this.addItemToInventory(i),
        },
        explorer
      );
      if (!wasHelped && (helpedNow || explorer.state === 'helped')) {
        this.gainMerchantReputation('rescuing a wandering explorer');
      }
      this.finishHeroAction(1);
      return true;
    }

    // 4. Chest on target tile -> open it (or trigger Mimic ambush!)
    const chest = floor.chests.find((c) => !c.opened && c.x === nx && c.y === ny);
    if (chest) {
      chest.opened = true;
      if (chest.isMimic) {
        const mimic = createScaledMimic(this.allocId(), nx, ny, floor.depth, this.state.config.difficulty);
        mimic.carriedItems = [...chest.items];
        chest.items = [];
        floor.enemies.push(mimic);
        this.scheduler.add(mimic.id, this.state.time + 1);
        const biteDmg = Math.max(3, Math.round(mimic.maxDmg * 0.85));
        this.events.emit({
          type: 'attack',
          attackerId: mimic.id,
          defenderId: hero.id,
          damage: biteDmg,
          hit: true,
          surprise: true,
          crit: false,
          x: hero.x,
          y: hero.y,
        });
        this.damageHero(biteDmg, 'Mimic ambush bite');
        if (this.state.status === 'playing') {
          applyStatus(hero.statuses, 'bleeding', 3, 1, 'Mimic');
          this.addLog(`CHOMP! That chest is a Mimic! It bites you for ${biteDmg} damage!`, 'danger');
        }
        this.finishHeroAction(1);
        return true;
      }
      for (const item of chest.items) {
        floor.groundItems.push({ x: nx, y: ny, item });
      }
      chest.items = [];
      this.events.emit({ type: 'chest_opened', x: nx, y: ny });
      this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'open', x: hero.x, y: hero.y, toX: nx, toY: ny });
      this.addLog('You pry open the treasure chest!', 'loot');
      afterChestOpened(this.delveCtx(), chest, hero, 'you');
      this.finishHeroAction(1);
      return true;
    }

    // 5. Passability check (and diagonal corner protection)
    const levitating = hasStatus(hero.statuses, 'levitation');
    if (!isPassable(cell.type, levitating)) {
      return false;
    }
    if (diagonalBlocked(floor, hero.x, hero.y, dx, dy)) {
      return false;
    }

    // Rooted (Chain Binder chains): you can still fight, but a step only strains against the bind
    if (hasStatus(hero.statuses, 'rooted')) {
      this.addLog('You strain against the bind but cannot move!', 'danger');
      this.finishHeroAction(1);
      return true;
    }

    // Danger confirm (#2585 item 5): the first step onto a revealed trap or lava only warns; the same step again goes
    if (this.confirmDangers && !levitating) {
      const danger =
        cell.type === TileType.TrapRevealed
          ? `the ${(cell.trap?.kind ?? 'hidden').replace(/_/g, ' ')} trap`
          : cell.type === TileType.Lava
            ? 'the lava'
            : null;
      const key = `move:${floor.depth}:${nx},${ny}`;
      if (danger && this.pendingConfirm !== key) {
        this.pendingConfirm = key;
        this.addLog(`⚠️ Step onto ${danger}? Move there again to confirm.`, 'danger');
        this.events.emit({ type: 'state_updated' });
        return false;
      }
    }
    this.pendingConfirm = null;

    // Execute movement
    const fromX = hero.x;
    const fromY = hero.y;
    const prevCell = getTile(floor, fromX, fromY);
    if (prevCell?.type === TileType.CollapsingBridge) {
      // A player can retreat across one bridge before entering the island. Never destroy the last route out.
      prevCell.type = TileType.Chasm;
      const canEscape = hasBridgeEscape(floor, nx, ny);
      prevCell.type = TileType.CollapsingBridge;
      if (canEscape) {
        if (!floor.crackingBridges) floor.crackingBridges = [];
        floor.crackingBridges.push({ x: fromX, y: fromY });
        this.addLog('The wooden bridge planks crack behind you!', 'danger');
      } else {
        this.addLog('The bridge creaks, but holds under your weight.', 'info');
      }
    }
    leaveTrail(floor, hero.x, hero.y, effectiveStance(hero) === 'bright'); // TODO #20: a cinder footprint behind a Bright torch
    hero.x = nx;
    hero.y = ny;
    hero.facingX = dx; // TODO #2: the shield now faces the way you walked
    hero.facingY = dy;
    hero.momentum = straight ? run + 1 : 1; // TODO #7: another step along the run
    hero.momentumDir = { dx, dy };

    // TODO #15: a puff-shroom underfoot bursts into light-dimming spores
    if (burstPuffShroom(hero, floor, nx, ny)) this.addLog('🍄 A puff-shroom bursts underfoot: its spores cloud your flame for a while.', 'info');

    if (cell.type === TileType.LeverOff) pullLever(this.delveCtx(), nx, ny);

    if (cell.type === TileType.DoorClosed) {
      cell.type = TileType.DoorOpen;
      this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
      const shadowStep = hero.talents['shadow_step'] ?? 0;
      const doorNoise = hero.sneaking ? (shadowStep > 0 ? 1 : 2) : 4;
      propagateNoise(floor, nx, ny, doorNoise, this.events);
    } else {
      // Footstep noise (#2579 item 2)
      let stepNoise = 2;
      if (hero.sneaking) {
        stepNoise = 0;
      } else if (hero.equipment.armor && (hero.equipment.armor.strReq ?? 10) > getEffectiveStrength(hero)) {
        stepNoise = 3;
      } else if (getArmorTrait(hero.equipment.armor) === 'lightfoot') {
        stepNoise = 0; // light-footed armour (#2585 item 7)
      } else if (hero.heroClass === 'rogue' || hero.equipment.armor?.glyph === 'camouflage') {
        stepNoise = 1;
      }
      if (stepNoise > 0) {
        propagateNoise(floor, nx, ny, stepNoise, this.events);
      }
    }

    // Trample High Grass -> Mist Bead / Seed chance + Thornstalker Grovekeeper Barkskin + Armor Glyph of Camouflage!
    if (cell.type === TileType.HighGrass && !levitating) {
      cell.type = TileType.Grass;
      if (hero.equipment.armor?.glyph === 'camouflage') {
        applyStatus(hero.statuses, 'invisibility', 4, 1, 'camouflage');
      }
      if (hero.subclass === 'warden') {
        applyStatus(hero.statuses, 'barkskin', 6, 2 + hero.level, 'warden');
      }
      if (getActiveSynergiesForHero(hero).some((s) => s.id === 'overgrowth_ward')) {
        applyStatus(hero.statuses, 'barkskin', 4, 2, 'overgrowth');
        if (hero.hp < hero.maxHp) {
          hero.hp = Math.min(hero.maxHp, hero.hp + 1);
          this.events.emit({ type: 'heal', targetId: hero.id, amount: 1, x: nx, y: ny });
        }
      }
      if (hero.heroClass === 'huntress' && talentRank(hero, 'iron_will') > 0) {
        const bonus = talentRank(hero, 'iron_will') * 2;
        hero.shield = Math.min(Math.max(hero.maxShield, bonus * 2), hero.shield + bonus);
      }
      if (this.rng.chance(hero.subclass === 'warden' ? 0.45 : 0.28)) {
        if (hero.hp < hero.maxHp) {
          const heal = Math.max(1, Math.round(hero.maxHp * 0.05));
          hero.hp = Math.min(hero.maxHp, hero.hp + heal);
          this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: nx, y: ny });
          this.addLog(`A fresh mist bead heals you for ${heal} HP.`, 'positive');
        } else if (hero.dewVial < hero.maxDewVial) {
          hero.dewVial++;
          this.addLog(`Collected a mist bead (${hero.dewVial}/${hero.maxDewVial}).`, 'positive');
        }
      } else if (this.rng.chance(0.14)) {
        const seedTpl = this.rng.pick(['seed_sungrass', 'seed_firebloom', 'seed_sorrowmoss', 'seed_earthroot', 'seed_icecap', 'seed_dreamleaf', 'seed_swiftthistle']);
        floor.groundItems.push({ x: nx, y: ny, item: createItemFromTemplate(seedTpl, this.allocId()) });
      }
    }

    this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX, fromY, toX: nx, toY: ny });

    // Auto-pickup gold & items on tile
    this.pickupItemsAt(nx, ny);
    this.meetMerchant();

    // Optional Challenge Room triggers (#2579 item 7)
    if (floor.challengeRooms && cell.roomId >= 0) {
      const ch = floor.challengeRooms.find((c) => c.roomId === cell.roomId && !c.triggered);
      if (ch && cell.type === TileType.Pedestal) {
        ch.triggered = true;
        const room = floor.rooms.find((r) => r.id === ch.roomId);
        if (ch.kind === 'cursed_vault') {
          applyStatus(hero.statuses, 'vulnerable', 8, 1, 'cursed vault');
          if (room) {
            const occ = new Set<number>([hero.y * floor.width + hero.x, ...floor.enemies.map((e) => e.y * floor.width + e.x)]);
            for (let s = 0; s < 2; s++) {
              const spot = adjacentOpenTile(floor, hero.x, hero.y, occ);
              if (spot) {
                occ.add(spot.y * floor.width + spot.x);
                const guardian = createEnemyFromTemplate(
                  floor.depth <= 5 ? 'gnoll' : floor.depth <= 10 ? 'skeleton' : 'brute',
                  this.allocId(),
                  spot.x,
                  spot.y,
                  this.state.config.difficulty
                );
                guardian.aiState = 'hunting';
                guardian.alerted = true;
                guardian.targetX = hero.x;
                guardian.targetY = hero.y;
                floor.enemies.push(guardian);
                this.scheduler.add(guardian.id, this.state.time + 1);
              }
            }
          }
          ch.completed = true;
          this.addLog('💀 CURSED VAULT TRIGGERED! Guardians materialize as you claim the relic!', 'danger');
        } else if (ch.kind === 'timed_arena') {
          ch.turnsLeft = 12;
          if (room) {
            const occ = new Set<number>([hero.y * floor.width + hero.x, ...floor.enemies.map((e) => e.y * floor.width + e.x)]);
            for (let s = 0; s < 2; s++) {
              const spot = adjacentOpenTile(floor, room.x + 1, room.y + 1, occ);
              if (spot && !(spot.x === hero.x && spot.y === hero.y)) {
                occ.add(spot.y * floor.width + spot.x);
                const foe = createEnemyFromTemplate(
                  floor.depth <= 5 ? 'crab' : floor.depth <= 10 ? 'thief' : 'bat',
                  this.allocId(),
                  spot.x,
                  spot.y,
                  this.state.config.difficulty
                );
                foe.aiState = 'hunting';
                foe.alerted = true;
                foe.targetX = hero.x;
                foe.targetY = hero.y;
                floor.enemies.push(foe);
                this.scheduler.add(foe.id, this.state.time + 1);
              }
            }
          }
          this.addLog('⚔️ TIMED ARENA STARTED! Survive 12 turns to unlock the Golden Chest!', 'boss');
        }
      }
    }

    // Trigger traps unless levitating
    if (!levitating && (cell.type === TileType.TrapHidden || cell.type === TileType.TrapRevealed)) {
      triggerTrap(floor, nx, ny, { isHero: true }, hero, this.rng, this.events, this.makeEnvCallbacks());
    }

    // Auto-wash Caustic Ooze / Burning in water
    if (cell.type === TileType.Water) {
      if (removeStatus(hero.statuses, 'corrosion')) {
        this.addLog('The sewer water washes the caustic ooze off you!', 'positive');
      }
      if (removeStatus(hero.statuses, 'burning')) {
        this.addLog('The water extinguishes the flames!', 'positive');
      }
    }

    this.passiveSpot();
    // #40 Branch sub-floor 2 guaranteed relic pedestal
    if (floor.branch?.subFloor === 2 && !floor.branch.relicClaimed && floor.branch.relicPos?.x === this.state.hero.x && floor.branch.relicPos?.y === this.state.hero.y) {
      this.claimBranchRelic();
    }

    afterHeroStep(this.delveCtx());
    // Close a champion's seal before enemies act on the entry step.
    this.tickChallengeSeals(floor);
    this.finishHeroAction(getHeroMoveDelay(hero));
    return true;
  }

  /**
   * Save migration for renamed content (#2585 item 1): a saved run stores item and quest-giver names, so a run saved
   * before the rename would keep the old names. Ids never changed, so names are refreshed from today's templates.
   */
  public static refreshSavedNames(state: GameState): void {
    const fix = (it: Item | null | undefined) => {
      const tpl = it && ITEM_TEMPLATES[it.templateId];
      // quest keepsakes carry their own story name ("Sluice Warden's Locket"); the template only says "Lost Keepsake"
      if (it && tpl && !it.questId && it.category !== 'gold') it.name = it.tradeoff ? `${TRADEOFF_PREFIX[it.tradeoff]} ${tpl.name}` : tpl.name;
    };
    const hero = state.hero;
    hero.inventory.forEach(fix);
    Object.values(hero.equipment ?? {}).forEach((it) => fix(it as Item | null));
    const npcByDepth: Record<number, string> = { 2: 'Drowned Lamplighter', 7: 'Exiled Rodwright', 12: 'Ogre Smith', 17: 'Grinning Broker' };
    for (const floor of Object.values(state.floors ?? {})) {
      floor.groundItems?.forEach((g) => fix(g.item));
      floor.shopItems?.forEach((s) => fix(s.item));
      floor.chests?.forEach((c) => c.items?.forEach(fix));
      floor.enemies?.forEach((e) => e.carriedItems?.forEach(fix));
      if (floor.questNpc && npcByDepth[floor.depth]) floor.questNpc.npcName = npcByDepth[floor.depth];
    }
  }

  /**
   * Shove an enemy one tile along (dx, dy) (#2585 item 10): into a wall or another foe for a small slam, into a chasm
   * (it falls), onto a trap (it springs), or into lava (it burns). Bosses and other heavyweights don't budge.
   */
  private pushEnemy(enemy: Enemy, dx: number, dy: number, by: string, isKick = false): void {
    if (!dx && !dy) return;
    const floor = this.getFloor();
    if (isKick) crackShell(enemy, { addLog: (t, tone) => this.addLog(t, tone ?? 'info') });
    shoveFoe({
      floor, hero: this.state.hero, heroes: [this.state.hero], events: this.events, turn: this.state.turn, by, talents: isKick,
      log: (t, tone) => this.addLog(t, tone),
      foeAt: (x, y) => this.getEnemyAt(x, y),
      heroAt: (x, y) => this.state.hero.x === x && this.state.hero.y === y,
      hurt: (e, n, source) => this.applyDamageToEnemy(e, n, source, false),
      springTrap: (e, x, y) => {
        triggerTrap(floor, x, y, { isHero: false, enemy: e }, this.state.hero, this.rng, this.events, this.makeEnvCallbacks());
        if (e.hp <= 0 && floor.enemies.includes(e)) this.applyDamageToEnemy(e, 0, 'trap', false);
      },
    }, enemy, dx, dy);
  }

  /** Foes the hero could kick right now (adjacent, not allies). */
  public getKickTargets(): Enemy[] {
    const hero = this.state.hero;
    return this.getFloor().enemies.filter(
      (e) => e.hp > 0 && !e.isAlly && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) === 1
    );
  }

  /** Kick (#2585 item 10): a basic positional tool for every class: shove an adjacent foe one tile, 1 turn. */
  public kickAt(tx: number, ty: number): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const enemy = this.getEnemyAt(tx, ty);
    if (!enemy || enemy.isAlly || Math.max(Math.abs(tx - hero.x), Math.abs(ty - hero.y)) !== 1) {
      this.addLog('Kick an enemy standing right next to you.', 'info');
      return false;
    }
    const dx = Math.sign(tx - hero.x), dy = Math.sign(ty - hero.y);
    this.events.emit({ type: 'kick', actorId: hero.id, targetId: enemy.id, x: tx, y: ty, dx, dy });
    this.pushEnemy(enemy, dx, dy, 'Your kick', true);
    enemy.aiState = 'hunting';
    enemy.targetX = hero.x;
    enemy.targetY = hero.y;
    propagateNoise(this.getFloor(), hero.x, hero.y, 3, this.events);
    this.finishHeroAction(1);
    return true;
  }

  /** Open doors next to the hero that nothing stands in (#2585 item 4). */
  public getClosableDoors(): { x: number; y: number }[] {
    const hero = this.state.hero;
    return closableDoors(this.getFloor(), hero.x, hero.y, (x, y) => Boolean(this.getEnemyAt(x, y)));
  }

  /**
   * Close Door (#2585 item 4): shuts every clear open door next to the hero in one turn. A closed door blocks sight
   * (ranged foes lose you), gas doesn't pass it, and fire has to burn through the wood first.
   */
  public closeDoor(): boolean {
    if (this.state.status !== 'playing') return false;
    const doors = this.getClosableDoors();
    if (doors.length === 0) {
      this.addLog('There is no open door next to you that can be shut.', 'info');
      return false;
    }
    const floor = this.getFloor();
    shutDoors(floor, doors, this.events);
    const hero = this.state.hero;
    propagateNoise(floor, hero.x, hero.y, hero.sneaking ? 1 : 3, this.events);
    this.addLog(doors.length === 1 ? '🚪 You pull the door shut.' : `🚪 You pull ${doors.length} doors shut.`, 'info');
    this.recomputeFOV();
    this.finishHeroAction(1);
    return true;
  }

  public waitTurn(): boolean {
    if (this.state.status !== 'playing') return false;
    this.state.hero.momentum = 0; // TODO #7: holding still ends a run
    // TODO #2: a shield-bearer holds the shield up toward the nearest foe for the turn it waits
    const hero = this.state.hero;
    if (hero.maxShield > 0) {
      hero.shieldUp = true;
      let nearest: { x: number; y: number; d: number } | null = null;
      for (const e of this.getVisibleEnemies()) {
        if (e.hp <= 0 || e.isAlly) continue;
        const d = chebyshev(e.x, e.y, hero.x, hero.y);
        if (!nearest || d < nearest.d) nearest = { x: e.x, y: e.y, d };
      }
      if (nearest) {
        hero.facingX = Math.sign(nearest.x - hero.x);
        hero.facingY = Math.sign(nearest.y - hero.y);
      }
    } else {
      applyCampfireRestBonus(this.getFloor(), hero, this.events, (m, t) => this.addLog(m, t));
    }
    this.finishHeroAction(1);
    return true;
  }

  /**
   * Rests turn-by-turn until full HP, the torch gutters out, or any hostile enemy becomes visible.
   */
  public restUntilHealed(maxTurns = 80): number {
    if (this.state.status !== 'playing') return 0;
    const hero = this.state.hero;
    const oilBefore = torchFuel(hero);
    let rested = 0;
    while (
      rested < maxTurns &&
      this.state.status === 'playing' &&
      hero.hp < this.mendHere().upTo &&
      !isGuttering(hero) &&
      !this.getVisibleEnemies().some((e) => !e.isAlly)
    ) {
      const hpBefore = hero.hp;
      const mindBefore = sanityTier(sanityOf(hero));
      applyCampfireRestBonus(this.getFloor(), hero, this.events, (m, t) => this.addLog(m, t));
      this.finishHeroAction(1);
      rested++;
      if (hero.hp < hpBefore) break; // stop immediately if hurt by poison/gas/etc.
      if (sanityTier(sanityOf(hero)) > mindBefore) break; // resting in the dark never slides past a warning
    }
    if (rested === 0) {
      const m = this.mendHere();
      if (hero.hp >= hero.maxHp) this.addLog('You are already at full health.', 'info');
      else if (hero.hp >= m.upTo) this.addLog(this.restHeldText(m.held), 'info');
      else if (isGuttering(hero)) this.addLog('Your torch is guttering — refuel oil before resting.', 'info');
      else if (this.getVisibleEnemies().some((e) => !e.isAlly)) this.addLog('Cannot rest with an enemy in sight.', 'info');
    } else if (rested > 0) {
      const oil = Math.round(((oilBefore - torchFuel(hero)) / TORCH_MAX) * 100);
      const price = oil > 0 ? ` It burned ${oil}% of a full torch.` : '';
      this.addLog(
        hero.hp >= hero.maxHp
          ? `You rested for ${rested} turn${rested === 1 ? '' : 's'} and feel fully restored.${price}`
          : `${rested >= maxTurns ? 'You rested for' : 'Rest interrupted after'} ${rested} turn${rested === 1 ? '' : 's'}.${price}`,
        'info'
      );
      const m = this.mendHere();
      if (hero.hp < hero.maxHp && hero.hp >= m.upTo) this.addLog(this.restHeldText(m.held), 'info');
    }
    return rested;
  }

  /** The difficulty the resting line is read from, or null where rest mends everything (wounds.ts). */
  private restRule(): 'normal' | 'hard' | null {
    const c = this.state.config;
    return c.bossRush || isSideRun(c) ? null : c.difficulty;
  }

  /** Health rest reaches by torchlight alone (the tick on the health gauge). */
  public restsTo(): number {
    const rule = this.restRule();
    return rule === null ? this.state.hero.maxHp : restLine(this.getFloor(), this.state.hero, rule);
  }

  /** How far rest would mend the hero on this spot, and what holds it there (HUD, rest button, bots). */
  public mendHere(): Mend {
    const rule = this.restRule();
    return rule === null ? { upTo: this.state.hero.maxHp, held: null } : mendHere(this.getFloor(), this.state.hero, rule);
  }

  private restHeldText(held: Mend['held']): string {
    return held === 'spent'
      ? '🩹 The fires of this floor have given all the warmth they had. Only a draught, a meal or a healer will close the rest.'
      : '🩹 Some wounds won’t close by torchlight alone. Rest beside a lit sconce or a hearth, or drink something.';
  }

  /**
   * #2597: Wait turn-by-turn until a chosen cooldown/charge resource is ready,
   * interrupting immediately if a hostile appears, hero takes damage, or torch gutters.
   */
  public restUntilReady(target: 'weapon' | 'shield' | 'tempo' | 'any' = 'any', maxTurns = 40): number {
    if (this.state.status !== 'playing') return 0;
    const hero = this.state.hero;
    const isReady = (): boolean => {
      const weaponReady = hero.maxWeaponCharges <= 0 || hero.weaponCharges >= hero.maxWeaponCharges;
      const shieldReady = hero.maxShield <= 0 || hero.shield >= hero.maxShield;
      const tempoReady = (hero.tempoReadyAt ?? 0) <= this.state.turn;
      if (target === 'weapon') return weaponReady;
      if (target === 'shield') return shieldReady;
      if (target === 'tempo') return tempoReady;
      return weaponReady && shieldReady && tempoReady;
    };
    if (isReady()) {
      this.addLog('Your abilities are already ready.', 'info');
      return 0;
    }
    if (isGuttering(hero)) {
      this.addLog('Your torch is guttering — refuel oil before waiting.', 'info');
      return 0;
    }
    if (this.getVisibleEnemies().some((e) => !e.isAlly)) {
      this.addLog('Cannot wait until ready with an enemy in sight.', 'info');
      return 0;
    }
    let waited = 0;
    while (
      waited < maxTurns &&
      this.state.status === 'playing' &&
      !isReady() &&
      !isGuttering(hero) &&
      !this.getVisibleEnemies().some((e) => !e.isAlly)
    ) {
      const hpBefore = hero.hp;
      const mindBefore = sanityTier(sanityOf(hero));
      this.finishHeroAction(1);
      waited++;
      if (hero.hp < hpBefore || sanityTier(sanityOf(hero)) > mindBefore) break;
    }
    if (waited > 0) {
      this.addLog(
        isReady()
          ? `Waited ${waited} turn${waited === 1 ? '' : 's'} — abilities ready.`
          : `Wait interrupted after ${waited} turn${waited === 1 ? '' : 's'}.`,
        'info',
      );
    }
    return waited;
  }

  /** Shut or ajar doors beside the hero that can be eased open a crack, or pushed to (#2599). */
  public getAjarDoors(): { x: number; y: number }[] {
    const { x, y } = this.state.hero;
    return doorsToCrack(this.getFloor(), x, y);
  }

  /** #2599: ease a shut door ajar, or push an ajar one to. Shots pass the gap; sight only straight through it. */
  public toggleDoorAjar(x: number, y: number): boolean {
    if (this.state.status !== 'playing') return false;
    if (!crackDoor(this.getFloor(), this.state.hero, x, y, this.events, (t) => this.addLog(`🚪 You ${t}`, 'info'))) return false;
    this.recomputeFOV();
    this.finishHeroAction(1);
    return true;
  }

  /** #2593: spend a turn setting your feet toward the nearest foe; the next blow from that side lands softer. */
  public brace(): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const near = braceAgainst(this.getFloor(), hero, this.getVisibleEnemies()
      .filter((e) => e.hp > 0 && !e.isAlly)
      .sort((a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - chebyshev(b.x, b.y, hero.x, hero.y))[0]);
    if (!near) {
      this.addLog('Nothing in sight to brace against.', 'info');
      return false;
    }
    hero.momentum = 0;
    if (hero.maxShield > 0) hero.shieldUp = true;
    braceHero(hero, near.x, near.y);
    this.addLog(`▣ You set your feet toward ${near.name}: its next blow lands softer.`, 'info');
    this.finishHeroAction(1);
    return true;
  }

  /** #2603, #2604: answer the preparation on offer ('' turns it down). Free. */
  public choosePrep(choice: string): boolean {
    if (this.state.status !== 'playing') return false;
    const ok = takePrep(
      {
        floor: this.getFloor(),
        hero: this.state.hero,
        allocId: () => this.allocId(),
        giveItem: (it) => this.addItemToInventory(it),
        log: (t, tone) => this.addLog(t, tone),
      },
      choice
    );
    if (!ok) return false;
    this.recomputeFOV(); // oil, or a wider flame: seen by at once, though no turn passes
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /**
   * Intentional Chasm Jump: drops the hero to depth + 1 for 35% max HP damage + Bleeding.
   */
  public fallIntoChasm(): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    if (floor.depth >= this.state.config.maxDepth) {
      this.addLog('You peer into the bottomless abyss — there is nowhere below to fall.', 'info');
      return false;
    }
    const nextDepth = floor.depth + 1;
    const firstVisit = !this.state.floors[nextDepth];
    if (firstVisit) {
      const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${nextDepth}`)) >>> 0;
      const generated = generateFloor(nextDepth, nextSeed, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth, false, 1, this.state.config.unlockedEncounters ?? [], { cast: this.state.config.seed, lessons: !this.state.config.knowsGenre });
      this.applyChallengesToFloor(generated);
      this.applyPityToFloor(generated);
      this.settleMeeting(generated);
      this.state.floors[nextDepth] = generated;
    }
    const hero = this.state.hero;
    this.setCurrentDepth(nextDepth);
    const nextFloor = this.state.floors[nextDepth];
    // #2622: a fall lands away from any stairs, so the way back has to be found
    const landing = this.fallLanding(nextFloor);
    hero.x = landing.x;
    hero.y = landing.y;
    hero.deepestFloor = Math.max(hero.deepestFloor, nextDepth);
    this.initSchedulerForFloor(nextFloor);

    const fallDmg = Math.max(4, Math.round(hero.maxHp * 0.35));
    this.damageHero(fallDmg, 'chasm fall');
    if (this.state.status === 'playing') {
      applyStatus(hero.statuses, 'bleeding', 4, 2, 'chasm fall');
      this.addLog(`You plummet into Floor ${nextDepth}, taking ${fallDmg} fall damage and bleeding!`, 'danger');
    }
    this.recomputeFOV();
    this.syncMeta();
    this.events.emit({ type: 'floor_changed', depth: nextDepth });
    if (firstVisit && !isSideRun(this.state.config)) onNewDepth(hero, nextDepth, this.state.config.maxDepth, (t, tone) => this.addLog(t, tone));
    this.announcePity();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** #2622: an open tile well away from the floor's stairs, the same one every time for the same floor. */
  private fallLanding(floor: DungeonFloor): { x: number; y: number } {
    const taken = new Set(floor.enemies.filter((e) => e.hp > 0).map((e) => `${e.x},${e.y}`));
    const spots = floor.rooms
      .filter((r) => r.kind === 'standard')
      .map((r) => ({ x: r.x + Math.floor(r.w / 2), y: r.y + Math.floor(r.h / 2) }))
      .filter((p) => getTile(floor, p.x, p.y)?.type === TileType.Floor && !taken.has(`${p.x},${p.y}`))
      .filter((p) => findPath(floor, floor.entrance.x, floor.entrance.y, p.x, p.y).length >= 10 && findPath(floor, p.x, p.y, floor.exit.x, floor.exit.y).length >= 6);
    return spots.length ? spots[hashSeed(`fall|${floor.seed}`) % spots.length] : floor.entrance;
  }

  /** #2622: what a jump gives up, from what the hero has actually seen. */
  public previewFall(): string {
    return previewFall(this.getFloor());
  }

  /**
   * Structured tile & entity inspection for HUD hover tooltips and Examine mode.
   */
  public inspectTile(x: number, y: number): {
    title: string;
    detail: string;
    willSurprise?: boolean;
    enemyId?: string;
    enemyHp?: number;
    enemyMaxHp?: number;
    enemyDmgMin?: number;
    enemyDmgMax?: number;
    enemyArmor?: number;
    enemyXp?: number;
    enemyState?: string;
    /** Set for a creature on your side: turns until it turns on you or fades. */
    allyTurns?: number;
    enemyIntent?: string;
    /** What it is good and bad at noticing (senses.ts). */
    enemySenses?: string;
    /** The ground beside it would finish the job: where a kick sends it (combatTactics.ts). */
    enemyKick?: string;
    enemyTactical?: 'windup' | 'recover';
    /** Round 2: the foe's signature move and how to beat it. */
    enemyMove?: string;
    enemyMoment?: string;
    enemyMomentActive?: boolean;
    enemyStatuses?: { kind: string; turns: number }[];
    enemyPumpedUp?: number;
    isBoss?: boolean;
    isElite?: boolean;
    eliteAffix?: string;
    enemyShield?: number;
    enemyMaxShield?: number;
    hitChance?: number;
    threat?: ThreatRating;
    enemyTrigger?: string;
    groundCompare?: GroundCompare | null;
  } | null {
    const floor = this.getFloor();
    const cell = getTile(floor, x, y);
    if (!cell || !cell.explored) return null;

    const delveInfo = describeInscription(floor, x, y) ?? describeVault(floor, x, y) ?? describeDelveTile(floor, x, y);
    if (delveInfo && !(cell.visible && this.getEnemyAt(x, y))) return delveInfo;

    if (cell.visible) {
      const enemy = this.getEnemyAt(x, y);
      if (enemy) {
        const hitInfo = computeHitChance(floor, this.state.hero, enemy);
        return {
          title: `${enemy.name}${enemy.isBoss ? ' (BOSS)' : ''}`,
          detail: enemy.description,
          willSurprise: hitInfo.surprise && !enemy.isAlly,
          hitChance: hitInfo.percent,
          threat: enemy.isAlly ? undefined : estimateThreat(floor, this.state.hero, enemy),
          enemyId: enemy.id,
          enemyHp: enemy.hp,
          enemyMaxHp: enemy.maxHp,
          enemyDmgMin: enemy.minDmg,
          enemyDmgMax: enemy.maxDmg,
          enemyArmor: enemy.dr,
          enemyXp: enemy.exp,
          enemyState: enemy.pumpedUp > 0 ? 'CHARGING!' : enemy.aiState,
          allyTurns: enemy.isAlly ? enemy.allyTurnsLeft ?? 0 : undefined,
          enemyIntent: getEnemyIntentLabel(enemy, floor, this.state.hero),
          enemySenses: enemy.isAlly || enemy.isBoss ? undefined : [sensesLine(enemy.kind), hazardLine(enemy.kind), doorLine(enemy.kind)].filter(Boolean).join(', ') || undefined,
          enemyKick: (() => {
            const k = enemy.isAlly ? null : kickSetup(floor, this.state.hero, enemy);
            return k ? (k.now ? `Kick it now: ${k.label}.` : `Get round to its other side and kick it ${k.label}.`) : undefined;
          })(),
          enemyTactical: (() => { const kind = getEnemyIntent(enemy, floor, this.state.hero).kind; return kind === 'windup' || kind === 'recover' ? kind : undefined; })(),
          enemyMove: (() => {
            const mv = enemy.isAlly ? undefined : foeMoveInfo(enemy.kind);
            return mv && mv.counter ? `${mv.icon} ${mv.name}: ${mv.text} ${mv.counter}` : undefined;
          })(),
          ...(() => {
            if (enemy.isAlly || this.state.hero.maxWeaponCharges <= 0) return {};
            const m = weaponArtMoment(floor, this.state.hero, enemy, { surprise: hitInfo.surprise });
            return { enemyMoment: m.reason, enemyMomentActive: m.active };
          })(),
          enemyTrigger: enemy.isAlly ? undefined : describeEnemyTrigger(enemy) ?? undefined,
          enemyStatuses: enemy.statuses.map((s) => ({ kind: s.kind, turns: s.duration })),
          enemyPumpedUp: enemy.pumpedUp,
          isBoss: enemy.isBoss,
          isElite: enemy.isElite,
          eliteAffix: enemy.eliteAffix,
          enemyShield: enemy.shield,
          enemyMaxShield: enemy.maxShield,
        };
      }

      // Inspect Shrine / Altar (#2562)
      const shrine = floor.shrines?.find((s) => s.x === x && s.y === y);
      if (shrine) {
        const meta = SHRINE_META[shrine.kind];
        return {
          title: `${meta.icon} ${meta.name}${shrine.used ? ' (Depleted)' : ''}`,
          detail: shrine.used ? 'The runes have faded.' : `${shrine.kind === 'greed' ? `Offer ${greedPrice(floor.depth)} gold` : meta.costLabel} → ${meta.rewardLabel}`,
        };
      }

      // Inspect Explosive / Oil Barrel (#2563)
      const barrel = floor.barrels?.find((b) => b.intact && b.x === x && b.y === y);
      if (barrel) {
        return {
          title: barrel.kind === 'explosive' ? '🧨 Explosive Powder Keg' : '🛢️ Oil Barrel',
          detail:
            barrel.kind === 'explosive'
              ? 'Walk into it to kick it into enemies. A shot, a throw or fire sets it off from afar, in a 3×3 blast that chains to other kegs.'
              : 'Kick it, or hit it from afar, and it spills oil that slows foes. Then light the oil.',
        };
      }

      // Inspect Craft Station (#36)
      const station = floor.stations?.find((s) => s.x === x && s.y === y);
      if (station) {
        const names = { anvil: '🔨 Ancient Anvil', brazier: '🔥 Enchanting Brazier', distillation: '⚗️ Distillation Bench' } as const;
        const details = {
          anvil: 'Single-use forge anvil. Bump or activate to upgrade your equipped weapon or armor (+1).',
          brazier: 'Single-use arcane brazier. Bump or activate to imbue your equipped weapon with an enchantment.',
          distillation: 'Single-use alchemy bench. Bump or activate to distill potions into a potent elixir.',
        } as const;
        return { title: `${names[station.kind]}${station.used ? ' (Spent)' : ''}`, detail: station.used ? 'The station has gone cold.' : details[station.kind] };
      }

      // Inspect Campfire (#38)
      const campfire = floor.campfires?.find((c) => c.x === x && c.y === y);
      if (campfire) {
        const npcNote = campfire.npc && !campfire.npc.traded ? ` ${campfire.npc.name} offers ${campfire.npc.offerItem.name} for ${campfire.npc.price}g.` : '';
        return { title: '🔥 Hearth-Alcove', detail: `Safe resting site: waiting/resting here restores extra HP and torch oil.${npcNote}` };
      }

      // Inspect Weakened Masonry (#37)
      const weakWall = floor.weakWalls?.find((w) => !w.breached && w.x === x && w.y === y);
      if (weakWall) {
        return {
          title: 'Weakened Masonry',
          detail: 'Faint dust trickles from hairline cracks. Explosives, a Miner’s Pickaxe, or earth-shatter magic can breach it.',
        };
      }

      // Inspect unopened chest (with subtle Mimic clue!)
      const chest = floor.chests.find((c) => !c.opened && c.x === x && c.y === y);
      if (chest) {
        return {
          title: chest.locked ? 'Locked Treasure Chest' : 'Treasure Chest',
          detail: chest.isMimic
            ? 'The lid seam looks strangely jagged and seems to rise and fall ever so slightly… Try Searching (F) nearby!'
            : 'A sturdy oak chest bound in iron bands. Step onto it to pry it open.',
        };
      }
    }

    const npc = floor.questNpc;
    if (npc && npc.x === x && npc.y === y) return { title: npc.npcName, detail: 'Step up to them to talk.' };

    const gi = floor.groundItems.find((i) => i.x === x && i.y === y);
    if (gi) {
      return {
        title: this.getDisplayName(gi.item),
        detail: this.isItemIdentified(gi.item) ? gi.item.description : 'Unidentified item on the floor.',
        groundCompare: quickCompareGroundItem(this.state.hero, gi.item, this.evalCtx),
      };
    }

    const tileInfo: Partial<Record<TileType, [string, string]>> = {
      [TileType.Water]: ['Water', 'Extinguishes burning and washes off Caustic Ooze. Amplifies Frost & Lightning: a charge runs through the whole pool, and frost turns it to ice.'],
      [TileType.Lava]: ['Molten Lava', 'Ignites and sears anything without Levitation or Brimstone armor!'],
      [TileType.HighGrass]: ['Tall Grass', 'Hides whatever stands more than two tiles deep in it, grants surprise attacks, and yields Mist Beads or Seeds when trampled.'],
      [TileType.Ice]: ['Ice', `Holds for ${cell.ice ?? 0} more turn${cell.ice === 1 ? '' : 's'}. Carries no charge and puts out no fire. Anyone on it dodges worse, and a kicked foe slides until something stops it. Fire melts it.`],
      [TileType.DoorClosed]: describeLatch(cell) ? ['Latched Door', describeLatch(cell)!] : cell.ajar
        ? ['Door Ajar', 'Shots pass through the gap both ways, but you only see straight through it.']
        : ['Wooden Door', 'Stepping through lures chasing foes into a guaranteed Surprise Attack! Stand beside it to ease it ajar and shoot through the gap.'],
      [TileType.DoorLocked]: ['Locked Iron Door', 'Requires an Iron Key found elsewhere on this floor.'],
      [TileType.Barricade]: ['Wooden Barricade', 'Blocks a hidden vault. Burn it with a Potion of Liquid Flame or a Wand of Cinders, blast it, or break it with a mace or greataxe.'],
      [TileType.SealedDoor]: (() => {
        const ch = this.getChallengeAtSeal(x, y);
        const meta = ch ? CHALLENGE_ROOM_META[ch.kind] : null;
        if (!ch || !meta) return ['Rune Seal', 'A glowing seal bars the way.'];
        return ch.accepted
          ? [`${meta.icon} ${meta.name} (sealed)`, 'The seal holds until the champion falls.']
          : [`${meta.icon} ${meta.name}`, `Optional. Risk: ${meta.risk} Reward: ${ch.rewardItem ? this.getDisplayName(ch.rewardItem) : meta.reward} Bump the seal to decide.`];
      })() as [string, string],
      [TileType.Chasm]: ['Deep Chasm', 'Impassable without Levitation — or jump down to drop to the next floor.'],
      [TileType.AlchemyPot]: ['Alchemy Pot', 'Stand adjacent to brew seeds and consumables into potent elixirs.'],
      [TileType.Bookshelf]: ['Dungeon Bookshelf', 'Packed with ancient tomes and scrolls.'],
      [TileType.IronBars]: ['Iron Bars', 'Blocks movement, but you can see and fire ranged attacks through them.'],
      [TileType.Crystal]: ['Glowing Crystal', 'Luminous cavern mineral formation.'],
      [TileType.PylonInactive]: ['Dormant Pylon', 'Powers the Ironclad Colossus when it becomes supercharged.'],
      [TileType.PylonActive]: ['Supercharged Pylon', 'The Ironclad Colossus is shielded! Attack this glowing pylon to shatter it!'],
      [TileType.TrapRevealed]: ['Revealed Trap', `Active ${cell.trap?.kind.replace('_', ' ') ?? ''} trap. Avoid or trigger by throwing an item.`],
      [TileType.StairsDown]:
        floor.branchStairs && floor.branchStairs.x === x && floor.branchStairs.y === y
          ? [`🌀 ${floor.branchStairs.name}`, 'Optional 2-floor side-branch: higher risk and a guaranteed relic reward before rejoining the main path.']
          : floor.perilousStairs && floor.perilousStairs.x === x && floor.perilousStairs.y === y
            ? floor.regionExit
              ? ['Collapsed Shaft', 'The short way out of this region: a twisted floor with an elite, but the way through it is plain to see.']
              : ['☠️ Perilous Stairs', 'A harder way down: the next floor gets a twist and an elite, and hides an Upgrade Scroll.']
            : floor.regionExit
              ? ['Supply Gallery', 'The long way out of this region: an ordinary floor with extra food and lamp oil on it.']
              : ['Stairs Down', 'Descend deeper into the dungeon.'],
      [TileType.StairsUp]: ['Stairs Up', 'Ascend to the previous floor.'],
      [TileType.DoorOpen]: ['Open Door', 'Stands open. Foes can see and shoot through it.'],
      [TileType.BossExitLocked]: ['Sealed Way Down', 'It opens when the guardian of this floor falls.'],
      [TileType.Crate]: ['Wooden Crate', 'Cover against shots. A heavy blow smashes it.'],
      [TileType.Pillar]: ['Stone Pillar', 'Cover against shots. A heavy blow cracks it to rubble.'],
      [TileType.Brazier]: ['Standing Brazier', 'A heavy blow topples it, and the burning oil spreads.'],
      [TileType.Mirror]: ['Mirror Pillar', 'Polished to a shine: beams bounce off it around the corner.'],
      [TileType.PuffShroom]: ['Puff-Shroom', 'Stepping on it bursts a cloud of spores that dims your light.'],
      [TileType.Ledge]: ['Raised Ledge', 'A foe shoved off it takes a fall.'],
      [TileType.Basin]: ['Sunken Basin', 'A foe shoved into it is stuck for a couple of turns.'],
    };

    const now = cell.visible ? describeGround(cell) : null;
    if (now) return now;
    const info = tileInfo[cell.type];
    if (!info) return null;
    return { title: info[0], detail: info[1] };
  }

  /**
   * Passive spotting (#2585 item 2): every step, each hidden door or trap next to the hero has a chance to be
   * noticed (scouting classes and sneaking notice more), so walking a room finds most secrets without pressing Search.
   */
  private passiveSpot(): void {
    const hero = this.state.hero;
    const floor = this.getFloor();
    const scout = hero.heroClass === 'rogue' || hero.heroClass === 'huntress';
    const chance = (scout ? 0.3 : 0.15) + (hero.sneaking ? 0.1 : 0);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cell = getTile(floor, hero.x + dx, hero.y + dy);
        if (!cell || (cell.type !== TileType.DoorSecret && cell.type !== TileType.TrapHidden)) continue;
        if (this.rng.next() >= chance) continue;
        cell.explored = true;
        if (cell.type === TileType.DoorSecret) {
          cell.type = TileType.DoorClosed;
          this.addLog('👁️ You notice a draught: a secret door!', 'positive');
          fireGear(this.gearCtx(), hero, 'discover');
        } else {
          cell.type = TileType.TrapRevealed;
          this.addLog(`👁️ You notice a hidden ${cell.trap?.kind.replace(/_/g, ' ') ?? ''} trap underfoot.`, 'positive');
        }
        this.events.emit({ type: 'search_pulse', x: hero.x + dx, y: hero.y + dy, found: 1 });
      }
    }
  }

  /**
   * Active search (#2585 item 2): a careful sweep over up to 4 turns whose radius grows by one each turn
   * (1 → 4 tiles); each turn costs time and food as usual. Stops early once something is found or a foe shows up.
   */
  public searchArea(): boolean {
    if (this.state.status !== 'playing') return false;
    const startDepth = this.state.currentDepth;
    let total = 0;
    for (let r = 1; r <= 4; r++) {
      if (this.state.status !== 'playing' || this.state.currentDepth !== startDepth) break;
      const found = this.searchSweep(r);
      total += found;
      this.finishHeroAction(1);
      if (found > 0 || this.getVisibleEnemies().length > 0) break;
    }
    if (total === 0) {
      this.addLog('You search your surroundings carefully, but find nothing hidden.', 'info');
    }
    return true;
  }

  /** One ring of the search: everything hidden within `radius` is found. Returns how many. */
  private searchSweep(radius: number): number {
    const floor = this.getFloor();
    const { x, y } = this.state.hero;
    let found = 0;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const cell = getTile(floor, x + dx, y + dy);
        if (!cell) continue;
        if (cell.type === TileType.DoorSecret) {
          cell.type = TileType.DoorClosed;
          cell.explored = true;
          found++;
          this.addLog('You discovered a secret door!', 'positive');
          fireGear(this.gearCtx(), this.state.hero, 'discover');
        } else if (cell.type === TileType.TrapHidden) {
          cell.type = TileType.TrapRevealed;
          cell.explored = true;
          found++;
          this.addLog(`You spotted a hidden ${cell.trap?.kind.replace('_', ' ')} trap!`, 'positive');
        }
        // Searching near a Mimic chest reveals & wakes it safely without getting bitten!
        const mimicChest = floor.chests.find((c) => !c.opened && c.isMimic && c.x === x + dx && c.y === y + dy);
        if (mimicChest) {
          mimicChest.opened = true;
          const mimic = createScaledMimic(this.allocId(), mimicChest.x, mimicChest.y, floor.depth, this.state.config.difficulty);
          mimic.carriedItems = [...mimicChest.items];
          mimicChest.items = [];
          floor.enemies.push(mimic);
          this.scheduler.add(mimic.id, this.state.time + 1);
          found++;
          this.addLog('You spotted teeth along the chest seam and exposed a Mimic safely!', 'positive');
        }
        // #25: Searching near a disguised crate or shrine mimic reveals & wakes it safely
        const dIdx = floor.mimicDisguises?.findIndex((m) => m.x === x + dx && m.y === y + dy) ?? -1;
        if (dIdx !== -1 && floor.mimicDisguises) {
          const disguise = floor.mimicDisguises.splice(dIdx, 1)[0];
          cell.type = TileType.Floor;
          const mimic = createScaledMimic(this.allocId(), disguise.x, disguise.y, floor.depth, this.state.config.difficulty);
          mimic.name = 'Supply Crate Mimic';
          floor.enemies.push(mimic);
          this.scheduler.add(mimic.id, this.state.time + 1);
          found++;
          this.addLog('You notice the supply crate breathing and expose a Mimic safely!', 'positive');
        }
        const mimicShrine = floor.shrines?.find((s) => !s.used && s.isMimic && s.x === x + dx && s.y === y + dy);
        if (mimicShrine) {
          mimicShrine.used = true;
          const spot = adjacentOpenTile(floor, mimicShrine.x, mimicShrine.y, new Set([this.state.hero.y * floor.width + this.state.hero.x])) ?? { x: mimicShrine.x, y: mimicShrine.y };
          const mimic = createScaledMimic(this.allocId(), spot.x, spot.y, floor.depth, this.state.config.difficulty);
          mimic.name = 'Shrine Mimic';
          floor.enemies.push(mimic);
          this.scheduler.add(mimic.id, this.state.time + 1);
          found++;
          this.addLog('You notice the shrine pulsing like flesh and expose a Shrine Mimic safely!', 'positive');
        }
      }
    }

    this.events.emit({ type: 'search_pulse', x, y, found });
    return found;
  }

  private floorSeed(depth: number): number {
    return (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${depth}`)) >>> 0;
  }

  private generateNext(depth: number, perilous: boolean): DungeonFloor {
    const cfg = this.state.config;
    return generateFloor(depth, this.floorSeed(depth), cfg.difficulty, () => this.allocId(), cfg.maxDepth, perilous, 1, cfg.unlockedEncounters ?? [], { cast: cfg.seed, lessons: !cfg.knowsGenre });
  }

  /** The floor below, made before the stairs are taken (prepareNextFloor), and the entity number after it. */
  private aheadFloor: { key: string; floor: DungeonFloor; nextEntityId: number } | null = null;

  /** Everything a floor is made from. The same key makes the same floor, down to the ids of what lies on it. */
  private aheadKey(depth: number, perilous: boolean, firstId: number): string {
    const cfg = this.state.config;
    return JSON.stringify([depth, perilous, firstId, cfg.seed, cfg.difficulty, cfg.maxDepth, cfg.unlockedEncounters, cfg.knowsGenre]);
  }

  private takeAheadFloor(depth: number, perilous: boolean): DungeonFloor | null {
    const ahead = this.aheadFloor;
    this.aheadFloor = null;
    if (!ahead || ahead.key !== this.aheadKey(depth, perilous, this.state.nextEntityId)) return null;
    this.state.nextEntityId = ahead.nextEntityId;
    return ahead.floor;
  }

  /**
   * Make the floor below while the hero stands near stairs that lead to it. That takes up to a tenth of a second, a
   * third of the wait on the stairs. It changes nothing in the run: if anything the floor depends on is different when
   * the stairs are taken, it is thrown away and made again. True when it had work to do.
   */
  public prepareNextFloor(): boolean {
    const floor = this.getFloor();
    const { hero, config, floors } = this.state;
    const depth = floor.depth + 1;
    if (this.state.status !== 'playing' || floor.branch || depth > config.maxDepth || floors[depth]) return false;
    const near = 5;
    let stairs: { x: number; y: number } | null = null;
    let best = near + 1;
    for (let y = hero.y - near; y <= hero.y + near; y++) {
      for (let x = hero.x - near; x <= hero.x + near; x++) {
        const cell = getTile(floor, x, y);
        if (cell?.type !== TileType.StairsDown || !cell.explored) continue;
        const far = Math.max(Math.abs(x - hero.x), Math.abs(y - hero.y));
        if (far < best) { best = far; stairs = { x, y }; }
      }
    }
    const at = (p?: { x: number; y: number }) => !!p && !!stairs && p.x === stairs.x && p.y === stairs.y;
    if (!stairs || at(floor.branchStairs)) return false;
    const perilous = at(floor.perilousStairs);
    // a bounty met by leaving pays with an item, before the floor below is made
    const before = this.state.nextEntityId;
    const firstId = before + (this.bountyOnLeaving() === 'done' ? 1 : 0);
    const key = this.aheadKey(depth, perilous, firstId);
    if (this.aheadFloor?.key === key) return false;
    this.state.nextEntityId = firstId;
    const made = this.generateNext(depth, perilous);
    this.aheadFloor = { key, floor: made, nextEntityId: this.state.nextEntityId };
    this.state.nextEntityId = before;
    return true;
  }

  public useStairs(): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const hero = this.state.hero;
    const cell = getTile(floor, hero.x, hero.y);
    if (!cell) return false;

    if (cell.type === TileType.StairsDown) {
      if (this.state.config.scenario === 'one_ember' && floor.depth >= ONE_EMBER.goalDepth) {
        this.state.status = 'victory';
        this.addLog(`🏆 Out, with ${Math.ceil(torchFuel(hero))} oil to spare.`, 'boss');
        this.syncMeta();
        this.events.emit({ type: 'state_updated' });
        return true;
      }
      if (floor.depth >= this.state.config.maxDepth) {
        if (floor.depth % 5 === 0 && !floor.bossDefeated) {
          this.addLog('Defeat the floor boss before descending further!', 'boss');
          return false;
        }
        this.addLog('You conquered the dungeon depths!', 'boss');
        this.conclude('leave');
        return true;
      }

      // #40 Branching mid-run sub-depths: entering branch or progressing through branch -> rejoining main path
      const takingBranch = floor.branchStairs && floor.branchStairs.x === hero.x && floor.branchStairs.y === hero.y;
      if (takingBranch && floor.branchStairs) {
        const b = floor.branchStairs;
        const branchKey = 1000 + floor.depth * 10 + 1;
        if (!this.state.floors[branchKey]) {
          const bSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`branch-${b.branchId}-1`)) >>> 0;
          this.state.floors[branchKey] = generateBranchFloor(floor.depth, 1, b.branchId, b.name, bSeed, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth);
        }
        this.setCurrentDepth(branchKey);
        const nextFloor = this.state.floors[branchKey];
        hero.x = nextFloor.entrance.x;
        hero.y = nextFloor.entrance.y;
        this.recalcHeroDerived();
        this.initSchedulerForFloor(nextFloor);
        this.recomputeFOV();
        this.addLog(`🌀 You descend into ${b.name} — Sub-Depth 1/2 (high risk, relic awaits below).`, 'boss');
        this.events.emit({ type: 'floor_changed', depth: branchKey });
        this.events.emit({ type: 'state_updated' });
        return true;
      }

      if (floor.branch?.subFloor === 1) {
        const b = floor.branch;
        const branchKey = 1000 + b.entryDepth * 10 + 2;
        if (!this.state.floors[branchKey]) {
          const bSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`branch-${b.branchId}-2`)) >>> 0;
          this.state.floors[branchKey] = generateBranchFloor(b.entryDepth, 2, b.branchId, b.name, bSeed, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth);
        }
        this.setCurrentDepth(branchKey);
        const nextFloor = this.state.floors[branchKey];
        hero.x = nextFloor.entrance.x;
        hero.y = nextFloor.entrance.y;
        this.recalcHeroDerived();
        this.initSchedulerForFloor(nextFloor);
        this.recomputeFOV();
        this.addLog(`🌀 You descend deeper into ${b.name} — Sub-Depth 2/2. A relic pedestal gleams ahead!`, 'boss');
        this.events.emit({ type: 'floor_changed', depth: branchKey });
        this.events.emit({ type: 'state_updated' });
        return true;
      }

      const nextDepth = floor.branch?.subFloor === 2 ? floor.branch.returnDepth : floor.depth + 1;
      this.updateBounty(true);
      this.updateAbyssalContract(true);
      if (torchFuel(hero) > 0 && torchFuel(hero) <= TORCH_LOW) {
        this.addLog('⚠️ Your torch is low on oil — once it gutters out, the dark starts to wear on you!', 'danger');
      }
      const perilous = !!floor.perilousStairs && floor.perilousStairs.x === hero.x && floor.perilousStairs.y === hero.y;
      const firstVisit = !this.state.floors[nextDepth];
      let routeLine = '';
      if (firstVisit) {
        const nextSeed = this.floorSeed(nextDepth);
        const generated = this.takeAheadFloor(nextDepth, perilous) ?? this.generateNext(nextDepth, perilous);
        this.applyChallengesToFloor(generated);
        this.applyPityToFloor(generated);
        this.settleMeeting(generated);
        if (perilous) this.makePerilous(generated, !floor.regionExit);
        if (floor.regionExit) routeLine = applyRegionRoute(generated, perilous, nextSeed, () => this.allocId());
        placeLegacy(generated, this.state.config, () => this.allocId());
        this.state.floors[nextDepth] = generated;
        if (!this.state.rush) this.startFloorBounty(generated);
        if (this.state.config.endless && nextDepth > 25) {
          this.state.abyssalContract = rollAbyssalContract(this.state.config.seed, nextDepth, hero, { envKills: this.state.envKills, darkKills: this.state.darkKills });
          this.addLog(`🌀 ${this.state.abyssalContract.name}: ${this.state.abyssalContract.desc}`, 'boss');
        }
      } else if (this.state.bounty && this.state.bounty.depth !== nextDepth) {
        this.state.bounty = null;
      }
      this.setCurrentDepth(nextDepth);
      const nextFloor = this.state.floors[nextDepth];
      hero.x = nextFloor.entrance.x;
      hero.y = nextFloor.entrance.y;
      hero.deepestFloor = Math.max(hero.deepestFloor, nextDepth);
      this.recalcHeroDerived();
      this.initSchedulerForFloor(nextFloor);
      this.recomputeFOV();
      const nextRegion = getRegionForDepth(nextDepth);
      const rMeta = REGION_META[nextRegion];
      this.addLog(`You descend to ${nextDepth > 25 ? `Abyssal ${rMeta.name}` : rMeta.name} — Floor ${nextDepth}.`, nextDepth % 5 === 0 ? 'boss' : 'system');
      if (routeLine) {
        this.addLog(routeLine, 'info');
      } else if (perilous && nextFloor.perilous) {
        this.addLog('☠️ You took the perilous way down: an elite stalks this floor, and an Upgrade Scroll waits at its far end.', 'boss');
      }
      if (nextFloor.modifier) {
        const mMeta = FLOOR_MODIFIER_META[nextFloor.modifier];
        this.addLog(`${mMeta.icon} Floor Twist — ${mMeta.name}: ${mMeta.desc}`, 'boss');
      }
      if (nextFloor.secondaryModifier) {
        const sMeta = FLOOR_MODIFIER_META[nextFloor.secondaryModifier];
        this.addLog(`🌀 Abyssal Convergence — ${sMeta.name}: ${sMeta.desc}`, 'boss');
      }
      if (nextFloor.abyssalEchoTrait) {
        const tr = ABYSSAL_ECHO_TRAITS[nextFloor.abyssalEchoTrait];
        this.addLog(`${tr.icon} Guardian Echo Mutation — ${tr.name}: ${tr.desc}`, 'boss');
      }
      const forkLine = describeForks(this.getDescents());
      if (forkLine) this.addLog(forkLine, 'info');
      const call = firstVisit ? rescueCall(nextFloor, hero) : null;
      if (call) this.addLog(call, 'danger');
      if (nextDepth % 5 === 0) {
        this.addLog('An ominous presence guards the chamber ahead...', 'boss');
      } else {
        // one voice on arrival: what the floor asks, or else the guardian further down
        const asks = firstVisit && !this.state.config.bossRush ? askFloor(nextFloor, this.state.floors[nextDepth - 1]?.heart?.kind, hero) : null;
        const cue = asks ?? approachCue(nextDepth, this.state.config.maxDepth);
        if (cue) this.addLog(cue, asks ? 'loot' : 'info');
      }
      if (firstVisit && !this.state.config.bossRush && !isSideRun(this.state.config)) onNewDepth(hero, nextDepth, this.state.config.maxDepth, (t, tone) => this.addLog(t, tone));
      this.syncMeta();
      this.events.emit({ type: 'floor_changed', depth: nextDepth });
      this.announcePity();
      if (!this.state.visitedRegions) this.state.visitedRegions = ['sewers'];
      const endlessBoundary = nextDepth > 25 && firstVisit && nextRegion !== getRegionForDepth(nextDepth - 1);
      if (!this.state.visitedRegions.includes(nextRegion) || endlessBoundary) {
        if (!this.state.visitedRegions.includes(nextRegion)) this.state.visitedRegions.push(nextRegion);
        this.events.emit({
          type: 'region_enter',
          region: nextRegion,
          depth: nextDepth,
          title: `${nextDepth > 25 ? `Abyssal ${rMeta.name}` : rMeta.name} — Floor ${nextDepth}`,
          subtitle: nextFloor.modifier ? `${FLOOR_MODIFIER_META[nextFloor.modifier].icon} ${FLOOR_MODIFIER_META[nextFloor.modifier].name}` : REGION_ARRIVAL_SUBTITLE[nextRegion],
          chapter: true,
        });
        if (canReturnHeart(this.state.config.maxDepth) && !this.state.config.endless && !this.state.config.bossRush) {
          const whisper = leanWhisper(this.state, this.state.visitedRegions.length - 1);
          if (whisper) this.addLog(whisper, 'info');
        }
      }
      this.events.emit({ type: 'state_updated' });
      return true;
    }

    if (cell.type === TileType.StairsUp) {
      if (floor.depth <= 1) {
        if (this.state.hasAmulet && this.state.ascending) {
          this.addLog('You emerge into the daylight with the Crown of the Shattered Heart in your arms.', 'boss');
          this.conclude('leave');
          return true;
        }
        this.addLog('There is no turning back without the Crown of the Shattered Heart.', 'info');
        return false;
      }
      const prevDepth = floor.depth - 1;
      if (!this.state.floors[prevDepth]) {
        const prevSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${prevDepth}`)) >>> 0;
        this.state.floors[prevDepth] = generateFloor(prevDepth, prevSeed, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth, false, 1, this.state.config.unlockedEncounters ?? [], { cast: this.state.config.seed, lessons: !this.state.config.knowsGenre });
      }
      this.setCurrentDepth(prevDepth);
      const prevFloor = this.state.floors[prevDepth];
      hero.x = prevFloor.exit.x;
      hero.y = prevFloor.exit.y;
      if (this.state.ascending) this.triggerAscentPursuit(prevFloor);
      this.initSchedulerForFloor(prevFloor);
      this.recomputeFOV();
      const rMeta = REGION_META[getRegionForDepth(prevDepth)];
      this.addLog(`You ascend to ${rMeta.name} — Floor ${prevDepth}.`, this.state.ascending ? 'boss' : 'system');
      this.syncMeta();
      this.events.emit({ type: 'floor_changed', depth: prevDepth });
      this.events.emit({ type: 'state_updated' });
      return true;
    }

    return false;
  }

  public drinkDewVial(): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    if (hero.dewVial <= 0) {
      this.addLog('Your Mist Flask is empty.', 'info');
      return false;
    }
    if (hero.hp >= hero.maxHp) {
      this.addLog('You are already at full health.', 'info');
      return false;
    }
    const perDrop = Math.max(2, Math.round(hero.maxHp * 0.08));
    const needed = Math.ceil((hero.maxHp - hero.hp) / perDrop);
    const used = Math.min(hero.dewVial, needed);
    const healed = Math.min(hero.maxHp - hero.hp, used * perDrop);
    hero.dewVial -= used;
    hero.hp += healed;
    this.events.emit({ type: 'heal', targetId: hero.id, amount: healed, x: hero.x, y: hero.y });
    this.addLog(`You drink ${used} mist bead${used > 1 ? 's' : ''} and recover ${healed} HP.`, 'positive');
    this.finishHeroAction(1);
    return true;
  }

  /** Put a carried item on, in `slot` when one is named (two rings and two trinkets have a choice). */
  public equipItem(itemId: string, slot?: WornSlot): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const item = hero.inventory.find((i) => i.id === itemId);
    if (!item) return false;

    const res = putOn(hero, itemId, slot, (old) => this.addItemToInventory(old));
    if (!res.ok) {
      if (res.why === 'cursed') {
        this.addLog(`You cannot remove your cursed ${this.getDisplayName(res.held)}!`, 'danger');
        this.events.emit({ type: 'state_updated' });
      }
      return false;
    }
    if (res.sigil) this.addLog('You transfer your Aegis Sigil onto the new armor.', 'positive');
    if (item.category === 'ring' && !item.cursed && !item.identified) {
      this.recordPartialClue(item.templateId, 'Uncursed — wearing reveals effect');
    }
    if (item.cursed) {
      this.addLog(`A chill grips you — ${this.getDisplayName(item)} is cursed!`, 'danger');
    } else {
      this.addLog(`Equipped ${this.getDisplayName(item)}.`, 'info');
    }

    this.recalcHeroDerived();
    this.finishHeroAction(1);
    return true;
  }

  public unequipSlot(slot: WornSlot): boolean {
    if (this.state.status !== 'playing') return false;
    const res = takeOff(this.state.hero, slot);
    if (!res.ok) {
      if (res.why === 'cursed') {
        this.addLog(`You cannot unequip a cursed item! Use a Scroll of Remove Curse.`, 'danger');
        this.events.emit({ type: 'state_updated' });
      }
      return false;
    }
    this.addLog(`Unequipped ${this.getDisplayName(res.item)}.`, 'info');
    this.recalcHeroDerived();
    this.finishHeroAction(1);
    return true;
  }

  /** Put a stack down here. `cache` marks the spot (#2616): it stays on the map and isn't swept up again underfoot. */
  public dropItem(itemId: string, cache = false): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return false;
    if (hero.inventory[idx].locked) {
      this.addLog(`${this.getDisplayName(hero.inventory[idx])} is locked: unlock it to drop it.`, 'info');
      return false;
    }
    const [item] = hero.inventory.splice(idx, 1);
    layDown(this.getFloor(), hero, item, cache, this.getDisplayName(item));
    this.addLog(cache ? `Stashed ${this.getDisplayName(item)}. The spot is on your map.` : `Dropped ${this.getDisplayName(item)}.`, 'info');
    this.finishHeroAction(1);
    return true;
  }

  public useItem(itemId: string, targetItemId?: string): boolean {
    if (this.state.status !== 'playing') return false;
    return this.keepStanceIfRefused(() => this.applyItem(itemId, targetItemId));
  }

  private applyItem(itemId: string, targetItemId?: string): boolean {
    const hero = this.state.hero;
    hero.shieldUp = false; // TODO #2: using an item lowers the shield
    hero.momentum = 0; // TODO #7: using an item ends a run
    // a worn trinket is used where it is; one in the pack goes on first
    const worn = wornItems(hero).find((i) => i.id === itemId && isTrinket(i));
    const item = worn ?? hero.inventory.find((i) => i.id === itemId);
    if (!item) return false;

    if (!worn && slotsFor(item, hero.threeSlots).length) {
      return this.equipItem(itemId);
    }

    // Danger confirm (#2585 item 5): an unknown potion with a foe next to you asks first
    if (this.confirmDangers && item.category === 'potion') {
      const known = item.identified || this.state.identifiedTemplates.includes(item.templateId);
      const foeAdjacent = this.getFloor().enemies.some(
        (e) => !e.isAlly && e.hp > 0 && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) <= 1
      );
      const key = `potion:${item.id}`;
      if (!known && foeAdjacent && this.pendingConfirm !== key) {
        this.pendingConfirm = key;
        this.addLog('⚠️ Drink an unknown potion with a foe right next to you? Use it again to confirm.', 'danger');
        this.events.emit({ type: 'state_updated' });
        return false;
      }
    }
    this.pendingConfirm = null;

    if (RUNE_TEMPLATES.includes(item.templateId)) {
      if (!targetItemId) {
        this.addLog(`Select a weapon or armor to socket ${this.getDisplayName(item)} into.`, 'info');
        return false;
      }
      return this.socketRuneOnItem(item.id, targetItemId);
    }

    if (item.templateId === 'awakening_spark') {
      const target = targetItemId
        ? ownItem(hero, targetItemId)
        : hero.equipment.weapon ?? hero.equipment.armor;
      if (!target || (target.category !== 'weapon' && target.category !== 'armor' && target.category !== 'ring')) {
        this.addLog('Select a weapon, armor, or ring to awaken with the Mythic Spark.', 'info');
        return false;
      }
      const cap = awakeningCap(Boolean(this.state.config.endless));
      const cur = target.awakened ?? 0;
      if (cur >= cap) {
        this.addLog(`${this.getDisplayName(target)} is already fully awakened (+${cap}/${cap}).`, 'info');
        return false;
      }
      target.awakened = cur + 1;
      target.level += 1;
      this.consumeInventoryItem(item.id, 1);
      this.recalcHeroDerived();
      this.events.emit({ type: 'item_upgraded', itemId: target.id, itemName: this.getDisplayName(target), level: target.level, kind: 'upgrade', x: hero.x, y: hero.y });
      this.addLog(`🔥 Mythic Awakening Spark surges into ${this.getDisplayName(target)}! (+${target.awakened}/${cap})`, 'positive');
      this.finishHeroAction(1);
      return true;
    }

    if (item.templateId === 'cloak_of_shadows') {
      return this.activateCloak();
    }

    // Hourglass, Warding Bell, Hearth Horn (shared with co-op: core/actions/items.ts)
    const art = useChargedArtifact(this.getFloor(), hero, item, this.events, (t, tone) => this.addLog(t, tone));
    if (art === 'empty') return false;
    if (art === 'used') {
      this.finishHeroAction(1);
      return true;
    }

    if (item.category === 'fuel') {
      this.consumeInventoryItem(itemId, 1);
      hero.itemsUsed++;
      this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'pour', x: hero.x, y: hero.y, color: item.color });
      pourOil(hero, item, (text, tone) => this.addLog(text, tone), this.hasChallenge('on_diet') ? 0.5 : 1);
      this.recomputeFOV();
      this.finishHeroAction(1);
      return true;
    }

    if (item.category === 'food') {
      this.consumeInventoryItem(itemId, 1);
      hero.itemsUsed++;
      const eatDelay = eatFood(hero, item, this.rng, this.events, (text, tone) => this.addLog(text, tone), this.hasChallenge('on_diet') ? 0.5 : 1);
      this.finishHeroAction(eatDelay);
      return true;
    }

    if (item.category === 'potion') {
      return this.drinkPotion(item);
    }

    if (item.category === 'scroll') {
      return this.readScroll(item, targetItemId);
    }

    if (item.category === 'seed') {
      this.consumeInventoryItem(itemId, 1);
      hero.itemsUsed++;
      eatSeed(this.getFloor(), hero, item.templateId, this.events, (t, tone) => this.addLog(t, tone));
      fireGear(this.gearCtx(), hero, 'sow');
      this.finishHeroAction(1);
      return true;
    }

    return false;
  }

  public throwItem(itemId: string, tx: number, ty: number): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const floor = this.getFloor();
    const item = hero.inventory.find((i) => i.id === itemId);
    if (!item || !inBounds(floor, tx, ty)) return false;
    const ward = wardBetween(floor, hero.x, hero.y, tx, ty);
    if (ward) {
      this.addLog(wardRefusal(ward), 'info');
      return false;
    }

    const line = bresenhamLine(hero.x, hero.y, tx, ty);
    let landX = hero.x;
    let landY = hero.y;
    let hitEnemy: Enemy | undefined;

    for (let i = 1; i < line.length; i++) {
      const pt = line[i];
      const cell = getTile(floor, pt.x, pt.y);
      if (!cell || stopsProjectile(cell)) break;
      landX = pt.x;
      landY = pt.y;
      const e = this.getEnemyAt(pt.x, pt.y);
      if (e) {
        hitEnemy = e;
        break;
      }
    }

    this.events.emit({
      type: 'projectile',
      fromX: hero.x,
      fromY: hero.y,
      toX: landX,
      toY: landY,
      color: this.getItemDisplayColor(item),
    });

    const single = this.takeOneFromInventory(itemId);
    if (!single) return false;
    if (single.category === 'thrown') strikeBarrel(floor, landX, landY, tx, ty);
    this.actedAs = 'cast';
    hero.itemsUsed++;

    // rune stones, the purifying draught and oil (shared with co-op: actions/throws.ts)
    const landing: ThrowCtx = {
      floor, hero, rng: this.rng, events: this.events, who: 'You', whose: 'Your',
      log: (t, tone) => this.addLog(t, tone),
      foeAt: (x, y) => this.getEnemyAt(x, y),
      taken: (x, y) => Boolean(this.getEnemyAt(x, y)),
      hurt: (e, n, source) => this.applyDamageToEnemy(e, n, source, false),
      alertFloor: (x, y) => this.alertFloor(x, y),
    };
    if (single.category === 'potion') this.identifyTemplate(single.templateId);
    if (landSpecial(landing, single, landX, landY)) {
      if (single.templateId.startsWith('oil_flask')) hero.itemsUsed++;
      this.finishHeroAction(1);
      return true;
    }

    // Shattering potions on impact!
    if (single.category === 'potion') {
      if (single.templateId === 'potion_liquid_flame') {
        igniteArea(floor, landX, landY, 1);
        this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#f97316' });
        this.addLog('The Potion of Liquid Flame shatters into roaring fire!', 'combat');
      } else if (single.templateId === 'potion_toxic_gas') {
        releaseGas(floor, landX, landY, 1, 8);
        this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#22c55e' });
        this.addLog('A cloud of lethal toxic gas billows from the shattered flask!', 'combat');
      } else if (single.templateId === 'potion_frost') {
        frostBurst(floor, landX, landY, 1, hero, this.events);
        this.addLog('Freezing mist erupts from the shattered Potion of Frost!', 'combat');
      } else if (!shatterExotic(floor, single.templateId, landX, landY, this.events, (t, tone) => this.addLog(t, tone))) {
        this.addLog(`The ${single.name} shatters harmlessly on the stone floor.`, 'info');
      }
      this.finishHeroAction(1);
      return true;
    }

    // Thrown seeds burst where they land (#2589 item 5): Emberbud ignites, Frostcap freezes, Mirewort poisons,
    // Stonetuber snares; before this the attack seeds only worked on the hero, so nobody used them
    if (single.category === 'seed') {
      const burst = burstSeed(floor, hero, single.templateId, landX, landY, this.events, (t, tone) => this.addLog(t, tone));
      if (burst === null && this.dropThrown(landX, landY, single)) this.addLog(`The ${single.name} lands on the floor.`, 'info');
      if (burst !== null) fireGear(this.gearCtx(), hero, 'sow');
      const near = burst ?? [];
      for (const e of near) {
        e.aiState = 'hunting';
        e.alerted = true;
        e.targetX = hero.x;
        e.targetY = hero.y;
      }
      hero.itemsUsed++;
      this.finishHeroAction(1);
      return true;
    }

    // Tactical throwable: Smoke Bomb (#2582 item 7)
    if (single.templateId === 'smoke_bomb') {
      const lost = burstSmoke(floor, hero, landX, landY, this.events);
      this.addLog(
        `💨 Smoke Bomb bursts! You vanish for ${SMOKE_HIDE_TURNS} turns${lost > 0 ? ` and ${lost === 1 ? 'your pursuer loses' : `${lost} pursuers lose`} the trail` : ''}. Slip away!`,
        'positive'
      );
      hero.itemsUsed++;
      this.finishHeroAction(1);
      return true;
    }

    // Echoes of the Depths: pouches and pots that burst
    const caught = burstPouch(floor, single, landX, landY, this.events, (t, tone) => this.addLog(t, tone), (e, n) => {
      hero.damageDealt += n;
      this.applyDamageToEnemy(e, n, single.name, false);
    });
    if (caught) {
      for (const e of caught) {
        e.aiState = 'hunting';
        e.alerted = true;
        e.targetX = hero.x;
        e.targetY = hero.y;
      }
      this.finishHeroAction(1);
      return true;
    }

    // Thrown weapon hits enemy!
    if (hitEnemy) {
      const surprise = hitEnemy.aiState === 'sleeping' || !hitEnemy.alerted || hasStatus(hero.statuses, 'invisibility');
      const outcome = resolveHeroAttack(hero, hitEnemy, this.rng, {
        surprise,
        thrownItem: single.category === 'thrown' ? single : undefined,
        floor,
      });
      this.events.emit({
        type: 'attack',
        attackerId: hero.id,
        defenderId: hitEnemy.id,
        damage: outcome.damage,
        hit: outcome.hit,
        graze: outcome.graze,
        surprise: outcome.surprise,
        crit: outcome.crit,
        x: hitEnemy.x,
        y: hitEnemy.y,
      });
      if (outcome.hit) {
        const dealt = measured(this.getFloor(), hitEnemy, hero, single, this.shieldBlock(hitEnemy, outcome.damage), (t, tone) => this.addLog(t, tone));
        this.applyDamageToEnemy(hitEnemy, dealt, single.name, false);
        if (!throwRider(landing, single, hitEnemy, outcome.damage)) {
          this.addLog(
            `Your ${single.name} strikes ${hitEnemy.name} for ${dealt} damage${outcome.surprise ? ' (surprise!)' : ''}!`,
            'combat'
          );
        }
        if (HEAVY_THROWS.has(single.templateId) && hitEnemy.hp > 0) {
          this.pushEnemy(hitEnemy, Math.sign(hitEnemy.x - hero.x), Math.sign(hitEnemy.y - hero.y), `Your ${single.name}`);
        }
      } else {
        this.addLog(`Your ${single.name} misses ${hitEnemy.name}.`, 'info');
      }
      // Wake target
      hitEnemy.aiState = 'hunting';
      hitEnemy.targetX = hero.x;
      hitEnemy.targetY = hero.y;
      hitEnemy.alerted = true;
    }

    // Thrown item lands on the floor (reusable!), unless it fell into a chasm or lava
    this.dropThrown(landX, landY, single);
    const cell = getTile(floor, landX, landY);
    if (cell && (cell.type === TileType.TrapHidden || cell.type === TileType.TrapRevealed)) {
      triggerTrap(floor, landX, landY, { isHero: false }, hero, this.rng, this.events, this.makeEnvCallbacks());
    }

    this.finishHeroAction(1);
    return true;
  }

  public brewRecipe(recipeId: string): boolean {
    if (this.state.status !== 'playing') return false;
    if (!this.isNearAlchemyPot()) {
      this.addLog('Stand next to an Alchemy Pot to brew recipes.', 'info');
      return false;
    }
    const recipe = ALCHEMY_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return false;

    // Check ingredients
    const counts: Record<string, number> = {};
    for (const tpl of recipe.ingredients) {
      counts[tpl] = (counts[tpl] ?? 0) + 1;
    }
    for (const [tpl, need] of Object.entries(counts)) {
      const have = this.state.hero.inventory
        .filter((i) => i.templateId === tpl)
        .reduce((sum, i) => sum + i.quantity, 0);
      if (have < need) {
        this.addLog('You lack the required ingredients for that recipe.', 'info');
        return false;
      }
    }

    // Consume ingredients
    for (const [tpl, need] of Object.entries(counts)) {
      let rem = need;
      for (const item of [...this.state.hero.inventory]) {
        if (item.templateId === tpl && rem > 0) {
          const take = Math.min(rem, item.quantity);
          this.consumeInventoryItem(item.id, take);
          rem -= take;
        }
      }
    }

    const brewed = createItemFromTemplate(recipe.resultTemplateId, this.allocId(), {
      quantity: recipe.resultQty,
      identified: true,
    });
    this.identifyTemplate(recipe.resultTemplateId);
    this.addItemToInventory(brewed);
    this.addLog(`Brewed ${brewed.name} in the Alchemy Pot!`, 'positive');
    const pot = potNear(this.getFloor(), this.state.hero.x, this.state.hero.y);
    if (pot) this.events.emit({ type: 'brewed', actorId: this.state.hero.id, ...pot, parts: recipe.ingredients.length, color: brewed.color });
    this.finishHeroAction(1);
    return true;
  }

  /**
   * Buy a ware from the merchant in this room. `itemId` guards against a stale list (a second tap never buys the next
   * thing along); `tradeInId` sells a carried item in the same step, which is how a full pack buys.
   */
  public buyShopItem(index: number, itemId?: string, tradeInId?: string): boolean {
    if (this.state.status !== 'playing' || !this.isInShop()) return false;
    const hero = this.state.hero;
    const res = buyWare(hero, this.getFloor(), index, hero.gold, itemId, tradeInId);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    const { ware, pay, traded } = res.value;
    hero.gold -= pay;
    this.addItemToInventory(ware.item);
    this.addLog(`Purchased ${this.getDisplayName(ware.item)}${ware.item.quantity > 1 ? ` ×${ware.item.quantity}` : ''} for ${ware.price}g${traded ? `, trading in ${this.getDisplayName(traded)}` : ''}.`, 'loot');
    this.afterTrade('buy', pay);
    return true;
  }

  private afterTrade(kind: 'buy' | 'sell' | 'service', gold: number): void {
    const hero = this.state.hero;
    this.recomputeFOV(); // no turn passes, and a filled lamp shows more of the room at once
    this.events.emit({ type: 'transaction', kind, gold, x: hero.x, y: hero.y, actorId: hero.id });
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  private serviceCtx(): ServiceCtx {
    return { ...this.consumeCtx(), peekNext: () => this.peekNextFloor() };
  }

  /** The next floor exactly as the stairs would make it, for a scouting report. Nothing is kept. */
  private peekNextFloor(): DungeonFloor | null {
    const cfg = this.state.config;
    const depth = this.state.currentDepth + 1;
    if (depth > cfg.maxDepth || this.getFloor().branch) return null;
    if (this.state.floors[depth]) return this.state.floors[depth];
    let n = 0;
    const seed = (hashSeed(cfg.seed) ^ hashSeed(`floor-${depth}`)) >>> 0;
    return generateFloor(depth, seed, cfg.difficulty, () => `peek_${n++}`, cfg.maxDepth, false, 1, cfg.unlockedEncounters ?? [], { cast: cfg.seed, lessons: !cfg.knowsGenre });
  }

  /** What the merchant here will do for gold, with prices (empty away from a shop). */
  public getShopServices(): ServiceOffer[] {
    if (!this.isInShop()) return [];
    return serviceOffers(this.state.hero, this.getFloor(), (i) => this.isItemIdentified(i));
  }

  /** Pay the merchant for a service. The request carries the price the player saw; a changed price is refused. */
  public useShopService(req: ServiceRequest): boolean {
    if (this.state.status !== 'playing' || !this.isInShop()) return false;
    const hero = this.state.hero;
    const res = performService(this.serviceCtx(), this.getFloor(), hero.gold, req);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    hero.gold -= res.value.paid;
    if (res.value.upgraded) bumpRunCounter(this.state, 'upgrades');
    this.afterTrade('service', res.value.paid);
    return true;
  }

  /** First step into a merchant's room: they speak up, once. */
  private meetMerchant(): void {
    const floor = this.getFloor();
    if (!this.isInShop()) {
      shyMerchant(floor, this.state.hero, (t, tone) => this.addLog(t, tone));
      return;
    }
    applyReputationToShop(floor, this.state.merchantReputation ?? 0);
    const m = merchantOf(floor);
    if (m.met) return;
    m.met = true;
    const intro = merchantIntro(floor);
    const { x, y, id } = this.state.hero;
    this.addLog(intro.line, 'loot');
    this.events.emit({ type: 'merchant_met', kind: m.kind, title: intro.title, subtitle: intro.subtitle, x, y, actorId: id });
  }

  /** Sell an unequipped inventory item back to the shopkeeper for half value (#2565). */
  public sellInventoryItem(itemId: string): boolean {
    if (this.state.status !== 'playing' || !this.isInShop()) return false;
    const hero = this.state.hero;
    const sale = sellOneUnit(hero, this.getFloor(), itemId);
    if (!sale.ok) return false;
    hero.gold += sale.value.price;
    this.addLog(`Sold ${this.getDisplayName(sale.value.item)} to the merchant for ${sale.value.price}g.`, 'loot');
    this.afterTrade('sell', sale.value.price);
    return true;
  }

  /**
   * Inventory overhaul: sell whole stacks in one go (all or nothing). `bulk` keeps protected items out (favourites,
   * unidentified, Legendary, possible upgrades); the merchant view sends it for Sell all junk and multi-select.
   */
  public sellItems(itemIds: readonly string[], bulk = true): { ok: boolean; total: number; reason?: string } {
    if (this.state.status !== 'playing' || !this.isInShop()) return { ok: false, total: 0, reason: 'No merchant here.' };
    const hero = this.state.hero;
    const res = sellItems(hero, this.getFloor(), itemIds, this.evalCtx, bulk);
    if (!res.ok) return { ok: false, total: 0, reason: res.reason };
    hero.gold += res.value.total;
    const n = res.value.lines.length;
    this.addLog(`Sold ${n === 1 ? this.getDisplayName(res.value.lines[0].item) : `${n} items`} to the merchant for ${res.value.total}g.`, 'loot');
    this.afterTrade('sell', res.value.total);
    return { ok: true, total: res.value.total };
  }

  /** Buy back something sold to this floor's merchant, at the price it fetched. */
  public buyBackItem(itemId: string): boolean {
    if (this.state.status !== 'playing' || !this.isInShop()) return false;
    const hero = this.state.hero;
    const res = buyBack(hero, this.getFloor(), itemId, hero.gold);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    hero.gold -= res.value.price;
    this.addLog(`Bought back ${this.getDisplayName(res.value.item)} for ${res.value.price}g.`, 'loot');
    this.afterTrade('buy', res.value.price);
    return true;
  }

  /** Break items down anywhere for 40% of their sale price (a free action). */
  public salvageItems(itemIds: readonly string[]): { ok: boolean; gold: number; reason?: string } {
    if (this.state.status !== 'playing') return { ok: false, gold: 0 };
    const hero = this.state.hero;
    const res = salvageItems(hero, itemIds);
    if (!res.ok) return { ok: false, gold: 0, reason: res.reason };
    hero.gold += res.value.gold;
    let scrap = 0;
    let dust = 0;
    for (const it of res.value.items) {
      const y = grantSalvageMaterials(hero, it);
      scrap += y.scrap;
      dust += y.arcaneDust;
    }
    const n = res.value.items.length;
    const matNote = scrap || dust ? ` (${[scrap ? `+${scrap} Scrap` : '', dust ? `+${dust} Dust` : ''].filter(Boolean).join(', ')})` : '';
    this.addLog(`♻️ Salvaged ${n === 1 ? this.getDisplayName(res.value.items[0]) : `${n} items`} for ${res.value.gold}g${matNote}.`, 'loot');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return { ok: true, gold: res.value.gold };
  }

  /** Choose which wand gathers charge (#2795). Free, but not with a foe awake in sight. */
  public attuneWand(itemId: string): boolean {
    if (this.state.status !== 'playing' || this.getFloor().plainSenses) return false;
    const hero = this.state.hero;
    const why = attuneRefusal(hero, itemId, this.getVisibleEnemies());
    if (why) {
      this.addLog(why, 'info');
      return false;
    }
    attuneWand(hero, itemId);
    this.addLog(`You attune to ${this.getDisplayName(hero.inventory.find((i) => i.id === itemId)!)}. It gathers charge as you go.`, 'info');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public setItemMark(itemId: string, mark: ItemMark, on: boolean): boolean {
    const hero = this.state.hero;
    const item = ownItem(hero, itemId);
    if (!item || !setMark(item, mark, on)) return false;
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public setAutoSalvage(rules: AutoSalvageRules): void {
    this.state.hero.autoSalvage = sanitizeAutoSalvage(rules);
    this.events.emit({ type: 'state_updated' });
  }

  /** #55: Configure smart auto-pickup filters. */
  public setAutoPickup(rules: AutoPickupConfig): void {
    this.state.hero.autoPickup = sanitizeAutoPickup(rules);
    this.events.emit({ type: 'state_updated' });
  }

  /** #55: Manually pick up a ground item under the hero (when auto-pickup skipped or prompted). */
  public pickupGroundItem(itemId?: string): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const hero = this.state.hero;
    const idx = floor.groundItems.findIndex(
      (g) => g.x === hero.x && g.y === hero.y && (itemId ? g.item.id === itemId : true)
    );
    if (idx < 0) return false;
    const gi = floor.groundItems[idx];
    if (gi.item.category === 'gold') {
      floor.groundItems.splice(idx, 1);
      const qty = foragedGold(hero, gi.item.quantity);
      this.gainGold(qty);
      this.addLog(`Picked up ${qty} gold.`, 'loot');
      this.events.emit({ type: 'state_updated' });
      return true;
    }
    const res = this.addItemToInventory(gi.item, false);
    if (res.kind === 'part') {
      this.tookPart(gi.item, res.taken, hero.x, hero.y);
      this.events.emit({ type: 'state_updated' });
      return true;
    }
    if (res.kind === 'full') {
      this.addLog(`🎒 ${fullLine(hero, gi.item)}`, 'info');
      this.events.emit({ type: 'pack_full', x: hero.x, y: hero.y, itemId: gi.item.id, itemName: this.getDisplayName(gi.item) });
      return false;
    }
    floor.groundItems.splice(idx, 1);
    clearCacheNote(floor, gi);
    const name = this.getDisplayName(gi.item);
    this.events.emit({ type: 'item_pickup', x: hero.x, y: hero.y, itemName: name, rarity: rarityRank(itemRarity(gi.item)) });
    this.recordFind(gi.item);
    this.addLog(`Picked up ${name}${gi.item.quantity > 1 ? ` x${gi.item.quantity}` : ''}.`, 'loot');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** #52: Socket an elemental rune into a carried or equipped weapon/armor. */
  public socketRuneOnItem(runeItemId: string, targetItemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const runeIdx = hero.inventory.findIndex((i) => i.id === runeItemId);
    if (runeIdx < 0) return false;
    const runeItem = hero.inventory[runeIdx];
    const target = ownItem(hero, targetItemId);
    if (!target) return false;
    const res = socketRune(target, runeItem);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    if (runeItem.quantity <= 0) {
      hero.inventory.splice(runeIdx, 1);
      for (let i = 0; i < hero.quickslots.length; i++) if (hero.quickslots[i] === runeItem.id) hero.quickslots[i] = null;
    }
    this.recalcHeroDerived();
    this.addLog(`🔮 Socketed ${RUNE_DEFS[res.rune].name} into ${this.getDisplayName(target)}.`, 'positive');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** #53: Merchant reputation & loyalty discount. */
  public getMerchantReputation(): { reputation: number; discountPct: number } {
    const reputation = this.state.merchantReputation ?? 0;
    return { reputation, discountPct: Math.round(reputationDiscount(reputation) * 100) };
  }

  private gainMerchantReputation(reason: string): void {
    const next = (this.state.merchantReputation ?? 0) + 1;
    this.state.merchantReputation = next;
    applyReputationToShop(this.getFloor(), next);
    const pct = Math.round(reputationDiscount(next) * 100);
    this.addLog(`🤝 Merchant reputation +1 for ${reason} (${pct}% loyalty discount).`, 'positive');
  }

  /** #56: Save current weapon + offhand/ring to loadout slot 0 or 1. */
  public saveLoadout(slot: LoadoutSlot, name?: string): boolean {
    const preset = saveLoadout(this.state.hero, slot, name);
    this.addLog(`⚔️ Saved Loadout ${slot + 1} (${preset.name}).`, 'info');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** #56: Quick-swap between saved loadout presets. */
  public quickSwapLoadout(slot?: LoadoutSlot): boolean {
    if (this.state.status !== 'playing') return false;
    const res = swapLoadout(this.state.hero, slot);
    if (!res.ok) {
      this.addLog(res.reason ?? 'Could not swap loadout.', 'info');
      return false;
    }
    this.recalcHeroDerived();
    if (res.takesTurn) this.finishHeroAction(1);
    const wName = res.weapon ? this.getDisplayName(res.weapon) : 'Unarmed';
    this.addLog(`🔄 Swapped to Loadout ${res.slot + 1}: ${wName}.`, 'info');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** #58: Spend Scrap to reinforce a weapon or armor (+1 up to +3). */
  public craftReinforceWithScrap(itemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const item = ownItem(hero, itemId);
    if (!item) return false;
    const res = reinforceWithScrap(hero, item);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    this.recalcHeroDerived();
    this.addLog(`🛠️ Reinforced ${this.getDisplayName(item)} using ${res.cost} Scrap!`, 'positive');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** #58: Spend Arcane Dust to re-roll affixes on Uncommon+ gear. */
  public craftRerollAffixes(itemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const item = ownItem(hero, itemId);
    if (!item) return false;
    const res = rerollAffixesWithDust(hero, item);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    this.recalcHeroDerived();
    this.addLog(`✨ ${res.from.name} becomes ${res.to.name} on ${this.getDisplayName(item)} (${res.cost} Arcane Dust).`, 'positive');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** #60: Wager gold at a shady curio chest for gear or Mythic Awakening Sparks. */
  public gambleCurioChest(tier: GambleTier): { ok: boolean; reason?: string; item?: Item; isSpark?: boolean } {
    if (this.state.status !== 'playing' || !this.isInShop()) return { ok: false, reason: 'No merchant here.' };
    const hero = this.state.hero;
    const res = openBox(hero, this.getFloor(), tier, () => this.allocId());
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return { ok: false, reason: res.reason };
    }
    const { item, isSpark, cost } = res.value;
    this.addLog(
      isSpark
        ? `🎲 Jackpot! Wagered ${cost}g and pulled a ${this.getDisplayName(item)}!`
        : `🎲 Wagered ${cost}g on a mystery chest: received ${this.getDisplayName(item)}.`,
      isSpark ? 'positive' : 'loot'
    );
    this.afterTrade('buy', cost);
    return { ok: true, item, isSpark };
  }

  /** Items under the hero that did not fit in the backpack. */
  public groundItemsHere(): Item[] {
    const hero = this.state.hero;
    return this.getFloor().groundItems.filter((g) => g.x === hero.x && g.y === hero.y && g.item.category !== 'gold').map((g) => g.item);
  }

  /** Use a consumable item directly from the floor under the hero without picking it up into a full backpack. */
  public useGroundItem(groundItemId: string, targetItemId?: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const floor = this.getFloor();
    const idx = floor.groundItems.findIndex((g) => g.item.id === groundItemId && g.x === hero.x && g.y === hero.y);
    if (idx < 0) return false;
    const gi = floor.groundItems[idx];
    const it = gi.item;
    if (!usableFromFloor(it)) return false;
    if (needsTarget(it)) {
      const target = targetItemId ? ownItem(hero, targetItemId) : null;
      if (!target || !scrollTargets(it, target, this.isItemIdentified(target))) return false;
    }

    if (it.quantity > 1) {
      it.quantity -= 1;
      const single: Item = { ...it, id: this.allocId(), quantity: 1 };
      hero.inventory.push(single);
      const ok = this.useItem(single.id, targetItemId);
      if (!ok) {
        const invIdx = hero.inventory.indexOf(single);
        if (invIdx >= 0) hero.inventory.splice(invIdx, 1);
        it.quantity += 1;
      }
      return ok;
    }

    floor.groundItems.splice(idx, 1);
    hero.inventory.push(it);
    const ok = this.useItem(it.id, targetItemId);
    if (!ok) {
      const invIdx = hero.inventory.indexOf(it);
      if (invIdx >= 0) hero.inventory.splice(invIdx, 1);
      floor.groundItems.push(gi);
    }
    return ok;
  }

  /** Full backpack: break down the find under the hero where it lies (#2793). Free, like salvaging from the pack. */
  public salvageGroundItem(groundItemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const res = salvageGround(hero, this.getFloor(), groundItemId);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    hero.gold += res.value.gold;
    const { scrap, arcaneDust: dust } = grantSalvageMaterials(hero, res.value.item);
    const mats = [scrap ? `+${scrap} Scrap` : '', dust ? `+${dust} Dust` : ''].filter(Boolean).join(', ');
    this.addLog(`♻️ Salvaged ${this.getDisplayName(res.value.item)} from the floor for ${res.value.gold}g${mats ? ` (${mats})` : ''}.`, 'loot');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Full backpack: take a floor item under the hero, dropping (or salvaging) a carried one in its place. */
  public swapGroundItem(groundItemId: string, dropItemId: string, mode: 'drop' | 'salvage' = 'drop'): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const res = swapWithGround(hero, this.getFloor(), groundItemId, dropItemId, mode);
    if (!res.ok) {
      this.addLog(res.reason, 'info');
      return false;
    }
    hero.gold += res.value.gold;
    this.addLog(
      `Took ${this.getDisplayName(res.value.taken)}, ${mode === 'salvage' ? `salvaging ${this.getDisplayName(res.value.given)} (+${res.value.gold}g)` : `leaving ${this.getDisplayName(res.value.given)} on the floor`}.`,
      'loot'
    );
    this.events.emit({ type: 'item_pickup', x: hero.x, y: hero.y, itemName: this.getDisplayName(res.value.taken), rarity: rarityRank(itemRarity(res.value.taken)) });
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Once-per-shop Haggle roll: 55% chance for 20% off, 45% chance for +10% markup (#2565). */
  public haggleShop(): 'success' | 'fail' | null {
    if (this.state.status !== 'playing' || !this.isInShop()) return null;
    const res = haggle(this.getFloor(), (t, tone) => this.addLog(t, tone));
    if (res === null) return null;
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return res;
  }

  // ── Optional risk-and-reward rooms: rune seals & bargains ──────────────────────

  /** The challenge room whose seal covers (x, y), if any. */
  public getChallengeAtSeal(x: number, y: number): ChallengeRoomData | null {
    const floor = this.getFloor();
    return floor.challengeRooms?.find((c) => c.doorCoords?.some((d) => d.x === x && d.y === y)) ?? null;
  }

  /** A not-yet-accepted challenge seal next to the hero (for the interact button). */
  public getAdjacentChallengeSeal(): ChallengeRoomData | null {
    const floor = this.getFloor();
    const h = this.state.hero;
    return (
      floor.challengeRooms?.find(
        (c) =>
          !c.accepted &&
          !c.completed &&
          c.doorCoords?.some((d) => chebyshev(d.x, d.y, h.x, h.y) <= 1 && getTile(floor, d.x, d.y)?.type === TileType.SealedDoor)
      ) ?? null
    );
  }

  /** Everything the bargain prompt shows: the risk, the reward, and the champion (if any). */
  public getChallengeBargain(id: string): {
    challenge: ChallengeRoomData;
    name: string;
    icon: string;
    color: string;
    desc: string;
    risk: string;
    reward: string;
    rewardItem?: Item;
    champion?: { name: string; hp: number; minDmg: number; maxDmg: number; tell: string };
  } | null {
    const floor = this.getFloor();
    const ch = floor.challengeRooms?.find((c) => c.id === id);
    if (!ch) return null;
    const meta = CHALLENGE_ROOM_META[ch.kind];
    const champ = ch.championId ? floor.enemies.find((e) => e.id === ch.championId) : undefined;
    return {
      challenge: ch,
      ...meta,
      rewardItem: ch.rewardItem,
      champion: champ
        ? {
            name: champ.name,
            hp: champ.maxHp,
            minDmg: champ.minDmg,
            maxDmg: champ.maxDmg,
            tell: champ.eliteAffix ? ELITE_AFFIX_TELL[champ.eliteAffix] : 'No special ability.',
          }
        : undefined,
    };
  }

  private setSealTiles(ch: ChallengeRoomData, sealed: boolean): void {
    const floor = this.getFloor();
    (ch.doorCoords ?? []).forEach((d, i) => {
      const cell = getTile(floor, d.x, d.y);
      if (!cell) return;
      if (sealed) {
        // never seal an actor inside a doorway
        if (this.getEnemyAt(d.x, d.y) || (this.state.hero.x === d.x && this.state.hero.y === d.y)) return;
        cell.type = TileType.SealedDoor;
      } else if (cell.type === TileType.SealedDoor) {
        const orig = ch.sealOriginal?.[i] ?? TileType.DoorOpen;
        cell.type = orig === TileType.DoorClosed ? TileType.DoorOpen : orig;
      }
      this.events.emit({ type: 'door_toggled', x: d.x, y: d.y, open: !sealed });
    });
  }

  /** Accept the bargain: break the seal. Must be standing next to it. */
  public acceptChallenge(id: string): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const ch = floor.challengeRooms?.find((c) => c.id === id);
    if (!ch || ch.accepted || ch.completed) return false;
    const h = this.state.hero;
    if (!ch.doorCoords?.some((d) => chebyshev(d.x, d.y, h.x, h.y) <= 1)) return false;
    ch.accepted = true;
    this.setSealTiles(ch, false);
    const meta = CHALLENGE_ROOM_META[ch.kind];
    const d0 = ch.doorCoords[0];
    this.events.emit({ type: 'explosion', x: d0.x, y: d0.y, radius: 1, color: meta.color });
    if (ch.kind === 'elite_sanctum') {
      this.addLog(`${meta.icon} The seal shatters! The champion waits inside. Once you enter, the seal closes behind you.`, 'boss');
    } else {
      this.addLog(`${meta.icon} The seal shatters. The ${meta.name} lies open.`, 'info');
    }
    this.finishHeroAction(1);
    return true;
  }

  /** Close the seal once the hero is inside a Champion's Seal; reset the room if the hero escapes mid-fight. */
  private tickChallengeSeals(floor: DungeonFloor): void {
    if (!floor.challengeRooms) return;
    const h = this.state.hero;
    const heroCell = getTile(floor, h.x, h.y);
    for (const ch of floor.challengeRooms) {
      if (ch.kind !== 'elite_sanctum' || !ch.accepted || ch.completed || !ch.doorCoords) continue;
      // Won without a kill: a champion turned to the hero's side has lost the duel, and one that is gone can't be fought.
      // Waiting for its death shut the hero in for good once it had faded (#2802)
      const rival = floor.enemies.find((e) => e.id === ch.championId && e.hp > 0);
      if (!rival || rival.isAlly) {
        this.breakChampionSeal(floor, ch, rival, rival ? 'The champion yields to you' : 'The champion is gone');
        continue;
      }
      const onRing = ch.doorCoords.some((d) => d.x === h.x && d.y === h.y);
      const inRoom = !onRing && heroCell?.roomId === ch.roomId;
      if (!ch.triggered && inRoom) {
        ch.triggered = true;
        this.setSealTiles(ch, true);
        const champ = floor.enemies.find((e) => e.id === ch.championId);
        if (champ) {
          champ.aiState = 'hunting';
          champ.alerted = true;
          champ.targetX = h.x;
          champ.targetY = h.y;
        }
        this.addLog('🛡️ The seal closes behind you! Defeat the champion to break it.', 'boss');
      } else if (ch.triggered && !inRoom && !onRing) {
        // Escaped by teleport or stairs: the champion recovers and the seal is restored
        ch.triggered = false;
        ch.accepted = false;
        const champ = floor.enemies.find((e) => e.id === ch.championId);
        if (champ) {
          champ.hp = champ.maxHp;
          champ.aiState = 'sleeping';
          champ.alerted = false;
        }
        this.setSealTiles(ch, true);
        this.addLog('🛡️ You fled the duel. The champion recovers and the seal reforms.', 'info');
      }
    }
  }

  /** The champion fell: break the seal and drop the reward that was promised. */
  private resolveChampionDeath(floor: DungeonFloor, enemy: Enemy): void {
    const ch = floor.challengeRooms?.find((c) => c.championId === enemy.id && !c.completed);
    if (ch) this.breakChampionSeal(floor, ch, enemy, 'The champion falls');
  }

  /** The duel is over, however it was won: open the room and put the promised reward on its pedestal. */
  private breakChampionSeal(floor: DungeonFloor, ch: ChallengeRoomData, champion: Enemy | undefined, how: string): void {
    ch.completed = true;
    ch.triggered = true;
    ch.accepted = true;
    this.setSealTiles(ch, false);
    const room = floor.rooms.find((r) => r.id === ch.roomId);
    const at = champion ?? this.state.hero;
    const x = room ? Math.floor(room.x + room.w / 2) : at.x;
    const y = room ? Math.floor(room.y + room.h / 2) : at.y;
    if (ch.rewardItem && !ch.rewardClaimed) {
      ch.rewardClaimed = true;
      floor.groundItems.push({ x, y, item: structuredClone(ch.rewardItem) });
      this.addLog(`🏆 ${how} and the seal breaks! ${this.getDisplayName(ch.rewardItem)} appears on the pedestal.`, 'loot');
    }
    this.events.emit({ type: 'explosion', x, y, radius: 1, color: CHALLENGE_ROOM_META.elite_sanctum.color });
  }

  /** #36: Returns an unused craft station adjacent to the hero, if any. */
  public getNearbyStation(): import('./types').CraftStationData | null {
    const floor = this.getFloor();
    const h = this.state.hero;
    return floor.stations?.find((s) => !s.used && chebyshev(s.x, s.y, h.x, h.y) <= 1) ?? null;
  }

  /** What an unused station, or a campfire's trader, would take and give. Null when there is nothing to be had. */
  public getStationOffer(stationId: string): StationOffer | null {
    const camp = this.getFloor().campfires?.find((c) => c.id === stationId);
    if (camp) return campOffer(camp, this.state.hero.gold, (it) => this.getDisplayName(it));
    const station = this.getFloor().stations?.find((s) => s.id === stationId);
    return station ? stationOffer(station, this.state.hero, (it) => this.getDisplayName(it)) : null;
  }

  /** Step onto a station's tile and leave it unworked. About one in 25 stands in a doorway with no way round. */
  public stepPastStation(stationId: string): boolean {
    const hero = this.state.hero;
    const floor = this.getFloor();
    const station = floor.stations?.find((s) => s.id === stationId && !s.used) ?? floor.campfires?.find((c) => c.id === stationId);
    if (!station || chebyshev(station.x, station.y, hero.x, hero.y) !== 1) return false;
    this.steppingPast = stationId;
    try {
      return this.moveOrAct(station.x - hero.x, station.y - hero.y);
    } finally {
      this.steppingPast = null;
    }
  }

  /** #36: Activate an adjacent single-use anvil, enchanting brazier, or distillation bench. */
  public activateStation(stationId?: string): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const hero = this.state.hero;
    const station = stationId
      ? floor.stations?.find((s) => s.id === stationId && !s.used)
      : this.getNearbyStation();
    if (!station || chebyshev(station.x, station.y, hero.x, hero.y) > 1) return false;
    const ok = activateCraftStation(
      station,
      hero,
      this.rng,
      this.events,
      () => this.recalcHeroDerived(),
      (it) => this.getDisplayName(it),
      (it) => this.addItemToInventory(it),
      () => this.allocId(),
      (text, tone) => this.addLog(text, tone)
    );
    if (!ok) return false;
    this.finishHeroAction(1);
    return true;
  }

  /** #38: Trade with an adjacent campfire's wandering NPC. */
  public tradeAtCampfire(campfireId?: string): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const hero = this.state.hero;
    const cf = campfireId
      ? floor.campfires?.find((c) => c.id === campfireId)
      : floor.campfires?.find((c) => c.npc && !c.npc.traded && chebyshev(c.x, c.y, hero.x, hero.y) <= 1);
    if (!cf?.npc || cf.npc.traded || chebyshev(cf.x, cf.y, hero.x, hero.y) > 1) return false;
    if (hero.gold < cf.npc.price) {
      this.addLog(`${cf.npc.name} asks for ${cf.npc.price}g (you have ${hero.gold}g).`, 'info');
      return false;
    }
    hero.gold -= cf.npc.price;
    cf.npc.traded = true;
    // a copy: the campfire keeps showing what it gave, and that must not change when the hero uses theirs
    this.addItemToInventory(structuredClone(cf.npc.offerItem));
    this.events.emit({ type: 'transaction', kind: 'buy', gold: cf.npc.price, x: cf.x, y: cf.y, actorId: hero.id });
    this.addLog(`🔥 You trade ${cf.npc.price}g with ${cf.npc.name} for ${this.getDisplayName(cf.npc.offerItem)}.`, 'loot');
    this.finishHeroAction(1);
    return true;
  }

  /** #40: Claim the guaranteed relic reward on sub-floor 2 of a side-branch. */
  public claimBranchRelic(): boolean {
    const floor = this.getFloor();
    if (!floor.branch || floor.branch.subFloor !== 2 || floor.branch.relicClaimed) return false;
    floor.branch.relicClaimed = true;
    const hero = this.state.hero;
    const offer = rollRelicOffer(
      `${this.state.config.seed}|branch|${floor.branch.branchId}`,
      floor.depth,
      hero.runRelics ?? [],
      relicPool(this.state.config.unlockedRelics)
    );
    if (offer.length > 0) {
      hero.relicOffer = offer;
      this.addLog(`✨ ${floor.branch.name} yields an ancient relic choice!`, 'loot');
    }
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Returns an unused Shrine adjacent to the hero, if any (#2562). */
  public getAdjacentShrine(): import('./types').ShrineData | null {
    const floor = this.getFloor();
    if (!floor.shrines) return null;
    const h = this.state.hero;
    return floor.shrines.find((s) => !s.used && chebyshev(s.x, s.y, h.x, h.y) <= 1) ?? null;
  }

  /** Activate a Shrine / Altar trade (#2562). */
  public activateShrine(shrineId: string, grand = false): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const shrine = floor.shrines?.find((s) => s.id === shrineId && !s.used);
    if (!shrine) return false;
    const hero = this.state.hero;
    if (chebyshev(shrine.x, shrine.y, hero.x, hero.y) > 1) return false;

    const ok = activateShrineShared(
      {
        floor,
        hero,
        rng: this.rng,
        events: this.events,
        difficulty: this.state.config.difficulty,
        log: (text, tone) => this.addLog(text, tone),
        allocId: () => this.allocId(),
        recalc: () => this.recalcHeroDerived(),
        displayName: (i) => this.getDisplayName(i),
        giveItem: (i) => this.addItemToInventory(i),
        getGold: () => hero.gold,
        spendGold: (n) => {
          hero.gold -= n;
        },
        addEnemy: (e) => {
          floor.enemies.push(e);
          this.scheduler.add(e.id, this.state.time + 1);
        },
        occupiedSet: () => {
          const occ = new Set<number>([hero.y * floor.width + hero.x]);
          for (const e of floor.enemies) if (e.hp > 0) occ.add(e.y * floor.width + e.x);
          return occ;
        },
      },
      shrine,
      grand
    );
    if (!ok) return false;
    if (shrine.kind === 'mirror' && hero.talentPoints > 0) {
      hero.pendingLevelUpChoices = this.generateLevelUpChoices();
    }
    this.finishHeroAction(1);
    return true;
  }

  /** Context for the shared phase 4 delve code (core/actions/delve.ts). */
  private hollowCtx(): HollowCtx {
    return {
      ...this.delveCtx(),
      turn: this.state.turn,
      log: (text, tone) => this.addLog(text, tone),
      removeEnemy: (e) => {
        this.scheduler.remove(e.id);
        const floor = this.getFloor();
        floor.enemies = floor.enemies.filter((o) => o.id !== e.id);
      },
    };
  }

  /** Context for what worn gear does (core/actions/gear.ts). */
  private gearCtx(): GearCtx {
    return {
      floor: this.getFloor(),
      rng: this.rng,
      events: this.events,
      log: (text, tone) => this.addLog(text, tone),
      hurtFoe: (e, amount, source) => {
        if (e.hp <= 0) return;
        this.state.hero.damageDealt += amount;
        this.applyDamageToEnemy(e, amount, source, false);
      },
    };
  }

  private delveCtx(): DelveCtx {
    const floor = this.getFloor();
    const hero = this.state.hero;
    return {
      gainGold: (n) => this.gainGold(n),
      gold: () => this.state.hero.gold,
      spendGold: (n) => {
        if (this.state.hero.gold < n) return false;
        this.state.hero.gold -= n;
        return true;
      },
      floor,
      rng: this.rng,
      events: this.events,
      difficulty: this.state.config.difficulty,
      log: (text, tone) => this.addLog(text, tone),
      allocId: () => this.allocId(),
      addEnemy: (e) => {
        floor.enemies.push(e);
        this.scheduler.add(e.id, this.state.time + 1);
      },
      occupiedSet: () => {
        const occ = new Set<number>([hero.y * floor.width + hero.x]);
        for (const e of floor.enemies) if (e.hp > 0) occ.add(e.y * floor.width + e.x);
        return occ;
      },
      heroes: () => (this.state.status === 'playing' ? [hero] : []),
      onDiscover: (h) => fireGear(this.gearCtx(), h, 'discover'),
    };
  }

  /** Context for the shared barrel code (core/actions/barrels.ts, polish plan phase 5). */
  private barrelCtx(): BarrelCtx {
    const hero = this.state.hero;
    return {
      floor: this.getFloor(),
      events: this.events,
      log: (text, tone) => this.addLog(text, tone),
      damageEnemy: (e, n, source) => this.applyDamageToEnemy(e, n, source, false),
      heroesNear: (x, y, r) => (chebyshev(hero.x, hero.y, x, y) <= r ? [{ damage: (n: number, src: string) => this.damageHero(n, src) }] : []),
      enemyAt: (x, y) => this.getEnemyAt(x, y),
      heroAt: () => false,
    };
  }

  private detonateBarrel(barrel: import('./types').BarrelData): void {
    detonateBarrel(this.barrelCtx(), barrel);
  }

  public sellItem(itemId: string): boolean {
    return this.sellInventoryItem(itemId);
  }

  /** Phase 3 paths that ride on kindling a sconce: Bonfire Heart refills the sigil, Sanctuary heals. */
  private applyKindleTalents(kin: { refillShield: boolean; healShare: number }): void {
    const hero = this.state.hero;
    if (kin.refillShield && hero.maxShield > hero.shield) {
      hero.shield = hero.maxShield;
      this.addLog('🛡️ Bonfire Heart: your sigil blazes back to full.', 'positive');
    }
    if (kin.healShare > 0 && hero.hp < hero.maxHp) {
      const heal = Math.max(1, Math.round(hero.maxHp * kin.healShare));
      hero.hp = Math.min(hero.maxHp, hero.hp + heal);
      this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
      this.addLog(`✨ Sanctuary: the flame mends you (+${heal} HP).`, 'positive');
    }
  }

  public spendTalentPoint(talentId: string): boolean {
    const hero = this.state.hero;
    const cur = hero.talents[talentId] ?? 0;
    if (!spendTalent(hero, talentId)) return false;
    if (hero.pendingLevelUpChoices && hero.pendingLevelUpChoices.length > 0 && hero.talentPoints <= 0) {
      hero.pendingLevelUpChoices = [];
    }
    this.recalcHeroDerived();
    const node = getPathNode(talentId);
    this.addLog(node ? `Learned ${node.name}!` : `Learned talent: ${talentId.replace(/_/g, ' ')} (Rank ${cur + 1}).`, 'positive');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public chooseLevelUpTalent(talentId: string): boolean {
    const ok = this.spendTalentPoint(talentId);
    if (ok) {
      this.state.hero.pendingLevelUpChoices =
        this.state.hero.talentPoints > 0 ? this.generateLevelUpChoices() : [];
      this.events.emit({ type: 'state_updated' });
    }
    return ok;
  }

  private generateLevelUpChoices(): import('./types').LevelUpChoice[] {
    return talentDraft(this.state.hero, this.rng);
  }

  public setQuickslot(slotIdx: number, itemId: string | null): void {
    if (slotIdx < 0 || slotIdx >= 4) return;
    this.state.hero.quickslots[slotIdx] = itemId;
    this.events.emit({ type: 'state_updated' });
  }

  // ---------------- PHASE 4: CLASS ABILITIES, WANDS, SUBCLASSES & QUESTS ----------------

  public isNearQuestNpc(): boolean {
    const npc = this.getFloor().questNpc;
    if (!npc || npc.rewardClaimed) return false;
    return chebyshev(this.state.hero.x, this.state.hero.y, npc.x, npc.y) <= 2;
  }

  /** A quest-giver, paid, tells what they have kept to themselves (npcVoices.ts) and the journal records it. */
  private tellNpcSecret(name: string, x: number, y: number): void {
    const voice = QUEST_VOICES[name];
    const entry = NPC_ENTRY[name];
    if (voice) this.addLog(`${name}: ${voice.secret}`, 'info');
    if (entry) this.events.emit({ type: 'discovery', entry, x, y });
  }

  public interactQuestNpc(rewardChoice?: 'weapon' | 'armor'): boolean {
    const floor = this.getFloor();
    const npc = floor.questNpc;
    if (this.state.status !== 'playing' || !npc || !this.isNearQuestNpc()) return false;

    if (!npc.accepted) {
      this.addLog(acceptQuest(npc, floor, this.state.hero.inventory), 'positive');
      this.events.emit({ type: 'state_updated' });
      return true;
    }

    if (!npc.completed && isQuestDone(npc, floor, this.state.hero.inventory) && ['fetch', 'gather', 'kindle'].includes(questKind(npc))) npc.completed = true;
    if (npc.completed && rewardChoice) {
      if (questKind(npc) === 'fetch' && !isQuestDone(npc, floor, this.state.hero.inventory)) {
        this.addLog(`${npc.npcName}: "Where is it? Bring it back first."`, 'info');
        return false;
      }
      const wasFlawless = questKind(npc) === 'flawless' && !npc.flawlessBroken;
      const wasRescue = questKind(npc) === 'rescue';
      const rewards = claimQuest(npc, rewardChoice, this.state.hero.inventory, this.state.hero.quickslots);
      bumpRunCounter(this.state, 'quests');
      if (wasFlawless) markFlawless(this.state);
      if (wasRescue) {
        bumpRunCounter(this.state, 'rescues');
        this.gainMerchantReputation('rescuing a prisoner');
      }
      for (const r of rewards) this.addItemToInventory(r);
      this.addLog(`${npc.npcName} thanks you and hands over ${rewards.map((r) => this.getDisplayName(r)).join(' and ')}!`, 'loot');
      this.tellNpcSecret(npc.npcName, npc.x, npc.y);
      this.syncMeta();
      this.events.emit({ type: 'state_updated' });
      return true;
    }
    return false;
  }

  public chooseSubclass(subclassId: Hero['subclass']): boolean {
    const hero = this.state.hero;
    if (hero.subclass !== 'none' || hero.level < 3) return false;
    const def = HERO_CLASS_DEFS[hero.heroClass];
    if (!def.subclasses.some((s) => s.id === subclassId)) return false;
    hero.subclass = subclassId;
    this.recalcHeroDerived();
    const sub = def.subclasses.find((s) => s.id === subclassId)!;
    recordMilestone(this.state, `Subclass: ${sub.name}`);
    this.addLog(`You embrace the path of the ${sub.name}!`, 'boss');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public activateCloak(): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const cloak = hero.inventory.find((i) => i.templateId === 'cloak_of_shadows');
    if (!cloak || (cloak.charges ?? 0) <= 0) {
      this.addLog('Your Smokeweave Mantle has no charges left.', 'info');
      return false;
    }
    cloak.charges = (cloak.charges ?? 1) - 1;
    applyStatus(hero.statuses, 'invisibility', 6, 1, 'cloak');
    const prot = ownTalent(hero, 'rogue', 'iron_will');
    if (prot > 0) {
      hero.shield = Math.max(hero.shield, prot * 3);
    }
    this.addLog(`You vanish beneath the Smokeweave Mantle (${cloak.charges}/${cloak.maxCharges} charges).`, 'positive');
    this.finishHeroAction(1);
    return true;
  }

  /** Hunger: render one food into lamp oil instead of eating it (core/hunger.ts). */
  public renderFood(itemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const item = hero.inventory.find((i) => i.id === itemId);
    if (!item || item.category !== 'food') return false;
    this.consumeInventoryItem(itemId, 1);
    hero.itemsUsed++;
    renderFood(hero, item, (t, tone) => this.addLog(t, tone));
    this.recomputeFOV();
    this.finishHeroAction(RENDER_DELAY);
    return true;
  }

  public imbueStaff(wandId: string): boolean {
    if (!imbueStaff(this.state.hero, wandId, (t, tone) => this.addLog(t, tone))) return false;
    this.finishHeroAction(1);
    return true;
  }

  public zapItem(itemId: string, tx: number, ty: number): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const floor = this.getFloor();
    const item = this.findHeroItemById(itemId);
    if (!item || !inBounds(floor, tx, ty)) return false;

    const isBow = item.templateId === 'spirit_bow';
    const isTome = item.templateId === 'holy_tome';
    const isStaff = item.templateId === 'mages_staff';
    const isWand = item.category === 'wand' || isStaff;
    if (!isWand) return false;

    if (!isBow && (item.charges ?? 0) <= 0) {
      this.addLog(`${this.getDisplayName(item)} has no charges left!`, 'info');
      return false;
    }

    // Gaolbreaker Chains Artifact: pull self to open tile OR yank enemy next to hero!
    if (isTrinket(item) && workingArtifact(hero, item.templateId) !== item) {
      this.addLog(`${this.getDisplayName(item)} works while worn: put it on first.`, 'info');
      return false;
    }

    if (item.templateId === 'artifact_chains') {
      const targetEnemy = this.getEnemyAt(tx, ty);
      const targetCell = getTile(floor, tx, ty);
      if (!dragReaches(floor, hero.x, hero.y, tx, ty)) {
        this.addLog('Something solid is in the way of the chains.', 'info');
        return false;
      }
      if (targetEnemy) {
        const pullX = hero.x + Math.sign(tx - hero.x);
        const pullY = hero.y + Math.sign(ty - hero.y);
        const pc = getTile(floor, pullX, pullY);
        // TODO #9: never drop a yanked body onto a lethal tile: no safe landing, no pull
        const lethalLanding = !pc || !isPassable(pc.type, false) || pc.type === TileType.Lava || pc.type === TileType.Chasm || pc.fire > 0;
        if (!lethalLanding && !this.getEnemyAt(pullX, pullY)) {
          item.charges = (item.charges ?? 1) - 1;
          const ox = targetEnemy.x;
          const oy = targetEnemy.y;
          // TODO #9: the target was standing in cover (grass, shelves, a barricade) or a lethal tile before the yank
          const from = getTile(floor, ox, oy);
          const fromCover = !!from && isOpaque(from.type);
          const fromLethal = !!from && (from.type === TileType.Lava || from.type === TileType.Chasm || from.fire > 0);
          targetEnemy.x = pullX;
          targetEnemy.y = pullY;
          applyStatus(targetEnemy.statuses, 'crippled', 3, 1, 'chains');
          this.events.emit({ type: 'actor_moved', actorId: targetEnemy.id, fromX: ox, fromY: oy, toX: pullX, toY: pullY });
          if (fromCover) {
            const tear = 2 + Math.floor(floor.depth / 3);
            this.addLog(`⛓️ The chains tear ${targetEnemy.name} out of cover!`, 'positive');
            this.applyDamageToEnemy(targetEnemy, tear, 'the chains', false);
          } else if (fromLethal) {
            this.addLog(`⛓️ The chains haul ${targetEnemy.name} clear of the danger!`, 'positive');
          } else {
            this.addLog(`⛓️ Gaolbreaker Chains yank ${targetEnemy.name} right in front of you!`, 'positive');
          }
          this.finishHeroAction(1);
          return true;
        }
        return false;
      }
      if (targetCell && isPassable(targetCell.type, false) && !this.getEnemyAt(tx, ty)) {
        item.charges = (item.charges ?? 1) - 1;
        const ox = hero.x;
        const oy = hero.y;
        hero.x = tx;
        hero.y = ty;
        this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: tx, toY: ty });
        this.addLog('⛓️ Gaolbreaker Chains pull you swiftly across the room!', 'positive');
        this.finishHeroAction(1);
        return true;
      }
      return false;
    }

    // Lampbearer Ember Psalter cast on self -> Shield of Light!
    if (isTome && tx === hero.x && ty === hero.y) {
      item.charges = (item.charges ?? 1) - 1;
      const bonus = 6 + hero.level * 2 + ownTalent(hero, 'cleric', 'iron_will') * 3;
      hero.shield = Math.max(hero.shield, bonus);
      this.addLog(`Shield of Light surrounds you with +${bonus} radiant barrier!`, 'positive');
      fireGear(this.gearCtx(), hero, 'cast');
      this.finishHeroAction(1);
      return true;
    }

    const ward = wardBetween(floor, hero.x, hero.y, tx, ty);
    if (ward) {
      this.addLog(wardRefusal(ward), 'info');
      return false;
    }
    const effectKind = isStaff ? item.imbuedWand ?? 'wand_magic_missile' : item.templateId;
    let line = bresenhamLine(hero.x, hero.y, tx, ty);
    // TODO #17: a fire bolt lights the unlit sconces it flies past
    if (effectKind === 'wand_fireblast') igniteSconcesAlong(floor, line, (t, tone) => this.addLog(t, tone));
    let landX = hero.x;
    let landY = hero.y;
    let hitEnemy: Enemy | undefined;
    const piercedEnemies: Enemy[] = [];
    for (let i = 1; i < line.length; i++) {
      const pt = line[i];
      const cell = getTile(floor, pt.x, pt.y);
      if (!cell) break;
      // TODO #19: a mirror pillar turns the beam, and the beam carries on with the range it has left
      if (cell.type === TileType.Mirror) {
        const bent = bounceBeam(floor, line[i - 1], pt, line.length - i);
        if (!bent) break;
        line = [...line.slice(0, i + 1), ...bent.slice(1)];
        continue;
      }
      if (effectKind === 'wand_disintegration' || (isBow && has(hero, 'ks_piercing_volley'))) {
        if (effectKind === 'wand_disintegration') {
          if (cell.type === TileType.Barricade || cell.type === TileType.HighGrass) {
            cell.type = TileType.Floor;
          } else if (cell.type === TileType.Wall && breachWeakWall(floor, pt.x, pt.y, this.events, (m, t) => this.addLog(m, t))) {
            // breached weakened masonry!
          } else if (stopsProjectile(cell)) {
            break;
          }
        } else if (stopsProjectile(cell)) {
          break;
        }
        landX = pt.x;
        landY = pt.y;
        const e = this.getEnemyAt(pt.x, pt.y);
        if (e && !e.isAlly) {
          piercedEnemies.push(e);
          if (!hitEnemy) hitEnemy = e;
          if (isBow && !arrowPasses(hero, e)) break;
        }
        continue;
      }
      if (stopsProjectile(cell)) {
        if (effectKind === 'wand_blast_wave' && cell.type === TileType.Wall) {
          breachWeakWall(floor, pt.x, pt.y, this.events, (m, t) => this.addLog(m, t));
        }
        break;
      }
      landX = pt.x;
      landY = pt.y;
      const e = this.getEnemyAt(pt.x, pt.y);
      if (e && !e.isAlly) {
        hitEnemy = e;
        break;
      }
    }

    if (!isBow) {
      item.charges = (item.charges ?? 1) - 1;
      // Runecaster Last Charge Ward talent on last charge
      if (isStaff && item.charges === 0 && ownTalent(hero, 'mage', 'iron_will') > 0) {
        hero.shield = Math.max(hero.shield, ownTalent(hero, 'mage', 'iron_will') * 4);
      }
    }

    if (!hitEnemy) strikeBarrel(floor, landX, landY, tx, ty);
    // relics that touch bolts: read before the zap ends invisibility
    const boltKind = isBow ? 'bow' : isTome ? 'tome' : 'wand';
    const boltRelic = {
      mult: relicSpellDamageMult(hero, effectiveStance(hero), boltKind) * (hitEnemy && inPyreLight(hero, floor, hitEnemy) ? PYRE_MULT : 1) * (isBow ? 1 : gearStat(hero, 'spell', { floor, foe: hitEnemy })),
      flat: isBow ? 0 : spendExcessShield(hero),
      ambush: isTome && relicRadiantAmbush(hero, effectiveStance(hero)),
    };
    const boltPower = (n: number) => Math.round((n + boltRelic.flat) * boltRelic.mult);
    if (boltKind === 'wand') relicZapCharge(hero, this.state.turn);
    if (!isBow) fireGear(this.gearCtx(), hero, 'cast');
    removeStatus(hero.statuses, 'invisibility');
    makeNoise(floor, hero.x, hero.y, zapLoudness(effectKind) + gearStat(hero, 'noise'), this.events);

    const beamColor =
      effectKind === 'wand_fireblast'
        ? '#f97316'
        : effectKind === 'wand_frost'
          ? '#38bdf8'
          : effectKind === 'wand_lightning'
            ? '#facc15'
            : effectKind === 'wand_corruption'
              ? '#a855f7'
              : effectKind === 'wand_blast_wave'
                ? '#94a3b8'
                : effectKind === 'wand_regrowth'
                  ? '#22c55e'
                  : effectKind === 'wand_warding'
                    ? '#2dd4bf'
                    : effectKind === 'wand_disintegration'
                      ? '#e879f9'
                      : EXOTIC_BOLTS[effectKind]
                      ? EXOTIC_BOLTS[effectKind].color
                      : isTome
                        ? '#fde047'
                        : isBow
                          ? '#f8fafc'
                          : '#60a5fa';

    const projStyle =
      effectKind === 'wand_fireblast'
        ? ('fire' as const)
        : effectKind === 'wand_frost'
          ? ('frost' as const)
          : effectKind === 'wand_lightning'
            ? ('lightning' as const)
            : effectKind === 'wand_corruption'
              ? ('shadow' as const)
              : effectKind === 'wand_blast_wave'
                ? ('blast' as const)
                : effectKind === 'wand_regrowth'
                  ? ('poison' as const)
                  : effectKind === 'wand_disintegration'
                    ? ('disintegration' as const)
                    : EXOTIC_BOLTS[effectKind]
                      ? EXOTIC_BOLTS[effectKind].style
                    : effectKind === 'wand_magic_missile' || effectKind === 'wand_warding'
                      ? ('arcane' as const)
                      : isTome
                        ? ('holy' as const)
                        : isBow
                          ? ('arrow' as const)
                          : ('arcane' as const);

    this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: landX, toY: landY, color: beamColor, style: projStyle, actorId: hero.id });
    this.actedAs = 'cast';
    this.events.emit({ type: 'zap_fx', wandKind: effectKind, fromX: hero.x, fromY: hero.y, toX: landX, toY: landY, color: beamColor });

    const activeSynergies = getActiveSynergiesForHero(hero);

    exoticLanding(floor, effectKind, landX, landY, this.events, (t, tone) => this.addLog(t, tone));
    if (effectKind === 'wand_fireblast') {
      igniteArea(floor, landX, landY, 1);
    } else if (effectKind === 'wand_frost') {
      frostBurst(floor, landX, landY, 1, hero, this.events);
    } else if (effectKind === 'wand_lightning' && !hitEnemy) {
      sparkWays(floor, landX, landY);
    } else if (effectKind === 'wand_regrowth') {
      for (const pt of line.slice(1)) {
        const c = getTile(floor, pt.x, pt.y);
        if (c && c.type === TileType.Floor && this.rng.chance(0.75)) {
          c.type = TileType.HighGrass;
        }
        if (pt.x === landX && pt.y === landY) break;
      }
      for (const d of DIRS_8) {
        const c = getTile(floor, landX + d.dx, landY + d.dy);
        if (c && c.type === TileType.Floor && this.rng.chance(0.45)) {
          c.type = TileType.HighGrass;
        }
      }
      this.addLog('Lush vines and tall grass burst across the stone!', 'positive');
    } else if (effectKind === 'wand_warding') {
      const existingWard = floor.enemies.find((e) => e.isAlly && e.kind === 'arcane_ward' && e.x === landX && e.y === landY);
      if (existingWard) {
        existingWard.hp = existingWard.maxHp;
        existingWard.allyTurnsLeft = (existingWard.allyTurnsLeft ?? 8) + 6;
        existingWard.maxDmg += 2;
        this.events.emit({ type: 'heal', targetId: existingWard.id, amount: 6, x: landX, y: landY });
        this.addLog('You empower your Arcane Ward (+damage & +6 turns)!', 'positive');
      } else if (!this.getEnemyAt(landX, landY) && !(landX === hero.x && landY === hero.y)) {
        const ward = createEnemyFromTemplate('arcane_ward', this.allocId(), landX, landY, 'normal');
        ward.isAlly = true;
        ward.allyOwnerId = hero.id;
        ward.allyTurnsLeft = 8 + item.level * 2;
        ward.minDmg += item.level * 2;
        ward.maxDmg += item.level * 3;
        floor.enemies.push(ward);
        this.scheduler.add(ward.id, this.state.time + 1);
        this.addLog('You conjure a glowing Arcane Ward sentinel!', 'positive');
      }
      this.finishHeroAction(1);
      return true;
    }

    const targets = (effectKind === 'wand_disintegration' || (isBow && has(hero, 'ks_piercing_volley'))) ? piercedEnemies : hitEnemy ? [hitEnemy] : [];
    if (targets.length > 0) {
      for (const targetEnemy of targets) {
        hero.lastTargetEnemyId = targetEnemy.id;
        const talentBonus = boltTalentBonus(hero, item);
        let dmg = 0;
        let wasCrit = hero.subclass === 'sniper' || hero.subclass === 'priest';
        if (isBow) {
          // endless and never-missing, so it scales gently (gameplay depth: the harness now fires it, and it was 70% wins)
          const { min, max } = spiritBowRange(hero.level);
          dmg = boltPower(this.rng.normalInt(min, max) + talentBonus);
          const sharp = wornRing(hero, 'ring_sharpshooting');
          if (sharp) {
            dmg += 2 + sharp.level * 2;
          }
          if (activeSynergies.some((s) => s.id === 'deadeye_volley') && this.rng.chance(0.25)) {
            dmg = Math.round(dmg * 1.4);
            wasCrit = true;
            galeFletching(hero);
          }
          if (hero.subclass === 'sniper') {
            dmg = Math.round(dmg * 1.35);
            const dr = (hasStatus(targetEnemy.statuses, 'vulnerable') || hasStatus(targetEnemy.statuses, 'rooted'))
              ? Math.floor(targetEnemy.dr * 0.5)
              : targetEnemy.dr;
            dmg = Math.max(1, dmg - this.rng.int(0, dr));
            if (targetEnemy.hp > 0) applyStatus(targetEnemy.statuses, 'vulnerable', 2, 1, 'deadeye');
          } else {
            dmg = Math.max(1, dmg - this.rng.int(0, targetEnemy.dr));
          }
        } else if (isTome) {
          dmg = boltPower(this.rng.normalInt(psalterRange(hero.level).min, psalterRange(hero.level).max) + talentBonus);
          if (boltRelic.ambush) applyStatus(targetEnemy.statuses, 'vulnerable', 2, 1, 'Vigilant Shroud');
          if (hero.subclass === 'priest') {
            dmg = Math.round(dmg * (/skeleton|ghoul|shade|succubus/i.test(targetEnemy.kind) ? 1.55 : 1.3));
            applyStatus(targetEnemy.statuses, 'vulnerable', 6, 1, 'guiding light');
            for (const neg of ['poison', 'bleeding', 'weakness'] as const) {
              if (hasStatus(hero.statuses, neg)) {
                removeStatus(hero.statuses, neg);
                break;
              }
            }
          }
        } else {
          const lvl = item.level;
          dmg = boltPower(this.rng.normalInt(3 + lvl * 2, 8 + lvl * 3) + talentBonus);
          if (activeSynergies.some((s) => s.id === 'arcane_conduit')) {
            dmg = Math.round(dmg * 1.2);
          }
          const standingWater = getTile(floor, targetEnemy.x, targetEnemy.y)?.type === TileType.Water;
          if (effectKind === 'wand_fireblast') {
            if (activeSynergies.some((s) => s.id === 'inferno_resonance')) {
              dmg = Math.round(dmg * 1.35);
              applyStatus(targetEnemy.statuses, 'burning', 6, 2, 'inferno resonance');
            }
            const ts = thermalShock(targetEnemy, floor.depth);
            if (ts > 0) {
              dmg += ts;
              this.addLog(`🔥❄️ Thermal shock! Fire meets frost for +${ts} damage!`, 'positive');
            }
            const trapMsg = interactTrapsWithMagic(floor, targetEnemy.x, targetEnemy.y, 1, 'fire', this.events);
            if (trapMsg) this.addLog(trapMsg, 'info');
          }
          if (effectKind === 'wand_frost') {
            if (standingWater) dmg = Math.round(dmg * 1.4);
            applyStatus(targetEnemy.statuses, 'slow', 5, 1, 'frost');
            const trapMsg = interactTrapsWithMagic(floor, targetEnemy.x, targetEnemy.y, 1, 'frost', this.events);
            if (trapMsg) this.addLog(trapMsg, 'info');
          }
          if (effectKind === 'wand_lightning') {
            if (standingWater) dmg = Math.round(dmg * 1.5);
            const trapMsg = interactTrapsWithMagic(floor, targetEnemy.x, targetEnemy.y, 1, 'lightning', this.events);
            if (trapMsg) this.addLog(trapMsg, 'info');
            if (hasStatus(targetEnemy.statuses, 'slow') && activeSynergies.some((s) => s.id === 'thermal_shatter')) {
              dmg = Math.round(dmg * 1.4);
              wasCrit = true;
              this.addLog('⚡ THERMAL SHATTER! Lightning shatters the chilled foe (+40% dmg)!', 'positive');
            }
            const arcPoints: { x: number; y: number }[] = [
              { x: hero.x, y: hero.y },
              { x: targetEnemy.x, y: targetEnemy.y },
            ];
            for (const other of [...floor.enemies]) {
              if (
                other.id !== targetEnemy.id &&
                !other.isAlly &&
                other.hp > 0 &&
                chebyshev(other.x, other.y, targetEnemy.x, targetEnemy.y) <= 2
              ) {
                arcPoints.push({ x: other.x, y: other.y });
                this.applyDamageToEnemy(other, Math.max(1, Math.round(dmg * 0.6)), 'lightning arc', false);
              }
            }
            this.events.emit({ type: 'lightning_arc', points: arcPoints, color: '#38bdf8' });
            // element reactions: a wet target carries the bolt through its whole pool (elements.ts)
            const arced = floor.enemies.filter((o) => o.id === targetEnemy.id || (!o.isAlly && chebyshev(o.x, o.y, targetEnemy.x, targetEnemy.y) <= 2)).map((o) => o.id);
            conductShock(this.shockCtx(), targetEnemy.x, targetEnemy.y, dmg, arced);
          }
          if (effectKind === 'wand_corruption') {
            if (
              !targetEnemy.isBoss &&
              (targetEnemy.hp <= targetEnemy.maxHp * 0.5 || targetEnemy.corruptPrimed || this.rng.chance(0.45))
            ) {
              targetEnemy.isAlly = true;
              releaseWardSource(targetEnemy);
              targetEnemy.allyOwnerId = hero.id;
              const soulBonus = activeSynergies.some((s) => s.id === 'soul_harvest') ? 8 : 0;
              targetEnemy.allyTurnsLeft = 18 + item.level * 4 + soulBonus;
              targetEnemy.aiState = 'hunting';
              targetEnemy.hp = Math.max(targetEnemy.hp, Math.round(targetEnemy.maxHp * 0.5));
              this.events.emit({ type: 'explosion', x: targetEnemy.x, y: targetEnemy.y, radius: 1, color: '#a855f7' });
              this.addLog(`💜 ${targetEnemy.name} is CORRUPTED and fights at your side (${targetEnemy.allyTurnsLeft} turns)!`, 'positive');
              continue;
            }
            targetEnemy.corruptPrimed = true;
            applyStatus(targetEnemy.statuses, this.rng.pick(['weakness', 'vulnerable', 'terror']), 8, 1, 'corruption');
          }
          if (effectKind === 'wand_blast_wave') {
            const shatter = shatterImpact(targetEnemy, true);
            if (shatter.mult > 1) {
              dmg = Math.round(dmg * shatter.mult);
              this.addLog(`💥 Kinetic shatter! ${targetEnemy.name} takes +35% damage!`, 'positive');
            }
            const trapMsg = interactTrapsWithMagic(floor, targetEnemy.x, targetEnemy.y, 1, 'blast', this.events);
            if (trapMsg) this.addLog(trapMsg, 'info');
            const kdx = Math.sign(targetEnemy.x - hero.x);
            const kdy = Math.sign(targetEnemy.y - hero.y);
            let slammed = false;
            for (let step = 0; step < 2; step++) {
              const kx = targetEnemy.x + kdx;
              const ky = targetEnemy.y + kdy;
              const kc = getTile(floor, kx, ky);
              if (kc && isPassable(kc.type, false) && !this.getEnemyAt(kx, ky) && !(kx === hero.x && ky === hero.y)) {
                const ox = targetEnemy.x;
                const oy = targetEnemy.y;
                targetEnemy.x = kx;
                targetEnemy.y = ky;
                this.events.emit({ type: 'actor_moved', actorId: targetEnemy.id, fromX: ox, fromY: oy, toX: kx, toY: ky });
              } else {
                slammed = true;
                break;
              }
            }
            if (slammed) {
              const slamMult = activeSynergies.some((s) => s.id === 'gravity_crush') ? 1.5 : 1.0;
              dmg += Math.round((4 + item.level * 2) * slamMult);
              applyStatus(targetEnemy.statuses, 'paralysis', 2, 1, 'wall slam');
              this.addLog(`💥 ${targetEnemy.name} slams into the wall and is stunned!`, 'combat');
            }
          }
          if (effectKind === 'wand_regrowth') {
            dmg = Math.max(1, Math.round(dmg * 0.45));
            applyStatus(targetEnemy.statuses, 'crippled', 3, 1, 'regrowth');
          }
          dmg = exoticBolt(effectKind, targetEnemy, dmg, (t, tone) => this.addLog(t, tone));
          if (hero.subclass === 'warlock') {
            applyStatus(targetEnemy.statuses, 'weakness', 8, 1, 'soul mark');
          }
          if (this.hasChallenge('unstable_magic') && !isBow && !isTome && this.rng.chance(0.2)) {
            dmg = Math.round(dmg * 1.35);
            const surge = this.rng.pick(['burning', 'slow', 'weakness'] as const);
            applyStatus(hero.statuses, surge, 3, 1, 'wild arcana');
            this.addLog(`🌀 Wild Arcana surges! +35% bolt damage, but you suffer ${surge}!`, 'danger');
          }
        }

        this.events.emit({
          type: 'attack',
          attackerId: hero.id,
          defenderId: targetEnemy.id,
          damage: dmg,
          hit: true,
          surprise: false,
          crit: wasCrit,
          x: targetEnemy.x,
          y: targetEnemy.y,
        });
        hero.damageDealt += dmg;
        const wasAlive = targetEnemy.hp > 0;
        const dealt = measured(this.getFloor(), targetEnemy, hero, item, this.shieldBlock(targetEnemy, dmg), (t, tone) => this.addLog(t, tone));
        this.applyDamageToEnemy(targetEnemy, dealt, item.name, false);
        // Auric's Prism (legendary): a wand bolt splits once to the nearest other foe
        if (!isBow && !isTome && dmg > 1 && hasArtifact(hero, 'artifact_prism')) {
          const echo = prismSplitTarget(floor, targetEnemy);
          if (echo) {
            const half = Math.max(1, Math.round(dmg * 0.5));
            this.events.emit({ type: 'projectile', fromX: targetEnemy.x, fromY: targetEnemy.y, toX: echo.x, toY: echo.y, color: '#f0abfc', style: 'magic' });
            hero.damageDealt += half;
            this.applyDamageToEnemy(echo, this.shieldBlock(echo, half), "Auric's Prism", false);
            this.addLog(`🔺 The prism splits the bolt: ${echo.name} takes ${half}!`, 'combat');
          }
        }
        if (wasAlive && targetEnemy.hp <= 0 && !isBow && activeSynergies.some((s) => s.id === 'arcane_conduit') && this.rng.chance(0.25)) {
          item.charges = Math.min(item.maxCharges ?? 3, (item.charges ?? 0) + 1);
          this.addLog('✨ Arcane Conduit refunds 1 wand charge!', 'positive');
        }
        if (!isBow && !isTome) conduitArc(hero, item, floor, targetEnemy, this.state.turn, (t, tone) => this.addLog(t, tone));
        if (targetEnemy.hp > 0 && !targetEnemy.isAlly) {
          targetEnemy.aiState = 'hunting';
          targetEnemy.targetX = hero.x;
          targetEnemy.targetY = hero.y;
          targetEnemy.alerted = true;
        }
        this.addLog(`${item.name} strikes ${targetEnemy.name} for ${dealt} damage!`, 'combat');
      }
      const spark = !isBow && !isTome ? riftSpark(hero, item, floor.enemies, (e) => Boolean(getTile(floor, e.x, e.y)?.visible)) : null;
      if (spark) {
        this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: spark.foe.x, toY: spark.foe.y, color: '#38bdf8', style: 'magic' });
        const landed = this.shieldBlock(spark.foe, spark.damage);
        hero.damageDealt += landed;
        this.addLog(`✨ Rift Surge throws a spark at ${spark.foe.name} for ${landed}!`, 'positive');
        this.applyDamageToEnemy(spark.foe, landed, 'Rift Surge', false);
      }
    } else {
      this.addLog(`You fire ${item.name} into the dungeon.`, 'info');
    }

    this.finishHeroAction(1);
    return true;
  }

  public getWeaponArtInfo() {
    return getWeaponFamilyArt(this.state.hero.equipment.weapon);
  }

  /** Universal Weapon Art per weapon family (#2566): Sword Sweep, Spear Lunge, Axe Cleave, Dagger Backstab, Mace Stun. */
  public useWeaponArt(tx: number, ty: number): boolean {
    if (this.state.status !== 'playing') return false;
    const ok = useWeaponArtShared(
      {
        floor: this.getFloor(),
        hero: this.state.hero,
        rng: this.rng,
        events: this.events,
        log: (t, tone) => this.addLog(t, tone),
        enemyAt: (x, y) => this.getEnemyAt(x, y),
        hit: (target, n, source) => this.applyDamageToEnemy(target, this.shieldBlock(target, n), source, true),
      },
      tx,
      ty
    );
    if (!ok) return false;
    relicArtUsed(this.state.hero);
    this.finishHeroAction(1);
    return true;
  }
  public useDuelistAbility(tx: number, ty: number): boolean {
    return this.useWeaponArt(tx, ty);
  }

  // ---------------- DEBUG MODE ----------------

  /** The last choice: take the Crown and go, or give it back where the run has earned that (endings.ts). */
  public claimAmuletVictory(choice: CrownChoice = 'leave'): void {
    if (!this.state.hasAmulet || this.state.status !== 'playing') return;
    this.addLog(choice === 'return' ? 'You set the Crown down in the rock.' : 'You turn for the stair with the Crown under your arm.', 'boss');
    this.conclude(choice);
  }

  /** What the last screen may say about giving the Crown back, and whether it is on offer. */
  public crownOffer(): { canReturn: boolean; line: string } | null {
    if (!canReturnHeart(this.state.config.maxDepth) || this.state.config.endless) return null;
    const lean = leanOf(this.state);
    return { canReturn: Boolean(lean), line: lean ? RETURN_OFFER[lean] : NO_RETURN };
  }

  /** End the run well. The deeds decide which ending it is; the floor it happens on shows it. */
  private conclude(choice: CrownChoice): void {
    const s = this.state;
    s.ending = s.config.endless ? undefined : endingFor(s, s.config.maxDepth, choice === 'return' && s.hasAmulet ? 'return' : 'leave');
    s.status = 'victory';
    if (s.ending) settleEndingFloor(this.getFloor(), s.ending);
    this.syncMeta();
    this.events.emit({ type: 'run_end', outcome: 'victory', ending: s.ending, x: s.hero.x, y: s.hero.y });
    this.events.emit({ type: 'state_updated' });
  }

  public beginAmuletAscent(): void {
    if (!this.state.hasAmulet) return;
    this.state.ascending = true;
    this.addLog('The Crown leans in your arms toward the stair. Climb all the way back to Floor 1!', 'boss');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  /** Find the nearest visible living enemy + best thrown item for 1-tap Quick Throw (#2582 item 7). */
  public getQuickThrowOption(): { item: Item; enemy: Enemy; hitChance: number } | null {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const priority = ['caltrops', 'throwing_bola', 'throwing_hatchet', 'fishing_spear', 'throwing_knife', 'throwing_stone', 'grave_salt_pouch', 'smoke_bomb'];
    const thrownItems = hero.inventory.filter((i) => i.category === 'thrown');
    if (thrownItems.length === 0) return null;
    thrownItems.sort((a, b) => {
      const ia = priority.indexOf(a.templateId);
      const ib = priority.indexOf(b.templateId);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    const visibleEnemies = floor.enemies
      .filter((e) => {
        if (e.hp <= 0 || e.isAlly) return false;
        const c = getTile(floor, e.x, e.y);
        if (!c?.visible) return false;
        const d = chebyshev(hero.x, hero.y, e.x, e.y);
        return d >= 1 && d <= 7 && hasLineOfSight(floor, hero.x, hero.y, e.x, e.y) && shotReaches(floor, hero.x, hero.y, e.x, e.y);
      })
      .sort((a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y));
    if (visibleEnemies.length === 0) return null;
    const enemy = visibleEnemies[0];
    // salt is kept for what it works on
    const item = thrownItems.find((i) => !(i.templateId === 'grave_salt_pouch' && !isUnliving(enemy) && !(enemy.shield ?? 0)));
    if (!item) return null;
    const hitInfo = computeHitChance(floor, hero, enemy, item);
    return { item, enemy, hitChance: hitInfo.percent };
  }

  /** Dev: do enough of one kind of thing for the deep to take a view (endings.ts), then put the Crown in hand. */
  public debugLean(way: 'flame' | 'dark' | 'rest' | 'balance' | 'none', crown = true): void {
    const lists: Record<string, DeedId[]> = {
      flame: ['wick_shrine', 'black_hearth'], dark: ['veiled_shrine', 'veiled_peddler'], rest: ['choir_circle', 'lair_terror', 'kept_flame'],
      balance: ['wick_shrine', 'black_hearth', 'veiled_shrine', 'veiled_peddler'], none: [],
    };
    const ch = this.state.chronicle!;
    for (const id of Object.keys(DEED_WEIGHT) as DeedId[]) delete ch.deeds[id];
    for (const id of lists[way]) noteDeed(ch, id, { depth: this.getFloor().depth, turn: this.state.turn });
    if (crown) this.state.hasAmulet = true;
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  /** Dev: the last step of the climb. */
  public debugConcludeClimb(): void {
    if (this.state.ascending && this.state.status === 'playing') this.conclude('leave');
  }

  /** Dev: die here and now of this. */
  public debugDie(source: string): void {
    this.debugGodMode = false;
    this.state.hero.hp = 1;
    this.state.hero.shield = 0;
    this.damageHero(9999, source);
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  /** Dev: lay a trace of an earlier hero on this floor. */
  public debugTrace(who: LegacyTrace): boolean {
    const floor = this.getFloor();
    floor.legacy = undefined;
    const placed = placeLegacy(floor, { ...this.state.config, legacy: [{ ...who, depth: floor.depth }] }, () => this.allocId());
    if (placed) this.initSchedulerForFloor(floor);
    this.recomputeFOV();
    this.events.emit({ type: 'state_updated' });
    return Boolean(placed);
  }

  public debugJumpFloor(depth: number): void {
    const clamped = Math.max(1, Math.min(this.state.config.maxDepth, depth));
    if (!this.state.floors[clamped]) {
      const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${clamped}`)) >>> 0;
      const generated = generateFloor(clamped, nextSeed, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth, false, 1, this.state.config.unlockedEncounters ?? [], { cast: this.state.config.seed, lessons: !this.state.config.knowsGenre });
      this.applyChallengesToFloor(generated);
      this.applyPityToFloor(generated);
      this.settleMeeting(generated);
      this.state.floors[clamped] = generated;
    }
    this.setCurrentDepth(clamped);
    const f = this.state.floors[clamped];
    this.state.hero.x = f.entrance.x;
    this.state.hero.y = f.entrance.y;
    this.state.hero.deepestFloor = Math.max(this.state.hero.deepestFloor, clamped);
    this.initSchedulerForFloor(f);
    this.recomputeFOV();
    this.addLog(`[DEBUG] Warped to Floor ${clamped}.`, 'system');
    this.syncMeta();
    this.events.emit({ type: 'floor_changed', depth: clamped });
    this.announcePity();
    this.events.emit({ type: 'state_updated' });
  }

  /** Boss Rush draft pools (#2585 item 8), shared with co-op (#2589 item 6). */
  private rollRushDraft(stage: number): string[] {
    return rollRushDraftItems(this.rng, stage);
  }

  /** Drop a thrown item where it lands. Over a chasm or in lava it is gone for good; returns false then. */
  private dropThrown(x: number, y: number, item: Item): boolean {
    return dropThrown(this.getFloor(), x, y, item, (t, tone) => this.addLog(t, tone));
  }

  /** The depth of a Boss Rush stage's boss floor. */
  private static rushDepth(stage: number): number {
    return (stage + 1) * 5;
  }

  /** Take one item from the open Boss Rush draft, then step onto the next boss floor (#2585 item 8). */
  public pickRushDraft(templateId: string): boolean {
    const rush = this.state.rush;
    if (!rush || !rush.draft.includes(templateId) || this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const stage = rush.stage;
    const t = ITEM_TEMPLATES[templateId];
    const maxGear = stage >= 5 ? 6 : 3;
    const level = t.category === 'weapon' || t.category === 'armor' || t.category === 'ring' || t.category === 'wand' ? Math.min(maxGear, Math.floor(stage / 2) + 1) : 0;
    const qty = templateId === 'potion_healing' ? 3 : templateId === 'scroll_upgrade' ? 2 : 1;
    const item = createItemFromTemplate(templateId, this.allocId(), { identified: true, level, quantity: qty });
    this.addItemToInventory(item);
    if (!this.state.identifiedTemplates.includes(templateId)) this.state.identifiedTemplates.push(templateId);
    if ((t.category === 'weapon' || t.category === 'armor') && (t.strReq ?? 10) <= getEffectiveStrength(hero) + 1) {
      hero.strength = Math.max(hero.strength, t.strReq ?? 10);
      this.equipItem(item.id);
    }
    this.addLog(`🎁 Drafted ${this.getDisplayName(item)}.`, 'loot');
    rush.draft = [];
    // levels to match the boss: 3 / 7 / 11 / 15 / 19 (and up to 35 in Endless Boss Rush)
    this.matchLevel(Math.min(35, 3 + stage * 4));
    this.enterBossTrial(stage);
    this.addLog(`⚔️ Boss Trial ${stage + 1}: ${REGION_META[getRegionForDepth(this.state.currentDepth)].name}, Floor ${this.state.currentDepth}.`, 'boss');
    this.syncMeta();
    this.events.emit({ type: 'floor_changed', depth: this.state.currentDepth });
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Raise the hero to `target`, each level a talent pick, and heal: a boss trial meets you at its own strength. */
  private matchLevel(target: number): void {
    const hero = this.state.hero;
    while (hero.level < target) {
      hero.level++;
      hero.maxHp += 5;
      hero.attackSkill += 1;
      hero.defenseSkill += 1;
      hero.expToNext = 5 + hero.level * 5;
      hero.talentPoints += 1;
    }
    if (hero.talentPoints > 0) hero.pendingLevelUpChoices = this.generateLevelUpChoices();
    hero.hp = hero.maxHp;
    this.recalcHeroDerived();
  }

  private enterBossTrial(stage: number): void {
    const hero = this.state.hero;
    const depth = GameEngine.rushDepth(stage);
    const seedN = (hashSeed(this.state.config.seed) ^ hashSeed(`rush-${depth}`)) >>> 0;
    const f = generateFloor(depth, seedN, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth, false, 1, this.state.config.unlockedEncounters ?? [], { cast: this.state.config.seed, lessons: !this.state.config.knowsGenre });
    this.applyChallengesToFloor(f);
    this.state.floors[depth] = f;
    this.setCurrentDepth(depth);
    hero.x = f.entrance.x;
    hero.y = f.entrance.y;
    hero.deepestFloor = Math.max(hero.deepestFloor, depth);
    this.initSchedulerForFloor(f);
    this.recomputeFOV();
  }

  /** Endless Depths is offered after any full 25-floor win that didn't ascend. */
  public canContinueEndless(): boolean {
    return this.state.status === 'victory' && !this.state.ascending && this.state.config.maxDepth === 25 && !this.state.config.endless && !this.state.config.bossRush && !isSideRun(this.state.config);
  }

  /** Carry the run on below the final boss: scaling floors with no end; the run is scored by depth when it ends. */
  public continueEndless(): boolean {
    if (!this.canContinueEndless()) return false;
    this.state.config.endless = true;
    this.state.ending = undefined;
    this.state.config.maxDepth = 999;
    this.state.status = 'playing';
    const depth = 26;
    if (!this.state.floors[depth]) {
      const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${depth}`)) >>> 0;
      const generated = generateFloor(depth, nextSeed, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth, false, 1, this.state.config.unlockedEncounters ?? [], { cast: this.state.config.seed, lessons: !this.state.config.knowsGenre });
      this.applyChallengesToFloor(generated);
      this.state.floors[depth] = generated;
    }
    this.setCurrentDepth(depth);
    const f = this.state.floors[depth];
    this.state.hero.x = f.entrance.x;
    this.state.hero.y = f.entrance.y;
    this.state.hero.deepestFloor = Math.max(this.state.hero.deepestFloor, depth);
    this.state.abyssalContract = rollAbyssalContract(this.state.config.seed, depth, this.state.hero, { envKills: this.state.envKills, darkKills: this.state.darkKills });
    this.initSchedulerForFloor(f);
    this.recomputeFOV();
    const rMeta = REGION_META[f.region];
    this.addLog(`🌀 You step past the shattered throne into the Abyssal Descent (${rMeta.name} — Floor 26).`, 'boss');
    this.addLog(`🌀 ${this.state.abyssalContract.name}: ${this.state.abyssalContract.desc}`, 'loot');
    this.syncMeta();
    this.events.emit({ type: 'floor_changed', depth });
    this.events.emit({ type: 'region_enter', region: f.region, depth, title: `Abyssal ${rMeta.name} — Floor 26`, subtitle: REGION_ARRIVAL_SUBTITLE[f.region], chapter: true });
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Continue Boss Rush past Stage 5 into endless remixed guardian stages. */
  public canContinueEndlessRush(): boolean {
    return Boolean(this.state.config.bossRush && this.state.status === 'victory' && (this.state.rush?.stage ?? 0) >= 4);
  }

  public continueEndlessRush(): boolean {
    if (!this.canContinueEndlessRush() || !this.state.rush) return false;
    this.state.config.endlessRush = true;
    this.state.config.endless = true;
    this.state.config.maxDepth = 999;
    this.state.status = 'playing';
    this.state.rush.stage += 1;
    this.state.rush.draft = this.rollRushDraft(this.state.rush.stage);
    this.addLog(`🔥 Endless Boss Rush Stage ${this.state.rush.stage + 1}: draft your next reward!`, 'boss');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** On the climb: a pursuer beaten or a flame relit quiets the Crown, once a floor. Whatever can't see its bearer loses the trail. */
  private calmCrown(floor: DungeonFloor): void {
    if (!this.state.ascending || floor.crownPursuerCleared) return;
    floor.crownPursuerCleared = true;
    const hero = this.state.hero;
    const heal = Math.min(hero.maxHp - hero.hp, Math.max(4, Math.round(hero.maxHp * 0.15)));
    hero.hp += heal;
    addFuel(hero, 30);
    for (const e of floor.enemies) {
      if (e.hp <= 0 || e.isAlly || e.isBoss || e.pursuer || getTile(floor, e.x, e.y)?.visible) continue;
      e.aiState = 'wandering';
      e.alerted = false;
    }
    this.addLog(`👑 The Crown settles for now (+${heal} health, +30 oil). What you can't see has lost your trail.`, 'positive');
  }

  /** Crown Ascent extraction pulse: wake dormant stragglers and spawn region-border Abyssal Pursuers. */
  private triggerAscentPursuit(floor: DungeonFloor): void {
    const hero = this.state.hero;
    for (const e of floor.enemies) {
      if (e.hp > 0 && !e.isAlly && !e.isBoss) {
        e.aiState = 'hunting';
        e.alerted = true;
        e.targetX = hero.x;
        e.targetY = hero.y;
      }
    }
    const isBoundary = floor.depth === 24 || floor.depth === 19 || floor.depth === 14 || floor.depth === 9 || floor.depth === 4;
    if (!isBoundary || floor.crownPursuerCleared) return;
    const spot = floor.tiles.findIndex((t, i) => {
      const x = i % floor.width;
      const y = Math.floor(i / floor.width);
      return t.type === TileType.Floor && Math.max(Math.abs(x - hero.x), Math.abs(y - hero.y)) >= 4 && !floor.enemies.some((e) => e.x === x && e.y === y);
    });
    if (spot < 0) return;
    const px = spot % floor.width;
    const py = Math.floor(spot / floor.width);
    const kind: EnemyKind = floor.depth >= 20 ? 'evil_eye' : floor.depth >= 15 ? 'dwarf_warlock' : floor.depth >= 10 ? 'chain_binder' : 'brute';
    const pursuer = createEnemyFromTemplate(kind, this.allocId(), px, py, this.state.config.difficulty);
    applyEliteAffix(pursuer, 'swift');
    pursuer.name = `Abyssal Pursuer (${pursuer.name})`;
    pursuer.pursuer = true;
    pursuer.aiState = 'hunting';
    pursuer.alerted = true;
    pursuer.targetX = hero.x;
    pursuer.targetY = hero.y;
    floor.enemies.push(pursuer);
    this.addLog(`👑 The Crown pulses! ${pursuer.name} rises to bar your climb out of ${REGION_META[floor.region].name}!`, 'danger');
  }

  /** Dev: put the hero on a free tile beside this floor's quest-giver (for looking at NPC models in place). */
  public debugVisitQuestNpc(): boolean {
    const floor = this.getFloor();
    const npc = floor.questNpc;
    if (!npc) return false;
    const hero = this.state.hero;
    for (const [dx, dy] of [[0, 2], [1, 2], [-1, 2], [2, 0], [-2, 0], [0, -2], [0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const x = npc.x + dx;
      const y = npc.y + dy;
      const t = getTile(floor, x, y);
      if (!t || !isPassable(t.type) || floor.enemies.some((e) => e.x === x && e.y === y)) continue;
      hero.x = x;
      hero.y = y;
      this.recomputeFOV();
      this.addLog(`[DEBUG] Beside the ${npc.npcName}.`, 'system');
      this.events.emit({ type: 'state_updated' });
      return true;
    }
    return false;
  }

  /** Dev: step to the middle of the next room (cycles), to look at each room's dressing. Returns the room's kind. */
  private debugRoomCursor = -1;
  public debugNextRoom(): string | null {
    const floor = this.getFloor();
    if (floor.rooms.length === 0) return null;
    const hero = this.state.hero;
    for (let n = 0; n < floor.rooms.length; n++) {
      this.debugRoomCursor = (this.debugRoomCursor + 1) % floor.rooms.length;
      const r = floor.rooms[this.debugRoomCursor];
      const cx = Math.floor(r.x + r.w / 2);
      const cy = Math.floor(r.y + r.h / 2);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]]) {
        const t = getTile(floor, cx + dx, cy + dy);
        if (!t || !isPassable(t.type) || floor.enemies.some((e) => e.x === cx + dx && e.y === cy + dy)) continue;
        hero.x = cx + dx;
        hero.y = cy + dy;
        this.recomputeFOV();
        this.addLog(`[DEBUG] Room ${r.id} (${r.kind}, ${r.w}×${r.h}).`, 'system');
        this.events.emit({ type: 'state_updated' });
        return r.kind;
      }
    }
    return null;
  }

  /** Dev: stand a few steps from the middle of room `roomId` (screenshot probes), and run the per-step checks there. */
  public debugGoToRoom(roomId: number): boolean {
    const floor = this.getFloor();
    const r = floor.rooms[roomId];
    if (!r) return false;
    const cx = r.x + (r.w - 1) / 2;
    const cy = r.y + (r.h - 1) / 2;
    let best: { x: number; y: number; d: number } | null = null;
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        const t = getTile(floor, x, y);
        if (!t || t.roomId !== r.id || !isPassable(t.type) || floor.enemies.some((e) => e.x === x && e.y === y)) continue;
        // on the camera's near side (screen-down is +x +y), about two and a half tiles out, so the room's middle
        // sits just above the hero in the frame
        const d = Math.abs(Math.hypot(x - cx, y - cy) - 2.5) + (x + y < cx + cy + 1 ? 3 : 0);
        if (!best || d < best.d) best = { x, y, d };
      }
    }
    if (!best) return false;
    this.state.hero.x = best.x;
    this.state.hero.y = best.y;
    this.recomputeFOV();
    // #40 Branch sub-floor 2 guaranteed relic pedestal
    if (floor.branch?.subFloor === 2 && !floor.branch.relicClaimed && floor.branch.relicPos?.x === this.state.hero.x && floor.branch.relicPos?.y === this.state.hero.y) {
      this.claimBranchRelic();
    }

    afterHeroStep(this.delveCtx());
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public debugRevealFloor(): void {
    const floor = this.getFloor();
    for (const tile of floor.tiles) {
      tile.explored = true;
      if (tile.type === TileType.DoorSecret) tile.type = TileType.DoorClosed;
      if (tile.type === TileType.TrapHidden) tile.type = TileType.TrapRevealed;
    }
    this.addLog('[DEBUG] Floor revealed.', 'system');
    this.events.emit({ type: 'state_updated' });
  }

  public debugSpawnItem(templateId: string, level = 0): void {
    if (!ITEM_TEMPLATES[templateId]) return;
    const item = createItemFromTemplate(templateId, this.allocId(), { level, identified: true });
    this.addItemToInventory(item);
    this.addLog(`[DEBUG] Spawned ${this.getDisplayName(item)}.`, 'system');
    this.events.emit({ type: 'state_updated' });
  }

  public debugSpawnEnemy(kind: EnemyKind): void {
    const floor = this.getFloor();
    const occupied = new Set<number>([this.state.hero.y * floor.width + this.state.hero.x]);
    for (const e of floor.enemies) if (e.hp > 0) occupied.add(e.y * floor.width + e.x);
    const pos = adjacentOpenTile(floor, this.state.hero.x, this.state.hero.y, occupied);
    if (!pos) return;
    const enemy = createEnemyFromTemplate(kind, this.allocId(), pos.x, pos.y, this.state.config.difficulty);
    floor.enemies.push(enemy);
    this.scheduler.add(enemy.id, this.state.time + 1);
    this.addLog(`[DEBUG] Spawned ${enemy.name}.`, 'system');
    this.events.emit({ type: 'state_updated' });
  }

  /** Dev only: the floor was edited by hand; put everyone on it back in the turn order. */
  public debugResync(): void {
    this.initSchedulerForFloor(this.getFloor());
    this.recomputeFOV();
  }

  /** Dev only: a noise out of nowhere, then a turn passes. */
  public debugNoise(x: number, y: number, radius: number): void {
    makeNoise(this.getFloor(), x, y, radius, this.events);
    this.finishHeroAction(1);
  }

  public debugFullHeal(): void {
    const h = this.state.hero;
    h.hp = h.maxHp;
    h.shield = h.maxShield;
    h.torchFuel = TORCH_MAX;
    h.hunger = 0;
    h.sanity = SANITY.max;
    h.darkTurns = h.hollowNotice = h.hollowStage = 0;
    h.statuses = [];
    this.addLog('[DEBUG] Restored HP, Shield, torch oil and hunger.', 'system');
    this.events.emit({ type: 'state_updated' });
  }

  /** Dev only: put sanity at a value (the meters that follow from it settle on the next turn). */
  public debugSetSanity(v: number): void {
    const h = this.state.hero;
    h.sanity = Math.max(0, Math.min(SANITY.max, v));
    this.addLog(`[DEBUG] Sanity set to ${Math.round(h.sanity)}.`, 'system');
    this.events.emit({ type: 'state_updated' });
  }

  /** Dev only: burn the torch out, or fill it again. */
  public debugSetTorch(fuel: number): void {
    this.state.hero.torchFuel = Math.max(0, Math.min(TORCH_MAX, fuel));
    this.recomputeFOV();
    this.addLog(`[DEBUG] Torch oil set to ${Math.round(this.state.hero.torchFuel)}.`, 'system');
    this.events.emit({ type: 'state_updated' });
  }

  /** Dev only: pass `turns` real turns on the spot. Stops for death or a foe in sight. Returns the turns passed. */
  public debugPassTurns(turns: number): number {
    let n = 0;
    while (n < turns && this.state.status === 'playing') {
      this.finishHeroAction(1);
      n++;
      if (this.getVisibleEnemies().some((e) => !e.isAlly)) break;
    }
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return n;
  }

  /** Dev only: call The Hollow now, whatever the depth or the meters say. */
  public debugSummonHollow(phase: 'stalk' | 'hunt'): boolean {
    const e = summonHollow(this.hollowCtx(), this.state.hero, phase);
    this.addLog(e ? `[DEBUG] The Hollow (${phase}) at ${e.x},${e.y}.` : '[DEBUG] No dark, reachable ground for The Hollow here.', 'system');
    this.events.emit({ type: 'state_updated' });
    return Boolean(e);
  }

  /** Dev only (test map panel): a killing blow refills HP instead. Not saved with the run. */
  public debugGodMode = false;

  /** Dev test map (core/testMap.ts): an open arena at this depth's region, replacing that floor for this run. */
  public debugLoadTestMap(depth = this.state.currentDepth): void {
    const d = Math.max(1, Math.min(this.state.config.maxDepth, depth));
    const f = buildTestMapFloor(d, (hashSeed(this.state.config.seed) ^ hashSeed(`test-${d}`)) >>> 0);
    this.state.floors[d] = f;
    this.state.boonOffer = undefined; // no starting-boon picker or floor bounty over the test map
    this.state.bounty = null;
    this.setCurrentDepth(d);
    this.state.hero.x = Math.floor(f.width / 2);
    this.state.hero.y = Math.floor(f.height / 2) + 3;
    this.initSchedulerForFloor(f);
    this.recomputeFOV();
    this.addLog(`[DEBUG] Test map loaded (${REGION_META[f.region].name}). Spawn monsters and items from the test panel.`, 'system');
    this.events.emit({ type: 'floor_changed', depth: d });
    this.events.emit({ type: 'state_updated' });
  }

  /** Spawn a monster on a tile (or the nearest open one), optionally as an elite, an ally, or asleep. */
  public debugSpawnEnemyAt(kind: EnemyKind, x: number, y: number, opts: { elite?: EliteAffix; ally?: boolean; asleep?: boolean } = {}): boolean {
    const floor = this.getFloor();
    const occupied = new Set<number>([this.state.hero.y * floor.width + this.state.hero.x]);
    for (const e of floor.enemies) if (e.hp > 0) occupied.add(e.y * floor.width + e.x);
    const cell = getTile(floor, x, y);
    const free = Boolean(cell && isPassable(cell.type)) && !occupied.has(y * floor.width + x);
    const pos = free ? { x, y } : adjacentOpenTile(floor, x, y, occupied);
    if (!pos) return false;
    const enemy = createEnemyFromTemplate(kind, this.allocId(), pos.x, pos.y, this.state.config.difficulty);
    if (opts.elite) applyEliteAffix(enemy, opts.elite);
    if (opts.ally) {
      enemy.isAlly = true;
      enemy.allyOwnerId = this.state.hero.id;
      enemy.allyTurnsLeft = 999;
    }
    enemy.aiState = opts.asleep ? 'sleeping' : 'hunting';
    if (!opts.asleep && !opts.ally) {
      enemy.alerted = true;
      enemy.targetX = this.state.hero.x;
      enemy.targetY = this.state.hero.y;
    }
    floor.enemies.push(enemy);
    this.scheduler.add(enemy.id, this.state.time + 1);
    this.recomputeFOV();
    this.addLog(`[DEBUG] Spawned ${enemy.name}${opts.elite ? ` (${opts.elite})` : ''}.`, 'system');
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Drop an item on a tile (identified, at the given upgrade level). */
  public debugDropItemAt(templateId: string, x: number, y: number, level = 0, quantity = 1): void {
    if (!ITEM_TEMPLATES[templateId]) return;
    const item = createItemFromTemplate(templateId, this.allocId(), { level, identified: true, quantity });
    this.getFloor().groundItems.push({ x, y, item });
    this.addLog(`[DEBUG] Dropped ${this.getDisplayName(item)}.`, 'system');
    this.events.emit({ type: 'state_updated' });
  }

  /**
   * Dev only: wear exactly these properties in a slot (gear is made for it if the slot is empty; other properties, the
   * tier and any curse come off). Returns the piece.
   */
  public debugWearProperties(slot: 'weapon' | 'armor' | 'ring' | 'ring2' | 'head' | 'hands' | 'feet', ids: readonly string[], templateId?: string): Item {
    const hero = this.state.hero;
    const tpl = templateId ?? hero.equipment[slot]?.templateId ?? { weapon: 'sword', armor: 'mail_armor', ring: 'ring_accuracy', ring2: 'ring_evasion', head: 'hood_gloam', hands: 'gloves_herbalist', feet: 'sandals_pilgrim' }[slot];
    const item = createItemFromTemplate(tpl, this.allocId(), { identified: true, level: hero.equipment[slot]?.level ?? 0 });
    for (const id of ids) {
      const d = AFFIX_BY_ID.get(id);
      if (!d) continue;
      item.affixes = [...(item.affixes ?? []), id];
      d.apply?.(item);
    }
    hero.equipment[slot] = item;
    hero.gear = undefined;
    this.recalcHeroDerived();
    this.events.emit({ type: 'state_updated' });
    return item;
  }

  /** Remove every monster on this floor (allies too). */
  /** Encounter laboratory: a fresh copy of a guardian's floor, with the hero just inside the arena. */
  public debugVisitBoss(depth: number): void {
    delete this.state.floors[depth];
    this.debugJumpFloor(depth);
    const room = bossRoom(this.getFloor());
    const spot = room && arenaTiles(this.getFloor()).sort((a, b) => a.y - b.y || Math.abs(a.x - room.x - room.w / 2) - Math.abs(b.x - room.x - room.w / 2))[0];
    if (spot) Object.assign(this.state.hero, { x: spot.x, y: spot.y });
    const boss = this.getFloor().enemies.find((e) => e.isBoss);
    if (boss) Object.assign(boss, { aiState: 'hunting', alerted: true });
    this.debugResync();
  }

  /** What the encounter rules see for the guardian on this floor, as if it were about to act. */
  private bossCtx(): MoveCtx | null {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const enemy = floor.enemies.find((e) => e.isBoss && e.hp > 0);
    if (!enemy) return null;
    const dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
    return {
      floor, enemy, hero, rng: this.rng, events: this.events, cb: this.makeEnvCallbacks(enemy), dmgMult: 1, dist,
      canSeeHero: dist <= 10 && hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, 10), allocId: () => this.allocId(), readyIn: () => 1,
    };
  }

  public debugBossChoices(): Choice[] {
    const c = this.bossCtx();
    return c ? explainBoss(c) : [];
  }

  /** Encounter laboratory: this guardian's floor as if the run had earned these ties. It wakes to them on its next turn. */
  public debugBossTies(ids: TieId[]): void {
    this.getFloor().ties = { ids };
    this.events.emit({ type: 'state_updated' });
  }

  /** Make the guardian start an attack now. Returns why it can't, or null. */
  public debugBossAttack(id: string): string | null {
    const c = this.bossCtx();
    if (!c) return 'no guardian here';
    const why = forceAttack(c, id);
    this.debugResync();
    this.events.emit({ type: 'state_updated' });
    return why;
  }

  /** Put the guardian on the line of a stage: it enters it on its next turn, exactly as in play. */
  public debugBossStage(stage: 2 | 3): void {
    const boss = this.getFloor().enemies.find((e) => e.isBoss && e.hp > 0);
    if (!boss) return;
    const asc = (this.state.config.ascensionLevel ?? 0) >= 4 ? 0.6 : 0.5;
    boss.bossPhase = (stage - 1) as 1 | 2;
    boss.stageWard = undefined;
    boss.windup = undefined;
    boss.hp = Math.floor(boss.maxHp * stageLines(asc)[stage - 2]);
    this.debugResync();
  }

  public debugClearEnemies(): void {
    const floor = this.getFloor();
    for (const e of floor.enemies) this.scheduler.remove(e.id);
    floor.enemies = [];
    this.addLog('[DEBUG] Cleared all monsters.', 'system');
    this.events.emit({ type: 'state_updated' });
  }

  // ---------------- INTERNAL MECHANICS ----------------

  /** Context for the shared potion/scroll effects (core/actions/consumables.ts, polish plan phase 5). */
  private consumeCtx(): ConsumeCtx {
    return {
      floor: this.getFloor(),
      hero: this.state.hero,
      rng: this.rng,
      events: this.events,
      log: (text, tone) => this.addLog(text, tone),
      identifyTemplate: (t) => this.identifyTemplate(t),
      isIdentified: (i) => this.isItemIdentified(i),
      displayName: (i) => this.getDisplayName(i),
      recalc: () => this.recalcHeroDerived(),
      findItem: (id) => this.findHeroItemById(id),
      visibleEnemies: () => this.getVisibleEnemies(),
      alertFloor: (x, y) => this.alertFloor(x, y),
      occupied: (x, y) => Boolean(this.getEnemyAt(x, y)),
      healMult: this.hasChallenge('scarce_healing') ? 0.6 : 1,
      difficulty: this.state.config.difficulty,
      turn: this.state.turn,
    };
  }

  private drinkPotion(item: Item): boolean {
    const hero = this.state.hero;
    this.consumeInventoryItem(item.id, 1);
    this.identifyTemplate(item.templateId);
    hero.itemsUsed++;
    bumpRunCounter(this.state, 'potions');
    applyPotion(this.consumeCtx(), item);
    fireGear(this.gearCtx(), hero, 'consume');
    this.finishHeroAction(1);
    return true;
  }

  private readScroll(item: Item, targetItemId?: string): boolean {
    const hero = this.state.hero;
    this.consumeInventoryItem(item.id, 1);
    this.identifyTemplate(item.templateId);
    hero.itemsUsed++;
    if (item.templateId === 'scroll_upgrade') bumpRunCounter(this.state, 'upgrades');
    applyScroll(this.consumeCtx(), item, targetItemId);
    fireGear(this.gearCtx(), hero, 'consume');
    this.finishHeroAction(1);
    return true;
  }

  private attackEnemy(enemy: Enemy, lunge = false): boolean {
    const hero = this.state.hero;
    const floor = this.getFloor();

    // A boss behind its stage ward (bossStages.ts) turns every blow
    const ward = wardStatus(floor, enemy);
    if (ward) {
      this.events.emit({
        type: 'attack',
        attackerId: hero.id,
        defenderId: enemy.id,
        damage: 0,
        hit: false,
        surprise: false,
        crit: false,
        x: enemy.x,
        y: enemy.y,
      });
      this.addLog(`🛡️ Your blow slides off ${enemy.name}'s ward. Destroy ${ward.label} first!`, 'boss');
      this.finishHeroAction(getHeroAttackDelay(hero));
      return true;
    }

    const surprise = willSurpriseAttack(floor, hero, enemy);
    hero.lastTargetEnemyId = enemy.id;

    // TODO #2: a riposte (a foe left open by a shield-blocked wind-up) is spent on this blow, hit or miss
    const riposte = !!enemy.riposteReady;
    enemy.riposteReady = false;
    const outcome = resolveHeroAttack(hero, enemy, this.rng, { surprise, floor });
    if (outcome.windupBroken) this.addLog(`${enemy.name}'s wind-up is broken by the blow's poise!`, 'positive');
    if (riposte) this.addLog('Riposte! Your blow lands in the open.', 'positive');
    // Gameplay depth phase 1: flank with a thrall, or strike a pinned/staggered foe (shared with co-op)
    const flank = outcome.hit && soloFlank(floor, enemy);
    const opening = outcome.hit && (isPinned(enemy) || riposte);
    if (outcome.hit) {
      capstoneBlow(hero, enemy, outcome, flank, this.state.turn);
      outcome.damage = applyTacticalBonus(outcome.damage, flank, opening, { flank: flankBonusFor(hero), opening: openingBonusFor(hero) });
      // #2594: Adaptive melee guard rewards alternating attack angles.
      const guard = evaluateAdaptiveGuard(enemy, enemy.x - hero.x, enemy.y - hero.y);
      if (guard.state === 'adapted') {
        outcome.damage = Math.max(1, Math.round(outcome.damage * guard.multiplier));
        this.addLog(`🛡️ ${enemy.name} adapts its guard to that angle (-25% dmg).`, 'info');
      } else if (guard.state === 'broken') {
        outcome.damage = Math.max(outcome.damage + 1, Math.round(outcome.damage * guard.multiplier));
        this.addLog(`⚔️ New attack angle breaks ${enemy.name}'s guard (+15% dmg)!`, 'positive');
      }
    }
    this.actedAs = 'attack';
    // TODO #7: a spear strike along a run of 2+ straight steps lunges: harder, and the foe is shoved back a tile
    const lungeOn = lunge && outcome.hit && weaponFamily(hero.equipment.weapon) === 'spear';
    if (lungeOn) outcome.damage = Math.max(outcome.damage + 1, Math.round(outcome.damage * 1.25));
    const recovery = (enemy.recoveryTurns ?? 0) > 0;
    if (outcome.hit && (flank || opening)) tryTempo(hero, this.state.turn, (t, tone) => this.addLog(t, tone));
    if (outcome.hit && !floor.plainSenses && (flank || opening || recovery)) {
      awardOpeningCharge(hero, (t, tone) => this.addLog(t, tone));
    }
    this.events.emit({
      type: 'attack',
      attackerId: hero.id,
      defenderId: enemy.id,
      damage: outcome.damage,
      hit: outcome.hit,
      graze: outcome.graze,
      surprise: outcome.surprise,
      crit: outcome.crit,
      tactical: { flank, opening, recovery: (enemy.recoveryTurns ?? 0) > 0 },
      x: enemy.x,
      y: enemy.y,
    });

    if (!outcome.hit) {
      hero.comboCount = 0;
      this.addLog(`You missed ${enemy.name}.`, 'info');
    } else {
      hero.damageDealt += outcome.damage;
      if (outcome.vampiricHeal && outcome.vampiricHeal > 0) {
        hero.hp = Math.min(hero.maxHp, hero.hp + outcome.vampiricHeal);
        this.events.emit({ type: 'heal', targetId: hero.id, amount: outcome.vampiricHeal, x: hero.x, y: hero.y });
      }
      if (outcome.shockArc) {
        for (const other of [...floor.enemies]) {
          if (other.id !== enemy.id && other.hp > 0 && chebyshev(other.x, other.y, enemy.x, enemy.y) <= 2) {
            const inWater = getTile(floor, other.x, other.y)?.type === TileType.Water;
            const arcDmg = Math.max(1, Math.round(outcome.damage * (inWater ? 0.75 : 0.5)));
            this.applyDamageToEnemy(other, arcDmg, 'shocking arc', false);
          }
        }
        const arced = floor.enemies.filter((o) => o.id === enemy.id || chebyshev(o.x, o.y, enemy.x, enemy.y) <= 2).map((o) => o.id);
        conductShock(this.shockCtx(), enemy.x, enemy.y, Math.round(outcome.damage * 0.5), arced);
      }
      if (hero.subclass === 'gladiator') {
        hero.comboCount = Math.min(8, hero.comboCount + 1);
        if (hero.comboCount >= 5 && enemy.hp > 0) {
          applyStatus(enemy.statuses, 'vulnerable', 2, 1, 'pit fighter');
        }
      }
      if (hero.subclass === 'battlemage' && hero.equipment.weapon?.templateId === 'mages_staff') {
        const st = hero.equipment.weapon;
        st.charges = Math.min(st.maxCharges ?? 4, (st.charges ?? 0) + 1);
        const wands = hero.inventory.filter((i) => i.category === 'wand');
        if (wands.some((w) => w.templateId === 'wand_fireblast') && this.rng.chance(0.25)) {
          applyStatus(enemy.statuses, 'burning', 3, 2, 'spellblade');
        } else if (wands.some((w) => w.templateId === 'wand_frost') && this.rng.chance(0.25)) {
          applyStatus(enemy.statuses, 'slow', 3, 1, 'spellblade');
        } else if (wands.some((w) => w.templateId === 'wand_lightning')) {
          outcome.damage += 2;
        } else if (wands.some((w) => w.templateId === 'wand_corruption') && this.rng.chance(0.25)) {
          applyStatus(enemy.statuses, 'weakness', 4, 1, 'spellblade');
        } else if (wands.some((w) => w.templateId === 'wand_regrowth')) {
          hero.shield = Math.min(Math.max(hero.maxShield, 6), hero.shield + 1);
        }
      }
      if (hero.subclass === 'assassin' && outcome.surprise && enemy.hp > 0) {
        applyStatus(enemy.statuses, 'bleeding', 3, 2, 'assassin');
      }
      if (hero.subclass === 'warlock' && hasStatus(enemy.statuses, 'weakness')) {
        const siphon = Math.max(1, Math.round(outcome.damage * 0.35));
        hero.hp = Math.min(hero.maxHp, hero.hp + siphon);
        addFuel(hero, 15);
        this.events.emit({ type: 'heal', targetId: hero.id, amount: siphon, x: hero.x, y: hero.y });
      }
      if (hero.subclass === 'paladin') {
        hero.shield = Math.min(Math.max(hero.maxShield, 8), hero.shield + 2);
      }
      const hpBefore = enemy.hp;
      const dealt = this.shieldBlock(enemy, outcome.damage);
      this.applyDamageToEnemy(enemy, dealt, hero.equipment.weapon?.name ?? 'fists', true);
      const tags = [outcome.surprise ? 'surprise!' : '', flank ? 'flank +20%!' : '', opening ? 'opening +30%!' : '', outcome.note ?? ''].filter(Boolean).join(', ');
      this.addLog(
        `You hit ${enemy.name} for ${dealt} damage${tags ? ` (${tags})` : ''}.`,
        outcome.surprise ? 'positive' : 'combat'
      );
      if (lungeOn && enemy.hp > 0 && !enemy.isBoss && enemy.scale < 1.2) {
        const lx = enemy.x + Math.sign(enemy.x - hero.x);
        const ly = enemy.y + Math.sign(enemy.y - hero.y);
        const beyond = getTile(floor, lx, ly);
        const clear =
          !!beyond &&
          isPassable(beyond.type, false) &&
          beyond.type !== TileType.Lava &&
          beyond.type !== TileType.TrapRevealed &&
          beyond.type !== TileType.TrapHidden &&
          !this.getEnemyAt(lx, ly) &&
          !(hero.x === lx && hero.y === ly);
        if (clear) {
          const fromX = enemy.x;
          const fromY = enemy.y;
          enemy.x = lx;
          enemy.y = ly;
          this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX, fromY, toX: lx, toY: ly });
          this.addLog(`🔱 Lunge! Your spear drives ${enemy.name} back a tile.`, 'positive');
        }
      }

      // Overkill & cleave momentum: heavy sweeping weapons carry excess damage onto an adjacent foe
      if (enemy.hp <= 0 && dealt > hpBefore) {
        const ratio = cleaveRatio(hero.equipment.weapon);
        const overkill = dealt - hpBefore;
        if (ratio > 0 && overkill > 0) {
          const cleaveTarget = floor.enemies.find(
            (o) =>
              o.id !== enemy.id &&
              o.hp > 0 &&
              !o.isAlly &&
              chebyshev(o.x, o.y, enemy.x, enemy.y) <= 1 &&
              chebyshev(o.x, o.y, hero.x, hero.y) <= 1
          );
          if (cleaveTarget) {
            const cleaveDmg = Math.max(1, Math.round(overkill * ratio));
            this.applyDamageToEnemy(cleaveTarget, cleaveDmg, `${hero.equipment.weapon?.name ?? 'heavy blow'} cleave`, false);
            hero.damageDealt += cleaveDmg;
            this.events.emit({
              type: 'attack',
              attackerId: hero.id,
              defenderId: cleaveTarget.id,
              damage: cleaveDmg,
              hit: true,
              surprise: false,
              crit: false,
              x: cleaveTarget.x,
              y: cleaveTarget.y,
            });
            this.addLog(`🪓 Your momentum cleaves into ${cleaveTarget.name} for ${cleaveDmg} overkill damage!`, 'combat');
          }
        }
      }
      gearOnBlow(this.gearCtx(), hero, enemy, outcome);
    }

    if (enemy.hp > 0) {
      enemy.aiState = 'hunting';
      enemy.targetX = hero.x;
      enemy.targetY = hero.y;
      enemy.alerted = true;
    }
    makeNoise(floor, hero.x, hero.y, blowLoudness(hero.equipment.weapon, outcome.surprise && enemy.hp <= 0, hero), this.events);

    this.finishHeroAction(getHeroAttackDelay(hero));
    return true;
  }

  /**
   * Gaol Bulwark tower shield (#2585 item 3): the hero's hits from the 3 tiles it faces lose 80%, unless its guard is
   * down (it just spent a turn turning). Explosions, fire, poison and allies on its flanks go around the shield.
   */
  private shieldBlock(enemy: Enemy, amount: number): number {
    const hero = this.state.hero;
    return guardedHit(this.getFloor(), enemy, hero.x, hero.y, amount, (t, tone) => this.addLog(t, tone));
  }

  private applyDamageToEnemy(enemy: Enemy, amount: number, source: string, isMelee: boolean): void {
    const floor = this.getFloor();
    // already slain and cleared away: a chain or a blast working from an older list must not kill (and pay) twice
    if (enemy.hp <= 0 && !floor.enemies.includes(enemy)) return;
    // Multi-stage bosses: nothing passes a ward, and one blow can't skip the rest of a stage
    let remaining = bossDamage(floor, enemy, amount, (this.state.config.ascensionLevel ?? 0) >= 4 ? 0.6 : 0.5, isMelee);
    if (remaining <= 0 && amount > 0) {
      this.events.emit({ type: 'boss_warded', enemyId: enemy.id, x: enemy.x, y: enemy.y });
      return;
    }
    if (enemy.shield && enemy.shield > 0 && remaining > 0) {
      const absorbed = Math.min(enemy.shield, remaining);
      enemy.shield -= absorbed;
      remaining -= absorbed;
      if (absorbed > 0 && remaining === 0) {
        this.addLog(`${enemy.name}'s arcane shield absorbs ${absorbed} damage (${enemy.shield} left)!`, 'info');
      }
    }
    enemy.hp -= remaining;
    this.events.emit({ type: 'damage', targetId: enemy.id, amount: remaining, source, x: enemy.x, y: enemy.y });

    // Swarm of Flies splits when hit by melee!
    if (isMelee && enemy.kind === 'swarm' && enemy.hp >= 6 && (enemy.splitCount ?? 0) < 2) {
      const occupied = new Set<number>([this.state.hero.y * floor.width + this.state.hero.x]);
      for (const e of floor.enemies) if (e.hp > 0) occupied.add(e.y * floor.width + e.x);
      const spot = adjacentOpenTile(floor, enemy.x, enemy.y, occupied);
      if (spot) {
        const halfHp = Math.floor(enemy.hp / 2);
        enemy.hp -= halfHp;
        enemy.splitCount = (enemy.splitCount ?? 0) + 1;
        const clone = createEnemyFromTemplate('swarm', this.allocId(), spot.x, spot.y, this.state.config.difficulty);
        clone.hp = halfHp;
        clone.maxHp = enemy.maxHp;
        clone.splitCount = enemy.splitCount;
        clone.aiState = 'hunting';
        clone.alerted = true;
        floor.enemies.push(clone);
        this.scheduler.add(clone.id, this.state.time + 1);
        this.addLog('The Swarm of Flies splits in two!', 'combat');
      }
    }

    // #29: Mire Sovereign shocked in its own pool
    if (
      enemy.kind === 'mire_sovereign' &&
      remaining > 0 &&
      (source.toLowerCase().includes('lightning') || source === 'charged water') &&
      getTile(floor, enemy.x, enemy.y)?.type === TileType.Water
    ) {
      recordFloorCounterplay(floor, 'counter_mire');
    }

    // #28: Volatile elite leaks sparks when struck; Mirror-Carapace reflects ranged/magic hits
    if (enemy.eliteAffix === 'volatile' && remaining > 0 && enemy.hp > 0) {
      igniteArea(floor, enemy.x, enemy.y, 0);
      this.addLog(`🌋 ${enemy.name} leaks volatile sparks!`, 'danger');
    }
    if (
      !isMelee &&
      enemy.eliteAffix === 'mirror_carapace' &&
      remaining > 0 &&
      enemy.hp > 0 &&
      source !== 'mirror_carapace' &&
      !hasStatus(enemy.statuses, 'paralysis') &&
      (enemy.recoveryTurns ?? 0) <= 0
    ) {
      const reflected = Math.max(1, Math.round(remaining * 0.35));
      this.damageHero(reflected, `${enemy.name} (Mirror-Carapace)`);
      this.addLog(`🪞 ${enemy.name}'s Mirror-Carapace reflects ${reflected} damage back at you!`, 'danger');
    }

    // Fetid Rat releases toxic gas when struck!
    if (enemy.kind === 'fetid_rat' && enemy.hp > 0 && this.rng.chance(0.5)) {
      releaseGas(floor, enemy.x, enemy.y, 1, 5);
    }

    // Phase-Shifting (blinking) elite teleports 2-3 tiles away on melee hit unless rooted or on cooldown
    if (
      isMelee &&
      enemy.eliteAffix === 'blinking' &&
      enemy.hp > 0 &&
      !enemy.blinkCooldown &&
      !hasStatus(enemy.statuses, 'rooted') &&
      !hasStatus(enemy.statuses, 'paralysis')
    ) {
      const candidates: { x: number; y: number }[] = [];
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          if (d < 2 || d > 3) continue;
          const bx = enemy.x + dx;
          const by = enemy.y + dy;
          const bc = getTile(floor, bx, by);
          if (
            bc &&
            isPassable(bc.type, false) &&
            !(bx === this.state.hero.x && by === this.state.hero.y) &&
            !floor.enemies.some((o) => o.hp > 0 && o.x === bx && o.y === by)
          ) {
            candidates.push({ x: bx, y: by });
          }
        }
      }
      if (candidates.length > 0) {
        const dest = this.rng.pick(candidates);
        const ox = enemy.x;
        const oy = enemy.y;
        enemy.x = dest.x;
        enemy.y = dest.y;
        enemy.blinkCooldown = 3;
        this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: ox, fromY: oy, toX: dest.x, toY: dest.y });
        this.addLog(`🌀 ${enemy.name} phase-shifts away!`, 'combat');
      }
    }

    if (enemy.hp <= 0 && !this.settling.has(enemy)) {
      this.settling.add(enemy);
      try { this.handleEnemyDeath(enemy, source); } finally { this.settling.delete(enemy); }
    }
  }

  /** Foes whose death is being worked out: an on-kill effect that strikes one again must not kill (and pay) twice. */
  private readonly settling = new Set<Enemy>();

  private handleEnemyDeath(enemy: Enemy, source = ''): void {
    const floor = this.getFloor();
    const hero = this.state.hero;
    // The Hollow pays nothing, so it can't be farmed: no experience, coin, loot, kill count or on-kill effects
    if (enemy.kind === 'hollow') {
      this.scheduler.remove(enemy.id);
      floor.enemies = floor.enemies.filter((e) => e.id !== enemy.id);
      this.events.emit({ type: 'death', actorId: enemy.id, x: enemy.x, y: enemy.y, isHero: false });
      this.addLog(hollowSlain(floor, enemy, hero, this.state.turn), 'positive');
      return;
    }
    if (!enemy.isAlly) {
      capstoneKill(hero, this.state, enemy, source, this.state.turn, (t, tone) => this.addLog(t, tone));
      if (enemy.pursuer) {
        this.state.score += 250;
        this.addLog(`🌟 ${enemy.name} falls (+250 score).`, 'positive');
        this.calmCrown(floor);
      }
    }
    // The gas or fire that killed the hero can kill on in the same turn. The dead don't heal, strike or learn from it: a level
    // gained then left a lost run with 5 health (nightly of 27 December)
    const lived = this.state.status !== 'dead';
    // round 2: Grave Salt mends you on every kill
    const saltHeal = enemy.isAlly || !lived ? 0 : Math.min(relicKillHeal(hero, floor.depth), hero.maxHp - hero.hp);
    if (saltHeal > 0) {
      hero.hp += saltHeal;
      this.events.emit({ type: 'heal', targetId: hero.id, amount: saltHeal, x: hero.x, y: hero.y });
    }
    if (!enemy.isAlly && lived) fireGear(this.gearCtx(), hero, 'kill', { foe: enemy });
    // Emberwake Lantern (legendary): every kill feeds the torch, within a per-floor cap
    const wake = enemy.isAlly ? 0 : emberwakeOil(hero, floor.depth);
    if (wake > 0) addFuel(hero, wake);
    // #48: Weapon family mastery feat tracking
    if (!enemy.isAlly) {
      const fam = weaponFamily(hero.equipment.weapon);
      if (fam) {
        const dist = chebyshev(hero.x, hero.y, enemy.x, enemy.y);
        const cond =
          (fam === 'spear' && dist === 2) ||
          (fam === 'axe' && ((enemy.shield ?? 0) > 0 || enemy.dr >= 3 || hasStatus(enemy.statuses, 'barkskin'))) ||
          (fam === 'dagger' && (hasStatus(hero.statuses, 'invisibility') || enemy.aiState === 'sleeping')) ||
          (fam === 'mace' && (hasStatus(enemy.statuses, 'paralysis') || hasStatus(enemy.statuses, 'crippled'))) ||
          (fam === 'sword' && Boolean(hero.riposte));
        const res = recordWeaponMasteryKill(this.state.weaponMasteryKills, fam, cond);
        this.state.weaponMasteryKills = res.progress;
        if (res.unlockedNow) {
          this.addLog(`🏆 Weapon Mastery unlocked for ${fam}!`, 'positive');
        }
      }
    }
    this.resolveChampionDeath(floor, enemy);
    this.scheduler.remove(enemy.id);
    floor.enemies = floor.enemies.filter((e) => e.id !== enemy.id);
    hero.kills++;
    noteKill(this.state.chronicle, enemy.kind);
    if (hero.subclass === 'berserker' && hero.rage >= 10) {
      hero.shield = Math.min(Math.max(hero.maxShield, 6), hero.shield + 2);
    }
    if (hero.subclass === 'freerunner' && !hasStatus(hero.statuses, 'haste')) {
      applyStatus(hero.statuses, 'haste', 2, 1, 'windrunner');
    }
    if (hero.subclass === 'assassin' && hasStatus(hero.statuses, 'bleeding') === false && enemy.statuses.some((s) => s.source === 'assassin')) {
      const cloak = hero.inventory.find((i) => i.templateId === 'cloak_of_shadows');
      if (cloak && cloak.maxCharges && (cloak.charges ?? 0) < cloak.maxCharges) {
        cloak.charges = (cloak.charges ?? 0) + 1;
      }
    }
    this.events.emit({ type: 'death', actorId: enemy.id, x: enemy.x, y: enemy.y, isHero: false, isBoss: enemy.isBoss });
    leaveCarrion(floor, enemy);
    const panicked = breakSwarmMorale(floor, enemy, this.events);
    if (panicked > 0) {
      this.addLog(`🏳️ With ${enemy.name} slain, ${panicked === 1 ? 'a nearby minion panics' : `${panicked} nearby minions scatter in panic`}!`, 'positive');
    }
    // A Shard Caller's mites crumble with it (#2585 item 3)
    const mites = floor.enemies.filter((e) => e.summonerId === enemy.id);
    if (mites.length > 0) {
      for (const m of mites) {
        this.scheduler.remove(m.id);
        this.events.emit({ type: 'death', actorId: m.id, x: m.x, y: m.y, isHero: false, isBoss: false });
      }
      floor.enemies = floor.enemies.filter((e) => e.summonerId !== enemy.id);
      this.addLog(`The crystal mites shatter as ${enemy.name} falls!`, 'positive');
    }

    // Award EXP if hero is not overleveled
    if (lived && hero.level <= enemy.maxLvl) {
      const xpMult = (floor.modifier === 'swarm' ? 1.25 : 1.0) * lengthXpMult(this.state.config.maxDepth);
      const xpGain = Math.max(1, Math.round(enemy.exp * xpMult));
      hero.exp += xpGain;
      this.addLog(`You defeated ${enemy.name} (+${xpGain} XP).`, enemy.isBoss ? 'boss' : 'positive');
      while (hero.exp >= hero.expToNext) {
        hero.exp -= hero.expToNext;
        hero.level++;
        hero.maxHp += 5;
        hero.hp = Math.min(hero.maxHp, hero.hp + 5);
        hero.attackSkill += 1;
        hero.defenseSkill += 1;
        hero.expToNext = 5 + hero.level * 5;
        hero.talentPoints += 1;
        hero.pendingLevelUpChoices = this.generateLevelUpChoices();
        this.recalcHeroDerived();
        this.events.emit({
          type: 'level_up',
          level: hero.level,
          x: hero.x,
          y: hero.y,
          actorId: hero.id,
          statsText: '+5 HP  +1 ATK  +1 DEF',
        });
        this.addLog(`Level Up! You reached Level ${hero.level} (+5 Max HP, choose a talent!).`, 'positive');
      }
    } else {
      this.addLog(`You defeated ${enemy.name}.`, 'positive');
    }

    // coin the foe leaves: trinkets that draw it out, what it carried, and an elite's purse (economy.ts)
    for (const quantity of foeGold(enemy, { ring: wornRing(hero, 'ring_wealth'), weapon: hero.equipment.weapon }, this.rng)) {
      floor.groundItems.push({ x: enemy.x, y: enemy.y, item: createItemFromTemplate('gold', this.allocId(), { quantity }) });
    }

    // Soul Harvest synergy: heal +3 HP on kill if an ally is active
    if (
      lived &&
      floor.enemies.some((e) => e.isAlly && e.hp > 0) &&
      getActiveSynergiesForHero(hero).some((s) => s.id === 'soul_harvest') &&
      hero.hp < hero.maxHp
    ) {
      hero.hp = Math.min(hero.maxHp, hero.hp + 3);
      this.events.emit({ type: 'heal', targetId: hero.id, amount: 3, x: hero.x, y: hero.y });
    }

    // Loot drops
    if (enemy.kind === 'crab' && this.rng.chance(0.4)) {
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate('mystery_meat', this.allocId()),
      });
    } else if (enemy.kind === 'swarm' && this.rng.chance(0.25)) {
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate('potion_healing', this.allocId()),
      });
    }

    // Quest progress (slay / flawless duel)
    const killLine = questOnKill(floor, enemy);
    if (killLine) this.addLog(`📜 ${killLine}`, 'positive');

    // Carried treasure (Mimic chests!)
    if (enemy.carriedItems && enemy.carriedItems.length > 0) {
      for (const ci of enemy.carriedItems) {
        floor.groundItems.push({ x: enemy.x, y: enemy.y, item: ci });
      }
      this.addLog(`The Mimic bursts open, spilling its stolen treasure!`, 'loot');
    }

    // Elite affixed monster guaranteed bonus loot (#2553)
    if (enemy.isElite && !enemy.isBoss && enemy.kind !== 'mimic') {
      const dropTpl = this.rng.pick(ELITE_DROPS);
      const bonusLvl = dropTpl.startsWith('ring_') || dropTpl.startsWith('wand_') ? 1 : 0;
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        // inventory overhaul: elite gear rolls its tier as elite loot
        item: rollLoot(createItemFromTemplate(dropTpl, this.allocId(), { level: bonusLvl }), floor.depth, 'elite', this.state.config.seed, { lean: hero }),
      });
      // #52: Elites have a 30% chance to also drop a rare elemental rune
      if (this.rng.chance(0.3)) {
        const runeTpl = this.rng.pick(RUNE_TEMPLATES);
        floor.groundItems.push({
          x: enemy.x,
          y: enemy.y,
          item: createItemFromTemplate(runeTpl, this.allocId(), { identified: true }),
        });
      }
      this.addLog(`★ Elite ${enemy.name} dropped bonus treasure!`, 'loot');
    }

    // Explosive & Volatile Elite fiery detonation on death (#2553, #28)
    if (enemy.eliteAffix === 'explosive' || enemy.eliteAffix === 'volatile') {
      this.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 1, color: '#f97316' });
      igniteArea(floor, enemy.x, enemy.y, 1);
      if (chebyshev(enemy.x, enemy.y, hero.x, hero.y) <= 1) {
        const blast = Math.max(5, Math.round(enemy.maxDmg * 1.1));
        this.damageHero(blast, `${enemy.name} (explosive death)`);
        this.addLog(`💥 ${enemy.name} explodes violently for ${blast} fiery damage!`, 'danger');
      } else {
        this.addLog(`💥 ${enemy.name} explodes in a burst of flames!`, 'combat');
      }
    }

    // Skeleton death bone-shrapnel explosion!
    if (enemy.kind === 'skeleton' && chebyshev(enemy.x, enemy.y, hero.x, hero.y) <= 1) {
      const boom = this.rng.int(3, 8);
      this.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 1, color: '#e2e8f0' });
      this.damageHero(boom, 'skeleton bone explosion');
      this.addLog(`The Skeleton explodes into sharp bones for ${boom} damage!`, 'danger');
    }

    // #26: Undead leave a bone pile unless burned or over lava/chasm
    if ((enemy.kind === 'skeleton' || enemy.kind === 'dwarf_ghoul') && !enemy.isAlly) {
      const dCell = getTile(floor, enemy.x, enemy.y);
      if (dCell && dCell.fire <= 0 && dCell.type !== TileType.Lava && dCell.type !== TileType.Chasm) {
        dCell.bonePile = enemy.kind;
      }
    }

    // Any Regional Boss Defeated (Floors 5,10,15,20,25 in Full Run; Floors 3,6,10 in Short Run)!
    if (enemy.isBoss && isBossDepth(floor.depth, this.state.config.maxDepth)) {
      floor.bossDefeated = true;
      const cpId = afterBossSlain(this.delveCtx(), enemy);
      if (cpId) {
        recordBossCounterplay(this.state, cpId);
        // Also offer a bonus relic if they haven't maxed out or grant +50 gold
        this.gainGold(50);
      }
      for (const cell of floor.tiles) {
        if (cell.type === TileType.BossExitLocked) {
          cell.type = TileType.DoorOpen;
        }
      }
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate('gold', this.allocId(), { quantity: bossGold(floor.depth) }),
      });
      this.bossLoot(floor, enemy.x, enemy.y);
      // Legendary trophy on Floors 5-20; Endless Echoes drop an Awakening Spark + Upgrade Scroll
      if (floor.depth > 25) {
        this.state.abyssalEchoesFelled = (this.state.abyssalEchoesFelled ?? 0) + 1;
        if (floor.depth >= 30 && !this.state.config.bossRush && !hero.abyssalRelicBonus) {
          hero.abyssalRelicBonus = 1;
          this.addLog('🏺 The echo leaves room behind it: you can carry a third relic.', 'boss');
        }
        floor.groundItems.push({ x: enemy.x, y: enemy.y, item: createItemFromTemplate('awakening_spark', this.allocId(), { identified: true }) });
        floor.groundItems.push({ x: enemy.x, y: enemy.y, item: createItemFromTemplate('scroll_upgrade', this.allocId(), { identified: true }) });
        this.addLog(`🔥 ${enemy.name} leaves behind an Awakening Spark and a Scroll of Upgrade!`, 'loot');
      } else {
        const trophy = bossTrophy(enemy.kind);
        if (trophy) {
          const item = makeLegendary(trophy, this.allocId(), (t, id) => createItemFromTemplate(t, id));
          floor.groundItems.push({ x: enemy.x, y: enemy.y, item });
          this.addLog(`★ ${enemy.name} leaves something behind: ${item.name}.`, 'loot');
        }
      }
      this.addLog(
        floor.depth === this.state.config.maxDepth && !this.state.config.endless
          ? `${enemy.name} shatters into dust! The chamber holding the Crown of the Shattered Heart is unsealed!`
          : `${enemy.name} is vanquished! The exit to the next region is now unsealed!`,
        'boss'
      );
      // round 2 relics: choose one of three (not in Boss Rush, which has its own draft, nor after the last boss)
      if (!this.state.config.bossRush && this.state.config.practice === undefined && floor.depth < this.state.config.maxDepth) {
        const offer = rollRelicOffer(this.state.config.seed, floor.depth, hero.runRelics ?? [], relicPool(this.state.config.unlockedRelics));
        if (offer.length) {
          hero.relicOffer = offer;
          this.addLog('🏺 A relic stirs in the dust: choose one to carry for the rest of the run.', 'loot');
        }
      }
      if (this.state.config.practice !== undefined) {
        this.state.status = 'victory';
        this.addLog(`🏆 ${enemy.name} falls in ${this.state.turn} turns.`, 'boss');
        this.syncMeta();
      }
      // Boss Rush (#2585 item 8): straight to the next draft, or the win after the fifth boss (or keep climbing in Endless Rush)
      const rush = this.state.rush;
      if (this.state.config.bossRush && rush && floor.depth === GameEngine.rushDepth(rush.stage)) {
        if (rush.stage >= 4 && !this.state.config.endlessRush) {
          this.state.status = 'victory';
          this.addLog(`🏆 Boss Rush complete in ${this.state.turn} turns!`, 'boss');
          this.syncMeta();
        } else {
          rush.stage += 1;
          rush.draft = this.rollRushDraft(rush.stage);
          this.addLog(`🎁 Pick your reward, then Boss Trial ${rush.stage + 1} awaits.`, 'boss');
        }
      }
    }
    this.updateAbyssalContract(false);
  }

  private damageHero(amount: number, source: string, attackerId?: string): void {
    const hero = this.state.hero;
    if (amount <= 0 || this.state.status !== 'playing') return;
    amount = softened(hero, amount, source, Boolean(attackerId));
    // Early floors: once per floor, a damage-over-time tick leaves you at 1 HP instead of killing you (#2589 item 2)
    if (
      hero.hp - amount <= 0 &&
      hero.hp > 1 &&
      DOT_SOURCES.has(source) &&
      this.state.config.difficulty === 'normal' &&
      !this.state.config.heroic &&
      this.state.currentDepth <= 4 &&
      this.state.dotMercyFloor !== this.state.currentDepth
    ) {
      this.state.dotMercyFloor = this.state.currentDepth;
      amount = hero.hp - 1;
      // and the status that would have killed you wears off, so the save is a real second chance
      const kind = ({ poison: 'poison', burning: 'burning', bleeding: 'bleeding', 'caustic ooze': 'corrosion' } as const)[
        source as 'poison' | 'burning' | 'bleeding' | 'caustic ooze'
      ];
      if (kind) removeStatus(hero.statuses, kind);
      this.addLog(`🫀 You cling to life against the ${source}! (once per floor on the first floors) Get clear and heal!`, 'danger');
    }
    if (tryEmberHeart(hero, this.state.currentDepth, amount)) {
      amount = hero.hp - 1;
      this.addLog(`🔥 Ember Heart! Your torch flares and holds you up (-${EMBERHEART_COST} oil).`, 'positive');
    }
    hero.hp = Math.max(0, hero.hp - amount);
    hero.damageTaken += amount;
    recordHeroDamage(this.state, source, amount);
    trySecondWind(hero, this.state.currentDepth, this.events, (t, tone) => this.addLog(t, tone));
    const duelLine = questOnHeroHit(this.getFloor(), source, attackerId);
    if (duelLine) this.addLog(`📜 ${duelLine}`, 'danger');
    if (hero.subclass === 'berserker') {
      hero.rage = Math.min(30, hero.rage + Math.max(2, amount));
    }
    this.events.emit({ type: 'damage', targetId: hero.id, amount, source, x: hero.x, y: hero.y, color: '#ef4444' });
    fireGear(this.gearCtx(), hero, 'hurt', { damage: amount });

    if (hero.hp <= 0 && this.debugGodMode) {
      hero.hp = hero.maxHp;
      this.addLog(`[DEBUG] God mode: ${source} would have killed you; HP restored.`, 'system');
    }
    if (hero.hp <= 0) {
      this.state.status = 'dead';
      this.state.causeOfDeath = `Slain by ${source} on Floor ${floorNumber(this.state)}`;
      this.events.emit({ type: 'death', actorId: hero.id, x: hero.x, y: hero.y, isHero: true });
      this.addLog(`You were killed by ${source}...`, 'danger');
      this.events.emit({ type: 'run_end', outcome: 'dead', x: hero.x, y: hero.y });
    }
  }

  /** What the action being resolved was, when it wasn't a plain step or wait (Echo elites repeat it, #2607). */
  private actedAs: Hero['lastHeroAction'];

  private heroSpot(): string {
    const { currentDepth, hero } = this.state;
    return `${currentDepth}:${hero.x},${hero.y}`;
  }

  private finishHeroAction(cost: number): void {
    const hero = this.state.hero;
    const at = this.heroSpot();
    hero.lastHeroAction = this.actedAs ?? (at !== this.state.actedFrom ? 'move' : 'wait');
    this.actedAs = undefined;
    this.state.actedFrom = at;
    const questLine = questOnStep(this.getFloor(), hero.x, hero.y, hero.inventory);
    if (questLine) this.addLog(`📜 ${questLine}`, 'positive');
    this.scheduler.spend(hero.id, cost);
    this.state.turn += 1;

    // Advance simulation until it is the hero's turn again (or hero dies)
    const floor = this.getFloor();
    const prevIntTime = Math.floor(this.state.time);
    let safety = 0;

    while (this.state.status === 'playing' && safety < 250) {
      safety++;
      const next = this.scheduler.peekNext(hero.id);
      if (!next) break;
      this.state.time = next.nextTime;

      if (next.actorId === hero.id) {
        break;
      }

      const enemy = floor.enemies.find((e) => e.id === next.actorId);
      if (!enemy || enemy.hp <= 0) {
        this.scheduler.remove(next.actorId);
        continue;
      }

      // A sealed champion stays in its room until the player commits to the duel. Other enemies act normally.
      const waitingChampion = floor.challengeRooms?.some(
        (ch) => ch.championId === enemy.id && ch.doorCoords?.length && !ch.triggered && !ch.completed &&
          getTile(floor, enemy.x, enemy.y)?.roomId === ch.roomId
      );
      if (waitingChampion) {
        this.scheduler.spend(enemy.id, 1);
        continue;
      }

      // Tick enemy statuses once per action
      const standingWater = getTile(floor, enemy.x, enemy.y)?.type === TileType.Water;
      const stTick = tickStatuses(enemy.statuses, standingWater, 1);
      if (stTick.damage > 0) {
        this.applyDamageToEnemy(enemy, stTick.damage, stTick.damageSource, false);
        if (enemy.hp <= 0) continue;
      }

      const asc = this.state.config.ascensionLevel ?? 0;
      const countBefore = floor.enemies.length;
      const res = runEnemyTurn(enemy, floor, hero, this.rng, this.events, this.makeEnvCallbacks(enemy), {
        enemyDmgMult: (asc >= 5 ? 1.15 : 1.0) * (asc >= 4 && enemy.isBoss ? 1.15 : 1.0),
        phaseThreshold: asc >= 4 ? 0.6 : 0.5,
        allocId: () => this.allocId(),
        readyIn: (id) => this.scheduler.getNextTime(id) - this.state.time,
        run: () => this.state,
      });
      this.scheduler.spend(enemy.id, res.timeSpent);
      // Foes the AI summoned this turn (crystal mites, boss retainers) join the turn order
      if (floor.enemies.length !== countBefore) {
        for (const e of floor.enemies) {
          if (e.hp > 0 && !this.scheduler.has(e.id)) this.scheduler.add(e.id, this.state.time + 1);
        }
      }
    }

    // World ticks for each full turn unit elapsed
    const newIntTime = Math.floor(this.state.time);
    const fullTurns = Math.max(1, newIntTime - prevIntTime);
    for (let t = 0; t < fullTurns && this.state.status === 'playing'; t++) {
      this.tickHeroSurvivalAndWorld();
    }

    this.recomputeFOV();
    this.updateBounty(false);
    this.updateAbyssalContract(false);
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  /** Evaluate the active Endless Abyssal Contract live or on floor exit, awarding gold and a 3-choice Abyssal Cache. */
  private updateAbyssalContract(leaving: boolean): void {
    const c = this.state.abyssalContract;
    if (!c || c.status !== 'active' || c.depth !== this.state.currentDepth || this.state.status !== 'playing') return;
    const next = evaluateAbyssalContract(c, this.state.hero, leaving, this.getFloor(), { envKills: this.state.envKills, darkKills: this.state.darkKills });
    if (next === c.status) return;
    c.status = next;
    if (next === 'failed') {
      this.addLog(`🌀 Contract failed: ${c.name}.`, 'info');
      return;
    }
    this.gainGold(c.rewardGold);
    this.state.abyssalDepthsCleared = (this.state.abyssalDepthsCleared ?? 0) + 1;
    this.state.score += abyssalScaling(c.depth).scoreBonus;
    this.state.hero.abyssalCacheOffer = rollAbyssalCacheOffer(this.state.config.seed, c.depth);
    this.addLog(`🌀 ${c.name} fulfilled! +${c.rewardGold}g, and an Abyssal Cache opens for you.`, 'loot');
  }

  /** Claim one option from the 3-choice Abyssal Cache offered upon finishing an Endless Contract. */
  public chooseAbyssalCache(optionId: AbyssalCacheOptionId): boolean {
    if (this.state.status !== 'playing') return false;
    const def = claimAbyssalCache(this.state.hero, optionId, (tpl, quantity) => this.addItemToInventory(createItemFromTemplate(tpl, this.allocId(), { quantity, identified: true })), (n) => this.gainGold(n));
    if (!def) return false;
    this.addLog(`${def.icon} Abyssal Cache claimed — ${def.name}: ${def.desc}`, 'loot');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  private startFloorBounty(floor: DungeonFloor): void {
    const b = rollFloorBounty(this.state.config.seed, floor, this.state.hero, this.state.turn);
    this.state.bounty = b;
    if (floor.merchant && !floor.merchant.met && !floor.merchant.closed) {
      const def = MERCHANT_DEFS[floor.merchant.kind];
      this.addLog(`${def.icon} Fresh boot prints and a dropped coin: ${floor.merchant.kind === 'lampless' ? 'and they stop where the light does. Something is trading' : floor.merchant.wandering ? 'someone is trading' : 'a merchant keeps shop'} somewhere on this floor.`, 'loot');
    }
    if (b) this.addLog(`${BOUNTY_META[b.kind].icon} Floor bounty — ${BOUNTY_META[b.kind].name}: ${b.goal} (optional)`, 'loot');
  }

  /** Check this floor's bounty after an action, and pay out when it is met (#2589 item 7). */
  /** What leaving now would make of the floor's bounty. Asks with a copy: a survey notes down what it counts. */
  private bountyOnLeaving(): ReturnType<typeof evaluateBounty> | null {
    const b = this.state.bounty;
    if (!b || b.status !== 'active' || b.depth !== this.state.currentDepth) return null;
    return evaluateBounty({ ...b }, this.getFloor(), this.state.hero, this.state.turn, true);
  }

  private updateBounty(leaving: boolean): void {
    const b = this.state.bounty;
    if (!b || b.status !== 'active' || b.depth !== this.state.currentDepth || this.state.status !== 'playing') return;
    const next = evaluateBounty(b, this.getFloor(), this.state.hero, this.state.turn, leaving);
    if (next === b.status) return;
    b.status = next;
    const meta = BOUNTY_META[b.kind];
    if (next === 'failed') {
      this.addLog(`${meta.icon} Bounty missed: ${meta.name}.`, 'info');
      return;
    }
    const hero = this.state.hero;
    this.gainGold(b.rewardGold);
    const item = createItemFromTemplate(b.rewardItem, this.allocId(), { identified: true });
    this.addItemToInventory(item);
    this.state.bountiesDone = (this.state.bountiesDone ?? 0) + 1;
    this.addLog(`${meta.icon} Bounty complete — ${meta.name}! +${b.rewardGold} gold and ${item.name}.`, 'loot');
    this.gainMerchantReputation('completing a floor bounty');
    this.events.emit({ type: 'item_pickup', x: hero.x, y: hero.y, itemName: `Bounty: ${meta.name}` });
  }

  public getBountyLabel(): string | null {
    const b = this.state.bounty;
    if (!b || b.depth !== this.state.currentDepth) return null;
    return bountyLabel(b, this.state.turn);
  }

  /** Take one of the three starting boons on offer (#2589 item 8). */
  public chooseStartBoon(id: string): boolean {
    const offer = this.state.boonOffer;
    if (!offer || !offer.includes(id)) return false;
    const ok = grantBoon(
      this.state.hero,
      id,
      this.state.config.seed,
      () => this.allocId(),
      (i) => this.addItemToInventory(i),
      (t) => this.identifyTemplate(t),
      (t, tone) => this.addLog(t, tone)
    );
    if (!ok) return false;
    this.state.boon = id;
    this.state.boonOffer = undefined;
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Turn down the pending edge offer (no edge applied). An action, so recorded runs replay it. */
  public declineEdge(): void {
    this.state.hero.edgeOffer = undefined;
  }

  /** Round 2: choose the edge for the item a Scroll of Upgrade took to +2 or +4. */
  public chooseEdge(itemId: string, edge: string): boolean {
    const hero = this.state.hero;
    const offer = hero.edgeOffer;
    if (!offer || offer.itemId !== itemId || !offer.options.includes(edge)) return false;
    hero.edgeOffer = undefined;
    const item = ownItem(hero, itemId);
    if (!item || !applyEdge(item, edge)) return false;
    const def = EDGE_BY_ID.get(edge)!;
    this.addLog(`${def.icon} Your ${this.getDisplayName(item)} is now ${def.name}: ${def.text}`, 'loot');
    this.recalcHeroDerived();
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Round 2: take one of the relics on offer (or none). When every slot is full, `replace` names the one to give up. */
  public chooseRelic(id: string, replace?: string): boolean {
    const hero = this.state.hero;
    const offer = hero.relicOffer;
    if (!offer?.length) return false;
    // '' turns the offer down; an id that isn't in it is refused and the offer stands
    if (id && !offer.includes(id)) return false;
    hero.relicOffer = undefined;
    if (id) {
      const lost = takeRelic(hero, id, replace);
      const def = RELIC_BY_ID.get(id)!;
      this.addLog(`${def.icon} You take the ${def.name}${lost ? `, leaving the ${RELIC_BY_ID.get(lost)?.name ?? lost} behind` : ''}.`, 'loot');
    }
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Aids picked on the way in, for a run nobody has taken a step in. */
  public chooseAids(raw: unknown): boolean {
    const cfg = this.state.config;
    if (this.state.turn > 0 || cfg.practice || cfg.scenario) return false;
    const ids = sanitizeAids(raw);
    cfg.aids = ids.length ? ids : undefined;
    this.state.hero.aid = aidMults(ids);
    return true;
  }

  public skipStartBoon(): void {
    this.state.boonOffer = undefined;
    this.events.emit({ type: 'state_updated' });
  }

  /**
   * What the hero's damage-over-time statuses and the gas under them will still deal (#2589 item 2). `lethal` means
   * that, doing nothing, it kills: the HUD turns the status chip red and auto-walk stops.
   */
  public getDotForecast(): DotForecast & { gas: number; lethal: boolean } {
    const hero = this.state.hero;
    const floor = this.getFloor();
    const cell = getTile(floor, hero.x, hero.y);
    const f = forecastStatusDamage(hero.statuses, cell?.type === TileType.Water);
    const gas =
      cell && cell.toxicGas > 0.8 && !hasStatus(hero.statuses, 'magic_immunity') ? Math.max(1, Math.round(1 + floor.depth * 0.4)) : 0;
    const healing = hasStatus(hero.statuses, 'healing');
    return { ...f, gas, lethal: !healing && f.total + gas * 2 >= hero.hp };
  }

  /** Standing in gas or fire? */
  public isHeroInHazard(): boolean {
    const hero = this.state.hero;
    const cell = getTile(this.getFloor(), hero.x, hero.y);
    if (!cell) return false;
    // lava too: a hero left on it (knocked back, levitation ran out) burns every turn, and resting there killed them
    // brimstone armour takes no harm from fire or lava (environment.ts), so neither is a hazard to escape in it
    // (phase 6 §4: a brimstone bot kept being told to leave lava it was safe on, then walked back)
    const brimstone = hero.equipment.armor?.glyph === 'brimstone';
    const onLava = cell.type === TileType.Lava && !hasStatus(hero.statuses, 'levitation') && !brimstone;
    return cell.toxicGas > 0.35 || (cell.fire > 0 && !brimstone) || onLava;
  }

  /** First step of the shortest walk to the nearest tile free of gas, fire and lava (#2589 item 2 'Escape gas'). */
  public getEscapeStep(): { x: number; y: number } | null {
    const hero = this.state.hero;
    const floor = this.getFloor();
    const w = floor.width;
    const start = hero.y * w + hero.x;
    const prev = new Int32Array(w * floor.height).fill(-2);
    prev[start] = -1;
    const q = [start];
    for (let qi = 0; qi < q.length && qi < 600; qi++) {
      const i = q[qi];
      const x = i % w;
      const y = (i / w) | 0;
      const t = floor.tiles[i];
      if (i !== start && t.toxicGas <= 0.35 && t.fire <= 0) {
        let cur = i;
        while (prev[cur] !== start) cur = prev[cur];
        return { x: cur % w, y: (cur / w) | 0 };
      }
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (!inBounds(floor, nx, ny)) continue;
          const j = ny * w + nx;
          if (prev[j] !== -2) continue;
          const nt = floor.tiles[j];
          if (!isPassable(nt.type, false) || nt.type === TileType.Lava || nt.type === TileType.Chasm) continue;
          if (nt.type === TileType.TrapRevealed) continue;
          if (diagonalBlocked(floor, x, y, dx, dy)) continue; // a step round a wall corner is refused, and the hero stayed in the gas
          if (floor.enemies.some((e) => e.hp > 0 && e.x === nx && e.y === ny)) continue;
          prev[j] = i;
          q.push(j);
        }
      }
    }
    return null;
  }

  /** Step out of gas or fire towards the nearest clear tile. */
  public escapeHazard(): boolean {
    if (this.state.status !== 'playing' || !this.isHeroInHazard()) return false;
    const step = this.getEscapeStep();
    if (!step) return false;
    const hero = this.state.hero;
    return this.moveOrAct(step.x - hero.x, step.y - hero.y);
  }

  private tickHeroSurvivalAndWorld(): void {
    const hero = this.state.hero;
    const floor = this.getFloor();
    const standingWater = getTile(floor, hero.x, hero.y)?.type === TileType.Water;

    // Hero statuses
    const tick = tickStatuses(hero.statuses, standingWater, 1);
    if (tick.heal > 0 && hero.hp < hero.maxHp) {
      hero.hp = Math.min(hero.maxHp, hero.hp + tick.heal);
      this.events.emit({ type: 'heal', targetId: hero.id, amount: tick.heal, x: hero.x, y: hero.y });
    }
    if (tick.damage > 0) {
      this.damageHero(tick.damage, tick.damageSource);
      if (this.state.status !== 'playing') return;
    }

    // The torch (gameplay depth phase 2): burns at the hero's stance; guttering is the old starvation, with the same
    // 1-floor warning grace and drain. Ascension II and Thin Oil burn it faster.
    const asc = this.state.config.ascensionLevel ?? 0;
    const burnMult = asc >= 2 && this.state.turn % 7 === 0 ? 2 : 1;
    const fuelBefore = hero.torchFuel ?? 0;
    const warn = burnTorch(hero, burnMult);
    tickColouredOils(hero, floor, (text, tone) => this.addLog(text, tone)); // TODO #11
    tickWind(hero, floor, this.state.turn, (text, tone) => this.addLog(text, tone)); // TODO #12
    if ((hero.sporeTurns ?? 0) > 0) hero.sporeTurns = (hero.sporeTurns ?? 0) - 1; // TODO #15
    tickBlackout(floor, this.state.turn, (text, tone) => this.addLog(text, tone)); // TODO #18
    fadeTrails(floor); // TODO #20
    tickEcosystem(floor, [hero], this.state.turn);
    tickSetPieces(floor, [hero], (text, tone) => this.addLog(text, tone));
    const works: WorksCtx = { floor, heroes: [hero], events: this.events, log: (t, tone) => this.addLog(t, tone) };
    const shifted = tickDisturbances(works);
    if (tickWorks(works, (x, y) => isLit(floor, x, y)) || shifted) this.recomputeFOV();
    const fuelAfter = hero.torchFuel ?? 0;
    if (fuelBefore > fuelAfter) recordTorchOil(this.state, fuelBefore - fuelAfter);
    if (warn === 'low') {
      this.addLog('🕯️ Your torch is burning low. Look for lamp oil, or kindle a wall sconce.', 'info');
    } else if (warn === 'dim') {
      this.addLog('⚠️ Your torch sputters! Refuel soon — or turn it low to stretch the oil.', 'danger');
    } else if (warn === 'dying') {
      this.addLog(`⚠️ Your torch is nearly out: about ${Math.max(1, Math.round((hero.torchFuel ?? 0) / Math.max(0.1, fuelBefore - fuelAfter)))} turns of flame left.`, 'danger');
    } else if (warn === 'ember') {
      this.addLog("🧰 Your torch dies, and the Pilgrim's Ember Box breathes it back to life! (The ember rekindles in 500 turns.)", 'positive');
    } else if (warn === 'gutter' && this.state.config.scenario === 'one_ember') {
      this.state.status = 'dead';
      this.state.causeOfDeath = `Your one ember went out on Floor ${floorNumber(this.state)}`;
      this.addLog('🕯️ Your one ember goes out.', 'danger');
      this.events.emit({ type: 'run_end', outcome: 'dead', x: hero.x, y: hero.y });
      return;
    } else if (warn === 'gutter') {
      this.recomputeFOV();
      this.addLog('⚠️ Your torch gutters out! In the cold dark your wounds stop mending and hunger comes faster.', 'danger');
    }
    // Omens in the dark (darkOmens.ts): an unseen, awake foe is heard; more often as the flame weakens
    const omen = hearOmen(floor, hero, this.state.turn);
    if (omen) {
      this.addLog(omen.text, 'danger');
      this.events.emit({ type: 'distant_sound', x: omen.x, y: omen.y, kind: omen.kind });
    }
    // Sanity and what comes of it (actions/darkness.ts)
    tickDarkness(this.hollowCtx(), hero);
    if (this.state.chronicle) tickChronicle(this.state.chronicle, hero, floor);
    tickLegacy({ floor, events: this.events, log: (t, tone) => this.addLog(t, tone) }, hero);
    tickGear(this.gearCtx(), hero);
    tickArtifactBreath(hero);
    // Hunger (core/hunger.ts): the only need that costs health, and it never kills
    const hungerWarn = tickHunger(hero);
    if (hungerWarn) {
      const w = hungerWarningText(hungerWarn, 'You');
      this.addLog(w.text, w.tone);
    }

    const hasChalice = Boolean(workingArtifact(hero, 'artifact_chalice'));
    const regenRing = wornRing(hero, 'ring_regeneration');
    const baseRegen = hasChalice ? 4 : regenRing ? Math.max(3, 10 - 2 * (regenRing.level + 1)) : 10;
    // Ascension II (Thin Oil): a body in the cold knits a third slower
    const regenEvery = regenEveryFor(hero, (this.state.config.ascensionLevel ?? 0) >= 2 ? Math.round(baseRegen * 1.5) : baseRegen);
    const guttering = isGuttering(hero);
    // phase 3 Beacon: a bright torch mends you every 8 turns
    if (beaconTick(hero, this.state.turn)) mendTick(floor, hero, this.restRule());
    // Starving bites 1 HP every STARVING_BITE_EVERY (20) turns, never below 1 HP. A guttered torch costs no health, but nothing mends in the dark.
    if (starvationBites(hero, this.state.turn)) {
      this.damageHero(1, 'starvation');
      if (this.state.status !== 'playing') return;
    } else if (!guttering && hero.hp < hero.maxHp && !hungerBlocksRegen(hero) && this.state.turn % regenEvery === 0) {
      // Natural regeneration when the torch is lit and you are not hungry (faster with Chalice or Ring of Regeneration!)
      // ... as far as rest goes here (wounds.ts)
      mendTick(floor, hero, this.restRule());
    }

    // Auto-identify worn rings after 15 turns (#2579 item 5)
    for (const ring of wearRings(hero)) this.addLog(`You realize you are wearing a ${this.getDisplayName(ring)}!`, 'positive');

    // Collapse cracking bridges into Chasm (#2580 item 5)
    if (floor.crackingBridges && floor.crackingBridges.length > 0) {
      for (const b of floor.crackingBridges) {
        const bc = getTile(floor, b.x, b.y);
        if (bc && bc.type === TileType.CollapsingBridge) {
          bc.type = TileType.Chasm;
        }
      }
      floor.crackingBridges = [];
    }

    // Tick active Timed Arena challenge rooms (#2579 item 7)
    this.tickChallengeSeals(floor);
    if (floor.challengeRooms) {
      for (const ch of floor.challengeRooms) {
        if (ch.kind === 'timed_arena' && ch.triggered && !ch.completed) {
          ch.turnsLeft = Math.max(0, (ch.turnsLeft ?? 1) - 1);
          if (ch.turnsLeft <= 0) {
            ch.completed = true;
            const room = floor.rooms.find((r) => r.id === ch.roomId);
            if (room) {
              const cx = Math.floor(room.x + room.w / 2);
              const cy = Math.floor(room.y + room.h / 2);
              floor.chests.push({
                id: this.allocId(),
                x: cx,
                y: cy,
                opened: false,
                locked: false,
                items: [
                  createItemFromTemplate('scroll_upgrade', this.allocId()),
                  createItemFromTemplate(
                    this.rng.pick(['ring_evasion', 'ring_energy', 'ring_accuracy', 'wand_disintegration', 'wand_blast_wave']),
                    this.allocId(),
                    { level: 2 }
                  ),
                  createItemFromTemplate('gold', this.allocId(), { quantity: ECONOMY.income.arenaChest }),
                ],
              });
              this.events.emit({ type: 'explosion', x: cx, y: cy, radius: 1, color: '#facc15' });
              this.addLog('🏆 TIMED ARENA CLEARED! A Golden Reward Chest appears in the center!', 'loot');
            }
          }
        }
      }
    }

    lanternSweep(floor, hero, (t, tone) => this.addLog(t, tone));
    tickRelics(hero);
    syncShieldStatus(hero);

    // Vanguard Aegis Sigil shield recharge
    if (hero.equipment.armor?.hasSeal && hero.shield < hero.maxShield) {
      hero.shieldRegenAccum += hungerRechargeMult(hero);
      if (hero.shieldRegenAccum >= sealRegenEveryFor(hero, 12, effectiveStance(hero) === 'bright')) {
        hero.shieldRegenAccum = 0;
        hero.shield = Math.min(hero.maxShield, hero.shield + sigilKnits(hero));
      }
    }

    // Passive recharge for Wands, Rune Rod, Smokeweave Mantle, Ember Psalter, and Bladedancer Weapon Charges
    const rechargeable = chargeable(hero);
    const energyRing = wornRing(hero, 'ring_energy');
    const arcaneSurge = hero.talents['arcane_surge'] ?? 0;
    const attuned = attunedWands(hero);
    for (const rItem of rechargeable) {
      settleArcaneSurge(hero, rItem);
      if (rItem.category === 'wand' && !isTrinket(rItem) && !attuned.includes(rItem)) continue; // attunement.ts
      if (!exoticGathers(hero, rItem)) continue;
      const rechargeSpeed = (energyRing ? 1 + 0.3 * (energyRing.level + 1) : 1.0) *
        (1 + (benefitsFromArcaneSurge(rItem) ? arcaneSurge : 0) * 0.25) * artifactWandRechargeMult(hero, rItem) *
        (benefitsFromArcaneSurge(rItem) ? relicWandRechargeMult(hero) : 1);
      if ((rItem.charges ?? 0) < (rItem.maxCharges ?? 0)) {
        rItem.chargeAccum = (rItem.chargeAccum ?? 0) + rechargeSpeed;
        const rate = artifactRechargeTurns(rItem.templateId) ?? EXOTIC_RECHARGE[rItem.templateId] ?? (rItem.templateId === 'mages_staff' ? 8 : rItem.templateId === 'cloak_of_shadows' ? 9 : 12);
        if (rItem.chargeAccum >= rate) {
          rItem.chargeAccum = 0;
          rItem.charges = (rItem.charges ?? 0) + 1;
        }
      }
    }
    if (hero.weaponCharges < hero.maxWeaponCharges) {
      hero.weaponChargeAccum += hungerRechargeMult(hero);
      const rate = hero.subclass === 'champion' ? 6 : hero.heroClass === 'duelist' ? 8 : 10;
      if (hero.weaponChargeAccum >= rate) {
        hero.weaponChargeAccum = 0;
        hero.weaponCharges += 1;
      }
    }
    if (hero.rage > 0 && this.state.turn % 3 === 0) {
      hero.rage = Math.max(0, hero.rage - 1);
    }

    // Environment tick (fire spread, gas diffusion, tile hazards)
    tickEnvironment(floor, hero, this.rng, this.events, this.makeEnvCallbacks());
    tickFlares(floor);
    tickPuddles(floor);

    // Chain-detonate any intact barrels sitting on burning tiles (#2563)
    igniteBurningBarrels(this.barrelCtx());
  }

  /** Context for element reactions (elements.ts): solo has one hero to jolt. */
  private shockCtx(): ShockCtx {
    return {
      floor: this.getFloor(),
      heroes: [this.state.hero],
      events: this.events,
      damageHero: (_h, amount, source) => this.damageHero(amount, source),
      damageEnemy: (e, amount, source) => this.applyDamageToEnemy(e, amount, source, false),
      addLog: (text, tone) => this.addLog(text, tone ?? 'info'),
    };
  }

  private makeEnvCallbacks(attacker?: Enemy): EnvDamageCallback {
    return {
      damageHero: (amount, source) => this.damageHero(amount, source, attacker && source === attacker.name ? attacker.id : undefined),
      damageEnemy: (enemy, amount, source) => this.applyDamageToEnemy(enemy, amount, source, false),
      alertFloor: (x, y) => this.alertFloor(x, y),
      onStruck: (e, outcome) => {
        gearOnStruck(this.gearCtx(), this.state.hero, e, outcome);
        if (bastionCounters(this.state.hero, e, outcome)) {
          this.addLog(`🛡️ Bastion Counter throws ${e.name} back!`, 'positive');
          this.pushEnemy(e, Math.sign(e.x - this.state.hero.x), Math.sign(e.y - this.state.hero.y), 'Bastion Counter', false);
          if (!e.isBoss && e.hp > 0) applyStatus(e.statuses, 'paralysis', 1, 1, 'Bastion Counter');
        }
      },
      addLog: (text, tone) => this.addLog(text, tone ?? 'info'),
    };
  }

  private alertFloor(x: number, y: number): void {
    const floor = this.getFloor();
    makeNoise(floor, x, y, LOUDNESS.alarm, this.events, { alarm: true, responders: ALARM_RESPONDERS });
  }

  /**
   * Inventory overhaul: a region boss drops one piece of Epic-or-better gear, the backpack grows a step, and Mythic
   * Awakening items grow +1.
   */
  private bossLoot(floor: DungeonFloor, x: number, y: number): void {
    const hero = this.state.hero;
    floor.groundItems.push({ x, y, item: rollLoot(createItemFromTemplate(bossGearTemplate(floor.depth, hero, this.state.config.seed), this.allocId()), floor.depth, 'boss', this.state.config.seed, { lean: hero }) });
    const grew = expandPack(hero);
    if (grew > 0) this.addLog(`🎒 Your gear bag grows to ${this.packCapacity()} slots.`, 'positive');
    const cap = awakeningCap(Boolean(this.state.config.endless));
    for (const it of awakenItems(hero, cap)) this.addLog(`🔥 ${this.getDisplayName(it)} awakens! (+${it.awakened}/${cap})`, 'positive');
  }

  private pickupItemsAt(x: number, y: number): void {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const remaining = [];
    let took: AddResult;
    for (const gi of floor.groundItems) {
      if (gi.x === x && gi.y === y && !gi.cached) {
        const autoDecision = shouldAutoPickup(hero, gi.item, this.evalCtx);
        if (!autoDecision.auto) {
          remaining.push(gi);
          if (autoDecision.promptReason) {
            this.addLog(`✋ ${autoDecision.promptReason} on the floor: ${this.getDisplayName(gi.item)} (press G or click to pick up).`, 'info');
          }
          continue;
        }
        if (gi.item.category === 'gold') {
          gi.item.quantity = foragedGold(hero, gi.item.quantity);
          const hoard = isHoard(gi.item.quantity, floor.depth);
          this.gainGold(gi.item.quantity);
          this.events.emit({ type: 'item_pickup', x, y, itemName: `${gi.item.quantity} gold`, gold: gi.item.quantity, ...(hoard ? { hoard } : {}) });
          this.recordFind(gi.item, gi.item.quantity);
          this.addLog(hoard ? `💰 A hoard! ${gi.item.quantity} gold.` : `Picked up ${gi.item.quantity} gold.`, 'loot');
        } else if (gi.item.templateId === 'lore_page' && gi.item.loreId) {
          const lore = LORE_PAGES.find((p) => p.id === gi.item.loreId);
          collectLorePage(gi.item.loreId); // the journal of this device; what the page does here is the run's own affair, or no server could play it again
          const had = [...(this.state.config.loreKnown ?? []), ...(this.state.lorePages ?? [])];
          const isNew = !had.includes(gi.item.loreId);
          if (isNew) (this.state.lorePages ??= []).push(gi.item.loreId);
          this.events.emit({ type: 'item_pickup', x, y, itemName: lore?.title ?? 'Lore Page' });
          this.addLog(`📜 Found Lore Page: "${lore?.title ?? 'Ancient Note'}" (added to Journal).`, 'positive');
          if (isNew && lore) {
            const regionPages = LORE_PAGES.filter((p) => p.region === lore.region);
            if (regionPages.every((p) => p === lore || had.includes(p.id))) {
              hero.maxHp += 2;
              hero.hp = Math.min(hero.maxHp, hero.hp + 2);
              this.addLog(`✨ Region Lore Complete (${REGION_META[lore.region].name})! Permanent +2 Max HP bonus!`, 'positive');
            }
          }
        } else if (gi.item.templateId !== PACK_STRAP && autoSalvageMatches(hero, gi.item, this.evalCtx)) {
          const gold = salvageValue(gi.item);
          hero.gold += gold;
          const mats = grantSalvageMaterials(hero, gi.item);
          const matNote = mats.scrap || mats.arcaneDust ? ` (${[mats.scrap ? `+${mats.scrap} Scrap` : '', mats.arcaneDust ? `+${mats.arcaneDust} Dust` : ''].filter(Boolean).join(', ')})` : '';
          this.addLog(`♻️ Auto-salvaged ${this.getDisplayName(gi.item)} (+${gold}g${matNote}).`, 'loot');
        } else if ((took = this.addItemToInventory(gi.item, false)).kind === 'part') {
          remaining.push(gi);
          this.tookPart(gi.item, took.taken, x, y);
        } else if (took.kind === 'full') {
          remaining.push(gi);
          this.events.emit({ type: 'pack_full', x, y, itemId: gi.item.id, itemName: this.getDisplayName(gi.item) });
          this.addLog(`🎒 ${fullLine(hero, gi.item)} ${this.getDisplayName(gi.item)} stays on the floor.${takesSlot(gi.item) ? ' Open the bag to swap or salvage.' : ''}`, 'info');
        } else {
          const name = this.getDisplayName(gi.item);
          this.events.emit({ type: 'item_pickup', x, y, itemName: name, rarity: rarityRank(itemRarity(gi.item)) });
          this.recordFind(gi.item);
          this.addLog(`Picked up ${name}${gi.item.quantity > 1 ? ` x${gi.item.quantity}` : ''}.`, 'loot');
          if (gi.item.templateId === 'iron_key') this.pointToVault(gi.item.keyDepth);
          if (gi.item.templateId === 'amulet_of_yendor') {
            this.state.hasAmulet = true;
            this.addLog('You hold the Crown of the Shattered Heart! It is heavier than it looks, and warm on the side that faces down.', 'boss');
          }
        }
      } else {
        remaining.push(gi);
      }
    }
    floor.groundItems = remaining;
  }

  /** A pouch took some of a pile and the rest stays on the floor. */
  private tookPart(item: Item, taken: number, x: number, y: number): void {
    const name = this.getDisplayName(item);
    this.events.emit({ type: 'item_pickup', x, y, itemName: name, rarity: rarityRank(itemRarity(item)) });
    this.recordFind(item, taken);
    this.addLog(`Picked up ${name} x${taken}. ${fullLine(this.state.hero, item)} The other ${item.quantity} stay${item.quantity === 1 ? 's' : ''} here.`, 'loot');
  }

  /**
   * A key tells you what it opens (#2589 item 5: 1,639 keys picked up by the bot, none used): the floor's locked
   * vault door is marked on the map and the log says which way it is.
   */
  private pointToVault(keyDepth?: number): void {
    const floor = this.getFloor();
    if (keyDepth !== undefined && keyDepth !== floor.depth) return;
    const hero = this.state.hero;
    let door: { x: number; y: number } | null = null;
    for (let i = 0; i < floor.tiles.length; i++) {
      if (floor.tiles[i].type === TileType.DoorLocked) {
        door = { x: i % floor.width, y: Math.floor(i / floor.width) };
        floor.tiles[i].explored = true;
        break;
      }
    }
    if (!door) return;
    const dx = door.x - hero.x;
    const dy = door.y - hero.y;
    const ns = dy < -2 ? 'north' : dy > 2 ? 'south' : '';
    const ew = dx < -2 ? 'west' : dx > 2 ? 'east' : '';
    const dir = ns && ew ? `${ns}-${ew}` : ns || ew || 'close by';
    this.addLog(`🗝️ This key opens a locked vault on this floor (${dir}); its door is marked gold on your map.`, 'loot');
  }

  /**
   * Put an item in the backpack. Rewards, purchases and unequipping are never refused (`force`), so nothing the hero
   * is given can be lost; floor pickups pass force = false and stay on the floor when the pack is full.
   */
  private addItemToInventory(item: Item, force = true): AddResult {
    const res = addToPack(this.state.hero, item, force);
    if (res.kind === 'strap') {
      this.addLog(strapLine(this.state.hero, res.slots), 'positive');
    }
    return res;
  }

  private consumeInventoryItem(itemId: string, qty: number): void {
    const hero = this.state.hero;
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return;
    const item = hero.inventory[idx];
    item.quantity -= qty;
    if (item.quantity <= 0) {
      hero.inventory.splice(idx, 1);
      hero.quickslots = hero.quickslots.map((q) => (q === itemId ? null : q));
    }
  }

  private takeOneFromInventory(itemId: string): Item | null {
    const hero = this.state.hero;
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return null;
    const item = hero.inventory[idx];
    if (item.quantity <= 1) {
      hero.inventory.splice(idx, 1);
      hero.quickslots = hero.quickslots.map((q) => (q === itemId ? null : q));
      return item;
    }
    item.quantity -= 1;
    return { ...item, id: this.allocId(), quantity: 1 };
  }

  public findHeroItemById(id?: string): Item | undefined {
    if (!id) return undefined;
    const h = this.state.hero;
    return ownItem(h, id);
  }

  private identifyTemplate(templateId: string): void {
    if (!this.state.identifiedTemplates.includes(templateId)) {
      this.state.identifiedTemplates.push(templateId);
    }
  }

  private recalcHeroDerived(): void {
    const hero = this.state.hero;
    hero.maxShield = sigilHolds(hero);
    if (hero.equipment.armor?.hasSeal) {
      hero.shield = Math.min(hero.shield, hero.maxShield);
    }
    const infCharges = hero.talents['infuse_charges'] ?? 0;
    if (hero.heroClass === 'duelist') {
      hero.maxWeaponCharges = (hero.subclass === 'champion' ? 4 : 2) + infCharges;
      hero.weaponCharges = Math.min(hero.weaponCharges, hero.maxWeaponCharges);
    } else {
      hero.maxWeaponCharges = 2 + infCharges;
    }
    const keenEye = hero.talents['keen_eye'] ?? 0;
    const baseView = this.hasChallenge('into_darkness') ? 4 : 8;
    // round 2: Vaelor's eclipse darkens the arena more than the darkness twist
    const curFloor = this.getFloor();
    const floorDarkPenalty = curFloor.eclipse ? 4 : (curFloor.modifier === 'darkness' || curFloor.secondaryModifier === 'darkness') ? 2 : 0;
    const lantern = hasLantern(hero) ? 1 : 0;
    hero.viewDistance = Math.max(4, baseView - floorDarkPenalty + (keenEye >= 2 ? 1 : 0) + lantern);
  }
}
import { searchBookshelf } from './bookshelves';
