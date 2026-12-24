import { BossHud } from './BossHud';
import { sanityOf, sanityOutlook, sanityState, sanityTier } from '../core/sanity';
import { RankedPanel, armRanked } from './RankedPanel';
import { rankedBoardForSeed, weeklySeed } from '../core/rankedRun';
import { expeditionSummary } from '../core/expeditionSummary';
import { runDiscoveries } from '../core/codexDiscoveries';
import { collapsedRows, foldRepeats, offerRows } from './logView';
import { HUNGER_LABEL, hungerStage } from '../core/hunger';
import { revealedByLight } from '../core/senses';
import { effectiveStance, isGuttering, nextStance, noticeRange, STANCE_LABEL, TORCH_LOW, TORCH_MAX, torchFuel } from '../core/light';
import { gateHint } from '../core/actions/vaults';
import { facingInscription, inscriptionDef } from '../core/inscriptions';
import { bossesFelledBy, nextUnlock, runEmbers, TROPHY_DEFS } from '../core/hearth';
import { hearthConfig, hearthPools } from './hearthUi';
import { EDGE_BY_ID } from '../core/loot';
import { relicSlots } from '../core/relics';
import { RelicDraft } from './RelicDraft';
import { MODE_META } from '../core/competitive';
import { visibleAimRivals } from './aimRivals';
import { controlledHeroId, coopViewId, mayControlCoop, watchableHeroes } from './coopSpectate';
import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { iconize } from './IconText';
import { GameEngine, SAVE_VERSION } from '../core/engine';
import { floorNumber, damageBreakdown, floorTimeline } from '../core/runStats';
import { GoldCount } from './GoldCount';
import { flyCoins, flyToBag } from './pickupFly';
import { copySeed } from './copySeed';
import { colorVisionFilterId, feColorMatrixValues, statusColor } from './colorVision';
import { LogAnnouncer } from './LogAnnouncer';
import { captionFor, LookAround, ProblemReport, showCaption, SoundCaptions } from './AccessPanels';
import { getActionUnavailableReason } from './accessibility';
import { RulesReference } from './RulesReference';
import { isDebugHost } from './debugHost';
import { spawnEnemies, TestMapPanel, type TestPlacement, type TestSpawnSpec } from './TestMapPanel';
import { actionForKey, moveForKey } from './keymap';
import { rejoinText } from './rejoinText';
import { enterDialog, handleModalKeyNav, moveFocus, moveFocusGrid, stepReticle, topDialog, windowInWay } from './focusNav';
import { computeTurnPreview, type TurnPreview } from './turnPreview';
import { SettingsModal } from './SettingsModal';
import { loadHudLayout, resolveCompactHud, resolveMobileDpad, saveHudLayout, toggleLogCollapsed, type HudLayoutPrefs } from './hudLayout';
import { appendReplayFrame, captureReplayFrame, createReplayBundle, type ReplayFrame } from './replayViewer';
import { saveRunBuildSnapshot, type FloorPacingSample } from './runHistoryBrowser';
import { HearthSandboxModal, ReplayViewerModal, SeedSharePanel } from './Section10Panels';
import { loadSeenContextTips, nextContextTip, markContextTipSeen, type ContextTip } from './contextTips';
import { localEventName, recordLocalEvent } from './playerAnalytics';
import { TileType, type ChallengeId, type GameConfig, type GameState, type HeroClass, type Item, type RegionId } from '../core/types';
import { createItemFromTemplate, ELITE_AFFIX_META, FLOOR_MODIFIER_META, getRegionForDepth, HERO_CLASS_DEFS, ITEM_TEMPLATES, REGION_META, SHRINE_META } from '../core/content';
import type {
  BotMode,
  ChatMessage,
  CoopGameState,
  LobbyState,
  MapPing,
  PartyAlert,
  PartyOrderKind,
  PingKind,
  PlayerCommand,
} from '../core/coopTypes';
import { PING_INTENTS, VALID_PING_KINDS } from '../core/coopTypes';
import { CoopClient, defaultCoopServerUrl } from '../net/coopClient';
import { formatClientLine, formatServerLine, gameNightProbe, type ServerStatsLite } from './perfProbe';
import { getTile } from '../core/fov';
import { setFloorMapNote } from '../core/exploration';
import { weaponArtBlock, weaponArtTargets } from '../core/actions/heroActions';
import { diagonalBlocked, findPath } from '../core/pathfinding';
import { findWaitAttackStep, kickOutcome } from '../core/combatTactics';
import { PrepModal } from './PrepModal';
import { floorRoutes, isSideRun, ONE_EMBER, runDepth } from '../core/runModes';
import type { RunTrial } from './Modals';
import { hasStatus, STATUS_META } from '../core/status';
import { DungeonRenderer, type ProjectedFloater } from '../render/scene';
import type { GraphicsOverrides, GraphicsQuality } from '../render/graphicsQuality';
import type { TerrainMemorySnapshot as SoakTerrainMemory } from '../render/terrainMemory';
import type { TerrainMemorySnapshot } from '../render/terrainMemory';
import { formatMiB } from '../render/resourceMemory';
import { formatBenchmark } from '../render/benchmark';
import { setSoakVariant, SOAK_VARIANTS, soakOverrides, type SoakVariant } from '../render/soakFlags';
import { botGameSteps } from '../sim/balanceBot';
import type { TorchwornDiagWindow } from '../devDiagnostics';
import { DungeonAudio, type FootSurface } from '../audio/sound';
import { playEventSound, type EventSoundContext } from '../audio/eventSounds';
import {
  deleteGameSlot,
  getDailySeed,
  loadGameSlot,
  loadPrefs,
  loadUnlockedAchievements,
  quarantineSave,
  saveGameSlot,
  savePrefs,
  unlockAchievementIds,
  ACHIEVEMENTS,
  mergeCodex,
  loadEndlessScores,
  loadHearth,
  recordExpeditionProgress,
  shouldShowConventionalDepth,
  recordJournalEntry,
  loadLifetimeStats,
  cloakTint,
  type UserPreferences,
} from '../save/storage';
import type { RunRecord } from '../core/runRecord';
import { paysProgress } from '../core/runRecord';
import { importOldRuns, loadArchive } from '../save/archive';
import { loadProfile, profileIsNewer, updateProfile } from '../save/profile';
import { alreadyOver, hasFinishedRun, settleAbandoned, settleCoopRun, settleRun, type Settlement } from '../save/settle';
import { pickTraces } from '../core/legacy';
import { endingScene } from '../core/endings';
import { conclusionTitle, CrownChoice, DeathScene, EndingScene, RunConclusion } from './RunEnd';
import { Title } from './Title';
import { Minimap, mapExploredKey } from './Minimap';
import { PartyOffers, TeamworkActions } from './CoopTeamwork';
import { ItemIcon } from './ItemIcon';
import { Sanctuary, Descent } from './Sanctuary';
import { ChapterCard, InscriptionReader, JournalToast } from './WorldUi';
import { BOSS_INTRO_LINE } from '../core/worldLore';
import { isStagedBoss, STAGE_NUMERAL, stageLines, stageName, wardStatus } from '../core/bossStages';
import { CLASS_ICON, OMEN_ICON, REGION_ICON, UiIcon } from './UiIcon';
import { CoopLobbyModal, TradeModal } from './CoopModal';
import { getCombatTimerState, allyBearing, botIdentity, botOrderTag, CoopExpeditionSummary, objectiveLine, PartyAlerts, PartyOrdersPanel } from './PartyCommand';
import { EliminatedBanner, MatchBar, MatchResults, SpectatorControls } from './MatchHud';
import { nearbyAudioCues } from '../audio/nearbyCues';
import { itemRarity, rarityRank } from '../core/itemRarity';

/** Phase 6 Relic Rush: what the scene marks — relics this team knows lie on the ground here, and the gates. */
function matchMarkers(cs: CoopGameState): { kind: 'relic' | 'gate' | 'hearth'; x: number; y: number; value?: number; open?: boolean }[] {
  const m = cs.match;
  if (m?.flame) return [{ kind: 'hearth', x: m.flame.hx, y: m.flame.hy }];
  if (!m || (m.mode !== 'relic_rush' && m.mode !== 'hollow_hunt')) return [];
  return [
    ...m.relics
      .filter((r) => !r.extracted && !r.carrierId && r.depth === cs.currentDepth && r.x >= 0)
      .map((r) => ({ kind: 'relic' as const, x: r.x, y: r.y, value: r.value })),
    ...m.extracts.filter((g) => g.depth === cs.currentDepth).map((g) => ({ kind: 'gate' as const, x: g.x, y: g.y, open: g.open })),
  ];
}

/** Phase 6: a teammate (always, in co-op) — rivals never appear in party panels, trades or revives. */
/** Command options that send an order to an absent teammate's hero while this player leads it (#85). */
function actingAs(cs: CoopGameState, playerId: string): { asHeroId?: string } {
  const id = controlledHeroId(cs, playerId);
  return id === playerId ? {} : { asHeroId: id };
}

function isMate(cs: CoopGameState, myId: string, id: string): boolean {
  if (!cs.match) return true;
  return (cs.heroes[id]?.team ?? 0) === (cs.heroes[myId]?.team ?? 0);
}

import { ORDER_META } from '../core/coopParty';
import {
  AlchemyModal,
  DebugModal,
  HeroSelectModal,
  HeroStatsModal,
  InventoryModal,
  JournalModal,
  LevelUpChoiceModal,
  QuestNpcModal,
  ShopModal,
  ShortcutsModal,
  ShrineModal,
  ChallengeModal,
  type CoopNetDiagnostics,
} from './Modals';
import { packCapacity, slotsUsed } from '../core/inventoryRules';
import { SwapModal, unfittedHere } from './SwapModal';
import { guardGhostClicks } from './ghostClick';
import { COOP_HYDRATE_TIMEOUT_MS, HYDRATE_TIMEOUT_MS, sessionReady } from './resumeGate';
import { BUILD_ID, fingerprint } from '../buildInfo';
import './styles.css';

export interface ShatteredAppProps {
  seed: string;
  difficulty: 'normal' | 'hard';
  heroClass?: HeroClass;
  maxDepth?: number;
  /** Boss Rush from the Game Night 'Run length' setting (#2589 item 6). */
  bossRush?: boolean;
  roomSlotKey?: string;
  /** No seed was asked for: once the default one has been played out, the next page starts on a new one. */
  seedIsDefault?: boolean;
  /** Open on the title screen when there is no run under way. */
  title?: boolean;
  /** Dev only (debug hosts): start in the test map with the spawn panel open (standalone `?testmap=1`). */
  testMap?: boolean;
  autoCoop?: {
    roomCode: string;
    playerId: string;
    playerName: string;
    isHost: boolean;
    spectator: boolean;
    roster: { playerId: string; name: string; heroClass: HeroClass; isBot?: boolean; team?: number }[];
    /** Phase 6: a competitive mode and its rules (absent = the co-op expedition). */
    mode?: string;
    comp?: Record<string, unknown>;
    /** Game Night's game number, so a rematch on the same seed is still a new match. */
    matchNo?: number;
  };
  /** Game Night's live room phase and host (embedded only): drives the Rematch button on the results. */
  gameNightRoom?: { get: () => { phase?: string; isHost: boolean; hostName?: string }; subscribe: (fn: () => void) => () => void };
  /** Game Night host: start the same game again (embedded only). */
  onRematch?: () => void;
  onSyncProgress?: (summary: {
    depth: number;
    level: number;
    hp: number;
    maxHp: number;
    gold: number;
    kills: number;
    turns: number;
    score: number;
    party?: Record<string, { depth: number; level: number; hp: number; maxHp: number; gold: number; kills: number; score: number; status: 'playing' | 'victory' | 'dead' }>;
  }) => void;
  onFinishRun?: (summary: {
    outcome: 'victory' | 'dead';
    cause: string;
    depth: number;
    level: number;
    hp: number;
    maxHp: number;
    gold: number;
    kills: number;
    turns: number;
    score: number;
    party?: Record<string, { depth: number; level: number; hp: number; maxHp: number; gold: number; kills: number; score: number; status: 'playing' | 'victory' | 'dead' }>;
  }) => void;
  onOpenRoomResults?: () => void;
}

/** As a ref: takes the keyboard without scrolling the window down to it. */
const focusInPlace = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

type ActiveModal = 'pause' | 'none' | 'swap' | 'inventory' | 'alchemy' | 'shop' | 'shrine' | 'challenge' | 'hero' | 'journal' | 'inscription' | 'inscriptionCodex' | 'debug' | 'quest' | 'classSelect' | 'settings' | 'shortcuts' | 'rules' | 'look' | 'report' | 'coop' | 'trade';

type TargetMode =
  | null
  | { kind: 'throw'; itemId: string }
  | { kind: 'zap'; itemId: string }
  | { kind: 'duelist' }
  | { kind: 'kick' }
  | { kind: 'flare' };

/** Unfound relic shards as glinting items on the mirrored floor, so the renderer and minimap show them. */
function withRelicShards(cs: CoopGameState): CoopGameState['floors'] {
  const po = cs.partyObjective;
  if (!po || po.done || po.depth !== cs.currentDepth || !cs.floors[cs.currentDepth]) return cs.floors;
  const floor = cs.floors[cs.currentDepth];
  const shards = po.shards
    .filter((sh) => !sh.found)
    .map((sh, i) => ({ x: sh.x, y: sh.y, item: createItemFromTemplate('relic_shard', `relic_${po.depth}_${i}`, { identified: true }) }));
  return { ...cs.floors, [cs.currentDepth]: { ...floor, groundItems: [...floor.groundItems, ...shards] } };
}

function botModeLabel(mode?: BotMode): string {
  switch (mode) {
    case 'combat': return 'Fighting';
    case 'retreat': return 'Retreating';
    case 'rescue': return 'Rescuing';
    case 'heal': return 'Healing';
    case 'loot': return 'Looting';
    case 'explore': return 'Exploring';
    case 'regroup': return 'Regrouping';
    case 'stairs': return 'To Stairs';
    case 'yield': return 'Yielding';
    case 'support': return 'Supporting';
    case 'order': return 'On orders';
    case 'wait': return 'Guarding';
    default: return 'Active';
  }
}

/**
 * Region colour grade on the 3D view (#2584 item 7), as a CSS filter so it works on every graphics preset:
 * murky green Cisterns, cold steel Gaol, teal-violet Warren, gold Underhold, ashen basalt Sanctum. Below 25% HP the
 * view also loses colour, a second danger signal next to the red vignette.
 */
function gradeFilter(region: string, lowHp: boolean): string {
  // Restrained finishing contrast/saturation grades only — never hue-rotate or heavy sepia,
  // which shifted warm amber torchlight into olive-green/cyan and muddied cool shadows.
  const grades: Record<string, string> = {
    sewers: 'contrast(1.04) saturate(1.06)',
    prison: 'contrast(1.06) saturate(0.95)',
    caves: 'contrast(1.05) saturate(1.08)',
    metropolis: 'contrast(1.05) saturate(1.1)',
    halls: 'contrast(1.05)', // the light carries the warmth now; extra saturation only reddened it
  };
  const base = grades[region] ?? '';
  return `${base}${lowHp ? ' grayscale(0.45)' : ''}`.trim() || 'none';
}

const newRunId = (): string => `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Earlier heroes this dungeon may hold a trace of: ordinary runs only. */
const tracesFor = (cfg: GameConfig): Partial<GameConfig> =>
  cfg.entry === 'seeded' || cfg.bossRush || isSideRun(cfg) || /^(DAILY|WEEKLY)-/.test(cfg.seed) ? {} : { legacy: pickTraces(loadArchive(), cfg.seed, loadProfile().met) };

export const ShatteredApp: React.FC<ShatteredAppProps> = ({
  seed,
  difficulty,
  heroClass = 'warrior',
  maxDepth = 25,
  bossRush = false,
  roomSlotKey = 'autosave',
  testMap = false,
  seedIsDefault = false,
  title = false,
  autoCoop,
  onSyncProgress,
  onFinishRun,
  onOpenRoomResults,
  gameNightRoom,
  onRematch,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const logBoxRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<DungeonRenderer | null>(null);
  const pendingTerrainRef = useRef<{ engine: GameEngine; memory: unknown; camera?: unknown } | null>(null);
  const audioRef = useRef<DungeonAudio | null>(null);
  const bindSoloEngineRef = useRef<((engine: GameEngine) => void) | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const autoWalkTimerRef = useRef<number | null>(null);
  const reportedFinishRef = useRef(false);

  const [descent, setDescent] = useState<{ region: string; depth: number } | null>(null);
  // the arrival beat after the first descent: where you are, what you came for, and that the flame is all you have
  const [arrival, setArrival] = useState<{ region: string; regionId: string } | null>(null);
  const finishDescent = useCallback(() => {
    if (descent?.depth === 1) {
      const rid = engineRef.current?.getFloor().region ?? 'sewers';
      setArrival({ region: descent.region, regionId: rid });
    }
    setDescent(null);
  }, [descent]);
  useEffect(() => {
    if (!arrival) return;
    const t = window.setTimeout(() => setArrival(null), 5200);
    return () => window.clearTimeout(t);
  }, [arrival]);
  const [tick, setTick] = useState(0);
  const [modal, setModal] = useState<ActiveModal>('none');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [targetMode, setTargetMode] = useState<TargetMode>(null);
  const [floaters, setFloaters] = useState<ProjectedFloater[]>([]);
  const [muted, setMuted] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPrefs());
  const [achievements, setAchievements] = useState<string[]>(() => loadUnlockedAchievements());
  const [history, setHistory] = useState<RunRecord[]>([]);
  const fastAnim = prefs.animMode !== 'normal';
  const forceRefresh = useCallback(() => setTick((t) => t + 1), []);

  // Online Co-op state (server-authoritative via Socket.IO)
  const coopClientRef = useRef<CoopClient | null>(null);
  if (!coopClientRef.current) coopClientRef.current = new CoopClient(autoCoop?.playerId);
  const autoJoinedRef = useRef(false);
  const [coopServerUrl, setCoopServerUrl] = useState(() => defaultCoopServerUrl());
  const [coopConnected, setCoopConnected] = useState(false);
  const [manualRestore, setManualRestore] = useState(() => !autoCoop && !testMap && coopClientRef.current!.hasRestorableRoom(coopServerUrl));
  const manualRestoreRef = useRef(manualRestore);
  manualRestoreRef.current = manualRestore;
  const manualRestoreStartedRef = useRef(false);
  const coopWarnedRef = useRef(false);
  const [coopLobby, setCoopLobby] = useState<LobbyState | null>(null);
  const [coopState, setCoopState] = useState<CoopGameState | null>(null);
  const coopStateRef = useRef<CoopGameState | null>(null);
  const coopMirrorRef = useRef<GameEngine | null>(null);
  const spectateTargetRef = useRef<string | null>(null);
  const [coopPings, setCoopPings] = useState<MapPing[]>([]);
  const coopPingsRef = useRef<MapPing[]>([]);
  coopPingsRef.current = coopPings;
  const lastCoopRevRef = useRef<{ roomCode: string; seed: string; rev: number }>({ roomCode: '', seed: '', rev: -1 });
  const autoWalkGenRef = useRef(0);
  const [showCoopDiagOverlay, setShowCoopDiagOverlay] = useState(false);
  const coopNetDiagRef = useRef<CoopNetDiagnostics>({
    connected: false,
    packetsReceived: 0,
    lastRevision: 0,
    lastPacketAt: 0,
    lastCommandLabel: '',
    lastCommandOk: null,
    lastCommandError: '',
  });
  const [coopChat, setCoopChat] = useState<ChatMessage[]>([]);
  const [partyInspectId, setPartyInspectId] = useState<string | null>(null);
  const [planCombatActions, setPlanCombatActions] = useState(false);
  const planCombatRef = useRef(planCombatActions);
  planCombatRef.current = planCombatActions;
  const [confirmingIntent, setConfirmingIntent] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [pingMode, setPingMode] = useState<PingKind | null>(null);
  // Phase 5: an order that needs a spot or a foe picked on the map (Attack / Defend / Collect / Avoid)
  const [orderMode, setOrderMode] = useState<{ kind: PartyOrderKind; botId?: string } | null>(null);
  // Party chat and pings fold into one ☰-style toggle so they don't hold a dock row (remembered per device)
  const [commsOpen, setCommsOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('spd_comms_open') === '1';
    } catch {
      return false;
    }
  });
  const [chatSeen, setChatSeen] = useState(0);
  const [chatPeek, setChatPeek] = useState<ChatMessage | null>(null);
  useEffect(() => {
    try {
      localStorage.setItem('spd_comms_open', commsOpen ? '1' : '0');
    } catch {
      /* private mode */
    }
  }, [commsOpen]);
  useEffect(() => {
    if (commsOpen) {
      setChatSeen(coopChat.length);
      setChatPeek(null);
      return;
    }
    const last = coopChat[coopChat.length - 1];
    if (!last || coopChat.length <= chatSeen) return;
    // folded: show the newest line for a few seconds, then just the unread count
    setChatPeek(last);
    const t = window.setTimeout(() => setChatPeek(null), 6000);
    return () => window.clearTimeout(t);
  }, [coopChat, commsOpen, chatSeen]);
  const [testPanel, setTestPanel] = useState(() => testMap && isDebugHost());
  // Session hydration (resumeGate.ts): nothing state-dependent is drawn and no input is taken until the saved run
  // (or the co-op server's first state) is in, so the fresh placeholder run never flashes its Sanctuary or tips.
  const [soloHydrated, setSoloHydrated] = useState(() => testMap && isDebugHost());
  const [coopFailed, setCoopFailed] = useState(false);
  const [coopWaitOver, setCoopWaitOver] = useState(false);
  const ready = sessionReady({
    soloHydrated,
    coopExpected: Boolean(autoCoop) || manualRestore,
    coopArrived: Boolean(coopState),
    coopFailed: coopFailed || coopWaitOver,
  });
  const readyRef = useRef(ready);
  const [testPlacement, setTestPlacement] = useState<TestPlacement>(null);
  const [testSpec, setTestSpec] = useState<TestSpawnSpec>({ kind: 'rat', count: 1, elite: '', asleep: false, ally: false, item: 'potion_healing', level: 0, qty: 1 });
  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [hoverInfo, setHoverInfo] = useState<ReturnType<GameEngine['inspectTile']>>(null);
  const [turnPreview, setTurnPreview] = useState<TurnPreview | null>(null);
  const [hudLayout, setHudLayout] = useState<HudLayoutPrefs>(() => loadHudLayout());
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [replayOpen, setReplayOpen] = useState(false);
  const replayFramesRef = useRef<ReplayFrame[]>([]);
  const floorPacingRef = useRef<FloorPacingSample[]>([]);
  const [enemyDetailsOpen, setEnemyDetailsOpen] = useState(false);
  const [chasmPrompt, setChasmPrompt] = useState(false);
  const chasmPromptRef = useRef(chasmPrompt);
  chasmPromptRef.current = chasmPrompt;
  const [bossBanner, setBossBanner] = useState<{ name: string; subtitle: string; line?: string; stage?: string } | null>(null);
  const bossBannerTimer = useRef(0);
  /** Multi-stage bosses: the stage last shown for each boss, so a change (solo or co-op) raises one banner. */
  const bossStageRef = useRef<Map<string, number>>(new Map());
  const [regionBanner, setRegionBanner] = useState<{ title: string; subtitle: string } | null>(null);
  // world building: the region title sequence, and new journal entries shown one at a time
  const [chapter, setChapter] = useState<{ region: RegionId; depth: number; subtitle?: string } | null>(null);
  const [journalToast, setJournalToast] = useState<string | null>(null);
  const journalQueueRef = useRef<string[]>([]);
  const journalTimerRef = useRef(0);
  const [levelUpDismissed, setLevelUpDismissed] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; tone: 'warn' | 'danger'; kind?: 'torch' } | null>(null);
  // The 3D view is down and waiting for the browser to allow WebGL again (see waitForWebGL).
  const [viewDown, setViewDown] = useState<{ retryAt: number; gaveUp: boolean } | null>(null);
  const retryViewRef = useRef<(() => void) | null>(null);
  // GPU soak test (crash hunting): a bot plays a throwaway god-mode run on the live view; see startSoak below.
  const soakRef = useRef<SoakRun | null>(null);
  const [soakView, setSoakView] = useState<SoakView | null>(null);
  const [soakResult, setSoakResult] = useState('');
  useEffect(() => () => {
    // leaving the game mid-soak: stop the bot and clear the hidden-object flags
    if (soakRef.current) window.clearInterval(soakRef.current.timer);
    soakRef.current = null;
    setSoakVariant(null);
  }, []);
  /** Graphics for the renderer: the soak variant's while a soak runs, the player's own otherwise. */
  const applyGfx = (r: DungeonRenderer | null | undefined, quality: GraphicsQuality, overrides: GraphicsOverrides) => {
    if (!r) return;
    const soak = soakRef.current;
    if (soak) r.setGraphicsQuality('low', soakOverrides(soak.variant));
    else r.setGraphicsQuality(quality, overrides);
    // Auto graphics only while no preset or override was chosen by hand (never during a soak test)
    r.setAutoQuality(!soak && prefsRef.current.gfxAuto !== false && Object.keys(overrides).length === 0);
  };
  const [showEndModal, setShowEndModal] = useState(false);
  /** Round 2 Hearth: embers this run earned (shown on the recap), once the run is over. */
  /** What the finished run earned and opened (save/settle.ts); null while one is under way. */
  const [settlement, setSettlement] = useState<Settlement | null>(null);
  /** Badges first earned during this run, for its summary. */
  const freshBadgesRef = useRef<string[]>([]);
  const [journalTab, setJournalTab] = useState<'history' | undefined>(undefined);
  const [titleOpen, setTitleOpen] = useState(() => title && !autoCoop && !testMap);
  readyRef.current = ready && !titleOpen; // no turns are taken behind the title
  const [matchResultsClosed, setMatchResultsClosed] = useState(false);
  const noRoom = useRef({ subscribe: () => () => {}, get: () => undefined as { phase?: string; isHost: boolean; hostName?: string } | undefined }).current;
  const gnRoom = useSyncExternalStore(gameNightRoom?.subscribe ?? noRoom.subscribe, gameNightRoom?.get ?? noRoom.get);
  const [afterMatchBusy, setAfterMatchBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileLogOpen, setMobileLogOpen] = useState(false);
  const [bountyOpen, setBountyOpen] = useState(false);
  // Screen-size layout (#2586, #2587): the root's size picks an automatic HUD zoom, the bottom bar's height keeps
  // the tip card above it, and on small screens the minimap folds into a button.
  const rootRef = useRef<HTMLDivElement | null>(null);
  const photoModeRef = useRef(false);
  const hudBottomRef = useRef<HTMLDivElement | null>(null);
  const layoutObserverRef = useRef<ResizeObserver | null>(null);
  const [rootSize, setRootSize] = useState<{ w: number; h: number }>({ w: 1280, h: 800 });
  const [mapOpen, setMapOpen] = useState(false);
  const tipOpenRef = useRef(false);
  const [abandonAsk, setAbandonAsk] = useState<{ className: string; depth: number; level: number; onOk: () => void } | null>(null);
  /** A one-shot "first time you see X" tip (Phase 2 onboarding). */
  const [ctxTip, setCtxTip] = useState<ContextTip | null>(null);
  // #2694: after aiming (cancelled or not), focus goes back to the control it started from, or to the bag if that is gone
  const aimFromRef = useRef<HTMLElement | null>(null);
  const aiming = targetMode !== null;
  useEffect(() => {
    if (!aiming) return;
    const el = document.activeElement;
    aimFromRef.current = el instanceof HTMLElement && el !== document.body ? el : null;
    return () => {
      const from = aimFromRef.current;
      aimFromRef.current = null;
      if (from) (from.isConnected ? from : document.querySelector<HTMLElement>('[data-spd-bag]'))?.focus({ preventScroll: true });
    };
  }, [aiming]);
  // Live copies for the key/gamepad handlers, so Esc can close exactly one layer
  const abandonAskRef = useRef(abandonAsk);
  abandonAskRef.current = abandonAsk;
  const ctxTipRef = useRef(ctxTip);
  ctxTipRef.current = ctxTip;
  const targetModeRef = useRef(targetMode);
  /** Where keyboard/gamepad aiming points; null until the first direction press. */
  const reticleRef = useRef<{ x: number; y: number } | null>(null);
  const aimStepRef = useRef<(dx: number, dy: number) => boolean>(() => false);
  const aimConfirmRef = useRef<() => boolean>(() => false);
  targetModeRef.current = targetMode;
  // Phase 3 tactical indicators: aiming shows eligible foes and, for throws and wands, where it lands and what it covers
  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    if (!targetMode) r.setTargeting(null);
    else if (targetMode.kind === 'kick') r.setTargeting({ kind: 'adjacent' });
    else if (targetMode.kind === 'duelist') r.setTargeting({ kind: 'enemy', range: engineRef.current?.getWeaponArtInfo().range ?? 1 });
    else if (targetMode.kind === 'flare') r.setTargeting({ kind: 'line', aoe: 3 });
    else {
      const inv = engineRef.current?.state.hero.inventory ?? [];
      const item = inv.find((i) => i.id === targetMode.itemId);
      const tid = item?.templateId ?? '';
      const aoe = targetMode.kind === 'throw' ? (tid === 'stone_blast' || tid === 'potion_liquid_flame' || tid === 'potion_toxic_gas' ? 1 : 0) : 0;
      r.setTargeting({ kind: 'line', aoe });
    }
  }, [targetMode]);
  // The host took the room back to the lobby after a match: everyone sees the lobby (classes, teams, Start)
  const lobbyPhase = coopLobby?.phase;
  useEffect(() => {
    if (autoCoop || lobbyPhase !== 'lobby' || !coopStateRef.current || coopStateRef.current.status === 'playing') return;
    setModal((cur) => (cur === 'none' ? 'coop' : cur));
  }, [lobbyPhase, autoCoop]);
  const mapOpenRef = useRef(mapOpen);
  mapOpenRef.current = mapOpen;
  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;
  const prefsRef = useRef(prefs);
  /** the floor item the last 'backpack full' toast was about (one toast per item) */
  const lastPackFullRef = useRef<string | null>(null);
  /** Bumped each time the 3D view is rebuilt after a crash, so effects that push state into it run again. */
  const [rendererGen, setRendererGen] = useState(0);
  prefsRef.current = prefs;
  const [hpFlash, setHpFlash] = useState(false);
  const prevHpRef = useRef<number | null>(null);
  const [tipIndex, setTipIndex] = useState<number>(() => {
    try {
      return localStorage.getItem('spd_tips_seen') === '1' ? -1 : 0;
    } catch {
      return -1;
    }
  });
  const seenBossesRef = useRef<Set<string>>(new Set());
  const prevHungerStageRef = useRef<'fed' | 'hungry' | 'starving'>('fed');
  const prevLowHpRef = useRef(false);

  const projectCoopToMirror = useCallback((cs: CoopGameState, myId: string): GameState => {
    const myHero = cs.heroes[myId] ?? cs.heroes[cs.heroOrder[0]];
    return {
      version: SAVE_VERSION, // a solo-shaped mirror, so it carries the solo save version
      config: {
        seed: cs.settings.seed,
        difficulty: cs.settings.difficulty,
        heroClass: myHero.heroClass,
        maxDepth: cs.settings.maxDepth,
      },
      turn: cs.turnId,
      time: cs.time,
      currentDepth: cs.currentDepth,
      floors: withRelicShards(cs),
      hero: { ...myHero, gold: cs.sharedGold },
      scheduler: cs.scheduler,
      identifiedTemplates: cs.identifiedTemplates,
      potionAliases: cs.potionAliases,
      scrollAliases: cs.scrollAliases,
      rngState: cs.rngState,
      nextEntityId: cs.nextEntityId,
      log: cs.log,
      status: cs.status,
      hasAmulet: cs.hasAmulet,
      ascending: cs.ascending,
      chronicle: cs.chronicle,
      ending: cs.ending,
      goldFound: cs.goldFound,
      causeOfDeath: cs.causeOfDeath,
      score: cs.score,
      discoveredEnemies: cs.discoveredEnemies,
      boonOffer: myHero.boonOffer,
      bounty: cs.bounty,
    };
  }, []);

  const soundContext = useCallback(
    (eng: GameEngine, isHero: (actorId: string) => boolean): EventSoundContext => ({
      pan: (x, y) => rendererRef.current?.screenPan(x, y) ?? 0,
      footSurface: (x, y) => footSurface(eng, getTile(eng.getFloor(), x, y)?.type),
      isHero,
      heroMaxHp: eng.state.hero.maxHp,
      heroId: eng.state.hero.id,
      heroPos: { x: eng.state.hero.x, y: eng.state.hero.y },
      ascending: eng.state.ascending,
      describeAttack: (ev) => rendererRef.current?.describeAttack(ev),
      scheduleAttackCue: (delay, cue, actorId) => {
        const renderer = rendererRef.current;
        if (!renderer) return false;
        renderer.scheduleAttackCue(delay, cue, actorId);
        return true;
      },
    }),
    []
  );

  /** World building events, from the solo engine or a co-op packet: the journal is kept on this device. */
  const showNextJournal = useCallback(() => {
    if (journalTimerRef.current) return;
    const next = journalQueueRef.current.shift();
    if (!next) {
      setJournalToast(null);
      return;
    }
    setJournalToast(next);
    journalTimerRef.current = window.setTimeout(() => {
      journalTimerRef.current = 0;
      showNextJournal();
    }, 3600);
  }, []);
  const handleWorldEvent = useCallback(
    (ev: import('../core/types').SimEvent) => {
      if (ev.type === 'discovery') {
        const { isNew } = recordJournalEntry(ev.entry);
        // The party keeps the entry. Only the reader gets a window over the board.
        if (ev.readerId && ev.readerId === (coopStateRef.current ? coopClientRef.current?.playerId : engineRef.current?.state.hero.id)) {
          if (isNew) audioRef.current?.playDiscovery(false);
          setModal((cur) => cur === 'none' ? 'inscription' : cur);
          return;
        }
        if (ev.landmark) audioRef.current?.playDiscovery(true);
        if (!isNew || ev.quiet) return;
        if (!ev.landmark) audioRef.current?.playDiscovery(false);
        journalQueueRef.current.push(ev.entry);
        showNextJournal();
      } else if (ev.type === 'region_enter' && ev.chapter) {
        setChapter({ region: ev.region, depth: ev.depth, subtitle: ev.subtitle.startsWith('Region ') ? undefined : ev.subtitle });
        window.setTimeout(() => setChapter((c) => (c && c.depth === ev.depth ? null : c)), 4600);
      }
    },
    [showNextJournal]
  );

  const replayAudioEvents = useCallback(
    (eng: GameEngine, events: import('../core/types').SimEvent[] = []) => {
      if (prefsRef.current.soundCaptions) for (const ev of events) {
        const c = captionFor(ev, eng.state);
        if (c) showCaption(c);
      }
      const aud = audioRef.current;
      if (!aud) return;
      const ctx = soundContext(eng, (id) => id === eng.state.hero.id || !!coopStateRef.current?.heroes[id]);
      for (const ev of events) playEventSound(aud, ev, ctx);
    },
    [soundContext]
  );

  const applyCoopPacket = useCallback(
    (pkt: { state: CoopGameState; stateRevision?: number; events?: import('../core/types').SimEvent[] }) => {
      const client = coopClientRef.current!;
      const rev = pkt.state.stateRevision ?? pkt.stateRevision ?? pkt.state.turnId;
      const sameSession =
        lastCoopRevRef.current.roomCode === pkt.state.roomCode &&
        lastCoopRevRef.current.seed === pkt.state.settings.seed;
      if (sameSession && rev < lastCoopRevRef.current.rev) {
        return; // Ignore out-of-order / stale packet
      }
      if (!sameSession && lastCoopRevRef.current.roomCode) {
        // a new match in the same room (rematch): its end gets reported and shown again
        reportedFinishRef.current = false;
        setMatchResultsClosed(false);
      }
      lastCoopRevRef.current = {
        roomCode: pkt.state.roomCode,
        seed: pkt.state.settings.seed,
        rev,
      };
      coopNetDiagRef.current.packetsReceived += 1;
      coopNetDiagRef.current.lastRevision = rev;
      coopNetDiagRef.current.lastPacketAt = Date.now();

      coopStateRef.current = pkt.state;
      setCoopState(pkt.state);
      // dev only: browser probes read the client's (already filtered) copy of the match
      if (isDebugHost()) {
        (window as unknown as { __spdCoop?: unknown }).__spdCoop = {
          state: pkt.state,
          me: client.playerId,
          // world-direction commands for multiplayer probes (keys follow the camera)
          send: (cmd: PlayerCommand) => client.sendCommand(cmd, { confirm: true, expectedDepth: pkt.state.currentDepth, expectedTurnId: coopStateRef.current?.turnMode === 'combat' ? coopStateRef.current.turnId : undefined }),
        };
      }
      // one persistent mirror engine, refilled per packet (polish plan phase 5), instead of a new engine each time
      const viewId = coopViewId(pkt.state, client.playerId, spectateTargetRef.current);
      // Team-only competitive spectators can receive a valid fog-only packet with no visible hero.
      // Keep the last renderer state covered until the server provides an allowed perspective.
      if (!viewId || !pkt.state.heroes[viewId]) {
        forceRefresh();
        return;
      }
      const projected = projectCoopToMirror(pkt.state, viewId);
      let mirror = coopMirrorRef.current;
      if (mirror && engineRef.current === mirror) mirror.loadMirrorState(projected);
      else {
        mirror = GameEngine.fromState(projected, { preserveFov: true });
        coopMirrorRef.current = mirror;
      }
      engineRef.current = mirror;
      rendererRef.current?.applyExternalState(mirror, pkt.events ?? []);
      rendererRef.current?.setAimRivals(visibleAimRivals(pkt.state, viewId));
      replayAudioEvents(mirror, pkt.events ?? []);
      for (const ev of pkt.events ?? []) handleWorldEvent(ev);
      const allies = pkt.state.heroOrder
        .filter((id) => id !== viewId)
        .map((id) => pkt.state.heroes[id])
        .filter(Boolean);
      rendererRef.current?.setCoopOverlay(allies, pkt.state.intents, coopPingsRef.current, pkt.state.currentDepth, pkt.state.match ? pkt.state.heroes[client.playerId]?.team ?? 0 : undefined);
      rendererRef.current?.setMatchMarkers(matchMarkers(pkt.state));
      rendererRef.current?.setFlameZones(
        pkt.state.floors[pkt.state.currentDepth]?.width ?? 1,
        pkt.state.match?.flameView?.dark ?? [],
        pkt.state.match?.flameView?.warn ?? []
      );
      // Sync party (including bot teammates) back to Game Night scoreboard
      // A seatless observer must not report the followed hero's progress as their own run.
      const meHero = pkt.state.heroes[client.playerId];
      if (meHero) {
        const party: Record<string, { depth: number; level: number; hp: number; maxHp: number; gold: number; kills: number; score: number; status: 'playing' | 'victory' | 'dead' }> = {};
        for (const hid of pkt.state.heroOrder) {
          const hh = pkt.state.heroes[hid];
          if (!hh) continue;
          party[hid] = {
            depth: pkt.state.currentDepth,
            level: hh.level,
            hp: hh.hp,
            maxHp: hh.maxHp,
            gold: pkt.state.sharedGold,
            kills: hh.kills,
            score: pkt.state.score + hh.kills * 40,
            status: pkt.state.status !== 'playing' ? pkt.state.status : hh.dead ? 'dead' : 'playing',
          };
        }
        const summary = {
          depth: pkt.state.currentDepth,
          level: meHero.level,
          hp: meHero.hp,
          maxHp: meHero.maxHp,
          gold: pkt.state.sharedGold,
          kills: meHero.kills,
          turns: pkt.state.turnId,
          score: pkt.state.score,
          party,
        };
        if (pkt.state.status === 'playing') {
          onSyncProgress?.(summary);
        } else if (!reportedFinishRef.current) {
          reportedFinishRef.current = true;
          const m = pkt.state.match;
          const won = m ? m.winnerTeam === (pkt.state.heroes[client.playerId]?.team ?? -2) : pkt.state.status === 'victory';
          // a co-op expedition earns embers too (not Boss Rush, not competitive matches), once per run and player
          const done = settleCoopRun(pkt.state, client.playerId);
          setSettlement(done);
          if (done.record) {
            setHistory(loadArchive());
            setAchievements(loadUnlockedAchievements());
          }
          playConclusion(won, pkt.state.match ? undefined : pkt.state.ending);
          onFinishRun?.({
            ...summary,
            outcome: won ? 'victory' : 'dead',
            cause: m ? m.endReason : pkt.state.causeOfDeath,
            ...(m ? { match: { code: pkt.state.roomCode, mode: m.mode, winnerTeam: m.winnerTeam } } : {}),
          });
        }
      }
      forceRefresh();
    },
    [projectCoopToMirror, replayAudioEvents, forceRefresh, onSyncProgress, onFinishRun]
  );

  const requestCoopSync = useCallback(async () => {
    if (!coopStateRef.current || !coopClientRef.current) return;
    const res = await coopClientRef.current.requestSync();
    if (res.ok && res.lobby) setCoopLobby(res.lobby);
    if (res.ok && res.packet) applyCoopPacket(res.packet);
  }, [applyCoopPacket]);

  const connectCoop = useCallback(() => {
    const client = coopClientRef.current!;
    client.connect(coopServerUrl, {
      onConnect: () => {
        setCoopConnected(true);
        coopNetDiagRef.current.connected = true;
      },
      onDisconnect: () => {
        setCoopConnected(false);
        coopNetDiagRef.current.connected = false;
        // A restarted server may resume its last saved snapshot at an earlier revision.
        // The new connection's first authoritative packet must be allowed to replace the old view.
        lastCoopRevRef.current.rev = -1;
      },
      onRejoined: (last) => {
        const text = rejoinText(coopStateRef.current, client.playerId, last);
        setToastMsg({ text, tone: 'warn' });
        window.setTimeout(() => setToastMsg((cur) => (cur?.text === text ? null : cur)), 7000);
      },
      onRejoinError: (message) => {
        if (manualRestoreRef.current) { setManualRestore(false); setModal('coop'); }
        setToastMsg({ text: `⚠️ ${message}`, tone: 'warn' });
        window.setTimeout(() => setToastMsg((cur) => (cur?.text === `⚠️ ${message}` ? null : cur)), 5000);
      },
      onLobby: (l) => {
        setCoopLobby(l);
        if (manualRestoreRef.current && l.phase === 'lobby') { setManualRestore(false); setModal('coop'); }
      },
      onState: (pkt) => {
        applyCoopPacket(pkt);
        if (manualRestoreRef.current) setManualRestore(false);
        // the host started (or restarted) the match: whoever still has the lobby open goes in
        if (pkt.state.status === 'playing') setModal((cur) => (cur === 'coop' ? 'none' : cur));
      },
      onPing: (ping) => {
        audioRef.current?.playPickup();
        setCoopPings((prev) => {
          const next = [...prev.slice(-10), ping];
          const cs = coopStateRef.current;
          if (cs) {
            const vid = coopViewId(cs, client.playerId, spectateTargetRef.current);
            const allies = cs.heroOrder.filter((id) => id !== vid).map((id) => cs.heroes[id]).filter(Boolean);
            rendererRef.current?.setCoopOverlay(allies, cs.intents, next, cs.currentDepth, cs.match ? cs.heroes[client.playerId]?.team ?? 0 : undefined);
          }
          return next;
        });
      },
      onChat: (msg) => {
        audioRef.current?.playUI();
        setCoopChat((prev) => [...prev.slice(-30), msg]);
      },
      onError: () => {
        if (!manualRestoreRef.current) return;
        setManualRestore(false);
        setModal('coop');
        setToastMsg({ text: 'Unable to reconnect to the party. Check the connection and try again.', tone: 'warn' });
      },
    });
  }, [coopServerUrl, applyCoopPacket]);

  useEffect(() => {
    if (!manualRestore || manualRestoreStartedRef.current) return;
    manualRestoreStartedRef.current = true;
    connectCoop();
    const timer = window.setTimeout(() => {
      if (!coopStateRef.current) {
        setManualRestore(false);
        setModal('coop');
        setToastMsg({ text: 'The party has not responded. Reconnect from the party lobby.', tone: 'warn' });
      }
    }, COOP_HYDRATE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [manualRestore, connectCoop]);

  /** #85: play an absent teammate's hero, or (null) hand it back to the party AI. */
  const leadHero = useCallback((id: string | null) => {
    void coopClientRef.current?.takeoverHero(id).then((res) => {
      if (res.ok || !res.error) return;
      const text = `⚠️ ${res.error}`;
      setToastMsg({ text, tone: 'warn' });
      window.setTimeout(() => setToastMsg((cur) => (cur?.text === text ? null : cur)), 2600);
    });
  }, []);

  const dispatchCoopOrLocal = useCallback(
    (cmd: PlayerCommand, localFn: () => void): Promise<{ ok: boolean; error?: string }> => {
      const currentCoop = coopStateRef.current;
      if (currentCoop && !mayControlCoop(currentCoop, coopClientRef.current?.playerId ?? '')) {
        return Promise.resolve({ ok: false, error: 'Spectators cannot perform gameplay actions.' });
      }
      // A second press toward a known carving just reopens its text, like tapping it on the map.
      if (cmd.type === 'move' && engineRef.current) {
        const eng = engineRef.current;
        const h = eng.state.hero;
        if (facingInscription(eng.getFloor(), h, h.x + cmd.dx, h.y + cmd.dy)?.read) {
          setModal('inscription');
          return Promise.resolve({ ok: true });
        }
      }
      if (cmd.type === 'use_item' || cmd.type === 'use_ground_item') {
        // Phase 3: using an item is heard as well as seen (a glug, a crunch, a page turning)
        const it = cmd.type === 'use_item'
          ? engineRef.current?.state.hero.inventory.find((i) => i.id === cmd.itemId)
          : engineRef.current?.groundItemsHere().find((i) => i.id === cmd.groundItemId);
        const kind = it?.category === 'potion' || it?.category === 'fuel' ? 'drink' : it?.category === 'food' ? 'eat' : it?.category === 'scroll' ? 'read' : null;
        if (kind) audioRef.current?.playConsume(kind);
      }
      const cs = coopStateRef.current;
      if (cs && coopClientRef.current) {
        coopNetDiagRef.current.lastCommandLabel = cmd.type;
        return coopClientRef.current
          .sendCommand(cmd, {
            ...actingAs(cs, coopClientRef.current.playerId),
            confirm: cs.turnMode !== 'combat' || !planCombatRef.current,
            expectedDepth: cs.currentDepth,
            expectedTurnMode: cs.turnMode,
            expectedTurnId: cs.turnMode === 'combat' ? cs.turnId : undefined,
          })
          .then((res) => {
            coopNetDiagRef.current.lastCommandOk = res.ok;
            coopNetDiagRef.current.lastCommandError = res.error ?? '';
            if (!res.ok && res.error) {
              setToastMsg({ text: `⚠️ ${res.error}`, tone: 'warn' });
              window.setTimeout(() => setToastMsg((cur) => (cur?.text === `⚠️ ${res.error}` ? null : cur)), 2600);
            }
            return res;
          });
      }
      localFn();
      syncAndSave();
      return Promise.resolve({ ok: true });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  /** Gameplay depth phase 2: cycle the torch bright → low → doused (free action, solo or co-op). */
  const cycleTorch = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const cs = coopStateRef.current;
    const me = cs && coopClientRef.current ? cs.heroes[controlledHeroId(cs, coopClientRef.current.playerId)] : eng.state.hero;
    if (!me) return;
    const next = nextStance(me?.torchStance ?? 'bright');
    const floor = cs?.floors[cs.currentDepth] ?? eng.getFloor();
    const lit = revealedByLight(floor, { ...me, torchStance: next });
    const range = noticeRange({ ...me, torchStance: next }, lit, false);
    const text = `${lit ? 'Firelight reveals you. ' : ''}Most foes notice you within ${range} tiles and line of sight.${next === 'doused' ? ' Doused surprise hits deal extra damage; darkness alone does not guarantee surprise.' : ''}`;
    void dispatchCoopOrLocal({ type: 'torch_stance', stance: next }, () => eng.setTorchStance(next)).then((result) => {
      if (!result.ok) return;
      setToastMsg({ text, tone: 'warn', kind: 'torch' });
      window.setTimeout(() => setToastMsg((cur) => cur?.text === text ? null : cur), 4500);
    });
  }, [dispatchCoopOrLocal]);

  /** Co-op rest: wait turn by turn until healed, guttering, hurt, or a foe shows up (polish plan phase 5). */
  const coopRestingRef = useRef(false);
  const coopRest = useCallback(async () => {
    if (coopRestingRef.current) return;
    coopRestingRef.current = true;
    try {
      for (let i = 0; i < 60; i++) {
        const cs = coopStateRef.current;
        const me = cs && coopClientRef.current ? cs.heroes[controlledHeroId(cs, coopClientRef.current.playerId)] : undefined;
        const mirror = engineRef.current;
        if (!cs || !me || cs.status !== 'playing' || cs.turnMode !== 'exploration') break;
        if (me.hp >= me.maxHp || isGuttering(me) || (mirror && mirror.getVisibleEnemies().some((e) => !e.isAlly))) break;
        const hpBefore = me.hp;
        const res = await dispatchCoopOrLocal({ type: 'wait' }, () => {});
        if (!res.ok) break;
        const after = coopStateRef.current?.heroes[controlledHeroId(coopStateRef.current, coopClientRef.current!.playerId)];
        if (after && after.hp < hpBefore) break;
      }
    } finally {
      coopRestingRef.current = false;
    }
  }, [dispatchCoopOrLocal]);

  // Update combat turn countdown display every 250ms in co-op mode
  useEffect(() => {
    if (!coopState || coopState.turnMode !== 'combat' || !coopState.combatDeadline) {
      setCountdownSec(null);
      return;
    }
    const id = window.setInterval(() => {
      setCountdownSec(getCombatTimerState(coopState).remainingSec);
    }, 250);
    return () => window.clearInterval(id);
  }, [coopState]);

  // Seamless Game Night Co-op auto-spawn: 2–4 players immediately appear together in the same 3D level!
  useEffect(() => {
    if (!autoCoop || autoJoinedRef.current) return;
    autoJoinedRef.current = true;
    const client = coopClientRef.current!;
    client.connect(coopServerUrl, {
      onConnect: async () => {
        setCoopConnected(true);
        coopNetDiagRef.current.connected = true;
        coopWarnedRef.current = false;
        const join = () => client.ensureGameNightMatch({
          code: autoCoop.roomCode,
          seed,
          difficulty,
          maxDepth,
          bossRush,
          unlocks: hearthPools(),
          roster: autoCoop.roster,
          myPlayerId: autoCoop.playerId,
          myName: autoCoop.playerName,
          spectator: autoCoop.spectator,
          mode: autoCoop.mode,
          comp: autoCoop.comp,
          matchNo: autoCoop.matchNo,
        });
        let res = await join();
        for (let i = 0; i < 2 && !res.ok && /try again|slow down/i.test(res.error ?? ''); i++) {
          await new Promise((r) => window.setTimeout(r, 1500));
          res = await join();
        }
        if (!res.ok && !coopStateRef.current) {
          // Refused (for example, the seat is in use on another device): say why, never drop into a solo run in silence.
          setCoopFailed(true);
          setToastMsg({ text: `👥 Couldn't join the party: ${res.error ?? 'no answer from the server.'} Playing solo for now.`, tone: 'warn' });
          window.setTimeout(() => setToastMsg((cur) => (cur?.tone === 'warn' ? null : cur)), 10000);
        }
        if (res.ok && res.lobby) setCoopLobby(res.lobby);
        if (res.ok && res.packet) {
          applyCoopPacket(res.packet);
          setModal((cur) => (cur === 'coop' ? 'none' : cur));
        }
      },
      onDisconnect: () => {
        setCoopConnected(false);
        coopNetDiagRef.current.connected = false;
        lastCoopRevRef.current.rev = -1;
      },
      onLobby: (l) => setCoopLobby(l),
      onState: (pkt) => {
        applyCoopPacket(pkt);
        setModal((cur) => (cur === 'coop' ? 'none' : cur));
      },
      onError: () => {
        // The co-op server is down or not deployed: say so once, and the player keeps a solo run.
        setCoopFailed(true);
        if (coopWarnedRef.current) return;
        coopWarnedRef.current = true;
        setToastMsg({ text: '👥 Co-op server unavailable — playing solo for now.', tone: 'warn' });
        window.setTimeout(() => setToastMsg((cur) => (cur?.tone === 'warn' ? null : cur)), 5000);
      },
      onPing: (ping) => {
        audioRef.current?.playPickup();
        setCoopPings((prev) => [...prev.slice(-10), ping]);
      },
      onChat: (msg) => {
        audioRef.current?.playUI();
        setCoopChat((prev) => [...prev.slice(-30), msg]);
      },
    }, { restoreRoom: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCoop]);

  useEffect(() => {
    const onVisible = () => {
      audioRef.current?.onVisibilityChange(document.hidden);
      if (document.visibilityState === 'visible' && coopStateRef.current) {
        void requestCoopSync();
      }
    };
    const onUnlock = () => audioRef.current?.unlock();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pointerdown', onUnlock, { once: true, passive: true });
    window.addEventListener('keydown', onUnlock, { once: true, passive: true });
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('keydown', onUnlock);
    };
  }, [requestCoopSync]);

  // A co-op seat waits for the server's first state, but not forever: past the limit the page plays on solo.
  useEffect(() => {
    if (!autoCoop || coopState) return;
    const id = window.setTimeout(() => setCoopWaitOver(true), COOP_HYDRATE_TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, [autoCoop, coopState]);

  useEffect(() => {
    return () => {
      coopClientRef.current?.disconnect();
    };
  }, []);

  const planSmartPath = useCallback((eng: GameEngine, tx: number, ty: number): { x: number; y: number }[] => {
    const cs = coopStateRef.current;
    if (!cs) return eng.planPathTo(tx, ty);
    const floor = eng.getFloor();
    const hero = eng.state.hero;
    const myId = coopClientRef.current?.playerId ?? hero.id;
    const occupied = new Set<number>();
    const softOccupied = new Set<number>();
    for (const e of floor.enemies) {
      if (e.hp > 0 && getTile(floor, e.x, e.y)?.visible) {
        occupied.add(e.y * floor.width + e.x);
      }
    }
    for (const hid of cs.heroOrder) {
      if (hid === myId) continue;
      const ally = cs.heroes[hid];
      if (ally && !ally.dead) {
        softOccupied.add(ally.y * floor.width + ally.x);
      }
    }
    return findPath(floor, hero.x, hero.y, tx, ty, {
      levitating: hasStatus(hero.statuses, 'levitation'),
      avoidHazards: true,
      occupied,
      softOccupied,
      allowGoalOccupied: true,
    });
  }, []);

  const stopAutoWalk = useCallback((): boolean => {
    const wasActive = autoWalkTimerRef.current !== null;
    autoWalkGenRef.current += 1;
    if (autoWalkTimerRef.current !== null) {
      window.clearInterval(autoWalkTimerRef.current);
      autoWalkTimerRef.current = null;
    }
    rendererRef.current?.setPreviewPath([]);
    return wasActive;
  }, []);

  // Autosave is debounced: a burst of steps (auto-walk, auto-explore) writes once, not every tile.
  const saveTimerRef = useRef<number | null>(null);
  const lastSavedRef = useRef<{ floor: number; turn: number } | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const flushSave = useCallback(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const engine = engineRef.current;
    if (!engine || engine.state.status !== 'playing' || soakRef.current) return; // a soak run is never saved
    const checkpoint = engine.exportState() as GameState & { visualTerrainMemory?: TerrainMemorySnapshot };
    // Local-only presentation state travels atomically with this checkpoint and its rollback copy.
    if (!coopStateRef.current) {
      const memory = rendererRef.current?.exportTerrainMemory(engine);
      if (memory) checkpoint.visualTerrainMemory = memory;
      const camera = rendererRef.current?.exportCamera();
      if (camera) (checkpoint as { visualCamera?: unknown }).visualCamera = camera;
    }
    const onResult = (ok: boolean) => {
      if (engineRef.current !== engine) return;
      if (ok) lastSavedRef.current = { floor: checkpoint.currentDepth, turn: checkpoint.turn };
      setSaveFailed(!ok);
    };
    saveGameSlot(roomSlotKey, checkpoint).then(onResult, () => onResult(false));
  }, [roomSlotKey]);
  const scheduleSave = useCallback(() => {
    if (saveTimerRef.current !== null) return;
    saveTimerRef.current = window.setTimeout(flushSave, 400);
  }, [flushSave]);
  useEffect(() => {
    // Leaving the tab (or a phone suspending it) is not a pause: Torchworn is turn-based and waits as it is. The
    // checkpoint is written, and a walk in progress stops so no steps are taken where the player can't see them.
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return;
      stopAutoWalk();
      flushSave();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flushSave);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flushSave);
      flushSave();
    };
  }, [flushSave, stopAutoWalk]);

  /** The run is over: the light in the room and the music answer it (scene.ts, sound.ts). */
  const playConclusion = useCallback((won: boolean, ending?: GameState['ending']) => {
    const mood = ending ? endingScene(ending, 25).mood : undefined;
    rendererRef.current?.concludeMood(won ? mood ?? null : 'death');
    if (won && !mood) {
      audioRef.current?.playVictorySting();
      rendererRef.current?.celebrate();
    } else if (won) {
      audioRef.current?.playEnding(mood!);
      if (mood === 'dawn' || mood === 'gold') rendererRef.current?.celebrate();
    } else audioRef.current?.playDefeatSting();
  }, []);

  const syncAndSave = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || soakRef.current) return; // soak runs earn nothing: no codex, embers, progress or save
    const h = engine.state.hero;
    const summary = {
      depth: floorNumber(engine.state),
      level: h.level,
      hp: h.hp,
      maxHp: h.maxHp,
      gold: h.gold,
      kills: h.kills,
      turns: engine.state.turn,
      score: engine.state.score,
    };

    // Achievements are announced by the engine's event stream (phase 4); this catches anything a save restored
    engine.checkAchievements();
    const side = isSideRun(engine.state.config);
    // Persistent Codex: what this run has seen joins every earlier run's
    const found = runDiscoveries(engine.state);
    mergeCodex(engine.state.discoveredEnemies, [...engine.state.identifiedTemplates, ...found.items], found);
    if (!testMap && !engine.state.config.bossRush && !side) {
      recordExpeditionProgress(h.deepestFloor, engine.state.visitedRegions);
    }

    if (engine.state.status === 'playing') {
      scheduleSave();
      onSyncProgress?.(summary);
    } else if (!reportedFinishRef.current) {
      reportedFinishRef.current = true;
      const done = testMap ? null : settleRun(engine.state, (i) => engine.getDisplayName(i), freshBadgesRef.current);
      setSettlement(done);
      playConclusion(engine.state.status === 'victory', engine.state.ending);
      deleteGameSlot(roomSlotKey).catch(() => {});
      if (side || !done) return;
      setHistory(loadArchive());
      setAchievements(loadUnlockedAchievements());
      if (done.record && !done.already) {
        saveRunBuildSnapshot({ runId: done.record.id, talents: done.record.talents ?? [], gear: done.record.finalGear ?? [], floorPacing: floorPacingRef.current, mode: 'solo' });
      }
      onFinishRun?.({
        ...summary,
        outcome: engine.state.status,
        cause: engine.state.causeOfDeath,
      });
    }
  }, [roomSlotKey, onSyncProgress, onFinishRun, scheduleSave, playConclusion]);

  // Initialize engine, renderer, and audio once
  useEffect(() => {
    // The page's own run has a fixed id, so a page reloaded after it ended can't earn it again: the seed is known by
    // then. A default seed simply moves on to a new dungeon.
    let own: Pick<GameConfig, 'seed' | 'runId' | 'entry'> = { seed, runId: `${roomSlotKey}:${seed}` };
    if (!testMap && loadProfile().settled.includes(own.runId!)) {
      own = seedIsDefault ? { seed: `${seed.split('-')[0]}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`, runId: newRunId() } : { seed, runId: newRunId(), entry: 'seeded' };
    }
    let cfg: GameConfig = bossRush
      ? { ...own, difficulty, heroClass, maxDepth: 25, bossRush: true }
      : { ...own, difficulty, heroClass, maxDepth: runDepth(maxDepth), ...hearthConfig(heroClass, seed.startsWith('DAILY-') || own.entry === 'seeded') };
    if (!testMap && !autoCoop) cfg = { ...cfg, ...tracesFor(cfg) };
    const engine = new GameEngine(cfg);
    armRanked(engine);
    engineRef.current = engine;
    reportedFinishRef.current = false;

    const audio = new DungeonAudio();
    audio.startAmbience();
    audio.startMusic();
    audioRef.current = audio;

    setHistory(loadArchive());
    importOldRuns().then(setHistory).catch(() => {});
    if (profileIsNewer()) setToastMsg({ text: 'Your journal was written by a newer version of the game. It is shown, but nothing new will be added to it here.', tone: 'warn' });

    const restore = (restored: GameEngine, memory?: unknown, camera?: unknown) => {
      lastSavedRef.current = { floor: restored.state.currentDepth, turn: restored.state.turn };
      engineRef.current = restored;
      const renderer = rendererRef.current;
      renderer?.setEngine(restored);
      if (renderer) {
        renderer.importTerrainMemory(memory);
        renderer.importCamera(camera);
      } else pendingTerrainRef.current = { engine: restored, memory, camera };
      bindSoloEngineRef.current?.(restored);
      restored.state.config.runId ??= newRunId(); // a save from before runs had one
      setTitleOpen(false); // a run under way opens straight into itself
      forceRefresh();
    };
    let active = true;
    const isTestMap = testMap && isDebugHost();
    setSoloHydrated(isTestMap);
    // A stuck IndexedDB must not trap the page behind the veil: after a while the fresh run shows anyway. The timer
    // re-arms once, because while the 3D scene builds the main thread can be busy for seconds: the read's answer and
    // this timer then wait in the same queue, and the first expiry must not win over an answer already waiting.
    let hydrateTimer = 0;
    if (!isTestMap) {
      hydrateTimer = window.setTimeout(() => {
        hydrateTimer = window.setTimeout(() => active && setSoloHydrated(true), 1500);
      }, HYDRATE_TIMEOUT_MS);
    }
    if (isTestMap) engine.debugLoadTestMap(1);
    else void (async () => {
      const saved = await loadGameSlot(roomSlotKey);
      // Game Night slots are scoped to a room and game number. Local restarts can change the seed.
      if (!saved || !active || engineRef.current !== engine || engine.state.turn > 0) return;
      if (saved.config?.seed !== undefined && saved.status !== 'playing') return;
      // the page closed between the end of this run and the save being cleared: it has been paid out, and is over
      if (alreadyOver(saved)) {
        await deleteGameSlot(roomSlotKey);
        return;
      }
      try {
        const { visualTerrainMemory, visualCamera, ...gameState } = saved as GameState & { visualTerrainMemory?: unknown; visualCamera?: unknown };
        const restoredEngine = GameEngine.fromState(gameState);
        armRanked(restoredEngine);
        restore(restoredEngine, visualTerrainMemory, visualCamera);
        return;
      } catch (err) {
        console.warn('[shattered] saved run could not be restored', err);
      }
      const previous = await loadGameSlot(roomSlotKey, true);
      if (!active || engineRef.current !== engine || engine.state.turn > 0) return;
      let recovery: GameEngine | undefined;
      if (previous?.status === 'playing' && !alreadyOver(previous)) {
        try {
          const { visualTerrainMemory: _visualTerrainMemory, visualCamera: _visualCamera, ...gameState } = previous as GameState & { visualTerrainMemory?: unknown; visualCamera?: unknown };
          recovery = GameEngine.fromState(gameState);
          armRanked(recovery);
        } catch {
          // Treat a damaged backup as unavailable.
        }
      }
      if (recovery && window.confirm(`The latest checkpoint could not load. Restore floor ${recovery.state.currentDepth}, turn ${recovery.state.turn}?`)) {
        await quarantineSave(roomSlotKey, saved);
        if (active && engineRef.current === engine && engine.state.turn === 0) {
          restore(recovery, (previous as GameState & { visualTerrainMemory?: unknown }).visualTerrainMemory);
          scheduleSave();
        }
      } else {
        setToastMsg({ text: 'The latest checkpoint could not load. A new run has started.', tone: 'danger' });
        await quarantineSave(roomSlotKey, saved);
      }
    })()
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(hydrateTimer);
        if (active) setSoloHydrated(true);
      });

    const bindEngineAudio = (eng: GameEngine, aud: DungeonAudio) => {
      return eng.events.subscribe((ev) => {
        if (prefsRef.current.localAnalytics) {
          const event = localEventName(ev);
          if (event) recordLocalEvent(event);
        }
        if (prefsRef.current.soundCaptions) {
          const c = captionFor(ev, eng.state);
          if (c) showCaption(c);
        }
        playEventSound(aud, ev, soundContext(eng, (id) => id === eng.state.hero.id || id === 'hero'));
        if (ev.type === 'legacy_met' && !soakRef.current) updateProfile((p) => { if (!p.met.includes(ev.id)) p.met.push(ev.id); });
        if (ev.type === 'achievement') {
          if (soakRef.current) return; // the soak's god-mode bot earns no badges
          // Engine-announced badge (phase 4): persist, and toast only the first time ever
          if (!loadUnlockedAchievements().includes(ev.id)) {
            setAchievements(unlockAchievementIds([ev.id]));
            freshBadgesRef.current.push(ev.id);
            const def = ACHIEVEMENTS.find((a) => a.id === ev.id);
            if (def) setToastMsg({ text: `${def.icon} Badge earned: ${def.name}. ${def.desc}`, tone: 'warn' });
          }
        } else if (ev.type === 'item_pickup') {
          const p = prefsRef.current;
          if (!p.reduceMotion && p.animMode !== 'instant' && !/^Bounty:/.test(ev.itemName)) {
            const from = rendererRef.current?.screenPoint(ev.x, ev.y) ?? null;
            if (ev.gold) flyCoins(from, ev.hoard ? 5 : 1);
            else flyToBag(from);
          }
        } else if (ev.type === 'pack_full') {
          // once per item: the swap sheet opens by itself when it's safe (the effect below), else the HUD chip offers it
          if (lastPackFullRef.current !== ev.itemId) {
            lastPackFullRef.current = ev.itemId;
          }
        } else if (ev.type === 'level_up') {
          setLevelUpDismissed(false);
        } else if (ev.type === 'floor_changed' || ev.type === 'death') {
          setHoverInfo(null);
          setEnemyDetailsOpen(false);
        } else if (ev.type === 'region_enter' && ev.chapter) {
          handleWorldEvent(ev);
        } else if (ev.type === 'region_enter') {
          setRegionBanner({ title: ev.title, subtitle: ev.subtitle });
          window.setTimeout(() => setRegionBanner(null), 2800);
        } else if (ev.type === 'merchant_met') {
          setRegionBanner({ title: ev.title, subtitle: ev.subtitle });
          window.setTimeout(() => setRegionBanner(null), 2800);
        } else if (ev.type === 'discovery') {
          handleWorldEvent(ev);
        } else if (ev.type === 'state_updated') {
          forceRefresh();
        } else if (ev.type === 'challenge_prompt') {
          setChallengeId(ev.challengeId);
          setModal('challenge');
        }
      });
    };

    let unsubscribeEngine: (() => void) | undefined;
    bindSoloEngineRef.current = (current) => {
      unsubscribeEngine?.();
      unsubscribeEngine = bindEngineAudio(current, audio);
    };
    bindSoloEngineRef.current(engine);

    // Self-healing view (render crash): the renderer reports when it can't recover by itself; we then throw it
    // away and build a fresh one on the current engine. Three rebuilds a minute is the most we try.
    const rebuildTimes: number[] = [];
    let rebuildTimer = 0;
    // WebGL refused outright (Chrome blocks a page for a while after its GPU reset, "Web page caused context loss and
    // was blocked"): retrying at once only fails again, so wait with a growing back-off and show the paused overlay.
    // These failures don't count towards the three-a-minute cap above, which is for views that build and then crash.
    const BLOCKED_BACKOFF = [3, 5, 8, 12, 20, 30];
    const BLOCKED_GIVE_UP_MS = 5 * 60000;
    let blockedSince = 0;
    let blockedAttempts = 0;
    const webglAvailable = (): boolean => {
      try {
        const c = document.createElement('canvas');
        const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
        if (!gl || gl.isContextLost()) return false;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return true;
      } catch {
        return false;
      }
    };
    const waitForWebGL = () => {
      if (!active) return;
      const now = Date.now();
      if (!blockedSince) blockedSince = now;
      if (now - blockedSince > BLOCKED_GIVE_UP_MS) {
        setViewDown({ retryAt: 0, gaveUp: true });
        return;
      }
      const delay = BLOCKED_BACKOFF[Math.min(blockedAttempts, BLOCKED_BACKOFF.length - 1)] * 1000;
      blockedAttempts++;
      setViewDown({ retryAt: now + delay, gaveUp: false });
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(() => tryRebuild(true), delay);
    };
    retryViewRef.current = () => {
      if (!active) return;
      window.clearTimeout(rebuildTimer);
      blockedSince = Date.now();
      tryRebuild(true);
    };
    const tryRebuild = (lowGfx: boolean) => {
      if (!active) return;
      if (!webglAvailable()) {
        waitForWebGL();
        return;
      }
      try {
        rendererRef.current?.dispose();
      } catch (err) {
        console.error('[torchworn] dispose of crashed renderer failed', err);
      }
      rendererRef.current = null;
      // a stray canvas from a renderer that died half-built would sit on top of the new one
      viewportRef.current?.querySelectorAll('canvas').forEach((c) => c.remove());
      try {
        mountRenderer(engineRef.current ?? engine, lowGfx ? 'low' : undefined);
      } catch (err) {
        console.error('[torchworn] renderer rebuild failed', err);
        waitForWebGL();
        return;
      }
      const wasDown = blockedSince !== 0;
      blockedSince = 0;
      blockedAttempts = 0;
      setViewDown(null);
      setRendererGen((g) => g + 1);
      setToastMsg({ text: wasDown ? '✅ 3D view is back.' : '✅ View rebuilt.', tone: 'warn' });
      window.setTimeout(() => setToastMsg((cur) => (cur?.text.startsWith('✅') ? null : cur)), 2500);
    };
    const onRenderCrash = () => {
      if (!active) return;
      if (blockedSince) return; // already waiting for the browser to allow WebGL again
      const now = Date.now();
      while (rebuildTimes.length && now - rebuildTimes[0] > 60000) rebuildTimes.shift();
      if (rebuildTimes.length >= 3) {
        setToastMsg({ text: '⚠️ The 3D view keeps failing. Reload the page to carry on: your run is saved.', tone: 'warn' });
        return;
      }
      rebuildTimes.push(now);
      // the second rebuild in a minute also drops to Low graphics, the likeliest thing to be too much for the device
      if (rebuildTimes.length >= 2) setPrefs((prev) => ({ ...prev, gfxQuality: 'low', graphicsOverrides: {} }));
      setToastMsg({ text: '🔧 The view hit a snag. Rebuilding it…', tone: 'warn' });
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(() => tryRebuild(rebuildTimes.length >= 2), 400);
    };

    const mountRenderer = (eng: GameEngine, quality?: 'low' | 'medium' | 'high') => {
      if (!viewportRef.current) return;
      const renderer = new DungeonRenderer(viewportRef.current, eng, {
        onTileHover: (tx, ty) => {
          const eng = engineRef.current;
          if (!eng || eng.state.status !== 'playing') return;
          const nextInfo = eng.inspectTile(tx, ty);
          setHoverInfo((prev) => {
            if (prev?.title !== nextInfo?.title) setEnemyDetailsOpen(false);
            return nextInfo;
          });
          setTurnPreview(computeTurnPreview(eng.state, tx, ty));
          const cell = getTile(eng.getFloor(), tx, ty);
          if (!cell?.explored) {
            rendererRef.current?.setPreviewPath([]);
            return;
          }
          const path = planSmartPath(eng, tx, ty);
          rendererRef.current?.setPreviewPath(path.slice(0, 18));
        },
        onTileClick: (tx, ty) => {
          handleTileClickRef.current(tx, ty);
        },
        onAmbientCue: (kind, pan, vol) => {
          const audio = audioRef.current;
          if (kind === 'splash') audio?.playSplashAt(pan, vol);
          else if (kind === 'bubble') audio?.playBubbleAt(pan, vol);
          else audio?.playDripAt(pan, vol);
        },
        onAmbientField: (f) => audioRef.current?.setSurroundings(f),
        onFloatersUpdate: setFloaters,
        onContextLost: () => {
          // Persist a safer setting for the next restoration or reload, but do not call GL while the context is lost.
          setPrefs((prev) => ({ ...prev, gfxQuality: 'low', graphicsOverrides: {} }));
          setToastMsg({ text: '⚠️ Graphics paused by the device. Restoring the view…', tone: 'warn' });
        },
        onContextRestored: () => {
          applyGfx(rendererRef.current, prefsRef.current.gfxQuality, prefsRef.current.graphicsOverrides ?? {});
          setToastMsg({ text: '✅ Graphics restored.', tone: 'warn' });
          window.setTimeout(() => setToastMsg((cur) => (cur?.text.includes('Graphics restored') ? null : cur)), 3000);
        },
        onAutoQualityChange: (quality, avgFps, direction) => {
          setPrefs((prev) => ({ ...prev, gfxQuality: quality, graphicsOverrides: {} }));
          setToastMsg({
            text: direction === 'up'
              ? `⚙️ Graphics auto-adjusted up to ${quality.toUpperCase()} (steady ${avgFps} fps).`
              : `⚙️ Graphics auto-adjusted to ${quality.toUpperCase()} (${avgFps} fps) for smoother play.`,
            tone: 'warn',
          });
          window.setTimeout(() => setToastMsg((cur) => (cur?.text.includes('Graphics auto-adjusted') ? null : cur)), 4500);
        },
        onRenderRecover: (quality) => {
          if (quality) setPrefs((prev) => ({ ...prev, gfxQuality: quality, graphicsOverrides: {} }));
          setToastMsg({ text: quality ? `🔧 View repaired; graphics set to ${quality.toUpperCase()}.` : '🔧 View repaired.', tone: 'warn' });
          window.setTimeout(() => setToastMsg((cur) => (cur?.text.startsWith('🔧 View repaired') ? null : cur)), 3000);
        },
        onRenderCrash,
      });
      rendererRef.current = renderer;
      if (pendingTerrainRef.current?.engine === eng) {
        renderer.importTerrainMemory(pendingTerrainRef.current.memory);
        renderer.importCamera(pendingTerrainRef.current.camera);
        pendingTerrainRef.current = null;
      }
      const p = prefsRef.current;
      applyGfx(renderer, quality ?? p.gfxQuality, quality ? {} : p.graphicsOverrides ?? {});
      renderer.setAnimationSpeed(p.animMode === 'instant' ? 16 : p.animMode === 'fast' ? 2.5 : 1.0);
      renderer.setReduceMotion(p.reduceMotion);
      renderer.setCombatFeedback(p.combatShake !== false, p.combatHitStop !== false, p.combatParticles !== false, p.combatFlashes !== false, p.combatParticleIntensity ?? 1);
      renderer.setHeroCloak(cloakTint(p.heroTint, loadUnlockedAchievements()));
      renderer.setShapeCues(Boolean(p.shapeCues));
      renderer.setIntentPips(p.intentPips !== false);
      renderer.setCameraMode(p.cameraMode ?? 'classic');
    };
    try {
      mountRenderer(engine);
    } catch (err) {
      // A device may refuse a WebGL context at startup, just as it can lose one later.
      // Keep the engine and its cleanup alive while the normal bounded recovery retries.
      console.error('[torchworn] renderer initialization failed', err);
      waitForWebGL();
    }
    // dev diagnostics heartbeat: GPU-side numbers from whatever view is live (devDiagnostics.ts)
    (window as unknown as TorchwornDiagWindow).__torchwornGpu = () => rendererRef.current?.diagSnapshot();
    // dev hosts only: probes (headless render checks) reach the live engine and view
    if (isDebugHost()) {
      (window as unknown as { __spdDebug?: unknown }).__spdDebug = { engine: () => engineRef.current, renderer: () => rendererRef.current };
    }

    forceRefresh();

    return () => {
      stopAutoWalk();
      active = false;
      window.clearTimeout(rebuildTimer);
      retryViewRef.current = null;
      bindSoloEngineRef.current = null;
      unsubscribeEngine?.();
      rendererRef.current?.dispose();
      rendererRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, [seed, difficulty, roomSlotKey, forceRefresh, stopAutoWalk]);

  const startAutoWalk = useCallback(
    (path: { x: number; y: number }[], onArrive?: () => void) => {
      stopAutoWalk();
      if (path.length === 0) return;
      const queue = [...path];
      rendererRef.current?.setPreviewPath(queue);
      const gen = autoWalkGenRef.current;
      const interrupted = (reason: string) => {
        const text = `Auto-walk stopped: ${reason}`;
        setToastMsg({ text, tone: 'warn' });
        window.setTimeout(() => setToastMsg((cur) => (cur?.text === text ? null : cur)), 2500);
      };

      // Co-op auto-walk: step sequentially awaiting each authoritative server ack so latency never causes stale skips
      if (coopStateRef.current) {
        const startDepth = coopStateRef.current.currentDepth;
        const finalGoal = queue[queue.length - 1];
        let replans = 0;
        let failed = false;
        const runCoopSteps = async () => {
          while (queue.length > 0 && autoWalkGenRef.current === gen) {
            const cs = coopStateRef.current;
            const eng = engineRef.current;
            if (!cs || !eng || cs.status !== 'playing' || cs.turnMode === 'combat' || cs.currentDepth !== startDepth) {
              if (cs?.turnMode === 'combat') interrupted('combat started.');
              break;
            }
            const next = queue.shift()!;
            const dx = next.x - eng.state.hero.x;
            const dy = next.y - eng.state.hero.y;
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
              if (replans < 2) {
                replans++;
                const fresh = planSmartPath(eng, finalGoal.x, finalGoal.y);
                if (fresh.length > 0) {
                  queue.length = 0;
                  queue.push(...fresh);
                  rendererRef.current?.setPreviewPath(queue);
                  continue;
                }
              }
              failed = true;
              interrupted('the route is blocked.');
              break;
            }
            const hpBefore = eng.state.hero.hp;
            const res = await dispatchCoopOrLocal({ type: 'move', dx, dy }, () => {});
            if (autoWalkGenRef.current !== gen) break;
            if (!res.ok) {
              if (replans < 2 && engineRef.current) {
                replans++;
                const fresh = planSmartPath(engineRef.current, finalGoal.x, finalGoal.y);
                if (fresh.length > 0) {
                  queue.length = 0;
                  queue.push(...fresh);
                  rendererRef.current?.setPreviewPath(queue);
                  continue;
                }
              }
              failed = true;
              interrupted(res.error ?? 'the route is blocked.');
              break;
            }
            rendererRef.current?.setPreviewPath(queue);
            if (queue.length === 0) break;
            // Phase 3 pacing: the server reply already spaced the steps; a short gap keeps the walk flowing
            await new Promise((r) => window.setTimeout(r, fastAnim ? 40 : 70));
            const afterCs = coopStateRef.current;
            const afterEng = engineRef.current;
            if (!afterCs || !afterEng || afterCs.turnMode === 'combat' || afterEng.state.hero.hp < hpBefore) {
              if (afterCs?.turnMode === 'combat') interrupted('combat started.');
              else if (afterEng && afterEng.state.hero.hp < hpBefore) interrupted('you took damage.');
              break;
            }
          }
          const arrived = !failed && queue.length === 0 && autoWalkGenRef.current === gen;
          if (autoWalkGenRef.current === gen) stopAutoWalk();
          if (arrived) onArrive?.();
        };
        void runCoopSteps();
        return;
      }

      const stepOnce = () => {
        const eng = engineRef.current;
        if (!eng || eng.state.status !== 'playing' || queue.length === 0) {
          stopAutoWalk();
          return;
        }
        const next = queue.shift()!;
        const dx = next.x - eng.state.hero.x;
        const dy = next.y - eng.state.hero.y;
        const hpBefore = eng.state.hero.hp;
        const moved = eng.moveOrAct(dx, dy);
        syncAndSave();
        if (!moved) {
          interrupted('the route is blocked.');
          stopAutoWalk();
          return;
        }
        // Interrupt auto-walk if hostile enemy becomes visible, hero takes damage, or a DoT turns lethal (#2589 item 2, #2596)
        const hostile = eng.getVisibleEnemies().find((e) => !e.isAlly);
        if (queue.length > 0 && (hostile || eng.state.hero.hp < hpBefore || eng.getDotForecast().lethal)) {
          if (hostile) {
            const dxH = hostile.x - eng.state.hero.x;
            const dyH = hostile.y - eng.state.hero.y;
            const arrow = dxH === 0 && dyH === 0 ? '!' : `${dyH < 0 ? '↑' : dyH > 0 ? '↓' : ''}${dxH < 0 ? '←' : dxH > 0 ? '→' : ''} ${hostile.name}`;
            rendererRef.current?.highlightInterruptedTarget(hostile.x, hostile.y, `! ${arrow}`);
          }
          interrupted(hostile ? `an enemy is in sight.` : eng.state.hero.hp < hpBefore ? 'you took damage.' : 'a status effect is dangerous.');
          stopAutoWalk();
          return;
        }
        rendererRef.current?.setPreviewPath(queue);
        if (queue.length === 0) {
          stopAutoWalk();
          onArrive?.();
        }
      };

      stepOnce();
      if (queue.length > 0 && autoWalkGenRef.current === gen) {
        autoWalkTimerRef.current = window.setInterval(stepOnce, fastAnim ? 45 : 95);
      }
    },
    [stopAutoWalk, syncAndSave, fastAnim, dispatchCoopOrLocal]
  );

  const handleTileClickRef = useRef<(tx: number, ty: number) => void>(() => {});
  const aimQuickslotRef = useRef<(eng: GameEngine, kind: 'throw' | 'zap', itemId: string) => void>(() => {});
  const startWeaponArtRef = useRef<(eng: GameEngine) => void>(() => {});
  // A tap on the diagonal neighbour past a wall corner can't be one step (the corner rule refuses it, and the tap
  // used to do nothing): walk around instead. A foe there is still attacked directly, as before.
  const needsDetour = (eng: GameEngine, dx: number, dy: number, tx: number, ty: number): boolean => {
    const floor = eng.getFloor();
    if (!diagonalBlocked(floor, eng.state.hero.x, eng.state.hero.y, dx, dy)) return false;
    return !floor.enemies.some((e) => e.hp > 0 && e.x === tx && e.y === ty && getTile(floor, tx, ty)?.visible);
  };
  const warnNoWay = (eng: GameEngine, tx: number, ty: number) => {
    if (!getTile(eng.getFloor(), tx, ty)?.explored) return;
    setToastMsg({ text: "Can't find a way there.", tone: 'warn' });
    window.setTimeout(() => setToastMsg((cur) => (cur?.text === "Can't find a way there." ? null : cur)), 2500);
  };
  const flashToast = (text: string) => {
    setToastMsg({ text, tone: 'warn' });
    window.setTimeout(() => setToastMsg((cur) => (cur?.text === text ? null : cur)), 2500);
  };
  /**
   * A tap while aiming a Weapon Art or kick that can't land keeps aim mode on and says why, instead of spending the
   * attempt and dropping out (a tap on the wall behind a foe used to do that). Null when the tap is fine to send.
   */
  const aimRefusal = (eng: GameEngine, mode: NonNullable<TargetMode>, tx: number, ty: number): string | null => {
    if (mode.kind !== 'duelist' && mode.kind !== 'kick') return null;
    const hero = eng.state.hero;
    const floor = eng.getFloor();
    const rival = visibleAimRivals(coopStateRef.current, hero.id).find((h) => h.x === tx && h.y === ty);
    const foe = rival ?? floor.enemies.find((e) => e.hp > 0 && !e.isAlly && e.x === tx && e.y === ty && getTile(floor, tx, ty)?.visible);
    if (mode.kind === 'kick') {
      if (!foe) return 'Tap a ringed foe next to you to kick it.';
      return Math.max(Math.abs(tx - hero.x), Math.abs(ty - hero.y)) === 1 ? null : 'Kick only reaches a foe right next to you.';
    }
    const art = eng.getWeaponArtInfo();
    if (!foe) return `Tap a ringed foe for ${art.name}.`;
    const why = weaponArtBlock(floor, hero, art.range, tx, ty);
    return why ? `${art.name}: ${why}` : null;
  };
  /** Weapon Art button: one foe in reach fires at once, several open aiming, none says so (and spends nothing). */
  const startWeaponArt = (eng: GameEngine) => {
    const hero = eng.state.hero;
    const art = eng.getWeaponArtInfo();
    const ts = weaponArtTargets(eng.getFloor(), hero, art.range, eng.getVisibleEnemies());
    const cs = coopStateRef.current;
    const rivals = visibleAimRivals(cs, hero.id).filter((h) => !weaponArtBlock(eng.getFloor(), hero, art.range, h.x, h.y));
    const targets = [...ts, ...rivals];
    if (targets.length === 1) {
      if (cs) dispatchCoopOrLocal({ type: 'weapon_art', tx: targets[0].x, ty: targets[0].y }, () => {});
      else {
        eng.useWeaponArt(targets[0].x, targets[0].y);
        syncAndSave();
      }
      return;
    }
    if (targets.length === 0) {
      flashToast(art.range === 1 ? `${art.name}: no foe next to you (a wall corner blocks diagonal blows).` : `${art.name}: no foe within ${art.range} tiles.`);
      return;
    }
    setTargetMode({ kind: 'duelist' });
  };
  startWeaponArtRef.current = startWeaponArt;
  aimQuickslotRef.current = (eng, kind, itemId) => {
    const current = targetModeRef.current;
    if (current?.kind !== kind || current.itemId !== itemId) {
      setTargetMode({ kind, itemId });
      return;
    }
    const hero = eng.state.hero;
    const targets = [
      ...eng.getVisibleEnemies().filter((enemy) => !enemy.isAlly),
      ...visibleAimRivals(coopStateRef.current, hero.id),
    ];
    targets.sort((a, b) =>
      Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y)
    );
    if (!targets.length) {
      flashToast('No visible target nearby. Tap a tile to aim.');
      return;
    }
    handleTileClickRef.current(targets[0].x, targets[0].y);
  };
  // Keyboard and gamepad aiming (#94): directions move the marker, Enter / A confirms on it.
  aimStepRef.current = (dx, dy) => {
    const eng = engineRef.current;
    if (!eng || (!targetMode && !pingMode && !orderMode)) return false;
    const floor = eng.getFloor();
    reticleRef.current = stepReticle(reticleRef.current ?? eng.state.hero, dx, dy, floor);
    rendererRef.current?.showReticle(reticleRef.current);
    return true;
  };
  aimConfirmRef.current = () => {
    if (!targetMode && !pingMode && !orderMode) return false;
    const at = reticleRef.current;
    if (at) handleTileClickRef.current(at.x, at.y);
    else flashToast('Move the marker onto a tile first.');
    return true;
  };
  handleTileClickRef.current = (tx: number, ty: number) => {
    const eng = engineRef.current;
    if (!eng || !readyRef.current || eng.state.status !== 'playing' || modal !== 'none') return;

    stopAutoWalk();

    if (testPlacement && testPanel && !coopStateRef.current) {
      if (testPlacement.what === 'enemy') spawnEnemies(eng, testSpec, tx, ty);
      else eng.debugDropItemAt(testSpec.item, tx, ty, testSpec.level, testSpec.qty);
      syncAndSave();
      forceRefresh();
      return;
    }

    if (pingMode && coopStateRef.current) {
      coopClientRef.current?.sendPing(pingMode, tx, ty);
      setPingMode(null);
      return;
    }

    if (orderMode && coopStateRef.current) {
      const om = orderMode;
      setOrderMode(null);
      const foe = eng.getFloor().enemies.find((e) => e.hp > 0 && e.x === tx && e.y === ty && !e.isAlly);
      void coopClientRef.current
        ?.sendCommand({ type: 'party_order', kind: om.kind, tx, ty, targetId: foe?.id, botId: om.botId })
        .then((res) => {
          if (!res.ok) setToastMsg({ text: res.error ?? 'The bots could not take that order.', tone: 'warn' });
        });
      return;
    }

    // Walk up to a wall feature or the wounded explorer, then interact from the right side.
    if (!targetMode) {
      const floorNow = eng.getFloor();
      const tile = getTile(floorNow, tx, ty);
      if (tile?.explored && tile.type === TileType.VaultGate) {
        flashToast(gateHint(floorNow, tx, ty));
        return;
      }
      const m = floorNow.inscription;
      const mark = m?.seen && m.x === tx && m.y === ty ? m : undefined;
      if (mark?.read) {
        setModal('inscription');
        return;
      }
      const sconce = floorNow.sconces?.find((s) => !s.lit && s.x === tx && s.y === ty);
      const ex = floorNow.explorer && floorNow.explorer.state === 'waiting' && floorNow.explorer.x === tx && floorNow.explorer.y === ty;
      const shelf = tile?.type === TileType.Bookshelf;
      const odd = floorNow.strange?.found && floorNow.strange.x === tx && floorNow.strange.y === ty;
      const veil = floorNow.veiled?.seen && !floorNow.veiled.used && floorNow.veiled.x === tx && floorNow.veiled.y === ty ? floorNow.veiled : undefined;
      if (mark || sconce || ex || shelf || odd || veil) {
        const bump = () => {
          const h = engineRef.current?.state.hero;
          if (!h || Math.max(Math.abs(h.x - tx), Math.abs(h.y - ty)) !== 1) return;
          const ddx = tx - h.x;
          const ddy = ty - h.y;
          if (coopStateRef.current) dispatchCoopOrLocal({ type: 'move', dx: ddx, dy: ddy }, () => {});
          else {
            engineRef.current?.moveOrAct(ddx, ddy);
            syncAndSave();
          }
        };
        const hero = eng.state.hero;
        const face = mark ?? sconce ?? veil;
        const stands = face
          ? [{ x: face.fx, y: face.fy }]
          : [-1, 0, 1].flatMap((oy) => [-1, 0, 1].map((ox) => ({ x: tx + ox, y: ty + oy }))).filter((p) => (p.x !== tx || p.y !== ty) && ((!shelf && !odd) || !diagonalBlocked(floorNow, p.x, p.y, tx - p.x, ty - p.y)));
        if (stands.some((p) => p.x === hero.x && p.y === hero.y)) {
          bump();
          return;
        }
        let bestPath: { x: number; y: number }[] = [];
        for (const p of stands) {
          if (!getTile(floorNow, p.x, p.y)?.explored) continue;
          const path = planSmartPath(eng, p.x, p.y);
          if (path.length > 0 && (bestPath.length === 0 || path.length < bestPath.length)) bestPath = path;
        }
        if (bestPath.length > 0) startAutoWalk(bestPath, bump);
        else warnNoWay(eng, tx, ty);
        return;
      }
    }

    // Tapping the alchemy pot or the quest NPC opens it (#2753); from afar, walk up to it first and open on arrival.
    // Both used to do nothing: the pot is not walkable, so a tap planned no path, and bumping an NPC only stepped.
    if (!targetMode) {
      const floorNow = eng.getFloor();
      const npc = floorNow.questNpc;
      const kind: 'alchemy' | 'quest' | null =
        getTile(floorNow, tx, ty)?.type === TileType.AlchemyPot
          ? 'alchemy'
          : npc && !npc.rewardClaimed && npc.x === tx && npc.y === ty
            ? 'quest'
            : null;
      if (kind) {
        const inReach = () => {
          const h = engineRef.current?.state.hero;
          if (!h) return false;
          const d = Math.max(Math.abs(h.x - tx), Math.abs(h.y - ty));
          return kind === 'alchemy' ? d <= 1 : d <= 2;
        };
        if (inReach()) {
          setModal(kind);
          return;
        }
        // shortest walk to any open neighbour of it
        let bestPath: { x: number; y: number }[] = [];
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (!ox && !oy) continue;
            const cell = getTile(floorNow, tx + ox, ty + oy);
            if (!cell?.explored) continue;
            const p = planSmartPath(eng, tx + ox, ty + oy);
            if (p.length > 0 && (bestPath.length === 0 || p.length < bestPath.length)) bestPath = p;
          }
        }
        if (bestPath.length > 0) {
          startAutoWalk(bestPath, () => {
            if (inReach()) setModal(kind);
          });
        } else {
          setToastMsg({ text: kind === 'alchemy' ? 'No way to reach the alchemy pot from here.' : `No way to reach ${npc?.npcName ?? 'them'} from here.`, tone: 'warn' });
        }
        return;
      }
    }

    if (coopStateRef.current) {
      const cs = coopStateRef.current;
      const hero = eng.state.hero;
      const dx = tx - hero.x;
      const dy = ty - hero.y;
      if (targetMode) {
        const why = aimRefusal(eng, targetMode, tx, ty);
        if (why) {
          flashToast(why);
          return;
        }
        if (targetMode.kind === 'throw') dispatchCoopOrLocal({ type: 'throw_item', itemId: targetMode.itemId, tx, ty }, () => {});
        else if (targetMode.kind === 'zap') dispatchCoopOrLocal({ type: 'zap_item', itemId: targetMode.itemId, tx, ty }, () => {});
        else if (targetMode.kind === 'duelist') dispatchCoopOrLocal({ type: 'weapon_art', tx, ty }, () => {});
        else if (targetMode.kind === 'kick') dispatchCoopOrLocal({ type: 'kick', tx, ty }, () => {});
        setTargetMode(null);
        return;
      }
      // Clicking a downed adjacent teammate revives them; clicking an adjacent bot (or doorway teammate) swaps past them!
      const clickedAlly = cs.heroOrder
        .filter((id) => id !== coopClientRef.current!.playerId)
        .map((id) => cs.heroes[id])
        .find((a) => a && !a.dead && a.x === tx && a.y === ty);
      const myTeamNow = cs.heroes[coopClientRef.current!.playerId]?.team ?? 0;
      if (clickedAlly && cs.match && (clickedAlly.team ?? 0) !== myTeamNow) {
        // a rival: strike (or finish) when adjacent, otherwise close in
        if (Math.max(Math.abs(dx), Math.abs(dy)) <= 1) dispatchCoopOrLocal({ type: 'move', dx, dy }, () => {});
        else {
          const path = planSmartPath(eng, tx, ty);
          if (path.length > 0) dispatchCoopOrLocal({ type: 'move', dx: path[0].x - hero.x, dy: path[0].y - hero.y }, () => {});
          else warnNoWay(eng, tx, ty);
        }
        return;
      }
      if (clickedAlly && Math.max(Math.abs(dx), Math.abs(dy)) <= 1) {
        if (clickedAlly.downed) {
          dispatchCoopOrLocal({ type: 'revive', targetHeroId: clickedAlly.id }, () => {});
          return;
        }
        // Adjacent bot or teammate on a doorway: swap positions smoothly instead of blocking with a Trade popup!
        const clickedTile = getTile(eng.getFloor(), tx, ty);
        const onDoor = clickedTile?.type === TileType.DoorOpen || clickedTile?.type === TileType.DoorClosed;
        if (clickedAlly.isBot || onDoor) {
          dispatchCoopOrLocal({ type: 'move', dx, dy }, () => {});
          return;
        }
        setModal('trade');
        return;
      }
      if (tx === hero.x && ty === hero.y) {
        const cell = getTile(eng.getFloor(), tx, ty);
        if (cell?.type === TileType.StairsDown || cell?.type === TileType.StairsUp) {
          dispatchCoopOrLocal({ type: 'stairs' }, () => {});
        } else {
          dispatchCoopOrLocal({ type: 'wait' }, () => {});
        }
        return;
      }
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && !needsDetour(eng, dx, dy, tx, ty)) {
        dispatchCoopOrLocal({ type: 'move', dx, dy }, () => {});
      } else {
        const path = planSmartPath(eng, tx, ty);
        if (path.length > 0) {
          if (cs.turnMode === 'exploration') {
            startAutoWalk(path);
          } else {
            dispatchCoopOrLocal({ type: 'move', dx: path[0].x - hero.x, dy: path[0].y - hero.y }, () => {});
          }
        } else {
          warnNoWay(eng, tx, ty);
        }
      }
      return;
    }

    if (targetMode) {
      const why = aimRefusal(eng, targetMode, tx, ty);
      if (why) {
        flashToast(why);
        return;
      }
      if (targetMode.kind === 'throw') eng.throwItem(targetMode.itemId, tx, ty);
      else if (targetMode.kind === 'zap') eng.zapItem(targetMode.itemId, tx, ty);
      else if (targetMode.kind === 'duelist') eng.useDuelistAbility(tx, ty);
      else if (targetMode.kind === 'kick') eng.kickAt(tx, ty);
      else if (targetMode.kind === 'flare') eng.tossFlare(tx, ty);
      setTargetMode(null);
      syncAndSave();
      return;
    }

    const hero = eng.state.hero;
    if (tx === hero.x && ty === hero.y) {
      const cell = getTile(eng.getFloor(), tx, ty);
      if (cell?.type === TileType.StairsDown || cell?.type === TileType.StairsUp) {
        eng.useStairs();
      } else {
        eng.waitTurn();
      }
      syncAndSave();
      return;
    }

    const dx = tx - hero.x;
    const dy = ty - hero.y;
    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && !needsDetour(eng, dx, dy, tx, ty)) {
      const targetCell = getTile(eng.getFloor(), tx, ty);
      if (targetCell?.type === TileType.Chasm && !hero.statuses.some((s) => s.kind === 'levitation')) {
        setChasmPrompt(true);
        return;
      }
      eng.moveOrAct(dx, dy);
      syncAndSave();
      return;
    }

    const path = eng.planPathTo(tx, ty);
    if (path.length > 0) {
      startAutoWalk(path);
    } else {
      warnNoWay(eng, tx, ty);
    }
  };

  // Keyboard controls (WASD / Arrows / Numpad / Q&E rotate / Space wait / S search / I inventory / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // typing goes to the field, but Escape still closes the window around it
      if (e.key !== 'Escape' && (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        return;
      }
      // Let focused controls handle their own keyboard activation without also taking a game turn.
      if ((e.key === ' ' || e.key === 'Enter') && e.target instanceof Element && e.target.closest('button, a[href], [role="button"], [contenteditable="true"]')) return;
      if (e.key === 'Escape' && titleOpen) { // over the title there is no game to pause, only a window to close
        if (abandonAskRef.current) setAbandonAsk(null);
        else setModal('none');
        return;
      }
      const eng = engineRef.current;
      // still restoring the saved run: a key now would take a turn on the placeholder run (and block the restore)
      if (!eng || !readyRef.current) return;

      if (photoModeRef.current && e.key !== 'Escape') return;
      if (e.key === 'Escape') {
        // Close the top window before any HUD hints or controls that it hides.
        stopAutoWalk();
        if (photoModeRef.current) {
          setPhotoModeOn(false);
          return;
        }
        if (abandonAskRef.current) {
          setAbandonAsk(null);
          return;
        }
        if (modal !== 'none') {
          setModal('none');
          return;
        }
        if (chasmPromptRef.current) {
          setChasmPrompt(false);
          return;
        }
        if (tipOpenRef.current) {
          setTipIndex(-1);
          try { localStorage.setItem('spd_tips_seen', '1'); } catch {}
          return;
        }
        if (ctxTipRef.current) {
          setCtxTip(null);
          return;
        }
        if (targetModeRef.current) {
          setTargetMode(null);
          return;
        }
        if (mapOpenRef.current) {
          setMapOpen(false);
          return;
        }
        if (menuOpenRef.current) {
          setMenuOpen(false);
          return;
        }
        setModal('pause');
        return;
      }
      if (modal !== 'none' || titleOpen || windowInWay(rootRef.current) || abandonAskRef.current || !readyRef.current || (eng.state.hasAmulet && !eng.state.ascending) || (eng.state.boonOffer?.length ?? 0) > 0) return;

      const binds = prefsRef.current.keyBindings;
      const action = actionForKey(e.key, binds);
      if (action === 'rotateLeft') {
        rendererRef.current?.rotateBy(-Math.PI / 2);
        return;
      }
      if (action === 'rotateRight') {
        rendererRef.current?.rotateBy(Math.PI / 2);
        return;
      }
      if (action === 'inventory') {
        setModal('inventory');
        return;
      }
      if (action === 'journal') {
        setModal('journal');
        return;
      }
      if (action === 'look') {
        setModal('look');
        return;
      }
      if (action === 'heroStats') {
        setModal('hero');
        return;
      }
      if (action === 'recenter') {
        rendererRef.current?.recenter();
        return;
      }
      if (action === 'help') {
        e.preventDefault();
        setModal('shortcuts');
        return;
      }

      if (eng.state.status !== 'playing') return;

      // #56: Quick-swap 2-slot loadout preset (Shift+X so X stays bound to Auto-explore)
      if (e.shiftKey && (e.key === 'x' || e.key === 'X')) {
        e.preventDefault();
        eng.quickSwapLoadout();
        return;
      }

      // Top-row Digit1..Digit4 trigger Quickslots 1..4 (preserving Numpad 1..9 for diagonal movement)
      if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' || e.code === 'Digit4') {
        if (e.repeat) return;
        const slotIdx = Number(e.code.slice(5)) - 1;
        const qid = eng.state.hero.quickslots[slotIdx];
        const qItem =
          qid
            ? eng.state.hero.inventory.find((i) => i.id === qid) ??
              (eng.state.hero.equipment.weapon?.id === qid ? eng.state.hero.equipment.weapon : null)
            : null;
        if (qItem) {
          e.preventDefault();
          stopAutoWalk();
          if (qItem.category === 'thrown') {
            aimQuickslotRef.current(eng, 'throw', qItem.id);
          } else if (qItem.category === 'wand' || qItem.templateId === 'mages_staff') {
            aimQuickslotRef.current(eng, 'zap', qItem.id);
          } else if (qItem.templateId === 'scroll_upgrade' || qItem.templateId === 'scroll_identify') {
            setModal('inventory');
          } else {
            dispatchCoopOrLocal(
              qItem.templateId === 'cloak_of_shadows'
                ? { type: 'activate_cloak' }
                : qItem.category === 'weapon' || qItem.category === 'armor' || qItem.category === 'ring'
                  ? { type: 'equip_item', itemId: qItem.id }
                  : { type: 'use_item', itemId: qItem.id },
              () => eng.useItem(qItem.id)
            );
          }
          return;
        }
      }

      const step = moveForKey(e.key, binds);

      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement) && aimConfirmRef.current()) {
        e.preventDefault();
        return;
      }
      if (step) {
        e.preventDefault();
        if (stopAutoWalk()) return;
        if (aimStepRef.current(step[0], step[1])) return;
        const [dx, dy] = step;
        dispatchCoopOrLocal({ type: 'move', dx, dy }, () => eng.moveOrAct(dx, dy));
      } else if (action === 'wait') {
        e.preventDefault();
        stopAutoWalk();
        const atk = findWaitAttackStep(eng.state.hero, eng.getFloor());
        if (atk) dispatchCoopOrLocal({ type: 'move', dx: atk.dx, dy: atk.dy }, () => eng.moveOrAct(atk.dx, atk.dy));
        else dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
      } else if (action === 'weaponArt') {
        // #2776: the HUD button's own path (one target fires, several open aiming)
        e.preventDefault();
        stopAutoWalk();
        const h = eng.state.hero;
        if (h.maxWeaponCharges > 0 && h.weaponCharges > 0) startWeaponArtRef.current(eng);
      } else if (action === 'throw') {
        e.preventDefault();
        stopAutoWalk();
        const h = eng.state.hero;
        const thrown = h.inventory.filter((i) => i.category === 'thrown');
        const pick = thrown.find((i) => h.quickslots.includes(i.id)) ?? thrown[0];
        if (pick) setTargetMode({ kind: 'throw', itemId: pick.id });
      } else if (action === 'search') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'search' }, () => eng.searchArea());
      } else if (action === 'rest') {
        e.preventDefault();
        stopAutoWalk();
        if (!coopStateRef.current) {
          eng.restUntilHealed();
          syncAndSave();
        } else void coopRest();
      } else if (action === 'autoExplore') {
        e.preventDefault();
        if (autoWalkTimerRef.current !== null) {
          stopAutoWalk();
          return;
        }
        const target = eng.findAutoExploreTarget();
        if (target) {
          const path = planSmartPath(eng, target.x, target.y);
          if (path.length > 0) startAutoWalk(path);
        } else {
          const msg = eng.getVisibleEnemies().some((foe) => !foe.isAlly)
            ? 'Cannot auto-explore with an enemy in sight.'
            : 'Floor explored — head to the stairs.';
          setToastMsg({ text: msg, tone: 'warn' });
          window.setTimeout(() => setToastMsg((cur) => (cur?.text === msg ? null : cur)), 2400);
        }
      } else if (action === 'kick') {
        e.preventDefault();
        stopAutoWalk();
        if (coopStateRef.current) {
          const ts = eng.getKickTargets();
          if (ts[0]) dispatchCoopOrLocal({ type: 'kick', tx: ts[0].x, ty: ts[0].y }, () => {});
        } else {
          const ts = eng.getKickTargets();
          if (ts.length === 1) {
            eng.kickAt(ts[0].x, ts[0].y);
            syncAndSave();
          } else if (ts.length > 1) {
            setTargetMode({ kind: 'kick' });
          }
        }
      } else if (action === 'brace') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'brace' }, () => eng.brace());
      } else if (action === 'crackDoor') {
        e.preventDefault();
        stopAutoWalk();
        const d = eng.getAjarDoors()[0];
        if (d) dispatchCoopOrLocal({ type: 'crack_door', x: d.x, y: d.y }, () => eng.toggleDoorAjar(d.x, d.y));
      } else if (action === 'closeDoor') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'close_door' }, () => eng.closeDoor());
      } else if (action === 'sneak') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'sneak' }, () => eng.toggleSneak());
      } else if (action === 'torch') {
        e.preventDefault();
        cycleTorch();
      } else if (action === 'stairs') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'stairs' }, () => eng.useStairs());
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [titleOpen, modal, stopAutoWalk, syncAndSave]);

  // Contextual tips: after each turn, show the first unseen tip whose system just appeared (solo only)
  useEffect(() => {
    if (!prefs.contextTips) setCtxTip(null);
  }, [prefs.contextTips]);

  useEffect(() => {
    if (!ready || titleOpen || !prefs.contextTips || ctxTip || coopState || modal !== 'none' || tipOpenRef.current) return;
    const eng = engineRef.current;
    const st = eng?.state;
    if (!eng || !st) return;
    const next = nextContextTip(st, loadSeenContextTips());
    // Combat guidance is relevant at the first threat; defer other tips until it is safe.
    if (next?.id !== 'first_threat' && eng.getVisibleEnemies().some((e) => !e.isAlly && e.aiState !== 'sleeping')) return;
    if (next) {
      markContextTipSeen(next.id);
      setCtxTip(next);
    }
  }, [tick, ready, prefs.contextTips, ctxTip, coopState, modal]);

  // Danger confirms follow the setting on whichever engine is current (new runs, restores and co-op mirrors too)
  useEffect(() => {
    if (engineRef.current) engineRef.current.confirmDangers = !prefs.skipConfirms;
  });

  // Apply user graphics/audio/animation preferences whenever they change
  useEffect(() => {
    savePrefs(prefs);
    if (!rendererRef.current?.contextLost) applyGfx(rendererRef.current, prefs.gfxQuality, prefs.graphicsOverrides ?? {});
    rendererRef.current?.setAnimationSpeed(prefs.animMode === 'instant' ? 16 : prefs.animMode === 'fast' ? 2.5 : 1.0);
    rendererRef.current?.setReduceMotion(prefs.reduceMotion);
    rendererRef.current?.setCombatFeedback(prefs.combatShake !== false, prefs.combatHitStop !== false, prefs.combatParticles !== false, prefs.combatFlashes !== false, prefs.combatParticleIntensity ?? 1);
    rendererRef.current?.setMindEffects(prefs.mindEffects ?? 'full', Boolean(prefs.steadyFlame));
    rendererRef.current?.setShapeCues(Boolean(prefs.shapeCues));
    rendererRef.current?.setIntentPips(prefs.intentPips !== false);
    rendererRef.current?.setCameraMode(prefs.cameraMode ?? 'classic');
    audioRef.current?.setSettings({
      muted,
      masterVolume: prefs.masterVolume ?? 1,
      sfxVolume: prefs.sfxVolume,
      musicVolume: prefs.musicVolume,
      ambienceVolume: prefs.ambienceVolume,
      uiVolume: prefs.uiVolume,
      accessibilityCuesEnabled: Boolean(prefs.audioCues),
      unsettlingVolume: prefs.unsettlingVolume ?? 0.7,
    });
  }, [prefs, muted, rendererGen]);

  // Loot landing in view chimes by rarity (#76), and the audio guide sounds what is near (#79)
  const knownLootRef = useRef<{ floor: unknown; ids: Set<string> }>({ floor: null, ids: new Set() });
  useEffect(() => {
    const eng = engineRef.current;
    const aud = audioRef.current;
    if (!eng || !aud || !ready) return;
    const f = eng.getFloor();
    const h = eng.state.hero;
    const fresh = f.groundItems.filter((g) => !knownLootRef.current.ids.has(g.item.id));
    const key = `${eng.state.config.seed}:${f.depth}`;
    const sameFloor = knownLootRef.current.floor === key;
    knownLootRef.current = { floor: key, ids: new Set(f.groundItems.map((g) => g.item.id)) };
    if (sameFloor && fresh.length) {
      const seen = fresh.filter((g) => getTile(f, g.x, g.y)?.visible);
      const best = seen.sort((a, b) => rarityRank(itemRarity(b.item)) - rarityRank(itemRarity(a.item)))[0];
      if (best) aud.playLootDrop(rarityRank(itemRarity(best.item)), rendererRef.current?.screenPan(best.x, best.y) ?? 0, Math.hypot(best.x - h.x, best.y - h.y));
    }
    if (prefsRef.current.audioCues) aud.playNearbyAccessibilityCues(nearbyAudioCues(f, h, (x, y) => rendererRef.current?.screenPan(x, y) ?? 0));
  }, [tick, ready]);

  useEffect(() => {
    rendererRef.current?.setHeroCloak(cloakTint(prefs.heroTint, achievements));
    forceRefresh();
  }, [prefs.heroTint, achievements, forceRefresh]);

  // Delay Run Summary modal on death so the 3D hero death animation plays unobstructed
  const runStatus = engineRef.current?.state.status;
  useEffect(() => {
    if (!runStatus || runStatus === 'playing') {
      setShowEndModal(false);
      return;
    }
    const e = engineRef.current;
    const still = prefs.reduceMotion || prefs.animMode === 'instant';
    const match = Boolean(coopStateRef.current?.match);
    // the scenes (RunEnd.tsx) hand over by themselves: an ending when it has been read, a death after a moment
    if (!match && runStatus === 'victory' && e?.state.ending) return;
    if (!match && runStatus === 'dead' && !still) return;
    const delayMs = still ? 220 : runStatus === 'dead' ? 1600 : 450;
    const showSummary = () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onSkip);
      setShowEndModal(true);
    };
    const onSkip = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        showSummary();
      }
    };
    const id = window.setTimeout(showSummary, delayMs);
    window.addEventListener('keydown', onSkip);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onSkip);
    };
  }, [runStatus, prefs.reduceMotion, prefs.animMode]);

  // Adaptive combat music layer (#2567) + HP damage flash (#2574)
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const fl = eng.getFloor();
    const h = eng.state.hero;
    const hasVisibleEnemy =
      eng.state.status === 'playing' &&
      fl.enemies.some((e) => e.hp > 0 && Boolean(getTile(fl, e.x, e.y)?.visible));
    audioRef.current?.setInCombat(hasVisibleEnemy);

    if (prevHpRef.current !== null && h.hp < prevHpRef.current && !prefs.reduceMotion) {
      setHpFlash(true);
      const tid = window.setTimeout(() => setHpFlash(false), 360);
      prevHpRef.current = h.hp;
      return () => window.clearTimeout(tid);
    }
    prevHpRef.current = h.hp;
  }, [tick, prefs.reduceMotion]);

  useEffect(() => {
    reticleRef.current = null;
  }, [targetMode, pingMode, orderMode]);

  // Windows: focus the top one when it opens, keep Tab inside it, hand focus back when it closes
  // windows drawn from the run's state (relic, edge, preparation, Boss Rush, chasm) count too: read them off the page
  const [stateWindow, setStateWindow] = useState<string | null>(null);
  useEffect(() => {
    const now = windowInWay(rootRef.current);
    if (now !== stateWindow) setStateWindow(now);
  });
  const windowOpen = modal !== 'none' || !!abandonAsk || !!ctxTip || !!stateWindow;
  useEffect(() => {
    if (!windowOpen) return;
    const before = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => {
      const top = topDialog(rootRef.current);
      if (!top) return;
      // a choice that lasts the run opens mid-fight: focus the window, not its first option, so a held key can't take it
      if (modal === 'none' && !abandonAskRef.current && !ctxTip && !top.contains(document.activeElement)) {
        top.tabIndex = -1;
        top.focus({ preventScroll: true });
      }
      enterDialog(top);
    });
    const onTab = (e: KeyboardEvent) => {
      const top = topDialog(rootRef.current);
      if (top) handleModalKeyNav(top, e);
    };
    window.addEventListener('keydown', onTab);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onTab);
      if (before && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, [windowOpen, modal, abandonAsk, ctxTip, stateWindow]);

  // Gamepad: in play, stick/D-pad move, A stairs-or-wait, B search, X bag, Y auto-explore, LB/RB rotate,
  // Start pause, Back journal. In a window, D-pad/stick move focus, A presses, B/Start go back.
  // While aiming, D-pad/stick move the marker, A confirms, B cancels.
  const [padActive, setPadActive] = useState(false);
  const padActiveRef = useRef(false);
  const startAutoWalkRef = useRef(startAutoWalk);
  startAutoWalkRef.current = startAutoWalk;
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    let raf = 0;
    let lastMove = 0;
    let prev: boolean[] = [];
    const sendEscape = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    const markPad = (on: boolean) => {
      if (padActiveRef.current === on) return;
      padActiveRef.current = on;
      document.body.classList.toggle('spd-pad-active', on);
      setPadActive(on);
    };
    const offPad = () => markPad(false);
    window.addEventListener('mousemove', offPad);
    window.addEventListener('touchstart', offPad);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const pad = [...(navigator.getGamepads() ?? [])].find((p) => p && p.connected);
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const before = prev;
      const tapped = (i: number) => pressed[i] && !before[i];
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      let dx = ax < -0.5 ? -1 : ax > 0.5 ? 1 : 0;
      let dy = ay < -0.5 ? -1 : ay > 0.5 ? 1 : 0;
      if (pressed[12]) dy = -1;
      if (pressed[13]) dy = 1;
      if (pressed[14]) dx = -1;
      if (pressed[15]) dx = 1;
      const anyInput = pressed.some(Boolean) || dx !== 0 || dy !== 0;
      prev = pressed;
      if (!anyInput) {
        lastMove = 0;
        return;
      }
      markPad(true);
      const now = performance.now();
      const top = topDialog(rootRef.current);
      // the title and the scenes that close a run are screens of their own, with nothing of the game under them
      const screen = top ? null : rootRef.current?.querySelector<HTMLElement>('.spd-ending, .spd-death-scene, .spd-title');
      if (screen) {
        if ((dx !== 0 || dy !== 0) && now - lastMove > 180) {
          lastMove = now;
          moveFocusGrid(screen, dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : 'right');
        }
        if (tapped(0)) {
          const a = document.activeElement as HTMLElement | null;
          (a && screen.contains(a) ? a : screen).click();
        }
        return;
      }
      const inWindow = !!top && (top.classList.contains('spd-modal') || top.classList.contains('spd-confirm') || top.classList.contains('spd-tip-card'));

      if (inWindow && top) {
        if ((dx !== 0 || dy !== 0) && now - lastMove > 180) {
          lastMove = now;
          moveFocusGrid(top, dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : 'right');
        }
        if (tapped(0)) {
          const a = document.activeElement as HTMLElement | null;
          if (a && top.contains(a)) a.click();
          else moveFocus(top, 1);
        }
        if (tapped(1) || tapped(9)) sendEscape();
        return;
      }

      const eng = engineRef.current;
      if (tapped(9)) {
        setModal('pause');
        return;
      }
      if (!eng || eng.state.status !== 'playing') return;
      if ((dx !== 0 || dy !== 0) && now - lastMove > 190) {
        lastMove = now;
        if (stopAutoWalk()) return;
        if (aimStepRef.current(dx, dy)) return;
        dispatchCoopOrLocal({ type: 'move', dx, dy }, () => eng.moveOrAct(dx, dy));
      } else if (tapped(0)) {
        if (aimConfirmRef.current()) return;
        stopAutoWalk();
        const onStairs = (() => {
          const c = getTile(eng.getFloor(), eng.state.hero.x, eng.state.hero.y);
          return c?.type === TileType.StairsDown || c?.type === TileType.StairsUp;
        })();
        if (onStairs) dispatchCoopOrLocal({ type: 'stairs' }, () => eng.useStairs());
        else dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
      } else if (tapped(1)) {
        if (targetModeRef.current) {
          setTargetMode(null);
          return;
        }
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'search' }, () => eng.searchArea());
      } else if (tapped(2)) {
        setModal('inventory');
      } else if (tapped(3)) {
        stopAutoWalk();
        const target = eng.findAutoExploreTarget();
        if (target) {
          const path = eng.planPathTo(target.x, target.y);
          if (path.length > 0) startAutoWalkRef.current(path);
        }
      } else if (tapped(4)) {
        rendererRef.current?.rotateBy(-Math.PI / 2);
      } else if (tapped(5)) {
        rendererRef.current?.rotateBy(Math.PI / 2);
      } else if (tapped(8)) {
        setModal('journal');
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', offPad);
      window.removeEventListener('touchstart', offPad);
      document.body.classList.remove('spd-pad-active');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll combat log reliably after React commits new lines, sync regional music,
  // trigger Boss Intro Banner, Low-HP heartbeat, and Hunger transition toast.
  const lastLogId = engineRef.current?.state.log[engineRef.current.state.log.length - 1]?.id ?? 0;
  useEffect(() => {
    const scrollToBottom = () => {
      if (logBoxRef.current) {
        logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
      }
    };
    scrollToBottom();
    const raf = requestAnimationFrame(scrollToBottom);
    const curEng = engineRef.current;
    if (curEng) {
      const fl = curEng.getFloor();
      audioRef.current?.setRegion(fl.region, fl.depth);

      // Boss Intro Banner when first spotting a boss on a floor
      const boss = fl.enemies.find((e) => e.isBoss && e.hp > 0);
      if (boss) {
        const cell = getTile(fl, boss.x, boss.y);
        const key = `${fl.depth}:${boss.id}`;
        if ((cell?.visible || boss.alerted) && !seenBossesRef.current.has(key)) {
          seenBossesRef.current.add(key);
          const BOSS_TITLES: Record<string, string> = {
            mire_sovereign: 'Blight of the Sunken Cisterns',
            razor_phantom: 'Master of the Iron Gaol',
            ironclad_colossus: 'Ancient Construct of the Crystal Warren',
            sovereign_auric: 'Undying Ruler of the Gilded Underhold',
            vaelor: 'Burning Heart of the Ashen Sanctum',
          };
          setBossBanner({ name: boss.name, subtitle: BOSS_TITLES[boss.kind] ?? 'Floor Guardian', line: BOSS_INTRO_LINE[boss.kind] });
          audioRef.current?.playBossIntro(boss.kind);
          window.clearTimeout(bossBannerTimer.current);
          bossBannerTimer.current = window.setTimeout(() => setBossBanner(null), 3600);
        }
        // a new stage of the fight: name it (loading into the middle of one stays quiet)
        const stage = boss.bossPhase ?? 1;
        const shown = bossStageRef.current.get(key);
        bossStageRef.current.set(key, stage);
        if (shown !== undefined && stage > shown && isStagedBoss(boss.kind) && !coopStateRef.current?.match) {
          const goal = wardStatus(fl, boss);
          setBossBanner({
            stage: STAGE_NUMERAL[stage],
            name: stageName(boss.kind, stage),
            subtitle: boss.name,
            line: goal ? `Warded: destroy ${goal.label}` : undefined,
          });
          window.clearTimeout(bossBannerTimer.current);
          bossBannerTimer.current = window.setTimeout(() => setBossBanner(null), 2400);
        }
      }

      // Low-HP heartbeat & Hunger stage one-time toast
      const h = curEng.state.hero;
      if (curEng.state.status === 'playing') {
        const isLow = h.hp > 0 && h.hp / Math.max(1, h.maxHp) <= 0.25;
        if (isLow && !prevLowHpRef.current) {
          audioRef.current?.playHeartbeat();
        }
        prevLowHpRef.current = isLow;

        const fuel = torchFuel(h);
        const hStage: 'fed' | 'hungry' | 'starving' = fuel <= 0 ? 'starving' : fuel <= TORCH_LOW ? 'hungry' : 'fed';
        if (hStage !== prevHungerStageRef.current) {
          if (hStage === 'hungry' && prevHungerStageRef.current === 'fed') {
            setToastMsg({ text: '🕯️ Your torch is burning low — pour lamp oil from your bag, or kindle a wall sconce.', tone: 'warn' });
            window.setTimeout(() => setToastMsg((cur) => (cur?.tone === 'warn' ? null : cur)), 3200);
          } else if (hStage === 'starving') {
            audioRef.current?.playExtinguish();
            setToastMsg({ text: '⚠️ Your torch has guttered out — your wounds won\'t mend in the dark! Refuel now.', tone: 'danger' });
            window.setTimeout(() => setToastMsg((cur) => (cur?.tone === 'danger' ? null : cur)), 3600);
          }
          prevHungerStageRef.current = hStage;
        }
      }
    }
    return () => cancelAnimationFrame(raf);
  }, [tick, lastLogId, mobileLogOpen]);

  /** Ask before throwing away a run that has real progress; a fresh or finished run restarts straight away. */
  const confirmAbandon = (onOk: () => void) => {
    const e = engineRef.current;
    const st = e?.state;
    const invested = !!st && st.status === 'playing' && (st.currentDepth > 1 || st.turn > 30 || st.hero.level > 1);
    if (!invested) {
      onOk();
      return;
    }
    setAbandonAsk({ className: HERO_CLASS_DEFS[st.hero.heroClass]?.name ?? 'hero', depth: floorNumber(st), level: st.hero.level, onOk });
  };

  const handleRestart = (
    newClass?: HeroClass,
    challenges?: ChallengeId[],
    forcedSeed?: string,
    newDifficulty?: 'normal' | 'hard',
    newAscension?: number,
    newMaxDepth?: number,
    newHeroic?: boolean,
    newBossRush?: boolean,
    newTrial?: RunTrial
  ) => {
    const old = engineRef.current?.state.config;
    // left out: the same kind of run again, so losing to a practice boss puts you back in front of it
    const trial = newTrial ?? { practice: old?.practice, scenario: old?.scenario, mysteryConsumables: old?.mysteryConsumables, origin: old?.origin };
    const side = isSideRun(trial);
    stopAutoWalk();
    if (engineRef.current && !coopStateRef.current && !testMap) settleAbandoned(engineRef.current.state); // what it learnt is kept
    deleteGameSlot(roomSlotKey).catch(() => {});
    const chosenClass = newClass ?? engineRef.current?.state.hero.heroClass ?? heroClass;
    const chosenChallenges = challenges ?? engineRef.current?.state.config.challenges ?? [];
    const chosenDiff = newDifficulty ?? engineRef.current?.state.config.difficulty ?? difficulty;
    const chosenAsc = newAscension ?? engineRef.current?.state.config.ascensionLevel ?? 0;
    const chosenDepth = newMaxDepth ?? engineRef.current?.state.config.maxDepth ?? maxDepth;
    const freshSeed = forcedSeed ?? `${seed.split('-')[0]}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const setup: GameConfig = {
      seed: freshSeed,
      runId: newRunId(),
      entry: forcedSeed && !/^(DAILY|WEEKLY)-/.test(forcedSeed) ? 'seeded' : 'random',
      difficulty: chosenDiff,
      heroClass: chosenClass,
      maxDepth: side || (newBossRush ?? old?.bossRush) ? 25 : runDepth(chosenDepth),
      ...trial,
      challenges: chosenChallenges,
      ascensionLevel: chosenAsc,
      heroic: newHeroic ?? engineRef.current?.state.config.heroic ?? false,
      bossRush: newBossRush ?? engineRef.current?.state.config.bossRush ?? false,
      // round 2 Hearth: a typed-in or daily seed is shared, so it gets the base pools
      ...hearthConfig(chosenClass, Boolean(forcedSeed) || side),
    };
    // a shared seed is the same dungeon with the same start for everyone
    if (forcedSeed || side) setup.origin = undefined;
    const fresh = new GameEngine({ ...setup, ...tracesFor(setup) });
    setSettlement(null);
    setTitleOpen(false);
    freshBadgesRef.current = [];
    rendererRef.current?.concludeMood(null);
    armRanked(fresh);
    lastSavedRef.current = null;
    setSaveFailed(false);
    engineRef.current = fresh;
    bindSoloEngineRef.current?.(fresh);
    scheduleSave();
    reportedFinishRef.current = false;
    seenBossesRef.current.clear();
    bossStageRef.current.clear();
    window.clearTimeout(bossBannerTimer.current);
    prevHungerStageRef.current = 'fed';
    prevLowHpRef.current = false;
    setBossBanner(null);
    setRegionBanner(null);
    setLevelUpDismissed(false);
    setToastMsg(null);
    rendererRef.current?.setEngine(fresh);
    setModal('none');
    setTargetMode(null);
    forceRefresh();
  };

  // ── GPU soak test ──────────────────────────────────────────────────────────────────────────────────────────────
  // Crash hunting on phones: the balance bot plays a throwaway god-mode run on the live view for N minutes with one
  // suspect switched off (soakFlags.ts). It reports every minute and on any context loss through the dev
  // diagnostics channel, so data/torchworn-dev.jsonl shows how long each variant lasted. The player's run is put
  // aside untouched (never saved over) and comes back when the soak ends.
  const sendSoak = (event: string, run: SoakRun, extra: Record<string, unknown> = {}) => {
    const gpu = (() => {
      try {
        return rendererRef.current?.diagSnapshot();
      } catch {
        return undefined;
      }
    })();
    const e = run.engine;
    (window as unknown as TorchwornDiagWindow).__torchwornDiag?.send({
      type: 'soak',
      soak: {
        event, variant: run.variant, minutes: +((Date.now() - run.startedAt) / 60000).toFixed(1), planned: run.minutes,
        runs: run.runs, lost: run.lost, floor: e?.state.currentDepth, turn: e?.state.turn, ...extra, gpu,
      },
    });
  };
  const newSoakRun = (run: SoakRun) => {
    const cls = run.saved.engine.state.hero.heroClass;
    const seed = `SOAK-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const e = new GameEngine({ seed, difficulty: 'normal', heroClass: cls, maxDepth: 25 });
    e.debugGodMode = true;
    e.confirmDangers = false;
    run.engine = e;
    run.steps = botGameSteps(seed, cls, 'normal', { engine: e, maxDepth: 25, maxTurns: 1e9, floorTurns: 400 });
    run.runs++;
    engineRef.current = e;
    bindSoloEngineRef.current?.(e);
    rendererRef.current?.setEngine(e);
    setModal('none');
    forceRefresh();
  };
  const stopSoak = (reason: 'done' | 'stopped' | 'replaced') => {
    const run = soakRef.current;
    if (!run) return;
    window.clearInterval(run.timer);
    document.removeEventListener('webglcontextlost', run.onLost, true);
    sendSoak('end', run, { reason, survived: run.lost === 0 });
    soakRef.current = null;
    setSoakVariant(null);
    setSoakView(null);
    if (reason !== 'replaced') {
      const { engine: back, memory, camera } = run.saved;
      engineRef.current = back;
      bindSoloEngineRef.current?.(back);
      const r = rendererRef.current;
      if (r) {
        r.setEngine(back);
        if (memory) r.importTerrainMemory(memory);
        if (camera) r.importCamera(camera);
      }
    }
    applyGfx(rendererRef.current, prefsRef.current.gfxQuality, prefsRef.current.graphicsOverrides ?? {});
    setSoakResult(`${SOAK_VARIANTS.find((v) => v.id === run.variant)?.label}: ${((Date.now() - run.startedAt) / 60000).toFixed(1)} min, ${run.lost ? `${run.lost} context loss${run.lost > 1 ? 'es' : ''} (first at ${run.firstLostMin} min)` : 'no context loss'}${reason === 'stopped' ? ' (stopped early)' : ''}`);
    forceRefresh();
  };
  const startSoak = (variant: SoakVariant, minutes: number) => {
    const r = rendererRef.current;
    const saved = engineRef.current;
    if (!r || !saved || soakRef.current || coopStateRef.current || saved.state.status !== 'playing') return;
    stopAutoWalk();
    flushSave();
    const run: SoakRun = {
      variant, minutes, startedAt: Date.now(), runs: 0, lost: 0, firstLostMin: 0, lastReport: Date.now(), timer: 0,
      saved: { engine: saved, memory: r.exportTerrainMemory(saved), camera: r.exportCamera() },
      engine: saved, steps: null, onLost: () => {},
    };
    run.onLost = () => {
      run.lost++;
      if (!run.firstLostMin) run.firstLostMin = +((Date.now() - run.startedAt) / 60000).toFixed(1);
      sendSoak('lost', run);
    };
    soakRef.current = run;
    setSoakResult('');
    setSoakVariant(variant);
    newSoakRun(run);
    applyGfx(r, 'low', {});
    document.addEventListener('webglcontextlost', run.onLost, true);
    sendSoak('start', run);
    let lastView = 0;
    run.timer = window.setInterval(() => {
      if (soakRef.current !== run) return;
      if (engineRef.current !== run.engine) return stopSoak('replaced'); // a new run or co-op took over the view
      const now = Date.now();
      if (now - run.startedAt >= minutes * 60000) return stopSoak('done');
      if (now - run.lastReport >= 60000) {
        run.lastReport = now;
        sendSoak('tick', run);
      }
      if (now - lastView >= 1000) {
        lastView = now;
        setSoakView({ variant, startedAt: run.startedAt, minutes, floor: run.engine.state.currentDepth, runs: run.runs, lost: run.lost });
      }
      if (document.hidden || rendererRef.current?.contextLost) return;
      const st = run.steps?.next();
      if (!st || st.done || run.engine.state.status !== 'playing' || run.engine.state.currentDepth >= 24) newSoakRun(run);
    }, 150);
  };

  const eng = engineRef.current;
  const state = eng?.state;
  const hero = state?.hero;
  const classDef = hero ? HERO_CLASS_DEFS[hero.heroClass] : HERO_CLASS_DEFS.warrior;
  const floor = eng?.getFloor();
  const inscription = floor?.inscription;
  // Spectating (a bot-watch seat, or fallen / out of a match): the screen follows someone else, so the controls go
  // away and a banner says whose eyes these are.
  const mySeatId = coopClientRef.current?.playerId ?? '';
  const myCoopId = controlledHeroId(coopState, mySeatId); // an absent teammate's hero while leading them (#85)
  const myCoopHero = coopState ? coopState.heroes[myCoopId] : undefined;
  const spectating = Boolean(coopState && (!myCoopHero || myCoopHero.dead || myCoopHero.eliminated));
  // Restored saves and co-op snapshots can arrive without the original discovery event.
  useEffect(() => {
    if (inscription?.read && !spectating) recordJournalEntry(inscription.entry);
    if (!inscription?.read || state?.status !== 'playing') setModal((cur) => cur === 'inscription' ? 'none' : cur);
  }, [inscription?.entry, inscription?.read, state?.status, spectating]);
  const watchedId = coopState ? coopViewId(coopState, myCoopId, spectateTargetRef.current) : null;
  const watchedName = spectating && coopState && watchedId ? coopState.heroes[watchedId]?.playerName ?? 'the party' : '';
  const watchable = spectating && coopState ? watchableHeroes(coopState, myCoopId) : [];
  const noSpectatorView = spectating && !watchedId;
  // Full backpack (SwapModal.tsx): finds under the hero that didn't fit. The sheet opens by itself for a new find when
  // nothing awake is in view and the player isn't walking a path; otherwise (and after a Cancel) a HUD chip offers it.
  // what the player left on the floor in a swap is theirs to pick up again from the bag, not a new find to offer
  const leftBehindRef = useRef<Set<string>>(new Set());
  const swapFinds = eng && ready && state?.status === 'playing' && !targetMode ? unfittedHere(eng).filter((f) => !leftBehindRef.current.has(f.id)) : [];
  const swapKey = swapFinds.map((f) => f.id).join(',');
  const swapDismissedRef = useRef<Set<string>>(new Set());
  const closeSwap = useCallback(() => {
    for (const id of swapKey.split(',')) if (id) swapDismissedRef.current.add(id);
    setModal((cur) => (cur === 'swap' ? 'none' : cur));
  }, [swapKey]);
  useEffect(() => {
    if (!swapKey || modal !== 'none' || spectating) return;
    const e = engineRef.current;
    if (!e || autoWalkTimerRef.current !== null) return;
    if (swapKey.split(',').every((id) => swapDismissedRef.current.has(id))) return;
    if (e.getVisibleEnemies().some((en) => !en.isAlly && en.aiState !== 'sleeping')) return;
    setModal('swap');
  }, [swapKey, modal, spectating]);
  // Photo mode (#2584 item 11)
  const [photoMode, setPhotoMode] = useState(false);
  const [photoTilt, setPhotoTilt] = useState(45);
  photoModeRef.current = photoMode;
  const setPhotoModeOn = useCallback(
    (on: boolean) => {
      setPhotoMode(on);
      if (on) {
        stopAutoWalk();
        setMenuOpen(false);
        setModal('none');
      }
      rendererRef.current?.setPhotoMode(on, photoTilt / 100);
    },
    [photoTilt, stopAutoWalk]
  );
  const savePhoto = useCallback(() => {
    const st = engineRef.current?.state;
    const r = rendererRef.current;
    if (!st || !r) return;
    const cls = HERO_CLASS_DEFS[st.hero.heroClass]?.name ?? st.hero.heroClass;
    const caption = `Torchworn · Seed ${st.config.seed} · Floor ${floorNumber(st)} · ${cls} Lv ${st.hero.level}`;
    const fl = engineRef.current?.getFloor();
    const url = r.capturePng(caption, prefs.colorGrade !== false && fl ? gradeFilter(fl.region, false) : 'none');
    const a = document.createElement('a');
    a.href = url;
    a.download = `torchworn-${st.config.seed}-F${floorNumber(st)}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [prefs.colorGrade]);

  const regionMeta = floor ? REGION_META[floor.region] : REGION_META.sewers;
  const heroTile = floor && hero ? getTile(floor, hero.x, hero.y) : null;
  const onStairs = heroTile?.type === TileType.StairsDown || heroTile?.type === TileType.StairsUp;
  const heroFuel = hero ? torchFuel(hero) : 0;
  const heroStance = hero ? effectiveStance(hero) : 'bright';
  const audioHero = coopState ? myCoopHero : hero;
  const audioFuel = audioHero ? torchFuel(audioHero) : null;
  const audioStance = audioHero ? effectiveStance(audioHero) : 'doused';
  useEffect(() => {
    audioRef.current?.setTorchFuel(audioFuel === null ? null : audioFuel / TORCH_MAX, audioStance !== 'doused');
  }, [audioFuel, audioStance]);
  const torchTactics = hero && floor ? `${revealedByLight(floor, hero) ? 'Firelight reveals you as if your torch were bright. ' : ''}Most foes notice you within ${noticeRange(hero, revealedByLight(floor, hero), false)} tiles, with line of sight. Doused surprise hits deal extra damage; darkness alone does not guarantee surprise.` : '';
  const hungerLabel = !hero ? '' : heroFuel <= 0 ? 'Guttered' : `${STANCE_LABEL[heroStance]} ${Math.round((heroFuel / TORCH_MAX) * 100)}%`;
  // Hunger sits beside the torch; the chip only shows once you are Peckish, so a fed hero's HUD stays as it was
  const bellyStage = hero ? hungerStage(hero) : 'fed';
  // Sanity, as the rules see it right now (core/sanity.ts); matches don't use it
  const mind = hero && floor && !coopState?.match
    ? { ...sanityState(hero), value: Math.round(sanityOf(hero)), tier: sanityTier(sanityOf(hero)), look: sanityOutlook(floor, hero, coopState ? Object.values(coopState.heroes).filter((h) => h.id !== hero.id && !h.dead) : []) }
    : null;
  const mindText = mind
    ? `Sanity ${mind.value} of 100, ${mind.label}. ${mind.look.trend === 'falling'
      ? mind.look.grace > 0 ? `Steady for ${mind.look.grace} more turn${mind.look.grace === 1 ? '' : 's'}, then falling` : `Falling ${Math.abs(mind.look.rate).toFixed(1)} a turn`
      : mind.look.trend === 'rising' ? `Rising ${mind.look.rate.toFixed(1)} a turn` : 'Holding'}: ${mind.look.reason}.`
    : '';
  const staff = hero?.equipment.weapon?.templateId === 'mages_staff' ? hero.equipment.weapon : null;
  const cloak = hero?.inventory.find((i) => i.templateId === 'cloak_of_shadows') ?? null;
  const bow = hero?.inventory.find((i) => i.templateId === 'spirit_bow') ?? null;
  const tome = hero?.inventory.find((i) => i.templateId === 'holy_tome') ?? null;

  const isBleeding = Boolean(hero?.statuses.some((s) => s.kind === 'bleeding'));
  const isLowHp = Boolean(state?.status === 'playing' && hero && hero.hp > 0 && hero.hp / Math.max(1, hero.maxHp) <= 0.25);
  const isDead = state?.status === 'dead';
  const activeBoss = floor?.enemies.find((e) => {
    if (!e.isBoss || e.hp <= 0) return false;
    const cell = getTile(floor, e.x, e.y);
    return Boolean(cell?.visible || e.alerted);
  });

  // Compute best item found for Run Summary screen
  const bestItem = (() => {
    if (!hero) return null;
    const pool = [
      hero.equipment.weapon,
      hero.equipment.armor,
      hero.equipment.ring,
      ...hero.inventory,
    ].filter((i): i is NonNullable<typeof i> => Boolean(i));
    if (pool.length === 0) return null;
    return pool.sort((a, b) => (b.level * 100 + (b.tier ?? 0) * 40 + b.value) - (a.level * 100 + (a.tier ?? 0) * 40 + a.value))[0];
  })();

  const isDevDebug = isDebugHost();

  const FIRST_FLOOR_TIPS: readonly { title: string; body: string }[] = [
    { title: '🧭 Move & Explore', body: 'Click any floor tile, use WASD/Arrows, or press X to auto-explore.' },
  ];

  // A tap on the dungeon that opens a window must not also press what appears under the finger (#2789).
  useEffect(() => (rootRef.current ? guardGhostClicks(rootRef.current) : undefined), []);

  // Track the root's size (auto HUD zoom) and the bottom bar's height (tip card sits above it).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      const r = root.getBoundingClientRect();
      setRootSize((old) => (Math.abs(old.w - r.width) < 2 && Math.abs(old.h - r.height) < 2 ? old : { w: r.width, h: r.height }));
      const bar = hudBottomRef.current;
      const isLandscapePhone = r.height < 500 && r.width > r.height;
      const logEl = bar?.querySelector('.spd-log') as HTMLElement | null;
      const effectiveBottom = isLandscapePhone
        ? (logEl ? Math.round(logEl.getBoundingClientRect().height) : 52)
        : (bar ? Math.round(bar.getBoundingClientRect().height) : 0);
      if (bar) root.style.setProperty('--spd-bottom-h', `${effectiveBottom}px`);
      // keep the hero centred in the space the HUD leaves free
      const top = hudTopRef.current;
      const topCover = top ? top.getBoundingClientRect().bottom - r.top : 0;
      root.style.setProperty('--spd-top-h', `${Math.round(topCover)}px`);
      const bottomCover = isLandscapePhone
        ? effectiveBottom + 8
        : (bar ? r.bottom - bar.getBoundingClientRect().top : 0);
      rendererRef.current?.setHudInsets(topCover, bottomCover);
    });
    ro.observe(root);
    if (hudBottomRef.current) ro.observe(hudBottomRef.current);
    if (hudTopRef.current) ro.observe(hudTopRef.current);
    layoutObserverRef.current = ro;
    return () => {
      ro.disconnect();
      layoutObserverRef.current = null;
    };
  }, [rendererGen]);
  const hudTopRef = useRef<HTMLDivElement | null>(null);
  const setHudTopEl = useCallback((el: HTMLDivElement | null) => {
    if (hudTopRef.current && hudTopRef.current !== el) layoutObserverRef.current?.unobserve(hudTopRef.current);
    hudTopRef.current = el;
    if (el) layoutObserverRef.current?.observe(el);
  }, []);
  const setHudBottomEl = useCallback((el: HTMLDivElement | null) => {
    if (hudBottomRef.current && hudBottomRef.current !== el) layoutObserverRef.current?.unobserve(hudBottomRef.current);
    hudBottomRef.current = el;
    if (el) layoutObserverRef.current?.observe(el);
  }, []);

  // Small screens (portrait under 600px wide, or landscape under 500px tall) fold the minimap into a button.
  const compactHud = resolveCompactHud(hudLayout, rootSize.w, rootSize.h);
  const showDpad = resolveMobileDpad(hudLayout, prefs.showDpad, false);
  // Bigger screens get a gently scaled HUD (1 up to ~1400x820, capped at 1.22x) while modals expand to show more content.
  const autoHudZoom = compactHud ? 1 : Math.max(1, Math.min(1.22, Math.min(rootSize.w / 1400, rootSize.h / 820)));
  const hudZoom = Math.round(autoHudZoom * ((prefs.uiScale || 100) / 100) * 100) / 100;

  // Capture lightweight replay frames and floor pacing samples as turns progress
  useEffect(() => {
    if (!state || state.status !== 'playing') return;
    replayFramesRef.current = appendReplayFrame(replayFramesRef.current, captureReplayFrame(state));
    const samples = floorPacingRef.current;
    if (!samples.some((s) => s.depth === floorNumber(state))) {
      floorPacingRef.current = [
        ...samples,
        { depth: floorNumber(state), turn: state.turn, hp: state.hero.hp, maxHp: state.hero.maxHp },
      ];
    }
  }, [state?.turn, state?.currentDepth, state?.status]);

  const dismissTips = () => {
    setTipIndex(-1);
    try { localStorage.setItem('spd_tips_seen', '1'); } catch {}
  };

  return (
    <div
      ref={rootRef}
      className={`spd-root ${photoMode ? 'spd-photo' : ''} ${prefs.reduceMotion ? 'spd-reduce-motion' : ''} ${prefs.largeText ? 'spd-large-text' : ''} ${compactHud ? 'spd-compact' : ''} ${hudLayout.actionBarMode === 'compact' ? 'spd-hud-compact' : ''} ${hudLayout.logCollapsed ? 'spd-log-collapsed' : ''} ${mapOpen ? 'spd-map-open' : ''} ${activeBoss && state?.status === 'playing' ? 'spd-has-boss' : ''} ${activeBoss?.stageWard ? 'spd-boss-warded' : ''} ${activeBoss?.windup ? 'spd-boss-winding' : ''} ${spectating ? 'spd-spectating' : ''}`}
      style={{
        ['--spd-ui-scale' as string]: `${(prefs.uiScale || 100) / 100}`,
        ['--spd-hud-zoom' as string]: `${hudZoom}`,
      }}
      data-session-ready={ready ? 'true' : 'false'}
    >
      {noSpectatorView && (
        <div className="spd-spectate-private" data-testid="spectate-private" role="status">
          <strong>Spectating is limited in this match.</strong>
          <span>The party's view will be available when the match ends.</span>
        </div>
      )}
      {!ready && (
        // the saved run is still loading: cover the placeholder run so none of its menus or its floor flash up
        <div className="spd-resume-veil" data-testid="resume-veil" aria-busy="true" aria-live="polite">
          <span className="spd-resume-veil-text">Returning to the dungeon…</span>
        </div>
      )}
      <div
        ref={viewportRef}
        className="spd-viewport"
        style={(() => {
          const parts: string[] = [];
          if (prefs.colorGrade !== false && floor) parts.push(gradeFilter(floor.region, isLowHp));
          const b = prefs.brightness ?? 1;
          if (Math.abs(b - 1) > 0.01) parts.push(`brightness(${b})`);
          if (prefs.colorVision && prefs.colorVision !== 'off') parts.push(`url(#${colorVisionFilterId(prefs.colorVision)})`);
          return parts.length ? { filter: parts.join(' ') } : undefined;
        })()}
      />
      {prefs.colorVision && prefs.colorVision !== 'off' && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
          <filter id={colorVisionFilterId(prefs.colorVision)} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={feColorMatrixValues(prefs.colorVision)} />
          </filter>
        </svg>
      )}
      {prefs.announceLog !== false && state && <LogAnnouncer log={state.log} />}
      {prefs.soundCaptions && <SoundCaptions />}
      {/* soft edge vignette so wall height and the lit centre read (#2584 item 6) */}
      <div className="spd-view-vignette" aria-hidden="true" />

      {/* Photo mode (#2584 item 11): HUD hidden, free tilt, save a stamped PNG */}
      {photoMode && (
        <div className="spd-photo-bar spd-card">
          <span className="spd-hint-line" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <UiIcon name="photo" size={16} /> Photo mode: drag to rotate, scroll/pinch to zoom
          </span>
          <label className="spd-hint-line" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Tilt
            <input
              type="range"
              min={0}
              max={100}
              value={photoTilt}
              onChange={(e) => {
                const v = Number(e.target.value);
                setPhotoTilt(v);
                rendererRef.current?.setPhotoMode(true, v / 100);
              }}
            />
          </label>
          <button className="spd-btn spd-btn-accent" onClick={savePhoto}>
            <UiIcon name="save" size={14} /> Save PNG
          </button>
          <button className="spd-btn" onClick={() => setPhotoModeOn(false)}>
            <UiIcon name="close" size={13} /> Exit
          </button>
        </div>
      )}

      {/* A frayed mind closes the edges of the view in; the middle, where the game is played, is never touched */}
      {mind && mind.tier > 0 && (prefs.mindEffects ?? 'full') !== 'off' && state?.status === 'playing' && (
        <div
          className={`spd-mind-veil spd-mind-veil-${mind.tier}${prefs.mindEffects === 'reduced' ? ' spd-mind-veil-soft' : ''}${prefs.mindDistortion !== false && prefs.gfxQuality !== 'low' ? ' spd-mind-veil-blur' : ''}`}
          data-testid="mind-veil"
          aria-hidden="true"
        />
      )}

      {/* Crimson edge vignette when bleeding, critically low HP, or slain */}
      {(isBleeding || isLowHp || isDead) && (
        <div
          className={`spd-bleed-vignette ${isDead ? 'spd-vignette-dead' : ''}`}
          aria-hidden="true"
        />
      )}

      {/* World building: the region's title sequence, and the newest journal entry */}
      {chapter && !bossBanner && !descent && !(state?.boonOffer?.length) && <ChapterCard region={chapter.region} depth={chapter.depth} subtitle={chapter.subtitle} />}
      {journalToast && state?.status === 'playing' && (
        <JournalToast entry={journalToast} onOpen={() => { setJournalToast(null); setModal(inscription?.entry === journalToast ? 'inscriptionCodex' : 'journal'); }} />
      )}

      {/* Region Arrival Title Card (#2580 item 9) */}
      {regionBanner && !bossBanner && (
        <div className="spd-region-banner" aria-live="polite">
          <div className="spd-region-banner-title">{regionBanner.title}</div>
          <div className="spd-region-banner-sub">{regionBanner.subtitle}</div>
        </div>
      )}

      {/* Boss Intro Cinematic Banner */}
      {bossBanner && (
        <div className="spd-boss-intro" aria-live="polite">
          <div className="spd-boss-intro-sub">
            <UiIcon name="sword" size={14} /> {bossBanner.stage ? `STAGE ${bossBanner.stage}` : 'BOSS ENCOUNTER'} <UiIcon name="sword" size={14} />
          </div>
          <div className="spd-boss-intro-name">{bossBanner.name}</div>
          <div className="spd-boss-intro-title">{bossBanner.subtitle}</div>
          {bossBanner.line && <div className="spd-boss-intro-line">{bossBanner.line}</div>}
        </div>
      )}

      {/* Top-of-Screen Boss Health Bar */}
      {activeBoss && floor && state?.status === 'playing' && (
        <BossHud boss={activeBoss} floor={floor} ascension={coopState ? 0 : state.config.ascensionLevel ?? 0} match={Boolean(coopState?.match)} />
      )}

      {saveFailed && !coopState && state?.status === 'playing' && (
        <div className="spd-save-warning">
          <span role="alert">
            Could not save progress. {lastSavedRef.current
              ? `Last saved at floor ${lastSavedRef.current.floor}, turn ${lastSavedRef.current.turn}.`
              : 'No checkpoint has been saved yet.'}
          </span>
          <button type="button" className="spd-btn" onClick={flushSave}>Retry save</button>
        </div>
      )}

      {/* One-time Hunger / Status Warning Toast */}
      <PerfPanel
        show={Boolean(prefs.showPerf)}
        getStats={() => rendererRef.current?.getPerfStats() ?? null}
        getRenderer={() => rendererRef.current}
        online={Boolean(coopState && coopConnected)}
        getServer={() => coopClientRef.current?.serverStats() ?? Promise.resolve(null)}
        getRun={() => {
          const eng = engineRef.current;
          if (!eng) return null;
          const s = eng.state;
          return { seed: s.config.seed, heroClass: s.config.heroClass, depth: s.currentDepth, turn: s.turn, status: s.status, auto: rendererRef.current?.autoQualityStatus() ?? { enabled: false } };
        }}
        getRepro={() => {
          // phase 6 §14: everything needed to rebuild this moment offline (GameEngine.fromState(snapshot.state))
          const eng = engineRef.current;
          if (!eng) return null;
          const state = eng.exportState();
          const text = JSON.stringify(state);
          return JSON.stringify({
            kind: 'torchworn-repro', build: BUILD_ID, mode: coopState ? 'coop-view' : 'solo', at: new Date().toISOString(),
            config: state.config, depth: state.currentDepth, turn: state.turn, hash: fingerprint(text),
            log: state.log.slice(-20).map((l) => l.text), state,
          });
        }}
        soak={{ view: soakView, result: soakResult, canStart: !coopState && state?.status === 'playing', start: startSoak, stop: () => stopSoak('stopped') }}
      />
      {soakView && <SoakChip view={soakView} onStop={() => stopSoak('stopped')} />}
      {coopState && state?.status === 'playing' && coopClientRef.current && (
        <PartyAlerts alerts={coopState.alerts} myId={coopClientRef.current.playerId} />
      )}
      {viewDown && <ViewDownOverlay down={viewDown} onRetry={() => retryViewRef.current?.()} />}
      {toastMsg && state?.status === 'playing' && (
        <div className={`spd-toast spd-toast-${toastMsg.tone}`} style={toastMsg.kind === 'torch' && hoverInfo?.enemyHp !== undefined ? { top: 'auto', bottom: 120 } : undefined}>
          {toastMsg.text}
        </div>
      )}

      {/* Guided First Floor Tip Card (#2571) */}
      {(tipOpenRef.current = Boolean(ready && !titleOpen && prefs.contextTips && !autoCoop?.spectator && state?.status === 'playing' && state.currentDepth === 1 && !state.boonOffer?.length && !descent && tipIndex >= 0 && tipIndex < FIRST_FLOOR_TIPS.length && modal === 'none' && !menuOpen && !mapOpen)) && (
        <div className="spd-tip-card" role="dialog" aria-label="Tip (Esc closes)">
          <div className="spd-tip-head">
            <strong>{FIRST_FLOOR_TIPS[tipIndex].title}</strong>
            <span className="spd-hint-line">{tipIndex + 1}/{FIRST_FLOOR_TIPS.length}</span>
          </div>
          <div className="spd-tip-body">{FIRST_FLOOR_TIPS[tipIndex].body}</div>
          <div className="spd-tip-actions">
            <button
              className="spd-btn spd-btn-accent"
              onClick={() => {
                if (tipIndex + 1 >= FIRST_FLOOR_TIPS.length) dismissTips();
                else setTipIndex(tipIndex + 1);
              }}
            >
              {tipIndex + 1 >= FIRST_FLOOR_TIPS.length ? 'Got it!' : 'Next Tip →'}
            </button>
            <button className="spd-btn" onClick={dismissTips}>Skip</button>
          </div>
        </div>
      )}

      {padActive && (windowOpen || tipOpenRef.current || aiming) && (
        <div className="spd-pad-hints" aria-hidden="true">
          <span><span className="spd-pad-glyph spd-pad-a">A</span>{aiming && !windowOpen ? 'Fire' : 'Select'}</span>
          <span><span className="spd-pad-glyph spd-pad-b">B</span>{aiming && !windowOpen ? 'Cancel' : 'Back'}</span>
          <span>✥ {aiming && !windowOpen ? 'Aim' : 'Move'}</span>
        </div>
      )}
      {/* One-shot "first time you see X" tip (Phase 2 onboarding) */}
      {prefs.contextTips && ctxTip && !coopState && !tipOpenRef.current && modal === 'none' && !menuOpen && !mapOpen && state?.status === 'playing' && (
        <div className="spd-tip-card spd-ctx-tip" role="dialog" aria-label={`${ctxTip.title} (Esc closes)`} data-testid="context-tip">
          <div className="spd-tip-head">
            <strong>{ctxTip.title}</strong>
          </div>
          <div className="spd-tip-body">{ctxTip.body}</div>
          <div className="spd-tip-actions">
            <button className="spd-btn spd-btn-accent" onClick={() => setCtxTip(null)}>
              Got it
            </button>
            <button
              className="spd-btn"
              onClick={() => {
                setCtxTip(null);
                setPrefs((p) => ({ ...p, contextTips: false }));
              }}
            >
              No more tips
            </button>
          </div>
        </div>
      )}

      {/* 3D-projected floating combat numbers */}
      <div className="spd-floaters">
        {floaters.map((fl) => (
          <div
            key={fl.id}
            className={`spd-floater${/^[+-]?\d+!?$/.test(fl.text) ? ' spd-floater-number' : ''}${fl.scale >= 1.4 ? ' spd-floater-big' : ''} spd-floater-${fl.kind ?? 'info'}`}
            style={{ left: fl.x, top: fl.y, color: fl.color, opacity: fl.opacity, transform: `translate(-50%, -50%) scale(${fl.scale.toFixed(2)})` }}
          >
            {fl.text}
          </div>
        ))}
      </div>

      {/* HOVER / INSPECT TOOLTIP & COMPACT ENEMY TARGET BAR */}
      {hoverInfo && modal === 'none' && !targetMode && !pingMode && state?.status === 'playing' && (() => {
        const isCompact = rootSize.w > 0 && (rootSize.w < 760 || rootSize.h < 560);
        const showFullEnemy = !isCompact || enemyDetailsOpen;
        const hpPct = Math.max(0, Math.min(100, ((hoverInfo.enemyHp ?? 0) / Math.max(1, hoverInfo.enemyMaxHp ?? 1)) * 100));
        if (hoverInfo.enemyHp !== undefined) {
          return (
            <div
              className={`spd-card spd-enemy-card${isCompact ? ' spd-enemy-compact' : ''}${showFullEnemy ? ' spd-enemy-expanded' : ''}`}
              style={
                isCompact
                  ? undefined
                  : { top: coopState && coopState.turnMode === 'combat' ? 56 : activeBoss ? 64 : 12 }
              }
            >
              <div
                className="spd-enemy-card-head"
                onClick={isCompact ? () => setEnemyDetailsOpen((v) => !v) : undefined}
                style={isCompact ? { cursor: 'pointer' } : undefined}
              >
                <strong className="spd-enemy-name" style={{ color: hoverInfo.allyTurns !== undefined ? '#7dd3fc' : hoverInfo.isBoss ? '#facc15' : hoverInfo.isElite ? '#e879f9' : '#f6e4bc' }}>
                  {hoverInfo.isElite && !hoverInfo.isBoss ? '★ ' : ''}{hoverInfo.title}
                </strong>
                {isCompact ? (
                  <>
                    <div className="spd-enemy-hp-inline">
                      <div className="spd-enemy-hp-track">
                        <div className={`spd-enemy-hp-fill${hoverInfo.allyTurns !== undefined ? ' spd-enemy-hp-ally' : ''}`} style={{ width: `${hpPct}%` }} />
                      </div>
                      <span className="spd-enemy-hp-text">{hoverInfo.enemyHp}/{hoverInfo.enemyMaxHp}</span>
                    </div>
                    {hoverInfo.allyTurns !== undefined ? (
                      <span className="spd-ai-pill spd-ai-ally" title={hoverInfo.enemyIntent} aria-label={hoverInfo.enemyIntent}>Ally</span>
                    ) : hoverInfo.enemyTactical ? (
                      <span className="spd-ai-pill spd-ai-charging" title={hoverInfo.enemyIntent} aria-label={hoverInfo.enemyIntent}>{hoverInfo.enemyTactical === 'windup' ? 'Wind-up' : 'Recovering'}</span>
                    ) : hoverInfo.enemyPumpedUp && hoverInfo.enemyPumpedUp > 0 ? (
                      <span className="spd-ai-pill spd-ai-charging"><UiIcon name="warning" size={12} /></span>
                    ) : hoverInfo.willSurprise ? (
                      <span className="spd-ai-pill spd-ai-surprise" title="Surprise Attack Guaranteed"><UiIcon name="bolt" size={12} /></span>
                    ) : hoverInfo.threat ? (
                      <span
                        className={`spd-stat-chip spd-threat spd-threat-${hoverInfo.threat.level}`}
                        data-threat={hoverInfo.threat.level}
                      >
                        <UiIcon name={hoverInfo.threat.level === 'deadly' ? 'skull' : hoverInfo.threat.level === 'even' ? 'sword' : 'check'} size={12} />
                      </span>
                    ) : null}
                    <button
                      type="button"
                      className="spd-enemy-mini-btn"
                      aria-label={enemyDetailsOpen ? 'Hide enemy details' : 'Show enemy details'}
                      onClick={(e) => { e.stopPropagation(); setEnemyDetailsOpen((v) => !v); }}
                    >
                      <UiIcon name={enemyDetailsOpen ? 'chevronUp' : 'eye'} size={12} />
                    </button>
                    <button
                      type="button"
                      className="spd-enemy-mini-btn"
                      aria-label="Dismiss enemy info"
                      onClick={(e) => { e.stopPropagation(); setHoverInfo(null); setEnemyDetailsOpen(false); }}
                    >
                      <UiIcon name="close" size={11} />
                    </button>
                  </>
                ) : (
                  <span className={`spd-ai-pill spd-ai-${(hoverInfo.allyTurns !== undefined ? 'ally' : hoverInfo.enemyState || 'wandering').toLowerCase().replace(/[^a-z]/g, '')}`}>
                    {hoverInfo.allyTurns !== undefined ? `Ally · ${hoverInfo.allyTurns} turns left` : hoverInfo.enemyTactical === 'windup' ? 'Wind-up' : hoverInfo.enemyTactical === 'recover' ? 'Recovering' : hoverInfo.enemyPumpedUp && hoverInfo.enemyPumpedUp > 0
                      ? <><UiIcon name="warning" size={12} /> CHARGING</>
                      : hoverInfo.enemyState === 'sleeping'
                        ? 'Sleeping'
                        : hoverInfo.enemyState === 'hunting'
                          ? <><UiIcon name="target" size={12} /> Hunting</>
                          : hoverInfo.enemyState === 'fleeing'
                            ? 'Fleeing'
                            : 'Wandering'}
                  </span>
                )}
              </div>

              {!isCompact && (
                <div className="spd-enemy-hp-row">
                  <div className="spd-enemy-hp-track">
                    <div className={`spd-enemy-hp-fill${hoverInfo.allyTurns !== undefined ? ' spd-enemy-hp-ally' : ''}`} style={{ width: `${hpPct}%` }} />
                  </div>
                  <span className="spd-enemy-hp-text">
                    {hoverInfo.enemyHp}/{hoverInfo.enemyMaxHp}
                  </span>
                </div>
              )}

              {showFullEnemy && (
                <div className="spd-enemy-details">
                  <div className="spd-enemy-stats-row">
                    <span className="spd-stat-chip"><UiIcon name="sword" size={13} /> {hoverInfo.enemyDmgMin}–{hoverInfo.enemyDmgMax}</span>
                    <span className="spd-stat-chip"><UiIcon name="shield" size={13} /> {hoverInfo.enemyArmor ?? 0}</span>
                    <span className="spd-stat-chip"><UiIcon name="spark" size={13} /> +{hoverInfo.enemyXp ?? 0} XP</span>
                    {hoverInfo.enemyShield && hoverInfo.enemyShield > 0 && (
                      <span className="spd-stat-chip" style={{ borderColor: '#60a5fa', color: '#93c5fd' }}>
                        <UiIcon name="shield" size={13} /> {hoverInfo.enemyShield}/{hoverInfo.enemyMaxShield}
                      </span>
                    )}
                    {hoverInfo.hitChance !== undefined && (
                      <span
                        className="spd-stat-chip"
                        style={{
                          borderColor: hoverInfo.hitChance >= 80 ? '#4ade80' : hoverInfo.hitChance >= 55 ? '#facc15' : '#f87171',
                          color: hoverInfo.hitChance >= 80 ? '#86efac' : hoverInfo.hitChance >= 55 ? '#fde047' : '#fca5a5',
                        }}
                      >
                        <UiIcon name="target" size={13} /> {hoverInfo.hitChance}%
                      </span>
                    )}
                    {hoverInfo.threat && (
                      <span
                        className={`spd-stat-chip spd-threat spd-threat-${hoverInfo.threat.level}`}
                        title={`About ${hoverInfo.threat.turnsToKill} hits to kill it; it needs about ${hoverInfo.threat.turnsToDie} to kill you`}
                        data-threat={hoverInfo.threat.level}
                      >
                        <UiIcon name={hoverInfo.threat.level === 'deadly' ? 'skull' : hoverInfo.threat.level === 'even' ? 'sword' : 'check'} size={12} />
                        {hoverInfo.threat.level === 'deadly' ? ' Deadly' : hoverInfo.threat.level === 'even' ? ' Even' : ' Easy'}
                        <span className="spd-threat-sub">
                          {' '}
                          {hoverInfo.threat.turnsToKill}↔{hoverInfo.threat.turnsToDie}
                        </span>
                      </span>
                    )}
                    {hoverInfo.eliteAffix && (() => {
                      const meta = ELITE_AFFIX_META[hoverInfo.eliteAffix as keyof typeof ELITE_AFFIX_META];
                      return (
                        <span
                          className="spd-stat-chip"
                          title={meta?.desc}
                          style={{ borderColor: meta?.color ?? '#e879f9', color: '#f5d0fe' }}
                        >
                          {meta ? `${meta.icon} ${meta.label}` : `★ ${hoverInfo.eliteAffix}`}
                        </span>
                      );
                    })()}
                  </div>
                  {hoverInfo.enemyStatuses && hoverInfo.enemyStatuses.length > 0 && (
                    <div className="spd-enemy-status-row">
                      {hoverInfo.enemyStatuses.map((st, idx) => (
                        <span key={`${st.kind}-${idx}`} className="spd-enemy-status-pill">
                          {st.kind} ({st.turns})
                        </span>
                      ))}
                    </div>
                  )}
                  {hoverInfo.enemyIntent && (
                    <div className={`spd-enemy-intent ${hoverInfo.enemyPumpedUp && hoverInfo.enemyPumpedUp > 0 ? 'critical' : ''}`}>
                      {hoverInfo.enemyIntent}
                    </div>
                  )}
                  {hoverInfo.enemySenses && <div className="spd-hint-line spd-enemy-senses">Senses: {hoverInfo.enemySenses}.</div>}
                  {hoverInfo.enemyMove && <div className="spd-hint-line spd-enemy-move">{hoverInfo.enemyMove}</div>}
                  {hoverInfo.enemyTrigger && <div className="spd-hint-line spd-enemy-trigger">⚑ {hoverInfo.enemyTrigger}</div>}
                  {hoverInfo.willSurprise && (
                    <div className="spd-enemy-surprise">
                      <UiIcon name="bolt" size={13} /> Surprise Attack Guaranteed
                    </div>
                  )}
                  <div className="spd-hint-line" style={{ marginTop: 3 }}>{hoverInfo.detail}</div>
                </div>
              )}
            </div>
          );
        }
        return (
          <div
            className={`spd-card spd-tile-tip${isCompact ? ' spd-tile-tip-compact' : ''}`}
            style={
              isCompact
                ? undefined
                : { top: coopState && coopState.turnMode === 'combat' ? 56 : activeBoss ? 64 : 12 }
            }
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-md)' }}>
              <strong style={{ color: '#f6e4bc' }}>{hoverInfo.title}</strong>
              {hoverInfo.groundCompare && hoverInfo.groundCompare.verdictLabel && (
                <span
                  className="spd-stat-chip"
                  style={{
                    borderColor: hoverInfo.groundCompare.verdictTone === 'good' ? '#4ade80' : hoverInfo.groundCompare.verdictTone === 'bad' ? '#f87171' : '#94a3b8',
                    color: hoverInfo.groundCompare.verdictTone === 'good' ? '#86efac' : hoverInfo.groundCompare.verdictTone === 'bad' ? '#fca5a5' : '#cbd5e1',
                  }}
                >
                  {hoverInfo.groundCompare.verdictGlyph} {hoverInfo.groundCompare.verdictLabel}
                </span>
              )}
            </div>
            {hoverInfo.groundCompare && hoverInfo.groundCompare.badges.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }} data-testid="ground-quick-compare">
                {hoverInfo.groundCompare.badges.map((b, idx) => (
                  <span
                    key={idx}
                    className="spd-stat-chip"
                    style={{
                      fontSize: 11,
                      borderColor: b.tone === 'good' ? '#4ade80' : b.tone === 'bad' ? '#f87171' : '#94a3b8',
                      color: b.tone === 'good' ? '#86efac' : b.tone === 'bad' ? '#fca5a5' : '#cbd5e1',
                    }}
                  >
                    {b.diffText}
                  </span>
                ))}
              </div>
            )}
            <div className="spd-hint-line" style={{ marginTop: 2 }}>{hoverInfo.detail}</div>
            {turnPreview && turnPreview.mode !== 'blocked' && (
              <div className="spd-hint-line spd-turn-preview" data-testid="turn-preview-tip" style={{ marginTop: 3 }}>
                {turnPreview.steps} {turnPreview.steps === 1 ? 'turn' : 'turns'} · {turnPreview.oilCost} oil
                {turnPreview.hazardTicks.length > 0 ? ` · ⚠ ${turnPreview.hazardTicks.map((h) => h.label).join(', ')}` : ''}
                {turnPreview.newLosEnemies.length > 0 ? ` · 👁 Danger arc: ${turnPreview.newLosEnemies.map((e) => e.name).join(', ')}` : ''}
              </div>
            )}
          </div>
        );
      })()}

      {/* TACTICAL CO-OP COMBAT BANNER */}
      {coopState && coopState.turnMode === 'combat' && (!coopState.match || coopState.match.winnerTeam === null) && (() => {
        const myId = myCoopId;
        const me = coopState.heroes[myId];
        const alivePlayers = coopState.heroOrder
          .map((id) => coopState.heroes[id])
          .filter((p) => Boolean(p && !p.dead && !p.downed));
        const eligibleIds = coopState.eligibleHeroIds && coopState.eligibleHeroIds.length > 0
          ? coopState.eligibleHeroIds
          : alivePlayers.map((p) => p.id);
        const eligibleSet = new Set(eligibleIds);
        const eligiblePlayers = alivePlayers.filter((p) => eligibleSet.has(p.id));
        const myEligible = eligibleSet.has(myId);
        const myReady = Boolean(coopState.intents[myId]?.confirmed);
        const myIntent = coopState.intents[myId];
        const readyCount = eligiblePlayers.filter((p) => coopState.intents[p.id]?.confirmed).length;
        const waitingOn = eligiblePlayers
          .filter((p) => !coopState.intents[p.id]?.confirmed && p.id !== myId)
          .map((p) => p.playerName);
        return (
          <div className="spd-target-banner spd-coop-combat-banner" data-testid="coop-combat-banner">
            <span className={`spd-combat-pill${!myReady && getCombatTimerState(coopState).urgent ? ' urgent' : ''}`}>
              <UiIcon name="sword" size={14} /> Combat · R{coopState.turnId + 1}{countdownSec !== null ? ` · ${countdownSec}s` : ''}
            </span>
            <span className="spd-combat-readiness" title={`${readyCount} of ${eligiblePlayers.length} eligible party members ready`}>
              {eligiblePlayers.map((p) => {
                const isConfirmed = Boolean(coopState.intents[p.id]?.confirmed);
                const roleLabel = p.isBot ? 'Bot' : !p.connected ? 'Offline' : 'Player';
                return (
                  <span
                    key={p.id}
                    className={`spd-ready-dot ${isConfirmed ? 'ready' : ''}`}
                    title={`${p.playerName} (${roleLabel}): ${isConfirmed ? coopState.intents[p.id]?.label ?? 'Ready' : 'Selecting'}`}
                  />
                );
              })}
              <span className="spd-ready-count">{readyCount}/{eligiblePlayers.length}</span>
            </span>
            <span className="spd-hint-line" style={{ color: myReady ? '#86efac' : !myEligible ? '#93c5fd' : '#f6e4bc', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {me?.downed ? (
                'Downed — awaiting revival'
              ) : me?.dead ? (
                'Fallen — spectating party'
              ) : !me ? (
                'Spectating'
              ) : !myEligible ? (
                'Recovering — next round'
              ) : myReady ? (
                waitingOn.length > 0 ? (
                  <><UiIcon name="check" size={13} /> Locked In · Waiting for {waitingOn.join(', ')}</>
                ) : (
                  <><UiIcon name="check" size={13} /> Resolving round…</>
                )
              ) : planCombatActions && myIntent ? (
                `Planning: ${myIntent.label}`
              ) : planCombatActions ? (
                'Choose an action to plan'
              ) : (
                'Your Turn — Select action or Wait'
              )}
            </span>
            {me && !me.dead && !me.downed && !me.eliminated && myEligible && !myReady && (
              <span className="spd-combat-plan-controls">
                <button className="spd-btn" aria-pressed={planCombatActions} onClick={() => setPlanCombatActions((value) => !value)}>
                  {planCombatActions ? 'Planning' : 'Plan'}
                </button>
                {planCombatActions && myIntent && <button className="spd-btn spd-btn-accent" disabled={confirmingIntent || !coopConnected}
                  onClick={async () => {
                    const current = coopStateRef.current;
                    const client = coopClientRef.current;
                    const intent = current && client ? current.intents[controlledHeroId(current, client.playerId)] : undefined;
                    if (!current || !client || !intent || intent.confirmed) return;
                    setConfirmingIntent(true);
                    try {
                      const result = await client.sendCommand(intent.command, { ...actingAs(current, client.playerId), confirm: true, expectedDepth: current.currentDepth, expectedTurnMode: 'combat', expectedTurnId: current.turnId });
                      if (!result.ok && result.error) {
                        const text = `⚠️ ${result.error}`;
                        setToastMsg({ text, tone: 'warn' });
                        window.setTimeout(() => setToastMsg((current) => current?.text === text ? null : current), 2600);
                      }
                    } finally { setConfirmingIntent(false); }
                  }}>Confirm</button>}
              </span>
            )}
          </div>
        );
      })()}

      {coopState && !spectating && coopClientRef.current && (
        <PartyOffers state={coopState} myId={coopClientRef.current.playerId} send={(cmd) => void dispatchCoopOrLocal(cmd, () => {})} />
      )}
      {coopState?.match && coopClientRef.current && (
        <>
          <MatchBar
            state={coopState}
            myId={coopClientRef.current.playerId}
            onTorch={(lit) => void dispatchCoopOrLocal({ type: 'torch', lit }, () => {})}
          />
          <EliminatedBanner state={coopState} myId={coopClientRef.current.playerId} />
        </>
      )}
      {coopState?.match && coopState.match.winnerTeam !== null && !matchResultsClosed && coopClientRef.current && modal === 'none' && (
        <MatchResults
          state={coopState}
          myId={coopClientRef.current.playerId}
          onClose={() => setMatchResultsClosed(true)}
          onRoomResults={gnRoom?.phase === 'over' && onOpenRoomResults ? () => {
            setMatchResultsClosed(true);
            onOpenRoomResults();
          } : undefined}
          next={(() => {
            const client = coopClientRef.current!;
            if (autoCoop) {
              // Game Night room: its host restarts the game (new match number, fresh seed) for everyone
              const ready = gnRoom?.phase === 'over';
              return {
                isHost: Boolean(gnRoom?.isHost),
                hostName: gnRoom?.hostName,
                ready,
                busy: afterMatchBusy,
                onRematch: onRematch
                  ? () => {
                      setAfterMatchBusy(true);
                      onRematch();
                      window.setTimeout(() => setAfterMatchBusy(false), 4000);
                    }
                  : undefined,
                lobbyLabel: '',
              };
            }
            const isHost = Boolean(coopLobby?.players.some((p) => p.isHost && p.playerId === client.playerId));
            const go = (choice: 'rematch' | 'lobby') => {
              setAfterMatchBusy(true);
              void client.afterMatch(choice).then((res) => {
                setAfterMatchBusy(false);
                if (!res.ok) setToastMsg({ text: res.error ?? 'Could not start the next match.', tone: 'warn' });
                else if (choice === 'lobby') setModal('coop');
              });
            };
            return {
              isHost,
              hostName: coopLobby?.players.find((p) => p.isHost)?.name,
              ready: coopLobby?.phase === 'over',
              busy: afterMatchBusy,
              onRematch: () => go('rematch'),
              onLobby: () => go('lobby'),
              lobbyLabel: 'Change teams / mode',
            };
          })()}
        />
      )}
      {coopState?.match && coopState.match.winnerTeam !== null && matchResultsClosed && modal === 'none' && (
        <button className="spd-btn spd-btn-accent spd-match-reopen" data-testid="match-reopen" onClick={() => setMatchResultsClosed(false)}>
          🏁 Results &amp; next match
        </button>
      )}

      {orderMode && (
        <div className="spd-target-banner spd-ping-banner" data-testid="order-banner">
          <span>
            {ORDER_META[orderMode.kind].icon} {ORDER_META[orderMode.kind].target === 'enemy' ? 'Tap a foe' : 'Tap a spot'} for: {ORDER_META[orderMode.kind].label}
          </span>
          <button className="spd-btn" onClick={() => setOrderMode(null)}>Cancel</button>
        </div>
      )}
      {pingMode && (
        <div className="spd-target-banner spd-ping-banner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <UiIcon name="ping" size={14} /> Tap any tile to place a {pingMode.toUpperCase()} ping
          </span>
          <button className="spd-btn" onClick={() => setPingMode(null)}>Cancel</button>
        </div>
      )}

      {coopState && !coopConnected && coopState.status === 'playing' && (
        <div className="spd-target-banner spd-offline-banner" role="status" data-testid="coop-offline">
          <UiIcon name="wait" size={14} /> Connection lost. Reconnecting… This is the party as last seen{coopState.turnMode === 'combat' ? `, in round ${coopState.turnId + 1}` : ''}.
        </div>
      )}

      {targetMode && (
        <div className="spd-target-banner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {targetMode.kind === 'throw'
              ? <><UiIcon name="target" size={14} /> Tap any tile to throw, or use the quickslot again for the nearest target</>
              : targetMode.kind === 'duelist'
                ? <><UiIcon name="sword" size={14} /> Tap a ringed foe for {engineRef.current?.getWeaponArtInfo().name ?? 'your Weapon Art'}</>
                : targetMode.kind === 'kick'
                  ? <><UiIcon name="kick" size={14} /> Tap an adjacent enemy to kick it away</>
                  : <><UiIcon name="bolt" size={14} /> Tap a target tile to cast, or use the quickslot again for the nearest target</>}
          </span>
          <button className="spd-btn" onClick={() => setTargetMode(null)}>Cancel</button>
        </div>
      )}

      {/* TOP HUD */}
      {eng && state && hero && floor && (
        <div ref={setHudTopEl} className="spd-hud-top">
          <div className={`spd-card spd-hero-panel ${isLowHp ? 'spd-low-hp-pulse' : ''}`}>
            <button
              type="button"
              className="spd-portrait"
              title="Character Stats, Talents & Subclass"
              onClick={() => setModal('hero')}
              aria-label={`Character sheet${hero.talentPoints > 0 ? `, ${hero.talentPoints} talent point${hero.talentPoints === 1 ? '' : 's'} to spend` : ''}${hero.level >= 3 && hero.subclass === 'none' ? ', subclass ready' : ''}`}
            >
              {CLASS_ICON[classDef.id] ? <UiIcon name={CLASS_ICON[classDef.id]} size={30} /> : classDef.icon}
              {(hero.talentPoints > 0 || (hero.level >= 3 && hero.subclass === 'none')) && <span className="spd-portrait-badge" aria-hidden="true" />}
            </button>
            <div className="spd-bars">
              <div className="spd-hero-title">
                <span className="spd-hero-name" title={`${classDef.name}${hero.subclass !== 'none' ? ` (${hero.subclass})` : ''} · Lv ${hero.level}`}>
                  {/* a chosen subclass names the hero on its own: "Vanguard (berserker) · Lv 3" ran off a phone's HUD */}
                  <span className="spd-hero-name-text">
                    {hero.subclass !== 'none' ? hero.subclass.charAt(0).toUpperCase() + hero.subclass.slice(1) : classDef.name}
                  </span>
                  <span className="spd-hero-lv">· Lv {hero.level}</span>
                  {/* subclass and talent prompts ride in the title line instead of a row of their own */}
                  {hero.level >= 3 && hero.subclass === 'none' && (
                    <button className="spd-title-chip" onClick={() => setModal('hero')} title="Choose a subclass">
                      <UiIcon name="spark" size={11} /><span className="spd-chip-long"> Subclass</span>
                    </button>
                  )}
                  {hero.talentPoints > 0 && (
                    <button className="spd-title-chip" onClick={() => setModal('hero')} title={`${hero.talentPoints} talent point(s) to spend`}>
                      +{hero.talentPoints}<span className="spd-chip-long"> Talent</span>
                    </button>
                  )}
                </span>
                <button
                  type="button"
                  className={`spd-hunger-label spd-torch-chip spd-torch-${heroStance}${heroFuel <= TORCH_LOW ? ' spd-hunger-pulse' : ''}`}
                  style={{ color: heroFuel <= 0 ? '#f87171' : heroFuel <= TORCH_LOW ? '#facc15' : heroStance === 'doused' ? '#a5b4fc' : '#fdba74' }}
                  onClick={cycleTorch}
                  title={`Torch: ${STANCE_LABEL[heroStance]} — ${Math.round(heroFuel)}/${TORCH_MAX} oil. ${torchTactics} Tap (or T) to cycle bright → low → doused.`}
                  aria-label={`Torch ${heroFuel <= 0 ? 'guttered out' : STANCE_LABEL[heroStance]}, ${Math.round((heroFuel / TORCH_MAX) * 100)} percent oil. ${torchTactics} Tap to change.`}
                >
                  <UiIcon name="torch" size={14} /> {hungerLabel}
                  <span className="spd-torch-meter" aria-hidden="true">
                    <span style={{ width: `${Math.max(0, Math.min(100, (heroFuel / TORCH_MAX) * 100))}%` }} />
                  </span>
                </button>
                {mind && (
                  <button
                    type="button"
                    className={`spd-hunger-label spd-mind-chip spd-mind-${mind.tier}`}
                    data-testid="sanity-chip"
                    data-trend={mind.look.trend}
                    title={mindText}
                    aria-label={mindText}
                    onClick={() => {
                      setToastMsg({ text: mindText, tone: mind.tier >= 2 ? 'danger' : 'warn' });
                      window.setTimeout(() => setToastMsg((cur) => (cur?.text === mindText ? null : cur)), 4000);
                    }}
                  >
                    <UiIcon name="mind" size={14} /> {mind.value}
                    <span aria-hidden="true" className="spd-mind-trend">{mind.look.trend === 'falling' ? (mind.look.grace > 0 ? '…' : '▾') : mind.look.trend === 'rising' ? '▴' : ''}</span>
                    {mind.tier > 0 && <span className="spd-chip-long">{mind.label}</span>}
                  </button>
                )}
                {!coopState && heroFuel >= 30 && (
                  <button
                    type="button"
                    className="spd-title-chip"
                    onClick={() => setTargetMode((m) => (m?.kind === 'flare' ? null : { kind: 'flare' }))}
                    title="Toss a burning flare (30 oil) onto a visible tile to illuminate it for 8 turns and lure/scatter foes"
                  >
                    🔥<span className="spd-chip-long"> Flare</span>
                  </button>
                )}
                {bellyStage !== 'fed' && (
                  <span
                    className={`spd-hunger-label spd-belly-chip spd-belly-${bellyStage}${bellyStage === 'starving' ? ' spd-hunger-pulse' : ''}`}
                    role="status"
                    title={
                      bellyStage === 'peckish'
                        ? 'Peckish: no effect yet. Eat when it is safe.'
                        : bellyStage === 'hungry'
                          ? 'Hungry: wounds no longer mend on their own. Eat something.'
                          : 'Starving: blows land softer and charges come back slowly. Eat!'
                    }
                    aria-label={`${HUNGER_LABEL[bellyStage]}. Eat food to fill up.`}
                  >
                    <UiIcon name="food" size={13} /> {HUNGER_LABEL[bellyStage]}
                  </span>
                )}
              </div>
              <div className="spd-bar">
                <div className="spd-bar-fill spd-bar-hp" style={{ width: `${Math.max(0, (hero.hp / hero.maxHp) * 100)}%` }} />
                {hero.shield > 0 && (
                  <div className="spd-bar-shield" style={{ width: `${Math.min(100, (hero.shield / hero.maxHp) * 100)}%` }} />
                )}
                <div className="spd-bar-text">
                  {hero.hp}/{hero.maxHp} {hero.shield > 0 ? <>(+{hero.shield} <UiIcon name="shield" size={11} />)</> : ''}
                </div>
              </div>
              <div className="spd-bar" style={{ height: 6 }}>
                <div className="spd-bar-fill spd-bar-xp" style={{ width: `${Math.min(100, (hero.exp / hero.expToNext) * 100)}%` }} />
              </div>
              <div className="spd-stats-row">
                <span><UiIcon name="strength" size={15} /> {hero.strength}</span>
                <span data-spd-gold><UiIcon name="gold" size={15} /> <GoldCount value={hero.gold} /></span>
                <span><UiIcon name="skull" size={15} /> {hero.kills}</span>
              </div>
              {/* statuses and the floor bounty share one line on phones (styles.css .spd-hero-sub) */}
              <div className="spd-hero-sub">
              {/* phones hide the stat row above: the purse moves down here */}
              <span data-spd-gold className="spd-purse-phone" title="Gold"><UiIcon name="gold" size={13} /> <GoldCount value={hero.gold} /></span>
              {hero.statuses.length > 0 && (() => {
                // damage-over-time forecast: 'Bleeding: 6 over 3 turns', red when it would kill (#2589 item 2)
                const fc = eng.getDotForecast();
                return (
                <div className="spd-statuses">
                  {hero.statuses.map((st) => {
                    const meta = STATUS_META[st.kind];
                    const part = fc.parts.find((p) => p.kind === st.kind);
                    const explain = `${meta.label}: ${meta.description}${part ? ` ${part.damage} damage over ${part.turns} turn${part.turns === 1 ? '' : 's'}.` : ''}`;
                    // hover tooltips never reach phones or screen readers: a tap (or Enter) shows the same words
                    const show = () => {
                      setToastMsg({ text: explain, tone: meta.positive ? 'warn' : 'danger' });
                      window.setTimeout(() => setToastMsg((cur) => (cur?.text === explain ? null : cur)), 3500);
                    };
                    return (
                      <span
                        key={st.kind}
                        className={`spd-status-pill spd-status-${st.kind}${part && fc.lethal ? ' spd-status-lethal' : ''}`}
                        style={{ color: statusColor(prefs.colorVision ?? 'off', st.kind, meta.color) }}
                        title={explain}
                        role="button"
                        tabIndex={0}
                        aria-label={`${explain} ${st.kind === 'shielding' ? `${hero.shield} shield` : `${Math.ceil(st.duration)} turns left`}.`}
                        onClick={show}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } }}
                      >
                        {meta.shape} {meta.code} ({st.kind === 'shielding' ? `+${hero.shield}` : Math.ceil(st.duration)}){part ? ` −${part.damage}` : ''}
                      </span>
                    );
                  })}
                  {fc.total + fc.gas > 0 && (
                    <span className={`spd-dot-forecast${fc.lethal ? ' lethal' : ''}`} data-lethal={fc.lethal ? '1' : '0'}>
                      {fc.lethal ? <><UiIcon name="skull" size={11} /> Lethal: </> : ''}−{fc.total}
                      {fc.gas ? ` +${fc.gas}/turn gas` : ''} over {Math.max(1, fc.turns)}t
                    </span>
                  )}
                </div>
                );
              })()}
              {(() => {
                const bl = eng.getBountyLabel();
                const b = state.bounty;
                const details = b ? `Optional floor bounty: ${b.goal} Reward: ${b.rewardGold} gold + an item.` : '';
                // the one-line chip truncates on phones: a tap opens it in place to the whole goal and reward
                const showDetails = () => setBountyOpen((v) => !v);
                return bl && b ? (
                  <div className={`spd-bounty spd-bounty-${b.status}${bountyOpen ? ' spd-bounty-open' : ''}`} title={details} role="button" tabIndex={0}
                    aria-expanded={bountyOpen} data-testid="bounty-chip"
                    aria-label={`${details} ${bountyOpen ? 'Hide' : 'Show'} bounty details.`} onClick={showDetails}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showDetails(); } }}>
                    {bl}
                    {bountyOpen && <div className="spd-bounty-more">{b.goal} Reward: {b.rewardGold} gold + an item.</div>}
                  </div>
                ) : null;
              })()}
              </div>
              {/* Co-op Party Teammates + Loot Mode & Stairs Gathering Banner (#2561, #2577) */}
              {coopState && (() => {
                const living = coopState.heroOrder
                  .map((id) => coopState.heroes[id])
                  .filter((a) => a && !a.dead);
                const exitPos = floor?.exit;
                const atStairsCount = exitPos
                  ? living.filter((a) => Math.max(Math.abs(a.x - exitPos.x), Math.abs(a.y - exitPos.y)) <= 2).length
                  : 0;
                const lootLabel =
                  coopState.settings.lootMode === 'round_robin'
                    ? 'Round-Robin'
                    : coopState.settings.lootMode === 'shared_pool'
                      ? 'Free-for-All · shared resources'
                      : 'Free-for-All';
                const lootEligible = coopState.heroOrder.map((id) => coopState.heroes[id]).filter((member) => member && !member.dead && !member.downed);
                const nextLoot = coopState.settings.lootMode === 'round_robin' && lootEligible.length
                  ? lootEligible[coopState.lootRoundRobinIdx % lootEligible.length]
                  : null;
                return (
                <div className="spd-party-list">
                  {myCoopId !== mySeatId && (
                    <div className="spd-pilot" data-testid="pilot-banner" role="status">
                      <span>Leading <b>{myCoopHero?.playerName}</b></span>
                      <button className="spd-btn spd-btn-accent" data-testid="pilot-stop" onClick={() => leadHero(null)}>{coopState.heroes[mySeatId]?.dead ? 'Stop leading' : 'Back to your hero'}</button>
                      <span className="spd-pilot-sub">
                        {coopState.turnMode === 'combat' && coopState.eligibleHeroIds?.includes(mySeatId) && !coopState.intents[mySeatId]
                          ? 'Your own hero has not acted yet this round.' : 'They get their hero back when they return.'}
                      </span>
                    </div>
                  )}
                  <div className="spd-party-meta">
                    <span>Loot: <b style={{ color: '#e8d5a8' }}>{lootLabel}</b></span>
                    {nextLoot && <span title="The next eligible member with room receives the item.">Next: {nextLoot.playerName} (if space)</span>}
                    {objectiveLine(coopState) && (
                      <span style={{ color: '#67e8f9', fontWeight: 700 }} data-testid="party-objective">{iconize(objectiveLine(coopState) ?? '', 13)}</span>
                    )}
                    {atStairsCount > 0 && atStairsCount < living.length && (
                      <span style={{ color: '#2dd4bf', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <UiIcon name="stairsDown" size={12} /> Gathering at Stairs ({atStairsCount}/{living.length})
                      </span>
                    )}
                    {living.some((a) => a.readyForStairs) && (
                      <span style={{ color: '#38bdf8', fontWeight: 700 }}>
                        Descent pending
                      </span>
                    )}
                  </div>
                  {coopState.heroOrder
                    .filter((id) => id !== myCoopId && isMate(coopState, myCoopId, id))
                    .map((id) => {
                      const ally = coopState.heroes[id];
                      const intent = coopState.intents[id];
                      if (!ally) return null;
                      const allyHpPct = Math.max(0, Math.min(100, (ally.hp / Math.max(1, ally.maxHp)) * 100));
                      const allyFuel = torchFuel(ally);
                      const harmfulStatuses = ally.statuses.filter((status) => status.duration > 0 && !STATUS_META[status.kind]?.positive);
                      return (
                        <div key={id} className="spd-party-card" data-ally-id={id}>
                          <span className="spd-party-dot" style={{ background: ally.color }} />
                          <div className="spd-party-info">
                            <div className="spd-party-name-row">
                              <button className="spd-party-inspect" aria-expanded={partyInspectId === id}
                                aria-label={`Inspect ${ally.playerName}`} onClick={() => setPartyInspectId((current) => current === id ? null : id)}>
                                {ally.playerName}
                              </button>
                              <span className="spd-party-hp">{ally.hp}/{ally.maxHp}</span>
                              {!ally.dead && coopState.heroes[myCoopId] && (
                                <span className="spd-party-bearing" title="Distance and direction">
                                  {allyBearing(coopState.heroes[myCoopId], ally)}
                                </span>
                              )}
                              {ally.downed ? (
                                <span className="spd-party-tag danger">Downed {ally.bleedoutTurns}t</span>
                              ) : ally.dead ? (
                                <span className="spd-party-tag">Slain</span>
                              ) : ally.isBot ? (
                                <span className="spd-party-tag" title={`${botIdentity(ally).title}\n${ally.botState?.lastDecisionReason ?? ''}`}>
                                  {iconize(botIdentity(ally).icon, 12)} {iconize(botOrderTag(coopState, ally) ?? botModeLabel(ally.botState?.mode), 12)}
                                </span>
                              ) : !ally.connected ? (
                                <span className="spd-party-tag">{ally.pilotedBy ? `Led by ${coopState.heroes[ally.pilotedBy]?.playerName ?? 'a friend'}` : 'Offline (AI)'}</span>
                              ) : ally.readyForStairs ? (
                                <span className="spd-party-tag" style={{ color: '#38bdf8' }}>At Stairs</span>
                              ) : coopState.turnMode === 'combat' && !intent ? (
                                <span className="spd-party-tag">{coopState.eligibleHeroIds?.includes(id) ? 'Choosing' : 'Recovering'}</span>
                              ) : null}
                            </div>
                            <div className="spd-party-hp-track">
                              <div className="spd-party-hp-fill" style={{ width: `${allyHpPct}%` }} />
                            </div>
                            {!ally.dead && <div className="spd-party-conditions">
                              <span className={allyFuel <= TORCH_LOW ? 'spd-party-torch-low' : ''} title={`Torch ${effectiveStance(ally)} · ${Math.round(allyFuel / TORCH_MAX * 100)}% fuel`}>
                                Torch {effectiveStance(ally) === 'doused' ? 'out' : `${Math.round(allyFuel / TORCH_MAX * 100)}%`}
                              </span>
                              {harmfulStatuses.slice(0, 2).map((status) => (
                                <span key={status.kind} className="spd-party-condition" title={`${STATUS_META[status.kind]?.label ?? status.kind}: ${status.duration} turns`}>
                                  {STATUS_META[status.kind]?.code ?? status.kind}
                                </span>
                              ))}
                              {harmfulStatuses.length > 2 && <span title={harmfulStatuses.map((status) => STATUS_META[status.kind]?.label ?? status.kind).join(', ')}>+{harmfulStatuses.length - 2}</span>}
                            </div>}
                            {partyInspectId === id && (
                              <div className="spd-party-details">
                                <span>Level {ally.level} {HERO_CLASS_DEFS[ally.heroClass].name} · Floor {coopState.currentDepth} · {ally.x}, {ally.y}</span>
                                {ally.statuses.filter((status) => status.duration > 0).map((status) => (
                                  <span key={status.kind}>{STATUS_META[status.kind]?.label ?? status.kind} ({status.duration})</span>
                                ))}
                                <div className="spd-action-row">
                                  <button className="spd-btn" onClick={() => setMapOpen(true)}>Show map</button>
                                  {!spectating && !ally.dead && <button className="spd-btn" disabled={!myCoopHero || Math.max(Math.abs(ally.x - myCoopHero.x), Math.abs(ally.y - myCoopHero.y)) > 2}
                                    title="Move within two tiles to share an item" onClick={() => setModal('trade')}>Trade</button>}
                                  {!coopState.match && coopState.heroes[mySeatId] && !ally.isBot && !ally.connected && !ally.dead && (!ally.pilotedBy || ally.pilotedBy === mySeatId) && myCoopId === mySeatId && (
                                    <button className="spd-btn" data-testid={`pilot-${id}`} title="Play this hero until they come back" onClick={() => leadHero(id)}>Lead {ally.playerName}</button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                          {intent && (
                            <span className={`spd-party-intent ${intent.confirmed ? 'ready' : ''}`}>
                              <UiIcon name={intent.confirmed ? 'check' : 'wait'} size={11} /> {intent.label}
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
                );
              })()}
            </div>
          </div>

          <div className="spd-right-col">
            <div className="spd-card spd-floor-badge" title={`${regionMeta.name} · Floor ${floorNumber(state)}${shouldShowConventionalDepth(prefs) ? `/${state.config.maxDepth}` : ''}`}>
              <span className="spd-floor-name">{REGION_ICON[regionMeta.id] ? <UiIcon name={REGION_ICON[regionMeta.id]} size={16} /> : regionMeta.icon}<span className="spd-floor-region"> {regionMeta.name}</span></span>
              <span className="spd-floor-num">
                <span className="spd-floor-sep"> · </span>
                {coopState?.match?.mode === 'crucible'
                  ? 'Arena'
                  : coopState?.match && !MODE_META[coopState.match.mode].shows.includes('floors')
                    ? 'One floor'
                    : coopState?.match && coopState.settings.comp
                      ? `Floor ${state.currentDepth}/${coopState.settings.comp.floors}`
                      : `Floor ${floorNumber(state)}${shouldShowConventionalDepth(prefs) ? `/${state.config.maxDepth}` : ''}`}
              </span>
              {floor.modifier && (
                <span style={{ color: FLOOR_MODIFIER_META[floor.modifier].color, fontWeight: 700 }} title={FLOOR_MODIFIER_META[floor.modifier].desc}>
                  {OMEN_ICON[floor.modifier] ? <UiIcon name={OMEN_ICON[floor.modifier]} size={16} /> : FLOOR_MODIFIER_META[floor.modifier].icon}<span className="spd-floor-mod-name"> {FLOOR_MODIFIER_META[floor.modifier].name}</span>
                </span>
              )}
              {(state.config.ascensionLevel ?? 0) > 0 && (
                <span style={{ color: '#f97316', fontWeight: 700 }}>A{state.config.ascensionLevel}</span>
              )}
              {state.ascending && <span style={{ color: '#facc15' }}><UiIcon name="spark" size={14} /> ASCENDING</span>}
              <span className="spd-hint-line">T{state.turn}</span>
            </div>
            <div className="spd-card spd-minimap-wrap" onClick={compactHud ? () => setMapOpen(false) : undefined}>
              <Minimap
                size={compactHud ? Math.min(260, Math.round(Math.min(rootSize.w, rootSize.h) * 0.62)) : 150}
                floor={floor}
                hero={hero}
                allies={
                  coopState
                    ? coopState.heroOrder
                        .filter((id) => id !== watchedId)
                        .map((id) => coopState.heroes[id])
                        .filter(Boolean)
                    : []
                }
                flame={
                  coopState?.match?.flame
                    ? { dark: coopState.match.flameView?.dark ?? [], warn: coopState.match.flameView?.warn ?? [], hearth: { x: coopState.match.flame.hx, y: coopState.match.flame.hy } }
                    : undefined
                }
                version={`${coopState?.match?.flame ? `${coopState.match.flame.step}/${coopState.match.flame.next}/${coopState.match.flameView?.dark.length}:` : ''}${state?.turn}:${state?.currentDepth}:${hero.x},${hero.y}:${floor.tiles.length}:${floor.enemies.map((e) => `${e.x},${e.y}`).join(';')}:${coopState ? coopState.heroOrder.map((id) => `${coopState.heroes[id]?.x},${coopState.heroes[id]?.y}`).join(';') : ''}:${mapExploredKey(floor)}:${JSON.stringify(floor.mapNotes ?? [])}`}
                onNavigate={(tx, ty) => handleTileClickRef.current(tx, ty)}
                onMapNote={coopState?.match ? undefined : (x, y, label) => { void dispatchCoopOrLocal({ type: 'map_note', x, y, label }, () => { if (setFloorMapNote(eng.getFloor(), x, y, label)) forceRefresh(); }); }}
                onFollowRoute={(path) => {
                  const current = engineRef.current?.state.hero;
                  const first = path[0];
                  if (!current || !first || Math.max(Math.abs(first.x - current.x), Math.abs(first.y - current.y)) !== 1) return;
                  startAutoWalkRef.current(path);
                }}
              />
            </div>
            <div className="spd-cam-bar">
              <button
                className={`spd-btn spd-map-toggle ${mapOpen ? 'spd-btn-accent' : ''}`}
                title="Map"
                aria-label="Map"
                aria-expanded={mapOpen}
                onClick={() => setMapOpen((v) => !v)}
              >
                <UiIcon name="map" />
              </button>
              <button className="spd-btn spd-cam-rot" title="Rotate Left (Q)" aria-label="Rotate left" onClick={() => rendererRef.current?.rotateBy(-Math.PI / 2)}><UiIcon name="rotateLeft" /></button>
              <button className="spd-btn spd-cam-rot" title="Recenter Camera (C)" aria-label="Recenter camera" onClick={() => rendererRef.current?.recenter()}><UiIcon name="recenter" /></button>
              <button className="spd-btn spd-cam-rot" title="Rotate Right (E)" aria-label="Rotate right" onClick={() => rendererRef.current?.rotateBy(Math.PI / 2)}><UiIcon name="rotateRight" /></button>
              <button
                className="spd-btn"
                aria-label={muted ? 'Sound off' : 'Sound on'}
                title="Toggle Sound"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  audioRef.current?.setSettings({ muted: next });
                }}
              >
                <UiIcon name={muted ? 'mute' : 'sound'} />
              </button>
              <button
                className="spd-btn"
                title="Graphics, Audio & Controls"
                aria-label="Settings"
                onClick={() => setModal('settings')}
              >
                <UiIcon name="settings" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM HUD */}
      {eng && state && hero && (
        <div ref={setHudBottomEl} className={`spd-hud-bottom ${hpFlash ? 'spd-hp-damage-flash' : ''}`}>
          <div
            ref={logBoxRef}
            className={`spd-card spd-log ${mobileLogOpen ? 'spd-log-expanded' : offerRows(state.log) ? 'spd-log-offer' : ''}`}
            onClick={() => setMobileLogOpen((v) => !v)}
            title="Tap for the full event history"
            aria-expanded={mobileLogOpen}
          >
            {mobileLogOpen && <div className="spd-log-head">Event history · tap to close</div>}
            {(mobileLogOpen ? foldRepeats(state.log) : offerRows(state.log) ?? collapsedRows(state.log)).map((row) => (
              <div key={row.id} className={`spd-log-line spd-log-${row.tone}`}>
                {row.text}
                {row.count > 1 && <span className="spd-log-count"> ×{row.count}</span>}
              </div>
            ))}
          </div>

          {spectating && (
            <div className="spd-spectate-banner" data-testid="spectate-banner" role="status">
              <UiIcon name="eye" size={16} />
              <span>Spectating <b>{watchedName}</b></span>
              <span className="spd-spectate-sub">{myCoopHero ? (myCoopHero.dead ? 'You have fallen. Following the party.' : 'You are out of this match.') : 'Watching only. You cannot act.'}</span>
              {coopState && watchable.length > 0 && (
                <SpectatorControls
                  state={coopState}
                  viewerId={myCoopId}
                  selectedId={watchedId}
                  onSelectHero={(id) => {
                    spectateTargetRef.current = id;
                    if (coopStateRef.current) applyCoopPacket({ state: coopStateRef.current, events: [] });
                  }}
                />
              )}
            </div>
          )}
          <div className="spd-controls">
            {/* Context-sensitive buttons */}
            <div className="spd-action-row spd-ctx-row" data-testid="ctx-row">
              {inscription?.seen && !spectating && hero.x === inscription.fx && hero.y === inscription.fy && !targetMode && (
                <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-testid="read-inscription"
                  onClick={() => handleTileClickRef.current(inscription.x, inscription.y)}>
                  <UiIcon name="journal" size={14} /> {inscription.read ? 'Reread' : 'Read'} {inscriptionDef(inscription).form}
                </button>
              )}
              {coopState &&
                hero &&
                coopState.heroOrder
                  .filter((id) => id !== coopClientRef.current!.playerId && isMate(coopState, coopClientRef.current!.playerId, id))
                  .map((id) => coopState.heroes[id])
                  .filter((a) => a && a.downed && Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) <= 1)
                  .map((downedAlly) => (
                    <button
                      key={downedAlly.id}
                      className="spd-btn spd-btn-accent spd-act spd-act-env"
                      onClick={() => dispatchCoopOrLocal({ type: 'revive', targetHeroId: downedAlly.id }, () => {})}
                    >
                      <UiIcon name="heart" size={14} /> Revive {downedAlly.playerName}
                    </button>
                  ))}
              {coopState && !spectating && coopClientRef.current && (
                <TeamworkActions state={coopState} myId={myCoopId} send={(cmd) => void dispatchCoopOrLocal(cmd, () => {})} />
              )}
              {coopState &&
                hero &&
                coopState.heroOrder.some((id) => {
                  const a = coopState.heroes[id];
                  return (
                    id !== coopClientRef.current!.playerId &&
                    isMate(coopState, coopClientRef.current!.playerId, id) &&
                    a &&
                    !a.dead &&
                    Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) <= 2
                  );
                }) && (
                  <button className="spd-btn spd-btn-accent spd-act spd-act-env" onClick={() => { setPartyInspectId(null); setModal('trade'); }}>
                    <UiIcon name="trade" size={14} /> Trade
                  </button>
                )}
              {!coopState && eng.isHeroInHazard() && (
                <button
                  className="spd-btn spd-btn-danger spd-act spd-act-danger"
                  title="Step towards the nearest tile without gas, fire or lava"
                  onClick={() => {
                    eng.escapeHazard();
                    syncAndSave();
                  }}
                >
                  <UiIcon name="warning" size={14} /> Escape hazard
                </button>
              )}
              {onStairs &&
                !(heroTile?.type === TileType.StairsUp && state.currentDepth <= 1 && !state.ascending) &&
                !(heroTile?.type === TileType.StairsUp && coopState?.match?.mode === 'hollow_hunt') && (
                <button
                  className="spd-btn spd-btn-accent spd-act spd-act-env spd-act-stairs"
                  title={(() => {
                    const t = eng.getFloorTally();
                    return `Found on this floor: ${t.items} item${t.items === 1 ? '' : 's'}, ${t.gold} gold${t.notable.length ? ` (${t.notable.join(', ')})` : ''}${t.leftBehind ? `. ${t.leftBehind} item${t.leftBehind === 1 ? '' : 's'} still lying where you have been.` : ''}`;
                  })()}
                  onClick={() => {
                    dispatchCoopOrLocal({ type: 'stairs' }, () => eng.useStairs());
                  }}
                >
                  <UiIcon name={heroTile?.type === TileType.StairsDown ? 'stairsDown' : 'stairsUp'} /> {heroTile?.type === TileType.StairsDown ? (eng.isOnPerilousStairs() ? 'Perilous Descent' : 'Descend Stairs') : 'Ascend Stairs'}
                  {heroTile?.type === TileType.StairsDown && (() => {
                    // gameplay depth phase 4: where this way down leads
                    const d = eng.descentHere();
                    if (!d) return null;
                    const m = d.modifier ? FLOOR_MODIFIER_META[d.modifier] : null;
                    return (
                      <span className="spd-stairs-next" title={m ? `${m.name}: ${m.desc} ${m.rewardHint}` : d.boss ? 'A boss guards the floor below.' : 'No twist on the floor below.'}>
                        {' '}→ {d.boss ? '👑 Boss' : m ? `${m.icon} ${m.name}` : 'Plain'}
                      </span>
                    );
                  })()}
                  {(() => {
                    // found-this-floor tally, so nothing worth having gets left behind (#2585 item 11)
                    const t = eng.getFloorTally();
                    return (
                      <span className="spd-stairs-tally">
                        <UiIcon name="bag" size={14} />{t.items} <UiIcon name="gold" size={14} />{t.gold}
                        {t.leftBehind > 0 && <span className="spd-stairs-left"> · {t.leftBehind} left</span>}
                        {state.bounty && state.bounty.depth === state.currentDepth && (
                          <span className={`spd-stairs-bounty spd-bounty-${state.bounty.status}`}>
                            {' '}· {state.bounty.status === 'done' ? '✓' : state.bounty.status === 'failed' ? '✗' : '…'} bounty
                          </span>
                        )}
                      </span>
                    );
                  })()}
                </button>
              )}
              {eng.isNearQuestNpc() && (
                <button className="spd-btn spd-btn-accent spd-quest-talk spd-act spd-act-env" title={`Talk to ${floor?.questNpc?.npcName ?? 'NPC'}`} onClick={() => setModal('quest')}>
                  <UiIcon name="chat" size={14} /> <span>Talk to {floor?.questNpc?.npcName ?? 'NPC'}</span>
                </button>
              )}
              {staff && (
                <button
                  className="spd-btn spd-btn-accent spd-act spd-act-spell"
                  disabled={(staff.charges ?? 0) <= 0}
                  title={getActionUnavailableReason({ charges: staff.charges ?? 0, maxCharges: staff.maxCharges ?? 1 }) ?? undefined}
                  onClick={() => setTargetMode({ kind: 'zap', itemId: staff.id })}
                >
                  <UiIcon name="bolt" size={14} /> Staff ({staff.charges ?? 0}/{staff.maxCharges ?? 4}){(staff.charges ?? 0) <= 0 && <small className="spd-why">Recharging: no charges left</small>}
                </button>
              )}
              {cloak && (
                <button
                  className="spd-btn spd-btn-accent spd-act spd-act-spell"
                  disabled={(cloak.charges ?? 0) <= 0}
                  title={getActionUnavailableReason({ charges: cloak.charges ?? 0, maxCharges: cloak.maxCharges ?? 1 }) ?? undefined}
                  onClick={() => {
                    dispatchCoopOrLocal({ type: 'activate_cloak' }, () => eng.activateCloak());
                  }}
                >
                  <UiIcon name="sneak" size={14} /> Cloak ({cloak.charges ?? 0}/{cloak.maxCharges ?? 5}){(cloak.charges ?? 0) <= 0 && <small className="spd-why">Recharging: no charges left</small>}
                </button>
              )}
              {bow && (
                <button className="spd-btn spd-btn-accent spd-act spd-act-art" onClick={() => setTargetMode({ kind: 'zap', itemId: bow.id })}>
                  <UiIcon name="target" size={14} /> Thornwood Bow
                </button>
              )}
              {hero.maxWeaponCharges > 0 && (() => {
                const art = eng.getWeaponArtInfo();
                return (
                  <button
                    className="spd-btn spd-btn-accent spd-act spd-act-art"
                    disabled={hero.weaponCharges <= 0}
                    title={`${art.name} (G): ${art.summary}`}
                    onClick={() => startWeaponArtRef.current(eng)}
                  >
                    <UiIcon name="sword" size={16} /> {art.name} ({hero.weaponCharges}/{hero.maxWeaponCharges}){hero.weaponCharges <= 0 && <small className="spd-why">Recharging: no charges left</small>}
                  </button>
                );
              })()}
              {eng.getKickTargets().length > 0 && (
                <button
                  className="spd-btn spd-act spd-act-art"
                  title="Kick (K): shove an adjacent foe one tile, into walls, foes, traps, lava or chasms"
                  onClick={() => {
                    const ts = eng.getKickTargets();
                    if (coopState) {
                      // co-op kick (#2589 item 6): the server shoves the nearest foe
                      if (ts[0]) dispatchCoopOrLocal({ type: 'kick', tx: ts[0].x, ty: ts[0].y }, () => {});
                    } else if (ts.length === 1) {
                      eng.kickAt(ts[0].x, ts[0].y);
                      syncAndSave();
                    } else {
                      setTargetMode({ kind: 'kick' });
                    }
                  }}
                >
                  <UiIcon name="kick" /> Kick
                  {eng.getKickTargets().length === 1 && <span className="spd-act-note">{kickOutcome(eng.getFloor(), hero.x, hero.y, eng.getKickTargets()[0]).label}</span>}
                  <kbd className="spd-keycap">K</kbd>
                </button>
              )}
              {!coopState?.match && !hasStatus(hero.statuses, 'braced') && eng.getVisibleEnemies().some((e) => !e.isAlly && e.aiState !== 'sleeping' && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) <= 3) && (
                <button
                  className="spd-btn spd-act spd-act-art"
                  title="Brace (Y): spend a turn; the next blow from the front within 2 turns deals 45% less"
                  onClick={() => void dispatchCoopOrLocal({ type: 'brace' }, () => eng.brace())}
                >
                  <UiIcon name="shield" /> Brace <kbd className="spd-keycap">Y</kbd>
                </button>
              )}
              {eng.getAjarDoors().map((d) => {
                const open = Boolean(getTile(eng.getFloor(), d.x, d.y)?.ajar);
                return (
                  <button
                    key={`ajar-${d.x}-${d.y}`}
                    className="spd-btn spd-act spd-act-env"
                    title={open ? 'Push the door to (N)' : 'Ease the door ajar (N): shots pass the gap, sight only straight through'}
                    onClick={() => void dispatchCoopOrLocal({ type: 'crack_door', x: d.x, y: d.y }, () => eng.toggleDoorAjar(d.x, d.y))}
                  >
                    <UiIcon name="door" /> {open ? 'Push To' : 'Ajar'} <kbd className="spd-keycap">N</kbd>
                  </button>
                );
              })}
              {eng.getClosableDoors().length > 0 && (
                <button
                  className="spd-btn spd-act spd-act-env"
                  title="Close Door (V): blocks sight and gas"
                  onClick={() => void dispatchCoopOrLocal({ type: 'close_door' }, () => eng.closeDoor())}
                >
                  <UiIcon name="door" /> Close Door <kbd className="spd-keycap">V</kbd>
                </button>
              )}
              {!coopState && (() => {
                const seal = eng.getAdjacentChallengeSeal();
                if (!seal) return null;
                const b = eng.getChallengeBargain(seal.id);
                if (!b) return null;
                return (
                  <button
                    className="spd-btn spd-btn-accent spd-act spd-act-env"
                    onClick={() => {
                      setChallengeId(seal.id);
                      setModal('challenge');
                    }}
                  >
                    {b.icon} {b.name}
                  </button>
                );
              })()}
              {(() => {
                const sh = eng.getAdjacentShrine();
                if (!sh) return null;
                const sm = SHRINE_META[sh.kind];
                return (
                  <button className="spd-btn spd-btn-accent spd-act spd-act-env" onClick={() => setModal('shrine')}>
                    {sm.icon} {sm.name}
                  </button>
                );
              })()}
              {tome && (
                <button
                  className="spd-btn spd-btn-accent spd-act spd-act-spell"
                  disabled={(tome.charges ?? 0) <= 0}
                  title={getActionUnavailableReason({ charges: tome.charges ?? 0, maxCharges: tome.maxCharges ?? 1 }) ?? undefined}
                  onClick={() => setTargetMode({ kind: 'zap', itemId: tome.id })}
                >
                  <UiIcon name="spark" size={14} /> Ember Psalter ({tome.charges ?? 0}/{tome.maxCharges ?? 5}){(tome.charges ?? 0) <= 0 && <small className="spd-why">Recharging: no charges left</small>}
                </button>
              )}
              {eng.isNearAlchemyPot() && (
                <button className="spd-btn spd-btn-accent spd-act spd-act-env" onClick={() => setModal('alchemy')}>
                  ⚗️ Alchemy Pot
                </button>
              )}
              {eng.isInShop() && (
                <button data-spd-shop className="spd-btn spd-btn-accent spd-act spd-act-env" onClick={() => setModal('shop')}>
                  <UiIcon name="gold" size={14} /> Shop
                </button>
              )}
              {hero.dewVial > 0 && (
                <button
                  className="spd-btn spd-act spd-act-item"
                  onClick={() => {
                    dispatchCoopOrLocal({ type: 'drink_dew' }, () => eng.drinkDewVial());
                  }}
                >
                  <UiIcon name="potion" size={14} /> Aether ({hero.dewVial}/{hero.maxDewVial})
                </button>
              )}
              {(() => {
                const qt = eng.getQuickThrowOption();
                if (!qt) return null;
                return (
                  <button
                    className="spd-btn spd-btn-accent spd-act spd-act-item"
                    title={`Quick Throw ${qt.item.name} at ${qt.enemy.name} (${qt.hitChance}% hit)`}
                    onClick={() => {
                      dispatchCoopOrLocal(
                        { type: 'throw_item', itemId: qt.item.id, tx: qt.enemy.x, ty: qt.enemy.y },
                        () => eng.throwItem(qt.item.id, qt.enemy.x, qt.enemy.y)
                      );
                    }}
                  >
                    <UiIcon name="target" size={16} /> Throw {qt.item.name.split(' ').slice(-1)[0]} ({qt.hitChance}%)
                  </button>
                );
              })()}
            </div>

            {/* Unified Action & Quickslot Dock (#2583) */}
            <div className="spd-dock">
              <div className="spd-action-row" style={{ position: 'relative' }}>
              <button
                className="spd-btn"
                title="Attack adjacent foe if in range, otherwise wait 1 turn (Space)"
                aria-label="Wait"
                onClick={() => {
                  const atk = findWaitAttackStep(eng.state.hero, eng.getFloor());
                  if (atk) dispatchCoopOrLocal({ type: 'move', dx: atk.dx, dy: atk.dy }, () => eng.moveOrAct(atk.dx, atk.dy));
                  else dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
                }}
              >
                <span className="spd-btn-icon" aria-hidden="true"><UiIcon name="wait" /></span><span className="spd-btn-label">Wait</span> <kbd className="spd-keycap">␣</kbd>
              </button>
              <button
                className="spd-btn"
                title="Search for secret doors, traps & mimics (F)"
                aria-label="Search"
                onClick={() => {
                  dispatchCoopOrLocal({ type: 'search' }, () => eng.searchArea());
                }}
              >
                <span className="spd-btn-icon" aria-hidden="true"><UiIcon name="search" /></span><span className="spd-btn-label">Search</span> <kbd className="spd-keycap">F</kbd>
              </button>
              {(
                <button
                  className={`spd-btn spd-wide-only ${hero.sneaking ? 'spd-btn-accent' : ''}`}
                  aria-label="Sneak"
                  title="Toggle Stealth / Sneak mode — silent footsteps (Z)"
                  onClick={() => void dispatchCoopOrLocal({ type: 'sneak' }, () => eng.toggleSneak())}
                >
                  <span className="spd-btn-icon" aria-hidden="true"><UiIcon name="sneak" /></span><span className="spd-btn-label">{hero.sneaking ? 'Sneaking' : 'Sneak'}</span> <kbd className="spd-keycap">Z</kbd>
                </button>
              )}
              <button
                className="spd-btn"
                title="Auto-explore until danger or loot (X)"
                aria-label="Explore"
                onClick={() => {
                  if (autoWalkTimerRef.current !== null) {
                    stopAutoWalk();
                    return;
                  }
                  const target = eng.findAutoExploreTarget();
                  if (!target) {
                    const msg = eng.getVisibleEnemies().some((foe) => !foe.isAlly)
                      ? 'Cannot auto-explore with an enemy in sight.'
                      : 'Floor explored — head to the stairs.';
                    setToastMsg({ text: msg, tone: 'warn' });
                    window.setTimeout(() => setToastMsg((cur) => (cur?.text === msg ? null : cur)), 2400);
                    return;
                  }
                  const path = planSmartPath(eng, target.x, target.y);
                  if (path.length > 0) startAutoWalk(path);
                }}
              >
                <span className="spd-btn-icon" aria-hidden="true"><UiIcon name="explore" /></span><span className="spd-btn-label">Explore</span> <kbd className="spd-keycap">X</kbd>
              </button>
              {(() => {
                const used = slotsUsed(hero.inventory);
                const cap = packCapacity(hero);
                return (
                  <button data-spd-bag className={`spd-btn spd-btn-accent ${used >= cap ? 'spd-bag-full' : ''}`} title={`Inventory (I) · ${used}/${cap} slots`} aria-label={`Bag, ${used} of ${cap} slots used`} onClick={() => setModal('inventory')}>
                    <span className="spd-btn-icon" aria-hidden="true"><UiIcon name="bag" /></span><span className="spd-btn-label">Bag <span className="spd-bag-count">{used}/{cap}</span></span> <kbd className="spd-keycap">I</kbd>
                  </button>
                );
              })()}
              <button
                className={`spd-btn ${menuOpen ? 'spd-btn-accent' : ''}`}
                title="More actions (Rest, Co-op, Class, Journal, Shortcuts, Settings)"
                aria-label="Menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span className="spd-btn-icon" aria-hidden="true"><UiIcon name="menu" /></span><span className="spd-btn-label">Menu</span>
              </button>

              {menuOpen && (
                <div className="spd-card spd-menu-popover" onClick={() => setMenuOpen(false)}>
                  <button className="spd-btn" onClick={() => setPhotoModeOn(true)}>
                    <UiIcon name="photo" /> Photo Mode
                  </button>
                  {(
                    <button
                      className="spd-btn"
                      onClick={() => {
                        if (coopState) void coopRest();
                        else {
                          eng.restUntilHealed();
                          syncAndSave();
                        }
                      }}
                    >
                      🛏️ Rest Until Healed (R)
                    </button>
                  )}
                  {!coopState && ((state.hero.maxWeaponCharges > 0 && state.hero.weaponCharges < state.hero.maxWeaponCharges) || (state.hero.maxShield > 0 && state.hero.shield < state.hero.maxShield) || (state.hero.tempoReadyAt ?? 0) > state.turn) && (
                    <button
                      className="spd-btn"
                      onClick={() => {
                        eng.restUntilReady('any');
                        syncAndSave();
                      }}
                    >
                      ⏳ Wait Until Ready
                    </button>
                  )}
                  <button
                    className="spd-btn"
                    onClick={() => {
                      if (!coopConnected) connectCoop();
                      setModal('coop');
                    }}
                  >
                    👥 {coopState ? `Co-op (${coopState.heroOrder.length})` : 'Co-op Multiplayer'}
                  </button>
                  {compactHud && (
                    <>
                      <button className="spd-btn" onClick={() => rendererRef.current?.rotateBy(-Math.PI / 2)}>↺ Rotate View Left</button>
                      <button className="spd-btn" onClick={() => rendererRef.current?.rotateBy(Math.PI / 2)}>↻ Rotate View Right</button>
                      <button className="spd-btn" onClick={() => rendererRef.current?.recenter()}>◎ Recenter Camera</button>
                    </>
                  )}
                  {/* the dock's Sneak button is hidden at ≤860px (styles.css .spd-wide-only), so offer it here then */}
                  {(compactHud || rootSize.w <= 860) && (
                    <button
                      className={`spd-btn ${hero.sneaking ? 'spd-btn-accent' : ''}`}
                      onClick={() => void dispatchCoopOrLocal({ type: 'sneak' }, () => eng.toggleSneak())}
                    >
                      <UiIcon name="sneak" /> {hero.sneaking ? 'Stop Sneaking' : 'Sneak'} (Z)
                    </button>
                  )}
                  <button className="spd-btn" onClick={() => setModal('classSelect')}>
                    {classDef.icon} Switch Class
                  </button>
                  <button className="spd-btn" onClick={() => setModal('journal')}>
                    <UiIcon name="journal" /> Journal &amp; Bestiary (J)
                  </button>
                  <button className="spd-btn" onClick={() => setModal('shortcuts')}>
                    ⌨️ Shortcuts (?)
                  </button>
                  <button className="spd-btn" onClick={() => setModal('settings')}>
                    <UiIcon name="settings" /> Settings
                  </button>
                  {isDevDebug && (
                    <button className="spd-btn" onClick={() => setModal('debug')}>
                      <UiIcon name="debug" /> Debug Tools
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Quickslots */}
            <div className="spd-action-row">
              {Array.from({ length: 4 }, (_, idx) => {
                const qid = hero.quickslots[idx];
                const it = qid
                  ? hero.inventory.find((i) => i.id === qid) ??
                    (hero.equipment.weapon?.id === qid ? hero.equipment.weapon : null)
                  : null;
                if (!it) return (
                  <button
                    key={idx}
                    className="spd-btn spd-quickslot spd-quickslot-empty"
                    title={`Quickslot ${idx + 1} is empty — open the bag to pin an item`}
                    aria-label={`Quickslot ${idx + 1}: empty, open bag to pin an item`}
                    onClick={() => setModal('inventory')}
                  >
                    <span className="spd-qs-key">{idx + 1}</span>
                    <span aria-hidden="true">+</span>
                    <span className="spd-qs-name">Empty</span>
                  </button>
                );
                const dispName = eng.getDisplayName(it);
                const dispColor = eng.getItemDisplayColor(it);
                return (
                  <button
                    key={idx}
                    className="spd-btn spd-quickslot"
                    title={`[${idx + 1}] ${dispName}`}
                    aria-label={`Quickslot ${idx + 1}: ${dispName}`}
                    onClick={() => {
                      if (it.category === 'thrown') {
                        aimQuickslotRef.current(eng, 'throw', it.id);
                      } else if (it.category === 'wand' || it.templateId === 'mages_staff') {
                        aimQuickslotRef.current(eng, 'zap', it.id);
                      } else if (it.templateId === 'scroll_upgrade' || it.templateId === 'scroll_identify') {
                        setModal('inventory');
                      } else {
                        dispatchCoopOrLocal(
                          it.templateId === 'cloak_of_shadows'
                            ? { type: 'activate_cloak' }
                            : it.category === 'weapon' || it.category === 'armor' || it.category === 'ring'
                              ? { type: 'equip_item', itemId: it.id }
                              : { type: 'use_item', itemId: it.id },
                          () => eng.useItem(it.id)
                        );
                      }
                    }}
                  >
                    <span className="spd-qs-key">{idx + 1}</span>
                    <ItemIcon item={it} displayColor={dispColor} size={20} />
                    <span className="spd-qs-name">{dispName}</span>
                    {it.quantity > 1 && <span className="spd-qs-count">×{it.quantity}</span>}
                    {it.maxCharges && it.templateId !== 'spirit_bow' && (
                      <span className="spd-qs-count" style={{ color: '#7dd3fc' }}>
                        {it.charges ?? 0}/{it.maxCharges}
                      </span>
                    )}
                  </button>
                );
              })}
              {/* Co-op party comms: one Party toggle at the end of the quickslot row (unread count + a short peek); chat
                  log, pings and the chat box open in a popover above the dock, so folded they take no row at all */}
              {coopState && (() => {
                const unread = Math.max(0, coopChat.length - chatSeen);
                return (
                  <div className={`spd-comms${commsOpen ? ' open' : ''}`}>
                    <button
                      className={`spd-btn spd-comms-toggle${commsOpen ? ' spd-btn-accent' : ''}`}
                      aria-expanded={commsOpen}
                      aria-label={`Party chat and pings${unread ? `, ${unread} unread` : ''}`}
                      title="Party chat & pings"
                      onClick={() => setCommsOpen((v) => !v)}
                    >
                      <UiIcon name="chat" size={14} />
                      <span className="spd-comms-label">Party</span>
                      {!commsOpen && unread > 0 && <span className="spd-comms-badge">{unread > 9 ? '9+' : unread}</span>}
                    </button>
                    {!commsOpen && chatPeek && (
                      <button className="spd-comms-peek" onClick={() => setCommsOpen(true)}>
                        <b>{chatPeek.senderName}:</b> {chatPeek.text}
                      </button>
                    )}
                    {commsOpen && (
                      <div className="spd-card spd-comms-pop" role="group" aria-label="Party chat and pings">
                        <PartyOrdersPanel
                          state={coopState}
                          myId={coopClientRef.current!.playerId}
                          onPickTarget={(kind, botId) => {
                            setPingMode(null);
                            setOrderMode({ kind, botId });
                            setCommsOpen(false);
                          }}
                          onOrder={(kind, botId) => {
                            void coopClientRef.current?.sendCommand({ type: 'party_order', kind, botId }).then((res) => {
                              if (!res.ok) setToastMsg({ text: res.error ?? 'The bots could not take that order.', tone: 'warn' });
                            });
                            setCommsOpen(false);
                          }}
                          onCancel={() => void coopClientRef.current?.sendCommand({ type: 'cancel_orders' })}
                          onPersonality={(botId, personality) =>
                            void coopClientRef.current?.sendCommand({ type: 'bot_personality', botId, personality })
                          }
                        />
                        <div className="spd-ping-row">
                          {VALID_PING_KINDS.map((pk) => (
                            <button
                              key={pk}
                              className={`spd-btn spd-ping-btn ${pingMode === pk ? 'spd-btn-accent' : ''}`}
                              title={`Ping: ${PING_INTENTS[pk].label}`}
                              aria-label={`Ping ${PING_INTENTS[pk].label}`}
                              aria-pressed={pingMode === pk}
                              onClick={() => {
                                setPingMode(pingMode === pk ? null : pk);
                                setOrderMode(null);
                                setCommsOpen(false);
                              }}
                            >
                              <span aria-hidden="true">{PING_INTENTS[pk].icon}</span>
                              <span className="spd-ping-label">{PING_INTENTS[pk].shortLabel}</span>
                            </button>
                          ))}
                        </div>
                        {coopChat.length > 0 && (
                          <div className="spd-chat-log" aria-live="polite">
                            {coopChat.slice(-5).map((cm) => (
                              <div key={cm.id} className="spd-chat-line">
                                <b>{cm.senderName}</b> {cm.text}
                              </div>
                            ))}
                          </div>
                        )}
                        <form
                          className="spd-chat-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!chatInput.trim()) return;
                            coopClientRef.current?.sendChat(chatInput);
                            setChatInput('');
                          }}
                        >
                          <input
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder="Party chat…"
                            aria-label="Party chat message"
                            className="spd-btn spd-chat-input"
                            maxLength={160}
                          />
                          <button className="spd-btn" type="submit">Send</button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Optional Mobile D-Pad */}
      {eng && state && state.status === 'playing' && showDpad && (
        <div
          style={{
            position: 'absolute',
            left: 12,
            bottom: 138,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 38px)',
            gap: 4,
            zIndex: 12,
          }}
        >
          {[
            [-1, -1, '↖'], [0, -1, '↑'], [1, -1, '↗'],
            [-1, 0, '←'], [0, 0, '·'], [1, 0, '→'],
            [-1, 1, '↙'], [0, 1, '↓'], [1, 1, '↘'],
          ].map(([dx, dy, lbl]) => (
            <button
              key={`${dx},${dy}`}
              className="spd-btn"
              style={{ justifyContent: 'center', height: 36, padding: 0 }}
              onClick={() => {
                stopAutoWalk();
                dispatchCoopOrLocal(
                  { type: 'move', dx: dx as number, dy: dy as number },
                  () => eng.moveOrAct(dx as number, dy as number)
                );
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      )}

      {/* MODALS */}
      {eng && modal === 'swap' && (
        <SwapModal
          engine={eng}
          finds={eng.groundItemsHere().filter((f) => !leftBehindRef.current.has(f.id))}
          onClose={closeSwap}
          onOpenBag={() => setModal('inventory')}
          onSwap={(groundItemId, dropItemId, mode = 'drop') => {
            if (mode === 'drop') leftBehindRef.current.add(dropItemId);
            setModal('none');
            void dispatchCoopOrLocal({ type: 'swap_ground', groundItemId, dropItemId, mode }, () => {
              eng.swapGroundItem(groundItemId, dropItemId, mode);
            });
            syncAndSave();
            forceRefresh();
          }}
          onUseCarried={(itemId) => {
            void dispatchCoopOrLocal({ type: 'use_item', itemId }, () => {
              eng.useItem(itemId);
            });
            syncAndSave();
            forceRefresh();
          }}
          onEquipCarried={(itemId) => {
            void dispatchCoopOrLocal({ type: 'equip_item', itemId }, () => {
              eng.equipItem(itemId);
            });
            syncAndSave();
            forceRefresh();
          }}
          onActivateCloak={() => {
            void dispatchCoopOrLocal({ type: 'activate_cloak' }, () => {
              eng.activateCloak();
            });
            syncAndSave();
            forceRefresh();
          }}
          onUseGround={(groundItemId) => {
            void dispatchCoopOrLocal({ type: 'use_ground_item', groundItemId }, () => {
              eng.useGroundItem(groundItemId);
            });
            syncAndSave();
            forceRefresh();
          }}
          onTakeGround={(groundItemId) => {
            void dispatchCoopOrLocal({ type: 'pickup_ground', groundItemId }, () => {
              eng.pickupGroundItem(groundItemId);
            });
            syncAndSave();
            forceRefresh();
          }}
        />
      )}
      {eng && modal === 'none' && ready && state?.status === 'playing' && !spectating && swapFinds.length > 0 && (
        <button className="spd-swap-chip" data-testid="swap-chip" onClick={() => setModal('swap')} aria-label={`Backpack full: swap for ${eng.getDisplayName(swapFinds[0])}`}>
          🎒 Swap for <b>{eng.getDisplayName(swapFinds[0])}</b>{swapFinds.length > 1 ? ` +${swapFinds.length - 1}` : ''}
        </button>
      )}
      {eng && modal === 'inventory' && (
        <InventoryModal
          engine={eng}
          onOpenSwap={() => setModal('swap')}
          onClose={() => setModal('none')}
          onStartThrow={(id) => setTargetMode({ kind: 'throw', itemId: id })}
          onStartZap={(id) => setTargetMode({ kind: 'zap', itemId: id })}
          onCoopCommand={coopState ? (cmd) => dispatchCoopOrLocal(cmd, () => {}) : undefined}
          onRefresh={() => {
            syncAndSave();
            forceRefresh();
          }}
        />
      )}
      {eng && modal === 'quest' && (
        <QuestNpcModal
          engine={eng}
          onCoopCommand={coopState ? (cmd) => dispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => { syncAndSave(); forceRefresh(); }}
        />
      )}
      {hero && modal === 'classSelect' && (
        <HeroSelectModal
          current={hero.heroClass}
          challenges={state?.config.challenges}
          difficulty={state?.config.difficulty}
          ascensionLevel={state?.config.ascensionLevel ?? 0}
          maxDepth={state?.config.maxDepth ?? maxDepth}
          origin={state?.config.origin}
          cloak={{ id: prefs.heroTint, onPick: (id) => setPrefs((p) => { const next = { ...p, heroTint: id }; savePrefs(next); return next; }) }}
          achievements={achievements}
          onStartDaily={!coopState ? (cls) => confirmAbandon(() => handleRestart(cls, [], getDailySeed(), 'normal', 0, 25, false, false, {})) : undefined}
          onStartWeekly={!coopState ? (cls) => confirmAbandon(() => handleRestart(cls, [], weeklySeed(), 'normal', 0, 25, false, false, {})) : undefined}
          classOnly={Boolean(coopState)}
          onSelect={(cls, challenges, diff, ascLvl, nextDepth, heroic, bossRush, customSeed, trial) => {
            if (coopState) {
              dispatchCoopOrLocal({ type: 'switch_class', heroClass: cls }, () => {});
            } else {
              confirmAbandon(() => handleRestart(cls, challenges, customSeed, diff, ascLvl, nextDepth, heroic, bossRush, trial));
            }
          }}
          onClose={() => setModal('none')}
        />
      )}
      {abandonAsk && (
        <div className="spd-modal-backdrop spd-confirm-backdrop" data-testid="abandon-confirm">
          <div className="spd-modal spd-confirm" role="alertdialog" aria-modal="true" aria-labelledby="spd-abandon-title">
            <div className="spd-modal-head">
              <h3 id="spd-abandon-title">Abandon this run?</h3>
            </div>
            <p className="spd-hint-line">
              Your {abandonAsk.className} on floor {abandonAsk.depth} (level {abandonAsk.level}) will be lost. This can't be undone.
            </p>
            <div className="spd-confirm-actions">
              <button className="spd-btn" autoFocus onClick={() => setAbandonAsk(null)}>
                Keep playing
              </button>
              <button
                className="spd-btn spd-btn-danger"
                onClick={() => {
                  const go = abandonAsk.onOk;
                  setAbandonAsk(null);
                  go();
                }}
              >
                Abandon run
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Party Boss Rush draft (#2589 item 6): each hero picks 1 of 3; the party moves on when everyone has */}
      {coopState && coopState.status === 'playing' && (() => {
        const myId = coopClientRef.current?.playerId ?? '';
        const mine = coopState.rush?.drafts[myId] ?? [];
        const waiting = coopState.rush
          ? coopState.heroOrder.filter((id) => (coopState.rush!.drafts[id]?.length ?? 0) > 0 && !coopState.heroes[id]?.dead)
          : [];
        if (!coopState.rush || (mine.length === 0 && waiting.length === 0)) return null;
        return (
          <div className="spd-modal-backdrop">
            <div className="spd-modal spd-rush-draft" data-testid="coop-rush-draft">
              <div className="spd-modal-head">
                <h3><UiIcon name="sword" size={20} /> Party Boss Rush: pick your reward ({coopState.rush.stage + 1} of 5)</h3>
              </div>
              {mine.length > 0 ? (
                <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
                  {mine.map((tid) => {
                    const t = ITEM_TEMPLATES[tid];
                    const preview = { id: `draft-${tid}`, templateId: tid, name: t.name, category: t.category, quantity: 1, level: 0, identified: true, stackable: t.stackable, tier: t.tier } as unknown as Item;
                    return (
                      <button key={tid} className="spd-item-tile" onClick={() => dispatchCoopOrLocal({ type: 'rush_pick', templateId: tid }, () => {})}>
                        <ItemIcon item={preview} displayColor={t.color} size={30} />
                        <strong>{t.name}{tid === 'potion_healing' ? ' ×3' : tid === 'scroll_upgrade' ? ' ×2' : ''}</strong>
                        <span className="spd-hint-line">{t.description}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="spd-hint-line">
                  Waiting for {waiting.map((id) => coopState.heroes[id]?.playerName ?? 'a teammate').join(', ')} to pick…
                </p>
              )}
            </div>
          </div>
        );
      })()}
      {ready && titleOpen && eng && state && !coopState && modal === 'none' && (
        <Title
          state={state}
          underWay={state.status === 'playing' && state.turn > 0}
          firstTime={!hasFinishedRun()}
          runs={loadLifetimeStats().runs}
          endings={Object.keys(loadProfile().endings).length}
          onBegin={() => { audioRef.current?.playUI(); setTitleOpen(false); }}
          onNewRun={() => setModal('classSelect')}
          onJournal={() => { setJournalTab(undefined); setModal('journal'); }}
          onRuns={() => { setJournalTab('history'); setModal('journal'); }}
          onSettings={() => setModal('settings')}
        />
      )}
      {ready && !titleOpen && eng && state?.status === 'playing' && !spectating && modal === 'none' && (state.boonOffer?.length ?? 0) > 0 && (
        <Sanctuary offer={state.boonOffer!} onSound={() => audioRef.current?.playUI()} onOpenSandbox={() => setSandboxOpen(true)} onChoose={(bid) => {
          audioRef.current?.playUI();
          // the Threshold goes in the journal the first time anyone leaves it (quietly: the descent is the moment)
          recordJournalEntry('place_threshold');
          if (!fastAnim && !coopState) setDescent({ region: REGION_META[eng.getFloor().region].name, depth: state.currentDepth });
          void dispatchCoopOrLocal({ type: 'choose_boon', boonId: bid }, () => bid ? eng.chooseStartBoon(bid) : eng.skipStartBoon());
        }} />
      )}
      {descent && <Descent region={descent.region} depth={descent.depth} onDone={finishDescent} />}
      {arrival && !descent && state?.status === 'playing' && (
        <div className="spd-arrival" role="status" data-testid="arrival-card">
          <span className="spd-arrival-kicker">Floor 1 · {arrival.region}</span>
          <strong className="spd-arrival-line">{ARRIVAL_LINES[arrival.regionId] ?? 'The dark goes on further than your light.'}</strong>
          <span className="spd-arrival-rule" aria-hidden="true"><UiIcon name="torch" size={14} /></span>
          <span className="spd-arrival-goal">Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls.</span>
        </div>
      )}
      {/* Round 2 relics: after a boss, pick 1 of 3 (each helps and costs); a full slot asks which to give up */}
      {eng && state?.status === 'playing' && modal === 'none' && (state.hero.relicOffer?.length ?? 0) > 0 && (
        <RelicDraft
          offer={state.hero.relicOffer!}
          held={state.hero.runRelics ?? []}
          slots={relicSlots(state.hero)}
          onPick={(rid, replace) =>
            void dispatchCoopOrLocal({ type: 'choose_relic', relicId: rid, replaceId: replace }, () => eng.chooseRelic(rid, replace))
          }
        />
      )}
      {eng && state?.status === 'playing' && modal === 'none' && !state.hero.relicOffer?.length && !state.boonOffer?.length && !descent && state.hero.prepOffer && (
        <PrepModal offer={state.hero.prepOffer} onPick={(choice) => void dispatchCoopOrLocal({ type: 'choose_prep', choice }, () => eng.choosePrep(choice))} />
      )}
      {/* Round 2 upgrade edges: at +2 and +4 a weapon or armor takes one of two edges */}
      {eng && state?.status === 'playing' && modal === 'none' && !state.hero.relicOffer?.length && state.hero.edgeOffer && (
        <div className="spd-modal-backdrop">
          <div className="spd-modal spd-boon-draft" data-testid="edge-draft">
            <div className="spd-modal-head">
              <h3><UiIcon name="spark" size={18} /> Choose an edge</h3>
            </div>
            <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>
              {(() => {
                const it = [state.hero.equipment.weapon, state.hero.equipment.armor, ...state.hero.inventory].find((i) => i?.id === state.hero.edgeOffer!.itemId);
                return it ? `${eng.getDisplayName(it)} can take an edge. It keeps the one you choose for good.` : 'Your gear keeps the edge you choose.';
              })()}
            </p>
            <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
              {state.hero.edgeOffer.options.map((eid) => {
                const ed = EDGE_BY_ID.get(eid);
                if (!ed) return null;
                const itemId = state.hero.edgeOffer!.itemId;
                return (
                  <button
                    key={eid}
                    className="spd-item-tile spd-boon-tile"
                    data-edge={eid}
                    onClick={() => void dispatchCoopOrLocal({ type: 'choose_edge', itemId, edge: eid }, () => eng.chooseEdge(itemId, eid))}
                  >
                    <span style={{ fontSize: 28 }}>{ed.icon}</span>
                    <strong>{ed.name}</strong>
                    <span className="spd-hint-line">{ed.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* Boss Rush draft (#2585 item 8): pick 1 of 3 before each boss */}
      {eng && !coopState && state?.status === 'playing' && (state.rush?.draft.length ?? 0) > 0 && (
        <div className="spd-modal-backdrop">
          <div className="spd-modal spd-rush-draft">
            <div className="spd-modal-head">
              <h3><UiIcon name="sword" size={20} /> Boss Rush: pick your reward ({(state.rush?.stage ?? 0) + 1} of 5)</h3>
            </div>
            <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
              {state.rush!.draft.map((tid) => {
                const t = ITEM_TEMPLATES[tid];
                const preview = { id: `draft-${tid}`, templateId: tid, name: t.name, category: t.category, quantity: 1, level: 0, identified: true, stackable: t.stackable, tier: t.tier } as unknown as Item;
                return (
                  <button
                    key={tid}
                    className="spd-item-tile"
                    onClick={() => {
                      eng.pickRushDraft(tid);
                      syncAndSave();
                    }}
                  >
                    <ItemIcon item={preview} displayColor={t.color} size={30} />
                    <strong>{t.name}{tid === 'potion_healing' ? ' ×3' : tid === 'scroll_upgrade' ? ' ×2' : ''}</strong>
                    <span className="spd-hint-line">{t.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {eng && modal === 'none' && !levelUpDismissed && (hero?.pendingLevelUpChoices?.length ?? 0) > 0 && state?.status === 'playing' && (
        <LevelUpChoiceModal
          engine={eng}
          onChoose={(tid) => {
            if (coopState) void dispatchCoopOrLocal({ type: 'spend_talent', talentId: tid }, () => {});
            else {
              eng.chooseLevelUpTalent(tid);
              syncAndSave();
            }
          }}
          onDismiss={() => setLevelUpDismissed(true)}
        />
      )}
      {eng && modal === 'alchemy' && (
        <AlchemyModal
          engine={eng}
          onCoopCommand={coopState ? (cmd) => dispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => { syncAndSave(); forceRefresh(); }}
        />
      )}
      {eng && modal === 'shop' && (
        <ShopModal
          engine={eng}
          onCoopCommand={coopState ? (cmd) => dispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => { syncAndSave(); forceRefresh(); }}
        />
      )}
      {eng && modal === 'challenge' && challengeId && (
        <ChallengeModal
          engine={eng}
          challengeId={challengeId}
          onClose={() => setModal('none')}
          onRefresh={() => { syncAndSave(); forceRefresh(); }}
        />
      )}
      {eng && modal === 'shrine' && (() => {
        const sh = eng.getAdjacentShrine();
        if (!sh) return null;
        return (
          <ShrineModal
            engine={eng}
            shrine={sh}
            onCoopAccept={coopState ? (id, grand) => void dispatchCoopOrLocal({ type: 'use_shrine', shrineId: id, grand }, () => {}) : undefined}
            onClose={() => setModal('none')}
            onRefresh={() => { syncAndSave(); forceRefresh(); }}
          />
        );
      })()}
      {eng && modal === 'hero' && (
        <HeroStatsModal
          engine={eng}
          onCoopCommand={coopState ? (cmd) => dispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => { syncAndSave(); forceRefresh(); }}
        />
      )}
      {floor && inscription?.read && modal === 'inscription' && (
        <InscriptionReader floor={floor} mark={inscription} onClose={() => setModal('none')} onCodex={() => setModal('inscriptionCodex')} />
      )}
      {eng && (modal === 'journal' || modal === 'inscriptionCodex') && (
        <JournalModal
          engine={eng}
          openInscriptions={modal === 'inscriptionCodex'}
          openTab={journalTab}
          history={history}
          achievements={achievements}
          onClose={() => { setJournalTab(undefined); setModal('none'); }}
          onReplaySeed={
            coopState
              ? undefined
              : (seed, cls, setup) =>
                  confirmAbandon(() => {
                    setModal('none');
                    handleRestart((cls as HeroClass) ?? hero?.heroClass ?? 'warrior', (setup?.challenges ?? []) as ChallengeId[], seed, setup?.difficulty, setup ? 0 : undefined, setup?.maxDepth, setup ? false : undefined, setup ? false : undefined, {});
                  })
          }
        />
      )}
      {modal === 'settings' && (
        <SettingsModal
          prefs={prefs}
          onChange={setPrefs}
          onClose={() => setModal('none')}
          hudLayout={hudLayout}
          onHudLayoutChange={(next) => { saveHudLayout(next); setHudLayout(next); }}
        />
      )}
      {modal === 'shortcuts' && (
        <ShortcutsModal bindings={prefs.keyBindings} onClose={() => setModal('none')} />
      )}
      {modal === 'look' && state && engineRef.current && <LookAround state={state} look={engineRef.current} onClose={() => setModal('none')} onWalk={(x, y) => { setModal('none'); handleTileClickRef.current(x, y); }} />}
      {modal === 'report' && state && <ProblemReport state={state} build={BUILD_ID} onClose={() => setModal('pause')} />}
      {modal === 'rules' && <RulesReference discoveredEnemies={state?.discoveredEnemies ?? []} chronicle={state?.chronicle} onClose={() => setModal('pause')} />}
      {modal === 'pause' && (
        <div className="spd-modal-backdrop" onClick={() => setModal('none')} data-testid="pause-menu">
          <div className="spd-modal spd-pause" onClick={(e) => e.stopPropagation()}>
            <div className="spd-modal-head">
              <h3>Paused</h3>
            </div>
            {state && (
              <p className="spd-hint-line spd-pause-sub">
                {classDef.name} · Level {state.hero.level} · Floor {floorNumber(state)}{shouldShowConventionalDepth(prefs) ? `/${state.config.maxDepth}` : ''} · Turn {state.turn}
                {coopState ? ' · Co-op keeps going while you are here' : ''}
              </p>
            )}
            <div className="spd-pause-list">
              <button className="spd-btn spd-btn-accent" autoFocus onClick={() => setModal('none')}>
                Resume
              </button>
              <button className="spd-btn" onClick={() => setModal('settings')}>
                <UiIcon name="settings" /> Settings
              </button>
              <button className="spd-btn" onClick={() => setModal('shortcuts')}>
                Controls &amp; shortcuts
              </button>
              <button className="spd-btn" onClick={() => setModal('rules')}>
                Rules &amp; bestiary codex
              </button>
              <button className="spd-btn" onClick={() => setModal('look')}>
                Look around
              </button>
              <button className="spd-btn" onClick={() => setModal('report')}>
                Report a problem
              </button>
              <button className="spd-btn" onClick={() => setModal('journal')}>
                <UiIcon name="journal" /> Journal &amp; bestiary
              </button>
              <button className="spd-btn" onClick={() => { setModal('none'); setSandboxOpen(true); }}>
                ⚔️ Training courtyard
              </button>
              <button className="spd-btn" onClick={() => { setModal('none'); setReplayOpen(true); }}>
                🎬 Watch / export replay
              </button>
              <button className="spd-btn" onClick={() => setHudLayout((cur) => toggleLogCollapsed(cur))}>
                {hudLayout.logCollapsed ? 'Expand log panel' : 'Collapse log panel'}
              </button>
              <button className="spd-btn" onClick={() => setModal('classSelect')}>
                {coopState ? 'Switch class' : 'New run…'}
              </button>
              {!coopState && !testMap && (
                <button className="spd-btn" data-testid="to-title" onClick={() => { flushSave(); setTitleOpen(true); setModal('none'); }}>
                  Main menu
                </button>
              )}
              {!coopState && state?.status === 'playing' && (
                <button
                  className="spd-btn spd-btn-danger"
                  onClick={() =>
                    confirmAbandon(() => {
                      setModal('none');
                      handleRestart();
                    })
                  }
                >
                  Abandon run
                </button>
              )}
            </div>
            {state && (
              <SeedSharePanel
                card={{
                  seed: state.config.seed,
                  heroClass: state.hero.heroClass,
                  difficulty: state.config.difficulty,
                  mutators: state.config.challenges,
                  maxDepth: state.config.maxDepth,
                }}
              />
            )}
            <p className="spd-hint-line">Your run is saved as you play. Esc resumes.</p>
          </div>
        </div>
      )}
      {sandboxOpen && (
        <HearthSandboxModal heroClass={state?.hero.heroClass ?? 'warrior'} onClose={() => setSandboxOpen(false)} />
      )}
      {replayOpen && state && (
        <ReplayViewerModal bundle={createReplayBundle(state, replayFramesRef.current)} onClose={() => setReplayOpen(false)} />
      )}
      {modal === 'coop' && (
        <CoopLobbyModal
          client={coopClientRef.current!}
          serverUrl={coopServerUrl}
          onServerUrlChange={setCoopServerUrl}
          connected={coopConnected}
          lobby={coopLobby}
          defaultRoomCode={autoCoop?.roomCode ?? (roomSlotKey.startsWith('room_') ? roomSlotKey.split('_')[1] : undefined)}
          onConnect={connectCoop}
          onClose={() => setModal('none')}
        />
      )}
      {modal === 'trade' && coopState && hero && eng && (
        <TradeModal
          initialTargetId={partyInspectId ?? undefined}
          allies={coopState.heroOrder
            .filter((id) => id !== coopClientRef.current!.playerId && isMate(coopState, coopClientRef.current!.playerId, id))
            .map((id) => coopState.heroes[id])
            .filter((a) => a && !a.dead && Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) <= 2)}
          items={hero.inventory}
          getDisplayName={(item) => eng.getDisplayName(item)}
          getDisplayColor={(item) => eng.getItemDisplayColor(item)}
          me={hero}
          onHand={(ally, itemId) => {
            const full = !ally.isBot && [0, 1, 2, 3].every((i) => ally.quickslots[i] && ally.inventory.some((it) => it.id === ally.quickslots[i]));
            return dispatchCoopOrLocal(full ? { type: 'party_ask', kind: 'hand', targetHeroId: ally.id, itemId } : { type: 'give_item', targetHeroId: ally.id, itemId, quick: true }, () => {});
          }}
          onGive={(targetHeroId, itemId, quantity) => dispatchCoopOrLocal({ type: 'give_item', targetHeroId, itemId, quantity }, () => {})}
          onClose={() => setModal('none')}
        />
      )}
      {eng && isDevDebug && testPanel && !coopState && (
        <TestMapPanel
          engine={eng}
          spec={testSpec}
          onSpec={setTestSpec}
          placement={testPlacement}
          onPlacement={setTestPlacement}
          onRefresh={() => { syncAndSave(); forceRefresh(); }}
          onClose={() => { setTestPanel(false); setTestPlacement(null); }}
        />
      )}
      {eng && modal === 'debug' && isDevDebug && (
        <DebugModal
          engine={eng}
          onConclude={coopState ? undefined : () => { setModal('none'); syncAndSave(); forceRefresh(); }}
          onOpenTestMap={coopState ? undefined : () => { eng.debugLoadTestMap(eng.state.currentDepth); setTestPanel(true); setModal('none'); syncAndSave(); forceRefresh(); }}
          coopState={coopState}
          coopDiag={coopNetDiagRef.current}
          showCoopDiagOverlay={showCoopDiagOverlay}
          onToggleCoopDiagOverlay={() => setShowCoopDiagOverlay((v) => !v)}
          onRequestCoopSync={() => { void requestCoopSync(); }}
          onClose={() => setModal('none')}
          onRefresh={() => { syncAndSave(); forceRefresh(); }}
        />
      )}

      {/* Optional developer-only live multiplayer diagnostics overlay (hidden during normal play) */}
      {isDevDebug && showCoopDiagOverlay && coopState && (
        <div
          className="spd-card"
          data-testid="coop-dev-diagnostics"
          style={{
            position: 'absolute',
            left: 10,
            top: 10,
            zIndex: 45,
            maxWidth: 360,
            padding: '8px 10px',
            fontSize: 'var(--spd-fs-sm)',
            fontFamily: 'monospace',
            background: 'rgba(10, 12, 16, 0.9)',
            pointerEvents: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong>DEV CO-OP DIAG · {coopState.roomCode}</strong>
            <button className="spd-btn" style={{ padding: '1px 5px', fontSize: 'var(--spd-fs-xs)' }} onClick={() => setShowCoopDiagOverlay(false)}>✕</button>
          </div>
          <div>
            mode={coopState.turnMode} T{coopState.turnId} rev={coopState.stateRevision ?? 0} F{coopState.currentDepth} t={coopState.time.toFixed(1)}
          </div>
          <div>
            pkts={coopNetDiagRef.current.packetsReceived} eligible=[{(coopState.eligibleHeroIds ?? []).join(',')}]
          </div>
          {coopState.heroOrder.map((hid) => {
            const h = coopState.heroes[hid];
            if (!h) return null;
            return (
              <div key={hid} style={{ color: h.isBot ? '#93c5fd' : '#f8fafc', marginTop: 2 }}>
                {h.playerName.slice(0, 12)} @({h.x},{h.y}) {h.hp}/{h.maxHp}
                {h.botState ? ` [${h.botState.mode}:${h.botState.objective?.kind ?? 'none'} s=${h.botState.stuckCount} rej=${h.botState.rejects ?? 0} pf=${h.botState.pathFails ?? 0}${h.personality ? ` ${h.personality}` : ''}${h.botState.orderId ? ' ord' : ''}]` : ''}
                {h.botState?.lastDecisionReason ? <div style={{ opacity: 0.7, paddingLeft: 8 }}>{h.botState.lastDecisionReason.slice(0, 70)}</div> : null}
                {coopState.intents[hid] ? ` ->${coopState.intents[hid].label}` : ''}
              </div>
            );
          })}
        </div>
      )}

      {/* CHASM JUMP CONFIRMATION */}
      {eng && chasmPrompt && (
        <div className="spd-modal-backdrop" onClick={() => setChasmPrompt(false)}>
          <div className="spd-modal spd-overlay-end" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: 0, color: '#f87171' }}><UiIcon name="warning" size={20} /> Jump into the Chasm?</h3>
            <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: '#d6d3d1' }}>
              You are not levitating! Jumping drops you to Floor {floorNumber(eng.state) + 1} for ~35% max HP fall damage and bleeding.
            </p>
            <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: '#d6d3d1' }}>{eng.previewFall()}</p>
            <div className="spd-action-row">
              <button
                className="spd-btn spd-btn-danger"
                onClick={() => {
                  setChasmPrompt(false);
                  eng.fallIntoChasm();
                  syncAndSave();
                }}
              >
                Jump Down
              </button>
              <button className="spd-btn" onClick={() => setChasmPrompt(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* THE CROWN: go, climb, or give it back where the run has earned that (endings.ts) */}
      {eng && state && !coopState && state.status === 'playing' && state.hasAmulet && !state.ascending && modal === 'none' && (
        <CrownChoice
          offer={eng.crownOffer()}
          onChoose={(c) => {
            if (c === 'climb') eng.beginAmuletAscent();
            else eng.claimAmuletVictory(c);
            syncAndSave();
          }}
        />
      )}

      {state && eng && state.status === 'dead' && !showEndModal && !coopState?.match && !prefs.reduceMotion && prefs.animMode !== 'instant' && (
        <DeathScene state={state} onDone={() => setShowEndModal(true)} />
      )}
      {state && eng && state.status === 'victory' && state.ending && !showEndModal && !coopState?.match && (
        <EndingScene state={state} still={prefs.reduceMotion || prefs.animMode === 'instant'} onDone={() => setShowEndModal(true)} />
      )}

      {/* VICTORY / DEFEAT RUN SUMMARY OVERLAY */}
      {/* Hidden while another window (Switch Class, Journal…) is open, or it would cover it (#2581) */}
      {state && eng && state.status !== 'playing' && showEndModal && modal === 'none' && !coopState?.match && (
        <div className="spd-modal-backdrop">
          <div className="spd-modal spd-run-summary">
            <div className="spd-summary-head">
              <h2 style={{ margin: 0, color: state.status === 'victory' ? '#facc15' : '#ef4444' }}>
                <UiIcon name={state.status === 'victory' ? 'crown' : 'skull'} size={22} />{' '}
                {state.status === 'victory'
                  ? state.ending
                    ? conclusionTitle(state)
                    : state.config.practice !== undefined
                      ? 'Guardian Beaten'
                      : state.config.scenario
                        ? `${ONE_EMBER.title}: Complete`
                        : 'Dungeon Conquered!'
                  : conclusionTitle(state)}
              </h2>
              <div className="spd-summary-sub">
                {classDef.icon} {classDef.name} (Lv {state.hero.level}) · {regionMeta.icon} {regionMeta.name}, Floor {floorNumber(state)}
              </div>
              <div className="spd-summary-sub" style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                <span>Seed {state.config.seed}</span>
                <button
                  className="spd-btn"
                  style={{ minHeight: 32, padding: '2px 10px' }}
                  onClick={() => void copySeed(state.config.seed).then((ok) => setToastMsg({ text: ok ? `Seed ${state.config.seed} copied` : 'Could not copy the seed', tone: 'warn' }))}
                >
                  📋 Copy seed
                </button>
              </div>
              <p className="spd-summary-cause">
                {state.status === 'victory'
                  ? state.ending
                    ? endingScene(state.ending, state.config.maxDepth).epigraph
                    : state.config.practice !== undefined
                      ? 'Practice only: nothing was added to your record.'
                      : state.config.scenario
                        ? `You climbed out with ${Math.ceil(state.hero.torchFuel ?? 0)} oil left in the torch.`
                        : state.config.bossRush ? 'Five guardians, one after another.' : 'As far down as anyone has been.'
                  : state.causeOfDeath}
              </p>
            </div>

            <RunConclusion state={state} settlement={settlement} />

            {coopState && <CoopExpeditionSummary state={coopState} />}

            <div className="spd-summary-grid">
              <div className="spd-summary-stat">
                <span>Final Score</span>
                <strong style={{ color: '#facc15' }}>{state.score.toLocaleString()}</strong>
              </div>
              <div className="spd-summary-stat">
                <span>Deepest Floor</span>
                <strong>Floor {state.hero.deepestFloor}{state.config.endless ? ' · Endless' : shouldShowConventionalDepth(prefs) ? ` / ${state.config.maxDepth}` : ''}</strong>
              </div>
              {settlement?.embers != null && (
                <div className="spd-summary-stat" data-testid="recap-embers">
                  <span>🔥 Embers earned</span>
                  <strong style={{ color: '#fb923c' }}>+{settlement.embers}</strong>
                  {(() => {
                    const hs = loadHearth();
                    const nu = nextUnlock(hs);
                    return nu ? (
                      <small className="spd-hint-line">
                        {hs.embers >= nu.cost ? `Ready at the Hearth: ${nu.icon} ${nu.name}` : `${nu.cost - hs.embers} more for ${nu.icon} ${nu.name}`}
                      </small>
                    ) : null;
                  })()}
                </div>
              )}
              <div className="spd-summary-stat">
                <span>Turns Survived</span>
                <strong>{state.turn}</strong>
              </div>
              <div className="spd-summary-stat">
                <span>Monsters Slain</span>
                <strong>{state.hero.kills}</strong>
              </div>
              <div className="spd-summary-stat">
                <span>Gold found / spent</span>
                <strong style={{ color: '#fde047' }}>{state.goldFound ?? state.hero.gold} / {state.chronicle?.goldSpent ?? 0}</strong>
              </div>
              <div className="spd-summary-stat">
                <span>Subclass</span>
                <strong>{classDef.subclasses.find((s) => s.id === state.hero.subclass)?.name ?? 'None'}</strong>
              </div>
              <div className="spd-summary-stat">
                <span>Damage Dealt / Taken</span>
                <strong>{state.hero.damageDealt} / {state.hero.damageTaken}</strong>
              </div>
              <div className="spd-summary-stat">
                <span>Healing / Torch Oil</span>
                <strong>{state.runStats?.healingConsumed ?? 0} HP / {Math.round(state.runStats?.torchOilUsed ?? 0)} oil</strong>
              </div>
              {state.chronicle && (
                <div className="spd-summary-stat">
                  <span>Lowest sanity / dark turns</span>
                  <strong>{state.chronicle.sanityLow} / {state.chronicle.dark}</strong>
                </div>
              )}
              <div className="spd-summary-stat">
                <span>Best Item</span>
                {bestItem ? (
                  <strong style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 5, whiteSpace: 'normal', overflowWrap: 'anywhere', fontSize: 'var(--spd-fs-md)' }}>
                    <ItemIcon item={bestItem} displayColor={eng.getItemDisplayColor(bestItem)} size={18} />
                    {eng.getDisplayName(bestItem)}
                  </strong>
                ) : (
                  <strong>—</strong>
                )}
              </div>
            </div>

            {(() => {
              const exp = expeditionSummary(state);
              if (!exp.highlights.length && !exp.epilogue && !exp.awards.length) return null;
              return (
                <div className="spd-summary-section" data-testid="expedition-highlights" style={{ marginTop: 10 }}>
                  {exp.epilogue && <p className="spd-summary-cause" style={{ fontStyle: 'italic' }}>{exp.epilogue}</p>}
                  {exp.awards.length > 0 && (
                    <div className="spd-run-awards" data-testid="run-awards" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' }}>
                      {exp.awards.map((a) => (
                        <span key={a.name} className="spd-run-award" title={a.detail} style={{ border: '1px solid currentColor', borderRadius: 999, padding: '2px 8px', fontSize: 'var(--spd-fs-sm)' }}>
                          <span aria-hidden="true">{a.icon}</span> <strong>{a.name}</strong> · {a.detail}
                        </span>
                      ))}
                    </div>
                  )}
                  {exp.highlights.length > 0 && (
                    <>
                      <h3>Expedition highlights</h3>
                      <ul className="spd-highlight-list" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {exp.highlights.map((h, i) => (
                          <li key={i}><span aria-hidden="true">{h.icon}</span> {h.text}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              );
            })()}

            {(() => {
              const hits = damageBreakdown(state);
              const floors = floorTimeline(state);
              const tactics = state.runStats?.tacticalHits;
              const evaded = state.runStats?.telegraphsEvaded ?? 0;
              const recentHarm = state.runStats?.recentHarm ?? [];
              if (!hits.length && floors.length < 2 && !tactics && !evaded && !(state.status === 'dead' && recentHarm.length)) return null;
              return (
                <div className="spd-summary-extra">
                  {state.status === 'dead' && recentHarm.length > 0 && (
                    <div className="spd-summary-section" data-testid="death-recap-timeline">
                      <h3>Final moments</h3>
                      <div className="spd-hint-line" style={{ lineHeight: 1.5 }}>
                        {recentHarm.map((e, i) => (
                          <span key={`${e.turn}-${i}`}>
                            {i > 0 ? ' → ' : ''}
                            Turn {e.turn}: <strong>{e.source}</strong> (-{e.amount}, {e.hpAfter} HP)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {evaded > 0 && <div className="spd-summary-section"><h3>Attacks avoided</h3><p>{evaded} marked {evaded === 1 ? 'attack' : 'attacks'} escaped</p></div>}
                  {tactics && <div className="spd-summary-section"><h3>Tactical hits</h3><p>{tactics.flanks} flanks · {tactics.openings} openings · {tactics.counters} recovery counters</p></div>}
                  {hits.length > 0 && (
                    <div className="spd-summary-section">
                      <h3>Damage taken · {state.hero.damageTaken}</h3>
                      <ul className="spd-dmg-list">
                        {hits.map((h) => (
                          <li key={h.source}>
                            <span className="spd-dmg-name">{h.source}</span>
                            <span className="spd-dmg-bar" aria-hidden="true">
                              <span style={{ width: `${Math.max(3, Math.round(h.share * 100))}%` }} />
                            </span>
                            <span className="spd-dmg-val">
                              {h.amount} · {Math.round(h.share * 100)}%
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {floors.length > 0 && (
                    <details className="spd-summary-section" open={floors.length <= 6}>
                      <summary>Floor by floor · {floors.length} {floors.length === 1 ? 'visit' : 'visits'}</summary>
                      <table className="spd-floor-table">
                        <thead>
                          <tr>
                            <th scope="col">Floor</th>
                            <th scope="col">Turns</th>
                            <th scope="col">Kills</th>
                            <th scope="col">Hurt</th>
                            <th scope="col">Gold</th>
                          </tr>
                        </thead>
                        <tbody>
                          {floors.map((f, i) => (
                            <tr key={i} className={f.last ? 'spd-floor-last' : undefined}>
                              <td>
                                {f.depth}
                                {f.levels > 0 ? <span className="spd-floor-lv" title="Levels gained">▲{f.levels}</span> : null}
                              </td>
                              <td>{f.turns}</td>
                              <td>{f.kills}</td>
                              <td>{f.damageTaken}</td>
                              <td>{f.gold > 0 ? `+${f.gold}` : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </details>
                  )}
                </div>
              );
            })()}

            {!coopState && rankedBoardForSeed(state.config.seed) && <RankedPanel engine={eng} serverUrl={coopServerUrl} />}

            {state.config.endless && (
              <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>🌀 Endless Depths: best on seed {state.config.seed}</strong>
                <ol className="spd-endless-board">
                  {loadEndlessScores(state.config.seed).map((e, i) => (
                    <li key={i}>
                      Floor {e.depth} · {e.score.toLocaleString()} pts · {HERO_CLASS_DEFS[e.heroClass as HeroClass]?.name ?? e.heroClass} · {e.date}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="spd-action-row" style={{ justifyContent: 'center', marginTop: 12 }}>
              {!coopState && eng.canContinueEndless() && (
                <button
                  className="spd-btn spd-btn-accent"
                  title="Keep going below the final boss: scaling floors with no end, ranked per seed"
                  onClick={() => {
                    eng.continueEndless();
                    reportedFinishRef.current = false;
                    setShowEndModal(false);
                    setSettlement(null);
                    rendererRef.current?.concludeMood(null);
                    syncAndSave();
                  }}
                >
                  🌀 Continue into the Endless Depths
                </button>
              )}
              <button className="spd-btn spd-btn-accent" ref={focusInPlace} data-testid="play-again" onClick={() => handleRestart(state.hero.heroClass)}>
                <UiIcon name="sword" size={16} /> Play Again ({classDef.name})
              </button>
              <button
                className="spd-btn"
                title="The same dungeon and omens again. A chosen seed earns no embers or Ascension."
                onClick={() => handleRestart(state.hero.heroClass, state.config.challenges, state.config.seed)}
              >
                🔁 Replay Seed
              </button>
              <button className="spd-btn" onClick={() => setModal('classSelect')}>
                New run…
              </button>
              <button className="spd-btn" onClick={() => setModal('journal')}>
                <UiIcon name="journal" size={16} /> Journal
              </button>
              {onOpenRoomResults && (
                <button
                  className="spd-btn"
                  onClick={() => {
                    setShowEndModal(false);
                    onOpenRoomResults();
                  }}
                >
                  🏁 Room Results
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/** Performance panel (#2588 item 10): refreshed twice a second from the renderer. */
interface RunDiag {
  seed: string;
  heroClass: string;
  depth: number;
  turn: number;
  status: string;
  auto: ReturnType<DungeonRenderer['autoQualityStatus']>;
}

function PerfPanel({
  show,
  getStats,
  getRenderer,
  online,
  getServer,
  getRun,
  getRepro,
  soak,
}: {
  getRun: () => RunDiag | null;
  getRepro: () => string | null;
  soak: SoakControls;
  getRenderer: () => DungeonRenderer | null;
  show: boolean;
  getStats: () => ReturnType<DungeonRenderer['getPerfStats']> | null;
  online: boolean;
  getServer: () => Promise<ServerStatsLite | null>;
}) {
  const [st, setSt] = useState<ReturnType<DungeonRenderer['getPerfStats']> | null>(null);
  const [srv, setSrv] = useState<ServerStatsLite | null>(null);
  const getStatsRef = useRef(getStats);
  const getServerRef = useRef(getServer);
  getStatsRef.current = getStats;
  getServerRef.current = getServer;
  useEffect(() => {
    // Phase 7: runs while the panel or Game Night's 🔬 probe is on, so the probe shows Torchworn's own numbers
    // (the shell's "server frame" line only covers real-time games and reads idle during a Torchworn match).
    let n = 0;
    let srvNow: ServerStatsLite | null = null;
    const id = window.setInterval(() => {
      const probe = gameNightProbe();
      if (!show && !probe) return;
      const s = getStatsRef.current();
      if (show) setSt(s);
      if (online && n++ % 4 === 0) {
        void getServerRef.current().then((v) => {
          srvNow = v;
          if (show) setSrv(v);
        });
      }
      if (probe) {
        probe.line('torchworn', s ? formatClientLine(s) : null);
        probe.line('torchworn-server', formatServerLine(srvNow, online ? 'online' : 'solo'));
      }
    }, 500);
    return () => {
      window.clearInterval(id);
      const probe = gameNightProbe();
      probe?.line('torchworn', null);
      probe?.line('torchworn-server', null);
    };
  }, [show, online]);
  const [bench, setBench] = useState<{ running: boolean; label: string; pct: number; report: string } | null>(null);
  const runBench = async () => {
    const r = getRenderer();
    if (!r || bench?.running) return;
    setBench({ running: true, label: 'low', pct: 0, report: '' });
    try {
      const results = await r.runBenchmark(['low', 'high'], 25, (label, f) => setBench((b) => b && { ...b, label, pct: Math.round(f * 100) }));
      const canvas = document.querySelector('.spd-viewport canvas');
      const report = formatBenchmark({
        userAgent: navigator.userAgent, gpu: r.gpuName(), dpr: window.devicePixelRatio || 1,
        viewport: canvas ? `${canvas.clientWidth}×${canvas.clientHeight}` : `${window.innerWidth}×${window.innerHeight}`,
      }, results);
      setBench({ running: false, label: '', pct: 100, report });
    } catch (e) {
      setBench({ running: false, label: '', pct: 0, report: `Benchmark failed: ${String(e)}` });
    }
  };
  if (!show || !st) return null;
  return (
    <div className="spd-perf-panel" data-testid="perf-panel">
      <div className="spd-perf-bench">
        {bench?.running ? (
          <span>Benchmarking {bench.label}… {bench.pct}% (keep this tab in front)</span>
        ) : (
          <button type="button" onClick={() => void runBench()} data-testid="perf-bench">Run benchmark (~1 min)</button>
        )}
        {bench?.report && !bench.running && (
          <>
            <textarea readOnly value={bench.report} rows={7} data-testid="perf-bench-report" onFocus={(e) => e.currentTarget.select()} />
            <button type="button" onClick={() => void navigator.clipboard?.writeText(bench.report)}>Copy report</button>
          </>
        )}
      </div>
      <div>
        <b>{st.fps}</b> rendered fps{st.idle ? ' (idle)' : ''} · {st.browserFps} browser fps · {st.quality}
      </div>
      <div>
        {st.avgMs}/{st.p95Ms} ms avg/p95 frame · {st.cpuMs} ms CPU update + render · {st.resolution}
      </div>
      <div>
        {st.calls} calls · {(st.triangles / 1000).toFixed(1)}k tris · {st.programs} programs
      </div>
      <div>
        {st.geometries} geos · {st.textures} tex · {st.lights} lights ({st.shadowLights} shadow) · {st.particles} particles
      </div>
      <div>
        props +{st.props.built} ={st.props.kept} −{st.props.removed} · LOD −{st.lodCulled} parts · GPU {st.gpuMs !== null ? `${st.gpuMs.toFixed(1)} ms` : st.gpuTimingSupported ? 'sampling…' : 'unavailable'}
      </div>
      <div>
        ≈{formatMiB(st.memory.textureBytes)} tex · {formatMiB(st.memory.geometryBytes)} geo · {formatMiB(st.memory.targetBytes)} targets (estimate)
      </div>
      <div>{formatServerLine(srv, online ? 'online' : 'solo')}</div>
      <RunDiagLine getRun={getRun} getRepro={getRepro} />
      <SoakSection soak={soak} />
    </div>
  );
}

/** Dev diagnostics (phase 6 §14): which build and run this is, what Auto graphics is doing, and a repro snapshot. */
function RunDiagLine({ getRun, getRepro }: { getRun: () => RunDiag | null; getRepro: () => string | null }) {
  const [copied, setCopied] = useState<string | null>(null);
  const run = getRun();
  if (!run) return null;
  const auto = run.auto.enabled
    ? `Auto → ${run.auto.quality} (${run.auto.windows ? `${run.auto.lastFps} fps over ${run.auto.windows} windows` : 'measuring'})`
    : 'Auto off';
  return (
    <div className="spd-perf-run" data-testid="perf-run">
      build {BUILD_ID} · seed {run.seed} · {run.heroClass} · floor {run.depth} · turn {run.turn} · {run.status} · {auto}{' '}
      <button
        type="button"
        data-testid="perf-copy-repro"
        onClick={() => {
          const text = getRepro();
          if (!text) return;
          void navigator.clipboard?.writeText(text).then(
            () => setCopied(`copied ${Math.round(text.length / 1024)} kB`),
            () => setCopied('clipboard blocked'),
          );
        }}
      >
        Copy repro
      </button>
      {copied && <span> {copied}</span>}
    </div>
  );
}

interface SoakRun {
  variant: SoakVariant;
  minutes: number;
  startedAt: number;
  runs: number;
  lost: number;
  firstLostMin: number;
  lastReport: number;
  timer: number;
  saved: { engine: GameEngine; memory: SoakTerrainMemory | null; camera: unknown };
  engine: GameEngine;
  steps: Generator<void, unknown, void> | null;
  onLost: () => void;
}
interface SoakView {
  variant: SoakVariant;
  startedAt: number;
  minutes: number;
  floor: number;
  runs: number;
  lost: number;
}
interface SoakControls {
  view: SoakView | null;
  result: string;
  canStart: boolean;
  start: (variant: SoakVariant, minutes: number) => void;
  stop: () => void;
}

/** Perf panel: start a GPU soak test (one suspect off, bot plays, results go to the dev diagnostics log). */
function SoakSection({ soak }: { soak: SoakControls }) {
  const [variant, setVariant] = useState<SoakVariant>('baseline');
  const [minutes, setMinutes] = useState(30);
  if (soak.view) {
    return (
      <div className="spd-perf-bench">
        <button type="button" onClick={soak.stop} data-testid="soak-stop">Stop soak test</button>
      </div>
    );
  }
  return (
    <div className="spd-perf-bench" data-testid="soak-section">
      <div>
        <b>GPU soak test</b>: a bot plays a throwaway run (your run is kept aside) with one suspect switched off. Leave
        the screen on; results are logged.
      </div>
      <select value={variant} onChange={(e) => setVariant(e.target.value as SoakVariant)} aria-label="Soak variant">
        {SOAK_VARIANTS.map((v) => (
          <option key={v.id} value={v.id} title={v.hint}>{v.label}</option>
        ))}
      </select>
      <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} aria-label="Soak minutes">
        {[1, 10, 20, 30, 45].map((m) => <option key={m} value={m}>{m} min</option>)}
      </select>
      <button type="button" disabled={!soak.canStart} onClick={() => soak.start(variant, minutes)} data-testid="soak-start">
        Start soak test
      </button>
      {soak.result && <div data-testid="soak-result">Last soak: {soak.result}</div>}
    </div>
  );
}

/** While a soak runs: which variant, time left, and a way out. */
function SoakChip({ view, onStop }: { view: SoakView; onStop: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, view.startedAt + view.minutes * 60000 - now);
  const mm = Math.floor(left / 60000);
  const ss = Math.floor((left % 60000) / 1000).toString().padStart(2, '0');
  return (
    <div className="spd-soak-chip" role="status" data-testid="soak-chip">
      🔥 Soak: {SOAK_VARIANTS.find((v) => v.id === view.variant)?.label} · {mm}:{ss} left · floor {view.floor}
      {view.lost ? ` · ${view.lost} lost` : ''}
      <button type="button" className="spd-btn" onClick={onStop}>Stop</button>
    </div>
  );
}

/** The first line under the arrival caption, per region (only floor 1 shows it today; the rest are ready). */
const ARRIVAL_LINES: Record<string, string> = {
  sewers: 'Water moves somewhere below. Your torch is the only warm thing down here.',
  prison: 'Old chains, old locks. Something still keeps the keys.',
  caves: 'The stone sweats and glitters. The walls are closer than they look.',
  metropolis: 'Gilded halls, long abandoned, still guarded.',
  halls: 'The heat rises from below. Even the dark smoulders here.',
};

/** Which footstep a tile makes (#2588 item 9): water, grass, metal in the Gilded Underhold, else stone. */
function footSurface(eng: GameEngine, t: TileType | undefined): FootSurface {
  if (t === TileType.Water) return 'water';
  if (t === TileType.Grass || t === TileType.HighGrass) return 'grass';
  // planks: bridges and door sills; grit: embers and the caverns' loose floor
  if (t === TileType.CollapsingBridge || t === TileType.DoorOpen) return 'wood';
  if (t === TileType.Embers) return 'gravel';
  const region = eng.getFloor().region;
  if (region === 'metropolis') return 'metal';
  if (region === 'caves') return 'gravel';
  return 'stone';
}

/** Shown while the browser refuses WebGL after a GPU reset: the run carries on underneath; the view comes back by itself. */
function ViewDownOverlay({ down, onRetry }: { down: { retryAt: number; gaveUp: boolean }; onRetry: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, []);
  const secs = Math.max(0, Math.ceil((down.retryAt - now) / 1000));
  return (
    <div className="spd-viewdown" role="alertdialog" aria-label="3D view paused">
      <div className="spd-viewdown-card">
        <strong>🕯️ 3D view paused</strong>
        <p>
          {down.gaveUp
            ? 'The browser still won\'t start 3D graphics. Reload the page to carry on: your run is saved.'
            : 'Your device\'s graphics chip reset and the browser paused 3D for a moment. Your run is safe.'}
        </p>
        {!down.gaveUp && <p className="spd-hint-line">{secs > 0 ? `Trying again in ${secs}s…` : 'Trying again…'}</p>}
        <div className="spd-viewdown-actions">
          {!down.gaveUp && (
            <button className="spd-btn" onClick={onRetry}>
              Try now
            </button>
          )}
          <button className="spd-btn spd-btn-accent" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      </div>
    </div>
  );
}
