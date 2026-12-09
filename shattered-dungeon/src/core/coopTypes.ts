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
  | { type: 'revive'; targetHeroId: string }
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
  | { type: 'rush_pick'; templateId: string };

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
