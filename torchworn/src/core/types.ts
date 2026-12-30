export type Direction = { dx: number; dy: number };

export const DIRS_8: readonly Direction[] = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 1, dy: 1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: -1, dy: -1 },
];

export const DIRS_4: readonly Direction[] = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
];

export enum TileType {
  Void = 0,
  Wall = 1,
  Floor = 2,
  Water = 3,
  Grass = 4,
  HighGrass = 5,
  Embers = 6,
  DoorClosed = 7,
  DoorOpen = 8,
  DoorLocked = 9,
  DoorSecret = 10,
  StairsUp = 11,
  StairsDown = 12,
  Chasm = 13,
  Barricade = 14,
  AlchemyPot = 15,
  Pedestal = 16,
  Statue = 17,
  TrapHidden = 18,
  TrapRevealed = 19,
  TrapTriggered = 20,
  BossExitLocked = 21,
  Lava = 22,
  Bookshelf = 23,
  IronBars = 24,
  Crystal = 25,
  PylonInactive = 26,
  PylonActive = 27,
  LeverOff = 28,
  LeverOn = 29,
  PressurePlate = 30,
  PushBlock = 31,
  CollapsingBridge = 32,
  VaultGate = 33,
  /** Rune seal across an optional challenge room's doorway: bump it to see the bargain, accept to break it. */
  SealedDoor = 34,
  /** TODO #3: a shallow raised step along a room wall; a foe shoved off it takes a fall's impact. Walkable, sight stays clear. */
  Ledge = 35,
  /** TODO #3: a sunken basin in open floor; a foe shoved into it is stuck for a couple of turns. Walkable. */
  Basin = 36,
  /** TODO #4: a wooden crate on open floor: solid until a heavy blow smashes it (spilling oil, leaving smoke), or it burns. */
  Crate = 37,
  /** TODO #4: a stone pillar on open floor: solid until a heavy blow cracks it to rubble. */
  Pillar = 38,
  /** TODO #4: a brazier against a wall: solid; a heavy blow topples it and the oil catches fire. */
  Brazier = 39,
  /** TODO #15: glowing cave fungus: walkable, lights the tiles beside it. */
  Fungus = 40,
  /** TODO #15: a puff-shroom: walkable; stepping on it bursts light-dimming spores. */
  PuffShroom = 41,
  /** TODO #19: a polished mirror pillar: solid; it bounces beams around a corner and relays light into the corners beside it. */
  Mirror = 42,
  /** Reactive dungeon: a pool frozen over (elements.ts). Walkable, slippery, carries no charge; thaws back to Water. */
  Ice = 43,
}

export type TrapKind = 'poison_dart' | 'fire' | 'alarm' | 'chilling' | 'toxic_vent' | 'gripping';

export interface TrapData {
  kind: TrapKind;
  triggered: boolean;
}

export interface TileCell {
  type: TileType;
  visible: boolean;
  explored: boolean;
  trap?: TrapData;
  fire: number;       // remaining fire turns on tile
  toxicGas: number;   // gas density 0..10
  paralyticGas: number;
  /** Remaining turns of steam/mist cloud (blocks ranged targeting, grants stealth & evasion). */
  steam?: number;
  /** #2610: turns left on a stillglass ward. Shots, spells and throws stop here from either side; walkers do not. */
  ward?: number;
  /** TODO #20: turns left on a cinder footprint (left by walking with a Bright torch). */
  trail?: number;
  /** Remaining turns of flammable oil slick (slows movement, ignites into fire). */
  oil?: number;
  /** TODO #26: bone pile left by slain undead; necromancers can revive it unless smashed or burned/consecrated. */
  bonePile?: EnemyKind;
  waterDepth?: number;
  variant: number;    // deterministic visual variation 0..3
  roomId: number;
  /** Whether the contents of this bookshelf have already been searched. */
  bookshelfSearched?: boolean;
  /** Turns until this ice thaws back to water (TileType.Ice only). */
  ice?: number;
  /** A crack in the floor is about to breathe fire here, in this many turns (regionMechanics.ts). */
  heat?: number;
  /** A hero shut this door and dropped the latch: beasts can't lift it, they have to batter it down (doors.ts). */
  latched?: boolean;
  /** Blows this door has taken from beasts. It keeps them when it is shut again. */
  doorWear?: number;
  /** #2599: Partially open door — lets projectiles fire through a narrow lane while keeping the room mostly hidden. */
  ajar?: boolean;
}

export type RegionId = 'sewers' | 'prison' | 'caves' | 'metropolis' | 'halls';

export type HeroClass = 'warrior' | 'mage' | 'rogue' | 'huntress' | 'duelist' | 'cleric';

export type SubclassId =
  | 'none'
  | 'berserker'
  | 'gladiator'
  | 'battlemage'
  | 'warlock'
  | 'assassin'
  | 'freerunner'
  | 'sniper'
  | 'warden'
  | 'champion'
  | 'monk'
  | 'priest'
  | 'paladin';

/** Quest kinds (polish plan phase 4): slay one foe, fetch a keepsake, free a prisoner, or a flawless duel. */
/** slay / fetch / rescue / flawless; content expansion adds gather (pages consumed as found, party-wide) and kindle
 * (relight the floor's named cold lamps). */
export type QuestKind = 'slay' | 'fetch' | 'rescue' | 'flawless' | 'gather' | 'kindle';

export interface NpcQuest {
  id: string;
  npcName: string;
  x: number;
  y: number;
  /** Missing on older saves, which were all 'slay'. */
  kind?: QuestKind;
  targetKind: EnemyKind;
  /** fetch: the keepsake's name (the item carries questId = this quest's id). */
  fetchName?: string;
  /** rescue: where the prisoner is shackled, their name, and whether they're free. */
  prisonerX?: number;
  prisonerY?: number;
  prisonerName?: string;
  prisonerFreed?: boolean;
  /** flawless: the duel target's id, and whether it has landed a hit on you. */
  targetId?: string;
  flawlessBroken?: boolean;
  /** gather: how many pieces are wanted and how many the party has turned up (each is taken from the bag as found). */
  gatherNeed?: number;
  gathered?: number;
  /** kindle: the sconces to relight. */
  kindleIds?: string[];
  prompt?: string;
  accepted: boolean;
  completed: boolean;
  rewardClaimed: boolean;
  rewardWeapon: Item;
  rewardArmor: Item;
}

export type StatusKind =
  | 'poison'
  /** TODO #8: armour plates stripped by a blunt blow: no damage reduction, and blows bite 20% deeper */
  | 'sundered'
  | 'burning'
  | 'bleeding'
  | 'paralysis'
  | 'invisibility'
  | 'blindness'
  | 'crippled'
  | 'slow'
  | 'haste'
  | 'weakness'
  | 'vulnerable'
  | 'healing'
  | 'shielding'
  | 'corrosion'
  | 'levitation'
  | 'terror'
  | 'charm'
  | 'magic_immunity'
  | 'barkskin'
  | 'rooted'
  /** Round 2: a shaman's drum; the foe hits more often. */
  | 'rallied'
  /** #2593: feet set; the next blow from the front lands softer. */
  | 'braced';

export interface StatusEffect {
  kind: StatusKind;
  duration: number;
  power: number;
  source?: string;
  /** Co-op hero id who applied this status, used for combo assist callouts (#82). */
  appliedByHeroId?: string;
}

export type ItemCategory =
  | 'weapon'
  | 'armor'
  | 'ring'
  | 'head'
  | 'hands'
  | 'feet'
  | 'wand'
  | 'potion'
  | 'scroll'
  | 'food'
  | 'fuel'
  | 'seed'
  | 'thrown'
  | 'key'
  | 'gold'
  | 'misc';

export type WeaponEnchant = 'blazing' | 'chilling' | 'venomous' | 'shocking' | 'lucky' | 'vampiric';
export type ArmorGlyph = 'brimstone' | 'swiftness' | 'thorns' | 'viscosity' | 'camouflage';
export type RuneId = 'ember' | 'frost' | 'venom' | 'storm';

export interface Item {
  id: string;
  templateId: string;
  name: string;
  category: ItemCategory;
  quantity: number;
  stackable: boolean;
  level: number;
  identified: boolean;
  cursed: boolean;
  cursedKnown: boolean;
  tier?: number;
  strReq?: number;
  minDmg?: number;
  maxDmg?: number;
  accuracyMod?: number;
  delayMod?: number;
  minDr?: number;
  maxDr?: number;
  enchant?: WeaponEnchant;
  glyph?: ArmorGlyph;
  charges?: number;
  maxCharges?: number;
  hasSeal?: boolean;      // Vanguard's Aegis Sigil affixed to armor
  chargeAccum?: number;   // passive recharge accumulator for wands/artifacts
  surgeApplied?: number;  // Arcane Surge max charges already added to this item (settled to the holder's rank)
  imbuedWand?: string;    // Rune Rod imbued wand templateId
  value: number;
  color: string;
  description: string;
  keyDepth?: number;
  loreId?: string;
  /** Fetch-quest keepsake: the quest it belongs to (polish plan phase 4). */
  questId?: string;
  /** Phase 4 tradeoff variant (stats already applied; the name carries the prefix). */
  tradeoff?: 'brutal' | 'balanced' | 'quick' | 'heavy' | 'light';
  /** Round 2 upgrade edges chosen at +2 and +4 (loot.ts). */
  edges?: string[];
  /** Inventory overhaul: tier (itemRarity.ts). Absent on items from older saves: read it with itemRarity(). */
  rarity?: import('./itemRarity').Rarity;
  /** Affix ids rolled with the tier (affixData.ts). */
  affixes?: string[];
  /** A smith has recast it in another pattern (once a piece). */
  recast?: boolean;
  /** Times a property was changed (itemRarity.ts retune). */
  retunes?: number;
  /** A smith has worked a property into it (merchantServices.ts imbue). Once a piece. */
  imbued?: boolean;
  /** A Legendary / Mythic item's own name. */
  title?: string;
  /** Mythic Awakening: how many times it has grown. */
  awakened?: number;
  /** #52: Elemental rune socketed into weapon or armor. */
  socketedRune?: RuneId;
  /** a smith has set an edge of the player's choosing (one a piece) */
  honed?: boolean;
  /** came out of a dealer's exchange, and can't go into another */
  transmuted?: boolean;
  /** Player marks (inventoryRules.ts): junk is offered for bulk sale; locked and favourite items are protected. */
  junk?: boolean;
  locked?: boolean;
  favorite?: boolean;
  /** Turns an unidentified ring has been worn (it is known after 15). */
  wornTurns?: number;
  /** Order it entered the backpack (sort by newest). */
  acquired?: number;
}

export type EnemyKind =
  | 'rat'
  | 'albino_rat'
  | 'gnoll'
  | 'crab'
  | 'swarm'
  | 'slime'
  | 'fetid_rat'
  | 'mire_sovereign'
  // Content expansion: a cistern caster that douses torches
  | 'bog_chanter'
  // Iron Gaol (Floors 6–10)
  | 'skeleton'
  | 'thief'
  | 'prison_guard'
  | 'spark_automaton'
  | 'razor_phantom'
  // Content expansion: a gaol alarm keeper that wakes the cell block
  | 'bell_ringer'
  // Crystal Warren (Floors 11–15)
  | 'bat'
  | 'brute'
  | 'shaman'
  | 'spinner'
  | 'ironclad_colossus'
  // Gilded Underhold (Floors 16–20)
  | 'dwarf_ghoul'
  | 'dwarf_warlock'
  | 'monk_enemy'
  | 'golem'
  | 'sovereign_auric'
  // Ashen Sanctum (Floors 21–25)
  | 'succubus'
  | 'evil_eye'
  | 'scorpio'
  | 'burning_fist'
  | 'vaelor'
  // Positional roles added in #2585 item 3 (a few return deeper as rare variants)
  | 'silt_lurker'
  | 'gaol_bulwark'
  | 'chain_binder'
  | 'shard_caller'
  | 'gilded_chaplain'
  // Halls of Ash natives (polish plan phase 4)
  | 'cinder_herald'
  | 'shade_duelist'
  | 'brimstone_warden'
  // Enemy AI archetypes (#22, #24, #26)
  | 'cultist_acolyte'
  | 'clockwork_repairer'
  | 'scavenger'
  | 'necromancer'
  // Special
  | 'mimic'
  | 'arcane_ward'
  // What the dark sends (hollow.ts)
  | 'hollow';

export type AIRole = 'bruiser' | 'pack' | 'ranged' | 'skirmisher' | 'coward' | 'boss';

/** TODO #18: 'blackout' is rare and rolled apart from the main pool (see rollFloorModifier). */
export type FloorModifier = 'flooded' | 'darkness' | 'swarm' | 'treasure' | 'haunted' | 'blackout';

export interface LevelUpChoice {
  talentId: string;
  name: string;
  description: string;
  currentRank: number;
  nextRank: number;
  statPreview: string;
}

export interface ChallengeRoomData {
  id: string;
  roomId: number;
  kind: 'cursed_vault' | 'timed_arena' | 'elite_sanctum';
  triggered: boolean;
  completed: boolean;
  turnsLeft?: number;
  rewardClaimed?: boolean;
  doorCoords?: { x: number; y: number }[];
  /** Tile types under the seal, restored when it breaks (same order as doorCoords). */
  sealOriginal?: TileType[];
  /** The hero accepted the bargain (seal broken). */
  accepted?: boolean;
  /** Champion's Seal: the champion guarding the room. */
  championId?: string;
  /** Champion's Seal: the reward shown in the bargain prompt and dropped when the champion falls. */
  rewardItem?: Item;
}

export type PuzzleData = {
  id: string;
  roomId: number;
  solved: boolean;
  gateX: number;
  gateY: number;
  plateX?: number;
  plateY?: number;
} & (
  | { kind: 'lever' | 'sluice'; /** #2624: the room this valve floods when it drains the vault */ floodRoomId?: number; leverX: number; leverY: number; gateSeen?: boolean; valveSeen?: boolean }
  | { kind: 'push_block' | 'bridge'; leverX?: never; leverY?: never }
);

export type EliteAffix =
  | 'vampiric'
  | 'explosive'
  | 'swift'
  | 'shielded'
  | 'regenerating'
  | 'blinking'
  | 'coordinated'
  | 'summoner'
  | 'shadow_bound'
  | 'volatile'
  | 'mirror_carapace'
  | 'blood_scent'
  /** #2607: repeats the hero's last action, one turn late. */
  | 'echo';

export type AIState = 'sleeping' | 'wandering' | 'investigating' | 'hunting' | 'fleeing';

export interface Enemy {
  /** #2609: rivals of another faction this foe has killed; each made it stronger. */
  rivalsBeaten?: number;
  /** #2608: a thief making for the stairs with something of yours. */
  bolting?: boolean;
  id: string;
  kind: EnemyKind;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  attackSkill: number;
  defenseSkill: number;
  minDmg: number;
  maxDmg: number;
  dr: number;
  exp: number;
  maxLvl: number;
  moveSpeed: number;
  attackDelay: number;
  aiState: AIState;
  targetX: number | null;
  targetY: number | null;
  alerted: boolean;
  /** Living dungeon (awareness.ts): how sure it is that someone is there, 0..100. It fades when nothing backs it up. */
  awareness?: number;
  /** Looking for someone it lost or something it heard: turns left, the last sure spot, and how it goes about it. */
  search?: { left: number; x: number; y: number; step: number; arrived: boolean };
  /** Its territory: where it was first found, and whether it was resting there. It goes back after losing a target. */
  homeX?: number;
  homeY?: number;
  homeRest?: boolean;
  goingHome?: boolean;
  /** Turns of quiet at home before it settles down to rest again. */
  restIn?: number;
  /** Turns hunting without a sight of its prey. */
  lostFor?: number;
  /** The way its prey was last seen moving (unit steps): what a cunning foe searches along. */
  headX?: number;
  headY?: number;
  /** What it has made of the fight so far (foeMind.ts). */
  mind?: import('./foeMind').FoeMind;
  /** A shooter ducked out of sight after its last shot, so it shoots before it ducks again. */
  ducked?: boolean;
  /** Steps a shooter has backed off from the hero on its heels: after BACK_STEPS it is winded and stands its ground. */
  backSteps?: number;
  isBoss: boolean;
  isElite: boolean;
  eliteAffix?: EliteAffix;
  blinkCooldown?: number;
  summonedMinion?: boolean;
  aiRole?: AIRole;
  bossPhase?: 1 | 2 | 3;
  /** Multi-stage bosses (bossStages.ts): the ward a new stage opens with; no damage gets through while it holds. */
  stageWard?: { turns: number; total: number };
  /** Multi-stage bosses: this foe holds up that boss's ward. */
  wardFor?: string;
  /** Rooted for good: never moves or attacks (Vaelor's Heart Shards). */
  anchored?: boolean;
  /** Round 2 boss scripts: where the boss is in its move rotation. */
  bossMoveIdx?: number;
  recoveryTurns?: number;
  /** Gameplay depth phase 1: the first turn a wall/foe slam may stagger this foe again (no kick-locks). */
  staggerReadyAt?: number;
  fleeTurns?: number;
  isAlly?: boolean;
  allyOwnerId?: string;
  allyTurnsLeft?: number;
  corruptPrimed?: boolean;
  shield?: number;
  maxShield?: number;
  carriedItems?: Item[];
  statuses: StatusEffect[];
  /** The Hollow (hollow.ts): following at a distance or hunting, whom, how long, and turns spent in real light. */
  hollow?: { phase: 'stalk' | 'hunt'; heroId: string; age: number; lit: number };
  // Boss / special state
  pumpedUp: number;        // Mire Sovereign: 0 = normal, 1..2 = charging AoE smash
  oozeCooldown: number;
  splitCount?: number;     // Swarm of Flies
  /** Gaol Bulwark: the way its tower shield faces (unit steps); hits from the 3 front tiles are mostly blocked. */
  facingX?: number;
  facingY?: number;
  /** Gaol Bulwark: true after it spent its turn turning to face you, until its next action. */
  guardDown?: boolean;
  /** TODO #2: a hero's shield was raised on a foe's wind-up that landed; the next blow on it is a riposte (+opening). */
  riposteReady?: boolean;
  /** Cinder Herald: the centre of the 3×3 it has marked; it erupts on the herald's next turn. */
  markX?: number;
  markY?: number;
  /** Shade Fencer: struck last turn, so this turn it slips back out of reach. */
  struckLast?: boolean;
  /** Shard Caller minions: the caller's id (they crumble when it dies). */
  summonerId?: string;
  /** Phase 4 encounters: a patrol route (room centres walked in a loop) and the waypoint it is heading for. */
  patrol?: { x: number; y: number }[];
  patrolIdx?: number;
  /** The walk planned for a patrol or the way home, as tile indexes, and the tile it leads to. Saved: a new plan can be another way round. */
  route?: { to: number; steps: number[] };
  /** Stalkers (foeTactics.ts): turns spent circling, and whether the log has said so. */
  stalkTurns?: number;
  stalking?: boolean;
  /** It has called a packmate to its side; a foe does that once. */
  criedForHelp?: boolean;
  /** TODO #27: garrisoned sentinel has already blown its alarm horn. */
  alarmSounded?: boolean;
  /** Phase 4: a guardian keeps within 3 tiles of its post when not hunting, or within `guardBeat`. */
  guardX?: number;
  guardY?: number;
  guardBeat?: number;
  /** Phase 4: lying in wait in this room; the whole group springs when a hero walks in. */
  ambushRoom?: number;
  /** Round 2 signature moves: a telegraphed move waiting to land on these tiles on the foe's next turn. */
  windup?: { moveId: string; tiles: { x: number; y: number }[]; fromX: number; fromY: number; name?: string; icon?: string; hpAt?: number; threatenedHeroIds?: string[];
    /** Guardians (encounter.ts): boss turns until it lands, how many there were, how it stands, and how to answer it. */
    turns?: number; total?: number; pose?: import('./encounter').BossPose; counter?: string;
    /** Two attacks at once (encounter.ts): `tiles` is everything marked, `own` the first attack's part of it, `also` the second's. */
    own?: { x: number; y: number }[]; also?: { moveId: string; tiles: { x: number; y: number }[] } };
  /** Guardians: numbers an encounter keeps on its boss (summons so far, heat, attacks resting). */
  tally?: Record<string, number>;
  /** Guardians: the kind of shot last used on it from afar, and how many running (bossScripts.ts measured). */
  wise?: { how: string; n: number };
  /** Made of shadow: it burns away in any light the place itself gives. */
  lightBane?: boolean;
  /** Reactive dungeon: turns running it has waited for flame or gas in its way to clear (hazards.ts). */
  held?: number;
  /** It has put out one sconce already (snuffers.ts). */
  snuffedOne?: boolean;
  /** Turns until it may light the ground under a hero again (enemyMoves.ts firebrand). */
  brandCooldown?: number;
  /** Round 2: turns until the foe's signature move is ready again. */
  moveCooldown?: number;
  /** Round 2: a hero has landed a blow on this foe (Opening Gambit's first hit). */
  touched?: boolean;
  /** Round 2 set pieces: which designed group this foe belongs to. */
  encounterId?: string;
  /** Roadmap §20 (TW-802): tactical company id so squadmates wake and fight together. */
  companyId?: string;
  /** Turns a company's leader has stood waiting for stragglers (companyWalk.ts). */
  companyWait?: number;
  /** Round 2 set pieces: a guard steps between the hero and this foe. */
  wardId?: string;
  /** #2594: Guard adapts to repeated strikes from the same angle and breaks when flanked. */
  adaptiveGuard?: boolean;
  lastHitDir?: { dx: number; dy: number; streak: number };
  /** #2607: what an Echo elite will do on its next turn. */
  queuedMimicAction?: 'attack' | 'move' | 'wait' | 'cast';
  /** Endless Abyssal Descent: guardian echo mutation or Crown Ascent pursuer flag. */
  abyssalEchoTrait?: AbyssalEchoTraitId;
  pursuer?: boolean;
  color: string;
  accentColor: string;
  scale: number;
  description: string;
}

export interface GroundItem {
  x: number;
  y: number;
  item: Item;
  /** Floor generation only: loose loot scattered on the floor (thinned and rolled in finalizeFloorLoot, then removed). */
  scatter?: boolean;
  /** Stashed on purpose (#2616): stepping on it doesn't pick it up again. */
  cached?: boolean;
}

export interface Chest {
  id: string;
  x: number;
  y: number;
  opened: boolean;
  locked: boolean;
  isMimic?: boolean;
  items: Item[];
  /** Phase 4: a hexed chest — richer loot, but opening it calls up a guardian and saps the opener. */
  cursed?: boolean;
  /** Phase 4: the sleeping guardian beside it, woken when the lid creaks open. */
  guardId?: string;
}

export interface ShopItem {
  x: number;
  y: number;
  item: Item;
  price: number;
  isDeal?: boolean;
  originalPrice?: number;
  /** Economy overhaul: food, oil and healing: never turned over (or refilled) by a restock. */
  staple?: boolean;
  /** The merchant's one rare, expensive piece. */
  showpiece?: boolean;
  /** Held against a deposit (#2617): restocks leave it, and the deposit is off the price. */
  held?: boolean;
}

/** Economy overhaul: who keeps this floor's shop, and what they have done for the hero so far (merchantStock.ts). */
export interface MerchantState {
  kind: import('./economy').MerchantKind;
  /** #2618: reports bought here, by kind. */
  scouted?: Partial<Record<import('./merchantServices').ScoutKind, string>>;
  /** set up on the road, not in a shop of their own */
  wandering?: boolean;
  /** a hero has walked in and been greeted */
  met?: boolean;
  /** nobody trades here (Silent Depths) */
  closed?: boolean;
  /** where the stalls stand */
  slots: { x: number; y: number }[];
  restocks: number;
  tempers: number;
  /** elemental runes this merchant can cut */
  runes?: RuneId[];
  /** one-time services already given: the service, or service:hero for the ones each hero may have once */
  done?: string[];
  /** curio boxes already opened here */
  wagers?: string[];
  /** the Lampless has been noticed by a hero whose torch was too bright for it */
  shied?: boolean;
  /** enchantments and glyphs on offer */
  enchants: string[];
  /** ascension price multiplier, and what they have heard of the hero */
  markup?: number;
  /** what they have heard, when it moved the prices */
  word?: 'bad' | 'good';
  /** #53: synced merchant reputation points for discount calculation. */
  reputation?: number;
}

export type ShrineKind = 'blood' | 'greed' | 'fate' | 'spring' | 'omen' | 'mirror';


export interface ShrineData {
  id: string;
  x: number;
  y: number;
  kind: ShrineKind;
  used: boolean;
  /** TODO #25: rare shrine mimic disguised as an altar. */
  isMimic?: boolean;
}

export type BarrelKind = 'explosive' | 'oil';

export interface BarrelData {
  id: string;
  x: number;
  y: number;
  kind: BarrelKind;
  intact: boolean;
  /** A shot or a throw has just hit it: it goes off as the world moves on (actions/barrels.ts). */
  struck?: boolean;
}

/**
 * Phase 4 room archetype / layout layer on top of `kind` (which drives keys, seals and puzzles). A feature changes
 * the room's shape, contents and encounters; old saves simply have none.
 */
export type RoomFeature =
  | 'grand_hall'
  | 'cavern'
  | 'collapsed'
  | 'armory'
  | 'nest'
  | 'ritual'
  | 'sanctuary'
  | 'crypt'
  | 'cells'
  | 'flooded'
  | 'alcove'
  // the great piece of a planned floor (floorPlans.ts)
  | 'canal'
  | 'basin'
  | 'cellblock'
  | 'rotunda'
  | 'great_cavern'
  | 'gallery'
  | 'avenue'
  | 'court'
  | 'gulf';

export interface RoomRect {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  feature?: RoomFeature;
  /** Phase 4: an unlit chamber (no torches; its sconces start cold). */
  dark?: boolean;
  /** Dungeon identity round: a handcrafted layout stamped into this room (roomTemplates.ts). */
  template?: string;
  /** World building: a landmark stands in this room, or a storytelling scene is laid out in it (worldPlaces.ts). */
  landmark?: string;
  story?: string;
  kind:
    | 'entrance'
    | 'exit'
    | 'standard'
    | 'treasure'
    | 'barricade_vault'
    | 'chasm_vault'
    | 'statue'
    | 'trap'
    | 'garden'
    | 'alchemy'
    | 'shop'
    | 'boss'
    | 'secret'
    | 'library'
    | 'cursed_vault'
    | 'timed_arena'
    | 'elite_sanctum'
    | 'puzzle_vault';
}

export interface DungeonFloor {
  depth: number;
  /** Short runs: the depth its ordinary foes are as tough as (lateFoes.ts). */
  foeDepth?: number;
  /** Player-authored reminders on explored tiles, persisted with this floor. */
  mapNotes?: { x: number; y: number; label: string }[];
  region: RegionId;
  /** TODO #12: turns left in a subterranean wind gust (dims torches, snuffs unshielded sconces). */
  gustTurns?: number;
  /** TODO #20: the tiles that carry a cinder footprint, so fading touches only those. */
  trailIdx?: number[];
  /** What the run so far means to this floor's guardian, settled as it wakes (encounterTies.ts). */
  ties?: import('./encounterTies').FloorTies;
  /** TODO #29: boss environmental counterplay feats triggered on this floor (e.g. 'counter_mire'). */
  bossCounterplays?: string[];
  /** TODO #25: rare mimics disguised as supply crates or merchant packs. */
  mimicDisguises?: { x: number; y: number; kind: 'crate' | 'pack'; revealed?: boolean }[];
  width: number;
  height: number;
  tiles: TileCell[];
  /** A second, perilous Stairs Down (#2585 item 6): leads to a twisted floor with an elite and a better reward. */
  perilousStairs?: { x: number; y: number };
  /** Gameplay depth phase 4: the way down was sensed (marked on the map) after most rooms were seen. */
  exitSensed?: boolean;
  /** Gameplay depth phase 4: where each Stairs Down leads (the next floor's twist, or a boss), set by co-op; solo computes it. */
  descents?: { x: number; y: number; perilous: boolean; boss: boolean; modifier?: FloorModifier }[];
  /** This floor was reached by the perilous stairs. */
  perilous?: boolean;
  /** A pity-timer find was placed here (#2585 item 11); the arrival log hints at it once. */
  pityHint?: boolean;
  rooms: RoomRect[];
  entrance: { x: number; y: number };
  exit: { x: number; y: number };
  enemies: Enemy[];
  groundItems: GroundItem[];
  chests: Chest[];
  shopItems: ShopItem[];
  /** Inventory overhaul: what was sold to this floor's merchant, to buy back at the price paid (newest last). */
  buyback?: { item: Item; price: number }[];
  shopHaggled?: 'none' | 'success' | 'fail';
  merchant?: MerchantState;
  shrines?: ShrineData[];
  barrels?: BarrelData[];
  questNpc?: NpcQuest;
  modifier?: FloorModifier;
  challengeRooms?: ChallengeRoomData[];
  puzzles?: PuzzleData[];
  crackingBridges?: { x: number; y: number }[];
  bossDefeated: boolean;
  bossAwakened: boolean;
  torches: { x: number; y: number }[];
  /** Phase 4: wall sconces a hero can light by bumping the wall (fx, fy = the floor tile in front of it). */
  sconces?: SconceData[];
  /** Active tossed flares / spare torches illuminating tiles for a few turns. */
  flares?: FlareData[];
  /** Pools made by items: the tile, what it was, and turns until it drains (actions/expansion.ts). */
  puddles?: { i: number; was: TileType; turns: number }[];
  /** Phase 4: a wounded explorer who trades a map of the floor's secrets (and their pack) for food or a draught. */
  explorer?: ExplorerData;
  /** Phase 4: ambush rooms, and whether each has sprung / shown its clue. */
  ambushes?: { roomId: number; sprung: boolean; clued: boolean }[];
  /** Round 2: Vaelor's last phase darkens the arena (torchlight shrinks like the darkness twist, and more). */
  eclipse?: boolean;
  /** Round 2 set pieces on this floor (the clue shows the first time the room comes into view). */
  encounters?: { id: string; roomId: number; clued: boolean }[];
  /** Dungeon identity round: handcrafted rooms on this floor, with the line read when each first comes into view. */
  vignettes?: { roomId: number; templateId: string; lore: string; clued: boolean; x: number; y: number }[];
  /** World building: this floor's landmark, if any, and its storytelling scenes (worldPlaces.ts). */
  landmark?: import('./worldPlaces').PlacedLandmark;
  stories?: import('./worldPlaces').PlacedStory[];
  /** Rare events: a chamber whose flames all go out at once when a hero walks in (roomId), once. */
  guttering?: { roomId: number; done: boolean };
  /** Content expansion §6: a wayside event carved into a wall (wayside.ts). */
  wayside?: import('./wayside').WaysideEvent;
  /** Discoveries (docs/discovery.md): writing only one kind of light shows, a moment the stone kept, a strange room, a
   *  thing in the wall for a frayed mind. None in competitive matches. */
  signs?: import('./hiddenSigns').HiddenSign[];
  echoes?: import('./echoes').PlacedEcho[];
  strange?: import('./strangeRooms').PlacedStrange;
  veiled?: import('./veiled').VeiledThing;
  /** Somebody to be answered (meetings.ts). */
  meeting?: import('./meetings').PlacedMeeting;
  /** Hidden places that answer to fire, frost, sparks, steam, darkness or noise (sealedWays.ts). */
  ways?: import('./wayAnswers').SealedWay[];
  /** What an earlier hero left on this floor (legacy.ts). */
  legacy?: import('./legacy').PlacedLegacy;
  /** The Hollow's journal page has been offered on this floor. */
  namedHollow?: boolean;
  /** #2621, #2623: loose bars between far-apart rooms; a room of spores with a moving clear patch (setpieces.ts). */
  shortcut?: import('./actions/setpieces').Shortcut;
  breathing?: import('./actions/setpieces').BreathingRoom;
  /** #2626: a room whose three sockets share a little power. */
  power?: import('./actions/setpieces').PowerRoom;
  /** #2628: a boss's exit room with two ways out of the region (the perilous stairs are the short one). */
  regionExit?: boolean;
  /** Made on Hard: rules that only see the floor read it here (difficulty.ts). */
  hard?: boolean;
  /** #2634: co-op's paired levers and where their cache rises. */
  twin?: import('./actions/party').TwinLevers;
  /** A regional relief or plaque, read by facing the wall from its clear approach. */
  inscription?: import('./inscriptions').WallInscription;
  /** Content expansion: this floor's hidden chamber, if any (secretChambers.ts). */
  chamber?: import('./secretChambers').SecretChamber;
  /** Phase 4: ritual rooms — light every sconce in the room to raise the reward onto the altar. */
  rituals?: { roomId: number; done: boolean; x: number; y: number; reward: Item }[];
  /** #34: Optional risk-reward Locked Treasury vaults unlocked by crystal keys carried by elites. */
  treasuries?: TreasuryVaultData[];
  /** #35: Dynamic transitional border room on the final standard floor of each biome. */
  transitionRoom?: TransitionRoomData;
  /** #36: Rare single-use alchemy & forge stations in quiet rooms. */
  stations?: CraftStationData[];
  /** #37: Weakened masonry walls that can be breached by explosives, pickaxes, or earth-shatter magic. */
  weakWalls?: WeakWallData[];
  /** #38: Safe hearth-alcoves for extra rest recovery and optional wandering NPC trade. */
  campfires?: CampfireData[];
  /** #39: Haunted echo-rooms that replay ghostly silhouettes hinting at trap locations. */
  echoRooms?: EchoRoomData[];
  /** #40: Optional side-branch descent stairs leading to a 2-floor sub-depth. */
  branchStairs?: BranchStairsData;
  /** #40: Metadata when this floor is part of a 2-floor side-branch sub-depth. */
  branch?: BranchFloorData;
  /** Comfort already taken from this floor's free lights, by hero id (sanity.ts). */
  solace?: Record<string, number>;
  /** Health this floor's fires have given past the resting line, by hero id (wounds.ts). */
  warmth?: Record<string, number>;
  /** The Hollow on this floor: how many have come, and the first turn another may (hollow.ts). */
  hollow?: { count: number; readyAt: number };
  /** The region's line about its dark has been said on this floor. */
  spokeDark?: boolean;
  /** Marks only the dark shows (spectral.ts). */
  spectral?: import('./spectral').SpectralMark[];
  /** Living dungeon (noise.ts): how many foes noise has roused lately. It fades; while high, only close noise wakes more. */
  stir?: number;
  /** Reactive dungeon: the room on this floor where its systems meet (situations.ts). */
  situation?: import('./situations').PlacedSituation;
  /** The unlit room where some of the floor's foes lie asleep round some of its loot (sleepers.ts). */
  sleepers?: import('./sleepers').Sleepers;
  /** The unlit room where some of its foes stand watch over some of its loot, on floors without Sleepers (guardPost.ts). */
  guardPost?: import('./guardPost').GuardPost;
  /** Reactive dungeon: cracks that keep breathing gas until burned off, frozen or cleansed (seeps.ts). */
  seeps?: import('./seeps').GasSeep[];
  /** The plan this floor was laid out on, and the running water and gates it came with (floorPlans.ts). None: classic. */
  plan?: { id: import('./biomes').PlanId; flow: [number, number][]; gates: { gate: number; winch: number }[] };
  /** The region's signature mechanic at work on this floor (regionMechanics.ts). */
  works?: import('./regionMechanics').RegionWorks;
  /** What has gone quietly wrong here, and how long the heroes have been on it (disturbances.ts). */
  odd?: import('./disturbances').DisturbanceLog;
  /** Bodies scavengers will come to feed on (ecosystem.ts). */
  carrion?: { x: number; y: number; turns: number }[];
  /** Foes killed by rival foes here. Past FEUD_CAP they stop killing each other. */
  feuds?: number;
  /** Tiles a hero lately walked, oldest first: what a hound follows. Water washes it out. */
  scent?: number[];
  /** Competitive matches: foes keep their old senses. */
  plainSenses?: boolean;
  /** Competitive matches: gear rolls only the properties matches have always had. */
  classicGear?: boolean;
  /** The last turn a hero was here, so a return knows how long the floor was left alone. */
  tendedAt?: number;
  seed: number;
  /** The Last Flame: each tile's walk to the hearth (-1 = unreachable). Server-only; stripped from packets. */
  flameDist?: number[];
  /** Endless Abyssal Descent: secondary convergence modifier active on this floor. */
  secondaryModifier?: FloorModifier;
  /** The one thing this floor asks (floorHeart.ts, TW-808), settled on arrival. */
  heart?: import('./floorHeart').FloorHeart;
  /** Abyssal Guardian Echo mutation on endless boss floors. */
  abyssalEchoTrait?: AbyssalEchoTraitId;
  /** Crown Ascent: whether this floor's pursuit threat has been quelled. */
  crownPursuerCleared?: boolean;
}

export interface TreasuryVaultData {
  roomId: number;
  gateX: number;
  gateY: number;
  opened: boolean;
  keyId?: string;
}

export interface TransitionRoomData {
  roomId: number;
  fromRegion: RegionId;
  toRegion: RegionId;
  title: string;
  flavor: string;
  seen: boolean;
}

export type CraftStationKind = 'anvil' | 'brazier' | 'distillation';

export interface CraftStationData {
  id: string;
  kind: CraftStationKind;
  x: number;
  y: number;
  roomId: number;
  used: boolean;
}

export interface WeakWallData {
  x: number;
  y: number;
  breached?: boolean;
  seen?: boolean;
}

export interface CampfireData {
  id: string;
  x: number;
  y: number;
  roomId: number;
  rested?: boolean;
  npc?: {
    name: string;
    title: string;
    greeted?: boolean;
    traded?: boolean;
    offerItem: Item;
    price: number;
  };
}

export interface EchoRoomData {
  roomId: number;
  triggered: boolean;
  echoes: { x: number; y: number; trapX: number; trapY: number; label: string }[];
}

export type BranchId = 'flooded_undercroft' | 'sunken_ossuary' | 'obsidian_vaults';

export interface BranchStairsData {
  x: number;
  y: number;
  branchId: BranchId;
  name: string;
}

export interface BranchFloorData {
  branchId: BranchId;
  name: string;
  subFloor: 1 | 2;
  entryDepth: number;
  returnDepth: number;
  relicClaimed?: boolean;
  relicPos?: { x: number; y: number };
}

export interface FlareData {
  x: number;
  y: number;
  turns: number;
  /** A Vigil Candle: small and steady, and it comforts as well as shows (illumination.ts). */
  candle?: boolean;
}

export interface SconceData {
  id: string;
  /** The wall tile the sconce hangs on. */
  x: number;
  y: number;
  /** The floor tile in front of it (stand here and bump the wall). */
  fx: number;
  fy: number;
  lit: boolean;
  roomId: number;
  /** Put out by a guardian mid-fight: lighting it again steadies the hero who does. */
  snuffed?: boolean;
  /** Rare: a Wick vigil lamp. Lighting it costs the hero part of their own flame and shows every secret on the floor. */
  vigil?: boolean;
  /** Heroes told what a vigil lamp costs (their next bump lights it). */
  vigilAsked?: string[];
}

export interface ExplorerData {
  id: string;
  name: string;
  x: number;
  y: number;
  state: 'waiting' | 'helped';
  /** #2625: turns until they bleed out; none for one who can wait. */
  turnsLeft?: number;
  /** Who has been asked (first bump asks, the second bump gives). */
  askedBy?: string[];
  reward: Item;
}

export interface HeroEquipment {
  weapon: Item | null;
  armor: Item | null;
  ring: Item | null;
  // 1.5: absent on older saves, which is the same as empty (equipment.ts)
  head?: Item | null;
  hands?: Item | null;
  feet?: Item | null;
  ring2?: Item | null;
  trinket?: Item | null;
  trinket2?: Item | null;
}

export interface LoadoutPreset {
  name?: string;
  weaponId: string | null;
  offhandId?: string | null;
  /** 1.5: item ids for every slot (equipment.ts). Older sets have only the two above. */
  worn?: Record<string, string | null>;
}

export interface Hero {
  /** What the run's omens do to this hero (engine.ts): seen from further off, sought sooner by the Hollow, a thinner mind. */
  trial?: { notice?: number; hollow?: number; drain?: number };
  /** What the aids chosen for this run multiply (aids.ts). */
  aid?: { hurt?: number; burn?: number; drain?: number };
  /** In a party: the aids this player chose for the run, [] for none. Missing until they have answered (aids.ts). */
  aids?: import('./aids').AidId[];
  id: string;
  heroClass: HeroClass;
  subclass: SubclassId;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  /** TODO #2: a shield-bearer waited this turn (holding the shield up); cleared by moving, attacking or using an item. */
  shieldUp?: boolean;
  /** TODO #15: turns left under puff-shroom spores (torch radius -1). */
  sporeTurns?: number;
  /** TODO #12: a wind gust is blowing across the hero this turn (torch radius -1). */
  gusting?: boolean;
  /** TODO #11: turns left on each coloured torch oil (Brimstone reveals traps and doors, Frost-Wick chills undead, Lumen widens sight). */
  oilTurns?: { brimstone?: number; lumen?: number; hunters?: number; spitfire?: number };
  /** Echoes of the Depths: turns until a charged artifact of that set can be woken again. */
  artifactBreath?: number;
  /** TODO #7: straight steps taken in one direction (momentum for a spear lunge); reset by any non-move action. */
  momentum?: number;
  momentumDir?: { dx: number; dy: number };
  /** TODO #2: the shield's arc faces this way (unit steps): set by the last step, or toward the nearest foe on a wait. */
  facingX?: number;
  facingY?: number;
  shieldRegenAccum: number;
  weaponCharges: number;
  maxWeaponCharges: number;
  weaponChargeAccum: number;
  /** TW-804: half a weapon art charge banked from an opening/flank blow; a second converts into +1 charge. */
  artHalfCharge?: boolean;
  comboCount: number;
  /** Hard: the turn of the last healing draught (difficulty.ts). */
  draughtAt?: number;
  rage: number;
  level: number;
  exp: number;
  expToNext: number;
  strength: number;
  /** Retired by the torch (gameplay depth phase 2); kept only so pre-torch saves can be read. */
  hunger: number;
  /** Torch fuel, 0..TORCH_MAX (core/light.ts). Absent on pre-torch saves: read it with torchFuel(). */
  torchFuel?: number;
  /** One Ember Left: nothing puts fuel back in this torch. */
  singleLight?: boolean;
  /** How brightly the torch burns: bright (default), low, doused. */
  torchStance?: 'bright' | 'low' | 'doused';
  /** Sanity 0..100 (sanity.ts); absent = 100. */
  sanity?: number;
  /** Turns spent in bad light lately: the grace before sanity starts to go. */
  darkTurns?: number;
  /** Turns left on a Wick-Keeper's Cordial: the dark costs a quarter as much. */
  sanityWard?: number;
  /** Preparation bought from a merchant for the next floor (TW-931, merchantServices.ts). */
  nextFloorPrep?: { depth: number; kinds: ('danger' | 'prize' | 'way')[] };
  /** How far The Hollow has noticed this hero, 0..100, and the last warning stage announced (hollow.ts). */
  hollowNotice?: number;
  hollowStage?: number;
  /** The Hollow has been seen this run, harmlessly or not (hollow.ts firstGlimpse). */
  hollowSeen?: boolean;
  /** The floor the wait for a first glimpse is counted on, and the turn it ends. */
  glimpseFloor?: number;
  glimpseAt?: number;
  /** Legendary artifacts (legendaries.ts): per-floor use of the Governor and the Emberwake oil cap. */
  artifactState?: { depth: number; oil: number; ward: boolean };
  /** Drain Lantern: shut while its bearer stands in water. */
  lanternSealed?: boolean;
  /** Regions where the travelling artisan has shown this hero her commission. */
  commission?: RegionId[];
  /** Round 2: relics held for the run (ids from relics.ts), and the three on offer after a boss, if any. */
  runRelics?: string[];
  /** Power on loan (bargains.ts): one at a time. */
  bargain?: import('./bargains').Bargain;
  relicOffer?: string[];
  /** Round 2 sword trait: a foe missed or grazed you, so your next hit deals +30%. */
  riposte?: boolean;
  /** Round 2: an upgrade edge waiting to be chosen (the item, and its two edges). */
  edgeOffer?: { itemId: string; options: string[] };
  gold: number;
  /** Inventory overhaul: backpack slots (inventoryRules.ts); absent = the base size. */
  packSlots?: number;
  /** Pack Straps bought: each pouch holds this many more of every kind. */
  pouchBonus?: number;
  /** Slots owed for a curse lifted on credit (#2615), until this many new floors are reached. */
  packDebt?: { slots: number; floors: number };
  /** Floors left behind with the torch never out, and what that practice was turned into (#2614). */
  torchCraft?: { floors: number; pick?: 'wide' | 'long' };
  /** Regional mechanics this hero has had explained (regionMechanics.ts). */
  lessons?: string[];
  /** Optional rules that salvage matching pickups automatically. Off unless the player turns them on. */
  autoSalvage?: import('./inventoryRules').AutoSalvageRules;
  /** Wands the player chose to attune to, newest first (attunement.ts, #2795). */
  attuned?: string[];
  /** #55: Smart auto-pickup filters. */
  autoPickup?: import('./inventoryRules').AutoPickupConfig;
  /** #56: 2-slot quick-swap loadout presets. */
  loadouts?: [LoadoutPreset?, LoadoutPreset?];
  activeLoadout?: 0 | 1;
  /** #58: Salvage crafting materials (Scrap & Arcane Dust). */
  salvageMaterials?: { scrap: number; arcaneDust: number };
  /** Undying armour: the floor it last saved the wearer on. */
  undyingFloor?: number;
  /** Rests, limits and charges of what the hero's gear does (actions/gear.ts). */
  gear?: import('./actions/gear').GearState;
  /** Counter for Item.acquired. */
  acquireSeq?: number;
  attackSkill: number;
  defenseSkill: number;
  viewDistance: number;
  equipment: HeroEquipment;
  inventory: Item[];
  quickslots: (string | null)[]; // item ids
  statuses: StatusEffect[];
  dewVial: number;
  maxDewVial: number;
  talentPoints: number;
  talents: Record<string, number>;
  pendingLevelUpChoices?: LevelUpChoice[];
  sneaking?: boolean;
  pinnedTalent?: string;
  expeditionUpgrade?: { choice: 'light' | 'shield'; used: boolean };
  lastTargetEnemyId?: string | null;
  /** Legacy (old saves): the dark used to hurt after a one-floor grace. Unused now. */
  starvingGraceFloor?: number;
  /** Second Wind talent: the floor it last fired on (once per floor). */
  secondWindFloor?: number;
  /** gameplay depth phase 3: Tempo's cooldown (turn it is ready again) and Ember Heart's once-per-floor mark */
  tempoReadyAt?: number;
  emberHeartFloor?: number;
  /** #41: Cross-class relic synergy tracking. */
  arcaneDuelTurns?: number;
  arcaneDuelChargeAt?: number;
  /** #43: Mirror of Unmaking respec used once per expedition. */
  mirrorUsed?: boolean;
  /** #2607: Last major action taken by the hero (for mimic foes). */
  lastHeroAction?: 'attack' | 'move' | 'wait' | 'cast';
  /** #2603, #2604: a free preparation on offer (boss threshold or new region). */
  prepOffer?: import('./actions/prep').PrepOffer;
  /** #2604: Post-boss preparation choice for the upcoming region. */
  regionPrepBonus?: { region: RegionId; choice: 'traversal' | 'defense' };
  /** Endless Abyssal Descent: extra relic slot granted at milestone echo kills (max +1). */
  abyssalRelicBonus?: number;
  /** Overflow Paragon infusions earned at high levels once talent nodes fill up. */
  abyssalInfusions?: Record<string, number>;
  /** Level-18 class keystone cooldown tracking. */
  keystoneReadyAt?: number;
  /** When Torch-Eater's Lens may feed the torch again. */
  lensReadyAt?: number;
  /** The three things a kept abyss contract offers this hero. */
  abyssalCacheOffer?: AbyssalCacheOptionId[];
  /** Runecaster Rift Surge cast counter. */
  riftCount?: number;
  /** before 1.5; now counted on each ring (Item.wornTurns) */
  ringEquipTurns?: number;
  /** Competitive matches: weapon, armor and one ring, and artifacts that work from the pack (equipment.ts). */
  threeSlots?: boolean;
  kills: number;
  damageDealt: number;
  damageTaken: number;
  itemsUsed: number;
  deepestFloor: number;
}

export interface LogEntry {
  id: number;
  turn: number;
  text: string;
  tone: 'info' | 'combat' | 'danger' | 'positive' | 'loot' | 'boss' | 'system';
  /** Phase 6: competitive matches — only these teams may read the line (absent = everyone). */
  teams?: number[];
}

export type ChallengeId =
  | 'badder_bosses'
  | 'hostile_champions'
  | 'on_diet'
  | 'into_darkness'
  | 'scarce_healing'
  | 'small_pack'
  | 'volatile_dungeon'
  | 'unstable_magic'
  | 'restricted_gear'
  // content expansion
  | 'silent_depths'
  | 'iron_expedition'
  | 'forgotten'
  // endings round: each opened by something found or done
  | 'keen_hunters'
  | 'lean_markets'
  | 'restless_dark'
  | 'thin_mind'
  // replay round: each changes how a run is played, none adds health or damage
  | 'cold_lamps'
  | 'bound_gear'
  | 'forewarned';

export type AbyssalEchoTraitId = 'echo_tide' | 'echo_eclipse' | 'echo_overclock' | 'echo_tithe';

export type AbyssalCacheOptionId = 'cache_upgrade' | 'cache_spark' | 'cache_restore';

export interface AbyssalContract {
  depth: number;
  kind: 'blood_tithe' | 'dark_pact' | 'iron_trial' | 'boss_echo' | 'doused_delve' | 'room_breaker' | 'unbroken_flame';
  name: string;
  desc: string;
  status: 'active' | 'done' | 'failed';
  startKills: number;
  startEnvKills?: number;
  startDarkKills?: number;
  killTarget?: number;
  rewardGold: number;
  rewardItem: string;
}

export interface GameConfig {
  seed: string;
  difficulty: 'normal' | 'hard';
  heroClass: HeroClass;
  maxDepth: number;
  challenges?: ChallengeId[];
  ascensionLevel?: number;
  /** Round 2 Hearth unlocks this run may draw on (relics, set pieces); empty for daily and shared-seed runs. */
  unlockedRelics?: string[];
  unlockedEncounters?: string[];
  unlockedBoons?: string[];
  /** Classes whose alternate kit is unlocked. */
  unlockedKits?: string[];
  /** Start with the class's alternate kit (a Hearth unlock): the healing potion swapped for a sidegrade. */
  altKit?: boolean;
  /** Heroic class variant (#2585 item 12): unlocked by a win with the class; 3/4 max HP, no starting potions, ×1.5 score. */
  heroic?: boolean;
  /** Endless Depths (#2585 item 12): the run carried on past the final boss. */
  endless?: boolean;
  /** Standalone Endless ("Abyssal Descent"): start directly at Depth 26 with an accelerated draft. */
  abyssalStart?: boolean;
  /** Boss Rush (#2585 item 8): the five bosses back to back, with a pick-1-of-3 draft before each. */
  bossRush?: boolean;
  /** Endless Boss Rush: continue past Stage 5 into scaling remixed stages. */
  endlessRush?: boolean;
  /** Boss practice (#2601): the stage (0-4) fought with a fixed kit; see runModes.ts. */
  practice?: number;
  /** Endings round: set by the page, never by the engine. This run's own id (its record and rewards are filed under it). */
  runId?: string;
  /** Whether the player chose this seed (runRecord.ts runEntryOf); a seeded run earns no Hearth, Ascension or class badges. */
  entry?: 'random' | 'seeded';
  /** Another way to set out (origins.ts). */
  origin?: import('./origins').OriginId;
  /** Earlier heroes of the player's own this dungeon may hold a trace of (legacy.ts). */
  legacy?: import('./legacy').LegacyTrace[];
  /** Lore pages the player had when an ordinary run began: a region's three give health only the first time. Left out of runs that are the same for everyone. */
  loreKnown?: string[];
  /** Set rooms met on the player's last runs, which come up less on this one (recentRooms.ts). It changes the floors, so a run code carries it. */
  recentRooms?: string[];
  /** A one-idea scenario with a fixed kit and goal (#2638). */
  scenario?: 'one_ember';
  /** Aids for a gentler run, fixed at its start (aids.ts). No Ascension, no board. */
  aids?: import('./aids').AidId[];
  /** #57: Classic roguelike unidentified potions/scrolls mode. */
  mysteryConsumables?: boolean;
  /** "I know the genre": floors 1 to 3 hold no teaching company (TW-809). It changes those floors, so a run code carries it. */
  knowsGenre?: boolean;
  /** The version of the floors and of the rules this run began on (versions.ts). Set by the page; the engine ignores them. */
  gen?: number;
  rules?: number;
}

export interface SchedulerEntry {
  actorId: string;
  nextTime: number;
}

export interface GameState {
  version: number;
  config: GameConfig;
  /** Content expansion §11: a daily or weekly run's recorded calls, for the verified leaderboard (rankedRun.ts). */
  rankedLog?: import('./rankedRun').RankedLog;
  turn: number;
  time: number;
  /** Floor and tile the last action ended on, so that the next is known for a step or a wait, also after a load. */
  actedFrom?: string;
  currentDepth: number;
  floors: Record<number, DungeonFloor>;
  hero: Hero;
  scheduler: SchedulerEntry[];
  identifiedTemplates: string[];
  potionAliases: Record<string, { color: string; label: string }>;
  scrollAliases: Record<string, { rune: string; label: string }>;
  itemNotes?: Record<string, string>;
  partialClues?: Record<string, string>;
  visitedRegions?: RegionId[];
  /** Lore pages found on this run. */
  lorePages?: string[];
  rngState: number;
  nextEntityId: number;
  log: LogEntry[];
  status: 'playing' | 'victory' | 'dead';
  hasAmulet?: boolean;
  ascending?: boolean;
  causeOfDeath: string;
  /** Per-floor timeline and damage-by-source for the run summary (polish plan phase 3). */
  runStats?: import('./runStats').RunStats;
  /** Achievements already announced this run (phase 4). */
  runAchievements?: string[];
  score: number;
  discoveredEnemies: EnemyKind[];
  /** Floors entered since the last notable find (weapon, armour, ring, wand, artifact, upgrade scroll) (#2585 item 11). */
  pityDry?: number;
  /** Boss Rush progress (#2585 item 8): stage 0-4, and the draft on offer (item templates) when one is open. */
  rush?: { stage: number; draft: string[] };
  /** What the hero picked up on each floor, for the stairs tally (#2585 item 11). */
  /** Gold found this run, spent or not (the score counts it; economy.ts goldScore). Absent on older saves. */
  goldFound?: number;
  floorFinds?: Record<number, { items: number; gold: number; notable: string[] }>;
  /** This floor's optional mini-goal (#2589 item 7), and how many were met this run. */
  bounty?: FloorBounty | null;
  bountiesDone?: number;
  /** Depth on which the early-floor 'cling to life' save was used (#2589 item 2). */
  dotMercyFloor?: number;
  /** Starting boons on offer (#2589 item 8) until one is picked, and the one picked. */
  boonOffer?: string[];
  boon?: string;
  /** #48: Weapon family mastery feat kills this run. */
  weaponMasteryKills?: Record<string, number>;
  /** #50: Endless Abyssal Descent floor contract & cleared count. */
  abyssalContract?: AbyssalContract | null;
  abyssalDepthsCleared?: number;
  abyssalEchoesFelled?: number;
  /** Environmental kills & low-light kills counters for tactical Abyssal contracts. */
  envKills?: number;
  darkKills?: number;
  /** What this run will be remembered by (chronicle.ts). */
  chronicle?: import('./chronicle').Chronicle;
  /** Who has been met on this run, what was done, and who is due back (meetings.ts). */
  threads?: import('./meetings').Threads;
  /** How it ended, once it has ended well (endings.ts). */
  ending?: import('./endings').EndingId;
  /** #53: Merchant reputation points earned from bounties and rescues. */
  merchantReputation?: number;
}

export interface FloorBounty {
  depth: number;
  kind: 'untouched' | 'swift' | 'elite' | 'secret' | 'hunter' | 'survey' | 'unsprung';
  goal: string;
  status: 'active' | 'done' | 'failed';
  startTurn: number;
  startDamage: number;
  startKills: number;
  turnLimit?: number;
  killTarget?: number;
  targetId?: string;
  secretsAtStart?: number;
  /** survey: rooms to map, and how many are mapped so far */
  roomTarget?: number;
  rooms?: number;
  rewardGold: number;
  rewardItem: string;
}

export type SimEvent = (
  | { type: 'floor_changed'; depth: number }
  | { type: 'actor_moved'; actorId: string; fromX: number; fromY: number; toX: number; toY: number; /** thrown there by a kick or a shove, not walked */ shoved?: boolean }
  /** A kick at (x, y), along (dx, dy). Where it sends a foe follows as an `actor_moved`; a keg follows as `barrel_rolled`. */
  | { type: 'kick'; actorId: string; targetId?: string; x: number; y: number; dx: number; dy: number }
  | { type: 'telegraph_evaded'; heroId: string; enemyId: string }
  | { type: 'attack'; attackerId: string; defenderId: string; damage: number; hit: boolean; surprise: boolean; crit: boolean; x: number; y: number; graze?: boolean; tactical?: { flank: boolean; opening: boolean; recovery: boolean } }
  | { type: 'damage'; targetId: string; amount: number; source: string; x: number; y: number; color?: string }
  | { type: 'heal'; targetId: string; amount: number; x: number; y: number }
  | { type: 'death'; actorId: string; x: number; y: number; isHero: boolean; isBoss?: boolean }
  | { type: 'projectile'; fromX: number; fromY: number; toX: number; toY: number; color: string; style?: 'arrow' | 'bolt' | 'fire' | 'magic' | 'lightning' | 'frost' | 'corruption' | 'poison' | 'shadow' | 'holy' | 'arcane' | 'blast' | 'disintegration'; actorId?: string }
  | { type: 'door_toggled'; x: number; y: number; open: boolean }
  /** A kicked keg on its way from one tile to another; `smashed` when it breaks where it stops. */
  | { type: 'barrel_rolled'; kind: BarrelKind; fromX: number; fromY: number; toX: number; toY: number; smashed: boolean }
  /** A creature throws itself at a latched door; `broken` when the door gives way. */
  | { type: 'door_battered'; x: number; y: number; broken: boolean }
  /** Water froze over, or ice went back to water. */
  | { type: 'ice_changed'; x: number; y: number; frozen: boolean }
  /** A region's own mechanic at work (regionMechanics.ts); a watcher's call runs to (toX, toY). */
  | { type: 'region_fx'; kind: 'sweep' | 'gate_down' | 'gate_up' | 'gate_broken' | 'crystal' | 'watcher' | 'vent' | 'odd'; x: number; y: number; toX?: number; toY?: number }
  | { type: 'chest_opened'; x: number; y: number }
  /** Something done with the hands (#2708, #2721-#2729): shown, never waited for. (toX, toY) is who or what it is done to. */
  | { type: 'gesture'; actorId: string; kind: 'drink' | 'read' | 'eat' | 'pour' | 'open' | 'unlock' | 'help' | 'give'; x: number; y: number; toX?: number; toY?: number; color?: string }
  /** #2726: something came out of the alchemy pot at (x, y); `parts` ingredients went in. */
  | { type: 'brewed'; actorId: string; x: number; y: number; parts: number; color: string }
  | { type: 'trap_triggered'; x: number; y: number; kind: TrapKind }
  | { type: 'explosion'; x: number; y: number; radius: number; color: string }
  /** a party found a page: it goes in each player's own journal */
  | { type: 'lore_found'; loreId: string }
  | { type: 'item_pickup'; x: number; y: number; itemName: string; /** rarity rank 0–5 (itemRarity.ts) */ rarity?: number; /** coins picked up */ gold?: number; /** a pile worth a flourish */ hoard?: boolean }
  /** Economy overhaul: a merchant is met for the first time; and coin changed hands. */
  | { type: 'merchant_met'; kind: import('./economy').MerchantKind; title: string; subtitle: string; x: number; y: number; actorId?: string }
  | { type: 'transaction'; kind: 'buy' | 'sell' | 'service'; gold: number; x: number; y: number; actorId?: string }
  | { type: 'pack_full'; x: number; y: number; itemId: string; itemName: string }
  | { type: 'status_applied'; targetId: string; kind: StatusKind; x: number; y: number }
  | { type: 'boss_telegraph'; enemyId: string; x: number; y: number; stage: number; /** round 2: the move's name, shown in place of PUMPING UP! */ label?: string; pose?: import('./encounter').BossPose; /** boss turns until it lands */ turns?: number; kind?: EnemyKind }
  /** A guardian's attack was broken, or landed on `tiles`. */
  | { type: 'boss_attack'; enemyId: string; x: number; y: number; move: string; pose?: import('./encounter').BossPose; result: 'hit' | 'missed' | 'broken'; tiles: { x: number; y: number }[]; kind?: EnemyKind }
  /** A guardian has seen the heroes and rises to meet them. Its ties are on the floor by now. */
  | { type: 'boss_awake'; kind: EnemyKind; enemyId: string; x: number; y: number; name: string }
  /** A guardian is dead and its arena is settling. */
  | { type: 'boss_fallen'; kind: EnemyKind; x: number; y: number }
  | { type: 'sconce_snuffed'; x: number; y: number }
  | { type: 'boss_phase'; enemyId: string; phase: number; x: number; y: number; name: string; kind?: EnemyKind }
  | { type: 'boss_warded'; enemyId: string; x: number; y: number }
  | { type: 'boss_ward_broken'; enemyId: string; x: number; y: number; name: string }
  | { type: 'enemy_alert'; enemyId: string; state: import('./awareness').AlertCue; x: number; y: number }
  | { type: 'zap_fx'; wandKind: string; fromX: number; fromY: number; toX: number; toY: number; color: string }
  | { type: 'lightning_arc'; points: { x: number; y: number }[]; color: string }
  /** Omens in the dark (darkOmens.ts): an unseen foe is heard from (x, y). */
  | { type: 'distant_sound'; x: number; y: number; kind: EnemyKind }
  /** Sanity (psyche.ts): something only this hero sees or hears. Never real, never about the game's numbers. */
  | { type: 'psyche'; heroId: string; cue: import('./psyche').PsycheCueKind; tier: number; x: number; y: number }
  /** The Hollow (hollow.ts): it has come, turned hostile, or gone. */
  | { type: 'hollow_stir'; enemyId: string; phase: 'stalk' | 'hunt' | 'fade'; x: number; y: number }
  /** A mark only the dark shows was read (spectral.ts). */
  | { type: 'spectral_read'; x: number; y: number }
  | { type: 'sign_read'; x: number; y: number; by: import('./hiddenSigns').SeeBy }
  | { type: 'echo'; echo: string; x: number; y: number; figures: import('./echoes').EchoFigure[] }
  /** A sealed way was noticed, or has opened (sealedWays.ts). */
  | { type: 'meeting_answered'; x: number; y: number; meeting: import('./meetings').MeetingId; option: string }
  | { type: 'way_sensed'; x: number; y: number; seal: import('./wayAnswers').SealId }
  | { type: 'way_opened'; x: number; y: number; seal: import('./wayAnswers').SealId; forced: boolean }
  | { type: 'veil_parted'; x: number; y: number; kind: import('./veiled').VeiledKind }
  | { type: 'strange_used'; x: number; y: number; room: string }
  | { type: 'legacy_met'; id: string; name: string; kind: import('./legacy').LegacyKind; x: number; y: number }
  /** The run is over: `ending` for one that ended well, none for a practice win. */
  | { type: 'run_end'; outcome: 'victory' | 'dead'; ending?: import('./endings').EndingId; x: number; y: number }
  /** #39: Haunted echo-room replays a ghostly silhouette hinting at a trap location. */
  | { type: 'echo_replay'; x: number; y: number; trapX: number; trapY: number; label: string }
  | { type: 'region_enter'; region: RegionId; depth: number; title: string; subtitle: string; /** first floor of the region: the title sequence plays */ chapter?: boolean }
  /** World building (worldLore.ts): a journal entry was uncovered at (x, y). `landmark` names a landmark seen for the
   *  first time (the camera turns to it); `quiet` adds the entry without the on-screen beat. */
  | { type: 'discovery'; entry: string; x: number; y: number; landmark?: string; readerId?: string; quiet?: boolean }
  /** A worn property did something (actions/gear.ts): at the foe it struck, or at the hero. */
  | { type: 'gear_trigger'; heroId: string; affix: string; theme: import('./affixData').GearTheme; x: number; y: number }
  | { type: 'item_upgraded'; itemId: string; itemName: string; level: number; kind: 'upgrade' | 'enchant'; x: number; y: number }
  | { type: 'level_up'; level: number; x: number; y: number; actorId?: string; statsText?: string }
  | { type: 'search_pulse'; x: number; y: number; found: number }
  | { type: 'challenge_prompt'; challengeId: string }
  /** The hero walked into an unused forge station: ask before it is worked. */
  | { type: 'station_prompt'; stationId: string }
  | { type: 'log'; entry: LogEntry }
  | { type: 'state_updated' }
  /** Phase 4: a wall sconce was relit (wx, wy = the wall tile; x, y = the floor tile in front). */
  | { type: 'sconce_lit'; x: number; y: number; wx: number; wy: number }
  /** #82: Ally combo detonation / assist callout. */
  | { type: 'combo_assist'; attackerId: string; setterId: string; enemyId: string; comboName: string; bonusDamage: number; x: number; y: number }
  /** A run achievement was met (polish plan phase 4); the UI persists and toasts it. */
  | { type: 'achievement'; id: string }
) & {
  /** Internal competitive audience for source-less cosmetic events. Removed before delivery. */
  effectAudience?: number[];
  /** Teams allowed to see the source identity at emission time. Never sent to clients. */
  sourceAudience?: number[];
};
