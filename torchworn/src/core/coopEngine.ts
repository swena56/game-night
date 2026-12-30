import { applyExpeditionUpgrade, awardXP, checkSleepers, claimQuietXP, deductQuietXP, disturbSleeper, EXPEDITION_OIL_COST, type ExpeditionUpgrade } from './actions/progression';
import { putOn, dressOldSave, takeOff, wearRings } from './actions/wear';
import { chargeable, isTrinket, isWornSlot, ownItem, workingArtifact, wornItems, wornRing } from './equipment';
import { sigilHolds, sigilKnits } from './aegis';
import { replaceRetired } from './retired';
import { refreshSavedNames } from './savedNames';
import { attuneRefusal, attunedWands, attuneWand } from './attunement';
import { bumpWayside } from './wayside';
import { bumpDiscovery } from './actions/discovery';
import { applyRegionRoute, bumpSocket, liftShortcut, rescueCall, tickSetPieces } from './actions/setpieces';
import { noticeInscription, readInscription } from './inscriptions';
import { fireGear, gearOnBlow, gearOnStruck, tickGear, type GearCtx } from './actions/gear';
import { softened } from './actions/hurt';
import { chooseAids } from './aids';
import { gearStat } from './gearMods';
import { artifactRechargeTurns, artifactWandRechargeMult, bossTrophy, emberwakeOil, hasArtifact, makeLegendary, prismSplitTarget } from './legendaries';
import { benefitsFromArcaneSurge, settleArcaneSurge, setTalentPin, spendTalent, talentDraft, applyPity, clearCacheNote, closableDoors, crackDoor, grantBoon, layDown, haggle, imbueStaff, shutDoors, useWeaponArt, type ArtCtx } from './actions/heroActions';
import { applyEdge, botEdgePick, EDGE_BY_ID } from './loot';
import { botRelicPick, dropGoneRelics, RELIC_BY_ID, relicArtUsed, relicKillHeal, relicPool, relicRadiantAmbush, relicSpellDamageMult, relicWandRechargeMult, relicZapCharge, rollRelicOffer, spendExcessShield, takeRelic, tickRelics } from './relics';
import { migrateChronicle, newChronicle, noteFind, noteKill, observe, tickChronicle } from './chronicle';
import { endingFor, settleEndingFloor } from './endings';
import { addToPack, autoSalvageMatches, canFit, isImportantPickup, junkIds, leastUseful, expandPack, fitsWhole, fullLine, migratePack, packCapacity, roomFor, shrinkOldPack, strapLine, type AddResult, PACK_BASE, PACK_STRAP, salvageValue, sanitizeAutoPickup, sanitizeAutoSalvage, setMark } from './inventoryRules';
import { bossGold, ELITE_DROPS, foeGold, goldScore, greedPrice, isHoard } from './economy';
import { applyFloorPrep, performService } from './merchantServices';
import { merchantIntro, merchantOf, shyMerchant, tradesWith } from './merchantStock';
import { buyBack, buyWare, salvageGround, salvageItems, sellItems, sellOneUnit, swapWithGround } from './merchant';
import { grantSalvageMaterials } from './crafting';
import { awakenItems, awakeningCap, bossGearTemplate, hasRarity, itemRarity, rarityRank, rollLoot, sealPact } from './itemRarity';
import type { EvalContext } from './itemEval';
import { eatFood, pourOil } from './actions/food';
import { infuse } from './actions/infuse';
import { burstPouch, EXOTIC_BOLTS, exoticBolt, exoticGathers, exoticLanding, hatchetHit, shatterExotic, tickArtifactBreath, tickPuddles } from './actions/expansion';
import { EXOTIC_RECHARGE } from './expansionItems';
import { tickColouredOils } from './oils';
import { tickWind } from './wind';
import { tickBlackout } from './blackout';
import { bounceBeam, burstPuffShroom, floraGlow } from './flora';
import { fadeTrails, leaveTrail } from './trail';
import { igniteSconcesAlong } from './sconceFire';
import { breakSwarmMorale } from './foeTactics';
import { shoveFoe } from './actions/shove';
import { dropThrown, HEAVY_THROWS, decoyThrow, landSpecial, throwRider, type ThrowCtx } from './actions/throws';
import { hungerBlocksRegen, hungerRechargeMult, hungerWarningText, RENDER_DELAY, renderFood, starvationBites, tickHunger } from './hunger';
import { normalizeWeaponCharges } from './weaponCharges';
import { burstSmoke } from './actions/smoke';
import { liftToAbyss } from './abyss';
import { arrowPasses, bastionCounters, capstoneBlow, capstoneKill, conduitArc, inPyreLight, PYRE_MULT, riftSpark } from './capstones';
import { BOUNTY_META, claimAbyssalCache, rollAbyssalCacheOffer, rollAbyssalContract, rollFloorBounty } from './bounty';
import { settleBounty } from './actions/bounty';
import { settleContract } from './actions/contract';
import { readLorePage } from './actions/lore';
import { rollBoonOffer } from './boons';
import { burstSeed, eatSeed, foragedGold, guardedHit, hasLantern, lanternSweep, syncShieldStatus, trySecondWind, useChargedArtifact, wardBetween, wardRefusal } from './actions/items';
import { activateShrine } from './actions/shrines';
import { answerMeeting } from './actions/meetings';
import { newThreads, placeMeeting, spreadWord } from './meetings';
import { afterBossSlain, bumpVigilLamp } from './actions/world';
import { QUEST_VOICES } from './npcVoices';
import { askFloor } from './floorHeart';
import { approachCue, NPC_ENTRY, REGION_ARRIVAL_SUBTITLE } from './worldLore';
import { afterChestOpened, afterHeroStep, isLit, bumpExplorer, explorerAt, lightSconce, computeTorchFOV, senseExit, tickFlares, unblockExplorer, type DelveCtx } from './actions/delve';
import { igniteBurningBarrels, kickBarrel, strikeBarrel, type BarrelCtx } from './actions/barrels';
import { applyPotion, applyScroll, needsTarget, scrollTargets, usableFromFloor, type ConsumeCtx } from './actions/consumables';
import { acceptQuest, claimQuest, isQuestDone, questKind, questOnHeroHit, questOnKill, questOnStep } from './quests';
import { rollRushDraftItems, rushDepth } from './bossRush';
import {
  DIRS_8,
  TileType,
  type DungeonFloor,
  type Enemy,
  type HeroClass,
  type Item,
  type LogEntry,
  type SimEvent,
  type EnemyKind,
} from './types';
import type {
  ActionIntent,
  CoopGameState,
  CoopHero,
  CoopRoomSettings,
  DiagnosticLogEntry,
  PartyAlert,
  PartyOrderKind,
  PingKind,
  PlayerCommand,
  BotPersonality,
} from './coopTypes';
import {
  addOrder,
  bleedoutFor,
  clearOrdersBy,
  contributionOf,
  credit,
  defaultPersonality,
  isOrderKind,
  isPersonality,
  ORDER_META,
  reviveActionsNeeded,
  roleOf,
} from './coopParty';
import {
  botSwapAllowed,
  createInitialBotState,
  ensureBotState,
  evaluateBotDecision,
  isPinned,
  pickBotFreeProgression,
  recordBotOutcome,
} from './coopBotAI';
import { hashSeed, SeededRNG } from './rng';
import { EventBus } from './events';
import { TurnScheduler } from './scheduler';
import { dragReaches, bresenhamLine, chebyshev, computeFOV, getTile, potNear, inBounds, isPassable, isSolid, stopsProjectile } from './fov';
import { diagonalBlocked, findPath } from './pathfinding';
import { hasBridgeEscape } from './bridgeSafety';
import { COVER_HINT, isCover, smashCover } from './cover';
import { gateHint, LOCKED_DOOR, noticeSluice, openTreasury, pullLever, treasuryKey, twinBearing } from './actions/vaults';
import { breachTargets, claimOf, liveOffers, stillReady, twinAt } from './actions/party';
import {
  ALCHEMY_RECIPES,
  createEnemyFromTemplate,
  createItemFromTemplate,
  createScaledMimic,
  generateAliases,
  getArmorDrRange,
  getArmorTrait,
  getActiveSynergiesForHero,
  getRegionForDepth,
  HERO_CLASS_DEFS,
  ITEM_TEMPLATES,
  REGION_META,
  applyEliteAffix,
  classTalentId,
  migrateTalentIds,
  migrateFloorEnemyIds,
  talentRank,
  ownTalent,
  boltTalentBonus,
} from './content';
import { describeForks, descentPreviews, generateBranchFloor, generateFloor, isBossDepth, unsealChallengeRooms } from './dungeon';
import { applyStatus, hasStatus, removeStatus, tickStatuses } from './status';
import { blowLoudness, zapLoudness, galeFletching, getHeroAttackDelay, getHeroMoveDelay, psalterRange, resolveHeroAttack, spiritBowRange, weaponPoise, willSurpriseAttack } from './combat';
import { applyTacticalBonus, awardOpeningCharge, braceAgainst, braceHero, evaluateAdaptiveGuard, STAGGER_GUARD_TURNS, staggerSlammed } from './combatTactics';
import { botPrepPick, onNewDepth, takePrep } from './actions/prep';
import { beaconTick, EMBERHEART_COST, flankBonusFor, has, kindleFor, openingBonusFor, regenEveryFor, sealRegenEveryFor, slamMultFor, staggerGuardFor, staggerShieldFor, tryEmberHeart, tryTempo } from './talentPaths';
import { releaseWardSource, wardStatus } from './bossStages';
import { bossDamage, measured } from './bossScripts';
import { mendTick } from './wounds';
import { activateCraftStation, applyCampfireRestBonus, breachWeakWall } from './section4Features';
import { relitInBattle } from './encounter';
import { tickDisturbances } from './disturbances';
import { bumpWorks, sweepFoe, tickWorks, type WorksCtx } from './regionMechanics';
import { canPartyGoOn } from './runModes';
import { conductShock, flashDamage, ICE_SLIDE, interactTrapsWithMagic, shatterImpact, sparkWays, thermalShock, type ShockCtx } from './elements';
import { hearOmen } from './darkOmens';
import { tickDarkness } from './actions/darkness';
import { hollowSlain, sweepHollows, type HollowCtx } from './hollow';
import { migrateSanity, SANITY, sanityOf } from './sanity';
import { addFuel, burnTorch, effectiveStance, isGuttering, SCONCE_KINDLE, TORCH_MAX, torchFuel, torchViewRadius } from './light';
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
import { propagateNoise, runEnemyTurn } from './ai';
import { ALARM_RESPONDERS, LOUDNESS, makeNoise } from './noise';
import { leaveCarrion, settleFloor, tickEcosystem } from './ecosystem';
import { crackShell, type MoveBystander } from './enemyMoves';
import {
  dealTeams,
  RIVAL_COMBAT_RANGE,
  PVP_SHIELD_MULT,
  computeSightings,
  actorSightings,
  emptyStats,
  hostile,
  isCompetitive,
  isPvp,
  longSight,
  modeOf,
  MODE_META,
  newMatch,
  normalizeComp,
  PACE_SLACK,
  sightRadius,
  stat,
  teamMembers,
  teamOf,
  teamStanding,
  TEAM_COLORS,
} from './competitive';
import { buildArena } from './arena';
import {
  clearStarts,
  GATE_LINGER_TURNS,
  GATE_OPEN_TURN,
  planHuntStarts,
  planRelicRush,
  RELIC_GLOW_VALUE,
  RELIC_RESPAWN_TURNS,
  RELIC_WAVE_EVERY,
  type RelicPlan,
} from './relicRush';
import { DARK_SIGHT, darkBite, FLAME_HOLD, FLAME_MIN_RADIUS, inLight, newFlame, planLastFlame, warnTurns } from './lastFlame';
import type { FlamePlan } from './lastFlame';
import { compBotFallbackView, compBotFreeAction, decideCompetitive, teamFloorView, visibleRivals } from './compBotAI';
import type { Hero, StatusEffect } from './types';

export const COOP_SAVE_VERSION = 4;

/** True for a party save written by a newer build than this one: it must be set aside, not loaded. */
export const isNewerCoopSave = (saved: { version?: unknown }): boolean => typeof saved.version === 'number' && saved.version > COOP_SAVE_VERSION;

const MAX_LOG = 140;
const MAX_DIAGNOSTICS = 80;
const MAX_RECENT_ACTIONS = 32;
const PLAYER_COLORS = ['#38bdf8', '#facc15', '#4ade80', '#f472b6'];

export interface CoopRosterEntry {
  playerId: string;
  name: string;
  heroClass: HeroClass;
  color?: string;
  isBot?: boolean;
  /** Human connection at match creation. Simulations default to connected. */
  connected?: boolean;
  personality?: BotPersonality | string;
  /** Phase 6: team for competitive modes (default: dealt from the mode's layout). */
  team?: number;
}

/** Phase 6 PvP balance: rival blows are scaled and capped so no first strike decides a duel. */
export const PVP_DAMAGE_MULT = 0.8;
export const PVP_HIT_CAP = 0.45;
/** Oathkeeper's flat melee bonus given back against rivals (+4 → +2). */
export const PVP_PALADIN_TRIM = 2;
/** Fast weapons (two blows a turn) per blow against rivals. */
export const PVP_FAST_WEAPON_MULT = 0.75;
/** Aegis seal recharge against rivals: 1 shield every this many turns (co-op: 12). */
export const PVP_SEAL_REGEN = 4;
/** A rival who traded blows this recently cannot be ambushed (no chained shroud ambushes). */
export const PVP_GUARD_TURNS = 2;
/** Extra health for the Vanguard (seal bearer) in PvP modes. */
export const PVP_VANGUARD_HP = 6;
/** Extra PvP health for the Mage: phase 7 matrix had it at ~20% duel wins (none of 8 against the rogue or the fencer). */
export const PVP_MAGE_HP = 3;
/** Extra PvP health for the Thornstalker: over 120 duels a class (1.0 audit) it won 18%, and none against the Vanguard. */
export const PVP_HUNTRESS_HP = 6;
/** Turns of immunity to paralysis/root after a rival's crowd control ends (no permanent lockdown). */
export const PVP_CC_IMMUNITY = 4;

const MAX_ALERTS = 24;

/** World turns a fight must stay over before "Threat cleared" is announced (phase 7). */
const COMBAT_CLEAR_DELAY = 2;

/** Answers to an offer made to one hero. They cost no turn and touch nobody else. */
const OFFER_ANSWERS: ReadonlySet<PlayerCommand['type']> = new Set<PlayerCommand['type']>([
  'choose_boon', 'choose_relic', 'choose_cache', 'choose_edge', 'choose_subclass', 'spend_talent', 'pin_talent', 'choose_expedition_upgrade',
]);

export class CoopEngine {
  public state: CoopGameState;
  public readonly events: EventBus;
  private rng: SeededRNG;
  /** Race to the Depths: scale floors for this party size instead of the real one. */
  private scaleParty?: number;
  private extraEncounters: string[] = [];
  /** Relic Rush: world turns each hero has idled beside a gate with nothing to carry out. */
  private gateLinger = new Map<string, number>();
  private lastIdleTurnAt = 0;
  /** The Hollow Hunt: teams waiting to be moved down a floor (applied by HuntEngine after the command). */
  private pendingDescents: number[] = [];
  private scheduler: TurnScheduler;
  private logSeq = 1;
  private diagSeq = 1;
  private stepEvents: SimEvent[] = [];
  private recentActionIds = new Map<string, string[]>();
  private lastAutoBotTickAt = 0;
  private lastRejectReason: string | null = null;
  /** Stalemate breaker: signature of the last combat round and how many rounds in a row changed nothing. */
  private combatSig = '';
  private staleRounds = 0;
  /** Phase 6: who is landing the current blow on a hero (credit for rival defeats). */
  private pvpAttacker: CoopHero | null = null;
  /** Phase 6: teams allowed to read log lines written right now (null = everyone). */
  private logScope: number[] | null = null;
  /** Phase 6: when each hero last acted (idle humans are auto-waited so nobody can stall the pace). */
  private lastActAt = new Map<string, number>();
  /** Phase 6: Enemy-shaped stand-ins for rival heroes (so weapon arts, wands and throws resolve against them). */
  private proxies = new WeakMap<Enemy, string>();

  constructor(
    roomCode: string,
    settings: CoopRoomSettings,
    roster: CoopRosterEntry[],
    existingState?: CoopGameState
  ) {
    this.events = new EventBus();
    this.events.subscribe((ev) => this.stepEvents.push(ev));
    this.events.subscribe((ev) => {
      if (ev.type === 'enemy_alert' && this.state && this.advancedProgression()) {
        disturbSleeper(this.getFloor(), ev.enemyId);
      }
      if (this.state?.chronicle && !this.state.match) observe(this.state.chronicle, ev, this.state.floors[this.state.currentDepth], this.state.turnId);
    });
    this.scaleParty = settings.scaleParty;
    // round 2 Hearth: the host's set pieces (co-op only; matches keep the base pools)
    this.extraEncounters = !settings.mode || settings.mode === 'coop' ? [...(settings.unlocks?.encounters ?? [])] : [];

    if (existingState) {
      this.state = JSON.parse(JSON.stringify(existingState)) as CoopGameState;
      if (!this.state.match) this.state.chronicle = migrateChronicle(this.state.chronicle, this.state.settings.seed);
      this.rng = new SeededRNG(this.state.rngState);
      this.rng.setState(this.state.rngState);
      this.scheduler = new TurnScheduler(this.state.scheduler);
      this.logSeq = (this.state.log[this.state.log.length - 1]?.id ?? 0) + 1;
      this.state.stateRevision = this.state.stateRevision ?? this.state.turnId + 1;
      for (const [id, actions] of Object.entries(this.state.recentActionIds ?? {})) {
        if (Array.isArray(actions)) this.recentActionIds.set(id, actions.filter((action): action is string => typeof action === 'string').slice(-MAX_RECENT_ACTIONS));
      }
      this.state.diagnostics = Array.isArray(this.state.diagnostics) ? this.state.diagnostics.slice(-MAX_DIAGNOSTICS) : [];
      this.diagSeq = (this.state.diagnostics[this.state.diagnostics.length - 1]?.seq ?? 0) + 1;
      replaceRetired([this.state.heroes, this.state.floors]);
      refreshSavedNames(Object.values(this.state.heroes), this.state.floors);
      for (const hid of this.state.heroOrder) {
        const h = this.state.heroes[hid];
        if (h) normalizeWeaponCharges(h);
        if (h) migratePack(h, this.state.currentDepth, this.state.settings.maxDepth);
        if (h?.isBot) ensureBotState(h, this.state.currentDepth);
      }
      this.recomputeAllFOV();
      this.syncMeta();
      this.startIdleClocks();
      return;
    }

    this.rng = new SeededRNG(settings.seed);
    this.castSeed = settings.seed;
    this.scheduler = new TurnScheduler();
    const aliases = generateAliases(this.rng);

    let nextEntityId = 1;
    const allocId = () => `c_${nextEntityId++}`;

    const partySize = Math.max(1, Math.min(4, roster.length));
    const mode = modeOf(settings);
    const competitive = mode !== 'coop';
    this.noChambers = competitive;
    const comp = competitive ? normalizeComp(mode, settings.comp) : undefined;
    const teamIds = comp ? dealTeams(roster.slice(0, 4), comp) : roster.slice(0, 4).map(() => 0);
    const teamList = [...new Set(teamIds)].sort((a, b) => a - b);
    const arena = mode === 'crucible' ? buildArena(settings.seed, teamList.length) : null;
    const floor1Seed = (hashSeed(settings.seed) ^ hashSeed('coop-floor-1')) >>> 0;
    let rush: RelicPlan | null = null;
    let huntStarts: { x: number; y: number }[] | null = null;
    let flame: FlamePlan | null = null;
    let floor1 = arena ? arena.floor : (null as unknown as DungeonFloor);
    if (mode === 'relic_rush') {
      // a validated fair hunt: try floors from the seed until one passes (spec §9), the last one leniently
      for (let a = 0; a < 24 && !rush; a++) {
        const f = this.buildScaledFloor(1, (hashSeed(settings.seed) ^ hashSeed(`rush-${a}`)) >>> 0, settings.difficulty, partySize, allocId);
        rush = planRelicRush(f, teamList.length, settings.seed, a === 23);
        if (rush || a === 23) floor1 = f;
      }
      if (rush) {
        clearStarts(floor1, rush.spawns);
        // one floor, no way down: the hunt is here
        for (const t of floor1.tiles) if (t.type === TileType.StairsDown || t.type === TileType.StairsUp) t.type = TileType.Floor;
      }
    } else if (mode === 'hollow_hunt') {
      // every team gets its own start room, as far from the stairs down as the others (spec §3, §9)
      this.scaleParty = partySize;
      settings = { ...settings, scaleParty: partySize };
      let starts: { x: number; y: number }[] | null = null;
      for (let a = 0; a < 24 && !starts; a++) {
        const f = this.buildScaledFloor(1, a === 0 ? floor1Seed : (hashSeed(settings.seed) ^ hashSeed(`hunt-${a}`)) >>> 0, settings.difficulty, partySize, allocId);
        starts = planHuntStarts(f, teamList.length);
        if (starts || a === 23) floor1 = f;
      }
      if (starts) {
        clearStarts(floor1, starts);
        huntStarts = starts;
      }
    } else if (mode === 'last_flame') {
      // a central hearth and fair starts around it (spec §5, §9); one floor, no way off it
      for (let a = 0; a < 24 && !flame; a++) {
        const f = this.buildScaledFloor(1, a === 0 ? floor1Seed : (hashSeed(settings.seed) ^ hashSeed(`flame-${a}`)) >>> 0, settings.difficulty, partySize, allocId);
        flame = planLastFlame(f, teamList.length);
        if (flame || a === 23) floor1 = f;
      }
      for (const t of floor1.tiles) if (t.type === TileType.StairsDown || t.type === TileType.StairsUp) t.type = TileType.Floor;
      if (flame) {
        clearStarts(floor1, flame.starts);
        huntStarts = flame.starts;
        floor1.flameDist = flame.dist;
      }
    } else if (!arena) {
      floor1 = this.buildScaledFloor(1, floor1Seed, settings.difficulty, partySize, allocId);
      // gameplay depth phase 4: each way down shows where it leads
      if (!settings.mode && !settings.bossRush) floor1.descents = descentPreviews(floor1, (hashSeed(settings.seed) ^ hashSeed('coop-floor-2')) >>> 0, settings.maxDepth);
    }

    const heroes: Record<string, CoopHero> = {};
    const heroOrder: string[] = [];
    const identifiedSet = new Set<string>(['potion_healing', 'scroll_upgrade']);

    let spawnTiles = this.pickPartySpawnTiles(floor1, floor1.entrance.x, floor1.entrance.y, partySize);
    const teamStarts = arena?.spawns ?? rush?.spawns ?? huntStarts ?? undefined;
    if (teamStarts) {
      // each team around its own start (arena corner, or the relic hunt's start rooms)
      spawnTiles = [];
      const byTeam = new Map<number, { x: number; y: number }[]>();
      teamList.forEach((t, i) => {
        const sp = teamStarts[i % teamStarts.length];
        byTeam.set(t, this.pickPartySpawnTiles(floor1, sp.x, sp.y, teamIds.filter((x) => x === t).length));
      });
      teamIds.forEach((t) => spawnTiles.push(byTeam.get(t)!.shift()!));
    }

    roster.slice(0, 4).forEach((member, idx) => {
      const def = HERO_CLASS_DEFS[member.heroClass] ?? HERO_CLASS_DEFS.warrior;
      def.identified.forEach((id) => identifiedSet.add(id));

      const weapon = createItemFromTemplate(def.weapon, allocId(), { identified: true });
      const armor = createItemFromTemplate('cloth_armor', allocId(), { identified: true, hasSeal: def.hasSeal });
      const inv = def.startItems.map((e) =>
        createItemFromTemplate(e.tpl, allocId(), { quantity: e.qty ?? 1, identified: true })
      );
      const quickslots: (string | null)[] = [
        inv[0]?.id ?? null,
        inv[1]?.id ?? null,
        inv[2]?.id ?? null,
        weapon.templateId === 'mages_staff' ? weapon.id : inv[3]?.id ?? null,
      ];

      const heroId = member.playerId;
      const pos = spawnTiles[idx] ?? floor1.entrance;
      heroes[heroId] = {
        id: heroId,
        playerId: member.playerId,
        playerName: member.name,
        team: competitive ? teamIds[idx] : undefined,
        torch: competitive ? 'lit' : undefined,
        color: competitive && comp?.layout === 'teams' ? TEAM_COLORS[teamIds[idx] % TEAM_COLORS.length] : member.color ?? PLAYER_COLORS[idx % PLAYER_COLORS.length],
        heroClass: def.id,
        subclass: 'none',
        name: `${member.name} (${def.name})`,
        x: pos.x,
        y: pos.y,
        hp: 20 + (def.bonusHp ?? 0),
        maxHp: 20 + (def.bonusHp ?? 0),
        shield: def.hasSeal ? 4 : 0,
        maxShield: def.hasSeal ? 4 : 0,
        shieldRegenAccum: 0,
        weaponCharges: 2,
        maxWeaponCharges: 2,
        weaponChargeAccum: 0,
        comboCount: 0,
        rage: 0,
        level: 1,
        exp: 0,
        expToNext: 10,
        strength: 10,
        hunger: 0,
        torchFuel: TORCH_MAX,
        torchStance: 'bright',
        sanity: SANITY.max,
        gold: 0,
        packSlots: PACK_BASE,
        attackSkill: 10,
        defenseSkill: 5,
        viewDistance: 8,
        equipment: { weapon, armor, ring: null },
        inventory: inv,
        quickslots,
        statuses: [],
        dewVial: 0,
        maxDewVial: 10,
        talentPoints: 0,
        talents: {
          [classTalentId(def.id, 'hearty_meal')]: 0,
          [classTalentId(def.id, 'arms_mastery')]: 0,
          [classTalentId(def.id, 'iron_will')]: 0,
        },
        kills: 0,
        damageDealt: 0,
        damageTaken: 0,
        itemsUsed: 0,
        deepestFloor: 1,
        downed: false,
        dead: false,
        bleedoutTurns: 0,
        connected: member.isBot ? true : member.connected !== false,
        readyForStairs: false,
        isBot: Boolean(member.isBot),
        botState: member.isBot ? createInitialBotState(1) : undefined,
        personality: member.isBot
          ? isPersonality(member.personality) ? member.personality : defaultPersonality(def.id)
          : undefined,
        downsThisFloor: 0,
      };
      heroOrder.push(heroId);
    });

    this.state = {
      version: COOP_SAVE_VERSION,
      roomCode,
      settings: competitive
        ? {
            ...settings,
            mode,
            comp,
            // bounded action timers in every competitive match: nobody can stall a round
            turnTimerSec: Math.max(10, Math.min(60, settings.turnTimerSec || 20)),
            hardcore: false,
          }
        : { ...settings },
      turnId: 0,
      stateRevision: 1,
      time: 0,
      turnMode: 'exploration',
      combatDeadline: null,
      eligibleHeroIds: [...heroOrder],
      currentDepth: 1,
      floors: { 1: floor1 },
      heroes,
      heroOrder,
      visibleByHero: {},
      intents: {},
      sharedGold: 0,
      sharedKeys: {},
      lootRoundRobinIdx: 0,
      scheduler: [],
      identifiedTemplates: [...identifiedSet],
      potionAliases: aliases.potionAliases,
      scrollAliases: aliases.scrollAliases,
      rngState: this.rng.getState(),
      nextEntityId,
      log: [],
      status: 'playing',
      causeOfDeath: '',
      chronicle: competitive ? undefined : newChronicle(settings.seed),
      score: 0,
      discoveredEnemies: [],
      diagnostics: [],
    };

    this.initSchedulerForFloor(floor1);
    if (competitive) {
      this.state.match = newMatch(mode, teamIds, comp!);
      for (const id of heroOrder) heroes[id].threeSlots = true;
      for (const id of heroOrder) this.state.match.stats[id] = emptyStats();
      // names and sides are public (the lobby showed them): the scoreboard can name a rival nobody has seen yet
      this.state.match.roster = heroOrder.map((id) => ({ id, name: heroes[id].playerName, team: heroes[id].team ?? 0 }));
      // §10 audit (PvP only): the Vanguard fronts the fight — it lost 3 duels in 4 with the lowest health of the
      // melee classes, so against rivals it carries more
      if (isPvp(this.state)) {
        for (const h of Object.values(heroes)) {
          if (h.equipment.armor?.hasSeal) {
            h.maxHp += PVP_VANGUARD_HP;
            h.hp = h.maxHp;
          }
          if (h.heroClass === 'mage') {
            h.maxHp += PVP_MAGE_HP;
            h.hp = h.maxHp;
          }
          if (h.heroClass === 'huntress') {
            h.maxHp += PVP_HUNTRESS_HP;
            h.hp = h.maxHp;
          }
        }
      }
      if (arena) {
        this.state.match.arenaName = arena.name;
        for (const h of Object.values(heroes)) applyArenaKit(h, comp!.kit, allocId);
        this.state.nextEntityId = nextEntityId;
      }
      if (flame) {
        this.state.match.flame = newFlame(flame);
        this.state.match.spawns = {};
        teamList.forEach((t, i) => (this.state.match!.spawns![t] = flame!.starts[i]));
      }
      if (mode === 'hollow_hunt') {
        this.state.match.huntFloors = comp!.floors;
        this.state.match.crown = 'guarded';
        for (const h of Object.values(heroes)) h.relics = [];
      }
      if (rush) {
        const m = this.state.match;
        m.relics = rush.relics;
        m.relicTotal = rush.relics.length;
        m.extracts = rush.gates.map((g) => ({ ...g, depth: 1, open: false }));
        m.spawns = {};
        teamList.forEach((t, i) => (m.spawns![t] = rush!.spawns[i]));
        m.waves = 0;
        m.relicMemory = {};
        for (const h of Object.values(heroes)) h.relics = [];
      }
    } else if (settings.bossRush && settings.maxDepth === 25) this.openRushDrafts(0);
    else {
      // Starting boons and the floor-1 bounty, as in solo (polish plan phase 5)
      const offer = rollBoonOffer(settings.seed, settings.unlocks?.boons ?? []);
      for (const h of Object.values(this.state.heroes)) if (!h.isBot) h.boonOffer = [...offer];
      this.onNewFloor(floor1, false);
    }
    this.recomputeAllFOV();
    this.updateTurnMode();
    if (competitive) {
      const meta = MODE_META[mode];
      const sides = comp!.layout === 'ffa' ? `${partySize}-way free-for-all` : teamList.map((t) => teamIds.filter((x) => x === t).length).join(' v ');
      this.addLog(`${meta.icon} ${meta.name}${arena ? ` — ${arena.name}` : ''}: ${sides}. ${meta.blurb}`, 'system');
    } else {
      this.addLog(
        `Party of ${partySize} enters the ${REGION_META.sewers.name} (Seed: ${settings.seed}${settings.hardcore ? ' · Hardcore' : ''}).`,
        'system'
      );
    }
    this.syncMeta();
    this.startIdleClocks();
  }

  /** Phase 6: everyone starts the idle clock now (a player who never moved is not instantly auto-waited). */
  private startIdleClocks(): void {
    const now = Date.now();
    for (const id of this.state.heroOrder) this.lastActAt.set(id, now);
  }

  /** Furthest tile a throw or zap may target, so a client can't strike across the map. */
  static readonly MAX_TARGET_RANGE = 12;

  /** True when this hero stands in the floor's shop room (same rule as solo isInShop). */
  public heroInShop(hero: CoopHero): boolean {
    const floor = this.getFloor();
    const cell = getTile(floor, hero.x, hero.y);
    if (!cell || cell.roomId < 0) return false;
    return floor.rooms[cell.roomId]?.kind === 'shop' && tradesWith(floor, hero);
  }

  private traded(hero: CoopHero, kind: 'buy' | 'sell' | 'service', gold: number): void {
    this.recomputeAllFOV(); // no turn passes, and a filled lamp shows more of the room at once
    this.events.emit({ type: 'transaction', kind, gold, x: hero.x, y: hero.y, actorId: hero.id });
  }

  /** Gold found by anyone goes in the shared purse, and counts towards the score whether or not it is spent. */
  private gainGold(n: number): void {
    this.state.goldFound = (this.state.goldFound ?? this.state.sharedGold) + n;
    this.state.sharedGold += n;
  }

  /** The first of the party into a merchant's room is greeted, once. */
  private meetMerchant(hero: CoopHero): void {
    const floor = this.getFloor();
    if (!this.heroInShop(hero)) {
      shyMerchant(floor, hero, (t, tone) => this.addLog(t, tone));
      return;
    }
    const m = merchantOf(floor);
    if (m.met) return;
    m.met = true;
    const intro = merchantIntro(floor);
    this.addLog(intro.line, 'loot');
    this.events.emit({ type: 'merchant_met', kind: m.kind, title: intro.title, subtitle: intro.subtitle, x: hero.x, y: hero.y, actorId: hero.id });
  }

  static fromState(saved: CoopGameState): CoopEngine {
    if (isNewerCoopSave(saved)) throw new Error(`Save is from a newer version (${saved.version}).`);
    if ((saved.version ?? 1) < 2) for (const h of Object.values(saved.heroes ?? {})) dropGoneRelics(h);
    const was = saved.version ?? 1;
    saved.version = COOP_SAVE_VERSION;
    if (was < 3) for (const h of Object.values(saved.heroes ?? {})) {
      shrinkOldPack(h);
      if (saved.match) h.threeSlots = true;
      dressOldSave(h);
    }
    // until 1.9 a page found in a party stuck in somebody's pack
    for (const h of Object.values(saved.heroes ?? {})) {
      const pages = h.inventory.filter((i) => i.templateId === 'lore_page');
      if (!pages.length) continue;
      saved.lorePages = [...new Set([...(saved.lorePages ?? []), ...pages.flatMap((i) => i.loreId ?? [])])];
      h.inventory = h.inventory.filter((i) => i.templateId !== 'lore_page');
    }
    // older co-op saves stored bare talent slot ids (polish plan phase 4)
    for (const h of Object.values(saved.heroes ?? {})) {
      migrateTalentIds(h);
      // gameplay depth phase 2: the torch replaced hunger; hunger came back as its own need later, so a pre-torch save
      // turns its hunger into oil once and starts the new meter fed
      if (typeof h.torchFuel !== 'number') {
        h.torchFuel = torchFuel(h);
        h.hunger = 0;
      }
      h.torchStance = h.torchStance ?? 'bright';
      migrateSanity(h);
    }
    migrateFloorEnemyIds(saved.floors as unknown as Parameters<typeof migrateFloorEnemyIds>[0]);
    for (const floor of Object.values(saved.floors)) unblockExplorer(floor);
    return new CoopEngine(saved.roomCode, saved.settings, [], saved);
  }

  exportState(): CoopGameState {
    this.syncMeta();
    this.state.recentActionIds = Object.fromEntries(this.recentActionIds);
    return JSON.parse(JSON.stringify(this.state)) as CoopGameState;
  }

  drainEvents(): SimEvent[] {
    const out = this.stepEvents;
    this.stepEvents = [];
    return out;
  }

  getFloor(): DungeonFloor {
    return this.state.floors[this.state.currentDepth];
  }

  private allocId(): string {
    return `c_${this.state.nextEntityId++}`;
  }

  /** A line from outside this dungeon (Race to the Depths: a rival party's progress). */
  public announce(text: string, tone: LogEntry['tone'] = 'info'): void {
    this.addLog(text, tone);
    this.bumpRevision();
  }

  private addLog(text: string, tone: LogEntry['tone'] = 'info'): void {
    const entry: LogEntry = { id: this.logSeq++, turn: this.state.turnId, text, tone };
    if (this.state.match && this.logScope && this.state.match.winnerTeam === null) entry.teams = [...this.logScope];
    this.state.log.push(entry);
    if (this.state.log.length > MAX_LOG) this.state.log.shift();
    this.events.emit({ type: 'log', entry });
  }

  /** Competitive modes: no secret chambers (content expansion), so a hunt stays fair. */
  private noChambers = false;
  /** The seed that draws the run's cast, while the first floor is made and there is no state yet. */
  private castSeed?: string;

  /** The next floor as the stairs would make it, for a scouting report (#2618). Nothing is kept. */
  private peekNextFloor(): DungeonFloor | null {
    const depth = this.state.currentDepth + 1;
    if (depth > this.state.settings.maxDepth) return null;
    if (this.state.floors[depth]) return this.state.floors[depth];
    let n = 0;
    const seed = (hashSeed(this.state.settings.seed) ^ hashSeed(`coop-floor-${depth}`)) >>> 0;
    return this.buildScaledFloor(depth, seed, this.state.settings.difficulty, this.state.heroOrder.length, () => `peek_${n++}`);
  }

  private buildScaledFloor(
    depth: number,
    floorSeed: number,
    difficulty: 'normal' | 'hard',
    partySize: number,
    allocId: () => string,
    perilous = false
  ): DungeonFloor {
    if (this.scaleParty) partySize = this.scaleParty;
    const maxDepth = this.state?.settings.endless ? 999 : this.state?.settings.maxDepth ?? 25;
    const sideStairs = Boolean(this.state && !this.state.match && !this.state.settings.bossRush);
    const floor = generateFloor(depth, floorSeed, difficulty, allocId, maxDepth, perilous, partySize, this.extraEncounters, { chambers: !this.noChambers && !this.state?.match, sideStairs, cast: this.noChambers || this.state?.match ? undefined : this.castSeed ?? this.state?.settings.seed });
    // Co-op has no bargain prompt yet: challenge rooms start open, the champion's reward waits on its pedestal
    unsealChallengeRooms(floor);
    return this.scaleFloorForParty(floor, floorSeed, difficulty, partySize, allocId);
  }

  private scaleFloorForParty(
    floor: DungeonFloor,
    floorSeed: number,
    difficulty: 'normal' | 'hard',
    partySize: number,
    allocId: () => string
  ): DungeonFloor {
    const depth = floor.depth;
    const extraPlayers = Math.max(0, partySize - 1);
    if (extraPlayers === 0) return floor;

    const rng = new SeededRNG((floorSeed ^ 0x99aabbcc) >>> 0);

    // Scale bosses modestly (+20% HP per extra hero, bots included) rather than excessive HP sponges
    for (const e of floor.enemies) {
      if (e.isBoss) {
        const mult = 1 + extraPlayers * 0.2;
        e.maxHp = Math.round(e.maxHp * mult);
        e.hp = e.maxHp;
      }
    }

    // Scale population on standard floors (+2 enemies per extra player) & add co-op supplies
    const openSpots: { x: number; y: number }[] = [];
    const occupied = new Set<number>();
    floor.enemies.forEach((e) => occupied.add(e.y * floor.width + e.x));
    for (let y = 1; y < floor.height - 1; y++) {
      for (let x = 1; x < floor.width - 1; x++) {
        const c = floor.tiles[y * floor.width + x];
        if (c.type === TileType.Floor && c.roomId > 0 && !occupied.has(y * floor.width + x)) {
          openSpots.push({ x, y });
        }
      }
    }

    // Phase 5 adaptive party difficulty: a bigger party meets a smarter floor, not spongier foes. Each extra hero
    // brings one more foe, and from floor 2 one ordinary foe per extra hero becomes an elite leading an escort
    // (an elite to focus, an escort to peel off), carrying a little extra loot so the fight pays for itself.
    if (depth % 5 !== 0 && openSpots.length > 0 && floor.enemies.length > 0) {
      const sampleKinds = floor.enemies.filter((e) => !e.isBoss && !e.isAlly).map((e) => e.kind);
      const kinds = sampleKinds.length ? sampleKinds : floor.enemies.map((e) => e.kind);
      const leaders = depth >= 2
        ? rng.shuffle(floor.enemies.filter((e) => !e.isBoss && !e.isElite && !e.isAlly && e.ambushRoom === undefined)).slice(0, extraPlayers)
        : [];
      const affixes = ['vampiric', 'swift', 'shielded', 'explosive'] as const;
      for (const lead of leaders) {
        applyEliteAffix(lead, rng.pick([...affixes]));
        lead.carriedItems = [
          ...(lead.carriedItems ?? []),
          rng.chance(0.5)
            ? createItemFromTemplate('potion_healing', allocId())
            : createItemFromTemplate('gold', allocId(), { quantity: 25 + depth * 6 }),
        ];
        // its escort stands beside it
        const spot = openSpots.find((p) => chebyshev(p.x, p.y, lead.x, lead.y) === 1 && !occupied.has(p.y * floor.width + p.x));
        if (spot) {
          occupied.add(spot.y * floor.width + spot.x);
          const esc = createEnemyFromTemplate(rng.pick(kinds), allocId(), spot.x, spot.y, difficulty);
          liftToAbyss(esc, depth);
          esc.aiState = lead.aiState;
          if (lead.patrol) {
            esc.patrol = lead.patrol.map((p) => ({ ...p }));
            esc.patrolIdx = lead.patrolIdx;
          }
          floor.enemies.push(esc);
        }
      }
      // floor 1 (no elites yet) keeps the plain two extra foes per extra hero
      const loose = Math.max(0, 2 * extraPlayers - 2 * leaders.length);
      for (let i = 0; i < loose; i++) {
        const pos = rng.pick(openSpots);
        const key = pos.y * floor.width + pos.x;
        if (occupied.has(key)) continue;
        occupied.add(key);
        const kind = rng.pick(kinds);
        const extra = createEnemyFromTemplate(kind, allocId(), pos.x, pos.y, difficulty);
        liftToAbyss(extra, depth);
        floor.enemies.push(extra);
      }
    }

    // Extra food & healing potions scaled for party size
    for (let i = 0; i < extraPlayers && openSpots.length > 0; i++) {
      const p1 = rng.pick(openSpots);
      floor.groundItems.push({ x: p1.x, y: p1.y, item: createItemFromTemplate('oil_flask', allocId()) });
      const p2 = rng.pick(openSpots);
      floor.groundItems.push({ x: p2.x, y: p2.y, item: createItemFromTemplate('potion_healing', allocId()) });
    }

    return floor;
  }

  private bumpRevision(): void {
    this.state.stateRevision = (this.state.stateRevision ?? 0) + 1;
  }

  private recordDiagnostic(
    category: DiagnosticLogEntry['category'],
    message: string,
    opts: { actorId?: string; accepted?: boolean; reason?: string } = {}
  ): void {
    if (!this.state.diagnostics) this.state.diagnostics = [];
    this.state.diagnostics.push({
      seq: this.diagSeq++,
      at: Date.now(),
      turnId: this.state.turnId,
      revision: this.state.stateRevision ?? 0,
      category,
      actorId: opts.actorId,
      message,
      accepted: opts.accepted,
      reason: opts.reason,
    });
    if (this.state.diagnostics.length > MAX_DIAGNOSTICS) {
      this.state.diagnostics.shift();
    }
  }

  /** `avoidHeroesExcept`: also skip tiles standing heroes occupy (a mid-match respawn / ledge rescue; the id is the hero being placed). */
  private pickPartySpawnTiles(floor: DungeonFloor, cx: number, cy: number, count: number, avoidHeroesExcept?: string): { x: number; y: number }[] {
    const out: { x: number; y: number }[] = [];
    const seen = new Set<number>();
    const w = floor.width;
    const isSafeSpawn = (x: number, y: number, strict: boolean): boolean => {
      const c = getTile(floor, x, y);
      if (!c || !isPassable(c.type, false)) return false;
      if (strict && (c.type === TileType.Lava || c.type === TileType.TrapHidden || c.type === TileType.TrapRevealed)) {
        return false;
      }
      if (floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)) return false;
      if (avoidHeroesExcept !== undefined) {
        for (const id of this.state.heroOrder) {
          const o = this.state.heroes[id];
          if (o && id !== avoidHeroesExcept && !o.dead && !o.eliminated && o.x === x && o.y === y) return false;
        }
      }
      return true;
    };

    const runBfs = (strict: boolean) => {
      const visited = new Set<number>([cy * w + cx]);
      const queue: { x: number; y: number }[] = [{ x: cx, y: cy }];
      let qHead = 0;
      while (qHead < queue.length && out.length < count) {
        const cur = queue[qHead++];
        const key = cur.y * w + cur.x;
        if (!seen.has(key) && isSafeSpawn(cur.x, cur.y, strict)) {
          seen.add(key);
          out.push({ x: cur.x, y: cur.y });
          if (out.length >= count) break;
        }
        for (const d of DIRS_8) {
          const nx = cur.x + d.dx;
          const ny = cur.y + d.dy;
          if (!inBounds(floor, nx, ny)) continue;
          const nKey = ny * w + nx;
          if (visited.has(nKey)) continue;
          const nc = getTile(floor, nx, ny);
          if (!nc || !isPassable(nc.type, false)) continue;
          visited.add(nKey);
          queue.push({ x: nx, y: ny });
        }
      }
    };

    runBfs(true);
    if (out.length < count) runBfs(false);
    while (out.length < count) out.push({ x: cx, y: cy });
    return out;
  }

  private initSchedulerForFloor(floor: DungeonFloor): void {
    // by the room's mode, not state.match: the first floor is set up before the match record exists
    if (modeOf(this.state.settings) !== 'coop') floor.plainSenses = true;
    settleFloor(floor, this.state.turnId - (floor.tendedAt ?? this.state.turnId), this.getAliveHeroes());
    this.scheduler.clear();
    for (const hid of this.state.heroOrder) {
      const h = this.state.heroes[hid];
      if (!h.dead && !h.downed) this.scheduler.add(hid, this.state.time);
    }
    for (const e of floor.enemies) {
      if (e.hp > 0) this.scheduler.add(e.id, this.state.time + 0.5);
    }
    this.state.scheduler = this.scheduler.exportState();
  }

  public advancedProgression(): boolean {
    // Race lanes use a cooperative engine with a shared party-size override.
    return !this.state.match && this.scaleParty === undefined && !this.state.settings.bossRush && !this.state.rush;
  }

  public getAliveHeroes(): CoopHero[] {
    return this.state.heroOrder
      .map((id) => this.state.heroes[id])
      .filter((h) => h && !h.dead && !h.downed);
  }

  /**
   * #81: Local-encounter combat isolation.
   * A hero is in a local encounter if they can see/are near an active hostile foe, are in PvP range of a rival,
   * or are within support range (6 tiles) of a teammate directly engaged in combat.
   */
  private isHeroDirectlyEngaged(hero: CoopHero): boolean {
    if (hero.dead || hero.downed || hero.eliminated) return false;
    const floor = this.getFloor();
    if (!floor) return false;
    const standoff = new Set(this.state.standoffIds ?? []);
    const heroVis = new Set(this.state.visibleByHero[hero.id] ?? []);
    for (const e of floor.enemies) {
      if (e.hp <= 0 || e.isAlly || standoff.has(e.id)) continue;
      const tileVis = Boolean(getTile(floor, e.x, e.y)?.visible);
      if (!tileVis) continue;
      const dist = chebyshev(hero.x, hero.y, e.x, e.y);
      if (dist <= 9 || heroVis.has(e.y * floor.width + e.x)) return true;
    }
    const m = this.state.match;
    if (m && isPvp(this.state) && m.winnerTeam === null) {
      const reach = m.mode === 'crucible' ? Infinity : RIVAL_COMBAT_RANGE;
      for (const t of m.seen?.[hero.id] ?? []) {
        if (t === teamOf(hero) || !teamStanding(this.state, t)) continue;
        if (this.getAliveHeroes().some((v) => teamOf(v) === t && chebyshev(v.x, v.y, hero.x, hero.y) <= reach)) {
          return true;
        }
      }
    }
    return false;
  }

  public isHeroInLocalEncounter(hero: CoopHero): boolean {
    if (this.isHeroDirectlyEngaged(hero)) return true;
    if (hero.dead || hero.downed || hero.eliminated) return false;
    // Teammates within 6 tiles of an engaged ally join the local encounter so party fights stay synchronized.
    return this.getAliveHeroes().some(
      (ally) =>
        ally.id !== hero.id &&
        teamOf(ally) === teamOf(hero) &&
        chebyshev(ally.x, ally.y, hero.x, hero.y) <= 6 &&
        this.isHeroDirectlyEngaged(ally)
    );
  }

  public getEncounterHeroIds(): string[] {
    return this.getAliveHeroes()
      .filter((h) => this.isHeroInLocalEncounter(h))
      .map((h) => h.id);
  }

  /** #2693: did this numbered action count? Asked by a player whose connection dropped before the answer came. */
  public tookAction(actionId: string): boolean {
    return [...this.recentActionIds.values()].some((ids) => ids.includes(actionId));
  }

  public getEligibleHeroIds(): string[] {
    const alive = this.getAliveHeroes();
    if (alive.length === 0) return [];
    const pool =
      this.state.turnMode === 'combat' && !this.state.match
        ? alive.filter((h) => this.isHeroInLocalEncounter(h))
        : alive;
    const activePool = pool.length > 0 ? pool : alive;
    let minTime = Infinity;
    for (const h of activePool) {
      const t = this.scheduler.getNextTime(h.id);
      if (t < minTime) minTime = t;
    }
    // Heroes within 0.45 time units of the earliest hero are eligible for this simultaneous combat round
    return activePool
      .filter((h) => this.scheduler.getNextTime(h.id) <= minTime + 0.45)
      .map((h) => h.id);
  }

  public recomputeAllFOV(): void {
    const floor = this.getFloor();
    const unionVisible = new Set<number>();
    const visibleByHero: Record<string, number[]> = {};

    for (const hid of this.state.heroOrder) {
      const h = this.state.heroes[hid];
      if (!h) {
        visibleByHero[hid] = [];
        continue;
      }
      // Ghost spectator wisp (#2560): dead teammates still shed a 3-tile light radius so they stay involved!
      // (not in a competitive match: the fallen give their team no eyes)
      if (h.dead && this.state.match) {
        visibleByHero[hid] = [];
        continue;
      }
      const base = h.dead ? 3 : h.downed ? 2 : hasStatus(h.statuses, 'blindness') ? 1 : h.viewDistance;
      let radius = this.state.match ? sightRadius(h, base) : h.dead || h.downed ? base : torchViewRadius(h, base);
      // the Last Flame: in the dark you see only what is right around you
      if (this.state.match?.flame && floor.flameDist && !inLight(this.state.match.flame, floor.flameDist[h.y * floor.width + h.x])) {
        radius = Math.min(radius, DARK_SIGHT);
      }
      const vis = this.state.match ? computeFOV(floor, h.x, h.y, radius, true) : computeTorchFOV(floor, h.x, h.y, radius, base);
      if (!this.state.match && !h.dead && !h.downed) for (const i of floraGlow(floor, h.x, h.y)) vis.add(i);
      visibleByHero[hid] = [...vis];
      vis.forEach((idx) => unionVisible.add(idx));
    }

    // Phase 5 credit and alerts: who first saw each room, and who found the stairs down
    const exitIdx = floor.exit.y * floor.width + floor.exit.x;
    const exitWasExplored = Boolean(floor.tiles[exitIdx]?.explored);
    if (!this.state.roomsSeen) this.state.roomsSeen = {};
    const seen = new Set(this.state.roomsSeen[floor.depth] ?? []);
    const before = seen.size;
    for (const hid of this.state.heroOrder) {
      const h = this.state.heroes[hid];
      if (!h || h.dead || h.downed) continue;
      for (const idx of visibleByHero[hid] ?? []) {
        const rid = floor.tiles[idx]?.roomId ?? -1;
        if (rid >= 0 && !seen.has(rid)) {
          seen.add(rid);
          credit(this.state, hid, 'roomsDiscovered');
        }
      }
      if (!exitWasExplored && (visibleByHero[hid] ?? []).includes(exitIdx) && this.state.heroOrder.length > 1) {
        this.alert('stairs', `${h.playerName} found the stairs down`, floor.exit.x, floor.exit.y, hid);
      }
    }
    if (seen.size !== before) this.state.roomsSeen[floor.depth] = [...seen];

    // Active Spirit Spark beacons cast by downed allies temporarily reveal a 2-tile zone for the party
    if (this.state.spiritSparks?.length) {
      this.state.spiritSparks = this.state.spiritSparks.filter((s) => s.untilTurn > this.state.turnId);
      for (const s of this.state.spiritSparks) {
        for (const idx of computeFOV(floor, s.x, s.y, 2, true)) {
          unionVisible.add(idx);
          for (const hid of this.state.heroOrder) {
            const h = this.state.heroes[hid];
            if (h && !h.dead && !h.eliminated && !visibleByHero[hid].includes(idx)) visibleByHero[hid].push(idx);
          }
        }
      }
    }

    for (let i = 0; i < floor.tiles.length; i++) {
      const isVis = unionVisible.has(i);
      floor.tiles[i].visible = isVis;
      if (isVis) floor.tiles[i].explored = true;
    }
    if (!this.state.match && floor.puzzles?.length) noticeSluice(this.delveCtx());
    if (!this.state.match && floor.inscription && !floor.inscription.seen) noticeInscription(this.delveCtx());
    if (!this.state.match && senseExit(floor)) this.addLog('🧭 The party senses the way down — the stairs are marked on the map.', 'info');

    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      if (unionVisible.has(e.y * floor.width + e.x) && !this.state.discoveredEnemies.includes(e.kind)) {
        this.state.discoveredEnemies.push(e.kind);
      }
    }

    this.state.visibleByHero = visibleByHero;
    if (this.state.match) this.updateCompetitiveSight(floor);
  }

  /** Phase 6: each team's explored map, and which teams see each hero (torch, darkness and line of sight). */
  private updateCompetitiveSight(floor: DungeonFloor): void {
    const m = this.state.match!;
    for (const t of m.teams) {
      const byDepth = (m.explored[t.id] ??= {});
      const set = new Set(byDepth[floor.depth] ?? []);
      const before = set.size;
      for (const h of teamMembers(this.state, t.id)) for (const i of this.state.visibleByHero[h.id] ?? []) set.add(i);
      if (set.size !== before) byDepth[floor.depth] = [...set];
    }
    const los = longSight(this.state, floor);
    m.seen = computeSightings(this.state, floor, los);
    if (m.relics.length) {
      // each team remembers where it last saw each relic (-1: saw it taken); a relic glints, so it is noticed as far
      // as a lit torch would be (line of sight, 12 tiles), not only inside the torch's own light
      const mem = (m.relicMemory ??= {});
      for (const t of m.teams) {
        const vis = new Set<number>();
        for (const h of teamMembers(this.state, t.id)) {
          for (const i of this.state.visibleByHero[h.id] ?? []) vis.add(i);
          for (const i of los[h.id] ?? []) vis.add(i);
        }
        const tm = (mem[t.id] ??= {});
        for (const r of m.relics) {
          if (r.extracted || r.depth !== floor.depth) continue;
          const carrier = r.carrierId ? this.state.heroes[r.carrierId] : undefined;
          if (carrier && teamOf(carrier) === t.id) tm[r.id] = -1;
          else if (!carrier && vis.has(r.y * floor.width + r.x)) tm[r.id] = r.y * floor.width + r.x;
          else if (carrier && tm[r.id] !== undefined && tm[r.id] >= 0 && vis.has(tm[r.id])) tm[r.id] = -1; // its old spot is empty now
        }
      }
    }
  }

  /** World time combat last ended, while its "Threat cleared" line waits (phase 7 debounce); null when none is due. */
  private pendingClearAt: number | null = null;

  /**
   * A hero away from the fight acts freely, and each act moves their clock on while the fight's waits for its rounds. Left
   * alone, that kept whoever ran to help out of the fight for a round per step. On joining they are a round behind it at
   * most. Time spent on a slow action inside the fight is not touched, and nothing heals or recharges on a hero's own clock.
   */
  private welcomeRoamers(): void {
    const roaming = this.state.roamingIds;
    if (!roaming?.length) return;
    if (this.state.turnMode !== 'combat' || this.state.match) {
      this.state.roamingIds = undefined;
      return;
    }
    const fighting = this.getAliveHeroes().filter((h) => this.isHeroInLocalEncounter(h));
    const joining = fighting.filter((h) => roaming.includes(h.id));
    if (!joining.length) return;
    const there = fighting.filter((h) => !roaming.includes(h.id)).map((h) => this.scheduler.getNextTime(h.id));
    const latest = (there.length ? Math.min(...there) : this.state.time) + 1;
    for (const h of joining) if (this.scheduler.getNextTime(h.id) > latest) this.scheduler.add(h.id, latest);
    const left = roaming.filter((id) => !joining.some((h) => h.id === id));
    this.state.roamingIds = left.length ? left : undefined;
  }

  /** The health each foe was set aside with: a wound it had already does not start the fight again. */
  private standoffHp = new Map<string, number>();

  /** Behind a vault gate or across a chasm: it hunts, and no walk leads from it to anybody. */
  private shutAway(e: Enemy): boolean {
    const floor = this.getFloor();
    const living = this.getAliveHeroes();
    return !e.isBoss && living.length > 0 && living.every((h) => !findPath(floor, e.x, e.y, h.x, h.y, { ignoreEnemies: true, avoidHazards: false }).length);
  }

  public updateTurnMode(): void {
    const floor = this.getFloor();
    // Only visible HOSTILE enemies trigger Tactical Combat (exclude corrupted allies & arcane wards!)
    // a foe that sat out many rounds without stirring (asleep across a chasm, a wanderer out of reach) stops holding
    // the party in turn-based combat until it wakes, closes in or is hurt (phase 5 stalemate breaker)
    const standoff = new Set(this.state.standoffIds ?? []);
    if (standoff.size) {
      const living = this.getAliveHeroes();
      for (const id of [...standoff]) {
        const e = floor.enemies.find((en) => en.id === id);
        if (!e || e.hp <= 0 || (!this.shutAway(e) && (e.hp < (this.standoffHp.get(id) ?? e.maxHp) || e.aiState === 'hunting' || living.some((h) => chebyshev(h.x, h.y, e.x, e.y) <= 2)))) {
          standoff.delete(id);
        }
      }
      this.state.standoffIds = [...standoff];
    }
    const anyDanger =
      floor.enemies.some((e) => e.hp > 0 && !e.isAlly && !standoff.has(e.id) && Boolean(getTile(floor, e.x, e.y)?.visible)) ||
      this.rivalsInSight();
    const prev = this.state.turnMode;
    this.state.turnMode = anyDanger ? 'combat' : 'exploration';

    if (this.state.turnMode === 'combat' && prev !== 'combat') {
      // Synchronize party and clamp lagging enemies to the current authoritative world clock
      // so enemies NEVER burst multiple free turns upon combat entry!
      const syncTime = this.state.time;
      for (const h of this.getAliveHeroes()) {
        this.scheduler.add(h.id, syncTime);
      }
      for (const e of floor.enemies) {
        if (e.hp <= 0) continue;
        if (!this.scheduler.has(e.id) || this.scheduler.getNextTime(e.id) < syncTime) {
          this.scheduler.add(e.id, syncTime + 0.5);
        }
      }
      this.state.intents = {};
      if (this.state.settings.turnTimerSec > 0) {
        this.state.combatDeadline = Date.now() + this.state.settings.turnTimerSec * 1000;
      }
      // Phase 7: a foe flickering at the edge of sight used to log "cleared" and "initiated" back to back every few
      // steps; the "cleared" line now waits two world turns and a quick re-entry announces nothing
      // A new sighting can follow the deferred clear inside the same authoritative turn. Retract that
      // still-buffered line instead of sending contradictory clear/initiate messages in one update.
      const last = this.state.log[this.state.log.length - 1];
      const justCleared = last?.turn === this.state.turnId && last.text === '✅ Threat cleared — returning to exploration.';
      if (justCleared) {
        this.state.log.pop();
        this.stepEvents = this.stepEvents.filter((event) => event.type !== 'log' || event.entry.id !== last.id);
      } else if (this.pendingClearAt === null) this.addLog('⚔️ Tactical Combat initiated! Choose and confirm your actions.', 'combat');
      this.pendingClearAt = null;
      this.recordDiagnostic('combat', 'Entered tactical combat mode');
      this.populateBotCombatIntents();
    } else if (this.state.turnMode === 'exploration') {
      if (prev === 'combat') {
        for (const h of this.getAliveHeroes()) {
          this.scheduler.add(h.id, this.state.time);
        }
        this.pendingClearAt = this.state.time;
        this.recordDiagnostic('combat', 'Returned to exploration mode');
        this.state.handoffs = undefined;
        this.state.offers = undefined;
      }
      if (this.pendingClearAt !== null && this.state.time - this.pendingClearAt >= COMBAT_CLEAR_DELAY) {
        this.pendingClearAt = null;
        this.addLog('✅ Threat cleared — returning to exploration.', 'system');
      }
      this.state.intents = {};
      this.state.combatDeadline = null;
    }

    this.welcomeRoamers();
    this.state.eligibleHeroIds =
      this.state.turnMode === 'combat'
        ? this.getEligibleHeroIds()
        : this.getAliveHeroes().map((h) => h.id);
  }

  /** Phase 6: a standing hero is seen by a rival team that still has someone standing. */
  private rivalsInSight(): boolean {
    const m = this.state.match;
    if (!m || !isPvp(this.state) || m.winnerTeam !== null) return false;
    // in the arena any sighting starts a round; in a dungeon a far-off rival is just a sighting until they close in
    // (otherwise two wary parties freeze each other in turn-based play across a hall)
    const reach = m.mode === 'crucible' ? Infinity : RIVAL_COMBAT_RANGE;
    const alive = this.getAliveHeroes();
    for (const h of alive) {
      for (const t of m.seen?.[h.id] ?? []) {
        if (t === teamOf(h) || !teamStanding(this.state, t)) continue;
        if (alive.some((v) => teamOf(v) === t && chebyshev(v.x, v.y, h.x, h.y) <= reach)) return true;
      }
    }
    return false;
  }

  /** Pre-compute and lock in confirmed combat intents for all eligible bots and disconnected heroes. */
  public populateBotCombatIntents(): boolean {
    if (this.state.status !== 'playing' || this.state.turnMode !== 'combat') return false;
    const floor = this.getFloor();
    const eligible = this.getEligibleHeroIds();
    const reservedTiles = new Set<number>();
    const claimedTargets = new Set<string>();
    let added = false;

    // Reserve tiles already targeted by confirmed human intents so bots avoid colliding with them
    for (const hid of eligible) {
      const existing = this.state.intents[hid];
      if (existing?.confirmed && existing.command.type === 'move' && existing.targetX !== undefined && existing.targetY !== undefined) {
        reservedTiles.add(existing.targetY * floor.width + existing.targetX);
      }
    }

    for (const hid of eligible) {
      const h = this.state.heroes[hid];
      if (!h || h.dead || h.downed) continue;
      if (!h.isBot && h.connected) continue;
      // #85: If a trusted party member is actively piloting this disconnected hero, let them supply the intent.
      if (!h.isBot && h.pilotedBy && this.state.heroes[h.pilotedBy]?.connected) continue;
      if (this.state.intents[hid]?.confirmed) continue;

      // Apply free progression (subclass/talents) before combat action
      if (h.isBot) {
        const freeCmd = pickBotFreeProgression(h);
        if (freeCmd) this.executeFreeCommand(h, freeCmd);
      }

      const decision = this.botDecide(h, reservedTiles, claimedTargets);

      if (decision.command.type === 'move' && decision.targetX !== undefined && decision.targetY !== undefined) {
        reservedTiles.add(decision.targetY * floor.width + decision.targetX);
      }

      this.state.intents[hid] = {
        heroId: h.id,
        command: decision.command,
        confirmed: true,
        label: decision.label,
        targetX: decision.targetX,
        targetY: decision.targetY,
        submittedAt: Date.now(),
      };
      this.recordDiagnostic('bot', `${h.playerName} queued ${decision.label}`, {
        actorId: h.id,
        accepted: true,
        reason: decision.reason,
      });
      if (h.isBot) {
        this.botVoice(h, decision);
        this.maybeCallForHelp(h);
      }
      added = true;
    }
    return added;
  }

  /**
   * One bot decision. In co-op: the party AI. In a competitive match the bot reads the match through its own team's
   * eyes only (rivals it cannot see do not exist for it), then the competitive layer may override with a PvP or
   * objective move.
   */
  private botDecide(bot: CoopHero, reservedTiles: Set<number>, claimedTargets: Set<string>): ReturnType<typeof evaluateBotDecision> {
    if (!this.state.match) {
      return evaluateBotDecision({ state: this.state, floor: this.getFloor(), hero: bot, reservedTiles, claimedTargets });
    }
    const free = compBotFreeAction(this.state, bot);
    if (free) this.executeFreeCommand(bot, free);
    const comp = decideCompetitive({ state: this.state, floor: this.getFloor(), hero: bot, rng: this.botRng(bot), reservedTiles });
    if (comp) return comp;
    let view = compBotFallbackView(this.state, bot);
    const floorView = teamFloorView(this.state, this.getFloor(), teamOf(bot));
    // A round started by someone else's sighting (a rival who sees us from the dark): with nothing in our own team's
    // sight, carry on exploring instead of holding position. Phase 7 audit: one-sided sightings froze bot hunts.
    if (view.turnMode === 'combat' && visibleRivals(this.state, bot).length === 0
      && !floorView.enemies.some((e) => e.hp > 0 && !e.isAlly && floorView.tiles[e.y * floorView.width + e.x]?.visible)) {
      view = { ...view, turnMode: 'exploration' };
    }
    return evaluateBotDecision({ state: view, floor: floorView, hero: bot, reservedTiles, claimedTargets });
  }

  /** A per-bot, per-turn deterministic stream for bot mistakes (difficulty), independent of the game RNG. */
  private botRng(bot: CoopHero): () => number {
    let x = (hashSeed(`${this.state.settings.seed}:${bot.id}:${this.state.turnId}`) || 1) >>> 0;
    return () => {
      x ^= x << 13;
      x >>>= 0;
      x ^= x >>> 17;
      x ^= x << 5;
      x >>>= 0;
      return x / 4294967296;
    };
  }

  /**
   * Phase 6 fair pacing: in a competitive match nobody may get more than PACE_SLACK turns ahead of the slowest
   * standing rival outside combat (an idle player is auto-waited after a while, so nobody can stall either).
   */
  private paceAllows(hero: CoopHero): boolean {
    if (!this.state.match || this.state.turnMode !== 'exploration') return true;
    const mine = this.scheduler.getNextTime(hero.id);
    for (const h of this.getAliveHeroes()) {
      if (h.id === hero.id || teamOf(h) === teamOf(hero)) continue;
      if (mine > this.scheduler.getNextTime(h.id) + PACE_SLACK + 1e-6) return false;
    }
    return true;
  }

  private objectiveTargetKey(decision: ReturnType<typeof evaluateBotDecision>): string | undefined {
    const obj = decision.objective;
    if (!obj) return undefined;
    if (obj.kind === 'enemy' && obj.targetId) return `enemy:${obj.targetId}`;
    if (obj.kind === 'item' && obj.x !== undefined && obj.y !== undefined) return `item:${obj.x},${obj.y}`;
    if (obj.kind === 'chest' && obj.x !== undefined && obj.y !== undefined) return `chest:${obj.x},${obj.y}`;
    if (obj.kind === 'locked_door' && obj.x !== undefined && obj.y !== undefined) return `door:${obj.x},${obj.y}`;
    if (obj.x !== undefined && obj.y !== undefined) return `tile:${obj.x},${obj.y}`;
    return undefined;
  }

  /**
   * Run 1 exploration turn for every living non-downed bot hero.
   * Returns `{ actedCount, meaningfulCount, actedHeroIds }`.
   */
  private runExplorationBots(
    excludeHeroId?: string,
    opts: { skipIfAllWait?: boolean; /** during a fight: only those who are not in it, each at their own clock */ outsideFight?: boolean } = {}
  ): { actedCount: number; meaningfulCount: number; actedHeroIds: Set<string> } {
    const depthBefore = this.state.currentDepth;
    const floor = this.getFloor();
    const reservedTiles = new Set<number>();
    const claimedTargets = new Set<string>();
    const actedHeroIds = new Set<string>();
    let actedCount = 0;
    let meaningfulCount = 0;

    // Optional dry-check: when humans are idle, avoid advancing world time if all bots only want to wait/guard
    if (opts.skipIfAllWait) {
      let anyNonWait = false;
      const previewReserved = new Set<number>();
      const previewClaimed = new Set<string>();
      for (const hid of this.state.heroOrder) {
        if (hid === excludeHeroId) continue;
        const bot = this.state.heroes[hid];
        if (!bot || !bot.isBot || bot.dead || bot.downed) continue;
        const preview = this.botDecide(bot, previewReserved, previewClaimed);
        if (preview.command.type !== 'wait') {
          anyNonWait = true;
          break;
        }
      }
      if (!anyNonWait) {
        return { actedCount: 0, meaningfulCount: 0, actedHeroIds };
      }
    }

    for (const hid of this.state.heroOrder) {
      if (hid === excludeHeroId) continue;
      if (
        this.state.status !== 'playing' ||
        this.state.currentDepth !== depthBefore ||
        (this.state.turnMode === 'combat' && !opts.outsideFight)
      ) {
        break;
      }
      const bot = this.state.heroes[hid];
      if (!bot || !bot.isBot || bot.dead || bot.downed) continue;
      if (opts.outsideFight && (this.isHeroInLocalEncounter(bot) || this.scheduler.getNextTime(bot.id) > this.state.time + 0.45)) continue;

      const freeCmd = pickBotFreeProgression(bot);
      if (freeCmd) this.executeFreeCommand(bot, freeCmd);

      if (!this.paceAllows(bot)) continue;
      let decision = this.botDecide(bot, reservedTiles, claimedTargets);

      const prevX = bot.x;
      const prevY = bot.y;
      let cost = this.executeTurnCommand(bot, decision.command);
      let targetKey = this.objectiveTargetKey(decision);

      // Bounded recovery retry if chosen command was rejected by authoritative rules
      if (cost <= 0) {
        const rejectReason = this.lastRejectReason ?? 'Invalid action';
        const rec = recordBotOutcome(bot, this.state.currentDepth, prevX, prevY, decision.command, false, targetKey);
        if (bot.botState) bot.botState.rejects = (bot.botState.rejects ?? 0) + 1;
        this.recordDiagnostic('bot', `${bot.playerName} action rejected (${decision.command.type}): ${rejectReason}`, {
          actorId: bot.id,
          accepted: false,
          reason: rec.reason ?? rejectReason,
        });
        decision = this.botDecide(bot, reservedTiles, claimedTargets);
        targetKey = this.objectiveTargetKey(decision);
        cost = this.executeTurnCommand(bot, decision.command);
        if (cost <= 0) {
          decision = {
            command: { type: 'wait' },
            label: 'Bot: Recover Wait',
            mode: 'wait',
            objective: { kind: 'wait', label: 'Recovering' },
            destination: null,
            reason: 'Fallback wait after retry rejection',
          };
          cost = 1;
        }
      }

      const outcome = recordBotOutcome(bot, this.state.currentDepth, prevX, prevY, decision.command, true, targetKey);
      if (outcome.unstuckTriggered) {
        this.recordDiagnostic('bot', `${bot.playerName} stuck recovery: ${outcome.reason}`, {
          actorId: bot.id,
          accepted: true,
          reason: outcome.reason,
        });
      }

      this.botVoice(bot, decision);
      if (decision.command.type !== 'wait') meaningfulCount++;
      actedCount++;
      actedHeroIds.add(bot.id);
      reservedTiles.add(bot.y * this.getFloor().width + bot.x);
      this.scheduler.spend(bot.id, cost > 0 ? cost : 1);

      this.recordDiagnostic('bot', `${bot.playerName}: ${decision.label}`, {
        actorId: bot.id,
        accepted: true,
        reason: decision.reason,
      });

      // Recompute FOV after each bot moves so newly revealed enemies immediately trigger Tactical Combat
      this.recomputeAllFOV();
      if (this.state.currentDepth === depthBefore && this.state.status === 'playing') {
        this.updateTurnMode();
      }
    }

    return { actedCount, meaningfulCount, actedHeroIds };
  }

  /**
   * Authoritative bot heartbeat called by the server loop (and tests):
   * - In combat: ensures all eligible bots/disconnected heroes have confirmed intents and resolves the round
   *   automatically whenever no living connected human still needs to act.
   * - In exploration: allows bots to explore, loot, rescue, and descend autonomously at a paced cadence
   *   even when human players are idle, inspecting inventory, downed, or absent!
   */
  public tickBots(opts: { now?: number; force?: boolean; intervalMs?: number } = {}): boolean {
    if (this.state.status !== 'playing') return false;
    const now = opts.now ?? Date.now();
    const alive = this.getAliveHeroes();
    const livingBots = alive.filter((h) => h.isBot);
    const disconnectedHumans = alive.filter((h) => !h.isBot && !h.connected);

    // Relic Rush: everyone is down awaiting a respawn — the dark keeps its own time (a turn a second)
    if (alive.length === 0 && this.state.match?.mode === 'relic_rush' && this.state.match.winnerTeam === null) {
      if (!opts.force && now - this.lastIdleTurnAt < 1000) return false;
      this.lastIdleTurnAt = now;
      const next = Math.floor(this.state.time) + 1;
      this.state.time = next;
      this.tickPartyAndEnvironment(next);
      this.state.turnId += 1;
      this.recomputeAllFOV();
      this.updateTurnMode();
      this.bumpRevision();
      this.syncMeta();
      this.events.emit({ type: 'state_updated' });
      return true;
    }

    if (this.state.turnMode === 'combat') {
      const populated = this.populateBotCombatIntents();
      const eligible = this.getEligibleHeroIds();
      if (
        eligible.length > 0 &&
        eligible.every((id) => Boolean(this.state.intents[id]?.confirmed))
      ) {
        return this.tryResolveCombatRound();
      }
      if (populated) {
        this.bumpRevision();
        this.syncMeta();
        this.events.emit({ type: 'state_updated' });
        return true;
      }
      return false;
    }

    if (this.state.match && this.autoWaitIdle(now)) return true;
    if (livingBots.length === 0 && disconnectedHumans.length === 0) return false;
    if (livingBots.length === 0) return false;

    const livingHumans = alive.filter((h) => !h.isBot && h.connected);
    const defaultInterval = livingHumans.length > 0 ? 700 : 350;
    const intervalMs = opts.intervalMs ?? defaultInterval;
    if (!opts.force && now - this.lastAutoBotTickAt < intervalMs) {
      return false;
    }

    const res = this.runExplorationBots(undefined, { skipIfAllWait: livingHumans.length > 0 });
    if (res.actedCount === 0) return false;

    this.lastAutoBotTickAt = now;
    this.advanceEnemiesAndWorld({
      actingHeroIds: livingHumans.length > 0 ? res.actedHeroIds : undefined,
      worldStep: 1,
    });
    this.state.turnId += 1;
    this.recomputeAllFOV();
    this.updateTurnMode();
    this.bumpRevision();
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /**
   * Phase 6: in exploration, a human who holds up a rival (the rival is at the pace limit) and has not moved for a
   * while, or who is disconnected, waits a turn automatically. Returns true when it advanced the world.
   */
  private autoWaitIdle(now: number): boolean {
    if (this.state.turnMode !== 'exploration' || this.state.status !== 'playing') return false;
    const alive = this.getAliveHeroes();
    const blocked = alive.some((h) => !this.paceAllows(h));
    if (!blocked) return false;
    const idleMs = Math.max(3000, (this.state.settings.turnTimerSec * 1000) / 3);
    let minT = Infinity;
    for (const h of alive) minT = Math.min(minT, this.scheduler.getNextTime(h.id));
    let acted = false;
    for (const h of alive) {
      if (h.isBot) continue;
      if (this.scheduler.getNextTime(h.id) > minT + 1e-6) continue;
      const last = this.lastActAt.get(h.id) ?? 0;
      if (h.connected && now - last < idleMs) continue;
      this.lastActAt.set(h.id, now);
      this.scheduler.spend(h.id, 1);
      this.recordDiagnostic('command', `${h.playerName} auto-waited (idle while a rival was paced)`, { actorId: h.id, accepted: true });
      acted = true;
    }
    if (!acted) return false;
    this.advanceEnemiesAndWorld({ worldStep: 1 });
    this.state.turnId += 1;
    this.recomputeAllFOV();
    this.updateTurnMode();
    this.bumpRevision();
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public setPlayerConnected(heroId: string, connected: boolean): void {
    const h = this.state.heroes[heroId];
    if (!h) return;
    const prev = h.connected;
    h.connected = connected;
    if (connected && h.pilotedBy) {
      const pilotName = this.state.heroes[h.pilotedBy]?.playerName ?? 'teammate';
      h.pilotedBy = undefined;
      this.addLog(`🔄 ${h.playerName} reconnected and reclaimed control from ${pilotName}.`, 'system');
    }
    if (!connected) {
      // If a disconnecting player was piloting someone else, release that takeover so bot fallback resumes.
      for (const other of Object.values(this.state.heroes)) {
        if (other.pilotedBy === heroId) other.pilotedBy = undefined;
      }
    }
    if (prev !== connected) {
      this.recordDiagnostic('connection', `${h.playerName} ${connected ? 'connected' : 'disconnected'}`, {
        actorId: heroId,
        accepted: true,
      });
    }
    if (!connected && this.state.turnMode === 'combat') {
      this.populateBotCombatIntents();
      this.tryResolveCombatRound();
    } else if (!connected && this.state.turnMode === 'exploration') {
      this.checkPendingStairsTransition();
    } else if (connected && this.state.turnMode === 'combat') {
      // Allow reconnected human to override an auto-generated disconnected bot intent if round hasn't resolved yet
      const existing = this.state.intents[heroId];
      if (existing && existing.label.startsWith('Bot:')) {
        delete this.state.intents[heroId];
      }
    }
    this.bumpRevision();
    this.syncMeta();
  }

  /**
   * Main entry point for player commands from Socket.IO or offline co-op tests.
   * - In Exploration mode: resolves immediately for that hero.
   * - In Tactical Combat mode: previews/modifies/confirms the hero's intent, and resolves once all eligible heroes confirm.
   */
  public handlePlayerCommand(
    heroId: string,
    command: PlayerCommand,
    opts: { confirm?: boolean; expectedTurnId?: number; expectedDepth?: number; expectedTurnMode?: 'combat' | 'exploration'; actionId?: string; strictProtocol?: boolean } = {}
  ): { ok: boolean; error?: string; resolved: boolean; duplicate?: boolean } {
    this.lastRejectReason = null;

    if (opts.actionId) {
      const seen = this.recentActionIds.get(heroId) ?? [];
      if (seen.includes(opts.actionId)) {
        this.recordDiagnostic('sync', `Deduplicated repeated action ${opts.actionId}`, {
          actorId: heroId,
          accepted: true,
          reason: 'duplicate_action_id',
        });
        return { ok: true, resolved: false, duplicate: true };
      }
    }

    if (opts.strictProtocol && !opts.actionId) {
      const error = 'Action ID is required in strict protocol mode.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }

    if (command.type === 'continue_endless') {
      const ok = this.canContinueEndlessRush() ? this.continueEndlessRush() : this.continueEndless();
      if (ok) {
        if (opts.actionId) {
          const list = this.recentActionIds.get(heroId) ?? [];
          list.push(opts.actionId);
          if (list.length > MAX_RECENT_ACTIONS) list.shift();
          this.recentActionIds.set(heroId, list);
        }
        this.bumpRevision();
        this.syncMeta();
        this.events.emit({ type: 'state_updated' });
      }
      return { ok, error: ok ? undefined : this.lastRejectReason ?? 'Cannot continue into Endless Depths.', resolved: ok };
    }

    if (this.state.status !== 'playing') {
      const error = 'Game is already over.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }
    const hero = this.state.heroes[heroId];
    if (!hero || hero.dead) {
      const error = 'Hero cannot act.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }
    if (hero.downed && command.type === 'spirit_spark' && !this.state.match) {
      const ok = this.executeSpiritSpark(hero, command.tx, command.ty);
      if (ok) {
        if (opts.actionId) {
          const list = this.recentActionIds.get(heroId) ?? [];
          list.push(opts.actionId);
          if (list.length > MAX_RECENT_ACTIONS) list.shift();
          this.recentActionIds.set(heroId, list);
        }
        this.bumpRevision();
        this.syncMeta();
        this.events.emit({ type: 'state_updated' });
      }
      return { ok, error: ok ? undefined : this.lastRejectReason ?? 'Spirit Spark is not ready.', resolved: ok };
    }
    if (hero.downed) {
      const error = 'You are downed! Wait for a teammate to revive you.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }
    if (opts.strictProtocol && this.state.turnMode === 'combat' && (opts.expectedTurnId === undefined || opts.expectedDepth === undefined)) {
      const error = 'Combat actions require expectedTurnId and expectedDepth in strict protocol mode.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }
    if (opts.expectedDepth !== undefined && opts.expectedDepth !== this.state.currentDepth) {
      const error = 'Floor changed — action cancelled.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }
    // An offer on the screen waits for its answer while the others play on: a fight or a round that began since is no reason to refuse it.
    if (OFFER_ANSWERS.has(command.type)) opts = { ...opts, expectedTurnMode: undefined, expectedTurnId: undefined };
    if (opts.expectedTurnMode !== undefined && opts.expectedTurnMode !== this.state.turnMode) {
      const error = 'The situation changed — select your action again.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }
    if (opts.expectedTurnId !== undefined && (!Number.isInteger(opts.expectedTurnId) || opts.expectedTurnId < 0 || opts.expectedTurnId > this.state.turnId)) {
      const error = 'Stale or invalid turn ID — select your next action.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }
    // Enforce strict expectedTurnId in Tactical Combat (and always in strictProtocol mode) so concurrent exploration moves/bot ticks never fail spuriously by default
    if (
      (this.state.turnMode === 'combat' || opts.strictProtocol) &&
      opts.expectedTurnId !== undefined &&
      opts.expectedTurnId !== this.state.turnId
    ) {
      const error = 'Combat round already advanced — select your next action.';
      this.recordDiagnostic('command', `Rejected ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }

    const rememberAction = () => {
      if (!opts.actionId) return;
      const list = this.recentActionIds.get(heroId) ?? [];
      list.push(opts.actionId);
      if (list.length > MAX_RECENT_ACTIONS) list.shift();
      this.recentActionIds.set(heroId, list);
    };

    // Free non-turn actions (subclasses, talents, shop buy/sell, quest dialog, Floor-1 class switch) always execute immediately
    if (
      command.type === 'rush_pick' ||
      command.type === 'choose_subclass' ||
      command.type === 'spend_talent' || command.type === 'pin_talent' || command.type === 'choose_expedition_upgrade' ||
      command.type === 'buy_shop' ||
      command.type === 'shop_service' ||
      command.type === 'sell_item' ||
      command.type === 'sell_items' ||
      command.type === 'buyback' ||
      command.type === 'salvage_items' ||
      command.type === 'item_mark' ||
      command.type === 'attune_wand' ||
      command.type === 'auto_salvage' ||
      command.type === 'auto_pickup' ||
      command.type === 'swap_ground' ||
      command.type === 'salvage_ground' ||
      command.type === 'pickup_ground' ||
      command.type === 'quest_npc' ||
      command.type === 'switch_class' ||
      command.type === 'choose_aids' ||
      command.type === 'sneak' ||
      command.type === 'haggle' ||
      command.type === 'choose_boon' ||
      command.type === 'choose_relic' ||
      command.type === 'choose_cache' ||
      command.type === 'choose_edge' ||
      command.type === 'choose_prep' ||
      command.type === 'party_order' ||
      command.type === 'set_quickslot' ||
      command.type === 'party_ask' ||
      command.type === 'party_answer' ||
      command.type === 'map_note' ||
      command.type === 'cancel_orders' ||
      command.type === 'bot_personality' ||
      command.type === 'torch' ||
      command.type === 'torch_stance' ||
      command.type === 'extract'
    ) {
      const ok = this.executeFreeCommand(hero, command);
      if (ok) {
        rememberAction();
        this.bumpRevision();
        this.syncMeta();
        this.events.emit({ type: 'state_updated' });
      }
      this.recordDiagnostic('command', `Free command ${command.type}`, {
        actorId: heroId,
        accepted: ok,
        reason: ok ? undefined : this.lastRejectReason ?? 'Cannot perform that action right now.',
      });
      return { ok, error: ok ? undefined : this.lastRejectReason ?? 'Cannot perform that action right now.', resolved: ok };
    }

    if (this.state.turnMode === 'exploration') {
      const depthBefore = this.state.currentDepth;
      if (!this.paceAllows(hero)) {
        const error = 'Waiting for rivals to catch up (fair pacing) — they get a moment to move.';
        this.recordDiagnostic('command', `Paced ${command.type}`, { actorId: heroId, accepted: false, reason: error });
        return { ok: false, error, resolved: false };
      }
      this.lastActAt.set(heroId, Date.now());
      const cost = this.executeTurnCommand(hero, command);
      if (cost <= 0) {
        const error = this.lastRejectReason ?? 'Invalid action.';
        this.recordDiagnostic('command', `Rejected exploration ${command.type}`, {
          actorId: heroId,
          accepted: false,
          reason: error,
        });
        return { ok: false, error, resolved: false };
      }
      rememberAction();
      this.scheduler.spend(hero.id, cost);
      this.recomputeAllFOV();
      const acting = new Set<string>([hero.id]);

      if (this.state.currentDepth === depthBefore && this.state.status === 'playing') {
        this.updateTurnMode();
        if (this.state.turnMode === 'exploration') {
          const botRes = this.runExplorationBots(hero.id);
          botRes.actedHeroIds.forEach((id) => acting.add(id));
          this.lastAutoBotTickAt = Date.now();
        }
        if (this.state.currentDepth === depthBefore && this.state.status === 'playing') {
          this.advanceEnemiesAndWorld({ actingHeroIds: acting, worldStep: cost });
        }
      }
      this.state.turnId += 1;
      this.recomputeAllFOV();
      this.updateTurnMode();
      if (this.state.turnMode === 'exploration' && this.state.currentDepth === depthBefore && this.state.status === 'playing') {
        this.checkPendingStairsTransition();
      }
      this.bumpRevision();
      this.syncMeta();
      this.events.emit({ type: 'state_updated' });
      return { ok: true, resolved: true };
    }

    // #81: Distant heroes not in any local encounter can act immediately in exploration flow
    // without blocking or being blocked by a teammate's skirmish across the map.
    // Applies in co-op when at least one hero is actively in a local encounter.
    if (!this.state.match && this.getEncounterHeroIds().length > 0 && !this.isHeroInLocalEncounter(hero)) {
      const depthBefore = this.state.currentDepth;
      if (!this.paceAllows(hero)) {
        const error = 'Waiting for rivals to catch up (fair pacing) — they get a moment to move.';
        this.recordDiagnostic('command', `Paced ${command.type}`, { actorId: heroId, accepted: false, reason: error });
        return { ok: false, error, resolved: false };
      }
      this.lastActAt.set(heroId, Date.now());
      const cost = this.executeTurnCommand(hero, command);
      if (cost <= 0) {
        const error = this.lastRejectReason ?? 'Invalid action.';
        this.recordDiagnostic('command', `Rejected out-of-encounter ${command.type}`, {
          actorId: heroId,
          accepted: false,
          reason: error,
        });
        return { ok: false, error, resolved: false };
      }
      rememberAction();
      this.scheduler.spend(hero.id, cost);
      if (!this.state.roamingIds?.includes(heroId)) this.state.roamingIds = [...(this.state.roamingIds ?? []), heroId];
      this.recomputeAllFOV();
      if (this.state.currentDepth === depthBefore && this.state.status === 'playing') {
        this.updateTurnMode();
        this.checkPendingStairsTransition();
      }
      this.bumpRevision();
      this.syncMeta();
      this.events.emit({ type: 'state_updated' });
      return { ok: true, resolved: true };
    }

    // Tactical Combat Mode: check eligibility
    const eligible = this.getEligibleHeroIds();
    if (!eligible.includes(heroId)) {
      const error = 'Not eligible to act this round (recovering from slower action).';
      this.recordDiagnostic('command', `Rejected combat ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }

    if (this.state.intents[heroId]?.confirmed) {
      const error = 'Your action is already committed for this round.';
      this.recordDiagnostic('combat', `Rejected combat ${command.type}`, { actorId: heroId, accepted: false, reason: error });
      return { ok: false, error, resolved: false };
    }

    rememberAction();
    this.lastActAt.set(heroId, Date.now());
    const intent = this.describeIntent(hero, command, opts.confirm ?? true);
    this.state.intents[heroId] = intent;
    this.recordDiagnostic('combat', `${hero.playerName} ${intent.confirmed ? 'confirmed' : 'previewed'} ${intent.label}`, {
      actorId: heroId,
      accepted: true,
    });

    const resolved = this.tryResolveCombatRound();
    if (!resolved) {
      this.bumpRevision();
      this.syncMeta();
    }
    this.events.emit({ type: 'state_updated' });
    return { ok: true, resolved };
  }

  public forceResolveTimeout(): boolean {
    if (this.state.status !== 'playing' || this.state.turnMode !== 'combat') return false;
    const eligible = this.getEligibleHeroIds();
    this.populateBotCombatIntents();
    for (const hid of eligible) {
      const existing = this.state.intents[hid];
      if (!existing || !existing.confirmed) {
        this.state.intents[hid] = {
          heroId: hid,
          command: { type: 'wait' },
          confirmed: true,
          label: existing ? 'Wait (unconfirmed)' : 'Wait (timeout)',
          submittedAt: Date.now(),
        };
        if (existing) this.addLog(`${this.state.heroes[hid]?.playerName ?? 'A teammate'} did not confirm their planned action and waited.`, 'info');
        this.recordDiagnostic('combat', `Combat turn timer expired for ${hid}; waited`, {
          actorId: hid,
          accepted: true,
        });
      }
    }
    return this.tryResolveCombatRound();
  }

  private tryResolveCombatRound(): boolean {
    const eligible = this.getEligibleHeroIds();
    if (eligible.length === 0) return false;

    this.populateBotCombatIntents();
    for (const hid of eligible) {
      if (!this.state.intents[hid]?.confirmed) return false;
    }
    if (this.askAboutClash(eligible)) return false;

    const order = this.state.breach?.ready ?? [];
    // Sort eligible heroes deterministically by nextTime, then heroOrder
    const ordered = [...eligible].sort((a, b) => {
      const ta = this.scheduler.getNextTime(a);
      const tb = this.scheduler.getNextTime(b);
      if (Math.abs(ta - tb) > 1e-6) return ta - tb;
      // #2633: whoever got ready at the door first goes through it first
      const ra = order.indexOf(a);
      const rb = order.indexOf(b);
      if (ra >= 0 && rb >= 0) return ra - rb;
      return this.state.heroOrder.indexOf(a) - this.state.heroOrder.indexOf(b);
    });

    const depthBefore = this.state.currentDepth;
    const handled = new Set<string>();

    // Atomic mutual position swap resolution when two adjacent heroes move into each other's tile simultaneously
    for (let i = 0; i < ordered.length; i++) {
      const idA = ordered[i];
      if (handled.has(idA)) continue;
      const heroA = this.state.heroes[idA];
      const intentA = this.state.intents[idA];
      if (!heroA || heroA.dead || heroA.downed || hasStatus(heroA.statuses, 'paralysis') || intentA?.command.type !== 'move') continue;
      const ax = heroA.x + Math.sign(intentA.command.dx);
      const ay = heroA.y + Math.sign(intentA.command.dy);

      for (let j = i + 1; j < ordered.length; j++) {
        const idB = ordered[j];
        if (handled.has(idB)) continue;
        const heroB = this.state.heroes[idB];
        const intentB = this.state.intents[idB];
        if (!heroB || heroB.dead || heroB.downed || hasStatus(heroB.statuses, 'paralysis') || intentB?.command.type !== 'move') continue;
        // rivals stepping into each other trade blows, they never trade places
        if (hostile(this.state, heroA, heroB)) continue;
        const bx = heroB.x + Math.sign(intentB.command.dx);
        const by = heroB.y + Math.sign(intentB.command.dy);

        if (ax === heroB.x && ay === heroB.y && bx === heroA.x && by === heroA.y) {
          const oldAx = heroA.x;
          const oldAy = heroA.y;
          heroA.x = heroB.x;
          heroA.y = heroB.y;
          heroB.x = oldAx;
          heroB.y = oldAy;
          heroA.readyForStairs = false;
          heroB.readyForStairs = false;
          this.events.emit({ type: 'actor_moved', actorId: heroA.id, fromX: oldAx, fromY: oldAy, toX: heroA.x, toY: heroA.y });
          this.events.emit({ type: 'actor_moved', actorId: heroB.id, fromX: heroA.x, fromY: heroA.y, toX: heroB.x, toY: heroB.y });
          this.scheduler.spend(heroA.id, getHeroMoveDelay(heroA));
          this.scheduler.spend(heroB.id, getHeroMoveDelay(heroB));
          handled.add(idA);
          handled.add(idB);
          this.recordDiagnostic('combat', `${heroA.playerName} and ${heroB.playerName} swapped positions`, { accepted: true });
          break;
        }
      }
    }

    for (const hid of ordered) {
      if (handled.has(hid)) continue;
      if (this.state.status !== 'playing' || this.state.currentDepth !== depthBefore) break;
      const hero = this.state.heroes[hid];
      if (!hero || hero.dead || hero.downed) continue;
      const intent = this.state.intents[hid];
      const prevX = hero.x;
      const prevY = hero.y;
      this.lastRejectReason = null;
      let cost = this.executeTurnCommand(hero, intent.command);

      // If an action became invalid mid-round (e.g., teammate killed target first), recover deterministically
      if (cost <= 0) {
        const rejectReason = this.lastRejectReason ?? 'target no longer valid';
        if (hero.isBot || !hero.connected) {
          recordBotOutcome(hero, this.state.currentDepth, prevX, prevY, intent.command, false);
          const fallback = this.botDecide(hero, new Set(), new Set());
          cost = this.executeTurnCommand(hero, fallback.command);
          if (cost > 0) {
            recordBotOutcome(hero, this.state.currentDepth, prevX, prevY, fallback.command, true);
            this.recordDiagnostic('combat', `${hero.playerName} adapted mid-round to ${fallback.label}`, {
              actorId: hero.id,
              accepted: true,
              reason: `Original (${intent.label}) invalid: ${rejectReason}`,
            });
          } else {
            cost = 1;
            this.recordDiagnostic('combat', `${hero.playerName} waited after fallback failed`, {
              actorId: hero.id,
              accepted: true,
              reason: rejectReason,
            });
          }
        } else {
          this.addLog(`${hero.playerName}'s action (${intent.label}) could no longer resolve: ${rejectReason}. Waited instead.`, 'info');
          this.recordDiagnostic('combat', `${hero.playerName} combat fallback to wait`, {
            actorId: hero.id,
            accepted: true,
            reason: rejectReason,
          });
          cost = 1;
        }
      } else if (hero.isBot) {
        recordBotOutcome(hero, this.state.currentDepth, prevX, prevY, intent.command, true);
      }

      this.scheduler.spend(hero.id, cost > 0 ? cost : 1);
    }

    this.state.intents = {};
    this.state.offers = liveOffers(this.state.offers, this.state.heroes, this.state.turnId);
    if (order.length > 1) this.state.breach = undefined;
    if (this.state.status === 'playing' && this.state.currentDepth === depthBefore) {
      this.advanceEnemiesAndWorld();
      // a teammate across the map does not stand and wait for the fight to end: they come, or see to themselves
      if (this.state.status === 'playing' && !this.state.match && this.getEncounterHeroIds().length) this.runExplorationBots(undefined, { outsideFight: true });
    }
    this.noteCombatProgress();
    this.state.turnId += 1;
    this.recomputeAllFOV();
    this.updateTurnMode();
    if (this.state.turnMode === 'combat') {
      if (this.state.settings.turnTimerSec > 0) {
        this.state.combatDeadline = Date.now() + this.state.settings.turnTimerSec * 1000;
      }
      this.populateBotCombatIntents();
    }
    this.bumpRevision();
    this.syncMeta();
    return true;
  }

  private describeIntent(hero: CoopHero, cmd: PlayerCommand, confirmed: boolean): ActionIntent {
    let label: string = cmd.type;
    let targetX: number | undefined;
    let targetY: number | undefined;

    if (cmd.type === 'move') {
      targetX = hero.x + cmd.dx;
      targetY = hero.y + cmd.dy;
      const e = this.getEnemyAt(targetX, targetY);
      const a = this.getHeroAt(targetX, targetY, hero.id);
      label = e
        ? `Attack ${e.name}`
        : a
          ? a.downed
            ? `Revive ${a.playerName}`
            : `Swap with ${a.playerName}`
          : `Move (${targetX},${targetY})`;
    } else if (cmd.type === 'wait') {
      label = 'Wait';
    } else if (cmd.type === 'search') {
      label = 'Search';
    } else if (cmd.type === 'throw_item') {
      targetX = cmd.tx;
      targetY = cmd.ty;
      label = 'Throw item';
    } else if (cmd.type === 'zap_item') {
      targetX = cmd.tx;
      targetY = cmd.ty;
      label = 'Cast / Zap';
    } else if (cmd.type === 'duelist_ability') {
      targetX = cmd.tx;
      targetY = cmd.ty;
      label = 'Weapon Ability';
    } else if (cmd.type === 'revive') {
      const t = this.state.heroes[cmd.targetHeroId];
      targetX = t?.x;
      targetY = t?.y;
      label = `Revive ${t?.playerName ?? 'ally'}`;
    } else if (cmd.type === 'give_item') {
      const t = this.state.heroes[cmd.targetHeroId];
      label = `Give item to ${t?.playerName ?? 'ally'}`;
    } else if (cmd.type === 'hand_turn') {
      label = `Give their turn to ${this.state.heroes[cmd.targetHeroId]?.playerName ?? 'ally'}`;
    } else if (cmd.type === 'breach') {
      label = 'Ready to breach';
    }

    return {
      heroId: hero.id,
      command: cmd,
      confirmed,
      label,
      targetX,
      targetY,
      submittedAt: Date.now(),
    };
  }

  /** #2635: two people committed to one thing. Both are asked again, once a round, before anything is spent. */
  private askAboutClash(eligible: string[]): boolean {
    if (this.state.match || this.state.clashAsked === this.state.turnId) return false;
    const claims = new Map<string, { label: string; ids: string[] }>();
    for (const id of eligible) {
      const h = this.state.heroes[id];
      const cmd = this.state.intents[id]?.command;
      const c = h && !h.isBot && h.connected && cmd ? claimOf(h, cmd, this.getFloor()) : null;
      if (!c) continue;
      const list = claims.get(c.key) ?? { label: c.label, ids: [] };
      list.ids.push(id);
      claims.set(c.key, list);
    }
    const clash = [...claims.values()].filter((c) => c.ids.length > 1);
    if (!clash.length) return false;
    this.state.clashAsked = this.state.turnId;
    for (const c of clash) {
      for (const id of c.ids) this.state.intents[id] = { ...this.state.intents[id], confirmed: false, label: `${this.state.intents[id].label} (also ${c.ids.filter((o) => o !== id).map((o) => this.state.heroes[o].playerName).join(', ')})` };
      this.addLog(`${c.ids.map((id) => this.state.heroes[id].playerName).join(' and ')} are both going for ${c.label}. Choose again, or repeat it to insist.`, 'info');
    }
    return true;
  }

  /** #2634: one of the twin levers, by whoever steps on it. */
  private pullTwin(hero: CoopHero, x: number, y: number): boolean {
    const floor = this.getFloor();
    const side = twinAt(floor, x, y);
    const t = floor.twin;
    if (!side || !t || t.done) return false;
    if (t.first && t.first.at !== side && t.first.by === hero.id) {
      this.addLog(`The lever springs back. ${hero.playerName} already pulled its pair, so this one needs another hero.`, 'info');
      return true;
    }
    getTile(floor, x, y)!.type = TileType.LeverOn;
    propagateNoise(floor, x, y, 4, this.events);
    if (!t.first) {
      t.first = { by: hero.id, at: side };
      this.addLog(`${hero.playerName} pulls a twin lever. Its pair is to the ${twinBearing(floor, x, y)}, and another hero must pull it.`, 'positive');
      return true;
    }
    t.done = true;
    for (const id of ['scroll_upgrade', 'potion_healing']) {
      floor.groundItems.push({ x: t.meet.x, y: t.meet.y, item: createItemFromTemplate(id, this.allocId(), { identified: true }) });
    }
    const cell = getTile(floor, t.meet.x, t.meet.y);
    if (cell) cell.explored = true;
    this.events.emit({ type: 'explosion', x: t.meet.x, y: t.meet.y, radius: 1, color: '#facc15' });
    this.addLog(`Both levers are down. A cache rises between them, marked on the map: meet there.`, 'loot');
    floor.mapNotes = [...(floor.mapNotes ?? []).filter((n) => n.x !== t.meet.x || n.y !== t.meet.y), { x: t.meet.x, y: t.meet.y, label: 'Meet here: twin cache' }];
    return true;
  }

  /** #2631, #2636: a yes to the last thing `from` asked of `hero`. */
  private agreeTo(hero: CoopHero, from: CoopHero): boolean {
    const offers = liveOffers(this.state.offers, this.state.heroes, this.state.turnId);
    const offer = offers.find((o) => o.from === from.id && o.to === hero.id && !o.agreed);
    if (!offer) {
      this.lastRejectReason = 'That offer has lapsed.';
      return false;
    }
    const busy = (h: CoopHero) => this.state.turnMode === 'combat' && (!this.getEligibleHeroIds().includes(h.id) || this.state.intents[h.id]?.confirmed);
    if (busy(from) || (offer.kind === 'swap' && busy(hero))) {
      this.lastRejectReason = `${busy(from) ? from.playerName : 'You'} already committed to something else this round.`;
      return false;
    }
    if (offer.kind === 'swap') {
      this.state.offers = offers.filter((o) => o !== offer);
      const step = (a: CoopHero, b: CoopHero): PlayerCommand => ({ type: 'move', dx: b.x - a.x, dy: b.y - a.y });
      if (this.state.turnMode !== 'combat') return this.handlePlayerCommand(from.id, step(from, hero)).ok;
      this.state.intents[from.id] = this.describeIntent(from, step(from, hero), true);
      this.state.intents[hero.id] = this.describeIntent(hero, step(hero, from), true);
      this.tryResolveCombatRound();
      return true;
    }
    offer.agreed = true;
    this.state.offers = offers;
    return this.handlePlayerCommand(from.id, { type: 'give_item', targetHeroId: hero.id, itemId: offer.itemId!, quick: true }).ok;
  }

  private executeFreeCommand(hero: CoopHero, cmd: PlayerCommand): boolean {
    if (cmd.type === 'set_quickslot') {
      if (cmd.index < 0 || cmd.index >= 4 || (cmd.itemId && !ownItem(hero, cmd.itemId))) {
        this.lastRejectReason = 'That item is no longer in your pack.';
        return false;
      }
      hero.quickslots = [0, 1, 2, 3].map((i) => (i === cmd.index ? cmd.itemId || null : hero.quickslots[i] === cmd.itemId ? null : hero.quickslots[i] ?? null));
      return true;
    }
    if (cmd.type === 'party_ask') {
      const ally = this.state.heroes[cmd.targetHeroId];
      if (this.state.match || !ally || ally.id === hero.id || ally.dead || ally.downed || chebyshev(hero.x, hero.y, ally.x, ally.y) !== 1) {
        this.lastRejectReason = 'Stand right beside a teammate for that.';
        return false;
      }
      const item = cmd.kind === 'hand' ? hero.inventory.find((i) => i.id === cmd.itemId) : undefined;
      if (cmd.kind === 'hand' && !item) return false;
      const itemName = item && (item.identified || this.state.identifiedTemplates.includes(item.templateId) ? item.name : `an unknown ${item.category}`);
      this.state.offers = [
        ...liveOffers(this.state.offers, this.state.heroes, this.state.turnId).filter((o) => o.from !== hero.id),
        { kind: cmd.kind, from: hero.id, to: ally.id, turnId: this.state.turnId, ...(item ? { itemId: item.id, itemName } : {}) },
      ];
      if (ally.isBot || !ally.connected) return this.agreeTo(ally, hero);
      this.addLog(cmd.kind === 'swap' ? `${hero.playerName} asks ${ally.playerName} to trade places.` : `${hero.playerName} holds out ${itemName} to ${ally.playerName}.`, 'info');
      return true;
    }
    if (cmd.type === 'party_answer') {
      const from = this.state.heroes[cmd.targetHeroId];
      if (!from) return false;
      if (cmd.yes) return this.agreeTo(hero, from);
      this.state.offers = (this.state.offers ?? []).filter((o) => o.from !== from.id || o.to !== hero.id);
      this.addLog(`${hero.playerName} turns ${from.playerName} down.`, 'info');
      return true;
    }
    if (cmd.type === 'extract') {
      const m = this.state.match;
      const gate = m?.extracts.find((g) => g.x === hero.x && g.y === hero.y && g.depth === this.state.currentDepth);
      if (!m || m.mode !== 'relic_rush' || !gate || hero.dead || hero.downed) {
        this.lastRejectReason = 'Stand on an extraction gate to carry relics out.';
        return false;
      }
      const before = m.stats[hero.id]?.relicValueExtracted ?? 0;
      this.relicStep(hero);
      if ((m.stats[hero.id]?.relicValueExtracted ?? 0) === before) {
        this.lastRejectReason = gate.open ? 'You carry no relics.' : `The gate opens on turn ${GATE_OPEN_TURN}.`;
        return false;
      }
      return true;
    }
    if (cmd.type === 'torch_stance') {
      if (this.state.match) {
        this.lastRejectReason = 'In a match your torch is lit or doused.';
        return false;
      }
      if ((hero.torchStance ?? 'bright') === cmd.stance) return false;
      hero.torchStance = cmd.stance;
      this.addLog(
        cmd.stance === 'bright'
          ? `🔥 ${hero.playerName} lets their torch burn bright.`
          : cmd.stance === 'low'
            ? `🕯️ ${hero.playerName} turns their torch low.`
            : `🌑 ${hero.playerName} douses their torch.`,
        'info'
      );
      this.recomputeAllFOV();
      return true;
    }
    if (cmd.type === 'torch') {
      if (!this.state.match) {
        this.lastRejectReason = 'Torches only matter in competitive matches.';
        return false;
      }
      const want = cmd.lit ? 'lit' : 'doused';
      if (hero.torch === want) return false;
      hero.torch = want;
      this.logScope = [teamOf(hero)];
      this.addLog(cmd.lit ? `🔥 ${hero.playerName} relights their torch.` : `🌑 ${hero.playerName} douses their torch (harder to spot, shorter sight).`, 'info');
      this.logScope = null;
      this.recomputeAllFOV();
      this.updateTurnMode();
      return true;
    }
    if (cmd.type === 'spirit_spark') {
      this.lastRejectReason = 'Only downed teammates can cast Spirit Spark.';
      return false;
    }
    if (cmd.type === 'rush_pick') return this.pickRush(hero, cmd.templateId);
    if (cmd.type === 'party_order') return this.issueOrder(hero, cmd.kind, cmd);
    if (cmd.type === 'map_note') {
      if (this.state.match) { this.lastRejectReason = 'Map reminders are available in co-op expeditions.'; return false; }
      return setFloorMapNote(this.getFloor(), cmd.x, cmd.y, cmd.label);
    }
    if (cmd.type === 'bot_personality') {
      const bot = this.state.heroes[cmd.botId];
      if (!bot?.isBot || !isPersonality(cmd.personality) || hero.isBot) {
        this.lastRejectReason = 'Pick one of your party\'s bots and a personality.';
        return false;
      }
      bot.personality = cmd.personality;
      this.addLog(`🎭 ${hero.playerName} set ${bot.playerName} to ${cmd.personality}.`, 'info');
      return true;
    }
    if (cmd.type === 'cancel_orders') {
      const n = clearOrdersBy(this.state, hero.id);
      if (n > 0) this.addLog(`📯 ${hero.playerName} called off their orders.`, 'info');
      else this.lastRejectReason = 'You have no standing orders.';
      return n > 0;
    }
    if (cmd.type === 'sneak') {
      hero.sneaking = !hero.sneaking;
      this.addLog(`${hero.playerName} ${hero.sneaking ? 'crouches into stealth.' : 'stands up and resumes a normal pace.'}`, 'info');
      return true;
    }
    if (cmd.type === 'haggle') {
      if (!this.heroInShop(hero)) {
        this.lastRejectReason = 'Stand in the shop to haggle.';
        return false;
      }
      const res = haggle(this.getFloor(), (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
      if (!res) this.lastRejectReason = 'This merchant has already heard your offer.';
      return res !== null;
    }
    if (cmd.type === 'choose_prep') {
      const ok = takePrep(
        {
          floor: this.getFloor(),
          hero,
          allocId: () => this.allocId(),
          giveItem: (it) => this.addItemToHero(hero, it),
          log: (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone),
        },
        cmd.choice
      );
      if (!ok) this.lastRejectReason = 'That preparation is no longer on offer.';
      else this.recomputeAllFOV(); // oil, or a wider flame: seen by at once, though no turn passes
      return ok;
    }
    if (cmd.type === 'choose_relic') {
      const offer = hero.relicOffer;
      if (!offer?.length) {
        this.lastRejectReason = 'No relic to choose.';
        return false;
      }
      if (cmd.relicId && !offer.includes(cmd.relicId)) return false;
      hero.relicOffer = undefined;
      if (!cmd.relicId) return true;
      const lost = takeRelic(hero, cmd.relicId, cmd.replaceId);
      const def = RELIC_BY_ID.get(cmd.relicId)!;
      this.addLog(`${def.icon} ${hero.playerName} takes the ${def.name}${lost ? `, leaving the ${RELIC_BY_ID.get(lost)?.name ?? lost}` : ''}.`, 'loot');
      return true;
    }
    if (cmd.type === 'choose_cache') {
      const def = claimAbyssalCache(hero, cmd.cacheId, (tpl, quantity) => this.addItemToHero(hero, createItemFromTemplate(tpl, this.allocId(), { quantity, identified: true })), (n) => this.gainGold(n));
      if (!def) {
        this.lastRejectReason = 'That is not in the cache.';
        return false;
      }
      this.addLog(`${def.icon} ${hero.playerName} takes ${def.name} from the Abyssal Cache.`, 'loot');
      return true;
    }
    if (cmd.type === 'choose_edge') {
      return this.chooseEdgeFor(hero, cmd.itemId, cmd.edge);
    }
    if (cmd.type === 'choose_boon') {
      const offer = hero.boonOffer;
      if (!offer?.length) {
        this.lastRejectReason = 'No boon to choose.';
        return false;
      }
      hero.boonOffer = undefined;
      if (!cmd.boonId) return true; // "No boon"
      if (!offer.includes(cmd.boonId)) return false;
      hero.boon = cmd.boonId;
      return grantBoon(
        hero,
        cmd.boonId,
        this.state.settings.seed,
        () => this.allocId(),
        (i) => this.addItemToHero(hero, i),
        (t) => this.identifyTemplate(t),
        (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone)
      );
    }
    if (cmd.type === 'switch_class') {
      if (this.state.currentDepth !== 1 || this.state.turnMode !== 'exploration' || hero.level > 1) {
        return false;
      }
      const def = HERO_CLASS_DEFS[cmd.heroClass];
      if (!def) return false;
      hero.heroClass = def.id;
      hero.name = `${hero.playerName} (${def.name})`;
      const weapon = createItemFromTemplate(def.weapon, this.allocId(), { identified: true });
      const armor = createItemFromTemplate('cloth_armor', this.allocId(), { identified: true, hasSeal: def.hasSeal });
      const inv = def.startItems.map((e) =>
        createItemFromTemplate(e.tpl, this.allocId(), { quantity: e.qty ?? 1, identified: true })
      );
      hero.equipment = { weapon, armor, ring: null };
      hero.inventory = inv;
      hero.quickslots = [
        inv[0]?.id ?? null,
        inv[1]?.id ?? null,
        inv[2]?.id ?? null,
        weapon.templateId === 'mages_staff' ? weapon.id : inv[3]?.id ?? null,
      ];
      hero.shield = def.hasSeal ? 4 : 0;
      hero.maxShield = def.hasSeal ? 4 : 0;
      hero.weaponCharges = 2;
      hero.maxWeaponCharges = 2;
      hero.weaponChargeAccum = 0;
      this.addLog(`${hero.playerName} switched class to ${def.icon} ${def.name}!`, 'system');
      return true;
    }
    if (cmd.type === 'choose_aids') {
      // nobody else is told: who plays with an aid is their own affair
      if (this.state.match) this.lastRejectReason = 'A match is played without aids.';
      else if (chooseAids(hero, cmd.aids, this.state.currentDepth)) return true;
      else this.lastRejectReason = 'Your aids are fixed from the second floor on.';
      return false;
    }
    if (cmd.type === 'choose_subclass') {
      if (hero.subclass !== 'none' || hero.level < 3) return false;
      const def = HERO_CLASS_DEFS[hero.heroClass];
      if (!def.subclasses.some((s) => s.id === cmd.subclassId)) return false;
      hero.subclass = cmd.subclassId;
      this.recalcHeroDerived(hero);
      this.addLog(`${hero.playerName} chose subclass: ${cmd.subclassId}!`, 'boss');
      return true;
    }
    if (cmd.type === 'choose_expedition_upgrade') {
      if (!this.advancedProgression() || this.state.settings.maxDepth !== 5 || this.state.settings.endless || this.state.currentDepth !== 5
        || hero.expeditionUpgrade || (cmd.choice !== 'light' && cmd.choice !== 'shield')) return false;
      hero.expeditionUpgrade = { choice: cmd.choice, used: false };
      return true;
    }
    if (cmd.type === 'pin_talent') return this.advancedProgression() && setTalentPin(hero, cmd.talentId);
    if (cmd.type === 'spend_talent') {
      // same rule and draft as solo (core/actions/heroActions.ts, polish plan phase 5)
      if (!spendTalent(hero, cmd.talentId, this.advancedProgression())) return false;
      hero.pendingLevelUpChoices = hero.talentPoints > 0 ? talentDraft(hero, this.rng, this.advancedProgression()) : [];
      this.recalcHeroDerived(hero);
      return true;
    }
    if (cmd.type === 'buy_shop') {
      const floor = this.getFloor();
      if (!this.heroInShop(hero) || !Number.isInteger(cmd.index)) return false;
      const res = buyWare(hero, floor, cmd.index, this.state.sharedGold, cmd.itemId, cmd.tradeInId);
      if (!res.ok) {
        this.lastRejectReason = res.reason;
        return false;
      }
      const { ware, pay, traded } = res.value;
      this.state.sharedGold -= pay;
      this.addItemToHero(hero, ware.item);
      this.addLog(`${hero.playerName} bought ${ware.item.name} for ${ware.price}g${traded ? `, trading in ${traded.name}` : ''}.`, 'loot');
      this.traded(hero, 'buy', pay);
      return true;
    }
    if (cmd.type === 'shop_service') {
      if (!this.heroInShop(hero)) {
        this.lastRejectReason = 'Stand in the shop first.';
        return false;
      }
      const res = performService({ ...this.consumeCtx(hero), peekNext: () => this.peekNextFloor() }, this.getFloor(), this.state.sharedGold, { service: cmd.service, itemId: cmd.itemId, enchant: cmd.enchant, price: cmd.price });
      if (!res.ok) {
        this.lastRejectReason = res.reason;
        return false;
      }
      this.state.sharedGold -= res.value.paid;
      this.traded(hero, 'service', res.value.paid);
      return true;
    }
    if (cmd.type === 'sell_item') {
      if (!this.heroInShop(hero)) return false;
      const sale = sellOneUnit(hero, this.getFloor(), cmd.itemId);
      if (!sale.ok) {
        this.lastRejectReason = sale.reason;
        return false;
      }
      this.state.sharedGold += sale.value.price;
      this.addLog(`${hero.playerName} sold ${sale.value.item.name} for ${sale.value.price}g.`, 'loot');
      this.traded(hero, 'sell', sale.value.price);
      return true;
    }
    // inventory overhaul: bulk sale, buyback, salvage, marks, auto-salvage and full-pack swaps (all atomic here)
    if (cmd.type === 'sell_items') {
      if (!this.heroInShop(hero) || !Array.isArray(cmd.itemIds) || cmd.itemIds.length > 200) return false;
      const res = sellItems(hero, this.getFloor(), cmd.itemIds.map(String), this.evalCtx, cmd.bulk !== false);
      if (!res.ok) {
        this.lastRejectReason = res.reason;
        return false;
      }
      this.state.sharedGold += res.value.total;
      const n = res.value.lines.length;
      this.addLog(`${hero.playerName} sold ${n === 1 ? res.value.lines[0].item.name : `${n} items`} for ${res.value.total}g.`, 'loot');
      this.traded(hero, 'sell', res.value.total);
      return true;
    }
    if (cmd.type === 'buyback') {
      if (!this.heroInShop(hero)) return false;
      const res = buyBack(hero, this.getFloor(), String(cmd.itemId), this.state.sharedGold);
      if (!res.ok) {
        this.lastRejectReason = res.reason;
        return false;
      }
      this.state.sharedGold -= res.value.price;
      this.addLog(`${hero.playerName} bought back ${res.value.item.name} for ${res.value.price}g.`, 'loot');
      this.traded(hero, 'buy', res.value.price);
      return true;
    }
    if (cmd.type === 'salvage_items') {
      if (!Array.isArray(cmd.itemIds) || cmd.itemIds.length > 200) return false;
      const res = salvageItems(hero, cmd.itemIds.map(String));
      if (!res.ok) {
        this.lastRejectReason = res.reason;
        return false;
      }
      this.state.sharedGold += res.value.gold;
      let totalScrap = 0;
      let totalDust = 0;
      if (!this.state.match) {
        for (const it of res.value.items) {
          const y = grantSalvageMaterials(hero, it);
          totalScrap += y.scrap;
          totalDust += y.arcaneDust;
        }
      }
      const mats = [totalScrap ? `+${totalScrap} Scrap` : '', totalDust ? `+${totalDust} Dust` : ''].filter(Boolean).join(', ');
      const n = res.value.items.length;
      this.addLog(`♻️ ${hero.playerName} salvaged ${n === 1 ? this.getDisplayName(res.value.items[0]) : `${n} items`} (+${res.value.gold}g shared${mats ? `, ${mats}` : ''}).`, 'loot');
      return true;
    }
    if (cmd.type === 'item_mark') {
      const item = ownItem(hero, cmd.itemId);
      if (!item || (cmd.mark !== 'junk' && cmd.mark !== 'locked' && cmd.mark !== 'favorite')) return false;
      return setMark(item, cmd.mark, Boolean(cmd.on));
    }
    if (cmd.type === 'attune_wand') {
      if (this.state.match) return false; // every wand gathers in a match
      const floor = this.getFloor();
      const id = String(cmd.itemId);
      const why = attuneRefusal(hero, id, floor.enemies.filter((e) => e.hp > 0 && Boolean(getTile(floor, e.x, e.y)?.visible)));
      if (why) {
        this.lastRejectReason = why;
        return false;
      }
      attuneWand(hero, id);
      return true;
    }
    if (cmd.type === 'auto_salvage') {
      hero.autoSalvage = sanitizeAutoSalvage(cmd.rules);
      return true;
    }
    if (cmd.type === 'auto_pickup') {
      hero.autoPickup = sanitizeAutoPickup(cmd.rules);
      return true;
    }
    if (cmd.type === 'swap_ground') {
      const res = swapWithGround(hero, this.getFloor(), String(cmd.groundItemId), String(cmd.dropItemId), cmd.mode === 'salvage' ? 'salvage' : 'drop');
      if (!res.ok) {
        this.lastRejectReason = res.reason;
        return false;
      }
      this.state.sharedGold += res.value.gold;
      this.claimQuietFind(hero, cmd.groundItemId);
      if (cmd.mode === 'salvage' && !this.state.match) grantSalvageMaterials(hero, res.value.given);
      this.addLog(`${hero.playerName} took ${this.getDisplayName(res.value.taken)}${cmd.mode === 'salvage' ? `, salvaging ${this.getDisplayName(res.value.given)} (+${res.value.gold}g)` : `, leaving ${this.getDisplayName(res.value.given)}`}.`, 'loot');
      return true;
    }
    if (cmd.type === 'salvage_ground') {
      const floor = this.getFloor();
      const existing = floor.groundItems.find((g) => g.item.id === String(cmd.groundItemId) && g.x === hero.x && g.y === hero.y);
      const res = salvageGround(hero, floor, String(cmd.groundItemId));
      if (!res.ok) {
        this.lastRejectReason = res.reason;
        return false;
      }
      if (existing) clearCacheNote(floor, existing);
      this.state.sharedGold += res.value.gold;
      const mats = !this.state.match ? grantSalvageMaterials(hero, res.value.item) : { scrap: 0, arcaneDust: 0 };
      const matText = [mats.scrap ? `+${mats.scrap} Scrap` : '', mats.arcaneDust ? `+${mats.arcaneDust} Dust` : ''].filter(Boolean).join(', ');
      this.addLog(`♻️ ${hero.playerName} salvaged ${this.getDisplayName(res.value.item)} from the floor (+${res.value.gold}g shared${matText ? `, ${matText}` : ''}).`, 'loot');
      return true;
    }
    if (cmd.type === 'pickup_ground') {
      const floor = this.getFloor();
      const gIdx = floor.groundItems.findIndex(
        (g) => g.x === hero.x && g.y === hero.y && (cmd.groundItemId ? g.item.id === cmd.groundItemId : true)
      );
      if (gIdx < 0) {
        this.lastRejectReason = 'That item is not under you.';
        return false;
      }
      const gi = floor.groundItems[gIdx];
      if (gi.item.category === 'gold') {
        floor.groundItems.splice(gIdx, 1);
        this.claimQuietFind(hero, gi.item.id);
        const qty = foragedGold(hero, gi.item.quantity);
        this.gainGold(qty);
        this.addLog(`${hero.playerName} picked up ${qty} gold.`, 'loot');
        return true;
      }
      if (gi.item.templateId === 'lore_page' && gi.item.loreId) {
        floor.groundItems.splice(gIdx, 1);
        this.claimQuietFind(hero, gi.item.id);
        this.readPage(gi.item.loreId, gi.x, gi.y);
        return true;
      }
      const res = addToPack(hero, gi.item, false);
      if (res.kind === 'full') {
        this.lastRejectReason = fullLine(hero, gi.item);
        return false;
      }
      if (res.kind === 'part') {
        this.claimQuietFind(hero, gi.item.id);
        this.tookPart(hero, gi.item, res.taken);
        return true;
      }
      floor.groundItems.splice(gIdx, 1);
      clearCacheNote(floor, gi);
      this.claimQuietFind(hero, gi.item.id);
      if (res.kind === 'strap') this.addLog(strapLine(hero, res.slots, `${hero.playerName}'s`), 'positive');
      else this.addLog(`${hero.playerName} picked up ${gi.item.name}${gi.item.quantity > 1 ? ` x${gi.item.quantity}` : ''}.`, 'loot');
      this.events.emit({ type: 'item_pickup', x: hero.x, y: hero.y, itemName: gi.item.name, rarity: hasRarity(gi.item) ? rarityRank(itemRarity(gi.item)) : 0 });
      return true;
    }
    if (cmd.type === 'quest_npc') {
      const floor = this.getFloor();
      const npc = floor.questNpc;
      if (!npc || npc.rewardClaimed || chebyshev(hero.x, hero.y, npc.x, npc.y) > 2) return false;
      if (!npc.accepted) {
        const line = acceptQuest(npc, floor, hero.inventory);
        this.addLog(`${hero.playerName} spoke with ${npc.npcName}. ${line.replace(`${npc.npcName}: `, '')}`, 'positive');
        if (!npc.completed && questKind(npc) === 'fetch') {
          const carrier = this.getAliveHeroes().find((h) => h.inventory.some((item) => item.questId === npc.id));
          if (carrier) {
            const found = questOnStep(floor, carrier.x, carrier.y, carrier.inventory);
            if (found) this.addLog(`📜 ${carrier.playerName}: ${found}`, 'positive');
          }
        }
        return true;
      }
      if (!npc.completed && ['fetch', 'gather', 'kindle'].includes(questKind(npc)) && isQuestDone(npc, floor, hero.inventory)) npc.completed = true;
      if (npc.completed && cmd.rewardChoice) {
        if (questKind(npc) === 'fetch' && !isQuestDone(npc, floor, hero.inventory)) {
          this.addLog(`${npc.npcName} wants the keepsake itself: whoever carries it should hand it over.`, 'info');
          return false;
        }
        const rewards = claimQuest(npc, cmd.rewardChoice, hero.inventory, hero.quickslots);
        for (const r of rewards) this.addItemToHero(hero, r);
        this.addLog(`${hero.playerName} claimed ${rewards.map((r) => r.name).join(' and ')} from ${npc.npcName}!`, 'loot');
        const voice = QUEST_VOICES[npc.npcName];
        if (voice) this.addLog(`${npc.npcName}: ${voice.secret}`, 'info');
        const entry = NPC_ENTRY[npc.npcName];
        if (entry) this.events.emit({ type: 'discovery', entry, x: npc.x, y: npc.y });
        return true;
      }
      return false;
    }
    return false;
  }

  /**
   * Executes a turn-consuming command for `hero`. Returns time cost (>0) or 0 if invalid.
   */
  private executeTurnCommand(hero: CoopHero, cmd: PlayerCommand): number {
    const prevScope = this.logScope;
    if (this.state.match) this.logScope = this.watchersOf(hero);
    try {
      if (!this.state.match) return this.executeTurnCommandScoped(hero, cmd);
      return this.events.withEffectAudience(() => {
        const floor = this.getFloor();
        return actorSightings(this.state, floor, hero.id);
      }, () => this.executeTurnCommandScoped(hero, cmd), hero.id);
    } finally {
      this.logScope = prevScope;
    }
  }

  /** Teams that may read about what this hero does: its own, and any rival team that can see it. */
  private watchersOf(hero: CoopHero): number[] {
    const seen = this.state.match?.seen?.[hero.id] ?? [];
    return [...new Set([teamOf(hero), ...seen])];
  }

  private executeTurnCommandScoped(hero: CoopHero, cmd: PlayerCommand): number {
    const from = `${hero.x},${hero.y}`;
    const cost = this.state.match ? this.executeTurnCommandInner(hero, cmd) : this.signAilments(hero, () => this.executeTurnCommandInner(hero, cmd));
    if (cost > 0) {
      // Echo elites repeat what a hero did (#2607)
      hero.lastHeroAction =
        cmd.type === 'zap_item' || cmd.type === 'throw_item'
          ? 'cast'
          : cmd.type === 'kick' || cmd.type === 'weapon_art'
            ? 'attack'
            : from !== `${hero.x},${hero.y}`
              ? 'move'
              : cmd.type === 'move'
                ? 'attack'
                : 'wait';
    }
    if (cost > 0 && !hero.dead) {
      // Fetch / rescue quest progress (shared rules in quests.ts, polish plan phase 4)
      const line = questOnStep(this.getFloor(), hero.x, hero.y, hero.inventory);
      if (line) this.addLog(`📜 ${hero.playerName}: ${line}`, 'positive');
      lanternSweep(this.getFloor(), hero, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
    }
    for (const h of Object.values(this.state.heroes)) syncShieldStatus(h);
    if (this.state.match) for (const h of this.getAliveHeroes()) this.clampCrowdControl(h);
    if (cost > 0 && !this.state.match) this.updateBounty(false);
    this.updateAbyssalContract(false);
    this.refreshViewDistance(hero);
    return cost;
  }

  /**
   * #82: every ailment a hero's own action lays on a foe, or renews, carries that hero's name, whatever laid it (a wand, a
   * blow, a flask, a path's power). A teammate's next hit then sets it off (checkAndTriggerComboAssist).
   */
  private signAilments<T>(hero: CoopHero, act: () => T): T {
    const before = new Map<StatusEffect, string>();
    const mark = (s: StatusEffect) => `${s.duration}:${s.power}`;
    for (const e of this.getFloor().enemies) for (const s of e.statuses) before.set(s, mark(s));
    const out = act();
    for (const e of this.getFloor().enemies) {
      if (e.hp <= 0 || e.isAlly) continue;
      for (const s of e.statuses) {
        const was = before.get(s);
        if (was === undefined || (was !== mark(s) && s.duration >= Number(was.split(':')[0]))) s.appliedByHeroId = hero.id;
      }
    }
    return out;
  }

  private executeTurnCommandInner(hero: CoopHero, cmd: PlayerCommand): number {
    if (hasStatus(hero.statuses, 'paralysis')) {
      this.addLog(`${hero.playerName} is paralyzed!`, 'danger');
      return 1;
    }

    const floor = this.getFloor();

    switch (cmd.type) {
      case 'wait':
        if (!this.state.match) applyCampfireRestBonus(floor, hero, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
        return 1;

      case 'search': {
        let found = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const c = getTile(floor, hero.x + dx, hero.y + dy);
            if (!c) continue;
            if (c.type === TileType.DoorSecret) {
              c.type = TileType.DoorClosed;
              c.explored = true;
              found++;
              credit(this.state, hero.id, 'secretsFound');
              this.gearEvent(hero, 'discover');
            } else if (c.type === TileType.TrapHidden) {
              c.type = TileType.TrapRevealed;
              c.explored = true;
              found++;
              credit(this.state, hero.id, 'trapsFound');
            }
            const mimicChest = floor.chests.find((ch) => !ch.opened && ch.isMimic && ch.x === hero.x + dx && ch.y === hero.y + dy);
            if (mimicChest) {
              mimicChest.opened = true;
              const mimic = createScaledMimic(this.allocId(), mimicChest.x, mimicChest.y, floor.depth, this.state.settings.difficulty);
              mimic.carriedItems = [...mimicChest.items];
              mimicChest.items = [];
              floor.enemies.push(mimic);
              this.scheduler.add(mimic.id, this.state.time + 1);
              found++;
              this.addLog(`⚠️ ${hero.playerName} spots teeth along the chest rim — it's a Mimic!`, 'danger');
            }
            const dIdx = floor.mimicDisguises?.findIndex((m) => m.x === hero.x + dx && m.y === hero.y + dy) ?? -1;
            if (dIdx !== -1 && floor.mimicDisguises) {
              const disguise = floor.mimicDisguises.splice(dIdx, 1)[0];
              c.type = TileType.Floor;
              const mimic = createScaledMimic(this.allocId(), disguise.x, disguise.y, floor.depth, this.state.settings.difficulty);
              mimic.name = 'Supply Crate Mimic';
              floor.enemies.push(mimic);
              this.scheduler.add(mimic.id, this.state.time + 1);
              found++;
              this.addLog(`${hero.playerName} spots the supply crate breathing and exposes a Mimic!`, 'positive');
            }
            const mimicShrine = floor.shrines?.find((s) => !s.used && s.isMimic && s.x === hero.x + dx && s.y === hero.y + dy);
            if (mimicShrine) {
              mimicShrine.used = true;
              const spot = adjacentOpenTile(floor, mimicShrine.x, mimicShrine.y, new Set([hero.y * floor.width + hero.x])) ?? { x: mimicShrine.x, y: mimicShrine.y };
              const mimic = createScaledMimic(this.allocId(), spot.x, spot.y, floor.depth, this.state.settings.difficulty);
              mimic.name = 'Shrine Mimic';
              floor.enemies.push(mimic);
              this.scheduler.add(mimic.id, this.state.time + 1);
              found++;
              this.addLog(`${hero.playerName} spots the shrine pulsing and exposes a Shrine Mimic!`, 'positive');
            }
          }
        }
        this.events.emit({ type: 'search_pulse', x: hero.x, y: hero.y, found });
        if (found > 0) this.addLog(`${hero.playerName} spotted ${found} hidden feature(s)!`, 'positive');
        return 2;
      }

      case 'move': {
        const dx = Math.sign(cmd.dx);
        const dy = Math.sign(cmd.dy);
        if (dx === 0 && dy === 0) return 1;
        const nx = hero.x + dx;
        const ny = hero.y + dy;
        const cell = getTile(floor, nx, ny);
        if (!cell) {
          this.lastRejectReason = 'Out of dungeon bounds.';
          return 0;
        }

        if (cell.type === TileType.Bookshelf && !diagonalBlocked(floor, hero.x, hero.y, dx, dy)) {
          const found = searchBookshelf(floor, cell, hero.x, hero.y, this.rng, () => this.allocId());
          this.addLog(found === 'searched' ? 'This bookshelf has already been searched.' : found === 'scroll' ? `${hero.playerName} finds a scroll among the old books!` : `${hero.playerName} searches the bookshelf, but finds no scroll.`, found === 'scroll' ? 'loot' : 'info');
          if (found === 'searched') { this.lastRejectReason = 'This bookshelf has already been searched.'; return 0; }
          return 1;
        }

        // 1. Enemy on target tile -> Melee Attack (or swap with movable allied summon)
        const enemy = this.getEnemyAt(nx, ny);
        if (enemy) {
          if (enemy.isAlly) {
            // your own summons, Arcane Wards included, swap places so they never wall you into a corridor
            if (enemy.kind !== 'arcane_ward' || enemy.allyOwnerId === hero.id) {
              const ox = hero.x;
              const oy = hero.y;
              hero.x = nx;
              hero.y = ny;
              enemy.x = ox;
              enemy.y = oy;
              this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: nx, toY: ny });
              this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: nx, fromY: ny, toX: ox, toY: oy });
              if (cell.type === TileType.LeverOff && !this.pullTwin(hero, nx, ny)) pullLever(this.delveCtx(), nx, ny, hero.playerName);
              return getHeroMoveDelay(hero);
            }
            this.lastRejectReason = 'Allied Arcane Ward occupies that tile.';
            return 0;
          }
          this.heroAttackEnemy(hero, enemy);
          return getHeroAttackDelay(hero);
        }

        // Phase 6: a rival hero on the target tile -> strike them (or finish them if they are down)
        const rival = this.getHeroAt(nx, ny, hero.id);
        if (rival && hostile(this.state, hero, rival)) {
          if (!isPvp(this.state)) {
            this.lastRejectReason = `${rival.playerName} is in the way.`;
            return 0;
          }
          if (diagonalBlocked(floor, hero.x, hero.y, dx, dy)) {
            this.lastRejectReason = 'Cannot strike diagonally past a wall.';
            return 0;
          }
          this.heroAttackHero(hero, rival);
          return getHeroAttackDelay(hero);
        }

        // Intact barrel on the target tile -> kick it along, as in solo (#2563, polish plan phase 5)
        const barrel = floor.barrels?.find((b) => b.intact && b.x === nx && b.y === ny);
        if (barrel) {
          this.events.emit({ type: 'kick', actorId: hero.id, x: barrel.x, y: barrel.y, dx, dy });
          kickBarrel(this.barrelCtx(hero), barrel, dx, dy);
          return 1;
        }

        if (!this.state.match && cell.type === TileType.Wall && floor.inscription && readInscription(this.delveCtx(), hero, nx, ny)) return 1;

        // #37: a pickaxe opens a weakened wall, as in solo
        if (cell.type === TileType.Wall && hero.inventory.some((i) => i.templateId === 'pickaxe') && breachWeakWall(floor, nx, ny, this.events, (t, tone) => this.addLog(t, tone))) return 1;

        // #4 & #25: cover gives way to a heavy blow (poise 3+); disguised crate mimics spring on bump!
        if (isCover(cell.type) && !diagonalBlocked(floor, hero.x, hero.y, dx, dy)) {
          const mIdx = floor.mimicDisguises?.findIndex((m) => m.x === nx && m.y === ny) ?? -1;
          if (mIdx !== -1 && floor.mimicDisguises) {
            floor.mimicDisguises.splice(mIdx, 1);
            cell.type = TileType.Floor;
            const mimic = createScaledMimic(this.allocId(), nx, ny, floor.depth, this.state.settings.difficulty);
            mimic.name = 'Supply Crate Mimic';
            floor.enemies.push(mimic);
            this.scheduler.add(mimic.id, this.state.time + 1);
            const biteDmg = Math.max(3, Math.round(mimic.maxDmg * 0.8));
            this.events.emit({ type: 'attack', attackerId: mimic.id, defenderId: hero.id, damage: biteDmg, hit: true, graze: false, surprise: true, crit: false, x: hero.x, y: hero.y });
            this.damageHero(hero, biteDmg, 'Supply Crate Mimic ambush');
            this.addLog(`📦 AMBUSH! The supply crate sprouts teeth and bites ${hero.playerName} for ${biteDmg} damage!`, 'danger');
            return 1;
          }
          if (weaponPoise(hero.equipment.weapon) >= 3) {
            const line = smashCover(floor, nx, ny);
            if (!this.state.match) makeNoise(floor, nx, ny, LOUDNESS.smash, this.events);
            if (line) this.addLog(line, 'positive');
            return getHeroAttackDelay(hero);
          }
          if (cell.type !== TileType.Bookshelf) {
            this.addLog(COVER_HINT[cell.type] ?? 'It blocks the way.', 'info');
            return 0;
          }
        }

        if (!this.state.match && liftShortcut(floor, nx, ny, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone))) {
          this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
          return 1;
        }
        const worked = !this.state.match && floor.works && bumpWorks({ floor, heroes: this.getAliveHeroes(), events: this.events, log: (t, tone) => this.addLog(t, tone) }, hero, nx, ny);
        if (worked) return worked === 'turn' ? 1 : 0;
        if (!this.state.match && floor.power && bumpSocket(this.delveCtx(), hero, nx, ny)) return 1;
        // Content expansion §6: a wayside event (offer, then bargain), shared with solo; never in a match
        if (!this.state.match && floor.wayside && floor.wayside.x === nx && floor.wayside.y === ny && bumpWayside(this.delveCtx(), floor.wayside, hero, hero.playerName)) return 1;
        if (!this.state.match && bumpDiscovery(this.delveCtx(), nx, ny, hero, hero.playerName)) return 1;

        // Phase 4: relight a cold sconce; hear out / help the wounded explorer (shared with solo)
        const sconce = floor.sconces?.find((sc) => !sc.lit && sc.x === nx && sc.y === ny);
        if (sconce?.vigil && !this.state.match && bumpVigilLamp(this.delveCtx(), sconce, hero, hero.playerName)) return 1;
        if (sconce) {
          lightSconce(this.delveCtx(), sconce, hero.playerName);
          if (!this.state.match && relitInBattle(floor, sconce, hero) >= 1) this.addLog(`🕯️ The flame takes, and ${hero.playerName} steadies.`, 'positive');
          const kin = kindleFor(hero, SCONCE_KINDLE);
          const got = this.state.match ? 0 : addFuel(hero, kin.oil);
          if (got > 0) this.addLog(`🔥 ${hero.playerName} feeds their torch from the sconce (+${Math.round(got)} oil).`, 'positive');
          this.gearEvent(hero, 'kindle');
          if (!this.state.match) {
            // phase 3 paths: Bonfire Heart refills the sigil, Sanctuary heals
            if (kin.refillShield && hero.maxShield > hero.shield) hero.shield = hero.maxShield;
            if (kin.healShare > 0 && hero.hp < hero.maxHp) {
              const heal = Math.max(1, Math.round(hero.maxHp * kin.healShare));
              hero.hp = Math.min(hero.maxHp, hero.hp + heal);
              this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
            }
          }
          return 1;
        }
        const explorer = explorerAt(floor, nx, ny);
        if (explorer) {
          bumpExplorer(
            {
              ...this.delveCtx(),
              hero,
              heroName: hero.playerName,
              takeOne: (ids) => {
                const it = ids.map((id) => hero.inventory.find((i) => i.templateId === id)).find(Boolean);
                if (!it) return null;
                this.consumeItem(hero, it.id, 1);
                return it.name;
              },
              giveItem: (i) => this.addItemToHero(hero, i),
            },
            explorer
          );
          return 1;
        }

        const lev = hasStatus(hero.statuses, 'levitation');
        if (diagonalBlocked(floor, hero.x, hero.y, dx, dy)) {
          this.lastRejectReason = 'Cannot cut diagonally past a wall.';
          return 0;
        }

        // 2. Teammate on target tile -> Revive if downed, deterministic corridor swap in exploration, or yield in combat
        const ally = this.getHeroAt(nx, ny, hero.id);
        if (ally) {
          if (ally.downed) return this.attemptRevive(hero, ally);
          if (this.state.match && hostile(this.state, hero, ally)) {
            this.lastRejectReason = `${ally.playerName} occupies that tile.`;
            return 0;
          }
          // Allow swap when:
          // - Human bumps any living bot (in BOTH exploration AND combat so a bot can never trap a human in a doorway!)
          // - Human bumps any living teammate in exploration
          // - Bot bumps another bot/disconnected hero in exploration
          // Bots never yank a connected human player backward out of their chosen tile.
          const humanPushingBot = !hero.isBot && Boolean(ally.isBot || !ally.connected);
          // bot ↔ bot: only when it doesn't set the other bot back. Three bots in a corridor mouth used to trade
          // places in a ring forever, each swap undoing the last (found by the phase 4 expedition runs)
          const botSwapHelps = (): boolean => botSwapAllowed(hero, ally);
          const explorationSwap =
            this.state.turnMode === 'exploration' && (!hero.isBot || Boolean(ally.isBot || !ally.connected)) && botSwapHelps();
          // a rooted or stunned bot still gives way to a person: a bot frozen in a doorway trapped players
          const allyStuck = hasStatus(ally.statuses, 'rooted') || hasStatus(ally.statuses, 'paralysis');
          if ((humanPushingBot || explorationSwap) && !hasStatus(hero.statuses, 'rooted') && (humanPushingBot || !allyStuck)) {
            const originCell = getTile(floor, hero.x, hero.y);
            const allyLev = hasStatus(ally.statuses, 'levitation');
            if (originCell && isPassable(cell.type, lev) && isPassable(originCell.type, allyLev)) {
              const ox = hero.x;
              const oy = hero.y;
              hero.x = nx;
              hero.y = ny;
              ally.x = ox;
              ally.y = oy;
              hero.readyForStairs = false;
              ally.readyForStairs = false;
              this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: nx, toY: ny });
              this.events.emit({ type: 'actor_moved', actorId: ally.id, fromX: nx, fromY: ny, toX: ox, toY: oy });
              if (cell.type === TileType.LeverOff && !this.pullTwin(hero, nx, ny)) pullLever(this.delveCtx(), nx, ny, hero.playerName);
              this.pickupItemsAt(hero, nx, ny);
              this.meetMerchant(hero);
              this.recordDiagnostic('command', `${hero.playerName} swapped positions with ${ally.playerName}`, {
                actorId: hero.id,
                accepted: true,
              });
              return getHeroMoveDelay(hero);
            }
          }
          if (this.state.turnMode === 'combat') {
            this.recordDiagnostic('combat', `${hero.playerName} yielded tile (${nx},${ny}) to ${ally.playerName}`, {
              actorId: hero.id,
              accepted: true,
            });
            return 1;
          }
          this.lastRejectReason = `${ally.playerName} occupies that tile.`;
          return 0;
        }

        // Environmental vault puzzles use the same rules in a party as in solo play.
        if (cell.type === TileType.PushBlock) {
          const px = nx + dx, py = ny + dy;
          const destination = getTile(floor, px, py);
          if (!destination || (destination.type !== TileType.Floor && destination.type !== TileType.PressurePlate) ||
              this.getEnemyAt(px, py) || this.getHeroAt(px, py, hero.id) || floor.barrels?.some((b) => b.intact && b.x === px && b.y === py)) {
            this.lastRejectReason = 'The stone block will not budge in that direction.';
            return 0;
          }
          const onPlate = destination.type === TileType.PressurePlate;
          cell.type = TileType.Floor;
          destination.type = TileType.PushBlock;
          this.addLog(`${hero.playerName} shoves the stone block.`, 'info');
          if (onPlate) {
            const puzzle = floor.puzzles?.find((p) => !p.solved && p.kind === 'push_block' && p.plateX === px && p.plateY === py);
            if (puzzle) {
              puzzle.solved = true;
              const reward = createItemFromTemplate(this.rng.pick(['ring_evasion', 'ring_accuracy', 'ring_energy', 'wand_blast_wave', 'wand_disintegration', 'scroll_upgrade']), this.allocId(), { level: 1 });
              floor.groundItems.push({ x: hero.x, y: hero.y, item: reward });
              this.events.emit({ type: 'explosion', x: px, y: py, radius: 1, color: '#facc15' });
              this.addLog('The pressure plate locks down and a hidden cache drops at your feet!', 'loot');
            }
          }
          propagateNoise(floor, nx, ny, 4, this.events);
          return 1;
        }

        if (cell.type === TileType.VaultGate) {
          // a teammate's key is as good as your own: round robin or a bot may have picked it up
          const found = treasuryKey(floor, nx, ny, [hero, ...this.getAliveHeroes().filter((h) => h.id !== hero.id)]);
          if (found) {
            this.consumeItem(found.holder, found.key.id, 1);
            openTreasury({ floor, events: this.events, log: (t, tone) => this.addLog(t, tone) }, nx, ny, hero.playerName);
            return 1;
          }
          this.lastRejectReason = gateHint(floor, nx, ny);
          return 0;
        }

        // 3. Locked door -> shared Iron Key
        if (cell.type === TileType.DoorLocked) {
          const keys = this.state.sharedKeys[floor.depth] ?? 0;
          if (keys > 0) {
            this.state.sharedKeys[floor.depth] = keys - 1;
            cell.type = TileType.DoorOpen;
            this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
            this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'unlock', x: hero.x, y: hero.y, toX: nx, toY: ny });
            this.addLog(`${hero.playerName} unlocked the iron door (shared key).`, 'positive');
            return 1;
          }
          const seal = hero.inventory.find((it) => it.templateId === 'artifact_petition_seal');
          if (seal) {
            this.consumeItem(hero, seal.id, 1);
            cell.type = TileType.DoorOpen;
            this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
            this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'unlock', x: hero.x, y: hero.y, toX: nx, toY: ny });
            this.addLog(`🔏 ${hero.playerName} presses the Petition Seal to the lock. It opens, and the seal breaks.`, 'positive');
            return 1;
          }
          this.lastRejectReason = LOCKED_DOOR;
          return 0;
        }

        if (cell.type === TileType.BossExitLocked) {
          this.lastRejectReason = 'Defeat the floor boss to unseal this door.';
          return 0;
        }

        // 4. Chest
        const chest = floor.chests.find((c) => !c.opened && c.x === nx && c.y === ny);
        if (chest) {
          chest.opened = true;
          for (const it of chest.items) floor.groundItems.push({ x: nx, y: ny, item: it });
          chest.items = [];
          this.events.emit({ type: 'chest_opened', x: nx, y: ny });
          this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'open', x: hero.x, y: hero.y, toX: nx, toY: ny });
          this.addLog(`${hero.playerName} opened a treasure chest!`, 'loot');
          afterChestOpened(this.delveCtx(), chest, hero, hero.playerName);
          return 1;
        }

        if (hasStatus(hero.statuses, 'rooted')) {
          this.lastRejectReason = 'You are rooted in place!';
          return 0;
        }
        if (!isPassable(cell.type, lev)) {
          if (cell.type === TileType.Chasm && this.climbOffIsland(hero, dx, dy)) return 1;
          this.lastRejectReason = cell.type === TileType.Chasm ? 'You need Levitation to cross the chasm.' : 'Path is blocked.';
          return 0;
        }

        const ox = hero.x;
        const oy = hero.y;
        if (!this.state.match) leaveTrail(floor, ox, oy, effectiveStance(hero) === 'bright');
        hero.x = nx;
        hero.y = ny;
        hero.readyForStairs = false;
        if (!this.state.match && burstPuffShroom(hero, floor, nx, ny)) this.addLog(`🍄 A puff-shroom bursts under ${hero.playerName}: its spores cloud their flame for a while.`, 'info');

        // A party can use up both crossings while members are still on the island. Let the bridge give way only
        // when every living hero retains a route out, and never collapse it underneath another hero.
        const previousCell = getTile(floor, ox, oy);
        if (previousCell?.type === TileType.CollapsingBridge) {
          const heroes = this.state.heroOrder.map((id) => this.state.heroes[id]).filter((h) => h && !h.dead);
          const occupied = heroes.some((h) => h.x === ox && h.y === oy);
          previousCell.type = TileType.Chasm;
          const safe = !occupied && heroes.every((h) => hasBridgeEscape(floor, h.x, h.y));
          if (safe) this.addLog('The bridge planks collapse behind the party!', 'danger');
          else {
            previousCell.type = TileType.CollapsingBridge;
            this.addLog('The bridge creaks, but holds for the party.', 'info');
          }
        }

        if (cell.type === TileType.LeverOff && !this.pullTwin(hero, nx, ny)) pullLever(this.delveCtx(), nx, ny, hero.playerName);

        if (cell.type === TileType.DoorClosed) {
          cell.type = TileType.DoorOpen;
          this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
          // a door creaks the same as in solo, so sneaking and Soft Tread's quieter doors mean something in a party
          propagateNoise(floor, nx, ny, hero.sneaking ? ((hero.talents['shadow_step'] ?? 0) > 0 ? 1 : 2) : 4, this.events);
        }
        if (cell.type === TileType.HighGrass && !lev) {
          cell.type = TileType.Grass;
          if (hero.equipment.armor?.glyph === 'camouflage') applyStatus(hero.statuses, 'invisibility', 4, 1, 'camouflage');
          if (hero.subclass === 'warden') applyStatus(hero.statuses, 'barkskin', 6, 2 + hero.level, 'warden');
          if (hero.heroClass === 'huntress' && talentRank(hero, 'iron_will') > 0) {
            const bonus = talentRank(hero, 'iron_will') * 2;
            hero.shield = Math.min(Math.max(hero.maxShield, bonus * 2), hero.shield + bonus);
          }
          if (this.rng.chance(hero.subclass === 'warden' ? 0.45 : 0.28)) {
            if (hero.hp < hero.maxHp) {
              hero.hp = Math.min(hero.maxHp, hero.hp + 2);
              this.events.emit({ type: 'heal', targetId: hero.id, amount: 2, x: nx, y: ny });
            } else if (hero.dewVial < hero.maxDewVial) {
              hero.dewVial++;
            }
          }
        }

        this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: nx, toY: ny });
        this.pickupItemsAt(hero, nx, ny);

        if (!lev && (cell.type === TileType.TrapHidden || cell.type === TileType.TrapRevealed)) {
          triggerTrap(floor, nx, ny, { isHero: true }, hero, this.rng, this.events, this.makeEnvCb(hero));
        }
        if (cell.type === TileType.Water) {
          removeStatus(hero.statuses, 'corrosion');
          removeStatus(hero.statuses, 'burning');
        }
        if (!this.state.match) this.passiveSpot(hero);
        afterHeroStep(this.delveCtx());
        // If another teammate was already waiting at the stairs and our arrival completes party gathering, descend cleanly!
        this.checkPendingStairsTransition();
        return getHeroMoveDelay(hero);
      }

      case 'revive': {
        const ally = this.state.heroes[cmd.targetHeroId];
        if (!ally || !ally.downed || hostile(this.state, hero, ally) || chebyshev(hero.x, hero.y, ally.x, ally.y) > 1) {
          this.lastRejectReason = 'Stand next to a downed teammate to revive them.';
          return 0;
        }
        return this.attemptRevive(hero, ally, cmd.itemId);
      }

      case 'give_item': {
        const ally = this.state.heroes[cmd.targetHeroId];
        if (!ally || ally.dead || ally.id === hero.id || hostile(this.state, hero, ally) || chebyshev(hero.x, hero.y, ally.x, ally.y) > 2) {
          this.lastRejectReason = 'Hand items only to a teammate within 2 tiles.';
          return 0;
        }
        const idx = hero.inventory.findIndex((i) => i.id === cmd.itemId);
        if (idx < 0) return 0;
        const item = hero.inventory[idx];
        const quantity = cmd.quantity ?? item.quantity;
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > item.quantity || (!item.stackable && quantity !== item.quantity)) {
          this.lastRejectReason = 'That quantity is no longer available.';
          return 0;
        }
        // Curses bind equipped gear; an item in the backpack can still be handed over.
        if (item.templateId === 'amulet_of_yendor') return 0;
        const near = cmd.quick ? chebyshev(hero.x, hero.y, ally.x, ally.y) <= 1 : true;
        const freeSlot = [0, 1, 2, 3].find((i) => !ally.quickslots[i] || !ownItem(ally, ally.quickslots[i]!));
        const offer = cmd.quick ? this.state.offers?.find((o) => o.kind === 'hand' && o.from === hero.id && o.to === ally.id && o.itemId === item.id && o.agreed) : undefined;
        if (cmd.quick && (!near || (freeSlot === undefined && !offer))) {
          this.lastRejectReason = near ? `${ally.playerName}'s quick slots are full. Ask first.` : 'Stand right beside them to put it in their hand.';
          return 0;
        }
        if (!fitsWhole(ally, { ...item, quantity })) {
          const room = roomFor(ally, item);
          this.lastRejectReason = room > 0 ? `${ally.playerName} has room for ${room} of these.` : `${ally.playerName} has no room for this.`;
          return 0;
        }
        this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'give', x: hero.x, y: hero.y, toX: ally.x, toY: ally.y });
        const shared = quantity === item.quantity ? item : { ...item, id: this.allocId(), quantity };
        if (shared === item) {
          hero.inventory.splice(idx, 1);
          hero.quickslots = hero.quickslots.map((id) => id === item.id ? null : id);
        } else item.quantity -= quantity;
        this.addItemToHero(ally, shared);
        if (cmd.quick) {
          // stacks may merge, so find what it became in their pack
          const got = ally.inventory.find((i) => i.id === shared.id) ?? ally.inventory.find((i) => i.templateId === shared.templateId);
          if (got && !ally.quickslots.includes(got.id)) ally.quickslots = [0, 1, 2, 3].map((i) => (i === (freeSlot ?? 3) ? got.id : ally.quickslots[i] ?? null));
          if (offer) this.state.offers = this.state.offers?.filter((o) => o !== offer);
        }
        credit(this.state, hero.id, 'itemsShared');
        const identified = item.identified || this.state.identifiedTemplates.includes(item.templateId);
        const displayName = !identified && item.category === 'potion'
          ? `${this.state.potionAliases[item.templateId]?.label ?? 'Unidentified'} Potion`
          : !identified && item.category === 'scroll'
            ? `Scroll of ${this.state.scrollAliases[item.templateId]?.label ?? 'Unknown'}`
            : item.name;
        this.addLog(`🤝 ${hero.playerName} gave ${quantity > 1 ? `${quantity} × ` : ''}${displayName} to ${ally.playerName}.`, 'loot');
        return 1;
      }

      case 'close_door': {
        const doors = closableDoors(floor, hero.x, hero.y, (x, y) => Boolean(this.getEnemyAt(x, y) || this.getHeroAt(x, y)));
        if (doors.length === 0) {
          this.lastRejectReason = 'There is no open door next to you that can be shut.';
          return 0;
        }
        shutDoors(floor, doors, this.events);
        propagateNoise(floor, hero.x, hero.y, hero.sneaking ? 1 : 3, this.events);
        this.addLog(`🚪 ${hero.playerName} pulls ${doors.length === 1 ? 'the door' : `${doors.length} doors`} shut.`, 'info');
        return 1;
      }

      case 'crack_door': {
        if (!crackDoor(floor, hero, cmd.x, cmd.y, this.events, (t) => this.addLog(`🚪 ${hero.playerName}: you ${t}`, 'info'))) {
          this.lastRejectReason = 'Stand square to a shut door to ease it ajar.';
          return 0;
        }
        this.recomputeAllFOV();
        return 1;
      }

      case 'hand_turn': {
        const ally = this.state.heroes[cmd.targetHeroId];
        const why =
          this.state.match || this.state.turnMode !== 'combat'
            ? 'You can only give a turn away in a co-op fight.'
            : !ally || ally.id === hero.id || ally.dead || ally.downed || !this.isHeroInLocalEncounter(ally)
              ? 'Give it to a teammate standing in this fight.'
              : this.state.handoffs?.includes(hero.id)
                ? 'You have already given a turn away this fight.'
                : null;
        if (why) {
          this.lastRejectReason = why;
          return 0;
        }
        this.state.handoffs = [...(this.state.handoffs ?? []), hero.id];
        // someone still to act this round banks it; someone sitting the round out can act now, not in the past
        this.scheduler.hasten(ally!.id, 1, this.state.intents[ally!.id] ? undefined : this.state.time);
        this.addLog(`${hero.playerName} gives a turn to ${ally!.playerName}, who acts again before anyone else.`, 'positive');
        return 1;
      }

      case 'breach': {
        const cell = getTile(floor, cmd.x, cmd.y);
        if (this.state.match || cell?.type !== TileType.DoorClosed || chebyshev(hero.x, hero.y, cmd.x, cmd.y) !== 1) {
          this.lastRejectReason = 'Stand beside a shut door to get ready.';
          return 0;
        }
        const same = this.state.breach && this.state.breach.x === cmd.x && this.state.breach.y === cmd.y && this.state.breach.depth === floor.depth;
        const b = same ? this.state.breach! : { x: cmd.x, y: cmd.y, depth: floor.depth, ready: [] as string[] };
        b.ready = [...stillReady(b, this.state.heroes).filter((id) => id !== hero.id), hero.id];
        // bots at your shoulder follow your lead
        for (const o of this.getAliveHeroes()) {
          if (o.isBot && !o.downed && !b.ready.includes(o.id) && chebyshev(o.x, o.y, cmd.x, cmd.y) <= 2) b.ready.push(o.id);
        }
        this.state.breach = b;
        const names = b.ready.map((id) => this.state.heroes[id].playerName);
        if (b.ready.length < 2) {
          this.addLog(`${hero.playerName} is ready at the door. It goes in when one more is.`, 'info');
          return 1;
        }
        const caught = breachTargets(floor, cmd, hero);
        cell.type = TileType.DoorOpen;
        this.events.emit({ type: 'door_toggled', x: cmd.x, y: cmd.y, open: true });
        for (const e of caught) {
          e.alerted = true;
          e.aiState = 'hunting';
          e.targetX = hero.x;
          e.targetY = hero.y;
          staggerSlammed(e, this.state.turnId);
        }
        propagateNoise(floor, cmd.x, cmd.y, 8, this.events);
        this.addLog(`The door bursts in${caught.length ? `, staggering ${caught.length}` : ''}! Order: ${names.join(', then ')}.`, 'positive');
        this.recomputeAllFOV();
        return 0.05;
      }

      case 'brace': {
        const near = braceAgainst(floor, hero, [
          ...floor.enemies.filter((e) => e.hp > 0 && !e.isAlly),
          ...this.getAliveHeroes().filter((h) => h.id !== hero.id && !h.downed && hostile(this.state, hero, h)),
        ]
          .filter((e) => getTile(floor, e.x, e.y)?.visible)
          .sort((a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - chebyshev(b.x, b.y, hero.x, hero.y))[0]);
        if (!near || isPvp(this.state)) {
          this.lastRejectReason = near ? 'Bracing is not part of matches.' : 'Nothing in sight to brace against.';
          return 0;
        }
        if (hero.maxShield > 0) hero.shieldUp = true;
        braceHero(hero, near.x, near.y);
        applyExpeditionUpgrade(floor, hero, 'brace', (line) => this.addLog(`${hero.playerName}: ${line}`, 'positive'));
        this.addLog(`▣ ${hero.playerName} braces for the next blow.`, 'info');
        return 1;
      }

      case 'render_food': {
        const item = hero.inventory.find((i) => i.id === cmd.itemId);
        if (this.state.match || !item || item.category !== 'food') {
          this.lastRejectReason = 'Only food can be rendered into oil.';
          return 0;
        }
        this.consumeItem(hero, item.id, 1);
        renderFood(hero, item, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
        this.recomputeAllFOV();
        return RENDER_DELAY;
      }

      case 'imbue_staff': {
        if (!imbueStaff(hero, cmd.itemId, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone))) {
          this.lastRejectReason = 'Equip a Rune Rod and pick a wand to fuse.';
          return 0;
        }
        return 1;
      }

      case 'weapon_art': {
        const ok = useWeaponArt(this.artCtx(hero), cmd.tx, cmd.ty);
        if (!ok) {
          return 0;
        }
        relicArtUsed(hero);
        return 1;
      }

      case 'use_station': {
        const camp = floor.campfires?.find((c) => c.id === cmd.stationId);
        const station = floor.stations?.find((s) => s.id === cmd.stationId && !s.used);
        const at = camp ?? station;
        if (!at || chebyshev(at.x, at.y, hero.x, hero.y) > 1) {
          this.lastRejectReason = station || camp ? 'Stand next to it first.' : 'It has already been used.';
          return 0;
        }
        const name = (i: Item) => (i.level > 0 ? `${i.name} +${i.level}` : i.name);
        if (camp) {
          const npc = camp.npc;
          if (!npc || npc.traded) {
            this.lastRejectReason = 'There is nothing left to trade.';
            return 0;
          }
          if (this.state.sharedGold < npc.price) {
            this.lastRejectReason = `${npc.name} asks for ${npc.price} gold.`;
            return 0;
          }
          this.state.sharedGold -= npc.price;
          npc.traded = true;
          this.addItemToHero(hero, structuredClone(npc.offerItem)); // a copy, as in the solo engine
          this.events.emit({ type: 'transaction', kind: 'buy', gold: npc.price, x: camp.x, y: camp.y, actorId: hero.id });
          this.addLog(`${hero.playerName} trades ${npc.price} gold with ${npc.name} for ${name(npc.offerItem)}.`, 'loot');
          return 1;
        }
        const ok = activateCraftStation(
          station!, hero, this.rng, this.events, () => this.recalcHeroDerived(hero), name,
          (i) => this.addItemToHero(hero, i), () => this.allocId(), (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone)
        );
        if (!ok) this.lastRejectReason = station!.kind === 'anvil' ? 'Equip a weapon or armor piece first.' : 'Equip a weapon first.';
        return ok ? 1 : 0;
      }

      case 'meeting': {
        const threads = this.state.threads ?? newThreads();
        const ctx = { ...this.delveCtx(), threads, recalc: (h: Hero) => this.recalcHeroDerived(h as CoopHero) };
        if (this.state.match || !answerMeeting(ctx, cmd.choice, hero, hero.playerName)) {
          this.lastRejectReason = 'That answer can’t be given here.';
          return 0;
        }
        this.state.threads = threads;
        return 1;
      }

      case 'use_shrine': {
        const shrine = floor.shrines?.find((sh) => sh.id === cmd.shrineId && !sh.used);
        if (!shrine || chebyshev(shrine.x, shrine.y, hero.x, hero.y) > 1) {
          this.lastRejectReason = 'Stand next to an unused shrine.';
          return 0;
        }
        const ok = activateShrine(
          {
            floor,
            hero,
            rng: this.rng,
            events: this.events,
            difficulty: this.state.settings.difficulty === 'hard' ? 'hard' : 'normal',
            log: (text, tone) => this.addLog(`${hero.playerName}: ${text}`, tone),
            allocId: () => this.allocId(),
            recalc: () => this.recalcHeroDerived(hero),
            displayName: (i) => (i.level > 0 ? `${i.name} +${i.level}` : i.name),
            giveItem: (i) => this.addItemToHero(hero, i),
            getGold: () => this.state.sharedGold,
            spendGold: (n) => {
              this.state.sharedGold -= n;
            },
            addEnemy: (e) => {
              floor.enemies.push(e);
              this.scheduler.add(e.id, this.state.time + 1);
            },
            occupiedSet: () => {
              const occ = new Set<number>();
              for (const h of this.getAliveHeroes()) occ.add(h.y * floor.width + h.x);
              for (const e of floor.enemies) if (e.hp > 0) occ.add(e.y * floor.width + e.x);
              return occ;
            },
            partyNear: (x, y, r) => this.getAliveHeroes().filter((h) => !h.downed && !hostile(this.state, hero, h) && chebyshev(h.x, h.y, x, y) <= r),
          },
          shrine,
          cmd.grand === true
        );
        if (!ok) {
          this.lastRejectReason =
            shrine.kind === 'blood'
              ? 'Not enough HP to offer.'
              : shrine.kind === 'omen'
                ? 'Need 90 torch oil to offer.'
                : `The party needs ${greedPrice(floor.depth, cmd.grand === true)} gold.`;
          return 0;
        }
        if (shrine.kind === 'mirror' && hero.talentPoints > 0 && !hero.isBot && this.advancedProgression()) {
          hero.pendingLevelUpChoices = talentDraft(hero, this.rng);
        }
        return 1;
      }

      case 'kick': {
        const rivalK = this.getHeroAt(cmd.tx, cmd.ty, hero.id);
        if (rivalK && hostile(this.state, hero, rivalK) && isPvp(this.state) && !rivalK.downed && chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) === 1) {
          this.kickHero(hero, rivalK, Math.sign(cmd.tx - hero.x), Math.sign(cmd.ty - hero.y));
          return 1;
        }
        const target = this.getEnemyAt(cmd.tx, cmd.ty);
        if (!target || target.isAlly || chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) !== 1) return 0;
        this.kickEnemy(hero, target, Math.sign(cmd.tx - hero.x), Math.sign(cmd.ty - hero.y));
        return 1;
      }

      case 'stairs': {
        const cell = getTile(floor, hero.x, hero.y);
        if (!cell || (cell.type !== TileType.StairsDown && cell.type !== TileType.StairsUp)) {
          this.lastRejectReason = 'Stand on the stairs to ascend or descend.';
          return 0;
        }
        if (cell.type === TileType.StairsDown && floor.depth % 5 === 0 && !floor.bossDefeated && this.state.match?.mode !== 'hollow_hunt') {
          this.lastRejectReason = 'Defeat the floor boss before descending!';
          return 0;
        }
        if (this.state.match?.mode === 'hollow_hunt' && cell.type === TileType.StairsUp) {
          this.lastRejectReason = 'The way up has caved in — the only way out is down, and through a gate.';
          return 0;
        }
        hero.readyForStairs = true;
        // standing on the red stairs or branch stairs votes for that route (#2589 item 6 / co-op branches)
        hero.stairsChoice =
          floor.branchStairs && floor.branchStairs.x === hero.x && floor.branchStairs.y === hero.y
            ? 'branch'
            : floor.perilousStairs && floor.perilousStairs.x === hero.x && floor.perilousStairs.y === hero.y
              ? 'perilous'
              : 'calm';
        const stranded = this.strandedDownedAtStairs(hero);
        if (stranded.length) {
          this.addLog(`🩹 Revive ${stranded.map((h) => h.playerName).join(', ')} before leaving; downed allies can be carried from near the stairs.`, 'system');
          return 1;
        }
        const alive = this.stairsParty(hero);
        // Bots and disconnected players never indefinitely block descent
        const allNear = alive.every(
          (h) => h.isBot || !h.connected || h.readyForStairs || chebyshev(h.x, h.y, hero.x, hero.y) <= 2
        );
        if (!allNear) {
          const waitingFor = alive
            .filter((h) => !h.isBot && h.connected && !h.readyForStairs && chebyshev(h.x, h.y, hero.x, hero.y) > 2)
            .map((h) => h.playerName);
          this.addLog(`${hero.playerName} is waiting at the stairs for ${waitingFor.join(', ')}.`, 'system');
          this.recordDiagnostic('stairs', `${hero.playerName} ready at stairs; waiting for ${waitingFor.join(', ')}`, {
            actorId: hero.id,
            accepted: true,
          });
          return 1;
        }
        this.goStairs(cell.type === TileType.StairsDown ? 'down' : 'up', hero);
        return 1;
      }

      case 'equip_item': {
        const res = putOn(hero, cmd.itemId, isWornSlot(cmd.slot) ? cmd.slot : undefined, (old) => hero.inventory.push(old));
        if (!res.ok) {
          if (res.why === 'cursed') {
            const msg = `You cannot remove your cursed ${this.getDisplayName(res.held)}!`;
            this.lastRejectReason = msg;
            this.addLog(`${hero.playerName}: ${msg}`, 'danger');
          }
          return 0;
        }
        const { item } = res;
        if (res.sigil) this.addLog(`${hero.playerName} transfers their Aegis Sigil onto the new armor.`, 'positive');
        if (item.cursed && !this.state.match) sealPact(item, String(floor.seed));
        this.recalcHeroDerived(hero);
        if (item.cursed) {
          this.addLog(`A chill grips ${hero.playerName} — ${this.getDisplayName(item)} is cursed!`, 'danger');
        } else {
          this.addLog(`${hero.playerName} equipped ${this.getDisplayName(item)}.`, 'info');
        }
        return 1;
      }

      case 'unequip_slot': {
        if (!isWornSlot(cmd.slot)) return 0;
        const res = takeOff(hero, cmd.slot);
        if (!res.ok) {
          if (res.why === 'cursed') {
            const msg = `You cannot unequip a cursed item! Use a Scroll of Absolution.`;
            this.lastRejectReason = msg;
            this.addLog(`${hero.playerName}: ${msg}`, 'danger');
          }
          return 0;
        }
        this.recalcHeroDerived(hero);
        this.addLog(`${hero.playerName} unequipped ${this.getDisplayName(res.item)}.`, 'info');
        return 1;
      }

      case 'drop_item': {
        const idx = hero.inventory.findIndex((i) => i.id === cmd.itemId);
        if (idx < 0) return 0;
        if (hero.inventory[idx].locked) {
          this.lastRejectReason = 'Locked: unlock it to drop it.';
          return 0;
        }
        const [item] = hero.inventory.splice(idx, 1);
        layDown(floor, hero, item, cmd.cache === true && !this.state.match, item.name);
        return 1;
      }

      case 'drink_dew': {
        if (hero.dewVial <= 0 || hero.hp >= hero.maxHp) return 0;
        const heal = Math.min(hero.maxHp - hero.hp, hero.dewVial * 3);
        hero.dewVial = Math.max(0, hero.dewVial - Math.ceil(heal / 3));
        hero.hp += heal;
        this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
        return 1;
      }

      case 'activate_cloak': {
        const cloak = hero.inventory.find((i) => i.templateId === 'cloak_of_shadows');
        if (!cloak || (cloak.charges ?? 0) <= 0) return 0;
        cloak.charges = (cloak.charges ?? 1) - 1;
        applyStatus(hero.statuses, 'invisibility', 6, 1, 'cloak');
        const protection = ownTalent(hero, 'rogue', 'iron_will');
        if (protection > 0) hero.shield = Math.max(hero.shield, protection * 3);
        // Co-op Synergy: Nightblade Smoke Bomb cloaks adjacent teammates for 2 turns!
        let cloakedAllies = 0;
        for (const ally of this.getAliveHeroes()) {
          if (ally.id !== hero.id && !hostile(this.state, hero, ally) && chebyshev(hero.x, hero.y, ally.x, ally.y) <= 1) {
            applyStatus(ally.statuses, 'invisibility', 2, 1, 'smoke bomb');
            cloakedAllies++;
          }
        }
        this.addLog(
          cloakedAllies > 0
            ? `${hero.playerName} dropped a Smoke Bomb, cloaking ${cloakedAllies} adjacent ally!`
            : `${hero.playerName} vanished into shadows.`,
          'positive'
        );
        return 1;
      }

      case 'use_item': {
        const item = wornItems(hero).find((i) => i.id === cmd.itemId && isTrinket(i)) ?? hero.inventory.find((i) => i.id === cmd.itemId);
        if (!item) return 0;
        if (this.asleep(hero, item)) return 0;
        // Charged artifacts and seeds, same rules as solo (core/actions/items.ts, polish plan phase 5)
        const art = useChargedArtifact(floor, hero, item, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
        if (art === 'empty') {
          this.lastRejectReason = 'No charges left.';
          return 0;
        }
        if (art === 'used') return 1;
        const infused = infuse({
          hero, events: this.events, endless: Boolean(this.state.settings.endless),
          consume: (id) => this.consumeItem(hero, id, 1), recalc: () => this.recalcHeroDerived(hero),
          displayName: (i) => this.getDisplayName(i), log: (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone),
        }, item, cmd.targetItemId);
        if (infused) {
          if (!infused.ok) this.lastRejectReason = infused.reason;
          return infused.ok ? 1 : 0;
        }
        return this.applyConsumableItem(floor, hero, item, cmd.targetItemId, () => this.consumeItem(hero, item.id, 1));
      }

      case 'use_ground_item': {
        const gIdx = floor.groundItems.findIndex((g) => g.item.id === cmd.groundItemId && g.x === hero.x && g.y === hero.y);
        if (gIdx < 0) return 0;
        const item = floor.groundItems[gIdx].item;
        if (!usableFromFloor(item)) return 0;
        if (needsTarget(item)) {
          const target = cmd.targetItemId ? ownItem(hero, cmd.targetItemId) : null;
          if (!target || !scrollTargets(item, target, this.consumeCtx(hero).isIdentified(target))) return 0;
        }
        return this.applyConsumableItem(floor, hero, item, cmd.targetItemId, () => {
          if (item.quantity > 1) item.quantity -= 1;
          else floor.groundItems.splice(gIdx, 1);
        });
      }

      case 'throw_item': {
        const item = hero.inventory.find((i) => i.id === cmd.itemId);
        if (!item || !inBounds(floor, cmd.tx, cmd.ty) || chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) > CoopEngine.MAX_TARGET_RANGE) return 0;
        const ward = wardBetween(floor, hero.x, hero.y, cmd.tx, cmd.ty);
        if (ward) {
          this.lastRejectReason = wardRefusal(ward);
          return 0;
        }
        const line = bresenhamLine(hero.x, hero.y, cmd.tx, cmd.ty);
        let lx = hero.x;
        let ly = hero.y;
        let hitEnemy: Enemy | undefined;
        for (let i = 1; i < line.length; i++) {
          const pt = line[i];
          const c = getTile(floor, pt.x, pt.y);
          if (!c || stopsProjectile(c)) break;
          lx = pt.x;
          ly = pt.y;
          const e = this.targetAt(pt.x, pt.y, hero);
          if (e) {
            hitEnemy = e;
            break;
          }
        }
        this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: lx, toY: ly, color: item.color, actorId: hero.id });
        this.consumeItem(hero, item.id, 1);
        if (item.category === 'thrown') strikeBarrel(floor, lx, ly, cmd.tx, cmd.ty);
        if (item.templateId === 'smoke_bomb') {
          const lost = burstSmoke(floor, hero, lx, ly, this.events);
          this.addLog(`${hero.playerName} vanishes in a burst of smoke${lost > 0 ? `; ${lost} pursuer${lost === 1 ? ' loses' : 's lose'} the trail` : ''}!`, 'positive');
          return 1;
        }
        if (item.category === 'seed') {
          const woke = burstSeed(floor, hero, item.templateId, lx, ly, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone), this.frostTargets(hero));
          if (woke === null) {
            const dropped = { ...item, quantity: 1, id: this.allocId() };
            floor.groundItems.push({ x: lx, y: ly, item: dropped });
          } else {
            this.gearEvent(hero, 'sow');
            for (const e of woke) {
              e.aiState = 'hunting';
              e.alerted = true;
              e.targetX = hero.x;
              e.targetY = hero.y;
            }
          }
          return 1;
        }
        const single = { ...item, quantity: 1, id: this.allocId() };
        const landing: ThrowCtx = {
          floor, hero, rng: this.rng, events: this.events, who: hero.playerName, whose: `${hero.playerName}'s`,
          log: (text, tone) => this.addLog(text, tone),
          foeAt: (x, y) => this.getEnemyAt(x, y),
          taken: (x, y) => Boolean(this.getEnemyAt(x, y) || this.getHeroAt(x, y, hero.id)),
          hurt: (e, n, source) => this.damageEnemy(e, n, hero, false, source),
          alertFloor: (x, y) => this.makeEnvCb(hero).alertFloor(x, y),
        };
        if (item.category === 'potion') this.identifyTemplate(item.templateId);
        if (landSpecial(landing, single, lx, ly)) return 1;
        if (item.category === 'potion') {
          if (item.templateId === 'potion_liquid_flame') igniteArea(floor, lx, ly, 1);
          else if (item.templateId === 'potion_toxic_gas') releaseGas(floor, lx, ly, 1, 8);
          else if (item.templateId === 'potion_frost') frostBurst(floor, lx, ly, 1, hero, this.events, this.frostTargets(hero));
          else shatterExotic(floor, item.templateId, lx, ly, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
          return 1;
        }
        const caught = burstPouch(floor, item, lx, ly, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone), (e, n) => {
          hero.damageDealt += n;
          this.damageEnemy(e, n, hero, false);
        });
        if (caught) {
          for (const e of caught) {
            e.aiState = 'hunting';
            e.alerted = true;
            e.targetX = hero.x;
            e.targetY = hero.y;
          }
          return 1;
        }
        if (hitEnemy) {
          const out = resolveHeroAttack(hero, hitEnemy, this.rng, { surprise: !hitEnemy.alerted, thrownItem: item, noGraze: Boolean(this.state.match), floor });
          if (out.hit) {
            this.strikeTarget(hero, hitEnemy, this.state.match ? out.damage : measured(floor, hitEnemy, hero, item, out.damage, (t, tone) => this.addLog(t, tone)), false);
            const rival = this.proxies.has(hitEnemy);
            if (!rival) {
              throwRider(landing, single, hitEnemy, out.damage);
              if (HEAVY_THROWS.has(item.templateId) && hitEnemy.hp > 0) this.shove(hero, hitEnemy, Math.sign(hitEnemy.x - hero.x), Math.sign(hitEnemy.y - hero.y), `${hero.playerName}'s ${item.name}`, false);
            }
          } else if (this.proxies.has(hitEnemy)) this.addLog(`${hero.playerName}'s ${item.name} misses ${hitEnemy.name}.`, 'info');
        }
        // it lies there to be picked up again. In a match a throw stays spent: the kits are weighed that way
        if (!this.state.match) {
          if (!hitEnemy && this.advancedProgression()) decoyThrow(landing, single, lx, ly);
          dropThrown(floor, lx, ly, single, (text, tone) => this.addLog(text, tone));
          const under = getTile(floor, lx, ly)?.type;
          if (under === TileType.TrapHidden || under === TileType.TrapRevealed) triggerTrap(floor, lx, ly, { isHero: false }, hero, this.rng, this.events, this.makeEnvCb(hero));
        }
        return 1;
      }

      case 'zap_item': {
        const item = this.findHeroItem(hero, cmd.itemId);
        if (!item || !inBounds(floor, cmd.tx, cmd.ty) || chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) > CoopEngine.MAX_TARGET_RANGE) return 0;
        const isBow = item.templateId === 'spirit_bow';
        const isTome = item.templateId === 'holy_tome';
        if (item.category !== 'wand' && item.templateId !== 'mages_staff') return 0;
        if (!isBow && (item.charges ?? 0) <= 0) return 0;

        if (this.asleep(hero, item)) return 0;
        if (item.templateId === 'artifact_chains') {
          if (!dragReaches(floor, hero.x, hero.y, cmd.tx, cmd.ty)) {
            this.lastRejectReason = 'Something solid is in the way of the chains.';
            return 0;
          }
          const target = this.targetAt(cmd.tx, cmd.ty, hero);
          if (target) {
            const x = hero.x + Math.sign(cmd.tx - hero.x), y = hero.y + Math.sign(cmd.ty - hero.y);
            const cell = getTile(floor, x, y);
            if (!cell || !isPassable(cell.type, false) || this.getEnemyAt(x, y) || this.getHeroAt(x, y)) return 0;
            item.charges = (item.charges ?? 1) - 1;
            const pulled = this.proxyHero(target) ?? target;
            const fromX = pulled.x, fromY = pulled.y;
            pulled.x = x; pulled.y = y;
            applyStatus(pulled.statuses, 'crippled', 3, 1, 'chains');
            this.events.emit({ type: 'actor_moved', actorId: pulled.id, fromX, fromY, toX: x, toY: y });
            this.addLog(`${hero.playerName} yanked ${target.name} closer with Gaolbreaker Chains!`, 'positive');
            return 1;
          }
          const cell = getTile(floor, cmd.tx, cmd.ty);
          if (!cell || !isPassable(cell.type, false) || this.getEnemyAt(cmd.tx, cmd.ty) || this.getHeroAt(cmd.tx, cmd.ty)) return 0;
          item.charges = (item.charges ?? 1) - 1;
          const fromX = hero.x, fromY = hero.y;
          hero.x = cmd.tx; hero.y = cmd.ty;
          this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX, fromY, toX: hero.x, toY: hero.y });
          this.addLog(`${hero.playerName} pulled across the room with Gaolbreaker Chains!`, 'positive');
          return 1;
        }

        // Lampbearer Ember Psalter: shields targeted ally (or self + ALL allies within 2 tiles!)
        if (item.templateId === 'holy_tome') {
          const ally = this.getHeroAt(cmd.tx, cmd.ty);
          if (ally && hostile(this.state, hero, ally)) {
            this.lastRejectReason = 'The Ember Psalter only shields your own team.';
            return 0;
          }
          if (ally) {
            item.charges = (item.charges ?? 1) - 1;
            this.gearEvent(hero, 'cast');
            // PvP balance (§10): a full barrier per charge out-lasts any rival; against rivals it is half as thick
            const baseShield = 6 + hero.level * 2 + ownTalent(hero, 'cleric', 'iron_will') * 3;
            const sh = isPvp(this.state) ? Math.round(baseShield * PVP_SHIELD_MULT) : baseShield;
            if (ally.id !== hero.id) credit(this.state, hero.id, 'healingGiven', Math.max(0, sh - ally.shield));
            ally.shield = Math.max(ally.shield, sh);
            if (ally.id === hero.id) {
              applyExpeditionUpgrade(floor, hero, 'shield', (line) => this.addLog(`${hero.playerName}: ${line}`, 'positive'));
              // Co-op Synergy: Self-cast radiates Shield of Light to teammates within 2 tiles!
              let blessed = 0;
              for (const mate of this.getAliveHeroes()) {
                if (mate.id !== hero.id && !hostile(this.state, hero, mate) && chebyshev(hero.x, hero.y, mate.x, mate.y) <= 2) {
                  credit(this.state, hero.id, 'healingGiven', Math.max(0, Math.round(sh * 0.75) - mate.shield));
                  mate.shield = Math.max(mate.shield, Math.round(sh * 0.75));
                  blessed++;
                }
              }
              this.addLog(
                blessed > 0
                  ? `${hero.playerName} radiated Shield of Light to ${blessed} nearby teammate(s)!`
                  : `${hero.playerName} blessed themselves with Shield of Light (+${sh})!`,
                'positive'
              );
            } else {
              this.addLog(`${hero.playerName} blessed ${ally.playerName} with Shield of Light (+${sh})!`, 'positive');
            }
            return 1;
          }
        }

        const ward = wardBetween(floor, hero.x, hero.y, cmd.tx, cmd.ty);
        if (ward) {
          this.lastRejectReason = wardRefusal(ward);
          return 0;
        }
        const effectKind = item.templateId === 'mages_staff' ? item.imbuedWand ?? 'wand_magic_missile' : item.templateId;
        let line = bresenhamLine(hero.x, hero.y, cmd.tx, cmd.ty);
        if (effectKind === 'wand_fireblast' && !this.state.match) igniteSconcesAlong(floor, line, (t, tone) => this.addLog(t, tone));
        let lx = hero.x;
        let ly = hero.y;
        let hitEnemy: Enemy | undefined;
        const pierced: Enemy[] = [];
        for (let i = 1; i < line.length; i++) {
          const pt = line[i];
          const c = getTile(floor, pt.x, pt.y);
          if (!c) break;
          // a mirror pillar turns the beam, as in solo
          if (c.type === TileType.Mirror && !this.state.match) {
            const bent = bounceBeam(floor, line[i - 1], pt, line.length - i);
            if (!bent) break;
            line = [...line.slice(0, i + 1), ...bent.slice(1)];
            continue;
          }
          if (effectKind === 'wand_disintegration') {
            if (c.type === TileType.Barricade || c.type === TileType.HighGrass) c.type = TileType.Floor;
            else if (stopsProjectile(c)) break;
            lx = pt.x;
            ly = pt.y;
            const e = this.targetAt(pt.x, pt.y, hero);
            if (e && !e.isAlly) {
              pierced.push(e);
              if (!hitEnemy) hitEnemy = e;
            }
            // friendly fire: the beam goes through your own team too
            const mateHit = this.friendlyFireAt(pt.x, pt.y, hero);
            if (mateHit) pierced.push(mateHit);
            continue;
          }
          if (stopsProjectile(c)) break;
          lx = pt.x;
          ly = pt.y;
          const e = this.targetAt(pt.x, pt.y, hero);
          if (e && !e.isAlly) {
            // Piercing Volley: an arrow goes on through a rooted or crippled foe
            if (isBow && !this.state.match && has(hero, 'ks_piercing_volley')) pierced.push(e);
            hitEnemy ??= e;
            if (!(isBow && !this.state.match && arrowPasses(hero, e))) break;
          }
        }
        if (!isBow) {
          item.charges = (item.charges ?? 1) - 1;
          if (item.templateId === 'mages_staff' && item.charges === 0) {
            hero.shield = Math.max(hero.shield, ownTalent(hero, 'mage', 'iron_will') * 4);
          }
        }
        if (!hitEnemy) strikeBarrel(floor, lx, ly, cmd.tx, cmd.ty);
        // relics that touch bolts: read before the zap ends invisibility
        const boltKind = isBow ? 'bow' : isTome ? 'tome' : 'wand';
        const boltRelic = {
          mult: relicSpellDamageMult(hero, effectiveStance(hero), boltKind) * (!this.state.match && hitEnemy && inPyreLight(hero, floor, hitEnemy) ? PYRE_MULT : 1) * (isBow || this.state.match ? 1 : gearStat(hero, 'spell', { floor, foe: hitEnemy })),
          flat: isBow ? 0 : spendExcessShield(hero),
          ambush: isTome && relicRadiantAmbush(hero, effectiveStance(hero)),
        };
        const boltPower = (n: number) => Math.round((n + boltRelic.flat) * boltRelic.mult);
        if (boltKind === 'wand') relicZapCharge(hero, Math.floor(this.state.time));
        if (!isBow) this.gearEvent(hero, 'cast');
        removeStatus(hero.statuses, 'invisibility');
        const coopProjStyle: Extract<SimEvent, { type: 'projectile' }>['style'] =
          effectKind === 'wand_fireblast'
            ? 'fire'
            : effectKind === 'wand_frost'
              ? 'frost'
              : effectKind === 'wand_lightning'
                ? 'lightning'
                : effectKind === 'wand_corruption'
                  ? 'shadow'
                  : effectKind === 'wand_blast_wave'
                    ? 'blast'
                    : effectKind === 'wand_regrowth'
                      ? 'poison'
                      : EXOTIC_BOLTS[effectKind]
                      ? EXOTIC_BOLTS[effectKind].style
                      : effectKind === 'wand_disintegration'
                        ? 'disintegration'
                        : effectKind === 'wand_magic_missile' || effectKind === 'wand_warding'
                          ? 'arcane'
                          : isTome
                            ? 'holy'
                            : isBow
                              ? 'arrow'
                              : 'arcane';
        this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: lx, toY: ly, color: item.color, style: coopProjStyle, actorId: hero.id });
        if (!this.state.match) makeNoise(floor, hero.x, hero.y, zapLoudness(effectKind) + gearStat(hero, 'noise'), this.events);
        this.events.emit({ type: 'zap_fx', wandKind: effectKind, fromX: hero.x, fromY: hero.y, toX: lx, toY: ly, color: item.color });

        exoticLanding(floor, effectKind, lx, ly, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
        if (effectKind === 'wand_fireblast') {
          igniteArea(floor, lx, ly, 1);
        } else if (effectKind === 'wand_frost') {
          frostBurst(floor, lx, ly, 1, hero, this.events, this.frostTargets(hero));
        } else if (effectKind === 'wand_lightning' && !hitEnemy) {
          sparkWays(floor, lx, ly);
        } else if (effectKind === 'wand_regrowth') {
          for (const pt of line.slice(1)) {
            const c = getTile(floor, pt.x, pt.y);
            if (c && c.type === TileType.Floor && this.rng.chance(0.75)) c.type = TileType.HighGrass;
            if (pt.x === lx && pt.y === ly) break;
          }
          for (const d of DIRS_8) {
            const cell = getTile(floor, lx + d.dx, ly + d.dy);
            if (cell && cell.type === TileType.Floor && this.rng.chance(0.45)) cell.type = TileType.HighGrass;
          }
        } else if (effectKind === 'wand_warding') {
          const existingWard = floor.enemies.find((e) => e.isAlly && e.kind === 'arcane_ward' && e.x === lx && e.y === ly);
          if (existingWard) {
            existingWard.hp = existingWard.maxHp;
            existingWard.allyTurnsLeft = (existingWard.allyTurnsLeft ?? 8) + 6;
            existingWard.maxDmg += 2;
            this.events.emit({ type: 'heal', targetId: existingWard.id, amount: 6, x: lx, y: ly });
            this.addLog(`${hero.playerName} empowered an Arcane Ward!`, 'positive');
          } else if (!this.getEnemyAt(lx, ly) && !this.getHeroAt(lx, ly)) {
            const ward = createEnemyFromTemplate('arcane_ward', this.allocId(), lx, ly, 'normal');
            ward.isAlly = true;
            ward.allyOwnerId = hero.id;
            ward.allyTurnsLeft = 8 + item.level * 2;
            ward.minDmg += item.level * 2;
            ward.maxDmg += item.level * 3;
            floor.enemies.push(ward);
            this.scheduler.add(ward.id, this.state.time + 1);
            this.addLog(`${hero.playerName} conjured an Arcane Ward!`, 'positive');
          }
          return 1;
        }

        const targets = effectKind === 'wand_disintegration' || pierced.length > 0 ? pierced : hitEnemy ? [hitEnemy] : [];
        const synergies = getActiveSynergiesForHero(hero);
        for (const tEnemy of targets) {
          hero.lastTargetEnemyId = tEnemy.id;
          const rivalHit = this.proxies.has(tEnemy);
          if (
            effectKind === 'wand_corruption' &&
            !rivalHit &&
            !tEnemy.isBoss &&
            (tEnemy.hp <= tEnemy.maxHp * 0.5 || tEnemy.corruptPrimed || this.rng.chance(0.45))
          ) {
            tEnemy.isAlly = true;
            releaseWardSource(tEnemy);
            tEnemy.allyOwnerId = hero.id;
            tEnemy.allyTurnsLeft = 18 + item.level * 4 + (synergies.some((s) => s.id === 'soul_harvest') ? 8 : 0);
            tEnemy.aiState = 'hunting';
            tEnemy.hp = Math.max(tEnemy.hp, Math.round(tEnemy.maxHp * 0.5));
            this.events.emit({ type: 'explosion', x: tEnemy.x, y: tEnemy.y, radius: 1, color: '#a855f7' });
            this.addLog(`💜 ${hero.playerName} corrupted ${tEnemy.name} into a temporary ally!`, 'positive');
            continue;
          }
          if (effectKind === 'wand_corruption') {
            tEnemy.corruptPrimed = true;
            applyStatus(tEnemy.statuses, this.rng.pick(['weakness', 'vulnerable', 'terror']), 8, 1, 'corruption');
          }
          const talentBonus = boltTalentBonus(hero, item);
          let wasCrit = hero.subclass === 'sniper' || hero.subclass === 'priest';
          let dmg: number;
          if (isBow) {
            const bow = spiritBowRange(hero.level);
            dmg = boltPower(this.rng.normalInt(bow.min, bow.max) + talentBonus);
            const sharp = wornRing(hero, 'ring_sharpshooting');
            if (sharp) dmg += 2 + sharp.level * 2;
            if (synergies.some((s) => s.id === 'deadeye_volley') && this.rng.chance(0.25)) { dmg = Math.round(dmg * 1.4); wasCrit = true; galeFletching(hero); }
            if (hero.subclass === 'sniper' && this.state.match) {
              // PvP keeps the pre-phase-4 sniper (armour-piercing, no deadeye mark)
              dmg = Math.round(dmg * 1.35);
            } else if (hero.subclass === 'sniper') {
              dmg = Math.round(dmg * 1.35);
              const dr = (hasStatus(tEnemy.statuses, 'vulnerable') || hasStatus(tEnemy.statuses, 'rooted'))
                ? Math.floor(tEnemy.dr * 0.5)
                : tEnemy.dr;
              dmg = Math.max(1, dmg - this.rng.int(0, dr));
              if (tEnemy.hp > 0) applyStatus(tEnemy.statuses, 'vulnerable', 2, 1, 'deadeye');
            } else dmg = Math.max(1, dmg - this.rng.int(0, tEnemy.dr));
          } else if (isTome) {
            dmg = boltPower(this.rng.normalInt(psalterRange(hero.level).min, psalterRange(hero.level).max) + talentBonus);
            if (boltRelic.ambush) applyStatus(tEnemy.statuses, 'vulnerable', 2, 1, 'Vigilant Shroud');
            if (hero.subclass === 'priest') {
              dmg = Math.round(dmg * (/skeleton|ghoul|shade|succubus/i.test(tEnemy.kind) ? 1.55 : 1.3));
              applyStatus(tEnemy.statuses, 'vulnerable', 6, 1, 'guiding light');
              for (const neg of ['poison', 'bleeding', 'weakness'] as const) {
                if (hasStatus(hero.statuses, neg)) {
                  removeStatus(hero.statuses, neg);
                  break;
                }
              }
            }
          } else {
            dmg = boltPower(this.rng.normalInt(3 + item.level * 2, 8 + item.level * 3) + talentBonus);
            if (synergies.some((s) => s.id === 'arcane_conduit')) dmg = Math.round(dmg * 1.2);
            const standingWater = getTile(floor, tEnemy.x, tEnemy.y)?.type === TileType.Water;
            if (effectKind === 'wand_fireblast') {
              if (synergies.some((s) => s.id === 'inferno_resonance')) {
                dmg = Math.round(dmg * 1.35);
                applyStatus(tEnemy.statuses, 'burning', 6, 2, 'inferno resonance');
              }
              const ts = this.state.match ? 0 : thermalShock(tEnemy, floor.depth);
              if (ts > 0) dmg += ts;
              if (!this.state.match) {
                const trapMsg = interactTrapsWithMagic(floor, tEnemy.x, tEnemy.y, 1, 'fire', this.events);
                if (trapMsg) this.addLog(trapMsg, 'info');
              }
            }
            if (effectKind === 'wand_frost') {
              if (standingWater) dmg = Math.round(dmg * 1.4);
              applyStatus(tEnemy.statuses, 'slow', 5, 1, 'frost');
              if (!this.state.match) {
                const trapMsg = interactTrapsWithMagic(floor, tEnemy.x, tEnemy.y, 1, 'frost', this.events);
                if (trapMsg) this.addLog(trapMsg, 'info');
              }
            }
            if (effectKind === 'wand_lightning') {
              if (standingWater) dmg = Math.round(dmg * 1.5);
              if (!this.state.match) {
                const trapMsg = interactTrapsWithMagic(floor, tEnemy.x, tEnemy.y, 1, 'lightning', this.events);
                if (trapMsg) this.addLog(trapMsg, 'info');
              }
              if (hasStatus(tEnemy.statuses, 'slow') && synergies.some((s) => s.id === 'thermal_shatter')) {
                dmg = Math.round(dmg * 1.4);
                wasCrit = true;
              }
            }
            if (effectKind === 'wand_regrowth') {
              dmg = Math.max(1, Math.round(dmg * 0.45));
              applyStatus(tEnemy.statuses, 'crippled', 3, 1, 'regrowth');
            }
            dmg = exoticBolt(effectKind, tEnemy, dmg, (t, tone) => this.addLog(t, tone));
            if (hero.subclass === 'warlock') applyStatus(tEnemy.statuses, 'weakness', 8, 1, 'soul mark');
          }
          if (effectKind === 'wand_lightning') {
            const arcPoints: { x: number; y: number }[] = [
              { x: hero.x, y: hero.y },
              { x: tEnemy.x, y: tEnemy.y },
            ];
            for (const other of [...floor.enemies]) {
              if (other.id !== tEnemy.id && !other.isAlly && other.hp > 0 && chebyshev(other.x, other.y, tEnemy.x, tEnemy.y) <= 2) {
                arcPoints.push({ x: other.x, y: other.y });
                this.damageEnemy(other, Math.max(1, Math.round(dmg * 0.6)), hero, false);
              }
            }
            // Phase 6: the arc jumps to rivals (and to your own team with friendly fire on)
            for (const near of this.getAliveHeroes()) {
              if (near.id === hero.id || near.id === this.proxies.get(tEnemy) || chebyshev(near.x, near.y, tEnemy.x, tEnemy.y) > 2) continue;
              const rivalNear = hostile(this.state, hero, near) && isPvp(this.state);
              const mateNear = !rivalNear && this.state.match && this.state.settings.comp?.friendlyFire;
              if (!rivalNear && !mateNear) continue;
              arcPoints.push({ x: near.x, y: near.y });
              this.pvpDamage(hero, near, Math.max(1, Math.round(dmg * 0.6)), false);
            }
            this.events.emit({ type: 'lightning_arc', points: arcPoints, color: '#38bdf8' });
            if (!this.state.match) {
              const arced = floor.enemies.filter((o) => o.id === tEnemy.id || (!o.isAlly && chebyshev(o.x, o.y, tEnemy.x, tEnemy.y) <= 2)).map((o) => o.id);
              conductShock(this.shockCtx(hero), tEnemy.x, tEnemy.y, dmg, arced);
            }
          } else if (effectKind === 'wand_blast_wave') {
            const shatter = this.state.match ? { mult: 1 } : shatterImpact(tEnemy, true);
            if (shatter.mult > 1) dmg = Math.round(dmg * shatter.mult);
            if (!this.state.match) {
              const trapMsg = interactTrapsWithMagic(floor, tEnemy.x, tEnemy.y, 1, 'blast', this.events);
              if (trapMsg) this.addLog(trapMsg, 'info');
            }
            const kdx = Math.sign(tEnemy.x - hero.x);
            const kdy = Math.sign(tEnemy.y - hero.y);
            const blownHero = this.proxyHero(tEnemy);
            if (blownHero) {
              this.kickHero(hero, blownHero, kdx, kdy, 'blast wave');
            } else {
              let slammed = false;
              for (let step = 0; step < 2; step++) {
                const kx = tEnemy.x + kdx, ky = tEnemy.y + kdy;
                const cell = getTile(floor, kx, ky);
                if (!cell || !isPassable(cell.type, false) || this.getEnemyAt(kx, ky) || this.getHeroAt(kx, ky)) { slammed = true; break; }
                const ox = tEnemy.x, oy = tEnemy.y;
                tEnemy.x = kx; tEnemy.y = ky;
                this.events.emit({ type: 'actor_moved', actorId: tEnemy.id, fromX: ox, fromY: oy, toX: kx, toY: ky });
              }
              if (slammed) {
                dmg += Math.round((4 + item.level * 2) * (synergies.some((s) => s.id === 'gravity_crush') ? 1.5 : 1));
                applyStatus(tEnemy.statuses, 'paralysis', 2, 1, 'wall slam');
              }
            }
          }
          // a wand sets off what a teammate laid; water and oil already count in the wand's own damage above
          if (!rivalHit && !isBow && !isTome) dmg += this.checkAndTriggerComboAssist(hero, tEnemy, dmg, { ailmentsOnly: true });
          this.events.emit({
            type: 'attack',
            attackerId: hero.id,
            defenderId: tEnemy.id,
            damage: dmg,
            hit: true,
            surprise: false,
            crit: wasCrit,
            x: tEnemy.x,
            y: tEnemy.y,
          });
          const wasAlive = tEnemy.hp > 0;
          this.strikeTarget(hero, tEnemy, this.state.match ? dmg : measured(floor, tEnemy, hero, item, dmg, (t, tone) => this.addLog(t, tone)), false);
          // Auric's Prism (legendary): a wand bolt splits once to the nearest other foe (PvE only)
          if (!rivalHit && !this.state.match && !isBow && !isTome && dmg > 1 && hasArtifact(hero, 'artifact_prism')) {
            const echo = prismSplitTarget(floor, tEnemy);
            if (echo) {
              const half = Math.max(1, Math.round(dmg * 0.5));
              this.events.emit({ type: 'projectile', fromX: tEnemy.x, fromY: tEnemy.y, toX: echo.x, toY: echo.y, color: '#f0abfc', style: 'magic' });
              this.strikeTarget(hero, echo, half, false);
              this.addLog(`🔺 The prism splits ${hero.playerName}'s bolt: ${echo.name} takes ${half}!`, 'combat');
            }
          }
          if (!rivalHit && wasAlive && tEnemy.hp <= 0 && !isBow && synergies.some((s) => s.id === 'arcane_conduit') && this.rng.chance(0.25)) {
            item.charges = Math.min(item.maxCharges ?? 3, (item.charges ?? 0) + 1);
          }
          if (!rivalHit && !this.state.match && !isBow && !isTome) conduitArc(hero, item, floor, tEnemy, this.state.turnId, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
        }
        const spark = targets.length > 0 && !this.state.match && !isBow && !isTome ? riftSpark(hero, item, floor.enemies, (e) => Boolean(getTile(floor, e.x, e.y)?.visible)) : null;
        if (spark) {
          this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: spark.foe.x, toY: spark.foe.y, color: '#38bdf8', style: 'magic' });
          this.addLog(`✨ ${hero.playerName}'s Rift Surge throws a spark at ${spark.foe.name}!`, 'positive');
          this.strikeTarget(hero, spark.foe, spark.damage, false);
        }
        return 1;
      }

      case 'duelist_ability': {
        // the old duelist-only ability is now everyone's Weapon Art, as in solo (#2566)
        if (!useWeaponArt(this.artCtx(hero), cmd.tx, cmd.ty)) {
          return 0;
        }
        relicArtUsed(hero);
        return 1;
      }

      case 'brew_recipe': {
        const r = ALCHEMY_RECIPES.find((x) => x.id === cmd.recipeId);
        if (!r) return 0;
        const need: Record<string, number> = {};
        r.ingredients.forEach((id) => (need[id] = (need[id] ?? 0) + 1));
        for (const [tpl, cnt] of Object.entries(need)) {
          const have = hero.inventory.filter((i) => i.templateId === tpl).reduce((s, i) => s + i.quantity, 0);
          if (have < cnt) return 0;
        }
        for (const [tpl, cnt] of Object.entries(need)) {
          let rem = cnt;
          for (const it of [...hero.inventory]) {
            if (it.templateId === tpl && rem > 0) {
              const take = Math.min(rem, it.quantity);
              this.consumeItem(hero, it.id, take);
              rem -= take;
            }
          }
        }
        const brewed = createItemFromTemplate(r.resultTemplateId, this.allocId(), { quantity: r.resultQty, identified: true });
        this.addItemToHero(hero, brewed);
        this.addLog(`${hero.playerName} brewed ${brewed.name}!`, 'positive');
        const pot = potNear(this.getFloor(), hero.x, hero.y);
        if (pot) this.events.emit({ type: 'brewed', actorId: hero.id, ...pot, parts: r.ingredients.length, color: brewed.color });
        return 1;
      }

      default:
        return 0;
    }
  }

  /**
   * Stalemate breaker: when 20 combat rounds in a row change nothing (no one in sight moves, no one is hurt), the visible
   * foes that never stirred are set aside so the party can get on with the floor instead of waiting forever.
   */
  private noteCombatProgress(): void {
    // (a foe that hits somebody changes their health, so one that shoots through bars is never taken for idle)
    if (this.state.turnMode !== 'combat') {
      this.staleRounds = 0;
      return;
    }
    const floor = this.getFloor();
    const sig =
      this.state.heroOrder.map((id) => {
        const h = this.state.heroes[id];
        return h ? `${h.x},${h.y},${h.hp},${h.downed ? 1 : 0}` : '';
      }).join(';') +
      '|' +
      // only foes in sight: a patrol wandering elsewhere kept resetting the count, and a sleeper in view held the party for ever
      floor.enemies.filter((e) => e.hp > 0 && getTile(floor, e.x, e.y)?.visible).map((e) => (!e.isAlly && this.shutAway(e) ? `${e.id}:shut,${e.hp}` : `${e.id}:${e.x},${e.y},${e.hp}`)).join(';'); // pacing a cell is no progress
    this.staleRounds = sig === this.combatSig ? this.staleRounds + 1 : 0;
    this.combatSig = sig;
    if (this.staleRounds < 20) return;
    const idle = floor.enemies.filter(
      (e) => e.hp > 0 && !e.isAlly && getTile(floor, e.x, e.y)?.visible && (e.aiState !== 'hunting' || this.shutAway(e))
    );
    if (idle.length === 0) return;
    for (const e of idle) this.standoffHp.set(e.id, e.hp);
    this.state.standoffIds = [...new Set([...(this.state.standoffIds ?? []), ...idle.map((e) => e.id)])];
    this.staleRounds = 0;
    this.recordDiagnostic('combat', `Stalemate: ${idle.map((e) => e.name).join(', ')} set aside after 20 still rounds`, {
      accepted: true,
      reason: 'no progress',
    });
  }

  // ---------------------------------------------------------------------------
  // Phase 5: party orders, alerts and bot voices
  // ---------------------------------------------------------------------------

  private alert(kind: PartyAlert['kind'], text: string, x?: number, y?: number, heroId?: string): void {
    const list = this.state.alerts ?? [];
    // the same news about the same hero inside a few turns is noise
    if (list.some((a) => a.kind === kind && a.heroId === heroId && a.text === text && this.state.turnId - a.turnId < 12)) return;
    const id = (this.state.nextAlertId ?? 1);
    this.state.nextAlertId = id + 1;
    list.push({ id, turnId: this.state.turnId, kind, text, x, y, heroId });
    this.state.alerts = list.slice(-MAX_ALERTS);
  }

  /**
   * A tactical order to the party's bots. Tile orders must point at ground the party has seen; an attack order at a
   * foe someone can see. A Collect order goes to the nearest bot unless one is named.
   */
  public issueOrder(
    hero: CoopHero,
    kind: PartyOrderKind,
    opts: { tx?: number; ty?: number; targetId?: string; botId?: string } = {}
  ): boolean {
    if (!isOrderKind(kind)) {
      this.lastRejectReason = 'Unknown order.';
      return false;
    }
    if (hero.dead || hero.downed) {
      this.lastRejectReason = 'You cannot give orders right now.';
      return false;
    }
    const meta = ORDER_META[kind];
    const floor = this.getFloor();
    let x: number | undefined;
    let y: number | undefined;
    let targetId: string | undefined;
    if (meta.target === 'tile') {
      if (opts.tx === undefined || opts.ty === undefined || !inBounds(floor, opts.tx, opts.ty)) {
        this.lastRejectReason = 'Pick a spot for that order.';
        return false;
      }
      if (!getTile(floor, opts.tx, opts.ty)?.explored) {
        this.lastRejectReason = 'Point at ground the party has seen.';
        return false;
      }
      x = opts.tx;
      y = opts.ty;
    } else if (meta.target === 'enemy') {
      const foe = floor.enemies.find(
        (e) =>
          e.hp > 0 &&
          !e.isAlly &&
          (opts.targetId ? e.id === opts.targetId : e.x === opts.tx && e.y === opts.ty) &&
          getTile(floor, e.x, e.y)?.visible
      );
      if (!foe) {
        this.lastRejectReason = 'Pick a foe the party can see.';
        return false;
      }
      targetId = foe.id;
      x = foe.x;
      y = foe.y;
    } else if (kind === 'regroup') {
      x = hero.x;
      y = hero.y;
    }
    const bots = this.getAliveHeroes().filter((h) => h.isBot);
    let botIds: string[] = [];
    if (opts.botId) {
      if (!bots.some((b) => b.id === opts.botId)) {
        this.lastRejectReason = 'That bot cannot take orders right now.';
        return false;
      }
      botIds = [opts.botId];
    } else if (kind === 'collect' && x !== undefined && y !== undefined && bots.length > 0) {
      const tx = x;
      const ty = y;
      botIds = [bots.sort((a, b) => chebyshev(a.x, a.y, tx, ty) - chebyshev(b.x, b.y, tx, ty))[0].id];
    }
    addOrder(this.state, {
      id: `o${this.state.turnId}_${this.allocId()}`,
      kind,
      issuerId: hero.id,
      issuerName: hero.playerName,
      botIds,
      x,
      y,
      targetId,
      depth: this.state.currentDepth,
      issuedTurn: this.state.turnId,
      expiresTurn: this.state.turnId + meta.turns,
    });
    const who = botIds.length === 1 ? this.state.heroes[botIds[0]]?.playerName ?? 'bot' : 'party';
    const what = targetId ? ` → ${floor.enemies.find((e) => e.id === targetId)?.name ?? 'foe'}` : '';
    this.addLog(`📯 ${hero.playerName} → ${who}: ${meta.icon} ${meta.label}${what}`, 'system');
    this.alert(kind === 'help' ? 'help' : 'order', `${hero.playerName}: ${meta.label}${what}`, x ?? hero.x, y ?? hero.y, hero.id);
    this.recordDiagnostic('command', `${hero.playerName} ordered ${kind}`, { actorId: hero.id, accepted: true });
    return true;
  }

  /** Map pings double as quick orders: Danger = avoid, Loot = collect, Gather = regroup there, Help = come to me. */
  public orderFromPing(heroId: string, kind: PingKind, x: number, y: number): boolean {
    const hero = this.state.heroes[heroId];
    if (!hero || hero.isBot || hero.dead || hero.downed || this.state.status !== 'playing') return false;
    if (!this.getAliveHeroes().some((h) => h.isBot && !hostile(this.state, h, hero))) return false;
    const floor = this.getFloor();
    if (!inBounds(floor, x, y) || !getTile(floor, x, y)?.explored) return false;
    let ok = false;
    if (kind === 'danger' || kind === 'chest_trap') ok = this.issueOrder(hero, 'avoid', { tx: x, ty: y });
    else if (kind === 'loot') {
      const hasItem = floor.groundItems.some((g) => g.x === x && g.y === y);
      ok = hasItem ? this.issueOrder(hero, 'collect', { tx: x, ty: y }) : false;
    } else if (kind === 'gather' || kind === 'stack_here') {
      ok = this.issueOrder(hero, 'regroup', {});
      const o = this.state.orders?.[this.state.orders.length - 1];
      if (ok && o && o.kind === 'regroup') {
        o.x = x;
        o.y = y;
      }
    } else if (kind === 'pull_back') {
      ok = this.issueOrder(hero, 'retreat', { tx: x, ty: y });
    } else if (kind === 'help' || kind === 'need_oil') ok = this.issueOrder(hero, 'help', {});
    if (ok) {
      this.bumpRevision();
      this.syncMeta();
    }
    return ok;
  }

  /** Drop orders that are done, impossible or stale (called on every sync). */
  private tickOrders(): void {
    const list = this.state.orders;
    if (!list || list.length === 0) return;
    const floor = this.getFloor();
    const visibleFoe = (x: number, y: number, r: number) =>
      floor.enemies.some((e) => e.hp > 0 && !e.isAlly && getTile(floor, e.x, e.y)?.visible && chebyshev(e.x, e.y, x, y) <= r);
    const keep = list.filter((o) => {
      if (o.depth !== this.state.currentDepth || o.expiresTurn < this.state.turnId) return false;
      const issuer = this.state.heroes[o.issuerId];
      if (!issuer || issuer.dead) return false;
      const bots = (o.botIds.length ? o.botIds.map((id) => this.state.heroes[id]) : this.getAliveHeroes().filter((h) => h.isBot && h.id !== o.issuerId))
        .filter((b): b is CoopHero => Boolean(b) && !b.dead);
      if (bots.length === 0 && o.kind !== 'avoid') return false;
      switch (o.kind) {
        case 'attack':
          return floor.enemies.some((e) => e.id === o.targetId && e.hp > 0);
        case 'collect':
          return (
            floor.groundItems.some((g) => g.x === o.x && g.y === o.y) ||
            Boolean(this.state.partyObjective?.shards.some((sh) => !sh.found && sh.x === o.x && sh.y === o.y))
          );
        case 'retreat':
          return this.state.turnMode === 'combat' || this.state.turnId - o.issuedTurn < 3;
        case 'regroup':
          return !bots.every((b) => chebyshev(b.x, b.y, o.x ?? issuer.x, o.y ?? issuer.y) <= 2);
        case 'help':
          // done once the caller is safe and a bot has reached them
          return issuer.downed || visibleFoe(issuer.x, issuer.y, 4) || !bots.some((b) => chebyshev(b.x, b.y, issuer.x, issuer.y) <= 2);
        default:
          return true;
      }
    });
    if (keep.length !== list.length) this.state.orders = keep;
  }

  /** What a bot says (requests, answers to orders), rate-limited so the log stays readable. */
  private botVoice(bot: CoopHero, decision: { say?: { text: string; kind: PartyAlert['kind'] } }): void {
    const bs = bot.botState;
    if (!decision.say || !bs) return;
    const gap = decision.say.kind === 'order' ? 2 : 40;
    if (this.state.turnId - (bs.lastSayTurn ?? -999) < gap) return;
    bs.lastSayTurn = this.state.turnId;
    this.addLog(`🗨️ ${bot.playerName}: ${decision.say.text}`, 'info');
    if (decision.say.kind !== 'order') this.alert(decision.say.kind, `${bot.playerName}: ${decision.say.text}`, bot.x, bot.y, bot.id);
  }

  /** A bot in a losing fight with no healing calls the other bots over (a short Help! order of its own). */
  private maybeCallForHelp(bot: CoopHero): void {
    if (this.state.turnMode !== 'combat' || bot.hp > bot.maxHp * 0.35) return;
    const others = this.getAliveHeroes().filter((h) => h.isBot && h.id !== bot.id && !hostile(this.state, h, bot));
    if (others.length === 0) return;
    if ((this.state.orders ?? []).some((o) => o.kind === 'help' && o.issuerId === bot.id && o.expiresTurn >= this.state.turnId)) return;
    const heal = bot.inventory.some((i) => i.templateId === 'potion_healing') || bot.dewVial >= 2;
    if (heal) return;
    addOrder(this.state, {
      id: `o${this.state.turnId}_${this.allocId()}`,
      kind: 'help',
      issuerId: bot.id,
      issuerName: bot.playerName,
      botIds: [],
      depth: this.state.currentDepth,
      issuedTurn: this.state.turnId,
      expiresTurn: this.state.turnId + 12,
    });
    this.addLog(`🆘 ${bot.playerName}: I need help over here!`, 'danger');
    this.alert('help', `${bot.playerName} needs help`, bot.x, bot.y, bot.id);
  }

  /**
   * Phase 5 rescue: a revive takes two actions next to the downed ally (progress is lost if the helper steps away),
   * one for a Lampbearer or with a healing draught, which also gets them up with more health.
   */
  private attemptRevive(hero: CoopHero, ally: CoopHero, itemId?: string): number {
    if (hostile(this.state, hero, ally)) {
      // a downed rival: finish them
      if (!isPvp(this.state)) return 0;
      this.heroAttackHero(hero, ally);
      return getHeroAttackDelay(hero);
    }
    const draught = itemId ? hero.inventory.find((i) => i.id === itemId && i.templateId === 'potion_healing') : undefined;
    if (itemId && !draught) {
      this.lastRejectReason = 'That healing draught is gone.';
      return 0;
    }
    this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'help', x: hero.x, y: hero.y, toX: ally.x, toY: ally.y });
    const need = reviveActionsNeeded(hero, Boolean(draught));
    const progress = ally.reviveBy?.heroId === hero.id ? ally.reviveBy.progress + 1 : 1;
    if (progress < need) {
      ally.reviveBy = { heroId: hero.id, progress };
      this.events.emit({ type: 'heal', targetId: ally.id, amount: 0, x: ally.x, y: ally.y });
      this.addLog(`🩹 ${hero.playerName} is getting ${ally.playerName} back on their feet (${progress}/${need})…`, 'info');
      return 1;
    }
    if (draught) this.consumeItem(hero, draught.id, 1);
    const frac = draught ? 0.5 : roleOf(hero) === 'support' ? 0.4 : 0.3;
    this.reviveTeammate(hero, ally, frac);
    return 1;
  }

  private reviveTeammate(helper: CoopHero, ally: CoopHero, frac = 0.35): void {
    ally.downed = false;
    ally.bleedoutTurns = 0;
    ally.reviveBy = undefined;
    ally.hp = Math.max(4, Math.round(ally.maxHp * frac));
    this.scheduler.add(ally.id, this.state.time + 1);
    credit(this.state, helper.id, 'alliesRescued');
    credit(this.state, helper.id, 'healingGiven', ally.hp);
    this.events.emit({ type: 'heal', targetId: ally.id, amount: ally.hp, x: ally.x, y: ally.y });
    const left = 3 - (ally.downsThisFloor ?? 0);
    this.addLog(
      `💖 ${helper.playerName} revived ${ally.playerName}!${left <= 1 ? ` (${left === 1 ? 'one more fall on this floor is fatal' : 'no more falls'})` : ''}`,
      'positive'
    );
  }

  /** If a hero already confirmed stairs readiness and all living connected teammates have now gathered nearby, transition cleanly. */
  private checkPendingStairsTransition(): boolean {
    if (this.state.status !== 'playing' || this.state.turnMode !== 'exploration') return false;
    const floor = this.getFloor();
    const alive = this.getAliveHeroes();
    const waiter = alive.find((h) => {
      if (!h.readyForStairs) return false;
      const c = getTile(floor, h.x, h.y);
      return Boolean(c && (c.type === TileType.StairsDown || c.type === TileType.StairsUp));
    });
    if (!waiter) return false;
    const waiterCell = getTile(floor, waiter.x, waiter.y)!;
    const hunt = this.state.match?.mode === 'hollow_hunt';
    if (waiterCell.type === TileType.StairsDown && floor.depth % 5 === 0 && !floor.bossDefeated && !hunt) return false;
    if (this.strandedDownedAtStairs(waiter).length) return false;
    const allNear = this.stairsParty(waiter).every(
      (h) => h.isBot || !h.connected || h.readyForStairs || chebyshev(h.x, h.y, waiter.x, waiter.y) <= 2
    );
    if (!allNear) return false;
    this.goStairs(waiterCell.type === TileType.StairsDown ? 'down' : 'up', waiter);
    return true;
  }

  /**
   * A hero whose levitation ran out on a chasm island had no way off, and the stairs wait for everyone, so the whole
   * party was stuck. Solo drops to the next floor; a party shares its floor, so here they climb across, at the price
   * of a solo jump (35% of max HP and bleeding), though it never fells them.
   */
  private climbOffIsland(hero: CoopHero, dx: number, dy: number): boolean {
    const floor = this.getFloor();
    if (hasBridgeEscape(floor, hero.x, hero.y)) return false;
    let best: { x: number; y: number; d: number } | null = null;
    for (let y = hero.y - 4; y <= hero.y + 4; y++) {
      for (let x = hero.x - 4; x <= hero.x + 4; x++) {
        const t = getTile(floor, x, y);
        if (!t || !isPassable(t.type, false) || t.type === TileType.Lava || t.fire > 0) continue;
        if (this.getEnemyAt(x, y) || this.getHeroAt(x, y) || !hasBridgeEscape(floor, x, y)) continue;
        // nearest to the tile they reached for, so they come out on the side they chose
        const d = Math.abs(x - (hero.x + 2 * dx)) + Math.abs(y - (hero.y + 2 * dy));
        if (!best || d < best.d) best = { x, y, d };
      }
    }
    if (!best) return false;
    this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: hero.x, fromY: hero.y, toX: best.x, toY: best.y });
    hero.x = best.x;
    hero.y = best.y;
    hero.readyForStairs = false;
    this.addLog(`🧗 ${hero.playerName} climbs down into the chasm and out the far side, battered.`, 'danger');
    const hurt = Math.min(hero.hp - 1, Math.round(hero.maxHp * 0.35));
    if (hurt > 0) this.damageHero(hero, hurt, 'chasm climb');
    if (hero.hp > 1) applyStatus(hero.statuses, 'bleeding', 4, 2, 'chasm climb');
    return true;
  }

  /** Who has to gather at the stairs: the whole party, or (the Hollow Hunt) the hero's own team. */
  private stairsParty(hero: CoopHero): CoopHero[] {
    const alive = this.getAliveHeroes();
    return this.state.match?.mode === 'hollow_hunt' ? alive.filter((h) => teamOf(h) === teamOf(hero)) : alive;
  }

  /** A downed teammate may be carried on the stairs, but cannot be teleported from across the floor. */
  private strandedDownedAtStairs(hero: CoopHero): CoopHero[] {
    return this.state.heroOrder.map((id) => this.state.heroes[id]).filter((other) =>
      Boolean(other && !other.dead && other.downed &&
        (this.state.match?.mode !== 'hollow_hunt' || teamOf(other) === teamOf(hero)) &&
        chebyshev(other.x, other.y, hero.x, hero.y) > 2)
    );
  }

  /** Take the stairs: the party moves here; in the Hollow Hunt the team is handed to the next floor's engine. */
  private goStairs(dir: 'down' | 'up', hero: CoopHero): void {
    const carrying = this.state.heroOrder.map((id) => this.state.heroes[id]).filter((other) =>
      Boolean(other && !other.dead && other.downed &&
        (this.state.match?.mode !== 'hollow_hunt' || teamOf(other) === teamOf(hero)))
    );
    if (carrying.length) this.addLog(`🩹 The party carries ${carrying.map((h) => h.playerName).join(', ')} on the stairs.`, 'system');
    if (this.state.match?.mode === 'hollow_hunt') {
      if (dir === 'down' && !this.pendingDescents.includes(teamOf(hero))) this.pendingDescents.push(teamOf(hero));
      return;
    }
    this.transitionPartyStairs(dir);
  }

  /** The Hollow Hunt: teams that gathered at the stairs down since the last call. */
  public takePendingDescents(): number[] {
    const out = this.pendingDescents;
    this.pendingDescents = [];
    return out;
  }

  /** The Hollow Hunt: hand heroes over to another floor (they leave this engine entirely). */
  public releaseHeroes(ids: string[]): CoopHero[] {
    const out: CoopHero[] = [];
    for (const id of ids) {
      const h = this.state.heroes[id];
      if (!h) continue;
      out.push(h);
      delete this.state.heroes[id];
      delete this.state.intents[id];
      this.state.heroOrder = this.state.heroOrder.filter((x) => x !== id);
      this.scheduler.remove(id);
      this.lastActAt.delete(id);
      this.gateLinger.delete(id);
    }
    if (this.state.heroOrder.length === 0) {
      this.state.intents = {};
      this.state.combatDeadline = null;
      this.state.turnMode = 'exploration';
    }
    this.recomputeAllFOV();
    if (this.state.heroOrder.length) this.updateTurnMode();
    this.bumpRevision();
    this.syncMeta();
    return out;
  }

  /** The Hollow Hunt: heroes arrive down the stairs, briefly hidden in the stairwell's shadow (no stair camping). */
  public admitHeroes(arrivals: CoopHero[]): void {
    const floor = this.getFloor();
    const taken = new Set(this.state.heroOrder.map((id) => this.state.heroes[id]).filter((h) => h && !h.dead).map((h) => h.y * floor.width + h.x));
    const spots = this.pickPartySpawnTiles(floor, floor.entrance.x, floor.entrance.y, arrivals.length + taken.size + 2).filter(
      (p) => !taken.has(p.y * floor.width + p.x)
    );
    arrivals.forEach((h, i) => {
      const sp = spots[i] ?? floor.entrance;
      h.x = sp.x;
      h.y = sp.y;
      h.readyForStairs = false;
      h.stairsChoice = undefined;
      h.deepestFloor = Math.max(h.deepestFloor, floor.depth);
      if (h.isBot) h.botState = createInitialBotState(floor.depth);
      if (!h.dead) {
        h.statuses = [...(h.statuses ?? []).filter((x) => x.kind !== 'invisibility'), { kind: 'invisibility', duration: 3, power: 1, source: 'stairwell shadow' }];
        this.scheduler.add(h.id, this.state.time);
      }
      migratePack(h, floor.depth, this.state.settings.maxDepth);
      this.state.heroes[h.id] = h;
      this.state.heroOrder.push(h.id);
      this.lastActAt.set(h.id, Date.now());
    });
    if (arrivals[0]) {
      this.logScope = [teamOf(arrivals[0])];
      this.addLog(`⬇️ Your party slips down to floor ${floor.depth}, hidden in the stairwell's shadow for a moment.`, 'system');
      this.logScope = null;
    }
    this.recomputeAllFOV();
    this.updateTurnMode();
    this.bumpRevision();
    this.syncMeta();
  }

  /**
   * The Hollow Hunt: a fresh engine for the floor below, built from the same seed (so it is the same dungeon for
   * every team), with nobody in it yet. Floors above are not carried (nobody can go back up).
   */
  public static forkToDepth(src: CoopEngine, depth: number): CoopEngine {
    const e = CoopEngine.fromState(src.exportState());
    e.releaseHeroes([...e.state.heroOrder]);
    const seed = (hashSeed(e.state.settings.seed) ^ hashSeed(`coop-floor-${depth}`)) >>> 0;
    const f = e.buildScaledFloor(depth, seed, e.state.settings.difficulty, e.scaleParty ?? 4, () => e.allocId());
    e.state.floors = { [depth]: f };
    e.state.currentDepth = depth;
    e.state.intents = {};
    e.state.combatDeadline = null;
    e.state.turnMode = 'exploration';
    e.initSchedulerForFloor(f);
    e.recomputeAllFOV();
    e.bumpRevision();
    e.syncMeta();
    return e;
  }

  /** The party's run ends well. Nobody is asked: what they did together on the way down has already decided it. */
  private concludeRun(): void {
    this.state.status = 'victory';
    if (this.state.match || this.state.settings.bossRush) return;
    this.state.ending = endingFor(this.state, this.state.settings.maxDepth, this.state.hasAmulet ? 'return' : 'leave');
    settleEndingFloor(this.getFloor(), this.state.ending);
  }

  /** The Hollow Hunt: the match was decided on another floor — stop here too. */
  public concludeMatch(): void {
    if (this.state.status !== 'playing') return;
    this.state.status = 'victory';
    this.state.intents = {};
    this.state.combatDeadline = null;
    this.state.turnMode = 'exploration';
    this.bumpRevision();
  }

  /** Engine-side plumbing for the Hollow Hunt (spawning the guardian, gates). */
  public huntAllocId(): string {
    return this.allocId();
  }

  private transitionPartyStairs(dir: 'down' | 'up'): void {
    const floor = this.getFloor();
    const partySize = this.state.heroOrder.length;

    if (dir === 'down') {
      if (!floor.branch && floor.depth >= this.state.settings.maxDepth) {
        if (floor.depth % 5 === 0 && !floor.bossDefeated) return;
        this.addLog('🏆 Your party conquered the dungeon!', 'boss');
        this.concludeRun();
        return;
      }
      const voters = this.getAliveHeroes().filter((h) => !h.isBot);
      const onBranch = (h: CoopHero) =>
        h.stairsChoice === 'branch' ||
        (!h.stairsChoice && !!floor.branchStairs && floor.branchStairs.x === h.x && floor.branchStairs.y === h.y);
      const branchVotes = voters.filter(onBranch).length;
      const takeBranch = Boolean(
        !this.state.match &&
        !this.state.settings.bossRush &&
        floor.branchStairs &&
        voters.length > 0 &&
        branchVotes * 2 > voters.length
      );
      if (takeBranch && floor.branchStairs) {
        const b = floor.branchStairs;
        const branchKey = 1000 + floor.depth * 10 + 1;
        for (const h of Object.values(this.state.heroes)) h.stairsChoice = undefined;
        if (!this.state.floors[branchKey]) {
          const bSeed = (hashSeed(this.state.settings.seed) ^ hashSeed(`branch-${b.branchId}-1`)) >>> 0;
          const bf = generateBranchFloor(floor.depth, 1, b.branchId, b.name, bSeed, this.state.settings.difficulty, () => this.allocId(), this.state.settings.maxDepth);
          this.state.floors[branchKey] = this.scaleFloorForParty(bf, bSeed, this.state.settings.difficulty, partySize, () => this.allocId());
        }
        this.enterCoopFloor(branchKey, true, `🌀 The party descends into ${b.name} — Sub-Depth 1/2 (high risk, relic awaits below).`);
        return;
      }
      if (floor.branch?.subFloor === 1) {
        const b = floor.branch;
        const branchKey = 1000 + b.entryDepth * 10 + 2;
        for (const h of Object.values(this.state.heroes)) h.stairsChoice = undefined;
        if (!this.state.floors[branchKey]) {
          const bSeed = (hashSeed(this.state.settings.seed) ^ hashSeed(`branch-${b.branchId}-2`)) >>> 0;
          const bf = generateBranchFloor(b.entryDepth, 2, b.branchId, b.name, bSeed, this.state.settings.difficulty, () => this.allocId(), this.state.settings.maxDepth);
          this.state.floors[branchKey] = this.scaleFloorForParty(bf, bSeed, this.state.settings.difficulty, partySize, () => this.allocId());
        }
        this.enterCoopFloor(branchKey, true, `🌀 The party descends deeper into ${b.name} — Sub-Depth 2/2. A relic pedestal gleams ahead!`);
        return;
      }
      const nextDepth = floor.branch?.subFloor === 2 ? floor.branch.returnDepth : floor.depth + 1;
      // Perilous stairs vote (#2589 item 6): a strict majority of the living humans must stand on the red stairs;
      // bots go with the majority, and a tie takes the calm way
      const onPeril = (h: CoopHero) =>
        h.stairsChoice === 'perilous' ||
        (!h.stairsChoice && !!floor.perilousStairs && floor.perilousStairs.x === h.x && floor.perilousStairs.y === h.y);
      const perilVotes = voters.filter(onPeril).length;
      const perilous = !!floor.perilousStairs && voters.length > 0 && perilVotes * 2 > voters.length;
      if (floor.perilousStairs && voters.length > 1 && perilVotes > 0) {
        this.addLog(
          perilous
            ? `☠️ The party votes ${perilVotes}–${voters.length - perilVotes} for the perilous way down!`
            : `🛡️ The party votes ${voters.length - perilVotes}–${perilVotes} for the calm way down.`,
          'system'
        );
      }
      for (const h of Object.values(this.state.heroes)) h.stairsChoice = undefined;
      this.updateBounty(true);
      this.updateAbyssalContract(true);
      const freshFloor = !this.state.floors[nextDepth];
      let routeLine = '';
      if (!this.state.floors[nextDepth]) {
        const seed = (hashSeed(this.state.settings.seed) ^ hashSeed(`coop-floor-${nextDepth}`)) >>> 0;
        this.state.floors[nextDepth] = this.buildScaledFloor(
          nextDepth,
          seed,
          this.state.settings.difficulty,
          partySize,
          () => this.allocId(),
          perilous
        );
        if (perilous) {
          this.makePerilousFloor(this.state.floors[nextDepth], !floor.regionExit);
          if (!floor.regionExit) this.addLog('☠️ An elite stalks this floor, and a Scroll of Tempering waits at its far end.', 'boss');
        }
        const built = this.state.floors[nextDepth];
        if (floor.regionExit) routeLine = applyRegionRoute(built, perilous, seed, () => this.allocId());
        if (!this.state.match) {
          placeMeeting(built, (this.state.threads ??= newThreads()), this.state.settings.seed, this.state.settings.maxDepth);
          spreadWord(built, this.state.threads!);
          built.descents = descentPreviews(built, (hashSeed(this.state.settings.seed) ^ hashSeed(`coop-floor-${nextDepth + 1}`)) >>> 0, this.state.settings.maxDepth);
        }
        if (this.state.settings.endless && nextDepth > 25) {
          const lead = this.getAliveHeroes()[0] ?? Object.values(this.state.heroes)[0];
          this.state.abyssalContract = rollAbyssalContract(this.state.settings.seed, nextDepth, this.partyBountyHero(), this.state);
          this.addLog(`🌀 ${this.state.abyssalContract.name}: ${this.state.abyssalContract.desc}`, 'boss');
        }
      }
      this.state.spiritSparks = [];
      this.state.currentDepth = nextDepth;
      const nextFloor = this.state.floors[nextDepth];
      const spawns = this.pickPartySpawnTiles(nextFloor, nextFloor.entrance.x, nextFloor.entrance.y, partySize);
      this.state.heroOrder.forEach((hid, idx) => {
        const h = this.state.heroes[hid];
        if (!h.dead) {
          const sp = spawns[idx] ?? nextFloor.entrance;
          h.x = sp.x;
          h.y = sp.y;
          h.readyForStairs = false;
          h.deepestFloor = Math.max(h.deepestFloor, nextDepth);
          if (h.isBot) h.botState = createInitialBotState(nextDepth);
        }
      });
      this.state.intents = {};
      this.state.combatDeadline = null;
      this.initSchedulerForFloor(nextFloor);
      this.recomputeAllFOV();
      const rMeta = REGION_META[getRegionForDepth(nextDepth)];
      this.addLog(`⬇️ The party descended to ${nextDepth > 25 ? `Abyssal ${rMeta.name}` : rMeta.name} — Floor ${nextDepth}.`, nextDepth % 5 === 0 ? 'boss' : 'system');
      for (const hid of this.state.heroOrder) {
        const h = this.state.heroes[hid];
        if (!h.dead) applyFloorPrep(h, nextFloor, (t, tone) => this.addLog(t, tone));
      }
      if (freshFloor) {
        const asks = this.state.match ? null : askFloor(nextFloor, floor.heart?.kind);
        const cue = asks ?? approachCue(nextDepth, this.state.settings.maxDepth);
        if (cue) this.addLog(cue, asks ? 'loot' : 'info');
      }
      if (routeLine) this.addLog(routeLine, 'info');
      const forkLine = describeForks(nextFloor.descents ?? []);
      if (forkLine) this.addLog(forkLine, 'info');
      const call = freshFloor && !this.state.match ? rescueCall(nextFloor, nextFloor.entrance) : null;
      if (call) this.addLog(call, 'danger');
      this.onNewFloor(nextFloor, freshFloor);
      this.recordDiagnostic('stairs', `Party descended to Floor ${nextDepth}`, { accepted: true });
      this.events.emit({ type: 'floor_changed', depth: nextDepth });
      // the first floor of a new region: everyone sees its title (world building, as in solo)
      if (freshFloor && !this.state.match && (getRegionForDepth(nextDepth) !== getRegionForDepth(nextDepth - 1) || (nextDepth > 25 && (nextDepth - 1) % 5 === 0))) {
        this.events.emit({ type: 'region_enter', region: getRegionForDepth(nextDepth), depth: nextDepth, title: `${nextDepth > 25 ? 'Abyssal ' : ''}${rMeta.name} — Floor ${nextDepth}`, subtitle: REGION_ARRIVAL_SUBTITLE[getRegionForDepth(nextDepth)], chapter: true });
      }
    } else {
      if (floor.depth <= 1) {
        if (this.state.hasAmulet && this.state.ascending) {
          this.concludeRun();
          this.addLog('🌟 The party escaped to the surface with the Crown of the Shattered Heart!', 'boss');
        }
        return;
      }
      const prevDepth = floor.depth - 1;
      this.state.currentDepth = prevDepth;
      const prevFloor = this.state.floors[prevDepth];
      const spawns = this.pickPartySpawnTiles(prevFloor, prevFloor.exit.x, prevFloor.exit.y, partySize);
      this.state.heroOrder.forEach((hid, idx) => {
        const h = this.state.heroes[hid];
        if (!h.dead) {
          const sp = spawns[idx] ?? prevFloor.exit;
          h.x = sp.x;
          h.y = sp.y;
          h.readyForStairs = false;
          if (h.isBot) h.botState = createInitialBotState(prevDepth);
        }
      });
      this.state.intents = {};
      this.state.combatDeadline = null;
      this.initSchedulerForFloor(prevFloor);
      this.recomputeAllFOV();
      this.recordDiagnostic('stairs', `Party ascended to Floor ${prevDepth}`, { accepted: true });
      this.events.emit({ type: 'floor_changed', depth: prevDepth });
    }
  }

  private heroAttackEnemy(hero: CoopHero, enemy: Enemy): void {
    const floor = this.getFloor();
    const ward = wardStatus(floor, enemy);
    const pylonShield = Boolean(this.state.match) && enemy.kind === 'ironclad_colossus' && floor.tiles.some((t) => t.type === TileType.PylonActive);
    if (ward || pylonShield) {
      this.events.emit({ type: 'attack', attackerId: hero.id, defenderId: enemy.id, damage: 0, hit: false,
        surprise: false, crit: false, x: enemy.x, y: enemy.y });
      this.addLog(pylonShield ? '⚡ The Ironclad Colossus is supercharged and invulnerable! Destroy the glowing Crystal Pylon first!' : `🛡️ ${hero.playerName}'s blow slides off ${enemy.name}'s ward. Destroy ${ward!.label} first!`, 'boss');
      return;
    }
    const matchSurprise =
      enemy.aiState === 'sleeping' ||
      !enemy.alerted ||
      hasStatus(hero.statuses, 'invisibility') ||
      getTile(floor, enemy.x, enemy.y)?.type === TileType.DoorOpen;
    const surprise = this.state.match ? matchSurprise : willSurpriseAttack(floor, hero, enemy);

    const riposte = !!enemy.riposteReady;
    enemy.riposteReady = false;
    const outcome = resolveHeroAttack(hero, enemy, this.rng, { surprise, noGraze: Boolean(this.state.match), floor });
    if (riposte) this.addLog(`${hero.playerName}: Riposte! Your blow lands in the open.`, 'positive');
    // Co-op Synergy: Flanking Bonus (+20% damage when 2+ teammates are adjacent to the same enemy!)
    const adjacentAllies = this.getAliveHeroes().filter(
      (h) => h.id !== hero.id && !hostile(this.state, hero, h) && chebyshev(h.x, h.y, enemy.x, enemy.y) <= 1
    ).length;
    // Phase 5 synergy: a foe pinned by a teammate (paralysed by a slam or weapon art, rooted, crippled) is an opening
    const flank = adjacentAllies > 0;
    const opening = isPinned(enemy) || riposte;
    const recovery = (enemy.recoveryTurns ?? 0) > 0;
    const pathBonus = this.state.match ? undefined : { flank: flankBonusFor(hero), opening: openingBonusFor(hero) };
    let finalDmg = outcome.hit ? applyTacticalBonus(outcome.damage, flank, opening, pathBonus) : outcome.damage;
    if (outcome.hit && !this.state.match) {
      // #2594: heavy guards turn toward a repeated angle, whoever strikes from it
      const guard = evaluateAdaptiveGuard(enemy, enemy.x - hero.x, enemy.y - hero.y);
      if (guard.multiplier !== 1) {
        finalDmg = guard.state === 'broken' ? Math.max(finalDmg + 1, Math.round(finalDmg * guard.multiplier)) : Math.max(1, Math.round(finalDmg * guard.multiplier));
        this.addLog(guard.state === 'broken' ? `⚔️ ${hero.playerName} finds a new angle and breaks ${enemy.name}'s guard!` : `🛡️ ${enemy.name} has turned its guard to that side.`, guard.state === 'broken' ? 'positive' : 'info');
      }
    }
    if (outcome.hit && !this.state.match) capstoneBlow(hero, enemy, outcome, flank, this.state.turnId);
    if (outcome.hit && !this.state.match && (flank || opening)) {
      tryTempo(hero, this.state.turnId, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
    }
    if (outcome.hit && !this.state.match && (flank || opening || recovery)) {
      awardOpeningCharge(hero, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
    }

    this.events.emit({
      type: 'attack',
      attackerId: hero.id,
      defenderId: enemy.id,
      damage: finalDmg,
      hit: outcome.hit,
      graze: outcome.graze,
      surprise: outcome.surprise,
      crit: outcome.crit || adjacentAllies > 0 || (outcome.hit && opening),
      x: enemy.x,
      y: enemy.y,
    });

    if (outcome.hit) {
      // Cooperative PvE shares the melee subclass effects used by the solo engine.
      if (!this.state.match) {
        if (outcome.vampiricHeal) {
          hero.hp = Math.min(hero.maxHp, hero.hp + outcome.vampiricHeal);
          this.events.emit({ type: 'heal', targetId: hero.id, amount: outcome.vampiricHeal, x: hero.x, y: hero.y });
        }
        if (outcome.shockArc) {
          for (const other of [...floor.enemies]) {
            if (other.id !== enemy.id && other.hp > 0 && chebyshev(other.x, other.y, enemy.x, enemy.y) <= 2) {
              const inWater = getTile(floor, other.x, other.y)?.type === TileType.Water;
              const arcDamage = Math.max(1, Math.round(finalDmg * (inWater ? 0.75 : 0.5)));
              this.damageEnemy(other, arcDamage, hero, false);
            }
          }
          const arced = floor.enemies.filter((o) => o.id === enemy.id || chebyshev(o.x, o.y, enemy.x, enemy.y) <= 2).map((o) => o.id);
          conductShock(this.shockCtx(hero), enemy.x, enemy.y, Math.round(finalDmg * 0.5), arced);
        }
        if (hero.subclass === 'gladiator') {
          hero.comboCount = Math.min(8, hero.comboCount + 1);
          if (hero.comboCount >= 5 && enemy.hp > 0 && !this.state.match) applyStatus(enemy.statuses, 'vulnerable', 2, 1, 'pit fighter');
        }
        if (hero.subclass === 'battlemage' && hero.equipment.weapon?.templateId === 'mages_staff') {
          const staff = hero.equipment.weapon;
          staff.charges = Math.min(staff.maxCharges ?? 4, (staff.charges ?? 0) + 1);
          // Phase 4 spellblade: a dungeon power (PvP keeps the old battlemage)
          const wands = this.state.match ? [] : hero.inventory.filter((i) => i.category === 'wand');
          if (wands.some((w) => w.templateId === 'wand_fireblast') && this.rng.chance(0.25)) applyStatus(enemy.statuses, 'burning', 3, 2, 'spellblade');
          else if (wands.some((w) => w.templateId === 'wand_frost') && this.rng.chance(0.25)) applyStatus(enemy.statuses, 'slow', 3, 1, 'spellblade');
          else if (wands.some((w) => w.templateId === 'wand_corruption') && this.rng.chance(0.25)) applyStatus(enemy.statuses, 'weakness', 4, 1, 'spellblade');
          else if (wands.some((w) => w.templateId === 'wand_regrowth')) hero.shield = Math.min(Math.max(hero.maxShield, 6), hero.shield + 1);
        }
        if (hero.subclass === 'assassin' && outcome.surprise && enemy.hp > 0 && !this.state.match) {
          applyStatus(enemy.statuses, 'bleeding', 3, 2, 'assassin');
        }
        if (hero.subclass === 'warlock' && hasStatus(enemy.statuses, 'weakness')) {
          const siphon = Math.max(1, Math.round(finalDmg * 0.35));
          hero.hp = Math.min(hero.maxHp, hero.hp + siphon);
          addFuel(hero, 15);
          this.events.emit({ type: 'heal', targetId: hero.id, amount: siphon, x: hero.x, y: hero.y });
        }
        if (hero.subclass === 'paladin') hero.shield = Math.min(Math.max(hero.maxShield, 8), hero.shield + 2);
      }
      const landed = this.guard(hero, enemy, finalDmg);
      const comboBonus = this.checkAndTriggerComboAssist(hero, enemy, landed, {
        element:
          hero.equipment.weapon?.enchant === 'blazing'
            ? 'fire'
            : hero.equipment.weapon?.enchant === 'shocking'
              ? 'shock'
              : hero.equipment.weapon?.enchant === 'chilling'
                ? 'frost'
                : 'physical',
      });
      const totalLanded = landed + comboBonus;
      hero.damageDealt += totalLanded;
      this.damageEnemy(enemy, totalLanded, hero, true);
      const tags = [outcome.surprise ? 'surprise!' : '', adjacentAllies > 0 ? 'flank +20%!' : '', opening ? 'opening +30%!' : '', comboBonus > 0 ? `combo +${comboBonus}!` : '']
        .filter(Boolean)
        .join(', ');
      this.addLog(
        `${hero.playerName} hits ${enemy.name} for ${totalLanded}${tags ? ` (${tags})` : ''}.`,
        outcome.surprise || adjacentAllies > 0 || opening || comboBonus > 0 ? 'positive' : 'combat'
      );
      if (!this.state.match) gearOnBlow(this.gearCtx(hero), hero, enemy, { ...outcome, damage: finalDmg });
    } else {
      if (!this.state.match) hero.comboCount = 0;
      this.addLog(`${hero.playerName} missed ${enemy.name}.`, 'info');
    }

    if (enemy.hp > 0) {
      enemy.aiState = 'hunting';
      enemy.targetX = hero.x;
      enemy.targetY = hero.y;
      enemy.alerted = true;
    }
    if (!this.state.match) makeNoise(floor, hero.x, hero.y, blowLoudness(hero.equipment.weapon, outcome.surprise && enemy.hp <= 0, hero), this.events);
  }

  /**
   * #82: Detect and detonate ally status/hazard setups (Wet, Oiled, Staggered/Vulnerable/Sundered/etc.)
   * in co-op, awarding assist credit and emitting a combo_assist event.
   */
  private checkAndTriggerComboAssist(
    attacker: CoopHero,
    enemy: Enemy,
    baseDmg: number,
    opts: { element?: 'fire' | 'shock' | 'frost' | 'physical'; ailmentsOnly?: boolean } = {}
  ): number {
    if (this.state.match || enemy.isAlly || enemy.hp <= 0 || baseDmg <= 0) return 0;
    const floor = this.getFloor();
    const cell = getTile(floor, enemy.x, enemy.y);
    let comboName: string | null = null;
    let bonusDmg = 0;
    let setterId: string | undefined;

    if (!opts.ailmentsOnly && opts.element === 'fire' && (cell?.oil ?? 0) > 0) {
      comboName = 'Blaze Detonation';
      bonusDmg = Math.max(3, Math.round(baseDmg * 0.25));
      if (cell) {
        cell.oil = 0;
        cell.fire = Math.max(cell.fire, 3);
      }
      applyStatus(enemy.statuses, 'burning', 3, 2, attacker.playerName);
    } else if (!opts.ailmentsOnly && opts.element === 'shock' && cell?.type === TileType.Water) {
      comboName = 'Storm Surge';
      bonusDmg = Math.max(3, Math.round(baseDmg * 0.25));
    } else {
      const primeable = new Set(['vulnerable', 'sundered', 'paralysis', 'slow', 'rooted', 'weakness', 'bleeding', 'poison', 'burning']);
      const setup = enemy.statuses.find((s) => primeable.has(s.kind) && s.appliedByHeroId && s.appliedByHeroId !== attacker.id);
      if (setup) {
        setterId = setup.appliedByHeroId;
        setup.appliedByHeroId = undefined; // each ailment laid is set off once
        comboName = setup.kind === 'burning' ? 'Flare Detonation' : 'Combo Assist';
        bonusDmg = Math.max(2, Math.round(baseDmg * 0.15));
      }
    }

    if (!comboName) return 0;
    if (!setterId) {
      const nearbyAlly = this.getAliveHeroes().find(
        (h) => h.id !== attacker.id && chebyshev(h.x, h.y, enemy.x, enemy.y) <= 5
      );
      setterId = nearbyAlly?.id;
    }
    if (setterId) {
      credit(this.state, setterId, 'assists', 1);
    }
    const setterName = setterId ? this.state.heroes[setterId]?.playerName : undefined;
    this.events.emit({
      type: 'combo_assist',
      attackerId: attacker.id,
      setterId: setterId ?? attacker.id,
      enemyId: enemy.id,
      comboName,
      bonusDamage: bonusDmg,
      x: enemy.x,
      y: enemy.y,
    });
    this.addLog(
      `⚡ ${comboName}! ${attacker.playerName} detonates ${setterName ? `${setterName}'s setup` : 'the hazard'} on ${enemy.name} (+${bonusDmg} dmg)!`,
      'positive'
    );
    return bonusDmg;
  }

  private damageEnemy(enemy: Enemy, amount: number, attacker: CoopHero, isMelee: boolean, source = ''): void {
    const floor = this.getFloor();
    // already slain and cleared away: it must not die (and pay) twice
    if (enemy.hp <= 0 && !floor.enemies.includes(enemy)) return;
    // Multi-stage bosses (dungeon runs only): nothing passes a ward, and one blow can't skip the rest of a stage
    if (!this.state.match && amount > 0) {
      amount = bossDamage(floor, enemy, amount, 0.5, isMelee);
      if (amount <= 0) {
        this.events.emit({ type: 'boss_warded', enemyId: enemy.id, x: enemy.x, y: enemy.y });
        return;
      }
    }
    if (enemy.shield && enemy.shield > 0 && amount > 0) {
      const absorbed = Math.min(enemy.shield, amount);
      enemy.shield -= absorbed;
      amount -= absorbed;
      if (amount === 0) {
        this.addLog(`${enemy.name}'s arcane shield absorbs ${absorbed} damage (${enemy.shield} left)!`, 'info');
      }
    }
    if (!enemy.isAlly && amount > 0) {
      const dealt = Math.min(amount, Math.max(0, enemy.hp));
      credit(this.state, attacker.id, 'damageDealt', dealt);
      if (enemy.isBoss) credit(this.state, attacker.id, 'bossDamage', dealt);
    }
    enemy.hp -= amount;
    this.events.emit({ type: 'damage', targetId: enemy.id, amount, source: attacker.playerName, x: enemy.x, y: enemy.y });

    // Match the solo encounter reactions, while reserving every party member's tile for spawns.
    const spawnBeside = (kind: EnemyKind): Enemy | null => {
      const occupied = new Set<number>(Object.values(this.state.heroes).filter((h) => !h.dead).map((h) => h.y * floor.width + h.x));
      for (const e of floor.enemies) if (e.hp > 0) occupied.add(e.y * floor.width + e.x);
      const spot = adjacentOpenTile(floor, enemy.x, enemy.y, occupied);
      if (!spot) return null;
      const spawned = createEnemyFromTemplate(kind, this.allocId(), spot.x, spot.y, this.state.settings.difficulty);
      spawned.aiState = 'hunting';
      spawned.alerted = true;
      floor.enemies.push(spawned);
      this.scheduler.add(spawned.id, this.state.time + 1);
      return spawned;
    };
    if (isMelee && enemy.kind === 'swarm' && enemy.hp >= 6 && (enemy.splitCount ?? 0) < 2) {
      const clone = spawnBeside('swarm');
      if (clone) {
        const halfHp = Math.floor(enemy.hp / 2);
        enemy.hp -= halfHp;
        enemy.splitCount = (enemy.splitCount ?? 0) + 1;
        clone.hp = halfHp;
        clone.maxHp = enemy.maxHp;
        clone.splitCount = enemy.splitCount;
        this.addLog('The Swarm of Flies splits in two!', 'combat');
      }
    }
    if (enemy.kind === 'fetid_rat' && enemy.hp > 0 && this.rng.chance(0.5)) {
      releaseGas(floor, enemy.x, enemy.y, 1, 5);
    }
    if (enemy.eliteAffix === 'volatile' && amount > 0 && enemy.hp > 0) {
      igniteArea(floor, enemy.x, enemy.y, 0);
      this.addLog(`🌋 ${enemy.name} leaks volatile sparks!`, 'danger');
    }
    if (
      !isMelee &&
      enemy.eliteAffix === 'mirror_carapace' &&
      amount > 0 &&
      enemy.hp > 0 &&
      !hasStatus(enemy.statuses, 'paralysis') &&
      (enemy.recoveryTurns ?? 0) <= 0
    ) {
      const reflected = Math.max(1, Math.round(amount * 0.35));
      this.damageHero(attacker, reflected, `${enemy.name} (Mirror-Carapace)`);
      this.addLog(`🪞 ${enemy.name}'s Mirror-Carapace reflects ${reflected} damage back at ${attacker.playerName}!`, 'danger');
    }
    // dungeon runs have staged guardians instead (bossScripts.ts): these two old reactions are the matches' tuning
    if (this.state.match && enemy.kind === 'ironclad_colossus' && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.5 &&
        !floor.tiles.some((t) => t.type === TileType.PylonActive)) {
      const dormant = floor.tiles.find((t) => t.type === TileType.PylonInactive);
      if (dormant) {
        dormant.type = TileType.PylonActive;
        this.addLog('⚡ The Ironclad Colossus enters Supercharged Mode! Shatter the glowing corner Crystal Pylon!', 'boss');
      }
    }
    if (this.state.match && enemy.kind === 'sovereign_auric' && enemy.hp > 0 && floor.enemies.length < 4 && this.rng.chance(0.28)) {
      const ghoul = spawnBeside('dwarf_ghoul');
      if (ghoul) this.addLog(`${enemy.name} summons a ${ghoul.name}!`, 'boss');
    }

    // The Hollow pays nothing, so it can't be farmed (hollow.ts): as in solo
    if (enemy.hp <= 0 && enemy.kind === 'hollow') {
      this.scheduler.remove(enemy.id);
      floor.enemies = floor.enemies.filter((e) => e.id !== enemy.id);
      if (this.state.orders?.some((o) => o.kind === 'attack' && o.targetId === enemy.id)) {
        this.state.orders = this.state.orders.filter((o) => !(o.kind === 'attack' && o.targetId === enemy.id));
      }
      this.events.emit({ type: 'death', actorId: enemy.id, x: enemy.x, y: enemy.y, isHero: false });
      this.addLog(hollowSlain(floor, enemy, attacker, this.state.turnId), 'positive');
      return;
    }

    if (enemy.hp <= 0) {
      this.scheduler.remove(enemy.id);
      floor.enemies = floor.enemies.filter((e) => e.id !== enemy.id);
      attacker.kills++;
      if (!this.state.match) noteKill(this.state.chronicle, enemy.kind);
      if (!enemy.isAlly && !this.state.match) {
        if (attacker.subclass === 'berserker' && attacker.rage >= 10) {
          attacker.shield = Math.min(Math.max(attacker.maxShield, 6), attacker.shield + 2);
        }
        if (attacker.subclass === 'freerunner' && !hasStatus(attacker.statuses, 'haste')) {
          applyStatus(attacker.statuses, 'haste', 2, 1, 'windrunner');
        }
        if (attacker.subclass === 'assassin' && enemy.statuses.some((s) => s.source === 'assassin')) {
          const cloak = attacker.inventory.find((i) => i.templateId === 'cloak_of_shadows');
          if (cloak && cloak.maxCharges && (cloak.charges ?? 0) < cloak.maxCharges) {
            cloak.charges = (cloak.charges ?? 0) + 1;
          }
        }
      }
      if (!enemy.isAlly) credit(this.state, attacker.id, 'kills');
      if (!this.state.match) capstoneKill(attacker, this.state, enemy, source, this.state.turnId, (t, tone) => this.addLog(`${attacker.playerName}: ${t}`, tone));
      // round 2: Grave Salt mends the killer
      const saltHeal = enemy.isAlly || this.state.match ? 0 : Math.min(relicKillHeal(attacker, floor.depth), attacker.maxHp - attacker.hp);
      if (!enemy.isAlly && !attacker.downed) this.gearEvent(attacker, 'kill', { foe: enemy });
      // Emberwake Lantern (legendary): the killer's torch drinks the kill
      const wake = enemy.isAlly || this.state.match ? 0 : emberwakeOil(attacker, floor.depth);
      if (wake > 0) addFuel(attacker, wake);
      if (saltHeal > 0 && !attacker.downed) {
        attacker.hp += saltHeal;
        this.events.emit({ type: 'heal', targetId: attacker.id, amount: saltHeal, x: attacker.x, y: attacker.y });
      }
      // a focused foe is down: the attack order is done
      if (this.state.orders?.some((o) => o.kind === 'attack' && o.targetId === enemy.id)) {
        this.state.orders = this.state.orders.filter((o) => !(o.kind === 'attack' && o.targetId === enemy.id));
      }
      this.events.emit({ type: 'death', actorId: enemy.id, x: enemy.x, y: enemy.y, isHero: false, isBoss: enemy.isBoss });
      leaveCarrion(floor, enemy);
      const panicked = this.state.match ? 0 : breakSwarmMorale(floor, enemy, this.events);
      if (panicked > 0) this.addLog(`🏳️ With ${enemy.name} slain, ${panicked === 1 ? 'a nearby minion panics' : `${panicked} nearby minions scatter in panic`}!`, 'positive');
      // what it carried (phase 4 rival delvers, hexbound guardians) falls where it died
      for (const ci of enemy.carriedItems ?? []) floor.groundItems.push({ x: enemy.x, y: enemy.y, item: ci });
      enemy.carriedItems = [];
      if (!this.state.match && !enemy.isAlly) {
        const drop = (templateId: string, options?: { quantity?: number; level?: number }) => {
          floor.groundItems.push({ x: enemy.x, y: enemy.y, item: createItemFromTemplate(templateId, this.allocId(), options) });
        };
        for (const quantity of foeGold(enemy, { ring: wornRing(attacker, 'ring_wealth'), weapon: attacker.equipment.weapon }, this.rng)) drop('gold', { quantity });
        if (enemy.kind === 'crab' && this.rng.chance(0.4)) drop('mystery_meat');
        else if (enemy.kind === 'swarm' && this.rng.chance(0.25)) drop('potion_healing');
        if (enemy.isElite && !enemy.isBoss && enemy.kind !== 'mimic') {
          const template = this.rng.pick(ELITE_DROPS);
          floor.groundItems.push({
            x: enemy.x,
            y: enemy.y,
            item: rollLoot(createItemFromTemplate(template, this.allocId(), { level: template.startsWith('ring_') || template.startsWith('wand_') ? 1 : 0 }), floor.depth, 'elite', this.state.settings.seed, { lean: attacker, classic: Boolean(this.state.match) }),
          });
          this.addLog(`★ Elite ${enemy.name} dropped bonus treasure!`, 'loot');
        }
      }
      // summoned minions (crystal mites, Auric's court) crumble with their caller, as in solo
      const minions = floor.enemies.filter((e) => e.summonerId === enemy.id);
      if (minions.length) {
        for (const m of minions) {
          this.scheduler.remove(m.id);
          this.events.emit({ type: 'death', actorId: m.id, x: m.x, y: m.y, isHero: false, isBoss: false });
        }
        floor.enemies = floor.enemies.filter((e) => e.summonerId !== enemy.id);
      }

      if (!enemy.isAlly) stat(this.state, attacker.id, 'monstersDefeated');
      const hm = this.state.match;
      if (hm?.mode === 'hollow_hunt' && hm.guardianId === enemy.id) {
        // the guardian falls: the crown drops where it stood
        hm.crown = 'loose';
        hm.relics.push({ id: 'hollow_crown', name: 'Hollow Crown', value: 10, x: enemy.x, y: enemy.y, depth: floor.depth, ultimate: true });
        stat(this.state, attacker.id, 'objectives');
        this.addLog(`👑 ${attacker.playerName} brings down the guardian — the Hollow Crown clatters to the floor!`, 'boss');
      }
      // Share EXP across all alive heroes! (only the killer's team in a competitive match)
      for (const h of this.getAliveHeroes().filter((x) => !hostile(this.state, x, attacker))) {
        if (h.level <= enemy.maxLvl) {
          this.grantHeroXP(h, deductQuietXP(floor, enemy, h, this.enemyXP(floor, enemy)));
        }
      }

      const killLine = questOnKill(floor, enemy);
      if (killLine) this.addLog(`📜 ${killLine}`, 'positive');

      // #26: Undead leave a bone pile unless burned or over lava/chasm
      if ((enemy.kind === 'skeleton' || enemy.kind === 'dwarf_ghoul') && !enemy.isAlly) {
        const dCell = getTile(floor, enemy.x, enemy.y);
        if (dCell && dCell.fire <= 0 && dCell.type !== TileType.Lava && dCell.type !== TileType.Chasm) {
          dCell.bonePile = enemy.kind;
        }
      }

      if (enemy.isBoss && isBossDepth(floor.depth, this.state.settings.maxDepth ?? 25)) {
        floor.bossDefeated = true;
        if (!this.state.match) {
          const cpId = afterBossSlain(this.delveCtx(), enemy);
          if (cpId) {
            this.state.sharedGold += 50;
            this.state.goldFound = (this.state.goldFound ?? this.state.sharedGold) + 50;
          }
        }
        for (const c of floor.tiles) {
          if (c.type === TileType.BossExitLocked) c.type = TileType.DoorOpen;
        }
        this.addLog(`🏆 ${enemy.name} has been defeated! The exit is unsealed!`, 'boss');
        // inventory overhaul: Epic-or-better gear, a bigger pack for everyone, and Mythic Awakening
        if (!this.state.match) {
          floor.groundItems.push({ x: enemy.x, y: enemy.y, item: createItemFromTemplate('gold', this.allocId(), { quantity: bossGold(floor.depth) }) });
          floor.groundItems.push({
            x: enemy.x,
            y: enemy.y,
            item: rollLoot(createItemFromTemplate(bossGearTemplate(floor.depth, attacker, this.state.settings.seed), this.allocId()), floor.depth, 'boss', this.state.settings.seed, { lean: attacker, classic: Boolean(this.state.match) }),
          });
          // Legendary trophy: one for the party, where the guardian fell
          const trophy = bossTrophy(enemy.kind);
          if (trophy) {
            const item = makeLegendary(trophy, this.allocId(), (t, id) => createItemFromTemplate(t, id));
            floor.groundItems.push({ x: enemy.x, y: enemy.y, item });
            this.addLog(`★ ${enemy.name} leaves something behind: ${item.name}.`, 'loot');
          }
          const cap = awakeningCap(Boolean(this.state.settings.endless));
          for (const h of this.getAliveHeroes()) {
            if (expandPack(h) > 0 && !h.isBot) this.addLog(`🎒 ${h.playerName}'s gear bag grows to ${packCapacity(h)} slots.`, 'positive');
            for (const it of awakenItems(h, cap)) this.addLog(`🔥 ${h.playerName}'s ${it.title ?? it.name} awakens! (+${it.awakened}/${cap})`, 'positive');
            if (this.state.settings.endless && floor.depth === 30 && !(h.abyssalRelicBonus ?? 0)) {
              h.abyssalRelicBonus = 1;
              if (!h.isBot) this.addLog(`🏺 The Abyss widens ${h.playerName}'s satchel — 3rd Relic Slot unlocked!`, 'boss');
            }
          }
        }
        // round 2 relics: everyone picks one of three (bots straight away); not in Boss Rush, matches or after the last boss
        if (!this.state.match && !this.state.settings.bossRush && floor.depth < this.state.settings.maxDepth) {
          for (const h of this.getAliveHeroes()) {
            const offer = rollRelicOffer(this.state.settings.seed, floor.depth, h.runRelics ?? [], relicPool(this.state.settings.unlocks?.relics));
            if (!offer.length) continue;
            if (h.isBot) {
              const pick = botRelicPick(offer);
              if (pick) takeRelic(h, pick);
            } else {
              h.relicOffer = offer;
            }
          }
          this.addLog('🏺 Relics stir in the dust: each of you may choose one to carry.', 'loot');
        }
        // Party Boss Rush (#2589 item 6): next draft, or the win after the fifth boss (or endless stages)
        const rush = this.state.rush;
        if (this.state.settings.bossRush && rush && floor.depth === rushDepth(rush.stage)) {
          if (rush.stage >= 4 && !this.state.settings.endlessRush) {
            this.state.status = 'victory';
            this.addLog(`🏆 The party cleared the Boss Rush in ${this.state.turnId} turns!`, 'boss');
          } else {
            this.openRushDrafts(rush.stage + 1);
            this.addLog('🎁 Everyone picks a reward, then the next boss awaits.', 'boss');
          }
        }
      }
    }
  }

  /** Kick (#2589 item 6): the solo shove, for the party. Heavy foes and bosses don't budge. */
  private kickEnemy(hero: CoopHero, enemy: Enemy, dx: number, dy: number): void {
    enemy.aiState = 'hunting';
    enemy.targetX = hero.x;
    enemy.targetY = hero.y;
    enemy.alerted = true;
    if (!this.state.match) crackShell(enemy, { addLog: (t, tone) => this.addLog(t, tone ?? 'info') });
    this.events.emit({ type: 'kick', actorId: hero.id, targetId: enemy.id, x: enemy.x, y: enemy.y, dx, dy });
    this.shove(hero, enemy, dx, dy, hero.playerName, !this.state.match);
  }

  /** The solo shove (actions/shove.ts), for a kick or a heavy throw. */
  private shove(hero: CoopHero, enemy: Enemy, dx: number, dy: number, by: string, talents: boolean): void {
    const floor = this.getFloor();
    shoveFoe({
      floor, hero, heroes: this.getAliveHeroes(), events: this.events, turn: this.state.turnId, by, talents, subclassTalents: this.advancedProgression(),
      log: (t, tone) => this.addLog(t, tone),
      foeAt: (x, y) => this.getEnemyAt(x, y),
      heroAt: (x, y) => Boolean(this.getHeroAt(x, y)),
      hurt: (e, n, source) => this.damageEnemy(e, n, hero, false, source),
      springTrap: (e, x, y) => {
        triggerTrap(floor, x, y, { isHero: false, enemy: e }, hero, this.rng, this.events, this.makeEnvCb(hero));
        if (e.hp <= 0 && floor.enemies.includes(e)) this.damageEnemy(e, 0, hero, false, 'trap');
      },
    }, enemy, dx, dy);
  }

  /** The perilous floor for the party: one elite and a guaranteed upgrade scroll at the far end (#2589 item 6). */
  private makePerilousFloor(floor: DungeonFloor, reward = true): void {
    floor.perilous = true;
    const pool = floor.enemies.filter((e) => !e.isBoss && !e.isElite && !e.isAlly);
    if (pool.length > 0) {
      const e = pool[Math.floor(this.rng.next() * pool.length)];
      applyEliteAffix(e, this.rng.pick(['vampiric', 'explosive', 'swift', 'shielded'] as const));
      e.maxHp = Math.round(e.maxHp * 1.25);
      e.hp = e.maxHp;
    }
    if (!reward) return;
    const far = floor.rooms
      .map((r) => ({ x: Math.floor(r.x + r.w / 2), y: Math.floor(r.y + r.h / 2) }))
      .filter((p) => getTile(floor, p.x, p.y)?.type === TileType.Floor)
      .sort((a, b) => Math.hypot(b.x - floor.entrance.x, b.y - floor.entrance.y) - Math.hypot(a.x - floor.entrance.x, a.y - floor.entrance.y))[0];
    const at = far ?? floor.exit;
    floor.groundItems.push({ x: at.x, y: at.y, item: createItemFromTemplate('scroll_upgrade', this.allocId()) });
  }

  /** Open a Boss Rush draft for every living hero; bots take their first option at once (#2589 item 6). */
  private openRushDrafts(stage: number): void {
    const drafts: Record<string, string[]> = {};
    for (const id of this.state.heroOrder) {
      const h = this.state.heroes[id];
      if (!h || h.dead) continue;
      drafts[id] = rollRushDraftItems(this.rng, stage);
    }
    this.state.rush = { stage, drafts };
    for (const id of this.state.heroOrder) {
      const h = this.state.heroes[id];
      if (h?.isBot && drafts[id]?.length) this.pickRush(h, drafts[id][0]);
    }
  }

  private pickRush(hero: CoopHero, templateId: string): boolean {
    const rush = this.state.rush;
    const draft = rush?.drafts[hero.id];
    if (!rush || !draft || !draft.includes(templateId) || this.state.status !== 'playing') return false;
    const stage = rush.stage;
    const t = ITEM_TEMPLATES[templateId];
    const maxGear = stage >= 5 ? 6 : 3;
    const level = t.category === 'weapon' || t.category === 'armor' || t.category === 'ring' || t.category === 'wand' ? Math.min(maxGear, Math.floor(stage / 2) + 1) : 0;
    const qty = templateId === 'potion_healing' ? 3 : templateId === 'scroll_upgrade' ? 2 : 1;
    const item = createItemFromTemplate(templateId, this.allocId(), { identified: true, level, quantity: qty });
    this.addItemToHero(hero, item);
    if (!this.state.identifiedTemplates.includes(templateId)) this.state.identifiedTemplates.push(templateId);
    rush.drafts[hero.id] = [];
    this.addLog(`🎁 ${hero.playerName} drafted ${item.name}.`, 'loot');
    // everyone picked: level up to the boss, heal, and step onto its floor
    const waiting = this.state.heroOrder.some((id) => (rush.drafts[id]?.length ?? 0) > 0 && !this.state.heroes[id]?.dead);
    if (!waiting) this.advanceRush();
    return true;
  }

  private advanceRush(): void {
    const rush = this.state.rush!;
    const stage = rush.stage;
    const target = Math.min(35, 3 + stage * 4);
    for (const id of this.state.heroOrder) {
      const h = this.state.heroes[id];
      if (!h || h.dead) continue;
      while (h.level < target) {
        h.level++;
        h.maxHp += 5;
        h.attackSkill += 1;
        h.defenseSkill += 1;
        h.expToNext = 5 + h.level * 5;
        h.talentPoints += 1;
      }
      h.downed = false;
      h.hp = h.maxHp;
    }
    const depth = rushDepth(stage);
    const seed = (hashSeed(this.state.settings.seed) ^ hashSeed(`coop-rush-${depth}`)) >>> 0;
    const f = this.buildScaledFloor(depth, seed, this.state.settings.difficulty, this.state.heroOrder.length, () => this.allocId());
    this.state.floors[depth] = f;
    this.state.currentDepth = depth;
    const spawns = this.pickPartySpawnTiles(f, f.entrance.x, f.entrance.y, this.state.heroOrder.length);
    this.state.heroOrder.forEach((hid, idx) => {
      const h = this.state.heroes[hid];
      if (h && !h.dead) {
        const sp = spawns[idx] ?? f.entrance;
        h.x = sp.x;
        h.y = sp.y;
        h.readyForStairs = false;
        h.deepestFloor = Math.max(h.deepestFloor, depth);
        if (h.isBot) h.botState = createInitialBotState(depth);
      }
    });
    this.state.intents = {};
    this.state.combatDeadline = null;
    this.initSchedulerForFloor(f);
    this.recomputeAllFOV();
    this.updateTurnMode();
    this.addLog(`⚔️ Boss Trial ${stage + 1}: ${REGION_META[getRegionForDepth(depth)].name}, Floor ${depth}.`, 'boss');
    this.events.emit({ type: 'floor_changed', depth });
    this.events.emit({ type: 'state_updated' });
  }

  // ───────────────────────── Phase 6: hero versus hero ─────────────────────────

  /** The hero an Enemy stand-in represents, if it is one. */
  private proxyHero(e: Enemy): CoopHero | undefined {
    const id = this.proxies.get(e);
    return id ? this.state.heroes[id] : undefined;
  }

  /** What a hero's strike lands on at (x, y): a monster, or in PvP a standing rival (as an Enemy stand-in). */
  private targetAt(x: number, y: number, attacker: CoopHero): Enemy | undefined {
    const e = this.getEnemyAt(x, y);
    if (e) return e;
    if (!this.state.match || !isPvp(this.state)) return undefined;
    const h = this.getHeroAt(x, y, attacker.id);
    if (!h || h.downed || !hostile(this.state, attacker, h)) return undefined;
    return this.heroProxy(h, attacker);
  }

  /** A teammate a piercing effect passes through, when friendly fire is on. */
  private friendlyFireAt(x: number, y: number, attacker: CoopHero): Enemy | undefined {
    if (!this.state.match || !this.state.settings.comp?.friendlyFire) return undefined;
    const h = this.getHeroAt(x, y, attacker.id);
    if (!h || h.downed || hostile(this.state, attacker, h)) return undefined;
    return this.heroProxy(h, attacker);
  }

  /**
   * An Enemy-shaped view of a rival hero, so every hero attack (melee, throws, wands, weapon arts) resolves against
   * the rival with the same rules: evasion like an enemy's blow against the hero, armour as damage reduction, and the
   * rival's own status list (so a chilling blade or a stun lands on the hero). Surprise only when the rival's team
   * could not see the attacker: an ambush from the dark.
   */
  private heroProxy(def: CoopHero, attacker: CoopHero): Enemy {
    let defense = def.defenseSkill + (def.talents['shadow_step'] ?? 0) * 2 + (def.subclass === 'freerunner' ? 3 : 0);
    const evasion = wornRing(def, 'ring_evasion');
    if (evasion) defense *= 1 + 0.15 * (evasion.level + 1);
    const dr = def.equipment.armor ? getArmorDrRange(def.equipment.armor).max : 0;
    const sawIt = (this.state.match?.seen?.[attacker.id] ?? []).includes(teamOf(def));
    const proxy = {
      id: def.id,
      kind: 'rat',
      name: def.playerName,
      x: def.x,
      y: def.y,
      hp: def.hp,
      maxHp: def.maxHp,
      attackSkill: def.attackSkill,
      defenseSkill: defense,
      minDmg: 1,
      maxDmg: 4,
      dr,
      exp: 0,
      maxLvl: 0,
      moveSpeed: 1,
      attackDelay: 1,
      aiState: 'hunting',
      targetX: attacker.x,
      targetY: attacker.y,
      alerted: sawIt,
      isBoss: false,
      isElite: false,
      statuses: def.statuses,
      pumpedUp: 0,
      oozeCooldown: 0,
      color: def.color,
      scale: 1,
    } as unknown as Enemy;
    this.proxies.set(proxy, def.id);
    return proxy;
  }

  /** Land a hero's hit on whatever it struck (monster or rival). */
  private strikeTarget(attacker: CoopHero, target: Enemy, amount: number, melee: boolean): void {
    const h = this.proxyHero(target);
    if (h) {
      this.pvpDamage(attacker, h, amount, melee);
      return;
    }
    this.damageEnemy(target, this.guard(attacker, target, amount), attacker, melee);
  }

  /**
   * Damage from one hero to another. PvP balance: blows are scaled (PVP_DAMAGE_MULT) and no single blow takes more
   * than PVP_HIT_CAP of the target's max health, so no opening strike decides a duel; shields absorb first.
   */
  private pvpDamage(attacker: CoopHero, def: CoopHero, raw: number, melee: boolean, announce?: (dmg: number) => void): void {
    if (def.dead || def.downed || !this.state.match) return;
    // §10 audit: the Oathkeeper's flat +4 on every swing was +80% damage at low levels (a 95% duel win rate);
    // against rivals it is +2. (Co-op keeps the full bonus.)
    if (melee && attacker.subclass === 'paladin') raw = Math.max(1, raw - PVP_PALADIN_TRIM);
    // two blows a turn (studded gloves) out-damaged every other starting weapon by a third against rivals
    if (melee && (attacker.equipment.weapon?.delayMod ?? 1) < 1) raw *= PVP_FAST_WEAPON_MULT;
    let dmg = Math.max(1, Math.round(raw * PVP_DAMAGE_MULT));
    dmg = Math.min(dmg, Math.ceil(def.maxHp * PVP_HIT_CAP));
    if (def.shield > 0) {
      const b = Math.min(def.shield, dmg);
      def.shield -= b;
      dmg -= b;
    }
    def.pvpHitTurn = this.state.turnId;
    attacker.pvpHitTurn = this.state.turnId;
    this.clampCrowdControl(def);
    if (dmg <= 0) {
      this.addLog(`🛡️ ${def.playerName}'s shield soaks ${attacker.playerName}'s blow.`, 'combat');
      return;
    }
    attacker.damageDealt += dmg;
    announce?.(dmg);
    const rival = hostile(this.state, attacker, def);
    this.pvpAttacker = rival ? attacker : null;
    try {
      this.damageHero(def, dmg, attacker.playerName);
    } finally {
      this.pvpAttacker = null;
    }
    void melee;
  }

  /** Melee (or finishing) blow on a rival hero. */
  private heroAttackHero(hero: CoopHero, def: CoopHero): void {
    if (def.downed) {
      // a downed rival can be finished: it costs your attack, and it is what ends a team's hopes of a revive
      def.downed = false;
      def.hp = 0;
      def.dead = true;
      this.scheduler.remove(def.id);
      this.events.emit({ type: 'attack', attackerId: hero.id, defenderId: def.id, damage: 1, hit: true, surprise: false, crit: true, x: def.x, y: def.y });
      this.events.emit({ type: 'death', actorId: def.id, x: def.x, y: def.y, isHero: true });
      this.addLog(`⚔️ ${hero.playerName} finishes ${def.playerName}!`, 'danger');
      this.eliminate(def, hero);
      this.checkMatchEnd();
      return;
    }
    const proxy = this.heroProxy(def, hero);
    // §10 audit: a rival already trading blows is on guard — vanishing mid-fight repositions you, but the next
    // blow is no guaranteed ambush (shroud → ambush → shroud won 4 duels in 5). Ambushes still open fights.
    const onGuard = def.pvpHitTurn !== undefined && this.state.turnId - def.pvpHitTurn <= PVP_GUARD_TURNS;
    const surprise = !onGuard && (!proxy.alerted || hasStatus(hero.statuses, 'invisibility'));
    const outcome = resolveHeroAttack(hero, proxy, this.rng, { surprise, noGraze: true });
    const flank = this.getAliveHeroes().some(
      (h) => h.id !== hero.id && !hostile(this.state, hero, h) && h.id !== def.id && chebyshev(h.x, h.y, def.x, def.y) <= 1
    );
    const dmg = outcome.hit && flank ? Math.max(outcome.damage + 1, Math.round(outcome.damage * 1.2)) : outcome.damage;
    this.events.emit({
      type: 'attack',
      attackerId: hero.id,
      defenderId: def.id,
      damage: dmg,
      hit: outcome.hit,
      graze: outcome.graze,
      surprise: outcome.surprise,
      crit: outcome.crit || flank,
      x: def.x,
      y: def.y,
    });
    if (!outcome.hit) {
      this.addLog(`${def.playerName} evades ${hero.playerName}'s blow.`, 'info');
      return;
    }
    if (outcome.vampiricHeal) hero.hp = Math.min(hero.maxHp, hero.hp + Math.min(4, outcome.vampiricHeal));
    const tags = [outcome.surprise ? 'ambush!' : '', flank ? 'flank +20%' : ''].filter(Boolean).join(', ');
    this.pvpDamage(hero, def, dmg, true, (landed) =>
      this.addLog(`⚔️ ${hero.playerName} hits ${def.playerName} for ${landed}${tags ? ` (${tags})` : ''}.`, 'combat')
    );
  }

  /** Shove a rival a tile (kick, blast wave): into a wall hurts, into lava burns, into a chasm is a bad fall. */
  private kickHero(hero: CoopHero, def: CoopHero, dx: number, dy: number, how = 'kick'): void {
    const floor = this.getFloor();
    const tx = def.x + dx;
    const ty = def.y + dy;
    const dest = getTile(floor, tx, ty);
    const slam = 3;
    if (how === 'kick') this.events.emit({ type: 'kick', actorId: hero.id, targetId: def.id, x: def.x, y: def.y, dx, dy });
    if (!dest || isSolid(dest.type) || dest.type === TileType.DoorClosed || this.getEnemyAt(tx, ty) || this.getHeroAt(tx, ty)) {
      this.addLog(`${hero.playerName}'s ${how} slams ${def.playerName} into the wall!`, 'combat');
      this.pvpDamage(hero, def, slam, false);
      return;
    }
    const fx = def.x;
    const fy = def.y;
    if (dest.type === TileType.Chasm) {
      // a fall: hurt, dazed for a turn, and back up on the nearest safe edge (no floor below an arena)
      this.addLog(`🕳️ ${hero.playerName}'s ${how} sends ${def.playerName} over the edge!`, 'danger');
      this.pvpDamage(hero, def, Math.round(def.maxHp * 0.35) + 2, false);
      const back = this.pickPartySpawnTiles(floor, fx, fy, 1, def.id)[0];
      if (back && !def.dead) {
        def.x = back.x;
        def.y = back.y;
        this.events.emit({ type: 'actor_moved', actorId: def.id, fromX: fx, fromY: fy, toX: def.x, toY: def.y });
      }
      return;
    }
    def.x = tx;
    def.y = ty;
    def.readyForStairs = false;
    this.events.emit({ type: 'actor_moved', actorId: def.id, fromX: fx, fromY: fy, toX: tx, toY: ty, shoved: true });
    if (dest.type === TileType.Lava) {
      applyStatus(def.statuses, 'burning', 3, 2, 'lava');
      this.addLog(`🔥 ${hero.playerName}'s ${how} shoves ${def.playerName} into the lava!`, 'danger');
      this.pvpDamage(hero, def, slam * 2, false);
    } else if (dest.type === TileType.TrapHidden || dest.type === TileType.TrapRevealed) {
      this.addLog(`${hero.playerName}'s ${how} shoves ${def.playerName} onto a trap!`, 'combat');
      triggerTrap(floor, tx, ty, { isHero: true }, def, this.rng, this.events, this.makeEnvCb(def));
    } else {
      this.addLog(`${hero.playerName}'s ${how} knocks ${def.playerName} back.`, 'combat');
    }
  }

  /**
   * No permanent lockdown in a competitive match: a paralysis or root on a hero lasts at most one turn, and then the
   * hero shrugs off any new one for PVP_CC_IMMUNITY turns.
   */
  private clampCrowdControl(h: CoopHero): void {
    for (const kind of ['paralysis', 'rooted'] as const) {
      const st = h.statuses.find((x) => x.kind === kind) as (StatusEffectLike & { clamped?: boolean }) | undefined;
      if (!st || st.clamped) continue;
      if ((h.ccImmuneUntil ?? -1) >= this.state.turnId) {
        removeStatus(h.statuses, kind);
        continue;
      }
      st.duration = Math.min(st.duration, 1);
      st.clamped = true;
      h.ccImmuneUntil = this.state.turnId + 1 + PVP_CC_IMMUNITY;
    }
  }

  /** Out of the match: spectating from now on. Relics they carried fall where they stood. */
  private eliminate(h: CoopHero, by: CoopHero | null): void {
    const m = this.state.match;
    if (!m || h.eliminated) return;
    if (m.mode === 'relic_rush') h.respawnAt = Math.floor(this.state.time) + RELIC_RESPAWN_TURNS;
    h.eliminated = true;
    h.dead = true;
    h.downed = false;
    h.eliminatedTurn = this.state.turnId;
    this.scheduler.remove(h.id);
    const st = (m.stats[h.id] ??= emptyStats());
    st.survivedTurns = this.state.turnId;
    if (by && hostile(this.state, by, h)) {
      stat(this.state, by.id, 'rivalsDefeated');
      this.addLog(`☠️ ${h.playerName} was defeated by ${by.playerName}.`, 'danger');
    }
    for (const r of m.relics) {
      if (r.carrierId === h.id) {
        r.carrierId = undefined;
        r.x = h.x;
        r.y = h.y;
        r.depth = this.state.currentDepth;
        this.addLog(`💎 ${r.name} falls from ${h.playerName}'s grip.`, 'loot');
      }
    }
    h.relics = [];
    for (const t of m.mode === 'relic_rush' ? [] : m.teams) {
      const here = teamMembers(this.state, t.id);
      if (t.outTurn === null && here.length > 0 && !teamStanding(this.state, t.id) && !here.some((x) => x.downed)) {
        t.outTurn = this.state.turnId;
        m.outOrder.push(t.id);
      }
    }
  }

  /**
   * Decide the match once (guarded by match.winnerTeam): the last team standing wins; at the turn limit, the most
   * points (rivals defeated, health left). A downed team with nobody standing to revive it is out.
   */
  private checkMatchEnd(): void {
    const m = this.state.match;
    if (!m || m.winnerTeam !== null || this.state.status !== 'playing') return;
    // downed heroes with no standing teammate cannot be saved: they fall
    for (const t of m.teams) {
      if (teamStanding(this.state, t.id)) continue;
      for (const h of teamMembers(this.state, t.id)) {
        if (h.downed) {
          h.downed = false;
          h.dead = true;
          this.eliminate(h, null);
        }
      }
    }
    for (const t of m.mode === 'relic_rush' ? [] : m.teams) {
      // (a team with nobody on this floor is not out — the Hollow Hunt spreads teams over floor engines)
      if (t.outTurn === null && teamMembers(this.state, t.id).length > 0 && !teamStanding(this.state, t.id)) {
        t.outTurn = this.state.turnId;
        m.outOrder.push(t.id);
      }
    }
    if (m.mode === 'hollow_hunt') return; // HuntEngine settles the hunt across floors
    if (m.mode === 'relic_rush') {
      // every relic carried out: nothing left to fight over
      if (m.relics.length && m.relics.every((r) => r.extracted)) return this.endRelicRush('Every relic has been carried out.');
      if (m.turnLimit > 0 && this.state.turnId >= m.turnLimit) return this.endRelicRush('Time! The gates seal.');
      return;
    }
    const standing = m.teams.filter((t) => t.outTurn === null);
    if (isPvp(this.state) && (m.mode === 'crucible' || m.mode === 'last_flame')) {
      if (standing.length === 1) return this.endMatch(standing[0].id, `${this.teamLabel(standing[0].id)} is the last standing.`);
      if (standing.length === 0) return this.endMatch(-1, 'Everyone fell at once — a draw.');
    }
    if (m.turnLimit > 0 && this.state.turnId >= m.turnLimit) {
      const scored = m.teams.map((t) => ({ t, pts: this.teamPoints(t.id) })).sort((a, b) => b.pts - a.pts);
      const top = scored[0];
      const tie = scored.length > 1 && scored[1].pts === top.pts;
      return this.endMatch(tie ? -1 : top.t.id, tie ? 'Time! Dead even — a draw.' : `Time! ${this.teamLabel(top.t.id)} leads on points.`);
    }
  }

  /** Relic Rush: the team that carried out the most value wins; a tie goes to more relics out, then it is a draw. */
  private endRelicRush(why: string): void {
    const m = this.state.match!;
    const out = (t: number) => m.relics.filter((r) => r.extracted && r.extractedBy === t);
    const ranked = [...m.teams].sort((a, b) => b.score - a.score || out(b.id).length - out(a.id).length);
    const [a, b] = ranked;
    if (b && a.score === b.score && out(a.id).length === out(b.id).length) {
      return this.endMatch(-1, `${why} Level on treasure (${a.score}) — a draw.`);
    }
    if (a.score === 0) return this.endMatch(-1, `${why} Nobody carried a relic out — a draw.`);
    this.endMatch(a.id, `${why} ${this.teamLabel(a.id)} carried out the most treasure (${a.score}).`);
  }

  /** Relic Rush: what a hero carries (relics), and its total value. */
  private carriedValue(heroId: string): number {
    return (this.state.match?.relics ?? []).filter((r) => r.carrierId === heroId).reduce((s, r) => s + r.value, 0);
  }

  /** Relic Rush: a step onto a relic picks it up; onto an open gate, carries everything out. */
  private relicStep(hero: CoopHero): void {
    const m = this.state.match;
    if (!m || m.winnerTeam !== null || hero.dead || hero.downed) return;
    const depth = this.state.currentDepth;
    const team = teamOf(hero);
    for (const r of m.relics) {
      if (r.extracted || r.carrierId || r.depth !== depth || r.x !== hero.x || r.y !== hero.y) continue;
      r.carrierId = hero.id;
      hero.relics = [...(hero.relics ?? []), r.id];
      const st = (m.stats[hero.id] ??= emptyStats());
      st.relicsFound++;
      const glowing = this.carriedValue(hero.id) >= RELIC_GLOW_VALUE;
      if (r.ultimate) {
        m.crown = 'carried';
        if (m.extracts.some((g) => !g.open)) {
          for (const g of m.extracts) g.open = true;
          this.addLog(`👑 ${hero.playerName} lifts the ${r.name}! It blazes for all to see — and the escape gates grind open.`, 'boss');
        } else this.addLog(`👑 ${hero.playerName} takes up the ${r.name}!`, 'boss');
        continue;
      }
      if (glowing) {
        // a big prize lights its bearer up for everyone — that is public by design
        this.addLog(`✨ ${hero.playerName} lifts the ${r.name} (${r.value}) — it blazes; every team can see them now!`, 'loot');
      } else {
        this.logScope = this.watchersOf(hero);
        this.addLog(`💎 ${hero.playerName} picks up an ${r.name} (${r.value}).`, 'loot');
        this.logScope = null;
      }
    }
    const gate = m.extracts.find((g) => g.depth === depth && g.x === hero.x && g.y === hero.y);
    const carried = m.relics.filter((r) => r.carrierId === hero.id);
    if (!gate || !carried.length) return;
    if (!gate.open) {
      this.logScope = [team];
      this.addLog(m.mode === 'hollow_hunt' ? '🚪 The gate stays sealed until the crown is lifted.' : `🚪 The gate is still sealed — it opens on turn ${GATE_OPEN_TURN}.`, 'info');
      this.logScope = null;
      return;
    }
    if (m.mode === 'hollow_hunt') {
      const crown = carried.find((r) => r.ultimate);
      if (!crown) return;
      crown.extracted = true;
      crown.extractedBy = team;
      crown.carrierId = undefined;
      hero.relics = [];
      m.crown = 'out';
      const st = (m.stats[hero.id] ??= emptyStats());
      st.relicValueExtracted += crown.value;
      st.objectives += 3;
      const t = m.teams.find((x) => x.id === team);
      if (t) t.score += 1000;
      this.endMatch(team, `${this.teamLabel(team)} escaped with the ${crown.name}!`);
      return;
    }
    const value = carried.reduce((s, r) => s + r.value, 0);
    for (const r of carried) {
      r.extracted = true;
      r.extractedBy = team;
      r.carrierId = undefined;
      r.x = gate.x;
      r.y = gate.y;
    }
    hero.relics = [];
    const t = m.teams.find((x) => x.id === team);
    if (t) t.score += value;
    const st = (m.stats[hero.id] ??= emptyStats());
    st.relicValueExtracted += value;
    st.objectives += carried.length;
    this.addLog(`💎 ${hero.playerName} carries out ${carried.length} relic${carried.length > 1 ? 's' : ''} (+${value}) — ${this.teamLabel(team)}: ${t?.score ?? value}.`, 'boss');
    this.recomputeAllFOV();
    this.checkMatchEnd();
  }

  /** Relic Rush, once per world turn: gates open, the fallen walk back in, idlers at a gate burn, the dark sends waves. */
  private tickRelicRush(worldTurn: number): void {
    const m = this.state.match!;
    const floor = this.getFloor();
    if (worldTurn >= GATE_OPEN_TURN && m.extracts.some((g) => !g.open)) {
      for (const g of m.extracts) g.open = true;
      this.addLog('🚪 The extraction gates grind open — carry your relics out!', 'boss');
    }
    // the fallen return at their team's start, empty-handed
    for (const id of this.state.heroOrder) {
      const h = this.state.heroes[id];
      if (!h?.eliminated || h.respawnAt === undefined || worldTurn < h.respawnAt) continue;
      const sp = m.spawns?.[teamOf(h)] ?? floor.entrance;
      const spot = this.pickPartySpawnTiles(floor, sp.x, sp.y, 1, h.id)[0] ?? sp;
      h.x = spot.x;
      h.y = spot.y;
      h.dead = false;
      h.downed = false;
      h.eliminated = false;
      h.respawnAt = undefined;
      h.hp = Math.ceil(h.maxHp * 0.6);
      h.statuses = [];
      h.bleedoutTurns = 0;
      this.scheduler.add(h.id, this.state.time);
      this.lastActAt.set(h.id, Date.now());
      this.logScope = [teamOf(h)];
      this.addLog(`🕯️ ${h.playerName} stumbles back in at your start.`, 'positive');
      this.logScope = null;
    }
    // gate wards: no camping an exit empty-handed
    for (const id of this.state.heroOrder) {
      const h = this.state.heroes[id];
      if (!h || h.dead || h.downed) continue;
      const atGate = m.extracts.some((g) => g.open && g.depth === this.state.currentDepth && chebyshev(g.x, g.y, h.x, h.y) <= 1);
      const n = atGate && this.carriedValue(h.id) === 0 ? (this.gateLinger.get(h.id) ?? 0) + 1 : 0;
      this.gateLinger.set(h.id, n);
      if (n === GATE_LINGER_TURNS - 1) {
        this.logScope = [teamOf(h)];
        this.addLog(`⚠️ The gate's wards stir around ${h.playerName} — move on or be burned.`, 'danger');
        this.logScope = null;
      } else if (n >= GATE_LINGER_TURNS && h.hp > 1) {
        // the wards sap but never kill: they are there to move campers on, not to finish fights
        h.hp = Math.max(1, h.hp - 2);
        this.events.emit({ type: 'damage', targetId: h.id, amount: 2, source: 'gate wards', x: h.x, y: h.y } as SimEvent);
      }
    }
    // escalation: foes pour in from the dark, a little deadlier each time
    if (worldTurn > 0 && worldTurn % RELIC_WAVE_EVERY === 0) {
      m.waves = (m.waves ?? 0) + 1;
      const tiers: EnemyKind[][] = [['rat', 'gnoll', 'crab'], ['gnoll', 'fetid_rat', 'slime'], ['skeleton', 'thief', 'gnoll'], ['skeleton', 'prison_guard', 'thief']];
      const kinds = tiers[Math.min(tiers.length - 1, m.waves - 1)];
      const heroesUp = this.getAliveHeroes();
      const spots: { x: number; y: number }[] = [];
      for (let y = 1; y < floor.height - 1; y++) {
        for (let x = 1; x < floor.width - 1; x++) {
          const t = floor.tiles[y * floor.width + x];
          if (t.type !== TileType.Floor || t.roomId <= 0 || t.visible) continue;
          if (heroesUp.some((h) => chebyshev(h.x, h.y, x, y) < 8)) continue;
          if (Object.values(m.spawns ?? {}).some((s) => chebyshev(s.x, s.y, x, y) < 7)) continue;
          if (floor.enemies.some((e) => e.x === x && e.y === y)) continue;
          spots.push({ x, y });
        }
      }
      const n = Math.min(spots.length, m.teams.length + m.waves);
      for (let i = 0; i < n; i++) {
        const at = spots.splice(this.rng.int(0, spots.length - 1), 1)[0];
        const e = createEnemyFromTemplate(kinds[this.rng.int(0, kinds.length - 1)], this.allocId(), at.x, at.y, this.state.settings.difficulty);
        e.aiState = 'hunting';
        floor.enemies.push(e);
        this.scheduler.add(e.id, this.state.time + 0.5);
      }
      if (n) this.addLog(`🌒 The dark stirs — ${n} foes pour into the halls (wave ${m.waves}).`, 'danger');
    }
  }

  /**
   * The Last Flame (spec §5): warnings, then the ring shrinks; what the dark takes (items, chests) is gone, foes
   * born of it come in at its edge, a little deadlier each step; anyone standing in it is bitten, more each turn.
   */
  private tickLastFlame(worldTurn: number): void {
    const m = this.state.match!;
    const fl = m.flame!;
    const floor = this.getFloor();
    const dist = floor.flameDist;
    if (!dist) return;
    const W = floor.width;
    if (fl.warnAt !== null && worldTurn >= fl.warnAt && fl.step < fl.radii.length) {
      const to = fl.radii[fl.step];
      const w = warnTurns(fl.radius, to);
      fl.next = to;
      fl.shrinkAt = worldTurn + w;
      fl.warnAt = null;
      this.addLog(
        to < 0
          ? `🕯️ The last flame gutters — in ${w} turns it goes out, and the dark takes everything. Finish it!`
          : to <= FLAME_MIN_RADIUS
            ? `⚠️ The dark closes on the hearth: in ${w} turns only ${to <= 0 ? 'the hearth itself' : 'the hearth room'} stays lit.`
            : `⚠️ The dark is coming: in ${w} turns the outer halls go dark (red on your map). Head for the hearth!`,
        'danger'
      );
    }
    if (fl.shrinkAt !== null && worldTurn >= fl.shrinkAt && fl.next !== null) {
      fl.radius = fl.next;
      fl.step++;
      fl.next = null;
      fl.shrinkAt = null;
      fl.warnAt = fl.step < fl.radii.length ? worldTurn + (fl.radius > FLAME_MIN_RADIUS ? FLAME_HOLD : Math.ceil(FLAME_HOLD / 2)) : null;
      const dark = (x: number, y: number) => !inLight(fl, dist[y * W + x]);
      // what the dark takes is gone: the light is where the supplies are
      const lostItems = floor.groundItems.filter((g) => dark(g.x, g.y)).length + floor.chests.filter((c) => dark(c.x, c.y)).length;
      floor.groundItems = floor.groundItems.filter((g) => !dark(g.x, g.y));
      floor.chests = floor.chests.filter((c) => !dark(c.x, c.y));
      // the dark's own come in at its edge, deadlier each step
      let born = 0;
      if (fl.radius >= 2) {
        const tiers: EnemyKind[][] = [['rat', 'gnoll', 'crab'], ['gnoll', 'fetid_rat', 'slime'], ['skeleton', 'thief', 'gnoll'], ['skeleton', 'prison_guard', 'thief']];
        const kinds = tiers[Math.min(tiers.length - 1, Math.floor(fl.step / 2))];
        const heroesUp = this.getAliveHeroes();
        const spots: { x: number; y: number }[] = [];
        for (let i = 0; i < dist.length; i++) {
          const d = dist[i];
          if (d < fl.radius - 3 || d > fl.radius || floor.tiles[i].type !== TileType.Floor || floor.tiles[i].visible) continue;
          const x = i % W;
          const y = (i - x) / W;
          if (heroesUp.some((h) => chebyshev(h.x, h.y, x, y) < 5) || floor.enemies.some((e) => e.x === x && e.y === y)) continue;
          spots.push({ x, y });
        }
        const n = Math.min(spots.length, m.teams.filter((t) => t.outTurn === null).length + Math.floor(fl.step / 2));
        for (let i = 0; i < n; i++) {
          const at = spots.splice(this.rng.int(0, spots.length - 1), 1)[0];
          const e = createEnemyFromTemplate(kinds[this.rng.int(0, kinds.length - 1)], this.allocId(), at.x, at.y, this.state.settings.difficulty);
          e.aiState = 'hunting';
          floor.enemies.push(e);
          this.scheduler.add(e.id, this.state.time + 0.5);
          born++;
        }
      }
      this.addLog(
        fl.radius < 0
          ? '🌑 The last flame goes out. Only the strongest will see it lit again.'
          : `🌑 The dark swallows the outer halls${lostItems ? ` and ${lostItems} cache${lostItems === 1 ? '' : 's'} with them` : ''}${born ? `; ${born} things crawl out of it` : ''}.`,
        'danger'
      );
    }
    // the bite of the dark
    for (const id of this.state.heroOrder) {
      const h = this.state.heroes[id];
      if (!h || h.dead || h.downed) continue;
      if (inLight(fl, dist[h.y * W + h.x])) {
        h.darkTurns = 0;
        continue;
      }
      h.darkTurns = (h.darkTurns ?? 0) + 1;
      if (h.darkTurns === 1 && fl.radius >= 0) {
        this.logScope = [teamOf(h)];
        this.addLog(`🌑 The dark bites ${h.playerName} — get back into the light!`, 'danger');
        this.logScope = null;
      }
      this.damageHero(h, darkBite(h.darkTurns), 'the dark');
    }
    this.checkMatchEnd();
  }

  /** Points for the turn-limit decision: rivals defeated (100 each) plus health still standing (percent). */
  private teamPoints(team: number): number {
    const m = this.state.match!;
    let pts = 0;
    for (const h of teamMembers(this.state, team)) {
      pts += (m.stats[h.id]?.rivalsDefeated ?? 0) * 100;
      if (!h.dead) pts += Math.round((Math.max(0, h.hp) / h.maxHp) * 100);
    }
    return pts;
  }

  private teamLabel(team: number): string {
    const m = this.state.match;
    const t = m?.teams.find((x) => x.id === team);
    if (t?.name) return `Team ${t.name}`;
    const members = teamMembers(this.state, team).map((h) => h.playerName);
    return members.join(' & ') || `Team ${team + 1}`;
  }

  private endMatch(winner: number, reason: string): void {
    const m = this.state.match!;
    if (m.winnerTeam !== null) return;
    m.winnerTeam = winner;
    m.endedTurn = this.state.turnId;
    m.endReason = reason;
    // (Relic Rush keeps its score: the treasure carried out)
    if (m.mode !== 'relic_rush') for (const t of m.teams) t.score = this.teamPoints(t.id);
    for (const h of Object.values(this.state.heroes)) {
      const st = (m.stats[h.id] ??= emptyStats());
      if (!h.eliminated) st.survivedTurns = this.state.turnId;
    }
    this.state.status = 'victory';
    this.state.intents = {};
    this.state.combatDeadline = null;
    this.state.turnMode = 'exploration';
    this.logScope = null;
    this.addLog(`🏆 ${reason}`, 'boss');
  }

  /** Context for element reactions (elements.ts): the caster can jolt themself; teammates are spared. */
  private shockCtx(caster: CoopHero): ShockCtx {
    return {
      floor: this.getFloor(),
      heroes: [caster],
      events: this.events,
      damageHero: (h, amount, source) => this.damageHero(h as CoopHero, amount, source),
      damageEnemy: (e, amount, source) => this.damageEnemy(e, amount, caster, false, source),
      addLog: (text, tone) => this.addLog(text, tone ?? 'info'),
    };
  }

  private damageHero(hero: CoopHero, amount: number, source: string, attackerId?: string): void {
    if (amount <= 0 || hero.dead || hero.downed) return;
    if (this.state.match) {
      if (this.state.match.winnerTeam !== null) return;
      if (source !== 'the dark') stat(this.state, hero.id, 'damageTaken', Math.min(amount, hero.hp));
      if (this.pvpAttacker) {
        stat(this.state, hero.id, 'damageFromRivals', Math.min(amount, hero.hp));
        stat(this.state, this.pvpAttacker.id, 'damageToRivals', Math.min(amount, hero.hp));
      }
    }
    if (!this.state.match) amount = softened(hero, amount, source, Boolean(attackerId));
    if (!this.state.match && tryEmberHeart(hero, this.state.currentDepth, amount)) {
      amount = hero.hp - 1;
      this.addLog(`🔥 ${hero.playerName}'s Ember Heart flares and holds them up (-${EMBERHEART_COST} oil).`, 'positive');
    }
    hero.hp = Math.max(0, hero.hp - amount);
    hero.damageTaken += amount;
    if (!this.state.match && /trap/i.test(source)) {
      credit(this.state, hero.id, 'trapDamageTaken', amount);
    }
    const sourceAudience = this.pvpAttacker && this.state.match
      ? actorSightings(this.state, this.getFloor(), this.pvpAttacker.id) : undefined;
    this.events.emit({ type: 'damage', targetId: hero.id, amount, source, x: hero.x, y: hero.y, color: '#ef4444', sourceAudience });
    trySecondWind(hero, this.state.currentDepth, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone));
    this.gearEvent(hero, 'hurt', { damage: amount });
    const duelLine = questOnHeroHit(this.getFloor(), source, attackerId);
    if (duelLine) this.addLog(`📜 ${duelLine}`, 'danger');

    if (hero.hp > 0 && hero.hp <= hero.maxHp * 0.3 && hero.hp + amount > hero.maxHp * 0.3) {
      this.alert('danger', `${hero.playerName} is badly hurt (${hero.hp}/${hero.maxHp})`, hero.x, hero.y, hero.id);
    }
    if (hero.hp <= 0) {
      // Phase 5 rescue rules: each fall on a floor bleeds out faster, and the fourth is fatal
      const downs = (hero.downsThisFloor ?? 0) + 1;
      const bleed = bleedoutFor(downs);
      credit(this.state, hero.id, 'timesDowned');
      // competitive: you go down only if the mode allows revives and a teammate is still standing to reach you
      const compOut =
        Boolean(this.state.match) &&
        (this.state.settings.comp?.revive !== 'downed' ||
          !this.getAliveHeroes().some((h) => h.id !== hero.id && teamOf(h) === teamOf(hero)));
      if (this.state.settings.hardcore || this.state.heroOrder.length === 1 || bleed === 0 || compOut) {
        hero.dead = true;
        hero.downsThisFloor = downs;
        this.scheduler.remove(hero.id);
        this.events.emit({ type: 'death', actorId: hero.id, x: hero.x, y: hero.y, isHero: true });
        this.addLog(
          bleed === 0 && !this.state.settings.hardcore
            ? `💀 ${hero.playerName} fell once too often on this floor — slain by ${source}!`
            : `💀 ${hero.playerName} was slain by ${source}!`,
          'danger'
        );
      } else {
        hero.downed = true;
        hero.downsThisFloor = downs;
        hero.bleedoutTurns = bleed;
        hero.reviveBy = undefined;
        this.scheduler.remove(hero.id);
        this.addLog(`🩹 ${hero.playerName} is DOWNED (${hero.bleedoutTurns} turns to revive${downs > 1 ? `, fall ${downs} of 3 this floor` : ''})!`, 'danger');
        this.alert('downed', `${hero.playerName} is down — ${bleed} turns to reach them`, hero.x, hero.y, hero.id);
      }

      if (this.state.match) {
        if (hero.dead) this.eliminate(hero, this.pvpAttacker);
        this.checkMatchEnd();
      } else if (this.getAliveHeroes().length === 0) {
        // Check party wipe
        this.state.status = 'dead';
        this.state.causeOfDeath = `Party defeated by ${source} on Floor ${this.state.currentDepth}`;
        this.addLog('💀 The entire party has fallen...', 'danger');
      }
    }
  }

  private advanceEnemiesAndWorld(opts: { actingHeroIds?: Set<string>; worldStep?: number } = {}): void {
    const floor = this.getFloor();
    const alive = this.getAliveHeroes();
    if (alive.length === 0) return;

    let targetTime: number;
    if (this.state.turnMode === 'exploration' && this.state.match) {
      // Phase 6: no hero is dragged forward (that would rob an idle rival of turns); the world keeps to the slowest
      // hero, and fair pacing stops anyone running more than PACE_SLACK turns ahead
      let minHeroTime = Infinity;
      for (const h of alive) minHeroTime = Math.min(minHeroTime, this.scheduler.getNextTime(h.id));
      targetTime = minHeroTime;
    } else if (this.state.turnMode === 'exploration') {
      // Single authoritative world clock in exploration: advance by step cost and sync idle heroes
      // so an idle teammate never freezes enemy/environment time or causes a combat-entry burst!
      const step = Math.max(0.5, Math.min(2, opts.worldStep ?? 1));
      targetTime = Math.round((this.state.time + step) * 10000) / 10000;
      for (const h of alive) {
        if (this.scheduler.getNextTime(h.id) < targetTime) {
          this.scheduler.add(h.id, targetTime);
        }
      }
    } else {
      // The fight keeps its own time: a teammate across the map has no turn in it, so the world must not wait for
      // theirs (it used to, and foes, poison and fire all stopped until someone walked back). They keep up instead.
      const fighting = this.state.match ? [] : alive.filter((h) => this.isHeroInLocalEncounter(h));
      targetTime = Math.min(...(fighting.length ? fighting : alive).map((h) => this.scheduler.getNextTime(h.id)));
      if (fighting.length) for (const h of alive) if (this.scheduler.getNextTime(h.id) < targetTime) this.scheduler.add(h.id, targetTime);
    }

    const prevInt = Math.floor(this.state.time);
    let safety = 0;

    while (this.state.status === 'playing' && safety < 250) {
      safety++;
      const next = this.scheduler.peekNext();
      if (!next || next.nextTime > targetTime + 1e-6) break;
      if (this.state.heroes[next.actorId]) break;

      this.state.time = next.nextTime;
      const enemy = floor.enemies.find((e) => e.id === next.actorId);
      if (!enemy || enemy.hp <= 0) {
        this.scheduler.remove(next.actorId);
        continue;
      }

      // Target nearest alive hero (a Vanguard next to the foe draws it, phase 5)
      const targetHero = this.enemyTarget(enemy);
      if (!targetHero) break;

      const stTick = tickStatuses(enemy.statuses, getTile(floor, enemy.x, enemy.y)?.type === TileType.Water, 1);
      if (stTick.damage > 0) {
        this.damageEnemy(enemy, stTick.damage, targetHero, false, stTick.damageSource);
        if (enemy.hp <= 0) continue;
      }

      const fromX = enemy.x;
      const fromY = enemy.y;
      const competitive = Boolean(this.state.match);
      const bystanders: MoveBystander[] = competitive
        ? []
        : this.getAliveHeroes()
            .filter((h) => h.id !== targetHero.id && !h.downed)
            .map((h) => ({ hero: h, hurt: (amt: number, src: string) => this.damageHero(h, this.vanguardGuard(h, enemy, amt), src, src === enemy.name ? enemy.id : undefined) }));
      const countBefore = floor.enemies.length;
      const res = runEnemyTurn(enemy, floor, targetHero, this.rng, this.events, this.makeEnvCb(targetHero, enemy), {
        noGraze: competitive,
        competitive,
        bystanders,
        allocId: () => this.allocId(),
        // ties go to whoever's id sorts first, so a hero due at the same moment may move after the boss
        readyIn: (id) => this.scheduler.getNextTime(id) - this.state.time + 0.01,
        run: () => this.state,
      });
      // Foes the AI summoned or revived this turn join the turn order
      if (floor.enemies.length !== countBefore) {
        for (const e of floor.enemies) {
          if (e.hp > 0 && !this.scheduler.has(e.id)) this.scheduler.add(e.id, this.state.time + 1);
        }
      }
      // The shared AI only steers around the hero it targets; a foe whose target changed could walk onto another
      // hero's tile (a downed one, say). It can't share a tile: it stays where it was.
      if ((enemy.x !== fromX || enemy.y !== fromY) && enemy.hp > 0 && this.getHeroAt(enemy.x, enemy.y)) {
        const toX = enemy.x;
        const toY = enemy.y;
        enemy.x = fromX;
        enemy.y = fromY;
        this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: toX, fromY: toY, toX: fromX, toY: fromY });
      }
      this.scheduler.spend(enemy.id, res.timeSpent);
    }

    this.state.time = Math.max(this.state.time, targetTime);
    const newInt = Math.floor(this.state.time);
    const fullTurns = Math.max(0, newInt - prevInt);

    for (let t = 0; t < fullTurns && this.state.status === 'playing'; t++) {
      this.tickPartyAndEnvironment(prevInt + t + 1, opts.actingHeroIds);
    }
  }

  private tickPartyAndEnvironment(worldTurn: number, actingHeroIds?: Set<string>): void {
    const floor = this.getFloor();
    if (this.advancedProgression()) checkSleepers(floor);
    if (this.state.match?.mode === 'relic_rush' && this.state.match.winnerTeam === null) this.tickRelicRush(worldTurn);
    if (this.state.match?.flame && this.state.match.winnerTeam === null) this.tickLastFlame(worldTurn);
    let omenHeard = false;
    for (const hid of this.state.heroOrder) {
      const h = this.state.heroes[hid];
      if (!h || h.dead) continue;
      if (h.downed) {
        // foes standing over a downed hero hasten the end: guard them, or get them up fast
        const menace = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, h.x, h.y) <= 1).length;
        h.bleedoutTurns -= 1 + Math.min(2, menace);
        const helper = h.reviveBy ? this.state.heroes[h.reviveBy.heroId] : undefined;
        if (h.reviveBy && (!helper || helper.dead || helper.downed || chebyshev(helper.x, helper.y, h.x, h.y) > 1)) h.reviveBy = undefined;
        if (h.bleedoutTurns <= 0) {
          h.downed = false;
          h.dead = true;
          this.addLog(`💀 ${h.playerName} bled out...`, 'danger');
          if (this.state.match) {
            this.eliminate(h, null);
            this.checkMatchEnd();
          } else if (this.getAliveHeroes().length === 0) {
            this.state.status = 'dead';
            this.state.causeOfDeath = `Party fell on Floor ${this.state.currentDepth}`;
          }
        }
        continue;
      }

      const inWater = getTile(floor, h.x, h.y)?.type === TileType.Water;
      const tick = tickStatuses(h.statuses, inWater, 1);
      if (tick.heal > 0) h.hp = Math.min(h.maxHp, h.hp + tick.heal);
      if (tick.damage > 0) this.damageHero(h, tick.damage, tick.damageSource);
      if (h.downed || h.dead) continue;

      // Only tick the torch and hunger for heroes who acted during exploration (prevents starving an idle human in
      // menus), and always tick them during combat or full-party world ticks.
      // (the torch, phase 2: competitive matches don't burn oil — their torch is a lit/doused switch)
      const shouldTickHunger = !this.state.match && (!actingHeroIds || actingHeroIds.has(h.id));
      if (shouldTickHunger) {
        const fuelBefore = h.torchFuel ?? 0;
        const warn = burnTorch(h);
        const burned = Math.max(0, fuelBefore - (h.torchFuel ?? 0));
        if (burned > 0) credit(this.state, h.id, 'torchOilUsed', Math.round(burned));
        if (warn === 'low') this.addLog(`🕯️ ${h.playerName}'s torch is burning low.`, 'info');
        else if (warn === 'dim') this.addLog(`⚠️ ${h.playerName}'s torch sputters — refuel soon!`, 'danger');
        else if (warn === 'dying') this.addLog(`⚠️ ${h.playerName}'s torch is nearly out.`, 'danger');
        else if (warn === 'ember') this.addLog(`🧰 ${h.playerName}'s torch dies, and the Pilgrim's Ember Box relights it!`, 'positive');
        else if (warn === 'gutter') {
          this.addLog(`⚠️ ${h.playerName}'s torch gutters out! Their wounds stop mending in the dark.`, 'danger');
          this.recomputeAllFOV();
        }
        // Omens in the dark (darkOmens.ts): one per world turn for the party, heard by a human player
        if (!omenHeard && !h.isBot) {
          const omen = hearOmen(floor, h, worldTurn, h.playerName);
          if (omen) {
            omenHeard = true;
            this.addLog(omen.text, 'danger');
            this.events.emit({ type: 'distant_sound', x: omen.x, y: omen.y, kind: omen.kind });
          }
        }
        // Sanity and what comes of it (actions/darkness.ts). Bots carry on regardless: they keep their torches lit.
        if (!h.isBot) {
          tickDarkness(this.hollowCtx(worldTurn), h, h.playerName);
          // one mind keeps the party's count of dark turns: whoever leads it
          if (this.state.chronicle && h === this.getAliveHeroes().find((o) => !o.isBot)) tickChronicle(this.state.chronicle, h, floor);
        }
        tickGear(this.gearCtx(h), h);
        tickArtifactBreath(h);
        if ((h.sporeTurns ?? 0) > 0) h.sporeTurns = (h.sporeTurns ?? 0) - 1;
        // the coloured oils ran in solo only: here Lumen never burned down, and the others did nothing
        tickColouredOils(h, floor, (text, tone) => this.addLog(`${h.playerName}: ${text}`, tone ?? 'info'));
        // Hunger (core/hunger.ts): the only need that costs health, and it never kills
        const hungerWarn = tickHunger(h);
        if (hungerWarn) {
          const w = hungerWarningText(hungerWarn, h.playerName);
          this.addLog(w.text, w.tone);
        }
      }
      const hasChalice = Boolean(workingArtifact(h, 'artifact_chalice'));
      const regenRing = wornRing(h, 'ring_regeneration');
      const baseRegen = hasChalice ? 4 : regenRing ? Math.max(3, 10 - 2 * (regenRing.level + 1)) : 10;
      // Starving bites 1 HP every STARVING_BITE_EVERY (20) turns, never below 1 HP; a guttered torch costs no health (no regen, though)
      if (!this.state.match && starvationBites(h, worldTurn)) {
        this.damageHero(h, 1, 'starvation');
      } else if (!isGuttering(h) && !hungerBlocksRegen(h) && h.hp < h.maxHp && worldTurn % regenEveryFor(h, baseRegen) === 0) {
        mendTick(floor, h, this.state.match || this.state.settings.bossRush ? null : this.state.settings.difficulty);
      }
      // phase 3 Beacon: a bright torch mends its bearer and allies within 3 tiles every 8 turns
      if (!this.state.match && beaconTick(h, worldTurn)) {
        for (const o of this.getAliveHeroes()) {
          if (o.hp < o.maxHp && !o.downed && chebyshev(o.x, o.y, h.x, h.y) <= 3) mendTick(floor, o, this.state.settings.bossRush ? null : this.state.settings.difficulty);
        }
      }

      // Auto-identify worn rings after 15 turns (#2579 item 5)
      for (const ring of wearRings(h)) this.addLog(`${h.playerName} realizes they are wearing ${this.getDisplayName(ring)}!`, 'positive');

      tickRelics(h);
      // Vanguard Aegis Sigil shield recharge
      if (h.equipment.armor?.hasSeal && h.shield < h.maxShield) {
        h.shieldRegenAccum += hungerRechargeMult(h);
        // §10 audit: the Vanguard's defensive identity barely registered in a duel at 1 per 12 turns
        if (h.shieldRegenAccum >= (isPvp(this.state) ? PVP_SEAL_REGEN : sealRegenEveryFor(h, 12, effectiveStance(h) === 'bright'))) {
          h.shieldRegenAccum = 0;
          h.shield = Math.min(h.maxShield, h.shield + sigilKnits(h, Boolean(this.state.match)));
        }
      }

      // Passive recharge for Wands, Rune Rod, Smokeweave Mantle, Ember Psalter, and Bladedancer Weapon Charges
      const rechargeable = chargeable(h);
      const energyRing = wornRing(h, 'ring_energy');
      // Arcane Surge: +25% recharge per rank, as in solo (co-op left it out)
      const attuned = this.state.match ? null : attunedWands(h);
      for (const rItem of rechargeable) {
        settleArcaneSurge(h, rItem);
        if (attuned && rItem.category === 'wand' && !isTrinket(rItem) && !attuned.includes(rItem)) continue; // attunement.ts
        if (!exoticGathers(h, rItem)) continue;
        const rechargeSpeed = (energyRing ? 1 + 0.3 * (energyRing.level + 1) : 1.0) *
          (1 + (benefitsFromArcaneSurge(rItem) ? (h.talents['arcane_surge'] ?? 0) : 0) * 0.25) * artifactWandRechargeMult(h, rItem) *
          (benefitsFromArcaneSurge(rItem) ? relicWandRechargeMult(h) : 1);
        if ((rItem.charges ?? 0) < (rItem.maxCharges ?? 0)) {
          rItem.chargeAccum = (rItem.chargeAccum ?? 0) + rechargeSpeed;
          const rate = artifactRechargeTurns(rItem.templateId) ?? EXOTIC_RECHARGE[rItem.templateId] ?? (rItem.templateId === 'mages_staff' ? 8 : rItem.templateId === 'cloak_of_shadows' ? 9 : 12);
          if (rItem.chargeAccum >= rate) {
            rItem.chargeAccum = 0;
            rItem.charges = (rItem.charges ?? 0) + 1;
          }
        }
      }
      if (h.weaponCharges < h.maxWeaponCharges) {
        h.weaponChargeAccum += hungerRechargeMult(h);
        const rate = h.subclass === 'champion' ? 6 : h.heroClass === 'duelist' ? 8 : 10;
        if (h.weaponChargeAccum >= rate) {
          h.weaponChargeAccum = 0;
          h.weaponCharges += 1;
        }
      }
    }

    if (!this.state.match && floor.enemies.some((e) => e.kind === 'hollow')) sweepHollows(this.hollowCtx(worldTurn));
    const alive = this.getAliveHeroes();
    if (this.state.match) floor.plainSenses = true; // a match saved by an older build
    tickEcosystem(floor, alive, this.state.turnId);
    if (!this.state.match) {
      tickSetPieces(floor, alive, (t, tone) => this.addLog(t, tone));
      // wind, blackout floors and footprints: solo had them, and a party walked the same floors without
      tickWind(alive, floor, worldTurn, (t, tone) => this.addLog(t, tone ?? 'info'));
      tickBlackout(floor, worldTurn, (t, tone) => this.addLog(t, tone ?? 'info'));
      fadeTrails(floor);
      const works: WorksCtx = { floor, heroes: alive, acted: actingHeroIds, events: this.events, log: (t, tone) => this.addLog(t, tone) };
      tickDisturbances(works);
      tickWorks(works, (x, y) => isLit(floor, x, y));
    }
    // flares and candles burned for ever here
    tickFlares(floor);
    tickPuddles(floor);
    const lead = alive[0];
    if (lead) {
      const flashed = tickEnvironment(floor, lead, this.rng, this.events, this.makeEnvCb(lead));
      igniteBurningBarrels(this.barrelCtx(lead));
      if (flashed.length) {
        for (let i = 1; i < alive.length; i++) {
          const mate = alive[i];
          if (!mate.dead && !mate.downed && flashed.some((p) => p.x === mate.x && p.y === mate.y)) this.damageHero(mate, flashDamage(floor.depth), 'gas flash');
        }
      }
      // Apply tile hazards (fire, lava, toxic gas) to all OTHER living party members too!
      for (let i = 1; i < alive.length && this.state.status === 'playing'; i++) {
        const mate = alive[i];
        if (mate.dead || mate.downed) continue;
        const cell = getTile(floor, mate.x, mate.y);
        if (!cell) continue;
        const hasBrimstone = mate.equipment.armor?.glyph === 'brimstone';
        const fireproof = getArmorTrait(mate.equipment.armor) === 'fireproof';
        const isLev = hasStatus(mate.statuses, 'levitation');
        if (cell.fire > 0) {
          if (hasBrimstone) {
            mate.shield = Math.min(Math.max(mate.maxShield, 6), mate.shield + 1);
          } else if (!fireproof && !hasStatus(mate.statuses, 'burning')) {
            applyStatus(mate.statuses, 'burning', 4, 2, 'fire');
            this.events.emit({ type: 'status_applied', targetId: mate.id, kind: 'burning', x: mate.x, y: mate.y });
          }
        }
        if (cell.type === TileType.Lava && !isLev && !hasBrimstone) {
          const lavaDmg = Math.max(3, Math.round(floor.depth * 0.35));
          this.damageHero(mate, fireproof ? Math.ceil(lavaDmg / 2) : lavaDmg, 'molten lava');
          if (!fireproof && !hasStatus(mate.statuses, 'burning')) {
            applyStatus(mate.statuses, 'burning', 4, 2, 'lava');
          }
        }
        if (cell.toxicGas > 0.8 && !hasStatus(mate.statuses, 'magic_immunity')) {
          const dmg = Math.max(1, Math.round(1 + floor.depth * 0.4));
          this.damageHero(mate, dmg, 'toxic gas');
        }
      }
    }
  }

  /** A page belongs to everyone on the run, and to the journal of each of them. */
  private readPage(loreId: string, x: number, y: number): void {
    const itemName = readLorePage({
      state: this.state, known: [], readers: () => this.state.match ? [] : this.getAliveHeroes(), journal: (id) => this.events.emit({ type: 'lore_found', loreId: id }), log: (t, tone) => this.addLog(t, tone),
    }, loreId);
    this.events.emit({ type: 'item_pickup', x, y, itemName });
  }

  private enemyXP(floor: DungeonFloor, enemy: Enemy): number {
    return floor.modifier === 'swarm' ? Math.round(enemy.exp * 1.25) : enemy.exp;
  }

  private grantHeroXP(hero: CoopHero, amount: number): void {
    awardXP(hero, amount, () => {
      if (!hero.isBot && !hero.pendingLevelUpChoices?.length) {
        hero.pendingLevelUpChoices = talentDraft(hero, this.rng, this.advancedProgression());
      }
      this.events.emit({ type: 'level_up', level: hero.level, x: hero.x, y: hero.y, actorId: hero.id, statsText: '+5 HP  +1 ATK  +1 DEF' });
      this.addLog(`${hero.playerName} reached Level ${hero.level}!`, 'positive');
    });
  }

  private claimQuietFind(picker: CoopHero, itemId: string): void {
    if (!this.advancedProgression()) return;
    const floor = this.getFloor();
    const recipients = this.getAliveHeroes();
    claimQuietXP(floor, itemId, picker, recipients, (enemy) => this.enemyXP(floor, enemy), (hero, amount) => {
      this.addLog(`Quiet find: ${hero.playerName} gains ${amount} XP.`, 'positive');
      this.grantHeroXP(hero, amount);
    });
  }

  private pickupItemsAt(hero: CoopHero, x: number, y: number): void {
    const floor = this.getFloor();
    if (this.state.match?.mode === 'relic_rush' || this.state.match?.mode === 'hollow_hunt') this.relicStep(hero);
    this.collectShard(hero, x, y);
    if (floor.branch?.subFloor === 2 && !floor.branch.relicClaimed && floor.branch.relicPos?.x === x && floor.branch.relicPos?.y === y) {
      this.claimBranchRelic();
    }
    const rem = [];
    for (const gi of floor.groundItems) {
      if (gi.x === x && gi.y === y && !gi.cached) {
        if (gi.item.category === 'gold') {
          gi.item.quantity = foragedGold(hero, gi.item.quantity);
          const hoard = isHoard(gi.item.quantity, floor.depth);
          this.gainGold(gi.item.quantity);
          this.events.emit({ type: 'item_pickup', x, y, itemName: `${gi.item.quantity} gold`, gold: gi.item.quantity, ...(hoard ? { hoard } : {}) });
          this.addLog(`${hoard ? '💰 A hoard! ' : ''}${hero.playerName} collected ${gi.item.quantity}g (shared: ${this.state.sharedGold}g).`, 'loot');
        } else if (gi.item.templateId === 'iron_key') {
          this.state.sharedKeys[floor.depth] = (this.state.sharedKeys[floor.depth] ?? 0) + gi.item.quantity;
          this.addLog(`${hero.playerName} picked up an Iron Key (shared).`, 'loot');
        } else if (gi.item.templateId === 'lore_page' && gi.item.loreId) {
          this.readPage(gi.item.loreId, x, y);
        } else {
          let recipient = hero;
          let nextLootIndex: number | null = null;
          if (this.state.settings.lootMode === 'round_robin') {
            const alive = this.getAliveHeroes();
            if (alive.length > 0) {
              const start = this.state.lootRoundRobinIdx % alive.length;
              const pickerIndex = alive.findIndex((candidate) => candidate.id === hero.id);
              if (pickerIndex >= 0) nextLootIndex = this.state.lootRoundRobinIdx + ((pickerIndex - start + alive.length) % alive.length) + 1;
              // round robin skips a teammate whose pack is full
              for (let k = 0; k < alive.length; k++) {
                const cand = alive[(start + k) % alive.length];
                if (canFit(cand, gi.item)) {
                  recipient = cand;
                  nextLootIndex = this.state.lootRoundRobinIdx + k + 1;
                  break;
                }
              }
            }
          }
          if (gi.item.templateId !== PACK_STRAP && autoSalvageMatches(recipient, gi.item, this.evalCtx)) {
            const gold = salvageValue(gi.item);
            this.state.sharedGold += gold;
            const mats = !this.state.match ? grantSalvageMaterials(recipient, gi.item) : { scrap: 0, arcaneDust: 0 };
            const matText = [mats.scrap ? `+${mats.scrap} Scrap` : '', mats.arcaneDust ? `+${mats.arcaneDust} Dust` : ''].filter(Boolean).join(', ');
            if (nextLootIndex !== null) this.state.lootRoundRobinIdx = nextLootIndex;
            this.addLog(`♻️ ${recipient.playerName} auto-salvaged ${this.getDisplayName(gi.item)} (+${gold}g shared${matText ? `, ${matText}` : ''}).`, 'loot');
            continue;
          }
          // bots clear their own suggested junk when the pack fills, then give up the least useful thing for an important find
          if (recipient.isBot && !canFit(recipient, gi.item)) {
            const junk = junkIds(recipient, this.evalCtx);
            if (junk.length) {
              const res = salvageItems(recipient, junk);
              if (res.ok) this.state.sharedGold += res.value.gold;
            }
            if (!canFit(recipient, gi.item) && isImportantPickup(recipient, gi.item, this.evalCtx)) {
              const spare = leastUseful(recipient, this.evalCtx);
              const res = spare ? salvageItems(recipient, [spare.id]) : null;
              if (res?.ok) this.state.sharedGold += res.value.gold;
            }
          }
          const took = this.addItemToHero(recipient, gi.item, false);
          if (took.kind === 'part') {
            rem.push(gi);
            if (nextLootIndex !== null) this.state.lootRoundRobinIdx = nextLootIndex;
            this.claimQuietFind(hero, gi.item.id);
            this.tookPart(recipient, gi.item, took.taken);
            continue;
          }
          if (took.kind === 'full') {
            rem.push(gi);
            if (!recipient.isBot) {
              this.events.emit({ type: 'pack_full', x, y, itemId: gi.item.id, itemName: gi.item.name });
              this.addLog(`🎒 ${recipient.playerName} has no room for ${gi.item.name}: it stays on the floor.`, 'info');
            }
            continue;
          }
          if (nextLootIndex !== null) this.state.lootRoundRobinIdx = nextLootIndex;
          if (gi.item.questId && floor.questNpc && (questKind(floor.questNpc) === 'fetch' || questKind(floor.questNpc) === 'gather')) {
            const line = questOnStep(floor, recipient.x, recipient.y, recipient.inventory);
            if (line) this.addLog(`📜 ${recipient.playerName}: ${line}`, 'positive');
          }
          this.events.emit({ type: 'item_pickup', x, y, itemName: gi.item.name, rarity: hasRarity(gi.item) ? rarityRank(itemRarity(gi.item)) : 0 });
          this.addLog(`${recipient.playerName} received ${gi.item.name}.`, 'loot');
          if (hasRarity(gi.item) && rarityRank(itemRarity(gi.item)) >= 2) noteFind(this.state.chronicle, gi.item.name);
          if (gi.item.templateId === 'amulet_of_yendor') {
            this.state.hasAmulet = true;
            this.concludeRun();
            this.addLog(`🏆 ${recipient.playerName} claimed the Crown of the Shattered Heart! VICTORY!`, 'boss');
          }
        }
      } else {
        rem.push(gi);
      }
    }
    const prize = floor.sleepers?.quiet?.prize;
    if (prize && floor.groundItems.some((g) => g.item.id === prize) && !rem.some((g) => g.item.id === prize)) {
      this.claimQuietFind(hero, prize);
    }
    floor.groundItems = rem;
  }

  /**
   * Phase 5: who a foe goes for. The nearest hero, except that a Vanguard standing next to the foe challenges it:
   * it turns on the Vanguard instead of a softer teammate beside it.
   */
  private enemyTarget(enemy: Enemy): CoopHero | null {
    const nearest = this.nearestAliveHero(enemy.x, enemy.y);
    if (!nearest || roleOf(nearest) === 'vanguard') return nearest;
    if (chebyshev(enemy.x, enemy.y, nearest.x, nearest.y) > 1) return nearest;
    const vanguard = this.getAliveHeroes().find(
      (h) => h.id !== nearest.id && roleOf(h) === 'vanguard' && chebyshev(h.x, h.y, enemy.x, enemy.y) <= 1
    );
    return vanguard ?? nearest;
  }

  /**
   * Phase 5: a Vanguard beside a teammate takes a quarter off a foe's blow on them (not on itself), and that is
   * credited to the Vanguard as damage prevented.
   */
  private vanguardGuard(target: CoopHero, attacker: Enemy, amount: number): number {
    if (amount <= 1 || chebyshev(attacker.x, attacker.y, target.x, target.y) > 1) return amount;
    const guardian = this.getAliveHeroes().find(
      (h) => h.id !== target.id && !hostile(this.state, h, target) && roleOf(h) === 'vanguard' && chebyshev(h.x, h.y, target.x, target.y) <= 1
    );
    if (!guardian) return amount;
    const reduced = Math.max(1, Math.round(amount * 0.75));
    credit(this.state, guardian.id, 'damagePrevented', amount - reduced);
    return reduced;
  }

  private nearestAliveHero(x: number, y: number): CoopHero | null {
    const alive = this.getAliveHeroes();
    if (alive.length === 0) return null;
    let best = alive[0];
    let bestD = chebyshev(x, y, best.x, best.y);
    for (let i = 1; i < alive.length; i++) {
      const d = chebyshev(x, y, alive[i].x, alive[i].y);
      if (d < bestD) {
        bestD = d;
        best = alive[i];
      }
    }
    return best;
  }

  private getEnemyAt(x: number, y: number): Enemy | undefined {
    return this.getFloor().enemies.find((e) => e.hp > 0 && e.x === x && e.y === y);
  }

  private getHeroAt(x: number, y: number, ignoreId?: string): CoopHero | undefined {
    for (const hid of this.state.heroOrder) {
      if (hid === ignoreId) continue;
      const h = this.state.heroes[hid];
      if (h && !h.dead && h.x === x && h.y === y) return h;
    }
    return undefined;
  }

  /** Backpack add (inventoryRules.addToPack): rewards are never refused; floor pickups pass force = false. */
  private addItemToHero(hero: CoopHero, item: Item, force = true): AddResult {
    const res = addToPack(hero, item, force);
    if (res.kind === 'strap') this.addLog(strapLine(hero, res.slots, `${hero.playerName}'s`), 'positive');
    return res;
  }

  /** A pouch took some of a pile and the rest stays on the floor. */
  private tookPart(hero: CoopHero, item: Item, taken: number): void {
    this.events.emit({ type: 'item_pickup', x: hero.x, y: hero.y, itemName: item.name, rarity: 0 });
    this.addLog(`${hero.playerName} picked up ${this.getDisplayName(item)} x${taken}; the other ${item.quantity} stay${item.quantity === 1 ? 's' : ''} on the floor.`, 'loot');
  }

  private get evalCtx(): EvalContext {
    return { known: (i) => i.identified || this.state.identifiedTemplates.includes(i.templateId) };
  }

  private consumeItem(hero: CoopHero, itemId: string, qty: number): void {
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return;
    hero.inventory[idx].quantity -= qty;
    if (hero.inventory[idx].quantity <= 0) {
      hero.inventory.splice(idx, 1);
      hero.quickslots = hero.quickslots.map((id) => id === itemId ? null : id);
    }
  }

  private artCtx(hero: CoopHero): ArtCtx {
    return {
      floor: this.getFloor(),
      hero,
      rng: this.rng,
      events: this.events,
      log: (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone),
      enemyAt: (x, y) => this.targetAt(x, y, hero),
      hit: (target, n) => this.strikeTarget(hero, target, n, true),
      reject: (why) => {
        this.lastRejectReason = why;
      },
      pvp: !!this.state.match,
      allies: this.state.match ? undefined : this.getAliveHeroes().filter((h) => h.id !== hero.id && !hostile(this.state, hero, h)),
    };
  }

  /** The party as one hero for bounty checks: damage taken and kills summed over everyone. */
  private partyBountyHero(): Hero {
    const all = Object.values(this.state.heroes);
    const lead = all[0];
    return { ...lead, damageTaken: all.reduce((n, h) => n + h.damageTaken, 0), kills: all.reduce((n, h) => n + h.kills, 0) };
  }

  /** Arriving on a new floor: the pity timer and the party bounty (shared with solo). */
  private onNewFloor(floor: DungeonFloor, fresh: boolean): void {
    // Phase 5: orders and fall counts belong to a floor; everyone standing gets credit for reaching it
    this.state.orders = [];
    for (const h of Object.values(this.state.heroes)) {
      h.downsThisFloor = 0;
      if (!h.dead) contributionOf(this.state, h.id).floorsReached = Math.max(contributionOf(this.state, h.id).floorsReached, floor.depth);
    }
    if (fresh && floor.depth === 5 && !floor.branch && this.advancedProgression() && this.state.settings.maxDepth === 5 && !this.state.settings.endless) {
      for (const h of this.getAliveHeroes()) {
        if (h.isBot && !h.expeditionUpgrade) {
          h.expeditionUpgrade = { choice: torchFuel(h) >= EXPEDITION_OIL_COST ? 'shield' : 'light', used: false };
        }
      }
      this.addLog('Choose an expedition upgrade before the guardian.', 'positive');
    }
    if (fresh) this.rollPartyObjective(floor);
    else if (this.state.partyObjective && this.state.partyObjective.depth !== floor.depth) this.state.partyObjective = null;
    if (fresh && !this.state.settings.bossRush) {
      this.state.pityDry = applyPity(floor, this.state.pityDry ?? 0, this.state.settings.maxDepth, this.rng, () => this.allocId());
      if (floor.pityHint) this.addLog('✨ Something valuable glints somewhere on this floor...', 'loot');
    }
    if (this.state.settings.bossRush) return;
    if (fresh && !this.state.match) {
      for (const h of Object.values(this.state.heroes)) {
        if (h.dead) continue;
        onNewDepth(h, floor.depth, this.state.settings.maxDepth, (t, tone) => this.addLog(`${h.playerName}: ${t}`, tone));
        if (h.isBot && h.prepOffer) this.executeFreeCommand(h, { type: 'choose_prep', choice: botPrepPick(h) });
      }
    }
    const b = rollFloorBounty(this.state.settings.seed, floor, this.partyBountyHero(), this.state.turnId, Math.max(1, Object.values(this.state.heroes).filter((h) => !h.isBot).length));
    this.state.bounty = b;
    if (b) this.addLog(`${BOUNTY_META[b.kind].icon} Party bounty — ${BOUNTY_META[b.kind].name}: ${b.goal} (optional)`, 'loot');
  }

  /**
   * Phase 5 party objective: on some floors a relic lies in three shards in three far-apart rooms. Anyone can pick a
   * shard up by walking over it; all three pay the whole party. Splitting up finds them faster, at a risk.
   */
  private rollPartyObjective(floor: DungeonFloor): void {
    this.state.partyObjective = null;
    if (this.state.settings.bossRush || this.state.heroOrder.length < 2) return;
    if (floor.depth < 2 || floor.depth % 5 === 0) return;
    const roll = new SeededRNG((hashSeed(this.state.settings.seed) ^ hashSeed(`relics-${floor.depth}`)) >>> 0);
    if (!roll.chance(0.45)) return;
    const taken = new Set<number>();
    for (const gi of floor.groundItems) taken.add(gi.y * floor.width + gi.x);
    for (const e of floor.enemies) taken.add(e.y * floor.width + e.x);
    for (const c of floor.chests) taken.add(c.y * floor.width + c.x);
    const rooms = floor.rooms.filter(
      (r) => r.kind === 'standard' && chebyshev(r.x + (r.w >> 1), r.y + (r.h >> 1), floor.entrance.x, floor.entrance.y) >= 8
    );
    roll.shuffle(rooms);
    const shards: { x: number; y: number; found: boolean }[] = [];
    for (const r of rooms) {
      if (shards.length >= 3) break;
      const cx = r.x + (r.w >> 1);
      const cy = r.y + (r.h >> 1);
      if (shards.some((sh) => chebyshev(sh.x, sh.y, cx, cy) < 10)) continue;
      const spots: { x: number; y: number }[] = [];
      for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
        for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
          const c = getTile(floor, x, y);
          if (c && c.type === TileType.Floor && c.roomId === r.id && !taken.has(y * floor.width + x)) spots.push({ x, y });
        }
      }
      if (spots.length === 0) continue;
      const sp = roll.pick(spots);
      taken.add(sp.y * floor.width + sp.x);
      shards.push({ x: sp.x, y: sp.y, found: false });
    }
    if (shards.length < 3) return;
    this.state.partyObjective = {
      kind: 'relics',
      depth: floor.depth,
      shards,
      done: false,
      label: 'Recover the 3 shards of a sundered relic',
    };
    this.addLog('💠 A sundered relic: three shards glow somewhere on this floor. Recover them all for the party.', 'loot');
    this.alert('objective', 'Party objective: recover 3 relic shards');
  }

  /** A hero stepped on a relic shard. */
  private collectShard(hero: CoopHero, x: number, y: number): void {
    const po = this.state.partyObjective;
    if (!po || po.done || po.depth !== this.state.currentDepth) return;
    const sh = po.shards.find((s0) => !s0.found && s0.x === x && s0.y === y);
    if (!sh) return;
    sh.found = true;
    credit(this.state, hero.id, 'objectivesDone');
    const got = po.shards.filter((s0) => s0.found).length;
    this.events.emit({ type: 'item_pickup', x, y, itemName: 'Relic Shard' });
    if (got < po.shards.length) {
      this.addLog(`💠 ${hero.playerName} recovered a relic shard (${got}/${po.shards.length}).`, 'loot');
      this.alert('objective', `Relic shard ${got}/${po.shards.length} — ${hero.playerName}`, x, y, hero.id);
      return;
    }
    po.done = true;
    const gold = 40 + this.state.currentDepth * 12;
    this.gainGold(gold);
    // the reward goes where it helps most: an upgrade for whoever's gear lags, and a mend for everyone standing
    const alive = this.getAliveHeroes();
    const weakest = [...alive].sort(
      (a, b) =>
        (a.equipment.weapon?.level ?? 0) + (a.equipment.armor?.level ?? 0) - ((b.equipment.weapon?.level ?? 0) + (b.equipment.armor?.level ?? 0))
    )[0];
    if (weakest) this.addItemToHero(weakest, createItemFromTemplate('scroll_upgrade', this.allocId(), { identified: true }));
    for (const h of alive) {
      const heal = Math.round(h.maxHp * 0.25);
      h.hp = Math.min(h.maxHp, h.hp + heal);
      this.events.emit({ type: 'heal', targetId: h.id, amount: heal, x: h.x, y: h.y });
    }
    for (const h of alive) credit(this.state, h.id, 'objectivesDone');
    this.addLog(
      `💠 The relic is whole! +${gold} party gold, everyone mends, and ${weakest ? `${weakest.playerName} receives a Scroll of Tempering` : 'the party is stronger'}.`,
      'positive'
    );
    this.alert('objective', 'The relic is whole — reward shared', x, y, hero.id);
  }

  private updateBounty(leaving: boolean): void {
    settleBounty({
      state: this.state, floor: () => this.getFloor(), hero: () => this.partyBountyHero(), turn: this.state.turnId, allocId: () => this.allocId(), gainGold: (n) => this.gainGold(n), log: (t, tone) => this.addLog(t, tone),
      reward: (item, gold) => {
        const lead = this.getAliveHeroes()[0];
        if (lead) this.addItemToHero(lead, item);
        return `+${gold} party gold${lead ? ` and ${item.name} for ${lead.playerName}` : ''}`;
      },
    }, leaving);
  }

  /** The abyss contract, kept by the party together; when it is done everyone opens the cache for themselves. */
  private updateAbyssalContract(leaving: boolean): void {
    const alive = () => this.getAliveHeroes();
    settleContract({
      state: this.state, depth: this.getFloor().depth, floor: () => this.getFloor(), tally: this.state, gainGold: (n) => this.gainGold(n), log: (t, tone) => this.addLog(t, tone),
      // the least steady mind and the emptiest torch speak for the party
      hero: () => alive().length ? { ...this.partyBountyHero(), sanity: Math.min(...alive().map((h) => sanityOf(h))), torchFuel: Math.min(...alive().map((h) => torchFuel(h))) } : null,
      reward: (c) => {
        for (const h of alive()) {
          const offer = rollAbyssalCacheOffer(`${this.state.settings.seed}|${h.id}`, c.depth);
          h.abyssalCacheOffer = offer;
          if (h.isBot) claimAbyssalCache(h, h.hp < h.maxHp * 0.6 ? 'cache_restore' : 'cache_upgrade', (tpl, quantity) => this.addItemToHero(h, createItemFromTemplate(tpl, this.allocId(), { quantity, identified: true })), (n) => this.gainGold(n));
        }
        return `+${c.rewardGold} party gold, and each of you opens an Abyssal Cache`;
      },
    }, leaving);
  }

  /** Warden aura + tower shield on a hero's direct hit (shared with solo). */
  private guard(hero: CoopHero, enemy: Enemy, amount: number): number {
    return guardedHit(this.getFloor(), enemy, hero.x, hero.y, amount, (t, tone) => this.addLog(t, tone));
  }

  /** Sight radius, as solo: darker floors cost 2, Keen Eye II and the Pilgrim's Lantern add 1. */
  private refreshViewDistance(hero: CoopHero): void {
    const dark = this.getFloor().eclipse ? 4 : this.getFloor().modifier === 'darkness' ? 2 : 0;
    hero.viewDistance = Math.max(4, 8 - dark + ((hero.talents['keen_eye'] ?? 0) >= 2 ? 1 : 0) + (hasLantern(hero) ? 1 : 0));
  }

  /** Context for the shared phase 4 delve code (core/actions/delve.ts). */
  private hollowCtx(turn: number): HollowCtx {
    return {
      ...this.delveCtx(),
      turn,
      log: (text, tone) => this.addLog(text, tone),
      removeEnemy: (e) => {
        this.scheduler.remove(e.id);
        const floor = this.getFloor();
        floor.enemies = floor.enemies.filter((o) => o.id !== e.id);
      },
    };
  }

  /** Context for what this hero's worn gear does (core/actions/gear.ts). Matches never use it. */
  private gearCtx(hero: CoopHero): GearCtx {
    return {
      floor: this.getFloor(),
      rng: this.rng,
      events: this.events,
      log: (text, tone) => this.addLog(`${hero.playerName}: ${text}`, tone),
      hurtFoe: (e, amount) => {
        if (e.hp <= 0) return;
        hero.damageDealt += amount;
        this.damageEnemy(e, amount, hero, false);
      },
    };
  }

  private gearEvent(hero: CoopHero, on: Parameters<typeof fireGear>[2], h: Parameters<typeof fireGear>[3] = {}): void {
    if (!this.state.match) fireGear(this.gearCtx(hero), hero, on, h);
  }

  private delveCtx(): DelveCtx {
    const floor = this.getFloor();
    return {
      gainGold: (n) => this.gainGold(n),
      gold: () => this.state.sharedGold,
      spendGold: (n) => {
        if (this.state.sharedGold < n) return false;
        this.state.sharedGold -= n;
        return true;
      },
      floor,
      rng: this.rng,
      events: this.events,
      difficulty: this.state.settings.difficulty === 'hard' ? 'hard' : 'normal',
      log: (text, tone) => this.addLog(text, tone),
      allocId: () => this.allocId(),
      addEnemy: (e) => {
        floor.enemies.push(e);
        this.scheduler.add(e.id, this.state.time + 1);
      },
      occupiedSet: () => {
        const occ = new Set<number>();
        for (const h of this.getAliveHeroes()) occ.add(h.y * floor.width + h.x);
        for (const e of floor.enemies) if (e.hp > 0) occ.add(e.y * floor.width + e.x);
        return occ;
      },
      heroes: () => this.getAliveHeroes().filter((h) => !h.downed),
      onDiscover: (h) => this.gearEvent(h as CoopHero, 'discover'),
    };
  }

  private barrelCtx(hero: CoopHero): BarrelCtx {
    return {
      floor: this.getFloor(),
      events: this.events,
      log: (text, tone) => this.addLog(text, tone),
      damageEnemy: (e, n, source) => this.damageEnemy(e, n, hero, false, source),
      heroesNear: (x, y, r) =>
        this.getAliveHeroes()
          .filter((h) => !h.downed && chebyshev(h.x, h.y, x, y) <= r)
          .map((h) => ({ damage: (n: number, src: string) => this.damageHero(h, n, src) })),
      enemyAt: (x, y) => this.getEnemyAt(x, y),
      heroAt: (x, y) => Boolean(this.getHeroAt(x, y)),
    };
  }

  /** Round 2: put the chosen edge on the item that earned it (a bot's choice is made for it). */
  private chooseEdgeFor(hero: CoopHero, itemId: string, edge: string): boolean {
    const offer = hero.edgeOffer;
    if (!offer || offer.itemId !== itemId || !offer.options.includes(edge)) {
      this.lastRejectReason = 'No such edge on offer.';
      return false;
    }
    hero.edgeOffer = undefined;
    const item = ownItem(hero, itemId);
    if (!item || !applyEdge(item, edge)) return false;
    const def = EDGE_BY_ID.get(edge)!;
    this.addLog(`${def.icon} ${hero.playerName}'s ${item.name} is now ${def.name}: ${def.text}`, 'loot');
    return true;
  }

  private frostTargets(hero: CoopHero): CoopHero[] {
    return this.getAliveHeroes().filter((other) => other.id !== hero.id &&
      ((isPvp(this.state) && hostile(this.state, hero, other)) ||
        (Boolean(this.state.match && this.state.settings.comp?.friendlyFire) && !hostile(this.state, hero, other))));
  }

  private applyConsumableItem(floor: DungeonFloor, hero: CoopHero, item: Item, targetItemId: string | undefined, consume: () => void): number {
    if (item.category === 'seed') {
      consume();
      eatSeed(floor, hero, item.templateId, this.events, (t, tone) => this.addLog(`${hero.playerName}: ${t}`, tone), this.frostTargets(hero));
      this.gearEvent(hero, 'sow');
      return 1;
    }
    if (item.category === 'fuel') {
      consume();
      this.events.emit({ type: 'gesture', actorId: hero.id, kind: 'pour', x: hero.x, y: hero.y, color: item.color });
      pourOil(hero, item, (text, tone) => this.addLog(`${hero.playerName}: ${text}`, tone));
      this.recomputeAllFOV();
      return 1;
    }
    if (item.category === 'food') {
      consume();
      return eatFood(hero, item, this.rng, this.events, (text, tone) => this.addLog(`${hero.playerName}: ${text}`, tone));
    }
    if (item.category === 'potion') {
      consume();
      this.identifyTemplate(item.templateId);
      applyPotion(this.consumeCtx(hero), item);
      this.gearEvent(hero, 'consume');
      return 1;
    }
    if (item.category === 'scroll') {
      consume();
      this.identifyTemplate(item.templateId);
      applyScroll(this.consumeCtx(hero), item, targetItemId);
      this.gearEvent(hero, 'consume');
      if (hero.isBot && hero.edgeOffer) {
        const pick = botEdgePick(hero.edgeOffer.options);
        if (pick) this.chooseEdgeFor(hero, hero.edgeOffer.itemId, pick);
        hero.edgeOffer = undefined;
      }
      return 1;
    }
    return 0;
  }

  private getDisplayName(item: Item): string {
    const known = item.identified || this.state.identifiedTemplates.includes(item.templateId);
    const lvlStr = item.level > 0 && known ? ` +${item.level}` : item.level < 0 && known ? ` ${item.level}` : '';
    const curseStr = item.cursed && item.cursedKnown ? ' [Cursed]' : '';
    return `${item.name}${lvlStr}${curseStr}`;
  }

  /**
   * Passive spotting (#2585 item 2): every step in co-op, adjacent hidden doors or traps have a deterministic
   * chance to be noticed (scouting classes and sneaking notice more) without perturbing the main combat RNG.
   */
  private passiveSpot(hero: CoopHero): void {
    const floor = this.getFloor();
    const scout = hero.heroClass === 'rogue' || hero.heroClass === 'huntress';
    const chance = (scout ? 0.3 : 0.15) + (hero.sneaking ? 0.1 : 0);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = hero.x + dx;
        const ty = hero.y + dy;
        const cell = getTile(floor, tx, ty);
        if (!cell || (cell.type !== TileType.DoorSecret && cell.type !== TileType.TrapHidden)) continue;
        const roll = (hashSeed(`${floor.seed}|spot|${hero.id}|${this.state.turnId}|${tx},${ty}`) >>> 0) / 0x100000000;
        if (roll >= chance) continue;
        cell.explored = true;
        if (cell.type === TileType.DoorSecret) {
          cell.type = TileType.DoorClosed;
          credit(this.state, hero.id, 'secretsFound');
          this.addLog(`👁️ ${hero.playerName} notices a draught: a secret door!`, 'positive');
          this.gearEvent(hero, 'discover');
        } else {
          cell.type = TileType.TrapRevealed;
          credit(this.state, hero.id, 'trapsFound');
          this.addLog(`👁️ ${hero.playerName} notices a hidden ${cell.trap?.kind.replace(/_/g, ' ') ?? ''} trap underfoot.`, 'positive');
        }
        this.events.emit({ type: 'search_pulse', x: tx, y: ty, found: 1 });
      }
    }
  }

  private consumeCtx(hero: CoopHero): ConsumeCtx {
    const floor = this.getFloor();
    const env = this.makeEnvCb(hero);
    const known = (i: Item) => i.identified || this.state.identifiedTemplates.includes(i.templateId);
    return {
      floor,
      hero,
      rng: this.rng,
      events: this.events,
      log: (text, tone) => this.addLog(`${hero.playerName}: ${text}`, tone),
      identifyTemplate: (t) => this.identifyTemplate(t),
      isIdentified: known,
      displayName: (i) => this.getDisplayName(i),
      recalc: () => this.recalcHeroDerived(hero),
      findItem: (id) => this.findHeroItem(hero, id),
      visibleEnemies: () => floor.enemies.filter((e) => e.hp > 0 && Boolean(getTile(floor, e.x, e.y)?.visible)),
      alertFloor: (x, y) => env.alertFloor(x, y),
      occupied: (x, y) => Boolean(this.getEnemyAt(x, y) || this.getHeroAt(x, y)),
      frostTargets: this.frostTargets(hero),
      competitive: Boolean(this.state.match),
      difficulty: this.state.match ? 'normal' : this.state.settings.difficulty,
      turn: Math.floor(this.state.time),
    };
  }

  /** An artifact that isn't worn does nothing (equipment.ts). */
  private asleep(hero: CoopHero, item: Item): boolean {
    if (!isTrinket(item) || workingArtifact(hero, item.templateId) === item || hero.threeSlots) return false;
    this.lastRejectReason = `${item.name} works while worn: put it on first.`;
    return true;
  }

  private findHeroItem(hero: CoopHero, id?: string): Item | undefined {
    if (!id) return undefined;
    return ownItem(hero, id);
  }

  private identifyTemplate(tpl: string): void {
    if (!this.state.identifiedTemplates.includes(tpl)) {
      this.state.identifiedTemplates.push(tpl);
    }
  }

  private recalcHeroDerived(hero: CoopHero): void {
    hero.maxShield = sigilHolds(hero, Boolean(this.state.match));
    const infCharges = hero.abyssalInfusions?.['infuse_charges'] ?? 0;
    const baseCap = hero.heroClass === 'duelist' ? (hero.subclass === 'champion' ? 4 : 2) : 2;
    hero.maxWeaponCharges = baseCap + infCharges;
    hero.weaponCharges = Math.min(hero.weaponCharges, hero.maxWeaponCharges);
  }

  private enterCoopFloor(key: number, fresh: boolean, banner: string): void {
    const f = this.state.floors[key];
    if (!f) return;
    this.state.spiritSparks = [];
    this.state.currentDepth = key;
    const spawns = this.pickPartySpawnTiles(f, f.entrance.x, f.entrance.y, this.state.heroOrder.length);
    this.state.heroOrder.forEach((hid, idx) => {
      const h = this.state.heroes[hid];
      if (!h.dead) {
        const sp = spawns[idx] ?? f.entrance;
        h.x = sp.x;
        h.y = sp.y;
        h.readyForStairs = false;
        if (h.isBot) h.botState = createInitialBotState(f.depth);
      }
    });
    this.state.intents = {};
    this.state.combatDeadline = null;
    this.initSchedulerForFloor(f);
    this.recomputeAllFOV();
    this.addLog(banner, 'boss');
    if (fresh) this.onNewFloor(f, false);
    this.events.emit({ type: 'floor_changed', depth: key });
  }

  /** Award the sub-floor 2 side-branch relic offer to every living member of the party. */
  public claimBranchRelic(): boolean {
    const floor = this.getFloor();
    if (!floor.branch || floor.branch.subFloor !== 2 || floor.branch.relicClaimed) return false;
    floor.branch.relicClaimed = true;
    const pool = relicPool(this.state.settings.unlocks?.relics);
    for (const h of this.getAliveHeroes()) {
      const offer = rollRelicOffer(`${this.state.settings.seed}|branch|${floor.branch.branchId}|${h.id}`, floor.depth, h.runRelics ?? [], pool);
      if (!offer.length) continue;
      if (h.isBot) {
        const pick = botRelicPick(offer);
        if (pick) takeRelic(h, pick);
      } else {
        h.relicOffer = offer;
      }
    }
    this.addLog(`✨ ${floor.branch.name} yields an ancient relic choice for the party!`, 'loot');
    return true;
  }

  /** Downed teammate utility: shield an adjacent ally (+2) or illuminate a 2-tile zone for 3 turns (3-turn cooldown). */
  private executeSpiritSpark(hero: CoopHero, tx: number, ty: number): boolean {
    const last = hero.spiritSparkTurn ?? -99;
    if (this.state.turnId - last < 3) {
      this.lastRejectReason = `Spirit Spark cools down in ${3 - (this.state.turnId - last)} turns.`;
      return false;
    }
    const floor = this.getFloor();
    if (!inBounds(floor, tx, ty) || chebyshev(hero.x, hero.y, tx, ty) > 6) {
      this.lastRejectReason = 'Cast Spirit Spark within 6 tiles of your fallen form.';
      return false;
    }
    hero.spiritSparkTurn = this.state.turnId;
    this.state.spiritSparks = [
      ...(this.state.spiritSparks ?? []).filter((s) => s.untilTurn > this.state.turnId),
      { x: tx, y: ty, untilTurn: this.state.turnId + 3 },
    ];
    const ally = this.getAliveHeroes()
      .filter((h) => !h.downed && !hostile(this.state, hero, h) && chebyshev(h.x, h.y, tx, ty) <= 1)
      .sort((a, b) => chebyshev(a.x, a.y, tx, ty) - chebyshev(b.x, b.y, tx, ty))[0];
    if (ally) {
      const cap = Math.max(ally.maxShield + 6, ally.shield + 2);
      ally.shield = Math.min(cap, ally.shield + 2);
      this.addLog(`✨ ${hero.playerName}'s Spirit Spark shields ${ally.playerName} (+2 shield)!`, 'positive');
    } else {
      this.addLog(`✨ ${hero.playerName}'s Spirit Spark lights up the shadows ahead.`, 'info');
    }
    this.events.emit({ type: 'search_pulse', x: tx, y: ty, found: 1 });
    this.recomputeAllFOV();
    return true;
  }

  public canContinueEndless(): boolean {
    return !this.state.settings.bossRush && canPartyGoOn(this.state);
  }

  public continueEndless(): boolean {
    if (!this.canContinueEndless()) return false;
    this.state.settings.endless = true;
    this.state.settings.maxDepth = 999;
    this.state.status = 'playing';
    this.state.ending = undefined;
    const depth = 26;
    if (!this.state.floors[depth]) {
      const seed = (hashSeed(this.state.settings.seed) ^ hashSeed(`coop-floor-${depth}`)) >>> 0;
      this.state.floors[depth] = this.buildScaledFloor(depth, seed, this.state.settings.difficulty, this.state.heroOrder.length, () => this.allocId());
    }
    const f = this.state.floors[depth];
    const lead = this.getAliveHeroes()[0] ?? Object.values(this.state.heroes)[0];
    this.state.abyssalContract = rollAbyssalContract(this.state.settings.seed, depth, this.partyBountyHero(), this.state);
    const rMeta = REGION_META[f.region];
    this.enterCoopFloor(depth, false, `🌀 The party steps into the Abyssal Descent (${rMeta.name} — Floor 26).`);
    this.addLog(`🌀 ${this.state.abyssalContract.name}: ${this.state.abyssalContract.desc}`, 'loot');
    this.events.emit({ type: 'region_enter', region: f.region, depth, title: `Abyssal ${rMeta.name} — Floor 26`, subtitle: REGION_ARRIVAL_SUBTITLE[f.region], chapter: true });
    return true;
  }

  public canContinueEndlessRush(): boolean {
    return Boolean(this.state.settings.bossRush) && canPartyGoOn(this.state);
  }

  public continueEndlessRush(): boolean {
    if (!this.canContinueEndlessRush() || !this.state.rush) return false;
    this.state.settings.endlessRush = true;
    this.state.settings.endless = true;
    this.state.settings.maxDepth = 999;
    this.state.status = 'playing';
    this.openRushDrafts(this.state.rush.stage + 1);
    this.addLog(`🔥 Endless Boss Rush Stage ${this.state.rush.stage + 1}: draft your next reward!`, 'boss');
    return true;
  }

  private makeEnvCb(targetHero: CoopHero, attacker?: Enemy): EnvDamageCallback {
    return {
      damageHero: (amt, src) => this.damageHero(targetHero, attacker ? this.vanguardGuard(targetHero, attacker, amt) : amt, src, attacker && src === attacker.name ? attacker.id : undefined),
      damageEnemy: (e, amt, source) => this.damageEnemy(e, amt, targetHero, false, source),
      onStruck: (e, outcome) => {
        if (this.state.match) return;
        gearOnStruck(this.gearCtx(targetHero), targetHero, e, outcome);
        if (bastionCounters(targetHero, e, outcome)) {
          this.addLog(`🛡️ ${targetHero.playerName}'s Bastion Counter throws ${e.name} back!`, 'positive');
          this.shove(targetHero, e, Math.sign(e.x - targetHero.x), Math.sign(e.y - targetHero.y), 'Bastion Counter', false);
          if (!e.isBoss && e.hp > 0) applyStatus(e.statuses, 'paralysis', 1, 1, 'Bastion Counter');
        }
      },
      alertFloor: (x, y) => {
        const floor = this.getFloor();
        if (!this.state.match) {
          makeNoise(floor, x, y, LOUDNESS.alarm, this.events, { alarm: true, responders: ALARM_RESPONDERS });
          return;
        }
        for (const e of floor.enemies) {
          if (chebyshev(e.x, e.y, x, y) <= 14) {
            e.aiState = 'investigating';
            e.targetX = x;
            e.targetY = y;
            e.alerted = true;
          }
        }
      },
      addLog: (t, tone) => this.addLog(t, tone ?? 'info'),
    };
  }

  private syncMeta(): void {
    if (this.state.match) {
      this.checkMatchEnd();
      // (the Hollow Hunt counts teams across all its floors — HuntEngine does that)
      for (const t of this.state.match.mode === 'hollow_hunt' ? [] : this.state.match.teams) {
        const members = teamMembers(this.state, t.id);
        t.size = members.length;
        t.standing = members.filter((h) => !h.dead && !h.eliminated).length;
      }
    }
    this.tickOrders();
    this.state.rngState = this.rng.getState();
    this.state.scheduler = this.scheduler.exportState();
    this.state.eligibleHeroIds =
      this.state.turnMode === 'combat'
        ? this.getEligibleHeroIds()
        : this.getAliveHeroes().map((h) => h.id);
    const totalKills = this.state.heroOrder.reduce((s, id) => s + (this.state.heroes[id]?.kills ?? 0), 0);
    const maxLvl = Math.max(1, ...this.state.heroOrder.map((id) => this.state.heroes[id]?.level ?? 1));
    this.state.score =
      this.state.currentDepth * 250 +
      maxLvl * 120 +
      totalKills * 35 +
      goldScore(this.state.sharedGold, this.state.goldFound) +
      (this.state.status === 'victory' ? 2000 : 0);
  }
}

type StatusEffectLike = { kind: string; duration: number };

/**
 * The Crucible's starting kit: everyone at level 4 with the class's own gear, a healing draught and (with the
 * 'even' rule) the same leather armour, so a duel tests play rather than what was found on the way.
 */
function applyArenaKit(h: CoopHero, kit: 'class' | 'even', allocId: () => string): void {
  const levels = 3;
  h.level += levels;
  h.maxHp += 5 * levels;
  h.hp = h.maxHp;
  h.attackSkill += levels;
  h.defenseSkill += levels;
  h.expToNext = 5 + h.level * 5;
  if (kit === 'even') {
    const seal = Boolean(h.equipment.armor?.hasSeal);
    h.equipment.armor = createItemFromTemplate('leather_armor', allocId(), { identified: true, hasSeal: seal });
  }
  // comparable resources (§9): everyone enters with two healing draughts, whatever their class starts with
  const draughts = h.inventory.filter((i) => i.templateId === 'potion_healing').reduce((n, i) => n + (i.quantity ?? 1), 0);
  for (let i = draughts; i < 2; i++) addToPack(h, createItemFromTemplate('potion_healing', allocId(), { identified: true }));
  // the arena is lit and short: everyone arrives with a full torch
  h.hunger = 0;
  h.torchFuel = TORCH_MAX;
}
import { searchBookshelf } from './bookshelves';
import { setFloorMapNote } from './exploration';
