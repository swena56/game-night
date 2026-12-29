import type { WornSlot } from './equipment';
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
export type PingKind =
  | 'danger'
  | 'loot'
  | 'gather'
  | 'help'
  | 'stack_here'
  | 'pull_back'
  | 'need_oil'
  | 'chest_trap';

export const VALID_PING_KINDS: readonly PingKind[] = [
  'danger',
  'loot',
  'gather',
  'help',
  'stack_here',
  'pull_back',
  'need_oil',
  'chest_trap',
] as const;

export interface PingIntentMeta {
  kind: PingKind;
  icon: string;
  label: string;
  shortLabel: string;
  radialAngleDeg: number;
}

export const PING_INTENTS: Record<PingKind, PingIntentMeta> = {
  danger: { kind: 'danger', icon: '⚠️', label: 'Danger', shortLabel: 'Danger', radialAngleDeg: 0 },
  loot: { kind: 'loot', icon: '💎', label: 'Loot', shortLabel: 'Loot', radialAngleDeg: 45 },
  gather: { kind: 'gather', icon: '🚩', label: 'Gather', shortLabel: 'Gather', radialAngleDeg: 90 },
  help: { kind: 'help', icon: '🆘', label: 'Help', shortLabel: 'Help', radialAngleDeg: 135 },
  stack_here: { kind: 'stack_here', icon: '🎯', label: 'Stack here', shortLabel: 'Stack', radialAngleDeg: 180 },
  pull_back: { kind: 'pull_back', icon: '🛡️', label: 'Pull back', shortLabel: 'Pull back', radialAngleDeg: 225 },
  need_oil: { kind: 'need_oil', icon: '🕯️', label: 'Need oil', shortLabel: 'Need oil', radialAngleDeg: 270 },
  chest_trap: { kind: 'chest_trap', icon: '📦', label: 'Chest / Trap', shortLabel: 'Chest/Trap', radialAngleDeg: 315 },
};

export interface CoopRoomSettings {
  seed: string;
  /** Race to the Depths: every copy of the dungeon is scaled for this party size, so all teams face the same one. */
  scaleParty?: number;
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
  /** Endless Depths mode past Floor 25. */
  endless?: boolean;
  /** Endless Boss Rush past Stage 5. */
  endlessRush?: boolean;
  /** Round 2 Hearth: the host's unlocked pools (boons, relics, set pieces). Ignored in competitive modes. */
  unlocks?: { boons?: string[]; relics?: string[]; encounters?: string[] };
  /** Phase 6: game mode. Absent or 'coop' = the cooperative expedition (the default). */
  mode?: GameMode;
  /** Phase 6: competitive rules (ignored in co-op). */
  comp?: CompSettings;
}

/** Phase 6 game modes. */
export type GameMode = 'coop' | 'crucible' | 'race' | 'relic_rush' | 'hollow_hunt' | 'last_flame';

export type BotSkill = 'novice' | 'skilled' | 'veteran';

export interface CompSettings {
  /** Team layout: 'ffa' = everyone for themselves; 'teams' = split into `teamCount` teams in roster order. */
  layout: 'ffa' | 'teams';
  teamCount: number;
  /** Teammates can be hurt by your area effects (bolts that arc, piercing beams, fire you start). */
  friendlyFire: boolean;
  botSkill: BotSkill;
  /** Turns before the match is decided on points (0 = no limit). */
  matchTurns: number;
  /** Hollow Hunt / Race / Relic Rush: floors in the expedition (3-5). */
  floors: number;
  /** 'downed' = teammates may revive you; 'out' = eliminated at 0 HP. */
  revive: 'downed' | 'out';
  /** 'team' = spectators and the fallen see only their own team's view; 'open' = outsiders may see everything. */
  spectate: 'team' | 'open';
  /** Starting kit: 'class' = the class's start + a mode kit; 'even' = everyone the same weapon/armor tier. */
  kit: 'class' | 'even';
  /** Race to the Depths: 'first' = first party to clear wins; 'turns' = fewest turns to clear wins. */
  raceWin?: 'first' | 'turns';
}

export type PlayerCommand =
  | { type: 'move'; dx: number; dy: number }
  | { type: 'wait' }
  | { type: 'search' }
  | { type: 'stairs' }
  | { type: 'use_item'; itemId: string; targetItemId?: string }
  | { type: 'equip_item'; itemId: string; slot?: WornSlot }
  | { type: 'unequip_slot'; slot: WornSlot }
  | { type: 'drop_item'; itemId: string; cache?: boolean }
  | { type: 'throw_item'; itemId: string; tx: number; ty: number }
  | { type: 'zap_item'; itemId: string; tx: number; ty: number }
  | { type: 'activate_cloak' }
  | { type: 'duelist_ability'; tx: number; ty: number }
  | { type: 'drink_dew' }
  | { type: 'revive'; targetHeroId: string; itemId?: string }
  | { type: 'give_item'; targetHeroId: string; itemId: string; quantity?: number; quick?: boolean }
  /** Pin an item to quick slot `index` ('' clears it). Free. */
  | { type: 'set_quickslot'; index: number; itemId: string }
  /** #2631, #2636: ask a neighbour to trade places, or to take an item straight to hand. Free. */
  | { type: 'party_ask'; kind: 'swap' | 'hand'; targetHeroId: string; itemId?: string }
  | { type: 'party_answer'; targetHeroId: string; yes: boolean }
  /** #2632: spend your turn to give a friend theirs again, once per fight. */
  | { type: 'hand_turn'; targetHeroId: string }
  /** #2633: get ready at a shut door. */
  | { type: 'breach'; x: number; y: number }
  | { type: 'brew_recipe'; recipeId: string }
  /** `itemId` guards against a stale list; `tradeInId` sells a carried item in the same step. */
  | { type: 'buy_shop'; index: number; itemId?: string; tradeInId?: string }
  /** Economy overhaul: pay the merchant for a service at the quoted price. */
  | { type: 'shop_service'; service: import('./economy').ServiceId; itemId?: string; enchant?: string; price: number }
  | { type: 'sell_item'; itemId: string }
  /** Inventory overhaul (merchant.ts / inventoryRules.ts): whole stacks, all or nothing. */
  | { type: 'sell_items'; itemIds: string[]; bulk?: boolean }
  | { type: 'buyback'; itemId: string }
  | { type: 'salvage_items'; itemIds: string[] }
  | { type: 'item_mark'; itemId: string; mark: 'junk' | 'locked' | 'favorite'; on: boolean }
  | { type: 'attune_wand'; itemId: string }
  | { type: 'auto_salvage'; rules: import('./inventoryRules').AutoSalvageRules }
  | { type: 'auto_pickup'; rules: import('./inventoryRules').AutoPickupConfig }
  | { type: 'salvage_ground'; groundItemId: string }
  | { type: 'swap_ground'; groundItemId: string; dropItemId: string; mode?: 'drop' | 'salvage' }
  | { type: 'pickup_ground'; groundItemId?: string }
  | { type: 'use_ground_item'; groundItemId: string; targetItemId?: string }
  | { type: 'quest_npc'; rewardChoice?: 'weapon' | 'armor' }
  | { type: 'choose_subclass'; subclassId: Hero['subclass'] }
  | { type: 'spend_talent'; talentId: string }
  | { type: 'pin_talent'; talentId?: string }
  | { type: 'choose_expedition_upgrade'; choice: 'light' | 'shield' }
  | { type: 'switch_class'; heroClass: HeroClass }
  | { type: 'choose_aids'; aids: import('./aids').AidId[] }
  /** Shove an adjacent foe one tile (#2589 item 6, co-op parity with solo Kick). */
  | { type: 'kick'; tx: number; ty: number }
  | { type: 'meeting'; choice: string }
  | { type: 'use_shrine'; shrineId: string; grand?: boolean }
  /** Work a forge station beside you, or take a campfire trader's offer (the client asks first). */
  | { type: 'use_station'; stationId: string }
  | { type: 'close_door' }
  /** #2599: ease a shut door ajar, or push an ajar one to. */
  | { type: 'crack_door'; x: number; y: number }
  /** #2593: set your feet toward the nearest foe. */
  | { type: 'brace' }
  /** #2603, #2604: answer your own preparation offer ('' turns it down). Free. */
  | { type: 'choose_prep'; choice: string }
  | { type: 'map_note'; x: number; y: number; label: string }
  | { type: 'sneak' }
  | { type: 'haggle' }
  | { type: 'imbue_staff'; itemId: string }
  /** Hunger: render one food into lamp oil instead of eating it. */
  | { type: 'render_food'; itemId: string }
  | { type: 'choose_boon'; boonId: string }
  /** Round 2: take a relic on offer after a boss ('' takes none); replaceId gives up a held one when full. */
  | { type: 'choose_relic'; relicId: string; replaceId?: string }
  /** Take one thing from the Abyssal Cache a kept contract opened for this hero. */
  | { type: 'choose_cache'; cacheId: import('./types').AbyssalCacheOptionId }
  /** Round 2: pick an upgrade edge for the item that reached +2/+4. */
  | { type: 'choose_edge'; itemId: string; edge: string }
  | { type: 'weapon_art'; tx: number; ty: number }
  /** Take one item from your Boss Rush draft (#2589 item 6). */
  | { type: 'rush_pick'; templateId: string }
  /** Phase 5: a tactical order to the party's bots (free action). `botId` narrows it to one bot. */
  | { type: 'party_order'; kind: PartyOrderKind; tx?: number; ty?: number; targetId?: string; botId?: string }
  /** Phase 5: withdraw the orders you gave. */
  | { type: 'cancel_orders' }
  /** Phase 5: change a bot's personality (any person in the party may). */
  | { type: 'bot_personality'; botId: string; personality: BotPersonality }
  /** Phase 6: light or douse your torch (free action). */
  | { type: 'torch'; lit: boolean }
  /** Gameplay depth phase 2 (PvE): how brightly your torch burns (free action). */
  | { type: 'torch_stance'; stance: 'bright' | 'low' | 'doused' }
  /** Downed teammate utility: shield an adjacent ally or reveal a 2-tile zone for 3 turns (3-turn cooldown). */
  | { type: 'spirit_spark'; tx: number; ty: number }
  /** Continue a victorious 25F expedition or Boss Rush into Endless Depths. */
  | { type: 'continue_endless' }
  /** Phase 6: step onto an extraction point and leave the dungeon with what you carry. */
  | { type: 'extract' };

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
  /** #82/#89: Combo assists & support setups triggered by allies. */
  assists?: number;
  /** #89: Torch oil burned by this hero. */
  torchOilUsed?: number;
  /** #89: Trap damage suffered by this hero. */
  trapDamageTaken?: number;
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
  /** Turns spent standing guard, foes given up as out of reach, and the health it had then. */
  held?: number;
  beyond?: string[];
  hpWas?: number;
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
  /** Phase 6: team number (0-based). Every hero is on team 0 in co-op. */
  team?: number;
  /** Phase 6: out of this match (spectating). */
  eliminated?: boolean;
  /** Phase 6: turn the hero was eliminated (placement and survival time). */
  eliminatedTurn?: number;
  /** Phase 6: carrying a relic (Hollow Hunt / Relic Rush): the relic ids. */
  relics?: string[];
  /** Phase 6: torch state — 'lit' shows you to rivals at range, 'doused' hides you but shortens your sight. */
  torch?: 'lit' | 'doused';
  /** Relic Rush: world turn this fallen hero walks back in at their team's start. */
  respawnAt?: number;
  /** The Last Flame: turns in a row this hero has stood in the dark. */
  darkTurns?: number;
  /** Phase 6: last turn this hero struck or was struck by a rival (for crowd-control immunity, retreat AI). */
  pvpHitTurn?: number;
  /** Phase 6: paralysis/rooted immunity until this turn (no permanent lockdown). */
  ccImmuneUntil?: number;
  playerName: string;
  color: string;
  downed: boolean;
  dead: boolean;
  bleedoutTurns: number;
  /** Starting boons on offer to this hero (empty/undefined once picked or skipped). */
  boonOffer?: string[];
  boon?: string;
  connected: boolean;
  /** #85: Player ID of a trusted teammate temporarily piloting this disconnected hero. */
  pilotedBy?: string;
  readyForStairs: boolean;
  /** Which way down this hero voted for, by standing on it (#2589 item 6: perilous stairs or branch stairs in co-op). */
  stairsChoice?: 'calm' | 'perilous' | 'branch';
  /** Last turn this downed hero invoked Spirit Spark (3-turn cooldown). */
  spiritSparkTurn?: number;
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
  /** Server-side bounded command deduplication history, retained across campaign restoration. */
  recentActionIds?: Record<string, string[]>;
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
  /** Gold found this run, spent or not (absent on older saves). */
  goldFound?: number;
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
  /** What this run will be remembered by, and how it ended (co-op only; chronicle.ts, endings.ts). */
  chronicle?: import('./chronicle').Chronicle;
  /** Who the party has met, what was done, and who is due back (co-op only; meetings.ts). */
  threads?: import('./meetings').Threads;
  ending?: import('./endings').EndingId;
  score: number;
  discoveredEnemies: EnemyKind[];
  /** Party Boss Rush (#2589 item 6): stage 0-4 and each hero's open draft (empty once picked). */
  rush?: { stage: number; drafts: Record<string, string[]> };
  /** Once the run is over: how long the party waited, and why (waiting.ts). */
  waited?: import('./waiting').WaitSummary;
  /** Party floor bounty (shared with solo's bounty.ts, polish plan phase 5); pays into the shared purse. */
  bounty?: import('./types').FloorBounty | null;
  /** Lore pages the party has found on this run (actions/lore.ts). */
  lorePages?: string[];
  /** Shared Endless Abyssal Contract active past Depth 25. */
  abyssalContract?: import('./types').AbyssalContract;
  /** Kills by the room and kills in the dark, for the contracts that ask for them. */
  envKills?: number;
  darkKills?: number;
  /** Temporary Spirit Spark reveals cast by downed allies. */
  spiritSparks?: { x: number; y: number; untilTurn: number }[];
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
  /** Heroes who took turns of their own while others fought: their clock may be ahead of the fight's when they join it. */
  roamingIds?: string[];
  /** Working together (actions/party.ts): open offers, a door being readied, who gave a turn away this fight, and the
   *  round whose clash was already pointed out. */
  offers?: import('./actions/party').PartyOffer[];
  breach?: import('./actions/party').Breach;
  handoffs?: string[];
  clashAsked?: number;
  /** Phase 6: competitive match state (absent in co-op). */
  match?: MatchState;
  /** Race to the Depths (server-side and saves only): each team's own copy of the dungeon. Never sent to a client. */
  raceLanes?: CoopGameState[];
  /** The Hollow Hunt (server-side and saves only): one engine state per occupied floor. Never sent to a client. */
  huntDepths?: CoopGameState[];
}

export interface TeamInfo {
  id: number;
  name: string;
  color: string;
  score: number;
  /** Turn the last member fell (null while anyone stands). */
  outTurn: number | null;
  /** Members still standing (public: every team knows how many rivals remain). */
  standing?: number;
  size?: number;
  /** Race to the Depths: deepest floor reached and the turn it was reached on. */
  depth?: number;
  depthTurn?: number;
  extracted?: boolean;
  /** Race to the Depths: where the party stands in its own copy of the dungeon (public). */
  raceStatus?: 'delving' | 'cleared' | 'fallen' | 'timeout';
  /** Turns the party took (its own copy's clock). */
  turns?: number;
  /** Wall-clock order of finishing (1 = first). */
  finishOrder?: number;
  /** Bosses defeated so far. */
  bosses?: number;
}

export interface CompHeroStats {
  rivalsDefeated: number;
  monstersDefeated: number;
  damageToRivals: number;
  damageFromRivals: number;
  damageTaken: number;
  healing: number;
  /** Teammates got back on their feet (revives). */
  rescues: number;
  relicsFound: number;
  relicValueExtracted: number;
  objectives: number;
  survivedTurns: number;
}

export interface RelicData {
  id: string;
  name: string;
  value: number;
  /** On the ground (x, y) or carried (carrierId). */
  x: number;
  y: number;
  carrierId?: string;
  depth: number;
  extracted?: boolean;
  /** Team that carried it out. */
  extractedBy?: number;
  /** The Hollow Hunt's ultimate relic. */
  ultimate?: boolean;
}

export interface MatchState {
  mode: GameMode;
  teams: TeamInfo[];
  /** Set once (guarded): the winning team, -1 = draw. */
  winnerTeam: number | null;
  endedTurn: number | null;
  endReason: string;
  /** Team ids in elimination order (first out first). */
  outOrder: number[];
  stats: Record<string, CompHeroStats>;
  /** Per team, per depth: tiles that team has explored (indices). Hidden from the other teams. */
  explored: Record<number, Record<number, number[]>>;
  relics: RelicData[];
  /** Extraction tiles (Relic Rush / Hollow Hunt), per depth. */
  extracts: { x: number; y: number; depth: number; open: boolean }[];
  /** The Last Flame: tiles already swallowed by darkness, and tiles marked to go dark next (warning). */
  darkness?: { dark: number[]; warn: number[]; nextTurn: number; stage: number; safeX: number; safeY: number };
  /** Match turn limit (0 = none) and when the escalation began. */
  turnLimit: number;
  /** Rewards resolved (results reported upstream) exactly once. */
  resolved: boolean;
  /** Engine-side: which teams see each hero right now (stripped before sending to clients). */
  seen?: Record<string, number[]>;
  /** Arena name (The Crucible). */
  arenaName?: string;
  /** Relic Rush: each team's start (respawn point), by team id. */
  spawns?: Record<number, { x: number; y: number }>;
  /** The Hollow Hunt: the guardian holding the crown, and where the crown stands (public — it is announced). */
  guardianId?: string;
  crown?: 'guarded' | 'loose' | 'carried' | 'out';
  /** The Hollow Hunt: floors of the expedition (the last holds the guardian). */
  huntFloors?: number;
  /** Relic Rush: how many relics the hunt began with (public). */
  relicTotal?: number;
  /** The Last Flame: the hearth and the safe ring (public — every step is announced). */
  flame?: FlameState;
  /** The Last Flame, per viewer only: the dark and the soon-dark tiles among those the viewer's team has explored. */
  flameView?: { dark: number[]; warn: number[] };
  /** Relic Rush: escalation waves so far, and the world turn of the last one. */
  waves?: number;
  /** Relic Rush: per team, where it last saw each relic (relic id → tile, or -1 once seen taken). Engine-side. */
  relicMemory?: Record<number, Record<string, number>>;
  /** Race to the Depths: every hero's name and team (public — the lobby showed them), for the scoreboard. */
  roster?: { id: string; name: string; team: number }[];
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
  /** Phase 6: chosen team in a competitive lobby (undefined = dealt automatically). */
  team?: number;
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

/** The Last Flame's safe ring: tiles whose walk to the hearth is ≤ radius are lit. */
export interface FlameState {
  hx: number;
  hy: number;
  radius: number;
  /** The radii still to come, in order, and how far through them we are. */
  radii: number[];
  step: number;
  /** While a warning runs: the radius coming, and the world turn it arrives. */
  next: number | null;
  shrinkAt: number | null;
  /** World turn the next warning sounds (null while one runs, or when the dark has taken everything). */
  warnAt: number | null;
}
