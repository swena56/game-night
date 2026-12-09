import type {
  DungeonFloor,
  EnemyKind,
  Hero,
  HeroClass,
  LogEntry,
  SchedulerEntry,
  SimEvent,
} from './types';

export type TurnMode = 'exploration' | 'combat';
export type LootMode = 'free_for_all' | 'round_robin' | 'shared_pool';
export type PingKind = 'danger' | 'loot' | 'gather' | 'help';

export interface CoopRoomSettings {
  seed: string;
  difficulty: 'normal' | 'hard';
  maxPlayers: number;       // 1..4
  maxDepth: number;         // 5 (Sewer campaign) or 25 (Full campaign)
  hardcore: boolean;        // false = downed + revive; true = permadeath
  lootMode: LootMode;
  turnTimerSec: number;     // 0 = disabled, otherwise e.g. 20s
  isPublic: boolean;
  roomName: string;
  /** Boss Rush for the party (#2589 item 6): the five bosses back to back, everyone drafts 1 of 3 before each. */
  bossRush?: boolean;
}

export type PlayerCommand =
  | { type: 'move'; dx: number; dy: number }
  | { type: 'wait' }
  | { type: 'search' }
  | { type: 'stairs' }
  | { type: 'use_item'; itemId: string; targetItemId?: string }
  | { type: 'equip_item'; itemId: string }
  | { type: 'unequip_slot'; slot: 'weapon' | 'armor' | 'ring' }
  | { type: 'drop_item'; itemId: string }
  | { type: 'throw_item'; itemId: string; tx: number; ty: number }
  | { type: 'zap_item'; itemId: string; tx: number; ty: number }
  | { type: 'activate_cloak' }
  | { type: 'duelist_ability'; tx: number; ty: number }
  | { type: 'drink_dew' }
  | { type: 'revive'; targetHeroId: string; itemId?: string }
  | { type: 'give_item'; targetHeroId: string; itemId: string }
  | { type: 'brew_recipe'; recipeId: string }
  | { type: 'buy_shop'; index: number }
  | { type: 'sell_item'; itemId: string }
  | { type: 'quest_npc'; rewardChoice?: 'weapon' | 'armor' }
  | { type: 'choose_subclass'; subclassId: Hero['subclass'] }
  | { type: 'spend_talent'; talentId: string }
  | { type: 'switch_class'; heroClass: HeroClass }
  /** Shove an adjacent foe one tile (#2589 item 6, co-op parity with solo Kick). */
  | { type: 'kick'; tx: number; ty: number }
  | { type: 'use_shrine'; shrineId: string }
  | { type: 'close_door' }
  | { type: 'sneak' }
  | { type: 'haggle' }
  | { type: 'imbue_staff'; itemId: string }
  | { type: 'choose_boon'; boonId: string }
  | { type: 'weapon_art'; tx: number; ty: number }
  /** Take one item from your Boss Rush draft (#2589 item 6). */
  | { type: 'rush_pick'; templateId: string }
  /** Phase 5: a tactical order to the party's bots (free action). `botId` narrows it to one bot. */
  | { type: 'party_order'; kind: PartyOrderKind; tx?: number; ty?: number; targetId?: string; botId?: string }
  /** Phase 5: withdraw the orders you gave. */
  | { type: 'cancel_orders' }
  /** Phase 5: change a bot's personality (any person in the party may). */
  | { type: 'bot_personality'; botId: string; personality: BotPersonality };

/** Phase 5 party orders. Bots weigh them as objectives, never as suicidal instructions. */
export type PartyOrderKind =
  | 'follow'
  | 'regroup'
  | 'hold'
  | 'explore'
  | 'attack'
  | 'retreat'
  | 'defend'
  | 'collect'
  | 'avoid'
  | 'stairs'
  | 'help';

export interface PartyOrder {
  id: string;
  kind: PartyOrderKind;
  issuerId: string;
  issuerName: string;
  /** Empty = every bot in the party. */
  botIds: string[];
  x?: number;
  y?: number;
  targetId?: string;
  depth: number;
  issuedTurn: number;
  expiresTurn: number;
}

/** Phase 5 behaviour personalities: change priorities only, never stats. */
export type BotPersonality = 'balanced' | 'aggressive' | 'cautious' | 'explorer' | 'scavenger' | 'guardian';

/** What each adventurer did for the expedition (phase 5 summaries). */
export interface HeroContribution {
  damageDealt: number;
  damagePrevented: number;
  healingGiven: number;
  alliesRescued: number;
  kills: number;
  bossDamage: number;
  roomsDiscovered: number;
  secretsFound: number;
  trapsFound: number;
  itemsShared: number;
  objectivesDone: number;
  timesDowned: number;
  floorsReached: number;
}

export interface ActionIntent {
  heroId: string;
  command: PlayerCommand;
  confirmed: boolean;
  label: string;
  targetX?: number;
  targetY?: number;
  submittedAt: number;
}

export type BotMode =
  | 'combat'
  | 'retreat'
  | 'rescue'
  | 'heal'
  | 'loot'
  | 'explore'
  | 'regroup'
  | 'stairs'
  | 'yield'
  | 'support'
  | 'order'
  | 'wait';

export interface BotObjective {
  kind:
    | 'enemy'
    | 'downed_ally'
    | 'ally_support'
    | 'item'
    | 'chest'
    | 'locked_door'
    | 'frontier'
    | 'regroup'
    | 'stairs'
    | 'hazard_escape'
    | 'yield'
    | 'search'
    | 'interact'
    | 'share'
    | 'guard'
    | 'order'
    | 'wait';
  x?: number;
  y?: number;
  targetId?: string;
  label: string;
}

export interface BotRuntimeState {
  mode: BotMode;
  objective: BotObjective | null;
  destination: { x: number; y: number } | null;
  recentPositions: { x: number; y: number }[];
  stuckCount: number;
  blacklistedTargets: string[];
  lastDecisionReason: string;
  lastCommandType?: PlayerCommand['type'];
  floorDepth: number;
  /** Phase 5 telemetry for the developer panel. */
  rejects?: number;
  pathFails?: number;
  /** Turn of the bot's last spoken line (requests, acknowledgements), to keep the log readable. */
  lastSayTurn?: number;
  /** Ids of orders already acknowledged, so a bot answers each once. */
  ackedOrders?: string[];
  /** The order the bot is acting on right now (shown on its party card). */
  orderId?: string;
  /** Guardian: the teammate it is looking after (kept until someone needs it clearly more). */
  wardId?: string;
  /** Turn of this AI's last decision (reservations from stale objectives are ignored). */
  lastTurn?: number;
  /** Tiles (y*width+x) this bot already searched for hidden doors on `searchedDepth`. */
  searched?: number[];
  searchedDepth?: number;
}

export interface DiagnosticLogEntry {
  seq: number;
  at: number;
  turnId: number;
  revision: number;
  category: 'command' | 'bot' | 'combat' | 'sync' | 'stairs' | 'connection';
  actorId?: string;
  message: string;
  accepted?: boolean;
  reason?: string;
}

export interface CoopHero extends Hero {
  playerId: string;
  playerName: string;
  color: string;
  downed: boolean;
  dead: boolean;
  bleedoutTurns: number;
  /** Starting boons on offer to this hero (empty/undefined once picked or skipped). */
  boonOffer?: string[];
  boon?: string;
  connected: boolean;
  readyForStairs: boolean;
  /** Which way down this hero voted for, by standing on it (#2589 item 6: perilous stairs in co-op). */
  stairsChoice?: 'calm' | 'perilous';
  isBot?: boolean;
  botState?: BotRuntimeState;
  /** Phase 5: a bot's behaviour personality. */
  personality?: BotPersonality;
  /** Phase 5 rescue rules: times downed on this floor (each down bleeds out faster; the fourth is fatal). */
  downsThisFloor?: number;
  /** Phase 5: a teammate part-way through a two-action revive. */
  reviveBy?: { heroId: string; progress: number };
}

export interface MapPing {
  id: string;
  senderId: string;
  senderName: string;
  kind: PingKind;
  x: number;
  y: number;
  depth: number;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

export interface CoopGameState {
  version: number;
  roomCode: string;
  settings: CoopRoomSettings;
  turnId: number;
  /** Monotonically increasing authoritative revision for out-of-order packet rejection & diagnostics. */
  stateRevision?: number;
  time: number;
  turnMode: TurnMode;
  combatDeadline: number | null;
  /** Heroes currently eligible to act in this tactical combat round. */
  eligibleHeroIds?: string[];
  currentDepth: number;
  floors: Record<number, DungeonFloor>;
  heroes: Record<string, CoopHero>;
  heroOrder: string[];
  visibleByHero: Record<string, number[]>; // tile indices visible to each hero
  intents: Record<string, ActionIntent>;   // heroId -> pending tactical action
  sharedGold: number;
  sharedKeys: Record<number, number>;      // depth -> iron keys
  lootRoundRobinIdx: number;
  scheduler: SchedulerEntry[];
  identifiedTemplates: string[];
  potionAliases: Record<string, { color: string; label: string }>;
  scrollAliases: Record<string, { rune: string; label: string }>;
  rngState: number;
  nextEntityId: number;
  log: LogEntry[];
  status: 'playing' | 'victory' | 'dead';
  hasAmulet?: boolean;
  ascending?: boolean;
  causeOfDeath: string;
  score: number;
  discoveredEnemies: EnemyKind[];
  /** Party Boss Rush (#2589 item 6): stage 0-4 and each hero's open draft (empty once picked). */
  rush?: { stage: number; drafts: Record<string, string[]> };
  /** Party floor bounty (shared with solo's bounty.ts, polish plan phase 5); pays into the shared purse. */
  bounty?: import('./types').FloorBounty | null;
  bountiesDone?: number;
  /** Pity timer: new floors since the last notable find was hidden. */
  pityDry?: number;
  /** Bounded diagnostic trace (only shown in developer diagnostic mode). */
  diagnostics?: DiagnosticLogEntry[];
  /** Phase 5: standing party orders (expire on completion, floor change, or after a while). */
  orders?: PartyOrder[];
  /** Phase 5: what each hero did for the party. */
  contributions?: Record<string, HeroContribution>;
  /** Phase 5: the party's shared objective on this floor (relic shards), if any. */
  partyObjective?: PartyObjective | null;
  /** Phase 5: cooperative alerts for the client (stairs found, ally in trouble); newest last, bounded. */
  alerts?: PartyAlert[];
  /** Phase 5: room ids seen per depth (for "rooms discovered" credit). */
  roomsSeen?: Record<number, number[]>;
  nextAlertId?: number;
  /** Phase 5 stalemate breaker: visible foes that ignored the party for many still rounds (no longer hold combat). */
  standoffIds?: string[];
}

export interface PartyObjective {
  kind: 'relics';
  depth: number;
  /** Shard positions still on the floor. */
  shards: { x: number; y: number; found: boolean }[];
  done: boolean;
  label: string;
}

export interface PartyAlert {
  id: number;
  turnId: number;
  kind: 'stairs' | 'danger' | 'downed' | 'help' | 'objective' | 'request' | 'order';
  text: string;
  x?: number;
  y?: number;
  heroId?: string;
}

export interface LobbyPlayer {
  playerId: string;
  name: string;
  heroClass: HeroClass;
  ready: boolean;
  connected: boolean;
  spectator: boolean;
  isHost: boolean;
  color: string;
  isBot?: boolean;
  personality?: BotPersonality;
}

export interface LobbyState {
  roomCode: string;
  phase: 'lobby' | 'playing' | 'over';
  settings: CoopRoomSettings;
  players: LobbyPlayer[];
  hasSavedCampaign: boolean;
}

export interface PublicRoomSummary {
  roomCode: string;
  roomName: string;
  phase: 'lobby' | 'playing' | 'over';
  playerCount: number;
  maxPlayers: number;
  maxDepth: number;
  difficulty: 'normal' | 'hard';
}

export interface ServerStatePacket {
  turnId: number;
  stateRevision?: number;
  state: CoopGameState;
  events: SimEvent[];
}
