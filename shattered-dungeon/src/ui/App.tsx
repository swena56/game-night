import { isWearable, ownItem, slotOf, wornItems } from '../core/equipment';
import { mendHere, restLine } from '../core/wounds';
import { BossHud } from './BossHud';
import { prepareBackpack } from './prepareBackpack';
import { createFloaterBus, FloaterOverlay } from './FloaterOverlay';
import { sanityOf,sanityOutlook,sanityState,sanityTier } from '../core/sanity';
import { armRanked } from './RankedPanel';
import { boardOmens,rankedBoardForSeed } from '../core/rankedRun';
import { madeNow } from '../core/versions';
import { freshSeed } from '../core/freshSeed';
import type { RunSetup } from '../core/runCode';
import { discoverySignature, runDiscoveries } from '../core/codexDiscoveries';
import { collapsedRows,foldRepeats,offerRows,plainLine,turnRecap } from './logView';
import { hungerStage } from '../core/hunger';
import type { SoakRun,SoakView } from './PerfPanel';
import { ViewDownOverlay } from './ViewDownOverlay';
import { footSurface } from './floorFeel';
import { asideSlot,bringBack,setAside } from '../save/aside';
import { revealedByLight } from '../core/senses';
import { effectiveStance,isGuttering,nextStance,noticeRange,STANCE_LABEL,TORCH_LOW,TORCH_MAX,torchFuel,torchTurnsLeft } from '../core/light';
import { gateHint } from '../core/actions/vaults';
import { facingInscription,inscriptionDef } from '../core/inscriptions';
import { hearthConfig,hearthPools } from './hearthUi';
import { awayLong,Hold,type HoldState } from './SessionCards';
import { claimSlot,type TabClaim } from '../save/oneTab';
import { MODE_META } from '../core/competitive';
import { visibleAimRivals } from './aimRivals';
import { controlledHeroId,coopViewId,mayControlCoop,watchableHeroes } from './coopSpectate';
import React,{ useCallback,useEffect,useRef,useState,useSyncExternalStore } from 'react';
import { iconize } from './IconText';
import { GameEngine,SAVE_VERSION } from '../core/engine';
import { floorNumber } from '../core/runStats';
import { flyCoins,flyToBag } from './pickupFly';
import { colorVisionFilterId,feColorMatrixValues,statusColor } from './colorVision';
import { LogAnnouncer } from './LogAnnouncer';
import { captionFor,showCaption,SoundCaptions } from './AccessPanels';
import { getActionUnavailableReason } from './accessibility';
import { isDebugHost } from './debugHost';
import type { TestPlacement,TestSpawnSpec } from './TestMapPanel';
import { actionForKey,keyLabel,keysFor,moveForKey } from './keymap';
import { nextHeldWalkDeadline } from './heldWalk';
import { rejoinText } from './rejoinText';
import { enterDialog,handleModalKeyNav,isTip,moveFocus,moveFocusGrid,stepReticle,topDialog,windowInWay } from './focusNav';
import { computeTurnPreview,type TurnPreview } from './turnPreview';
import { loadHudLayout,resolveCompactHud,resolveMobileDpad,saveHudLayout,type DockAction,type HudLayoutPrefs } from './hudLayout';
import { appendReplayFrame,captureReplayFrame,type ReplayFrame } from './replayViewer';
import { saveRunBuildSnapshot,type FloorPacingSample } from './runHistoryBrowser';
import { FindCard,useFindCard } from './FindCard';
import { loadSeenContextTips,nextContextTip,markContextTipSeen,paceAfter,tipMayInterrupt,type ContextTip,type TipPace } from './contextTips';
import { IDLE_MS,playNotes } from './playNotes';
import { TileType,type ChallengeId,type GameConfig,type GameState,type HeroClass,type Item,type RegionId } from '../core/types';
import { createItemFromTemplate,FLOOR_MODIFIER_META,HERO_CLASS_DEFS,REGION_META,SHRINE_META } from '../core/content';
import type {
ChatMessage,
CoopGameState,
LobbyState,
MapPing,PartyOrderKind,
PingKind,
PlayerCommand
} from '../core/coopTypes';
import { PING_INTENTS,VALID_PING_KINDS } from '../core/coopTypes';
import type { CoopClient } from '../net/coopClient';
import { defaultCoopServerUrl,hasStoredCoopRoom } from '../net/coopUrl';
import { getTile } from '../core/fov';
import { setFloorMapNote } from '../core/exploration';
import { diagonalBlocked,findPath } from '../core/pathfinding';
import { kegDamage,kegShot,missileFor } from '../core/actions/barrels';
import { findWaitAttackStep,marksOnHero,pickWeaponArtMomentTarget,WEAPON_ART_MATCH_MULT } from '../core/combatTactics';
import { willSurpriseAttack } from '../core/combat';
import { weaponArtTargets } from '../core/actions/heroActions';
import { isSideRun,runDepth } from '../core/runModes';
import type { CoopNetDiagnostics,RunTrial } from './Modals';
import { hasStatus } from '../core/status';
import type { DungeonRenderer } from '../render/scene';
import type { GraphicsOverrides,GraphicsQuality } from '../render/graphicsQuality';
import type { TerrainMemorySnapshot } from '../render/terrainMemory';
import { setSoakVariant,SOAK_VARIANTS,soakOverrides,type SoakVariant } from '../render/soakFlags';
import type { TorchwornDiagWindow } from '../devDiagnostics';
import type { DungeonAudio } from '../audio/sound';
import { CALM_MUSIC,fightMusic } from '../audio/fightMusic';
import { hintedGuardian } from '../audio/guardianThemes';
import type { EventSoundContext } from '../audio/eventSounds';
import { saveDelay,deleteGameSlot,loadGameSlot,loadLifetimeStats,loadPrefs,loadUnlockedAchievements,quarantineSave,saveGameSlot,readSlotMark,type SlotMark,savePrefs,unlockAchievementIds,ACHIEVEMENTS,mergeCodex,recordExpeditionProgress,shouldShowConventionalDepth,recordJournalEntry,cloakTint,type UserPreferences } from '../save/storage';
import { markImmutableFloorSnapshot } from '../save/floorStore';
import type { RunRecord } from '../core/runRecord';
import { importOldRuns,loadArchive } from '../save/archive';
import { loadProfile,profileIsNewer,updateProfile } from '../save/profile';
import { alreadyOver,hasFinishedRun,settleAbandoned,settleCoopRun,settleRun,type Settlement } from '../save/settle';
import { pickTraces } from '../core/legacy';
import { endingScene } from '../core/endings';
import { Minimap,mapExploredKey } from './Minimap';
import { ItemIcon } from './ItemIcon';
import { Sanctuary } from './Sanctuary';
import { BOSS_INTRO_LINE } from '../core/worldLore';
import { isStagedBoss,STAGE_NUMERAL,stageName,wardStatus } from '../core/bossStages';
import { CLASS_ICON,OMEN_ICON,REGION_ICON,UiIcon,type UiIconName } from './UiIcon';
import { itemRarity,rarityRank } from '../core/itemRarity';
import { hasBlockingModal,isGameplayKeyBlocked,resolveEscapeAction,type ActiveModal } from './blockingModal';
import { buildCoopTargetCommand,checkCoopFriendlyFire,executeSoloTargetMode,getAimRefusal,getKickChoices,isAnyAimModeActive,resolveQuickslotAim,resolveRendererTargeting,resolveWeaponArtActivation,type TargetMode } from './targeting';
import { InspectCard } from './hud/InspectCard';
import { Title } from './Title';

const LazyPromptHost = React.lazy(() => import('./PromptHost').then((m) => ({ default: m.PromptHost })));
const LazyPerfPanel = React.lazy(() => import('./PerfPanel').then((m) => ({ default: m.PerfPanel })));
const LazySoakChip = React.lazy(() => import('./PerfPanel').then((m) => ({ default: m.SoakChip })));
const LazySwapModal = React.lazy(() => import('./SwapModal').then((m) => ({ default: m.SwapModal })));
const LazyChapterCard = React.lazy(() => import('./WorldUi').then((m) => ({ default: m.ChapterCard })));
const LazyJournalToast = React.lazy(() => import('./WorldUi').then((m) => ({ default: m.JournalToast })));
const LazyCoopBanners = React.lazy(() => import('./hud/CoopBanners').then((m) => ({ default: m.CoopBanners })));
const LazyCoopPartyPanel = React.lazy(() => import('./hud/CoopPartyPanel').then((m) => ({ default: m.CoopPartyPanel })));
const LazyTeamworkActions = React.lazy(() => import('./CoopTeamwork').then((m) => ({ default: m.TeamworkActions })));
const LazyPartyAlerts = React.lazy(() => import('./PartyCommand').then((m) => ({ default: m.PartyAlerts })));
const LazyPartyOrdersPanel = React.lazy(() => import('./PartyCommand').then((m) => ({ default: m.PartyOrdersPanel })));
const LazySpectatorControls = React.lazy(() => import('./MatchHud').then((m) => ({ default: m.SpectatorControls })));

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

import { canFit,packCapacity,slotsUsed,takesSlot } from '../core/inventoryRules';
import { guardGhostClicks } from './ghostClick';
import { COOP_HYDRATE_TIMEOUT_MS,HYDRATE_TIMEOUT_MS,sessionReady } from './resumeGate';
import { BUILD_ID,fingerprint } from '../buildInfo';
import './styles.css';
import './theme.css';
import './hud.css';
import './items.css';
import './sheets.css';
import { FLARE_OIL_COST } from '../core/actions/delve';
import { healPotionFor } from './healPotion';
import { reachFor, windowAt } from './nearby';
import { meetingDef } from '../core/meetings';
import { askableAt } from '../core/section4Features';
import { canSeeToExplore,ExploreRun,forbiddenStep,leftBehind,newExploreMemory,pathToStairs,type ExploreStop } from '../core/exploreRun';
import { AimBanner } from './hud/AimBanner';
import { HeroStatus } from './hud/HeroStatus';
import { seenRead } from './hud/lightRead';
import { ActButton } from './hud/ActButton';

/** Said when the co-op server speaks another version of the protocol (core/coopProtocol.ts). */
const OUTDATED_TEXT = 'Torchworn has been updated since this page was opened. Reload the page to play with the party; your own run is saved.';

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


export { hasBlockingModal, type ActiveModal } from './blockingModal';
export type { TargetMode } from './targeting';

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
  loadPrefs().legacyTraces === false || cfg.entry === 'seeded' || cfg.bossRush || isSideRun(cfg) || /^(DAILY|WEEKLY)-/.test(cfg.seed) ? {} : { legacy: pickTraces(loadArchive(), cfg.seed, loadProfile().met) };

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
  const sceneCtorRef = useRef<typeof import('../render/scene').DungeonRenderer | null>(null);
  const pendingTerrainRef = useRef<{ engine: GameEngine; memory: unknown; camera?: unknown } | null>(null);
  const audioRef = useRef<DungeonAudio | null>(null);
  const audioRuntimeRef = useRef<typeof import('../audio/runtime') | null>(null);
  const [audioGen, setAudioGen] = useState(0);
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
  const [stationId, setStationId] = useState<string | null>(null);
  /** Set for the one co-op step that walks past a station instead of asking about it. */
  const pastStationRef = useRef(false);
  const [targetMode, setTargetMode] = useState<TargetMode>(null);
  const floaterBusRef = useRef<ReturnType<typeof createFloaterBus> | null>(null);
  if (!floaterBusRef.current) floaterBusRef.current = createFloaterBus();
  const lastDiscoverySigRef = useRef('');
  const [muted, setMuted] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPrefs());
  const [achievements, setAchievements] = useState<string[]>(() => loadUnlockedAchievements());
  const [history, setHistory] = useState<RunRecord[]>([]);
  const fastAnim = prefs.animMode !== 'normal';
  const forceRefresh = useCallback(() => setTick((t) => t + 1), []);

  // Online Co-op state (server-authoritative via Socket.IO — lazy-loaded on demand)
  const coopClientRef = useRef<CoopClient | null>(null);
  const coopClientPromiseRef = useRef<Promise<CoopClient> | null>(null);
  const [, setCoopClientGen] = useState(0);
  const ensureCoopClient = useCallback((): Promise<CoopClient> => {
    if (coopClientRef.current) return Promise.resolve(coopClientRef.current);
    return (coopClientPromiseRef.current ??= import('../net/coopClient').then(({ CoopClient }) => {
      if (!coopClientRef.current) {
        coopClientRef.current = new CoopClient(autoCoop?.playerId);
        setCoopClientGen((g) => g + 1);
      }
      return coopClientRef.current;
    }));
  }, [autoCoop?.playerId]);
  const autoJoinedRef = useRef(false);
  const [coopServerUrl, setCoopServerUrl] = useState(() => defaultCoopServerUrl());
  const [coopConnected, setCoopConnected] = useState(false);
  const [manualRestore, setManualRestore] = useState(() => !autoCoop && !testMap && hasStoredCoopRoom(coopServerUrl));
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
  /** Explore is under way, between its legs too. A tap or key then only stops it. */
  const exploringRef = useRef(false);
  const swallowTapRef = useRef(false);
  const exploreMemoryRef = useRef(newExploreMemory());
  /** The floor Explore has nothing left to do on: its button offers the stairs. */
  /** A relic or edge put off for now. It asks again on the next floor, so it can't be forgotten. */
  const [putOff, setPutOff] = useState('');
  const [putOffEdge, setPutOffEdge] = useState('');
  const [exploredDepth, setExploredDepth] = useState<number | null>(null);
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
  /** Why the page is waiting instead of playing: slow storage, a run it can't read, or a run open in another tab. */
  const [hold, setHold] = useState<HoldState | null>(null);
  /** Counts up to open the saved run afresh (a retry, or taking it back from another tab). */
  const [openCount, setOpenCount] = useState(0);
  /** The next run starts beside this one, not over it: the old run has just been set aside. */
  const keptAsideRef = useRef(false);
  const swappingRef = useRef(false);
  /** False while a stored run may not have been read yet, or belongs to another tab: nothing may be written over it. */
  const savesOpenRef = useRef(true);
  const takeTabRef = useRef<(() => void) | null>(null);
  const takeAtOnceRef = useRef(false);
  /** A run that storage handed over after a new one had been started. */
  const [lateRun, setLateRun] = useState<{ floor: number; turn: number; use: () => void; drop: () => void } | null>(null);
  const [backAfter, setBackAfter] = useState<SlotMark | null>(null);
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
  const sandboxOpenRef = useRef(sandboxOpen);
  sandboxOpenRef.current = sandboxOpen;
  const [replayOpen, setReplayOpen] = useState(false);
  const replayOpenRef = useRef(replayOpen);
  replayOpenRef.current = replayOpen;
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
  ctxTipRef.current = aiming ? null : ctxTip;
  const targetModeRef = useRef(targetMode);
  /** The shot whose warning about teammates was just shown; the same tap again goes ahead. */
  const mateWarnRef = useRef<string | null>(null);
  /** Where keyboard/gamepad aiming points; null until the first direction press. */
  const reticleRef = useRef<{ x: number; y: number } | null>(null);
  const aimStepRef = useRef<(dx: number, dy: number) => boolean>(() => false);
  const aimConfirmRef = useRef<() => boolean>(() => false);
  targetModeRef.current = targetMode;
  // Phase 3 tactical indicators: aiming shows eligible foes and, for throws and wands, where it lands and what it covers
  useEffect(() => {
    mateWarnRef.current = null; // a new aim warns afresh
  }, [targetMode]);
  const kickState = targetMode?.kind === 'kick' ? coopState : null;
  useEffect(() => {
    rendererRef.current?.setTargeting(resolveRendererTargeting(targetMode, engineRef.current, kickState));
  }, [targetMode, kickState]);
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
        ...(cs.settings.endless ? { endless: true } : {}),
        ...(cs.settings.endlessRush ? { endlessRush: true } : {}),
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
      ...(cs.abyssalContract ? { abyssalContract: cs.abyssalContract, envKills: cs.envKills, darkKills: cs.darkKills } : {}),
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
      blastWait: (ev) => rendererRef.current?.blastWait(ev) ?? 0,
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
      const rt = audioRuntimeRef.current;
      if (!aud || !rt) return;
      const ctx = soundContext(eng, (id) => id === eng.state.hero.id || !!coopStateRef.current?.heroes[id]);
      for (const ev of events) rt.playEventSound(aud, ev, ctx);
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
          if (reportedFinishRef.current) {
            // somebody took the party on below: everyone's summary goes, and what follows is settled by itself
            reportedFinishRef.current = false;
            setSettlement(null);
            rendererRef.current?.concludeMood(null);
          }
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
    void ensureCoopClient().then((client) => {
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
      onOutdated: () => {
        setManualRestore(false);
        setToastMsg({ text: OUTDATED_TEXT, tone: 'warn' });
      },
      onError: () => {
        if (!manualRestoreRef.current) return;
        setManualRestore(false);
        setModal('coop');
        setToastMsg({ text: 'Unable to reconnect to the party. Check the connection and try again.', tone: 'warn' });
      },
    });
    });
  }, [coopServerUrl, applyCoopPacket, ensureCoopClient]);

  useEffect(() => {
    if (modal === 'coop') void ensureCoopClient();
  }, [modal, ensureCoopClient]);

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
      mateWarnRef.current = null;
      const currentCoop = coopStateRef.current;
      if (currentCoop && !mayControlCoop(currentCoop, coopClientRef.current?.playerId ?? '')) {
        return Promise.resolve({ ok: false, error: 'Spectators cannot perform gameplay actions.' });
      }
      // Co-op: ask before working a forge station or trading at a campfire. (Solo: the engine asks, station_prompt.)
      if (cmd.type === 'move' && currentCoop && !currentCoop.match && engineRef.current && !pastStationRef.current) {
        const eng = engineRef.current;
        const at = askableAt(eng.getFloor(), eng.state.hero.x + cmd.dx, eng.state.hero.y + cmd.dy);
        if (at && prefsRef.current.skipConfirms) cmd = { type: 'use_station', stationId: at.id };
        else if (at && eng.getStationOffer(at.id)) {
          setStationId(at.id);
          setModal('station');
          return Promise.resolve({ ok: true });
        }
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
  /** Say something for a moment; a newer message is never cleared by an older timer. */
  const flashToast = useCallback((text: string, tone: 'warn' | 'danger' = 'warn', ms = 2800) => {
    setToastMsg({ text, tone });
    window.setTimeout(() => setToastMsg((cur) => (cur?.text === text ? null : cur)), ms);
  }, []);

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
        const mend = cs.match || cs.settings.bossRush ? me.maxHp : mendHere(cs.floors[cs.currentDepth], me, cs.settings.difficulty).upTo;
        if (me.hp >= mend || isGuttering(me) || (mirror && mirror.getVisibleEnemies().some((e) => !e.isAlly))) break;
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
      setCountdownSec(coopState.turnMode === 'combat' && coopState.combatDeadline !== null ? Math.max(0, Math.ceil((coopState.combatDeadline - Date.now()) / 1000)) : 0);
    }, 250);
    return () => window.clearInterval(id);
  }, [coopState]);

  // Seamless Game Night Co-op auto-spawn: 2–4 players immediately appear together in the same 3D level!
  useEffect(() => {
    if (!autoCoop || autoJoinedRef.current) return;
    autoJoinedRef.current = true;
    void ensureCoopClient().then((client) => {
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
      onOutdated: () => {
        setCoopFailed(true);
        coopWarnedRef.current = true;
        setToastMsg({ text: OUTDATED_TEXT, tone: 'warn' });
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
    });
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
    const route = (blocked: Set<number>) => findPath(floor, hero.x, hero.y, tx, ty, {
      levitating: hasStatus(hero.statuses, 'levitation'),
      avoidHazards: true,
      occupied: blocked,
      softOccupied,
      allowGoalOccupied: true,
    });
    // round stations, traders and kegs, as in solo, unless there is no other way
    const around = route(new Set([...occupied, ...eng.bumpTiles()]));
    return around.length ? around : route(occupied);
  }, []);

  const stopAutoWalk = useCallback((exploring = false): boolean => {
    const wasActive = autoWalkTimerRef.current !== null;
    exploringRef.current = exploring;
    autoWalkGenRef.current += 1;
    if (autoWalkTimerRef.current !== null) {
      window.clearInterval(autoWalkTimerRef.current);
      autoWalkTimerRef.current = null;
    }
    rendererRef.current?.setHeroAutoWalking(false);
    rendererRef.current?.setPreviewPath([]);
    return wasActive;
  }, []);

  // Autosave is debounced: a burst of steps (auto-walk, held arrow key, auto-explore) writes once after pausing,
  // with a 5-second ceiling so long walks still checkpoint safely without stalling mid-stride.
  const saveTimerRef = useRef<number | null>(null);
  const savePendingSinceRef = useRef(0);
  const arrowHeldRef = useRef(false);
  const lastSavedRef = useRef<{ floor: number; turn: number } | null>(null);
  /** What copying the run took last time: a long run is saved less often while playing, and at once on leaving. */
  const saveCostRef = useRef(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const flushSave = useCallback(async (): Promise<void> => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    savePendingSinceRef.current = 0;
    const engine = engineRef.current;
    if (!engine || engine.state.status !== 'playing' || soakRef.current || !savesOpenRef.current) return; // a soak run is never saved
    const started = performance.now();
    const checkpoint = engine.exportSaveState() as GameState & { visualTerrainMemory?: TerrainMemorySnapshot };
    for (const [depthKey, fl] of Object.entries(checkpoint.floors)) {
      if (Number(depthKey) !== checkpoint.currentDepth && fl) markImmutableFloorSnapshot(fl);
    }
    // Local-only presentation state travels atomically with this checkpoint and its rollback copy.
    if (!coopStateRef.current) {
      const memory = rendererRef.current?.exportTerrainMemory(engine);
      if (memory) checkpoint.visualTerrainMemory = memory;
      const camera = rendererRef.current?.exportCamera();
      if (camera) (checkpoint as { visualCamera?: unknown }).visualCamera = camera;
    }
    saveCostRef.current = performance.now() - started;
    const onResult = (ok: boolean) => {
      if (engineRef.current !== engine) return;
      if (ok) lastSavedRef.current = { floor: checkpoint.currentDepth, turn: checkpoint.turn };
      setSaveFailed(!ok);
    };
    await saveGameSlot(roomSlotKey, checkpoint).then(onResult, () => onResult(false));
  }, [roomSlotKey]);
  const flushSaveRef = useRef(flushSave);
  flushSaveRef.current = flushSave;
  const scheduleSave = useCallback(() => {
    const now = Date.now();
    if (!savePendingSinceRef.current) savePendingSinceRef.current = now;
    const elapsed = now - savePendingSinceRef.current;
    if (saveTimerRef.current !== null) {
      if (elapsed >= 5000) return;
      window.clearTimeout(saveTimerRef.current);
    }
    const delay = Math.max(550, saveDelay(saveCostRef.current));
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      if (arrowHeldRef.current && Date.now() - savePendingSinceRef.current < 5000) {
        saveTimerRef.current = window.setTimeout(() => void flushSave(), 350);
        return;
      }
      void flushSave();
    }, delay);
  }, [flushSave]);
  useEffect(() => {
    // Leaving the tab (or a phone suspending it) is not a pause: Torchworn is turn-based and waits as it is. The
    // checkpoint is written, and a walk in progress stops so no steps are taken where the player can't see them.
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return;
      stopAutoWalk();
      void flushSave();
    };
    const onLeave = () => void flushSave();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onLeave);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onLeave);
      void flushSave();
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
    // Every solo action ends here. A refused one only writes to the log, and a free one may announce nothing, so the page is
    // always asked to draw again (floating numbers used to redraw it on every frame, which hid this).
    forceRefresh();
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
    // Gate full-run floor/inventory discovery scans so walking steps skip unchanged codex & journal checks
    const discoverySig = discoverySignature(engine.state);
    if (discoverySig !== lastDiscoverySigRef.current || engine.state.status !== 'playing') {
      lastDiscoverySigRef.current = discoverySig;
      // Persistent Codex: what this run has seen joins every earlier run's
      const found = runDiscoveries(engine.state);
      mergeCodex(engine.state.discoveredEnemies, [...engine.state.identifiedTemplates, ...found.items], found);
      if (!testMap && !engine.state.config.bossRush && !side) {
        recordExpeditionProgress(h.deepestFloor, engine.state.visitedRegions);
      }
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
  }, [roomSlotKey, onSyncProgress, onFinishRun, scheduleSave, playConclusion, forceRefresh]);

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
    cfg = { ...cfg, ...madeNow() };
    if (seed.startsWith('WEEKLY-')) cfg.challenges = boardOmens(seed);
    if (!testMap && !autoCoop) cfg = { ...cfg, ...tracesFor(cfg) };
    const engine = new GameEngine(cfg);
    armRanked(engine);
    engineRef.current = engine;
    reportedFinishRef.current = false;

    let mountedAudio: DungeonAudio | null = null;
    void import('../audio/runtime').then((mod) => {
      audioRuntimeRef.current = mod;
      if (!active) return;
      const aud = new mod.DungeonAudio();
      aud.startAmbience();
      aud.startMusic();
      mountedAudio = aud;
      audioRef.current = aud;
      setAudioGen((g) => g + 1);
    });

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
    // Slow storage must not trap the page behind the veil, and must not cost a run either: a fresh run used to appear after
    // 7.5 seconds, and its first autosave went over the one still being read. Now the page says what it waits for and the
    // player may go on without it; nothing is saved until the read has answered.
    const mark = isTestMap ? null : readSlotMark(roomSlotKey);
    savesOpenRef.current = isTestMap;
    setHold(null);
    setLateRun(null);
    setBackAfter(null);
    let hydrateTimer = 0;
    const waitForStorage = () => {
      hydrateTimer = window.setTimeout(() => {
        // re-arms once: while the 3D scene builds, the answer and this timer can wait in the same queue
        hydrateTimer = window.setTimeout(() => active && setHold({ kind: 'slow', mark }), 1500);
      }, HYDRATE_TIMEOUT_MS);
    };
    let claim: TabClaim | null = null;
    if (!isTestMap && !autoCoop) {
      claim = claimSlot(roomSlotKey, async () => {
        stopAutoWalk();
        await flushSaveRef.current();
        savesOpenRef.current = false;
        setSoloHydrated(false);
        setHold({ kind: 'lost', mark: readSlotMark(roomSlotKey) });
      });
    }
    if (isTestMap) engine.debugLoadTestMap(1);
    else void (async () => {
      if (claim && !(await claim.first)) {
        if (!active) return;
        if (!takeAtOnceRef.current) {
          setHold({ kind: 'other', mark });
          await new Promise<void>((go) => { takeTabRef.current = go; });
        }
        await claim.take();
        if (!active) return;
        setHold(null);
      }
      takeAtOnceRef.current = false;
      waitForStorage();
      const saved = await loadGameSlot(roomSlotKey);
      window.clearTimeout(hydrateTimer);
      if (!saved && mark && active) {
        // there was a run a moment ago: an answer of "nothing" is a fault, not an empty slot
        setHold({ kind: 'unread', mark });
        await new Promise<void>((go) => { takeTabRef.current = go; });
        await deleteGameSlot(roomSlotKey);
        return;
      }
      // Game Night slots are scoped to a room and game number. Local restarts can change the seed.
      if (!saved || !active || engineRef.current !== engine) return;
      if (engine.state.turn > 0) {
        if (saved.status !== 'playing' || alreadyOver(saved)) return;
        // it answered after the player had started another run: they say which one goes on, and until then neither is written
        const back = await new Promise<boolean>((answer) => setLateRun({ floor: floorNumber(saved), turn: saved.turn, use: () => answer(true), drop: () => answer(false) }));
        setLateRun(null);
        if (!back || !active) return;
      }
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
        if (mark && awayLong(mark)) setBackAfter(mark);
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
        if (!active) return;
        savesOpenRef.current = true;
        setHold(null);
        setSoloHydrated(true);
      });

    const bindEngineAudio = (eng: GameEngine) => {
      return eng.events.subscribe((ev) => {
        if (prefsRef.current.playNotes && !soakRef.current && !testMap) playNotes.event(ev, eng.state);
        if (prefsRef.current.soundCaptions) {
          const c = captionFor(ev, eng.state);
          if (c) showCaption(c);
        }
        if (audioRef.current && audioRuntimeRef.current) {
          audioRuntimeRef.current.playEventSound(audioRef.current, ev, soundContext(eng, (id) => id === eng.state.hero.id || id === 'hero'));
        }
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
        } else if (ev.type === 'station_prompt') {
          setStationId(ev.stationId);
          setModal('station');
        } else if (ev.type === 'challenge_prompt') {
          setChallengeId(ev.challengeId);
          setModal('challenge');
        }
      });
    };

    let unsubscribeEngine: (() => void) | undefined;
    bindSoloEngineRef.current = (current) => {
      unsubscribeEngine?.();
      unsubscribeEngine = bindEngineAudio(current);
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
    let viewDownActive = false;
    let rebuildingView = false;
    const disposeActiveRenderer = () => {
      try {
        rendererRef.current?.dispose();
      } catch (err) {
        console.error('[torchworn] dispose of crashed renderer failed', err);
      }
      rendererRef.current = null;
      // a stray canvas from a renderer that died or lost its context would sit over the new one
      viewportRef.current?.querySelectorAll('canvas').forEach((c) => c.remove());
    };
    const waitForWebGL = () => {
      if (!active) return;
      disposeActiveRenderer();
      viewDownActive = true;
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
      // Do not burn retry attempts while the tab is hidden; resume tries when the user returns.
      if (typeof document !== 'undefined' && document.hidden) return;
      rebuildTimer = window.setTimeout(() => tryRebuild(true), delay);
    };
    retryViewRef.current = () => {
      if (!active) return;
      window.clearTimeout(rebuildTimer);
      rebuildTimes.length = 0;
      blockedSince = Date.now();
      blockedAttempts = 0;
      tryRebuild(true);
    };
    const onViewVisible = () => {
      if (!active || !viewDownActive || document.visibilityState !== 'visible') return;
      window.clearTimeout(rebuildTimer);
      // Returning to the tab after a long background pause gets a fresh retry window immediately.
      blockedSince = Date.now();
      blockedAttempts = 0;
      tryRebuild(true);
    };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onViewVisible);
    const clearViewDownState = () => {
      const wasDown = blockedSince !== 0 || viewDownActive;
      blockedSince = 0;
      blockedAttempts = 0;
      viewDownActive = false;
      setViewDown(null);
      if (wasDown || rebuildingView) {
        rebuildingView = false;
        setToastMsg({ text: wasDown ? '✅ 3D view is back.' : '✅ View rebuilt.', tone: 'warn' });
        window.setTimeout(() => setToastMsg((cur) => (cur?.text.startsWith('✅') ? null : cur)), 2500);
      }
    };
    const tryRebuild = (lowGfx: boolean) => {
      if (!active) return;
      rebuildingView = true;
      // Dispose the dead context and remove its canvas up front so WebGL never retries alongside a stale context,
      // and avoid synthetic WEBGL_lose_context probes that count against Chrome's origin context-loss blocklist.
      disposeActiveRenderer();
      try {
        mountRenderer(engineRef.current ?? engine, lowGfx ? 'low' : undefined);
      } catch (err) {
        console.error('[torchworn] renderer rebuild failed', err);
        waitForWebGL();
        return;
      }
    };
    const onRenderCrash = () => {
      if (!active) return;
      if (blockedSince) return; // already waiting for the browser to allow WebGL again
      const now = Date.now();
      while (rebuildTimes.length && now - rebuildTimes[0] > 60000) rebuildTimes.shift();
      if (rebuildTimes.length >= 3) {
        disposeActiveRenderer();
        viewDownActive = true;
        setViewDown({ retryAt: 0, gaveUp: true });
        setToastMsg({ text: '⚠️ The 3D view keeps failing. Tap Try again or reload: your run is saved.', tone: 'warn' });
        return;
      }
      rebuildTimes.push(now);
      // the second rebuild in a minute also drops to Low graphics, the likeliest thing to be too much for the device
      if (rebuildTimes.length >= 2) setPrefs((prev) => ({ ...prev, gfxQuality: 'low', graphicsOverrides: {} }));
      setToastMsg({ text: '🔧 The view hit a snag. Rebuilding it…', tone: 'warn' });
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(() => tryRebuild(rebuildTimes.length >= 2), 400);
    };

    const buildRenderer = (Ctor: typeof import('../render/scene').DungeonRenderer, eng: GameEngine, quality?: 'low' | 'medium' | 'high') => {
      if (!viewportRef.current) return;
      const p = prefsRef.current;
      const soak = soakRef.current;
      const initQuality = soak ? 'low' : (quality ?? p.gfxQuality);
      const initOverrides = soak ? soakOverrides(soak.variant) : (quality ? {} : p.graphicsOverrides ?? {});
      const renderer = new Ctor(viewportRef.current, eng, {
        initialQuality: initQuality,
        initialOverrides: initOverrides,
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
          const s = engineRef.current?.state;
          const note = notingRef.current() && s?.status === 'playing' && !targetModeRef.current && !windowInWay(rootRef.current) ? playNotes.tap(s, tx, ty) : null;
          handleTileClickRef.current(tx, ty);
          if (note) window.setTimeout(() => {
            const now = engineRef.current?.state;
            if (now === s && now) playNotes.tapped(note, now, autoWalkTimerRef.current !== null || Boolean(windowInWay(rootRef.current)));
          }, 350);
        },
        onTapNowhere: () => {
          if (notingRef.current() && !windowInWay(rootRef.current)) { playNotes.count('taps'); playNotes.count('deadTaps'); }
        },
        onAmbientCue: (kind, pan, vol) => {
          const audio = audioRef.current;
          if (kind === 'splash') audio?.playSplashAt(pan, vol);
          else if (kind === 'bubble') audio?.playBubbleAt(pan, vol);
          else audio?.playDripAt(pan, vol);
        },
        onAmbientField: (f) => audioRef.current?.setSurroundings(f),
        onQuiet: () => {
          const quiet = engineRef.current;
          return Boolean(quiet) && ((!coopStateRef.current && quiet!.prepareNextFloor()) || prepareBackpack(quiet!));
        },
        onFloatersUpdate: (next) => floaterBusRef.current?.emit(next),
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
      applyGfx(renderer, quality ?? p.gfxQuality, quality ? {} : p.graphicsOverrides ?? {});
      renderer.setAnimationSpeed(p.animMode === 'instant' ? 16 : p.animMode === 'fast' ? 2.5 : 1.0);
      renderer.setReduceMotion(p.reduceMotion);
      renderer.setCombatFeedback(p.combatShake !== false, p.combatHitStop !== false, p.combatParticles !== false, p.combatFlashes !== false, p.combatParticleIntensity ?? 1);
      renderer.setHeroCloak(cloakTint(p.heroTint, loadUnlockedAchievements()));
      renderer.setShapeCues(Boolean(p.shapeCues));
      renderer.setIntentPips(p.intentPips !== false);
      renderer.setCameraMode(p.cameraMode ?? 'classic');
      clearViewDownState();
      setRendererGen((g) => g + 1);
    };
    const mountRenderer = (eng: GameEngine, quality?: 'low' | 'medium' | 'high') => {
      if (!viewportRef.current) return;
      if (sceneCtorRef.current) {
        buildRenderer(sceneCtorRef.current, eng, quality);
        return;
      }
      void import('../render/scene').then(({ DungeonRenderer: Ctor }) => {
        sceneCtorRef.current = Ctor;
        if (!active || !viewportRef.current || rendererRef.current) return;
        try {
          buildRenderer(Ctor, engineRef.current ?? eng, quality);
        } catch (err) {
          console.error('[torchworn] renderer initialization failed', err);
          waitForWebGL();
        }
      });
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
      claim?.release();
      window.clearTimeout(rebuildTimer);
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onViewVisible);
      retryViewRef.current = null;
      bindSoloEngineRef.current = null;
      unsubscribeEngine?.();
      rendererRef.current?.dispose();
      rendererRef.current = null;
      mountedAudio?.dispose();
      audioRef.current = null;
    };
  }, [seed, difficulty, roomSlotKey, forceRefresh, stopAutoWalk, openCount]);

  const startAutoWalk = useCallback(
    (path: { x: number; y: number }[], onArrive?: () => void, explore?: { run: ExploreRun; prompted: () => boolean; stopped: (why: ExploreStop) => void }) => {
      // Explore walks leg after leg: its next leg is not an end to it
      if (explore) stopAutoWalk(true);
      else stopAutoWalk();
      if (path.length === 0) return;
      const queue = [...path];
      rendererRef.current?.setPreviewPath(queue);
      const gen = autoWalkGenRef.current;
      const interrupted = (reason: string) => {
        const text = `Auto-walk stopped: ${reason}`;
        setToastMsg({ text, tone: 'warn' });
        window.setTimeout(() => setToastMsg((cur) => (cur?.text === text ? null : cur)), 2500);
      };

      // A keg filling the only way on: walking further would kick it, so that is left to the player. Tapping the keg itself is not.
      const kegAhead = (eng: GameEngine, next: { x: number; y: number }, left: number): boolean => {
        if (explore) {
          const no = forbiddenStep(eng, next.x, next.y);
          if (no) explore.stopped({ why: 'blocked', text: `Stopped: ${no}` });
          return !!no;
        }
        const keg = left > 0 ? eng.knownBarrelAt(next.x, next.y) : null;
        if (keg) interrupted(`${keg.kind === 'explosive' ? 'a powder keg' : 'an oil barrel'} fills the way. Step into it to kick it.`);
        return !!keg;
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
            if (kegAhead(eng, next, queue.length)) {
              failed = true;
              break;
            }
            const hpBefore = eng.state.hero.hp;
            const asked = askableAt(eng.getFloor(), next.x, next.y);
            const res = await dispatchCoopOrLocal({ type: 'move', dx, dy }, () => {});
            if (autoWalkGenRef.current !== gen) break;
            if (asked) {
              failed = true;
              break;
            }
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
            if (explore) {
              // the reasons to stop are read from the state the server sent back, so give it time to arrive
              await new Promise((r) => window.setTimeout(r, fastAnim ? 40 : 70));
              if (autoWalkGenRef.current !== gen) break;
              const why = engineRef.current ? explore.run.after(engineRef.current) ?? (explore.prompted() ? { why: 'find' as const, text: '' } : null) : null;
              if (why) {
                failed = true;
                explore.stopped(why);
                break;
              }
              continue;
            }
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

      const stepOnce = (first = false) => {
        const eng = engineRef.current;
        if (!eng || eng.state.status !== 'playing' || queue.length === 0) {
          stopAutoWalk();
          return;
        }
        const next = queue.shift()!;
        const dx = next.x - eng.state.hero.x;
        const dy = next.y - eng.state.hero.y;
        if (kegAhead(eng, next, queue.length)) {
          stopAutoWalk();
          return;
        }
        const hpBefore = eng.state.hero.hp;
        const moved = eng.moveOrAct(dx, dy);
        syncAndSave();
        if (!moved) {
          // walked up to a forge station or a trader: the question is open, nothing is blocked
          if (!askableAt(eng.getFloor(), next.x, next.y)) interrupted('the route is blocked.');
          stopAutoWalk();
          return;
        }
        const why = explore ? explore.run.after(eng) ?? (explore.prompted() ? { why: 'find' as const, text: '' } : null) : null;
        if (why) {
          explore!.stopped(why);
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
        // Keep the quick single-step response at both ends of the path.
        rendererRef.current?.setHeroAutoWalking(!first && queue.length > 0);
        rendererRef.current?.setPreviewPath(queue);
        if (queue.length === 0) {
          stopAutoWalk();
          onArrive?.();
        }
      };

      stepOnce(true);
      if (queue.length > 0 && autoWalkGenRef.current === gen) {
        autoWalkTimerRef.current = window.setInterval(stepOnce, fastAnim ? 45 : 95);
      }
    },
    [stopAutoWalk, syncAndSave, fastAnim, dispatchCoopOrLocal]
  );

  const handleTileClickRef = useRef<(tx: number, ty: number) => void>(() => {});
  const aimQuickslotRef = useRef<(eng: GameEngine, kind: 'throw' | 'zap', itemId: string) => void>(() => {});
  const stepRef = useRef<(eng: GameEngine, dx: number, dy: number) => void>(() => {});
  const steppedIntoRef = useRef('');
  const exploreRef = useRef<(eng: GameEngine) => void>(() => {});
  const useHereRef = useRef<(eng: GameEngine) => boolean>(() => false);
  const startKick = (eng: GameEngine) => {
    stopAutoWalk();
    const choices = getKickChoices(eng, coopStateRef.current);
    if (!choices.length) {
      flashToast('No foe beside you to kick.');
      return;
    }
    if (choices.length > 1) {
      setTargetMode({ kind: 'kick' });
      return;
    }
    const { x, y } = choices[0];
    setTargetMode(null);
    void dispatchCoopOrLocal({ type: 'kick', tx: x, ty: y }, () => eng.kickAt(x, y));
  };
  const warnAboutMates = (eng: GameEngine, mode: NonNullable<TargetMode>, x: number, y: number) => {
    const cs = coopStateRef.current;
    if (!cs) return false;
    const ff = checkCoopFriendlyFire(eng, cs, eng.state.hero.id, mode, x, y, mateWarnRef.current);
    mateWarnRef.current = ff.nextKey;
    if (ff.warn) flashToast(ff.message);
    return ff.warn;
  };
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
  /** Weapon Art button: one foe in reach fires at once, several open aiming, none says so (and spends nothing). */
  const startWeaponArt = (eng: GameEngine) => {
    const res = resolveWeaponArtActivation(eng, coopStateRef.current, targetModeRef.current, reticleRef.current);
    if (res.action === 'toast') {
      flashToast(res.text);
      return;
    }
    if (res.action === 'aim') {
      setTargetMode({ kind: 'duelist' });
      return;
    }
    if (targetModeRef.current?.kind === 'duelist') {
      handleTileClickRef.current(res.x, res.y);
      return;
    }
    if (coopStateRef.current) dispatchCoopOrLocal({ type: 'weapon_art', tx: res.x, ty: res.y }, () => {});
    else {
      eng.useWeaponArt(res.x, res.y);
      syncAndSave();
    }
  };
  startWeaponArtRef.current = startWeaponArt;
  // One step by key, pad or arrow button. Walking into a pot, altar, quest giver or merchant opens their window; the same
  // step again, once it is closed, walks on, so nobody is ever walled in by an altar.
  stepRef.current = (eng, dx, dy) => {
    const h = eng.state.hero;
    const key = `${eng.state.currentDepth}:${h.x},${h.y}>${dx},${dy}`;
    const win = steppedIntoRef.current === key ? null : windowAt(eng.getFloor(), h.x + dx, h.y + dy, eng.isInShop());
    steppedIntoRef.current = win ? key : '';
    if (win) setModal(win);
    else dispatchCoopOrLocal({ type: 'move', dx, dy }, () => eng.moveOrAct(dx, dy));
  };
  // Enter, or A on a pad: what is underfoot, then what the HUD offers a button for, then anything beside the hero.
  useHereRef.current = (eng) => {
    const h = eng.state.hero;
    const here = getTile(eng.getFloor(), h.x, h.y)?.type;
    const shrine = eng.getAdjacentShrine();
    const row = rootRef.current?.querySelector('.spd-ctx-row');
    const btn = row?.querySelector<HTMLButtonElement>('.spd-act-stairs');
    if (btn) { btn.click(); return true; }
    if (shrine && shrine.x === h.x && shrine.y === h.y) { setModal('shrine'); return true; }
    const near = row?.querySelector<HTMLButtonElement>('[data-interact]');
    if (near) { near.click(); return true; }
    const to = reachFor(eng.getFloor(), h);
    if (to) { dispatchCoopOrLocal({ type: 'move', dx: to.dx, dy: to.dy }, () => eng.moveOrAct(to.dx, to.dy)); return true; }
    if (here === TileType.StairsDown || here === TileType.StairsUp) { dispatchCoopOrLocal({ type: 'stairs' }, () => eng.useStairs()); return true; } // says why not
    return false;
  };
  aimQuickslotRef.current = (eng, kind, itemId) => {
    const res = resolveQuickslotAim(eng, coopStateRef.current, targetModeRef.current, kind, itemId);
    if (res.action === 'aim') setTargetMode(res.mode);
    else if (res.action === 'toast') flashToast(res.text);
    else handleTileClickRef.current(res.x, res.y);
  };
  // Keyboard and gamepad aiming (#94): directions move the marker, Enter / A confirms on it.
  aimStepRef.current = (dx, dy) => {
    const eng = engineRef.current;
    if (!eng || !isAnyAimModeActive(targetMode, pingMode, orderMode)) return false;
    const floor = eng.getFloor();
    reticleRef.current = stepReticle(reticleRef.current ?? eng.state.hero, dx, dy, floor);
    rendererRef.current?.showReticle(reticleRef.current);
    return true;
  };
  aimConfirmRef.current = () => {
    if (!isAnyAimModeActive(targetMode, pingMode, orderMode)) return false;
    const at = reticleRef.current;
    if (at) handleTileClickRef.current(at.x, at.y);
    else flashToast('Move the marker onto a tile first.');
    return true;
  };
  // One Explore for the button, the key and the pad: leg after leg until there is a reason to stop (exploreRun.ts).
  exploreRef.current = (eng) => {
    if (exploringRef.current || autoWalkTimerRef.current !== null) {
      stopAutoWalk();
      return;
    }
    if (eng.state.status !== 'playing') return;
    const mates = () => {
      const cs = coopStateRef.current;
      return cs ? Object.values(cs.heroes).filter((h) => h.id !== engineRef.current?.state.hero.id && !h.dead) : [];
    };
    const depth = eng.state.currentDepth;
    const run = new ExploreRun(exploreMemoryRef.current, eng, mates);
    const cs = coopStateRef.current;
    const down = cs && Object.values(cs.heroes).find((h) => h.downed && !h.dead && h.id !== eng.state.hero.id && (h.team ?? 0) === (cs.heroes[eng.state.hero.id]?.team ?? 0));
    if (down && !exploreMemoryRef.current.noticed.has(`${depth}:down:${down.id}`)) {
      exploreMemoryRef.current.noticed.add(`${depth}:down:${down.id}`);
      flashToast(`${down.name} is down. Press again to explore anyway.`);
      return;
    }
    // a window or a tip that opens on the way ends the walk, and says enough by itself
    const open = topDialog(rootRef.current);
    const prompted = () => {
      const now = topDialog(rootRef.current);
      return !!now && now !== open;
    };
    const stopped = (why: ExploreStop) => {
      stopAutoWalk();
      if (why.at && why.why === 'foe') rendererRef.current?.highlightInterruptedTarget(why.at.x, why.at.y, '!');
      if (why.text) flashToast(why.text, why.why === 'harm' ? 'danger' : 'warn');
    };
    const go = () => {
      const now = engineRef.current;
      if (!now || (exploringRef.current === false && legs > 0) || now.state.currentDepth !== depth) return;
      const to = run.leg(now);
      if ('why' in to) {
        if (to.why !== 'done') {
          stopped(to);
          return;
        }
        const left = leftBehind(now.getFloor());
        const rest = left ? ` Still here: ${left}.` : '';
        if (exploredDepth === depth && legs === 0) {
          const path = pathToStairs(now, (x, y) => planSmartPath(now, x, y));
          if (path?.length) startAutoWalk(path);
          else flashToast(path ? 'You are at the stairs.' : `No way down in sight. Try searching.${rest}`);
          return;
        }
        stopAutoWalk();
        setExploredDepth(depth);
        flashToast(`Floor explored.${rest} Press again to walk to the stairs.`, 'warn', 4500);
        return;
      }
      const path = planSmartPath(now, to.x, to.y);
      if (!path.length) {
        stopped({ why: 'blocked', text: 'The route is blocked' });
        return;
      }
      legs++;
      startAutoWalk(path, () => {
        // the walk has just ended itself; hold the timer so a tap in the gap still counts as stopping Explore
        exploringRef.current = true;
        autoWalkTimerRef.current = window.setTimeout(() => {
          autoWalkTimerRef.current = null;
          go();
        }, fastAnim ? 45 : 95);
      }, { run, stopped, prompted });
    };
    let legs = 0;
    go();
  };
  handleTileClickRef.current = (tx: number, ty: number) => {
    if (swallowTapRef.current) return;
    const eng = engineRef.current;
    if (!eng || !readyRef.current || eng.state.status !== 'playing' || modal !== 'none') return;

    stopAutoWalk();

    if (testPlacement && testPanel && !coopStateRef.current) {
      if (testPlacement.what === 'enemy') {
        void import('./TestMapPanel').then(({ spawnEnemies }) => {
          spawnEnemies(eng, testSpec, tx, ty);
          syncAndSave();
          forceRefresh();
        });
        return;
      }
      eng.debugDropItemAt(testSpec.item, tx, ty, testSpec.level, testSpec.qty);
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
      const met = floorNow.meeting;
      if (met && !met.done && met.x === tx && met.y === ty && eng.getAdjacentMeeting()) {
        setModal('meeting');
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
      const way = floorNow.ways?.some((w) => w.seen && !w.open && w.x === tx && w.y === ty);
      if (mark || sconce || ex || shelf || odd || veil || way) {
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
        const why = getAimRefusal(eng, targetMode, tx, ty, cs);
        if (why) {
          flashToast(why);
          return;
        }
        // fire, gas and kegs burn the party too: the first tap says whom, the second does it
        if (warnAboutMates(eng, targetMode, tx, ty)) return;
        const cmd = buildCoopTargetCommand(targetMode, tx, ty);
        if (cmd) dispatchCoopOrLocal(cmd, () => {});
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
      const why = getAimRefusal(eng, targetMode, tx, ty, coopStateRef.current);
      if (why) {
        flashToast(why);
        return;
      }
      executeSoloTargetMode(eng, targetMode, tx, ty);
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
    const heldArrows: string[] = [];
    let arrowTimer: number | undefined;
    const clearArrowTimer = () => {
      window.clearTimeout(arrowTimer);
      arrowTimer = undefined;
    };
    const releaseArrow = () => {
      heldArrows.length = 0;
      arrowHeldRef.current = false;
      rendererRef.current?.setHeroContinuousWalk(false);
      clearArrowTimer();
    };
    const gameplayBlocked = (eng: GameEngine) => isGameplayKeyBlocked({
      modal,
      titleOpen,
      windowInWay: Boolean(windowInWay(rootRef.current)),
      abandonAsk: Boolean(abandonAskRef.current),
      sandboxOpen: sandboxOpenRef.current,
      replayOpen: replayOpenRef.current,
      ready: readyRef.current,
      hasCrownOffer: Boolean(eng.state.hasAmulet && !eng.state.ascending),
      hasBoonOffer: (eng.state.boonOffer?.length ?? 0) > 0,
    });
    const arrowCadenceMs = () => (prefsRef.current.animMode === 'instant' ? 55 : prefsRef.current.animMode === 'fast' ? 65 : 110);
    const startHeldWalk = (key: string, eng: GameEngine, [dx, dy]: [number, number], immediate = true) => {
      clearArrowTimer();
      const depth = eng.state.currentDepth;
      const idx = heldArrows.indexOf(key);
      if (idx >= 0) heldArrows.splice(idx, 1);
      heldArrows.push(key);
      arrowHeldRef.current = true;
      let stepsTaken = 0;
      let nextStepDeadline = performance.now() + arrowCadenceMs();
      const scheduleNext = () => {
        const scheduled = nextHeldWalkDeadline(nextStepDeadline, performance.now(), arrowCadenceMs());
        nextStepDeadline = scheduled.nextDeadlineMs;
        arrowTimer = window.setTimeout(() => {
          arrowTimer = undefined;
          const activeKey = heldArrows[heldArrows.length - 1];
          if (activeKey !== key || document.hidden || engineRef.current !== eng || coopStateRef.current ||
              eng.state.status !== 'playing' || eng.state.currentDepth !== depth || gameplayBlocked(eng) ||
              photoModeRef.current || targetModeRef.current || autoWalkTimerRef.current !== null || exploringRef.current ||
              document.activeElement?.closest('input, textarea, select, [contenteditable="true"]')) {
            releaseArrow();
            return;
          }
          rendererRef.current?.setHeroContinuousWalk(true);
          tick();
        }, scheduled.delayMs);
      };
      const tick = () => {
        rendererRef.current?.poke();
        const cadence = arrowCadenceMs();
        nextStepDeadline = performance.now() + cadence;
        const turn = eng.state.turn;
        const { x, y } = eng.state.hero;
        stepRef.current(eng, dx, dy);
        stepsTaken++;
        if (eng.state.turn === turn && eng.state.hero.x === x && eng.state.hero.y === y) {
          releaseArrow();
          return;
        }
        if (stepsTaken >= 2) rendererRef.current?.setHeroContinuousWalk(true);
        scheduleNext();
      };
      if (immediate) tick();
      else {
        nextStepDeadline = performance.now() + arrowCadenceMs();
        rendererRef.current?.setHeroContinuousWalk(true);
        scheduleNext();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const idx = heldArrows.indexOf(e.key);
      if (idx < 0) return;
      const wasActive = idx === heldArrows.length - 1;
      heldArrows.splice(idx, 1);
      if (heldArrows.length === 0) {
        releaseArrow();
        return;
      }
      if (wasActive) {
        clearArrowTimer();
        const eng = engineRef.current;
        const nextKey = heldArrows[heldArrows.length - 1];
        const nextStep = eng ? moveForKey(nextKey, prefsRef.current.keyBindings) : null;
        if (eng && nextStep && !coopStateRef.current && eng.state.status === 'playing' && !gameplayBlocked(eng)) {
          startHeldWalk(nextKey, eng, nextStep, false);
        } else {
          releaseArrow();
        }
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.repeat && !e.key.startsWith('Arrow')) releaseArrow();
      if (e.defaultPrevented || (e.target instanceof Element && e.target.closest('.tw-map-full'))) return;
      // typing goes to the field, but Escape still closes the window around it
      if (e.key !== 'Escape' && (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        return;
      }
      // Let focused controls handle their own keyboard activation without also taking a game turn.
      if ((e.key === ' ' || e.key === 'Enter') && e.target instanceof Element && e.target.closest('button, a[href], [role="button"], [contenteditable="true"]')) return;
      if (e.key === 'Escape' && titleOpen) { // over the title there is no game to pause, only a window to close
        const esc = resolveEscapeAction({
          titleOpen: true, photoMode: false, abandonAsk: Boolean(abandonAskRef.current),
          sandboxOpen: sandboxOpenRef.current, replayOpen: replayOpenRef.current,
          modal, chasmPrompt: false, tipOpen: false, ctxTip: false, targetMode: null, mapOpen: false, menuOpen: false,
        });
        if (esc === 'closeAbandonAsk') setAbandonAsk(null);
        else if (esc === 'closeSandbox') setSandboxOpen(false);
        else if (esc === 'closeReplay') setReplayOpen(false);
        else setModal('none');
        return;
      }
      const eng = engineRef.current;
      // still restoring the saved run: a key now would take a turn on the placeholder run (and block the restore)
      if (!eng || !readyRef.current) return;

      if (photoModeRef.current && e.key !== 'Escape') return;
      // while Explore walks, a key only stops it: nobody meant the step it would also have taken
      if (exploringRef.current && !['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) {
        e.preventDefault();
        stopAutoWalk();
        return;
      }
      if (e.key === 'Escape') {
        // Close the top window before any HUD hints or controls that it hides.
        stopAutoWalk();
        const esc = resolveEscapeAction({
          titleOpen: false,
          photoMode: photoModeRef.current,
          abandonAsk: Boolean(abandonAskRef.current),
          sandboxOpen: sandboxOpenRef.current,
          replayOpen: replayOpenRef.current,
          modal,
          chasmPrompt: chasmPromptRef.current,
          tipOpen: tipOpenRef.current,
          ctxTip: Boolean(ctxTipRef.current),
          targetMode: targetModeRef.current,
          mapOpen: mapOpenRef.current,
          menuOpen: menuOpenRef.current,
        });
        if (esc === 'exitPhotoMode') setPhotoModeOn(false);
        else if (esc === 'closeAbandonAsk') setAbandonAsk(null);
        else if (esc === 'closeSandbox') setSandboxOpen(false);
        else if (esc === 'closeReplay') setReplayOpen(false);
        else if (esc === 'closeModal') setModal('none');
        else if (esc === 'closeChasmPrompt') setChasmPrompt(false);
        else if (esc === 'dismissTips') {
          setTipIndex(-1);
          try { localStorage.setItem('spd_tips_seen', '1'); } catch {}
        } else if (esc === 'closeCtxTip') setCtxTip(null);
        else if (esc === 'cancelTargetMode') setTargetMode(null);
        else if (esc === 'closeMap') setMapOpen(false);
        else if (esc === 'closeMenu') setMenuOpen(false);
        else setModal('pause');
        return;
      }
      // the key that opened the bag closes it
      if (modal === 'inventory' && !e.repeat && !e.ctrlKey && !e.metaKey && actionForKey(e.key, prefsRef.current.keyBindings) === 'inventory') {
        e.preventDefault();
        setModal('none');
        return;
      }
      if (gameplayBlocked(eng)) return;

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
      if (action === 'zoomIn' || action === 'zoomOut') {
        if (e.ctrlKey || e.metaKey) return; // the browser's own zoom
        e.preventDefault();
        rendererRef.current?.zoomStep(action === 'zoomIn');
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
      if (action === 'recenter' || action === 'wholeRoom') {
        if (action === 'recenter') rendererRef.current?.recenter();
        else rendererRef.current?.toggleRoomView();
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
            ? ownItem(eng.state.hero, qid)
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
                : isWearable(qItem) && !slotOf(eng.state.hero, qItem.id)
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
        const repeatInGame = e.key.startsWith('Arrow') && !coopStateRef.current && !targetModeRef.current &&
          !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
        // Browser auto-repeat has an OS-dependent pause followed by bursts faster than the walk animation.
        if (repeatInGame && e.repeat) return;
        if (stopAutoWalk()) return;
        if (aimStepRef.current(step[0], step[1])) return;
        rendererRef.current?.poke();
        if (repeatInGame) startHeldWalk(e.key, eng, step, true);
        else stepRef.current(eng, step[0], step[1]);
      } else if (action === 'wait') {
        e.preventDefault();
        stopAutoWalk();
        const atk = findWaitAttackStep(eng.state.hero, eng.getFloor());
        if (atk) dispatchCoopOrLocal({ type: 'move', dx: atk.dx, dy: atk.dy }, () => eng.moveOrAct(atk.dx, atk.dy));
        else dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
      } else if (action === 'weaponArt') {
        // #2776: the HUD button's own path (one target fires, several open aiming)
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const h = eng.state.hero;
        if (h.maxWeaponCharges > 0 && h.weaponCharges > 0) startWeaponArtRef.current(eng);
      } else if (action === 'throw') {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const h = eng.state.hero;
        const thrown = h.inventory.filter((i) => i.category === 'thrown');
        const pick = thrown.find((i) => h.quickslots.includes(i.id)) ?? thrown[0];
        if (pick) aimQuickslotRef.current(eng, 'throw', pick.id);
      } else if (action === 'quickThrow') {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const qt = eng.getQuickThrowOption();
        if (qt) {
          setTargetMode(null);
          dispatchCoopOrLocal({ type: 'throw_item', itemId: qt.item.id, tx: qt.enemy.x, ty: qt.enemy.y }, () => eng.throwItem(qt.item.id, qt.enemy.x, qt.enemy.y));
        } else {
          flashToast(eng.state.hero.inventory.some((i) => i.category === 'thrown') ? 'No foe in throwing range.' : 'You carry nothing to throw.');
        }
      } else if (action === 'healPotion') {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const heal = healPotionFor(eng.state.hero, (it) => eng.isItemIdentified(it));
        if ('item' in heal) dispatchCoopOrLocal({ type: 'use_item', itemId: heal.item.id }, () => eng.useItem(heal.item.id));
        else flashToast(heal.why);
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
        exploreRef.current(eng);
      } else if (action === 'kick') {
        e.preventDefault();
        startKick(eng);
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
        if (e.repeat) return;
        stopAutoWalk();
        if (!useHereRef.current(eng)) flashToast('Nothing to use here.');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseArrow);
    document.addEventListener('visibilitychange', releaseArrow);
    return () => {
      releaseArrow();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseArrow);
      document.removeEventListener('visibilitychange', releaseArrow);
    };
  }, [titleOpen, modal, pingMode, orderMode, stopAutoWalk, syncAndSave]);

  // A HUD button clicked with a mouse or finger lets go of the keyboard, so Enter and Space go back to the hero instead of
  // pressing it again. Buttons reached with Tab (detail 0) keep their focus, and windows manage their own.
  useEffect(() => {
    const letGo = (e: MouseEvent) => {
      const btn = e.detail > 0 && e.target instanceof Element ? e.target.closest<HTMLElement>('button') : null;
      if (btn && rootRef.current?.contains(btn) && !btn.closest('.spd-modal-backdrop, [role="dialog"]')) btn.blur();
    };
    window.addEventListener('click', letGo);
    return () => window.removeEventListener('click', letGo);
  }, []);

  const tipPaceRef = useRef<TipPace | null>(null);
  // Contextual tips: after each turn, show the first unseen tip whose system just appeared (solo only)
  useEffect(() => {
    if (!prefs.contextTips) setCtxTip(null);
  }, [prefs.contextTips]);

  useEffect(() => {
    if (!ready || titleOpen || aiming || !prefs.contextTips || ctxTip || coopState || modal !== 'none' || tipOpenRef.current) return;
    const eng = engineRef.current;
    const st = eng?.state;
    if (!eng || !st) return;
    const next = nextContextTip(st, loadSeenContextTips(), tipPaceRef.current);
    // Combat guidance is relevant at the first threat; defer other tips until it is safe.
    if (next && !tipMayInterrupt(next.id) && eng.getVisibleEnemies().some((e) => !e.isAlly && e.aiState !== 'sleeping')) return;
    if (next) {
      markContextTipSeen(next.id);
      tipPaceRef.current = paceAfter(next.id, st, tipPaceRef.current);
      setCtxTip(next);
    }
  }, [tick, ready, aiming, prefs.contextTips, ctxTip, coopState, modal]);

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
  }, [prefs, muted, rendererGen, audioGen]);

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
    if (prefsRef.current.audioCues && audioRuntimeRef.current) aud.playNearbyAccessibilityCues(audioRuntimeRef.current.nearbyAudioCues(f, h, (x, y) => rendererRef.current?.screenPan(x, y) ?? 0));
  }, [tick, ready, audioGen]);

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
  const fightMusicRef = useRef(CALM_MUSIC);
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const fl = eng.getFloor();
    const h = eng.state.hero;
    const music = eng.state.status === 'playing' ? fightMusic(fl, fightMusicRef.current) : CALM_MUSIC;
    fightMusicRef.current = music;
    audioRef.current?.setCombatIntensityTier(music.tier);
    audioRef.current?.setGuardianTheme(music.guardian, music.stage);
    audioRef.current?.setThemeHint(coopStateRef.current?.match ? null : hintedGuardian(fl.depth, eng.state.config.maxDepth));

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

  // Play notes (playNotes.ts): time on each floor while someone is there, and offers opened and turned down. Solo only.
  const notingRef = useRef<() => boolean>(() => false);
  notingRef.current = () => Boolean(prefs.playNotes) && !coopStateRef.current && !soakRef.current && !testMap && !titleOpen;
  useEffect(() => {
    if (!prefs.playNotes) return;
    const step = 5000;
    let touched = Date.now();
    const touch = () => { touched = Date.now(); };
    const timer = window.setInterval(() => {
      const s = engineRef.current?.state;
      if (document.hidden || Date.now() - touched > IDLE_MS || s?.status !== 'playing' || !notingRef.current()) return;
      playNotes.time(s, step / 1000);
      playNotes.flush();
    }, step);
    const leave = () => playNotes.flush();
    for (const ev of ['pointerdown', 'keydown', 'wheel'] as const) window.addEventListener(ev, touch, { passive: true, capture: true });
    window.addEventListener('pagehide', leave);
    return () => {
      window.clearInterval(timer);
      for (const ev of ['pointerdown', 'keydown', 'wheel'] as const) window.removeEventListener(ev, touch, { capture: true });
      window.removeEventListener('pagehide', leave);
      leave();
    };
  }, [prefs.playNotes]);
  const offer = chasmPrompt ? 'chasm' : modal === 'shrine' || modal === 'meeting' || modal === 'challenge' || modal === 'quest' ? modal : null;
  useEffect(() => {
    if (!offer || !notingRef.current()) return;
    // taking an offer always says so in the log
    const last = () => { const s = engineRef.current?.state; return s ? `${s.turn}|${s.hero.gold}|${s.log[s.log.length - 1]?.text}` : ''; };
    const before = last();
    playNotes.count('promptsOpened');
    return () => { if (last() === before) playNotes.count('promptsClosed'); };
  }, [offer]);

  // Windows: focus the top one when it opens, keep Tab inside it, hand focus back when it closes
  // windows drawn from the run's state (relic, edge, preparation, Boss Rush, chasm) count too: read them off the page
  const [stateWindow, setStateWindow] = useState<string | null>(null);
  const lookForWindow = useCallback(() => setStateWindow(windowInWay(rootRef.current)), []);
  useEffect(lookForWindow);
  // a window that loads on first use arrives without this page drawing again
  useEffect(() => {
    if (!rootRef.current) return;
    const arrivals = new MutationObserver(lookForWindow);
    arrivals.observe(rootRef.current, { childList: true, subtree: true });
    return () => arrivals.disconnect();
  }, [lookForWindow]);
  // a tip is a note beside the game, not a window: it takes focus only for a gamepad, which can reach it no other way
  const [padActive, setPadActive] = useState(false);
  const padActiveRef = useRef(false);
  const windowOpen = modal !== 'none' || !!abandonAsk || (padActive && !aiming && !!ctxTip) || !!stateWindow;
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
      if (top && !isTip(top)) handleModalKeyNav(top, e);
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
      const inWindow = !!top && (top.classList.contains('spd-modal') || top.classList.contains('spd-confirm') || isTip(top));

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
        stepRef.current(eng, dx, dy);
      } else if (tapped(0)) {
        if (aimConfirmRef.current()) return;
        stopAutoWalk();
        if (!useHereRef.current(eng)) dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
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
        exploreRef.current(eng);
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
      const log = logBoxRef.current;
      // folded, the log shows its last lines whole; asking for its height would make the page lay itself out every turn
      if (log && (log.classList.contains('spd-log-expanded') || log.classList.contains('spd-log-offer'))) log.scrollTop = log.scrollHeight;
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

  const asideMark = coopState || testMap ? null : readSlotMark(asideSlot(roomSlotKey));
  const markText = (m: { heroClass: string; floor: number; turn: number }) => `${HERO_CLASS_DEFS[m.heroClass as HeroClass]?.name ?? 'Hero'}, floor ${m.floor}, turn ${m.turn}`;
  /** Put this run away and go on with `go`, which starts another. */
  const putAside = async (go: () => void) => {
    const e = engineRef.current;
    if (!e || swappingRef.current) return;
    swappingRef.current = true;
    stopAutoWalk();
    const ok = await setAside(roomSlotKey, e.exportState() as GameState);
    swappingRef.current = false;
    if (!ok) {
      setToastMsg({ text: 'There is no room to set this run aside. Nothing was changed.', tone: 'warn' });
      return;
    }
    keptAsideRef.current = true;
    go();
    setToastMsg({ text: 'Your other run is set aside. The main menu takes you back to it.', tone: 'warn' });
  };
  const backToAside = async () => {
    const e = engineRef.current;
    if (swappingRef.current) return;
    swappingRef.current = true;
    stopAutoWalk();
    await flushSave();
    savesOpenRef.current = false; // nothing may write between here and the page reading the slot again
    const st = e?.state;
    const ok = await bringBack(roomSlotKey, st && st.status === 'playing' && st.turn > 0 ? (e!.exportState() as GameState) : null);
    swappingRef.current = false;
    if (!ok) {
      savesOpenRef.current = true;
      setToastMsg({ text: 'That run could not be brought back. Nothing was changed.', tone: 'warn' });
      forceRefresh();
      return;
    }
    setShowEndModal(false);
    setSettlement(null);
    setModal('none');
    setTitleOpen(false);
    reportedFinishRef.current = false;
    rendererRef.current?.concludeMood(null);
    setOpenCount((n) => n + 1);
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
    const trial = newTrial ?? { practice: old?.practice, scenario: old?.scenario, mysteryConsumables: old?.mysteryConsumables, origin: old?.origin, aids: old?.aids };
    const side = isSideRun(trial);
    stopAutoWalk();
    if (engineRef.current && !coopStateRef.current && !testMap && !keptAsideRef.current) settleAbandoned(engineRef.current.state); // what it learnt is kept
    keptAsideRef.current = false;
    deleteGameSlot(roomSlotKey).catch(() => {});
    const chosenClass = newClass ?? engineRef.current?.state.hero.heroClass ?? heroClass;
    // a week's omens belong to its week: playing on afterwards is an ordinary run
    const chosenChallenges = challenges ?? (old && !rankedBoardForSeed(old.seed) ? old.challenges : undefined) ?? [];
    const chosenDiff = newDifficulty ?? engineRef.current?.state.config.difficulty ?? difficulty;
    const chosenAsc = newAscension ?? engineRef.current?.state.config.ascensionLevel ?? 0;
    const chosenDepth = newMaxDepth ?? engineRef.current?.state.config.maxDepth ?? maxDepth;
    const randomSeed = () => `${seed.split('-')[0]}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const setup: GameConfig = {
      seed: forcedSeed ?? freshSeed(randomSeed, loadArchive().filter((r) => !r.party).map((r) => r.seed), runDepth(chosenDepth)),
      ...madeNow(),
      runId: newRunId(),
      entry: forcedSeed && !/^(DAILY|WEEKLY)-/.test(forcedSeed) ? 'seeded' : 'random',
      knowsGenre: (forcedSeed ? trial.knowsGenre ?? (forcedSeed === old?.seed ? old.knowsGenre : false) : prefsRef.current.knowsGenre) || undefined,
      difficulty: chosenDiff,
      heroClass: chosenClass,
      maxDepth: side || (newBossRush ?? old?.bossRush) ? 25 : trial.abyssalStart ? 999 : runDepth(chosenDepth),
      ...trial,
      ...(trial.abyssalStart ? { endless: true, abyssalStart: true } : {}),
      challenges: chosenChallenges,
      ascensionLevel: chosenAsc,
      heroic: newHeroic ?? engineRef.current?.state.config.heroic ?? false,
      bossRush: newBossRush ?? engineRef.current?.state.config.bossRush ?? false,
      // round 2 Hearth: a typed-in or daily seed is shared, so it gets the base pools
      ...hearthConfig(chosenClass, Boolean(forcedSeed) || side),
    };
    if (side) setup.origin = undefined;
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

  /** Exactly the run a code, a bookmark or a record describes. The seed was chosen, so it pays no embers or Ascension. */
  const startSetup = (s: RunSetup, cls?: HeroClass) =>
    handleRestart(s.heroClass ?? cls ?? 'warrior', s.challenges, s.seed, s.difficulty, s.ascension, s.maxDepth, s.heroic, s.bossRush, { origin: s.origin, mysteryConsumables: s.mystery || undefined, knowsGenre: Boolean(s.knowsGenre) });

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
  const newSoakRun = (
    run: SoakRun,
    makeBotSteps: typeof import('../sim/balanceBot').botGameSteps
  ) => {
    const cls = run.saved.engine.state.hero.heroClass;
    const seed = `SOAK-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const e = new GameEngine({ seed, difficulty: 'normal', heroClass: cls, maxDepth: 25 });
    e.debugGodMode = true;
    e.confirmDangers = false;
    run.engine = e;
    run.steps = makeBotSteps(seed, cls, 'normal', { engine: e, maxDepth: 25, maxTurns: 1e9, floorTurns: 400 });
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
    void import('../sim/balanceBot').then(({ botGameSteps }) => {
      if (soakRef.current || coopStateRef.current || engineRef.current !== saved || saved.state.status !== 'playing') return;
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
      newSoakRun(run, botGameSteps);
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
        if (!st || st.done || run.engine.state.status !== 'playing' || run.engine.state.currentDepth >= 24) newSoakRun(run, botGameSteps);
      }, 150);
    });
  };

  const eng = engineRef.current;
  const state = eng?.state;
  const hero = state?.hero;
  const kicks = eng ? getKickChoices(eng, coopState) : [];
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
  const swapFinds = eng && ready && state?.status === 'playing' && !targetMode
    ? eng.groundItemsHere().filter((it) => takesSlot(it) && !canFit(eng.state.hero, it) && !leftBehindRef.current.has(it.id))
    : [];
  const swapKey = swapFinds.map((f) => f.id).join(',');
  // a Rare or better piece just picked up; what comes in through a window has been looked at already
  const find = useFindCard(eng && ready ? eng : null, titleOpen || modal !== 'none' || spectating || prefs.findCards === false);
  const inFight = Boolean(find.item && eng?.getVisibleEnemies().some((en) => !en.isAlly && en.aiState !== 'sleeping'));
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
      ...wornItems(hero),
      ...hero.inventory,
    ].filter((i): i is NonNullable<typeof i> => Boolean(i));
    if (pool.length === 0) return null;
    return pool.sort((a, b) => (b.level * 100 + (b.tier ?? 0) * 40 + b.value) - (a.level * 100 + (a.tier ?? 0) * 40 + a.value))[0];
  })();

  const isDevDebug = isDebugHost();

  const FIRST_FLOOR_TIPS: readonly { title: string; body: string }[] = [
    typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
      ? { title: 'Finding your way', body: 'Tap a floor tile to walk to it. Explore walks on by itself until there is something to see, decide or fight. Tap to stop it.' }
      : { title: 'Finding your way', body: 'Click a floor tile, or use WASD or the arrow keys. X explores by itself until there is something to see, decide or fight. Any key stops it.' },
  ];

  // A tap on the dungeon that opens a window must not also press what appears under the finger (#2789).
  useEffect(() => (rootRef.current ? guardGhostClicks(rootRef.current) : undefined), []);

  // While Explore walks, a tap anywhere only stops it: neither the tile nor the button under the finger is used.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onDown = () => {
      swallowTapRef.current = exploringRef.current;
      if (exploringRef.current) stopAutoWalk();
    };
    const onClick = (e: MouseEvent) => {
      if (!swallowTapRef.current || e.detail === 0) return;
      e.stopPropagation();
      e.preventDefault();
    };
    root.addEventListener('pointerdown', onDown, true);
    root.addEventListener('click', onClick, true);
    return () => {
      root.removeEventListener('pointerdown', onDown, true);
      root.removeEventListener('click', onClick, true);
    };
  }, [stopAutoWalk]);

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
  const mapShown = compactHud ? mapOpen : !hudLayout.mapHidden;
  const changeHudLayout = (next: HudLayoutPrefs) => { saveHudLayout(next); setHudLayout(next); };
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

  // The dock's optional buttons; the same list fills the Menu with whatever the player has put away (hudLayout.ts)
  const relicKey = state?.hero.relicOffer?.length ? `${state.currentDepth}:${state.hero.relicOffer.join()}` : '';
  const edgeKey = state?.hero.edgeOffer ? `${state.currentDepth}:${state.hero.edgeOffer.itemId}:${state.hero.edgeOffer.options.join()}` : '';
  const blockingModal = hasBlockingModal({
    modal,
    titleOpen: Boolean(ready && titleOpen && !coopState),
    sandboxOpen,
    replayOpen,
    abandonAsk: Boolean(abandonAsk),
    chasmPrompt,
    lateRun: Boolean(ready && lateRun),
    showEndModal: Boolean(showEndModal && !coopState?.match),
    runStatus: state?.status,
    hasBoonOffer: Boolean(ready && !titleOpen && state?.status === 'playing' && !spectating && (state.boonOffer?.length ?? 0) > 0),
    hasRelicOffer: Boolean(state?.status === 'playing' && relicKey && putOff !== relicKey),
    hasPrepOffer: Boolean(state?.status === 'playing' && (!relicKey || putOff === relicKey) && !state.boonOffer?.length && !descent && state.hero.prepOffer),
    hasEdgeOffer: Boolean(state?.status === 'playing' && (!relicKey || putOff === relicKey) && edgeKey && putOffEdge !== edgeKey),
    hasRushDraft: Boolean(
      state?.status === 'playing' &&
        ((!coopState && (state.rush?.draft.length ?? 0) > 0) ||
          (coopState?.rush &&
            ((coopState.rush.drafts[coopClientRef.current?.playerId ?? '']?.length ?? 0) > 0 ||
              coopState.heroOrder.some((id) => (coopState.rush!.drafts[id]?.length ?? 0) > 0 && !coopState.heroes[id]?.dead))))
    ),
    hasLevelUpOffer: Boolean(!levelUpDismissed && (hero?.pendingLevelUpChoices?.length ?? 0) > 0 && state?.status === 'playing'),
    hasCrownOffer: Boolean(!coopState && state?.status === 'playing' && state.hasAmulet && !state.ascending),
    hasMatchResults: Boolean(coopState?.match && coopState.match.winnerTeam !== null && !matchResultsClosed),
    hasDescent: Boolean(descent),
    hasCacheOffer: Boolean(state?.status === 'playing' && (hero?.abyssalCacheOffer?.length ?? 0) > 0),
    hasReturnCard: Boolean(ready && backAfter && state?.status === 'playing' && !titleOpen),
  });
  useEffect(() => {
    rendererRef.current?.setModalPaused(blockingModal);
  }, [blockingModal, rendererGen]);
  // the most oil one rest can take, so the price is known before it is paid
  const recap = state && hero ? turnRecap(state.runStats?.recentHarm, state.turn, hero.maxHp) : undefined;
  const restTurns = hero ? torchTurnsLeft(hero) : null;
  const restOil = hero && restTurns ? Math.round((Math.min(80, restTurns) * (heroFuel / restTurns) * 100) / TORCH_MAX) : 0;
  const restTo = !hero || !eng ? 0 : coopState ? (coopState.match || coopState.settings.bossRush ? hero.maxHp : restLine(eng.getFloor(), hero, coopState.settings.difficulty)) : eng.restsTo();
  // what one press of Explore would do now: the full walk, a few careful steps with no light, or the way down
  const exploreFace = !eng || !hero || !floor ? { label: 'Explore', title: '' }
    : !canSeeToExplore(floor, hero, coopState ? Object.values(coopState.heroes).filter((h) => h.id !== hero.id && !h.dead) : [])
      ? { label: 'Feel ahead', title: 'No light: feel the way a few steps at a time. A flame brings the full Explore back (X)' }
      : exploredDepth === state?.currentDepth
        ? { label: 'To the stairs', title: 'Walk to the stairs down, without taking them (X)' }
        : { label: 'Explore', title: 'Walk on until there is something to see, decide or fight (X)' };
  const dockActions: { id: DockAction; label: string; name?: string; icon: UiIconName; key: string; title: string; on?: boolean; why?: string; run: () => void }[] = eng && hero && state ? [
    {
      id: 'wait', label: 'Wait', icon: 'wait', key: '␣', title: 'Attack a foe beside you, or wait a turn (Space)',
      run: () => {
        const atk = findWaitAttackStep(eng.state.hero, eng.getFloor());
        if (atk) dispatchCoopOrLocal({ type: 'move', dx: atk.dx, dy: atk.dy }, () => eng.moveOrAct(atk.dx, atk.dy));
        else dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
      },
    },
    { id: 'search', label: 'Search', icon: 'search', key: 'F', title: 'Look for secret doors, traps and mimics (F)', run: () => { dispatchCoopOrLocal({ type: 'search' }, () => eng.searchArea()); } },
    { id: 'sneak', label: 'Sneak', name: hero.sneaking ? 'Sneaking' : undefined, icon: 'sneak', key: 'Z', title: 'Walk without a sound (Z)', on: hero.sneaking ?? false, run: () => { void dispatchCoopOrLocal({ type: 'sneak' }, () => eng.toggleSneak()); } },
    {
      id: 'explore', label: exploreFace.label, icon: 'explore', key: 'X', title: exploreFace.title,
      run: () => exploreRef.current(eng),
    },
    ...(!coopState ? [{
      id: 'flare' as const, label: 'Flare', icon: 'torch' as const, key: '', title: 'Toss a burning flare: lights a spot for 8 turns, draws some foes and scatters others (30 oil)',
      on: targetMode?.kind === 'flare', why: heroFuel < FLARE_OIL_COST ? `A flare takes ${FLARE_OIL_COST} oil; the torch holds ${Math.round(heroFuel)}.` : undefined,
      run: () => setTargetMode((m) => (m?.kind === 'flare' ? null : { kind: 'flare' })),
    }] : []),
    {
      id: 'rest', label: 'Rest', icon: 'heart', key: 'R', title: `Rest until ${restTo < hero.maxHp ? `${restTo} health (more beside a lit sconce or hearth)` : 'healed'} or disturbed, up to 80 turns${restOil ? `. About ${restOil}% of a full torch at most` : ''} (R)`,
      run: () => {
        if (coopState) void coopRest();
        else {
          eng.restUntilHealed();
          syncAndSave();
        }
      },
    },
  ] : [];

  return (
    <div
      ref={rootRef}
      className={`spd-root ${photoMode ? 'spd-photo' : ''} ${prefs.reduceMotion ? 'spd-reduce-motion' : ''} ${prefs.largeText ? 'spd-large-text' : ''} ${compactHud ? 'spd-compact' : ''} ${hudLayout.actionBarMode === 'compact' ? 'spd-hud-compact' : ''} ${hudLayout.logCollapsed ? 'spd-log-collapsed' : ''} ${mapOpen ? 'spd-map-open' : ''} ${activeBoss && state?.status === 'playing' ? 'spd-has-boss' : ''} ${activeBoss?.stageWard ? 'spd-boss-warded' : ''} ${activeBoss?.windup ? 'spd-boss-winding' : ''} ${spectating ? 'spd-spectating' : ''} ${hudLayout.dockSide === 'left' ? 'tw-dock-left' : ''}`}
      style={{
        ['--spd-ui-scale' as string]: `${(prefs.uiScale || 100) / 100}`,
        ['--spd-hud-zoom' as string]: `${hudZoom}`,
      }}
      data-session-ready={ready ? 'true' : 'false'}
      data-blocking-modal={blockingModal ? 'true' : 'false'}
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
          {hold ? (
            <Hold
              state={hold}
              onUseHere={() => {
                if (hold.kind === 'lost') {
                  takeAtOnceRef.current = true;
                  setOpenCount((n) => n + 1);
                } else takeTabRef.current?.();
              }}
              onRetry={() => setOpenCount((n) => n + 1)}
              onWithout={() => {
                setHold(null);
                if (hold.kind === 'slow') setSoloHydrated(true);
                else takeTabRef.current?.();
              }}
            />
          ) : <span className="spd-resume-veil-text">Returning to the dungeon…</span>}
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
      {chapter && !bossBanner && !descent && !(state?.boonOffer?.length) && (
        <React.Suspense fallback={null}>
          <LazyChapterCard region={chapter.region} depth={chapter.depth} subtitle={chapter.subtitle} />
        </React.Suspense>
      )}
      {journalToast && state?.status === 'playing' && (
        <React.Suspense fallback={null}>
          <LazyJournalToast entry={journalToast} onOpen={() => { setJournalToast(null); setModal(inscription?.entry === journalToast ? 'inscriptionCodex' : 'journal'); }} />
        </React.Suspense>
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
      {Boolean(prefs.showPerf) && (
        <React.Suspense fallback={null}>
          <LazyPerfPanel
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
        </React.Suspense>
      )}
      {soakView && <React.Suspense fallback={null}><LazySoakChip view={soakView} onStop={() => stopSoak('stopped')} /></React.Suspense>}
      {coopState && state?.status === 'playing' && coopClientRef.current && (
        <React.Suspense fallback={null}>
          <LazyPartyAlerts alerts={coopState.alerts} myId={coopClientRef.current.playerId} />
        </React.Suspense>
      )}
      {viewDown && <ViewDownOverlay down={viewDown} onRetry={() => retryViewRef.current?.()} />}
      {toastMsg && state?.status === 'playing' && (
        <div role="status" className={`spd-toast spd-toast-${toastMsg.tone}`} style={toastMsg.kind === 'torch' && hoverInfo?.enemyHp !== undefined ? { top: 'auto', bottom: 120 } : undefined}>
          {plainLine(toastMsg.text)}
        </div>
      )}

      {/* Guided First Floor Tip Card (#2571) */}
      {(tipOpenRef.current = Boolean(ready && !aiming && !titleOpen && prefs.contextTips && !autoCoop?.spectator && state?.status === 'playing' && state.currentDepth === 1 && !state.boonOffer?.length && !descent && tipIndex >= 0 && tipIndex < FIRST_FLOOR_TIPS.length && modal === 'none' && !menuOpen && !mapOpen)) && (
        <div className="spd-tip-card" role="status" aria-label="Tip (Esc closes)">
          <div className="spd-tip-head">
            <strong>{FIRST_FLOOR_TIPS[tipIndex].title}</strong>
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
              {tipIndex + 1 >= FIRST_FLOOR_TIPS.length ? 'Got it' : 'Next'}
            </button>
            <button className="spd-btn" onClick={dismissTips}>Skip</button>
          </div>
        </div>
      )}

      {padActive && (windowOpen || tipOpenRef.current || aiming) && (
        <div className="spd-pad-hints" aria-hidden="true">
          <span><span className="spd-pad-glyph spd-pad-a">A</span>{aiming && !windowOpen ? 'Fire' : 'Select'}</span>
          <span><span className="spd-pad-glyph spd-pad-b">B</span>{aiming && !windowOpen ? 'Cancel' : 'Back'}</span>
          <span>{aiming && !windowOpen ? 'Aim' : 'Move'}</span>
        </div>
      )}
      {/* One-shot "first time you see X" tip (Phase 2 onboarding) */}
      {!aiming && prefs.contextTips && ctxTip && !coopState && !tipOpenRef.current && modal === 'none' && !menuOpen && !mapOpen && state?.status === 'playing' && (
        <div className="spd-tip-card spd-ctx-tip" role="status" aria-label={`${ctxTip.title} (Esc closes)`} data-testid="context-tip">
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
      <FloaterOverlay bus={floaterBusRef.current} />

      {/* HOVER / INSPECT TOOLTIP & COMPACT ENEMY TARGET BAR */}
      {hoverInfo && modal === 'none' && !targetMode && !pingMode && state?.status === 'playing' && (
        <InspectCard
          hoverInfo={hoverInfo}
          turnPreview={turnPreview}
          rootSize={rootSize}
          enemyDetailsOpen={enemyDetailsOpen}
          onToggleEnemyDetails={() => setEnemyDetailsOpen((v) => !v)}
          onDismiss={() => {
            setHoverInfo(null);
            setEnemyDetailsOpen(false);
          }}
          coopCombat={Boolean(coopState && coopState.turnMode === 'combat')}
          hasActiveBoss={Boolean(activeBoss)}
        />
      )}

      {(coopState || coopLobby) && (
      <React.Suspense fallback={null}>
      <LazyCoopBanners
        coopState={coopState}
        coopLobby={coopLobby}
        coopClient={coopClientRef.current}
        coopConnected={coopConnected}
        myCoopId={myCoopId}
        spectating={spectating}
        modal={modal}
        countdownSec={countdownSec}
        planCombatActions={planCombatActions}
        onTogglePlanCombat={() => setPlanCombatActions((value) => !value)}
        confirmingIntent={confirmingIntent}
        onConfirmCombatIntent={async () => {
          const current = coopStateRef.current;
          const client = coopClientRef.current;
          const intent = current && client ? current.intents[controlledHeroId(current, client.playerId)] : undefined;
          if (!current || !client || !intent || intent.confirmed) return;
          setConfirmingIntent(true);
          try {
            const result = await client.sendCommand(intent.command, {
              ...actingAs(current, client.playerId),
              confirm: true,
              expectedDepth: current.currentDepth,
              expectedTurnMode: 'combat',
              expectedTurnId: current.turnId,
            });
            if (!result.ok && result.error) {
              const text = `⚠️ ${result.error}`;
              setToastMsg({ text, tone: 'warn' });
              window.setTimeout(() => setToastMsg((cur) => (cur?.text === text ? null : cur)), 2600);
            }
          } finally {
            setConfirmingIntent(false);
          }
        }}
        orderMode={orderMode}
        onCancelOrderMode={() => setOrderMode(null)}
        pingMode={pingMode}
        onCancelPingMode={() => setPingMode(null)}
        matchResultsClosed={matchResultsClosed}
        onSetMatchResultsClosed={setMatchResultsClosed}
        autoCoop={Boolean(autoCoop)}
        gnRoom={gnRoom}
        afterMatchBusy={afterMatchBusy}
        onSetAfterMatchBusy={setAfterMatchBusy}
        onRematch={onRematch}
        onOpenRoomResults={onOpenRoomResults}
        onOpenCoopModal={() => setModal('coop')}
        onDispatchCoop={(cmd) => void dispatchCoopOrLocal(cmd, () => {})}
        onStartSpiritSpark={() => setTargetMode({ kind: 'spirit_spark' })}
        onToast={setToastMsg}
      />
      </React.Suspense>
      )}

      {targetMode && eng && (
        <AimBanner
          engine={eng} kind={targetMode.kind} under={hoverInfo}
          itemId={'itemId' in targetMode ? targetMode.itemId : undefined}
          kicks={kicks} onKick={(x, y) => handleTileClickRef.current(x, y)}
          onCancel={() => setTargetMode(null)}
        />
      )}

      {/* TOP HUD */}
      {eng && state && hero && floor && (
        <div ref={setHudTopEl} className="spd-hud-top">
          <div className="tw-hud-left">
            <HeroStatus
              engine={eng}
              hero={hero}
              stance={heroStance}
              fuel={heroFuel}
              torchTactics={torchTactics}
              seen={hero && floor ? seenRead(hero, revealedByLight(floor, hero)) : null}
              mind={mind}
              mindText={mindText}
              belly={bellyStage}
              lowHp={isLowHp}
              restTo={restTo}
              statusColor={(kind, fallback) => statusColor(prefs.colorVision ?? 'off', kind, fallback)}
              onSheet={() => setModal('hero')}
              onTorch={cycleTorch}
              onUse={spectating ? undefined : (it) => {
                stopAutoWalk();
                dispatchCoopOrLocal({ type: 'use_item', itemId: it.id }, () => eng.useItem(it.id));
              }}
              hungers={!coopState?.match}
              onExplain={(text, tone) => flashToast(text, tone, 4000)}
            />
              {/* Co-op Party Teammates + Loot Mode & Stairs Gathering Banner (#2561, #2577) */}
              {coopState && (
                <React.Suspense fallback={null}>
                <LazyCoopPartyPanel
                  coopState={coopState}
                  exitPos={floor?.exit}
                  mySeatId={mySeatId}
                  myCoopId={myCoopId}
                  myCoopHero={myCoopHero}
                  spectating={spectating}
                  partyInspectId={partyInspectId}
                  onToggleInspect={(id) => setPartyInspectId((current) => (current === id ? null : id))}
                  onShowMap={() => setMapOpen(true)}
                  onOpenTrade={() => setModal('trade')}
                  onLeadHero={leadHero}
                  isMate={isMate}
                />
                </React.Suspense>
              )}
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
              {state.ascending && <span style={{ color: 'var(--gold-hi)' }}><UiIcon name="spark" size={14} /> ASCENDING</span>}
              <span className="spd-hint-line">T{state.turn}</span>
            </div>
            {mapShown && <div className="spd-card spd-minimap-wrap" onClick={compactHud ? () => setMapOpen(false) : undefined}>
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
                version={`${coopState?.match?.flame ? `${coopState.match.flame.step}/${coopState.match.flame.next}/${coopState.match.flameView?.dark.length}:` : ''}${state?.turn}:${state?.currentDepth}:${hero.x},${hero.y}:${floor.tiles.length}:${floor.enemies.map((e) => `${e.x},${e.y}`).join(';')}:${coopState ? coopState.heroOrder.map((id) => `${coopState.heroes[id]?.x},${coopState.heroes[id]?.y}`).join(';') : ''}:${mapExploredKey(floor)}:${JSON.stringify(floor.mapNotes ?? [])}:${floor.questNpc ? `${floor.questNpc.accepted}${floor.questNpc.completed}${floor.questNpc.rewardClaimed}` : ''}`}
                onNavigate={(tx, ty) => handleTileClickRef.current(tx, ty)}
                onMapNote={coopState?.match ? undefined : (x, y, label) => { void dispatchCoopOrLocal({ type: 'map_note', x, y, label }, () => { if (setFloorMapNote(eng.getFloor(), x, y, label)) forceRefresh(); }); }}
                onFollowRoute={(path) => {
                  const current = engineRef.current?.state.hero;
                  const first = path[0];
                  if (!current || !first || Math.max(Math.abs(first.x - current.x), Math.abs(first.y - current.y)) !== 1) return;
                  startAutoWalkRef.current(path);
                }}
              />
            </div>}
            <div className="spd-cam-bar">
              <button
                className="spd-btn spd-map-toggle"
                title={mapShown ? 'Fold the map away' : 'Show the map'}
                aria-label="Map"
                aria-pressed={mapShown}
                aria-expanded={mapShown}
                onClick={() => {
                  if (compactHud) setMapOpen((v) => !v);
                  else changeHudLayout({ ...hudLayout, mapHidden: !hudLayout.mapHidden });
                }}
              >
                <UiIcon name="map" />
              </button>
              <button className="spd-btn spd-cam-rot" title="Rotate Left (Q)" aria-label="Rotate left" onClick={() => rendererRef.current?.rotateBy(-Math.PI / 2)}><UiIcon name="rotateLeft" /></button>
              <button className="spd-btn spd-cam-rot" title="Recenter Camera (C)" aria-label="Recenter camera" onClick={() => rendererRef.current?.recenter()}><UiIcon name="recenter" /></button>
              <button className="spd-btn spd-cam-rot" title="Show the whole room, or go back (M)" aria-label="Whole room" onClick={() => rendererRef.current?.toggleRoomView()}><UiIcon name="wholeRoom" /></button>
              <button className="spd-btn spd-cam-rot" title="Rotate Right (E)" aria-label="Rotate right" onClick={() => rendererRef.current?.rotateBy(Math.PI / 2)}><UiIcon name="rotateRight" /></button>
              <button
                className="spd-btn spd-cam-rot"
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
            {recap && !mobileLogOpen && !offerRows(state.log) && <div className="spd-log-line spd-log-danger" data-testid="turn-recap">{recap}</div>}
            {(mobileLogOpen ? foldRepeats(state.log) : offerRows(state.log) ?? collapsedRows(state.log, recap ? 2 : 3)).map((row) => (
              <div key={row.id} className={`spd-log-line spd-log-${row.tone}`}>
                {plainLine(row.text)}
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
                <React.Suspense fallback={null}>
                <LazySpectatorControls
                  state={coopState}
                  viewerId={myCoopId}
                  selectedId={watchedId}
                  onSelectHero={(id) => {
                    spectateTargetRef.current = id;
                    if (coopStateRef.current) applyCoopPacket({ state: coopStateRef.current, events: [] });
                  }}
                />
                </React.Suspense>
              )}
            </div>
          )}
          <div className="spd-controls">
            {/* Context-sensitive buttons */}
            <div className="spd-action-row spd-ctx-row" data-testid="ctx-row">
              {!spectating && !targetMode && relicKey && putOff === relicKey && (
                <button className="spd-btn spd-act spd-act-env" data-testid="relic-later" onClick={() => setPutOff('')}><UiIcon name="spark" size={14} /> Choose a relic</button>
              )}
              {!spectating && !targetMode && edgeKey && putOffEdge === edgeKey && (
                <button className="spd-btn spd-act spd-act-env" data-testid="edge-later" onClick={() => setPutOffEdge('')}><UiIcon name="spark" size={14} /> Choose an edge</button>
              )}
              {inscription?.seen && !spectating && hero.x === inscription.fx && hero.y === inscription.fy && !targetMode && (
                <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact data-testid="read-inscription"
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
                <React.Suspense fallback={null}>
                  <LazyTeamworkActions state={coopState} myId={myCoopId} send={(cmd) => void dispatchCoopOrLocal(cmd, () => {})} />
                </React.Suspense>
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
                        {' '}→ {d.boss ? 'Guardian' : m ? m.name : 'Plain'}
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
                <button className="spd-btn spd-btn-accent spd-quest-talk spd-act spd-act-env" data-interact title={`Talk to ${floor?.questNpc?.npcName ?? 'NPC'}`} onClick={() => setModal('quest')}>
                  <UiIcon name="chat" size={14} /> <span>Talk to {floor?.questNpc?.npcName ?? 'NPC'}</span>
                </button>
              )}
              {staff && (
                <ActButton kind="spell" icon="bolt" label="Staff" title="Cast from your staff" charges={{ n: staff.charges ?? 0, max: staff.maxCharges ?? 4 }}
                  why={getActionUnavailableReason({ charges: staff.charges ?? 0, maxCharges: staff.maxCharges ?? 4 })} onWhy={flashToast}
                  onClick={() => setTargetMode({ kind: 'zap', itemId: staff.id })} />
              )}
              {cloak && (
                <ActButton kind="spell" icon="sneak" label="Cloak" title="Vanish for a few turns" charges={{ n: cloak.charges ?? 0, max: cloak.maxCharges ?? 5 }}
                  why={getActionUnavailableReason({ charges: cloak.charges ?? 0, maxCharges: cloak.maxCharges ?? 5 })} onWhy={flashToast}
                  onClick={() => { dispatchCoopOrLocal({ type: 'activate_cloak' }, () => eng.activateCloak()); }} />
              )}
              {bow && (
                <button className="spd-btn spd-btn-accent spd-act spd-act-art" onClick={() => setTargetMode({ kind: 'zap', itemId: bow.id })}>
                  <UiIcon name="target" size={14} /> Thornwood Bow
                </button>
              )}
              {hero.maxWeaponCharges > 0 && (() => {
                const art = eng.getWeaponArtInfo();
                const floorNow = eng.getFloor();
                const legalFoes = weaponArtTargets(floorNow, hero, art.range, eng.getVisibleEnemies());
                const coopAllies = coopState && !coopState.match
                  ? Object.values(coopState.heroes).filter((h) => h.id !== hero.id && !h.dead && h.hp > 0)
                  : undefined;
                // a match has no Moments: there an art is worth the same every time
                const momentFoe = coopState?.match ? null : pickWeaponArtMomentTarget(floorNow, hero, art.range, legalFoes, {
                  isSurprise: (e) => willSurpriseAttack(floorNow, hero, e),
                  allies: coopAllies,
                });
                const momentReady = hero.weaponCharges > 0 && Boolean(momentFoe);
                return (
                  <ActButton kind="art" icon="sword" label={art.name}
                    note={momentReady ? '×1.8' : undefined}
                    title={`${art.name} (G): ${coopState?.match ? `in a match always ${Math.round(WEAPON_ART_MATCH_MULT[art.family] * 100)}% damage.` : art.summary}${momentFoe ? ` — Moment ready on ${momentFoe.name}!` : ''}`} keycap="G"
                    charges={{ n: hero.weaponCharges, max: hero.maxWeaponCharges }}
                    why={getActionUnavailableReason({ charges: hero.weaponCharges, maxCharges: hero.maxWeaponCharges })} onWhy={flashToast}
                    onClick={() => startWeaponArtRef.current(eng)} />
                );
              })()}
              {kicks.length > 0 && (
                <button
                  className="spd-btn spd-act spd-act-art"
                  title="Kick (K): shove an adjacent foe into walls, foes, traps, lava or chasms"
                  onClick={() => startKick(eng)}
                >
                  <UiIcon name="kick" /> Kick
                  <span className="spd-act-note">{kicks.length === 1 ? kicks[0].outcome.label : `${kicks.length} targets`}</span>
                  <kbd className="spd-keycap">K</kbd>
                </button>
              )}
              {!coopState?.match && !hasStatus(hero.statuses, 'braced') && (marksOnHero(eng.getFloor(), hero).length > 0 || eng.getVisibleEnemies().some((e) => !e.isAlly && e.aiState !== 'sleeping' && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) <= 3)) && (
                <button
                  className="spd-btn spd-act spd-act-art"
                  title={marksOnHero(eng.getFloor(), hero)[0]
                    ? `Brace (Y): ${marksOnHero(eng.getFloor(), hero)[0].name}'s marked blow is coming. Braced, you take 45% less${marksOnHero(eng.getFloor(), hero)[0].isBoss ? '' : ' and it is left open to your next strike'}`
                    : 'Brace (Y): spend a turn; the next blow from the front within 2 turns deals 45% less'}
                  onClick={() => void dispatchCoopOrLocal({ type: 'brace' }, () => eng.brace())}
                >
                  <UiIcon name="shield" /> Brace
                  {marksOnHero(eng.getFloor(), hero)[0] && <span className="spd-act-note">{marksOnHero(eng.getFloor(), hero)[0].isBoss ? '−45%' : '−45%, opens it'}</span>}
                  <kbd className="spd-keycap">Y</kbd>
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
                    data-interact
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
                const met = eng.getAdjacentMeeting();
                const def = met && meetingDef(met.id);
                return def && (
                  <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact data-testid="meeting-open" onClick={() => setModal('meeting')}>
                    {def.icon} {def.name}
                  </button>
                );
              })()}
              {(() => {
                const sh = eng.getAdjacentShrine();
                if (!sh) return null;
                const sm = SHRINE_META[sh.kind];
                return (
                  <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact onClick={() => setModal('shrine')}>
                    {sm.icon} {sm.name}
                    {!compactHud && <kbd className="spd-keycap">{keyLabel(keysFor('stairs', prefs.keyBindings)[0])}</kbd>}
                  </button>
                );
              })()}
              {tome && (
                <ActButton kind="spell" icon="spark" label="Ember Psalter" title="Read a verse from the psalter" charges={{ n: tome.charges ?? 0, max: tome.maxCharges ?? 5 }}
                  why={getActionUnavailableReason({ charges: tome.charges ?? 0, maxCharges: tome.maxCharges ?? 5 })} onWhy={flashToast}
                  onClick={() => setTargetMode({ kind: 'zap', itemId: tome.id })} />
              )}
              {eng.isNearAlchemyPot() && (
                <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact onClick={() => setModal('alchemy')}>
                  <UiIcon name="potion" size={14} /> Alchemy pot
                </button>
              )}
              {eng.isInShop() && (
                <button data-spd-shop className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact onClick={() => setModal('shop')}>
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
                const keg = kegShot(eng.getFloor(), hero);
                const missile = keg && missileFor(hero);
                if (!keg || !missile) return null;
                return (
                  <button
                    className="spd-btn spd-btn-accent spd-act spd-act-item"
                    title={`Throw ${missile.name} at the powder keg: about ${kegDamage(eng.getFloor().depth)} damage and fire to everything beside it`}
                    onClick={() => {
                      stopAutoWalk();
                      if (warnAboutMates(eng, { kind: 'throw', itemId: missile.id }, keg.x, keg.y)) return;
                      setTargetMode(null);
                      void dispatchCoopOrLocal({ type: 'throw_item', itemId: missile.id, tx: keg.x, ty: keg.y }, () => eng.throwItem(missile.id, keg.x, keg.y));
                    }}
                  >
                    <UiIcon name="target" size={16} /> Hit keg <span className="spd-act-note">{keg.foes === 1 ? '1 foe' : `${keg.foes} foes`}</span>
                  </button>
                );
              })()}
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
                    {!compactHud && <kbd className="spd-keycap">{keyLabel(keysFor('quickThrow', prefs.keyBindings)[0])}</kbd>}
                  </button>
                );
              })()}
            </div>

            {/* Unified Action & Quickslot Dock (#2583) */}
            <div className="spd-dock">
              <div className="spd-action-row tw-dock-main">
              <div className="tw-dock-utility">
                {(() => {
                  const used = slotsUsed(hero.inventory);
                  const cap = packCapacity(hero);
                  return (
                    <button data-spd-bag className={`spd-btn tw-tile tw-tile-bag ${used >= cap ? 'spd-bag-full' : ''}`} title={`Backpack · gear bag ${used}/${cap}`} aria-label={`Bag, ${used} of ${cap} slots used`} onClick={() => setModal('inventory')}>
                      <UiIcon name="bag" size={22} /><span className="spd-btn-label">Bag</span><span className="spd-bag-count">{used}/{cap}</span><kbd className="spd-keycap">{keyLabel(keysFor('inventory', prefs.keyBindings)[0])}</kbd>
                    </button>
                  );
                })()}
                <button className="spd-btn tw-tile" title="More actions" aria-label="Menu" aria-pressed={menuOpen} aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
                  <UiIcon name="menu" size={22} /><span className="spd-btn-label">Menu</span>
                </button>
              </div>
              <div className="tw-dock-actions" role="group" aria-label="Dungeon actions">
                {dockActions.filter((d) => !hudLayout.dockHidden.includes(d.id)).map((d) => (
                  <button key={d.id} className="spd-btn tw-tile" aria-label={d.label} aria-pressed={d.on} aria-disabled={d.why ? true : undefined} title={d.why ?? d.title} onClick={() => (d.why ? flashToast(d.why) : d.run())}>
                    <UiIcon name={d.icon} size={22} /><span className="spd-btn-label">{d.name ?? d.label}</span><kbd className="spd-keycap">{d.key}</kbd>
                  </button>
                ))}
              </div>
              {menuOpen && (
                <div className="spd-card spd-menu-popover" onClick={() => setMenuOpen(false)}>
                  {dockActions.filter((d) => hudLayout.dockHidden.includes(d.id) || d.id === 'rest').map((d) => (
                    <button key={d.id} className="spd-btn" aria-pressed={d.on} aria-disabled={d.why ? true : undefined} onClick={() => (d.why ? flashToast(d.why) : d.run())}>
                      <UiIcon name={d.icon} /> {d.id === 'rest' ? 'Rest' : d.name ?? d.label}
                    </button>
                  ))}
                  {!coopState && ((hero.maxWeaponCharges > 0 && hero.weaponCharges < hero.maxWeaponCharges) || (hero.maxShield > 0 && hero.shield < hero.maxShield) || (hero.tempoReadyAt ?? 0) > state.turn) && (
                    <button className="spd-btn" onClick={() => { eng.restUntilReady('any'); syncAndSave(); }}><UiIcon name="wait" /> Wait until ready</button>
                  )}
                  {compactHud && (
                    <div className="tw-menu-cam" role="group" aria-label="Camera">
                      <button className="spd-btn" aria-label="Rotate view left" onClick={() => rendererRef.current?.rotateBy(-Math.PI / 2)}><UiIcon name="rotateLeft" /></button>
                      <button className="spd-btn" aria-label="Recenter camera" onClick={() => rendererRef.current?.recenter()}><UiIcon name="recenter" /></button>
                      <button className="spd-btn" aria-label="Whole room" onClick={() => rendererRef.current?.toggleRoomView()}><UiIcon name="wholeRoom" /></button>
                      <button className="spd-btn" aria-label="Rotate view right" onClick={() => rendererRef.current?.rotateBy(Math.PI / 2)}><UiIcon name="rotateRight" /></button>
                      <button className="spd-btn" aria-label={muted ? 'Sound off' : 'Sound on'} onClick={() => { const next = !muted; setMuted(next); audioRef.current?.setSettings({ muted: next }); }}><UiIcon name={muted ? 'mute' : 'sound'} /></button>
                    </div>
                  )}
                  <button className="spd-btn" onClick={() => setModal('hero')}><UiIcon name={CLASS_ICON[classDef.id] ?? 'shield'} /> Character</button>
                  <button className="spd-btn" onClick={() => setModal('journal')}><UiIcon name="journal" /> Journal and bestiary</button>
                  <button className="spd-btn" onClick={() => { if (!coopConnected) connectCoop(); setModal('coop'); }}><UiIcon name="gather" /> {coopState ? `Party of ${coopState.heroOrder.length}` : 'Play together'}</button>
                  <button className="spd-btn" onClick={() => setPhotoModeOn(true)}><UiIcon name="photo" /> Photo mode</button>
                  <button className="spd-btn" onClick={() => setModal('settings')}><UiIcon name="settings" /> Settings</button>
                  {isDevDebug && <button className="spd-btn" onClick={() => setModal('debug')}><UiIcon name="debug" /> Debug tools</button>}
                  <button className="spd-btn" onClick={() => setModal('pause')}><UiIcon name="menu" /> More…</button>
                </div>
              )}
            </div>

            {/* Quickslots */}
            <div className="spd-action-row tw-dock-slots">
              {Array.from({ length: 4 }, (_, idx) => {
                const qid = hero.quickslots[idx];
                const it = qid
                  ? ownItem(hero, qid)
                  : null;
                if (!it) return (
                  <button
                    key={idx}
                    className="spd-btn tw-tile spd-quickslot spd-quickslot-empty"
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
                    className="spd-btn tw-tile spd-quickslot"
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
                            : isWearable(it) && !slotOf(hero, it.id)
                              ? { type: 'equip_item', itemId: it.id }
                              : { type: 'use_item', itemId: it.id },
                          () => eng.useItem(it.id)
                        );
                      }
                    }}
                  >
                    <span className="spd-qs-key">{idx + 1}</span>
                    <ItemIcon item={it} displayColor={dispColor} size={26} />
                    <span className="spd-qs-name">{dispName.replace(/^(?:Potion|Scroll|Wand|Flask|Ration|Ring) of (?:the )?/, '')}</span>
                    {it.quantity > 1 && <span className="spd-qs-count">×{it.quantity}</span>}
                    {it.maxCharges && it.templateId !== 'spirit_bow' && (
                      <span className="spd-qs-count spd-qs-charges">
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
                        <React.Suspense fallback={null}>
                        <LazyPartyOrdersPanel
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
                        </React.Suspense>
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
        <div className="tw-dpad" role="group" aria-label="Direction pad">
          {[
            [-1, -1, '↖'], [0, -1, '↑'], [1, -1, '↗'],
            [-1, 0, '←'], [0, 0, '·'], [1, 0, '→'],
            [-1, 1, '↙'], [0, 1, '↓'], [1, 1, '↘'],
          ].map(([dx, dy, lbl]) => (
            <button
              key={`${dx},${dy}`}
              className="spd-btn"
              onClick={() => {
                stopAutoWalk();
                stepRef.current(eng, dx as number, dy as number);
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      )}

      {/* MODALS */}
      {eng && modal === 'swap' && (
        <React.Suspense fallback={null}>
        <LazySwapModal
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
          onUseGround={(groundItemId, targetItemId) => {
            if (targetItemId) closeSwap(); // an upgrade may open a choice of its own; the chip offers the swap again
            void dispatchCoopOrLocal({ type: 'use_ground_item', groundItemId, targetItemId }, () => {
              eng.useGroundItem(groundItemId, targetItemId);
            });
            syncAndSave();
            forceRefresh();
          }}
          onSalvageGround={(groundItemId) => {
            void dispatchCoopOrLocal({ type: 'salvage_ground', groundItemId }, () => {
              eng.salvageGroundItem(groundItemId);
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
        </React.Suspense>
      )}
      {eng && modal === 'none' && ready && state?.status === 'playing' && !spectating && swapFinds.length > 0 && (
        <button className="spd-swap-chip" data-testid="swap-chip" onClick={() => setModal('swap')} aria-label={`Gear bag full: swap for ${eng.getDisplayName(swapFinds[0])}`}>
          <UiIcon name="bag" size={16} /> Swap for <b>{eng.getDisplayName(swapFinds[0])}</b>{swapFinds.length > 1 ? ` +${swapFinds.length - 1}` : ''}
        </button>
      )}
      {eng && find.item && modal === 'none' && ready && state?.status === 'playing' && !titleOpen && !spectating && !targetMode && !menuOpen && !mapOpen && !inFight && swapFinds.length === 0 && !descent && (
        <FindCard
          engine={eng}
          item={find.item}
          coop={Boolean(coopState)}
          onKeep={find.dismiss}
          onWear={() => {
            const itemId = find.item!.id;
            find.dismiss();
            void dispatchCoopOrLocal({ type: 'equip_item', itemId }, () => { eng.equipItem(itemId); });
            syncAndSave();
            forceRefresh();
          }}
          onSalvage={() => {
            const itemIds = [find.item!.id];
            find.dismiss();
            void dispatchCoopOrLocal({ type: 'salvage_items', itemIds }, () => { eng.salvageItems(itemIds); });
            syncAndSave();
            forceRefresh();
          }}
        />
      )}
      {ready && titleOpen && eng && state && !coopState && modal === 'none' && (
        <Title
          state={state}
          underWay={state.status === 'playing' && state.turn > 0}
          firstTime={!hasFinishedRun()}
          runs={loadLifetimeStats().runs}
          endings={Object.keys(loadProfile().endings).length}
          onBegin={() => {
            audioRef.current?.playUI();
            setTitleOpen(false);
          }}
          aside={asideMark ? { what: markText(asideMark), onBack: () => void backToAside() } : undefined}
          onNewRun={() => setModal('classSelect')}
          onJournal={() => {
            setJournalTab(undefined);
            setModal('journal');
          }}
          onRuns={() => {
            setJournalTab('history');
            setModal('journal');
          }}
          onSettings={() => setModal('settings')}
        />
      )}
      {ready && !titleOpen && eng && state?.status === 'playing' && !spectating && modal === 'none' && (state.boonOffer?.length ?? 0) > 0 && (
        <Sanctuary
          offer={state.boonOffer!}
          onSound={() => audioRef.current?.playUI()}
          onOpenSandbox={() => setSandboxOpen(true)}
          onChoose={(bid) => {
            audioRef.current?.playUI();
            recordJournalEntry('place_threshold');
            if (!fastAnim && !coopState) setDescent({ region: REGION_META[eng.getFloor().region].name, depth: state.currentDepth });
            void dispatchCoopOrLocal({ type: 'choose_boon', boonId: bid }, () => (bid ? eng.chooseStartBoon(bid) : eng.skipStartBoon()));
          }}
        />
      )}
      {(modal !== 'none' || testPanel || (showCoopDiagOverlay && Boolean(coopState)) || sandboxOpen || replayOpen || Boolean(abandonAsk) || chasmPrompt || Boolean(lateRun) || Boolean(descent) || Boolean(arrival) || Boolean(backAfter) || showEndModal || Boolean(coopState?.match && coopState.match.winnerTeam !== null) || Boolean(state && (state.status !== 'playing' || (hero?.relicOffer?.length ?? 0) > 0 || Boolean(hero?.prepOffer) || Boolean(hero?.edgeOffer) || (hero?.abyssalCacheOffer?.length ?? 0) > 0 || (hero?.pendingLevelUpChoices?.length ?? 0) > 0 || (state.rush?.draft.length ?? 0) > 0 || (state.hasAmulet && !state.ascending))) || Boolean(coopState?.rush)) && (
      <React.Suspense fallback={null}>
      <LazyPromptHost
        eng={eng}
        state={state}
        hero={hero}
        floor={floor}
        classDefName={classDef.name}
        ready={ready}
        modal={modal}
        setModal={setModal}
        setTargetMode={setTargetMode}
        coopState={coopState}
        coopLobby={coopLobby}
        coopClient={coopClientRef.current}
        coopServerUrl={coopServerUrl}
        setCoopServerUrl={setCoopServerUrl}
        coopConnected={coopConnected}
        autoCoopRoomCode={autoCoop?.roomCode}
        roomSlotKey={roomSlotKey}
        maxDepth={maxDepth}
        testMap={testMap}
        isDevDebug={isDevDebug}
        prefs={prefs}
        setPrefs={setPrefs}
        hudLayout={hudLayout}
        onHudLayoutChange={changeHudLayout}
        achievements={achievements}
        history={history}
        journalTab={journalTab}
        setJournalTab={setJournalTab}
        abandonAsk={abandonAsk}
        setAbandonAsk={setAbandonAsk}
        asideMark={asideMark}
        markText={markText}
        onPutAside={putAside}
        onBackToAside={backToAside}
        onConfirmAbandon={confirmAbandon}
        onRestart={handleRestart}
        onStartSetup={startSetup}
        titleOpen={titleOpen}
        setTitleOpen={setTitleOpen}
        onPlayUiSound={() => audioRef.current?.playUI()}
        descent={descent}
        onFinishDescent={finishDescent}
        arrival={arrival}
        lateRun={lateRun}
        backAfter={backAfter}
        setBackAfter={setBackAfter}
        relicKey={relicKey}
        putOff={putOff}
        setPutOff={setPutOff}
        edgeKey={edgeKey}
        putOffEdge={putOffEdge}
        setPutOffEdge={setPutOffEdge}
        levelUpDismissed={levelUpDismissed}
        setLevelUpDismissed={setLevelUpDismissed}
        stationId={stationId}
        onStepPastStation={(sid) => {
          if (!eng) return;
          const f = eng.getFloor();
          const at = f.stations?.find((s) => s.id === sid) ?? f.campfires?.find((c) => c.id === sid);
          if (!at) return;
          pastStationRef.current = true;
          void dispatchCoopOrLocal(
            { type: 'move', dx: at.x - eng.state.hero.x, dy: at.y - eng.state.hero.y },
            () => eng.stepPastStation(sid)
          );
          pastStationRef.current = false;
        }}
        challengeId={challengeId}
        sandboxOpen={sandboxOpen}
        setSandboxOpen={setSandboxOpen}
        replayOpen={replayOpen}
        setReplayOpen={setReplayOpen}
        replayFrames={replayFramesRef.current}
        partyInspectId={partyInspectId}
        isMate={isMate}
        testPanel={testPanel}
        setTestPanel={setTestPanel}
        testSpec={testSpec}
        setTestSpec={setTestSpec}
        testPlacement={testPlacement}
        setTestPlacement={setTestPlacement}
        coopDiag={coopNetDiagRef.current}
        showCoopDiagOverlay={showCoopDiagOverlay}
        setShowCoopDiagOverlay={setShowCoopDiagOverlay}
        onRequestCoopSync={requestCoopSync}
        chasmPrompt={chasmPrompt}
        setChasmPrompt={setChasmPrompt}
        showEndModal={showEndModal}
        setShowEndModal={setShowEndModal}
        settlement={settlement}
        bestItem={bestItem}
        onEndless={() => {
          if (!eng) return;
          eng.continueEndless();
          reportedFinishRef.current = false;
          setShowEndModal(false);
          setSettlement(null);
          rendererRef.current?.concludeMood(null);
          syncAndSave();
        }}
        onEndlessRush={() => {
          if (!eng) return;
          eng.continueEndlessRush();
          reportedFinishRef.current = false;
          setShowEndModal(false);
          setSettlement(null);
          rendererRef.current?.concludeMood(null);
          syncAndSave();
        }}
        onCoopEndless={() => {
          void dispatchCoopOrLocal({ type: 'continue_endless' }, () => {}).then((r) => {
            if (!r.ok) {
              setToastMsg({ text: r.error ?? 'The party could not go on.', tone: 'warn' });
              return;
            }
            reportedFinishRef.current = false;
            setShowEndModal(false);
            setSettlement(null);
            rendererRef.current?.concludeMood(null);
          });
        }}
        onOpenRoomResults={onOpenRoomResults}
        onToast={setToastMsg}
        onConnectCoop={connectCoop}
        onDispatchCoopOrLocal={dispatchCoopOrLocal}
        onSyncAndSave={syncAndSave}
        onForceRefresh={forceRefresh}
        onFlushSave={flushSave}
        onSetSavesOpen={(open) => {
          savesOpenRef.current = open;
        }}
        onTileClick={(x, y) => handleTileClickRef.current(x, y)}
        sanctuarySlot={null}
      />
      </React.Suspense>
      )}
    </div>
  );
};
