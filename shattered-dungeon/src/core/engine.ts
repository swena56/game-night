import { acceptQuest, claimQuest, isQuestDone, questKind, questOnHeroHit, questOnKill, questOnStep } from './quests';
import { bumpRunCounter, markFlawless, recordFloor, recordHeroDamage } from './runStats';
import { achievementsFor } from './meta';
import {
  DIRS_8,
  TileType,
  type ChallengeRoomData,
  type DungeonFloor,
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
import { bresenhamLine, chebyshev, computeFOV, getTile, hasLineOfSight, inBounds, isPassable, isSolid } from './fov';
import { findPath } from './pathfinding';
import {
  ALCHEMY_RECIPES,
  ASCENSION_DEFS,
  CHALLENGE_DEFS,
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
  applyEliteAffix,
} from './content';
import { collectLorePage, loadBonesCache, clearBonesCache, type BonesCacheEntry } from '../save/storage';
import { ALL_RINGS, ALL_WANDS, generateFloor, isBossDepth } from './dungeon';
import { applyStatus, forecastStatusDamage, hasStatus, removeStatus, tickStatuses, type DotForecast } from './status';
import { bountyLabel, evaluateBounty, rollFloorBounty, BOUNTY_META } from './bounty';
import { boonRing, getBoon, rollBoonOffer } from './boons';
import { rollRushDraftItems } from './bossRush';
import { computeHitChance, estimateThreat, type ThreatRating, getEffectiveStrength, getHeroAttackDelay, getHeroMoveDelay, resolveHeroAttack, willSurpriseAttack } from './combat';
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
import { getEnemyIntentLabel, isShieldFacing, isWarded, propagateNoise, runEnemyTurn } from './ai';

export const SAVE_VERSION = 1;
const MAX_LOG_ENTRIES = 120;

/** A saved run that can't be restored (damaged, or written by a newer build). */
export class SaveLoadError extends Error {}

/**
 * Bring a stored run up to the current save format, or throw SaveLoadError when it isn't a usable run.
 * Add a step here (and bump SAVE_VERSION) whenever GameState changes shape: `if (v < 2) { ...; v = 2; }`.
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
  // Fields added after version 1 shipped: fill the defaults older saves lack
  s.log = Array.isArray(s.log) ? s.log : [];
  s.scheduler = Array.isArray(s.scheduler) ? s.scheduler : [];
  s.identifiedTemplates = Array.isArray(s.identifiedTemplates) ? s.identifiedTemplates : [];
  s.discoveredEnemies = Array.isArray(s.discoveredEnemies) ? s.discoveredEnemies : [];
  s.visitedRegions = Array.isArray(s.visitedRegions) ? s.visitedRegions : ['sewers'];
  s.itemNotes = s.itemNotes && typeof s.itemNotes === 'object' ? s.itemNotes : {};
  s.partialClues = s.partialClues && typeof s.partialClues === 'object' ? s.partialClues : {};
  migrateTalentIds(hero);
  // Originality pass (phase 4): old enemy and badge ids
  migrateFloorEnemyIds(floors);
  s.discoveredEnemies = (s.discoveredEnemies as string[]).map((k) => migrateEnemyKind(k)) as GameState['discoveredEnemies'];
  if (Array.isArray(s.runAchievements)) s.runAchievements = s.runAchievements.map((a) => LEGACY_ACHIEVEMENT_IDS[a] ?? a);
  s.version = SAVE_VERSION;
  return s as GameState;
}

/** Damage sources the early-floor save covers (#2589 item 2): ticks and clouds, not hits. */
const DOT_SOURCES = new Set(['poison', 'burning', 'bleeding', 'caustic ooze', 'toxic gas', 'starvation', 'fire']);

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

  constructor(config: GameConfig, existingState?: GameState, opts: { preserveFov?: boolean } = {}) {
    this.events = new EventBus();
    // Run summary bookkeeping: note each floor arrival from the one place every floor change announces itself
    this.events.subscribe((ev) => {
      if (ev.type === 'floor_changed' && this.state) recordFloor(this.state, ev.depth);
      // Achievements (phase 4): re-checked whenever the run's state settles; each one announced once per run
      if ((ev.type === 'state_updated' || ev.type === 'death' || ev.type === 'floor_changed') && this.state) this.checkAchievements();
    });

    if (existingState) {
      this.state = JSON.parse(JSON.stringify(existingState)) as GameState;
      this.rng = new SeededRNG(this.state.rngState);
      this.rng.setState(this.state.rngState);
      this.scheduler = new TurnScheduler(this.state.scheduler);
      this.logSeq = (this.state.log[this.state.log.length - 1]?.id ?? 0) + 1;
      GameEngine.refreshSavedNames(this.state);
      if (!opts.preserveFov) {
        this.recomputeFOV();
      }
      return;
    }

    this.rng = new SeededRNG(config.seed);
    this.scheduler = new TurnScheduler();
    const aliases = generateAliases(this.rng);

    let nextEntityId = 1;
    const allocId = () => `e_${nextEntityId++}`;

    // Initialize chosen Hero Class from HERO_CLASS_DEFS
    const classDef = HERO_CLASS_DEFS[config.heroClass] ?? HERO_CLASS_DEFS.warrior;
    const startWeapon = createItemFromTemplate(classDef.weapon, allocId(), { identified: true });
    const startArmor = createItemFromTemplate('cloth_armor', allocId(), {
      identified: true,
      hasSeal: classDef.hasSeal,
    });
    const startInv = classDef.startItems
      .map((entry) => createItemFromTemplate(entry.tpl, allocId(), { quantity: entry.qty ?? 1, identified: true }))
      .filter((it) => !(config.heroic && it.category === 'potion')); // Heroic: no starting potions
    const quickslots: (string | null)[] = [
      startInv[0]?.id ?? null,
      startInv[1]?.id ?? null,
      startInv[2]?.id ?? null,
      startWeapon.templateId === 'mages_staff' ? startWeapon.id : startInv[3]?.id ?? null,
    ];

    const asc = config.ascensionLevel ?? 0;
    const startMaxHp = Math.round(((asc >= 5 ? 18 : 20) + (classDef.bonusHp ?? 0)) * (config.heroic ? 0.75 : 1));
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
      weaponCharges: classDef.id === 'duelist' ? 3 : 2,
      maxWeaponCharges: classDef.id === 'duelist' ? 3 : 2,
      weaponChargeAccum: 0,
      comboCount: 0,
      rage: 0,
      level: 1,
      exp: 0,
      expToNext: 10,
      strength: 10,
      hunger: 0,
      gold: 0,
      attackSkill: 10,
      defenseSkill: 5,
      viewDistance: 8,
      equipment: {
        weapon: startWeapon,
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
      starvingGraceFloor: 0,
      ringEquipTurns: 0,
      kills: 0,
      damageDealt: 0,
      damageTaken: 0,
      itemsUsed: 0,
      deepestFloor: 1,
    };

    const floor1Seed = (hashSeed(config.seed) ^ hashSeed('floor-1')) >>> 0;
    const floor1 = generateFloor(1, floor1Seed, config.difficulty, allocId, config.maxDepth);
    hero.x = floor1.entrance.x;
    hero.y = floor1.entrance.y;

    this.state = {
      version: SAVE_VERSION,
      config,
      turn: 0,
      time: 0,
      currentDepth: 1,
      floors: { 1: floor1 },
      hero,
      scheduler: [],
      identifiedTemplates: [...classDef.identified],
      potionAliases: aliases.potionAliases,
      scrollAliases: aliases.scrollAliases,
      itemNotes: {},
      partialClues: {},
      visitedRegions: ['sewers'],
      rngState: this.rng.getState(),
      nextEntityId,
      log: [],
      status: 'playing',
      causeOfDeath: '',
      score: 0,
      discoveredEnemies: [],
    };

    this.initSchedulerForFloor(floor1);
    this.applyChallengesToFloor(floor1);
    this.recomputeFOV();
    this.addLog(`You descend into the ${REGION_META.sewers.name} as a ${classDef.name} (Seed: ${config.seed}).`, 'system');
    this.addLog(classDef.tagline, 'info');
    if (asc > 0) {
      const aDef = ASCENSION_DEFS[Math.min(5, asc)];
      this.addLog(`Ascension ${asc} active: ${aDef.rule}`, 'boss');
    }
    this.trySpawnBonesOnFloor(floor1);
    if (config.bossRush && config.maxDepth === 25) {
      this.state.rush = { stage: 0, draft: this.rollRushDraft(0) };
      this.addLog('⚔️ Boss Rush: draft a piece of kit, then face the five bosses back to back.', 'boss');
    } else {
      // Pick 1 of 3 starting boons (#2589 item 8), seeded so the daily run offers everyone the same three
      this.state.boonOffer = rollBoonOffer(config.seed);
      this.startFloorBounty(floor1);
    }
    this.syncMeta();
    recordFloor(this.state, this.state.currentDepth);
    this.events.emit({
      type: 'region_enter',
      region: 'sewers',
      depth: 1,
      title: `${REGION_META.sewers.name} — Floor 1`,
      subtitle: 'Damp stone tunnels beneath the sunken citadel',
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
    return new GameEngine(state.config, state, opts);
  }

  exportState(): GameState {
    this.syncMeta();
    return JSON.parse(JSON.stringify(this.state)) as GameState;
  }

  getFloor(): DungeonFloor {
    return this.state.floors[this.state.currentDepth];
  }

  getDisplayName(item: Item): string {
    const isId = item.identified || this.state.identifiedTemplates.includes(item.templateId);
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
    const enchantStr = item.enchant && isId ? `${item.enchant[0].toUpperCase() + item.enchant.slice(1)} ` : '';
    return `${enchantStr}${item.name}${lvlStr}${curseStr}`;
  }

  getItemDisplayColor(item: Item): string {
    const isId = item.identified || this.state.identifiedTemplates.includes(item.templateId);
    if (item.category === 'potion' && !isId) {
      return this.state.potionAliases[item.templateId]?.color ?? item.color;
    }
    return item.color;
  }

  isItemIdentified(item: Item): boolean {
    return item.identified || this.state.identifiedTemplates.includes(item.templateId);
  }

  private allocId(): string {
    return `e_${this.state.nextEntityId++}`;
  }

  private hasChallenge(id: string): boolean {
    return Boolean(this.state.config.challenges?.includes(id as any));
  }

  /** Tiles reachable on foot from the floor's entrance (closed doors count as open; barricades, locked doors don't). */
  private walkableFromEntrance(floor: DungeonFloor): Uint8Array {
    const w = floor.width;
    const seen = new Uint8Array(w * floor.height);
    const q = [floor.entrance.y * w + floor.entrance.x];
    seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop()!;
      const x = i % w;
      const y = (i / w) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= floor.height) continue;
          const j = ny * w + nx;
          if (seen[j]) continue;
          const t = floor.tiles[j].type;
          if (!isPassable(t, false) && t !== TileType.DoorClosed) continue;
          seen[j] = 1;
          q.push(j);
        }
      }
    }
    return seen;
  }

  /** True when the hero stands on this floor's perilous stairs (#2585 item 6). */
  public isOnPerilousStairs(): boolean {
    const f = this.getFloor();
    const h = this.state.hero;
    return !!f.perilousStairs && f.perilousStairs.x === h.x && f.perilousStairs.y === h.y;
  }

  /** The perilous floor (#2585 item 6): a forced twist (from generation), one elite, and a guaranteed upgrade scroll. */
  private makePerilous(floor: DungeonFloor): void {
    floor.perilous = true;
    const pool = floor.enemies.filter((e) => !e.isBoss && !e.isElite && !e.isAlly);
    if (pool.length > 0) {
      const e = pool[Math.floor(this.rng.next() * pool.length)];
      applyEliteAffix(e, this.rng.pick(['vampiric', 'explosive', 'swift', 'shielded'] as const));
      e.maxHp = Math.round(e.maxHp * 1.25);
      e.hp = e.maxHp;
    }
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
    if (floor.depth <= 1 || isBossDepth(floor.depth, this.state.config.maxDepth)) return;
    const dry = (this.state.pityDry ?? 0) + 1;
    if (dry < 3) {
      this.state.pityDry = dry;
      return;
    }
    const taken = new Set(floor.groundItems.map((g) => g.y * floor.width + g.x));
    const spots: { x: number; y: number }[] = [];
    for (const r of floor.rooms) {
      for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
        for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
          const t = getTile(floor, x, y);
          if (!t || t.type !== TileType.Floor || taken.has(y * floor.width + x)) continue;
          if (Math.hypot(x - floor.entrance.x, y - floor.entrance.y) < 4) continue;
          spots.push({ x, y });
        }
      }
    }
    if (spots.length === 0) {
      this.state.pityDry = dry;
      return;
    }
    const at = spots[Math.floor(this.rng.next() * spots.length)];
    const pool = [...ALL_RINGS, ...ALL_WANDS, 'scroll_upgrade', 'scroll_upgrade'];
    const tid = pool[Math.floor(this.rng.next() * pool.length)];
    const level = tid !== 'scroll_upgrade' && floor.depth >= 8 ? 1 : 0;
    floor.groundItems.push({ x: at.x, y: at.y, item: createItemFromTemplate(tid, this.allocId(), { level }) });
    floor.pityHint = true;
    this.state.pityDry = 0;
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

  private recordFind(item: Item, gold = 0): void {
    const d = this.state.currentDepth;
    this.state.floorFinds ??= {};
    const f = (this.state.floorFinds[d] ??= { items: 0, gold: 0, notable: [] });
    if (gold) {
      f.gold += gold;
      return;
    }
    f.items += 1;
    if (GameEngine.isNotableFind(item)) {
      f.notable.push(this.getDisplayName(item));
      this.state.pityDry = 0;
    }
  }

  private applyChallengesToFloor(floor: DungeonFloor): void {
    const ch = this.state.config.challenges ?? [];
    const asc = this.state.config.ascensionLevel ?? 0;
    // Endless Depths (#2585 item 12): +10% health and accuracy per floor past 25
    if (floor.depth > 25) {
      const k = 1 + 0.1 * (floor.depth - 25);
      for (const e of floor.enemies) {
        e.maxHp = Math.round(e.maxHp * k);
        e.hp = e.maxHp;
        e.attackSkill = Math.round(e.attackSkill * k);
        e.minDmg = Math.round(e.minDmg * (1 + 0.05 * (floor.depth - 25)));
        e.maxDmg = Math.round(e.maxDmg * (1 + 0.05 * (floor.depth - 25)));
      }
    }
    for (const e of floor.enemies) {
      if (asc >= 1) {
        e.maxHp = Math.round(e.maxHp * 1.15);
        e.hp = e.maxHp;
        e.attackSkill = Math.round(e.attackSkill * 1.15);
      }
      if (asc >= 4 && e.isBoss) {
        e.maxHp = Math.round(e.maxHp * 1.2);
        e.hp = e.maxHp;
      }
      if (asc >= 3 && !e.isBoss && !e.isElite && floor.depth >= 2 && this.rng.chance(0.085)) {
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
      for (const s of floor.shopItems) {
        s.price = Math.round(s.price * 1.15);
      }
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
      h.gold * 2 +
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
    const radius = hasStatus(hero.statuses, 'blindness') ? 1 : baseView;
    computeFOV(floor, hero.x, hero.y, radius, true);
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

  /** Easy / even / deadly for the hero as geared now (#2589 item 9). */
  public getThreat(enemy: Enemy): ThreatRating {
    return estimateThreat(this.getFloor(), this.state.hero, enemy);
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
    return false;
  }

  public isInShop(): boolean {
    const floor = this.getFloor();
    if (floor.shopItems.length === 0) return false;
    const cell = getTile(floor, this.state.hero.x, this.state.hero.y);
    if (!cell || cell.roomId < 0) return false;
    return floor.rooms[cell.roomId]?.kind === 'shop';
  }

  public planPathTo(tx: number, ty: number): { x: number; y: number }[] {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const occupied = new Set<number>();
    for (const e of floor.enemies) {
      if (e.hp > 0 && getTile(floor, e.x, e.y)?.visible) {
        occupied.add(e.y * floor.width + e.x);
      }
    }
    return findPath(floor, hero.x, hero.y, tx, ty, {
      levitating: hasStatus(hero.statuses, 'levitation'),
      avoidHazards: true,
      occupied,
      allowGoalOccupied: true,
    });
  }

  /**
   * Computes a path to the nearest unexplored walkable tile or visible ground item.
   */
  public findAutoExploreTarget(): { x: number; y: number } | null {
    const floor = this.getFloor();
    const hero = this.state.hero;
    if (this.getVisibleEnemies().length > 0) return null;

    // 1. Check nearby visible ground items first
    let bestItem: { x: number; y: number } | null = null;
    let bestItemDist = Infinity;
    for (const gi of floor.groundItems) {
      const c = getTile(floor, gi.x, gi.y);
      // skip items over a chasm or in lava: you can't walk there, and chasing one left auto-explore stuck
      if (c?.explored && c.type !== TileType.Chasm && c.type !== TileType.Lava && !(gi.x === hero.x && gi.y === hero.y)) {
        const d = chebyshev(hero.x, hero.y, gi.x, gi.y);
        if (d < bestItemDist) {
          bestItemDist = d;
          bestItem = { x: gi.x, y: gi.y };
        }
      }
    }
    if (bestItem && this.planPathTo(bestItem.x, bestItem.y).length > 0) {
      return bestItem;
    }

    // 2. Find nearest explored tile adjacent to an unexplored passable tile
    // (never inside a sealed challenge room: you can see in through the seal, but it's optional and unreachable)
    const sealedRooms = new Set(
      (floor.challengeRooms ?? [])
        .filter((c) => c.doorCoords?.some((d) => getTile(floor, d.x, d.y)?.type === TileType.SealedDoor))
        .map((c) => c.roomId)
    );
    let bestFrontier: { x: number; y: number } | null = null;
    let bestDist = Infinity;
    for (let y = 1; y < floor.height - 1; y++) {
      for (let x = 1; x < floor.width - 1; x++) {
        const cell = floor.tiles[y * floor.width + x];
        if (!cell.explored || !isPassable(cell.type, false)) continue;
        if (sealedRooms.has(cell.roomId) && !(this.getFloor().tiles[hero.y * floor.width + hero.x].roomId === cell.roomId)) continue;
        if (x === hero.x && y === hero.y) continue;
        let touchesUnexplored = false;
        for (const d of DIRS_8) {
          const nb = getTile(floor, x + d.dx, y + d.dy);
          if (nb && !nb.explored && nb.type !== TileType.Wall && nb.type !== TileType.Void) {
            touchesUnexplored = true;
            break;
          }
        }
        if (touchesUnexplored) {
          const dist = chebyshev(hero.x, hero.y, x, y);
          if (dist < bestDist) {
            bestDist = dist;
            bestFrontier = { x, y };
          }
        }
      }
    }
    return bestFrontier;
  }

  // ---------------- PLAYER ACTIONS ----------------

  public moveOrAct(dx: number, dy: number): boolean {
    if (this.state.status !== 'playing') return false;
    if (dx === 0 && dy === 0) return this.waitTurn();

    const hero = this.state.hero;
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

    // 1. Enemy on target tile -> Swap if Ally, else Melee Attack!
    const enemy = this.getEnemyAt(nx, ny);
    if (enemy) {
      if (enemy.isAlly) {
        if (enemy.kind === 'arcane_ward') {
          this.addLog('Your Arcane Ward holds this tile.', 'info');
          return false;
        }
        const ox = hero.x;
        const oy = hero.y;
        hero.x = enemy.x;
        hero.y = enemy.y;
        enemy.x = ox;
        enemy.y = oy;
        this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: hero.x, toY: hero.y });
        this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: hero.x, fromY: hero.y, toX: ox, toY: oy });
        this.addLog(`You swap places with allied ${enemy.name}.`, 'info');
        this.finishHeroAction(getHeroMoveDelay(hero));
        return true;
      }
      return this.attackEnemy(enemy);
    }

    // 1c. Push-Block Puzzle (#2580 item 5)
    if (cell.type === TileType.PushBlock) {
      const pushX = nx + dx;
      const pushY = ny + dy;
      const destCell = getTile(floor, pushX, pushY);
      if (
        destCell &&
        (destCell.type === TileType.Floor || destCell.type === TileType.PressurePlate) &&
        !this.getEnemyAt(pushX, pushY)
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

    // 1d. Locked Vault Gate (opened by Lever)
    if (cell.type === TileType.VaultGate) {
      this.addLog('This heavy iron vault gate is sealed. Find a lever on this floor to open it!', 'info');
      return false;
    }

    // 1b. Active Crystal Pylon -> smash it to strip the Ironclad Colossus's shield!
    if (cell.type === TileType.PylonActive) {
      cell.type = TileType.Floor;
      this.events.emit({ type: 'explosion', x: nx, y: ny, radius: 1, color: '#facc15' });
      this.addLog('⚡ You shatter the supercharged Crystal Pylon! The Ironclad Colossus is vulnerable again!', 'boss');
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
        this.addLog('You unlock the iron door with an Iron Key.', 'positive');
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
      let bx = barrel.x;
      let by = barrel.y;
      let hitTarget = false;
      for (let step = 0; step < 3; step++) {
        const tx = bx + dx;
        const ty = by + dy;
        const tc = getTile(floor, tx, ty);
        const hitEnemy = this.getEnemyAt(tx, ty);
        const hitBarrel = floor.barrels?.find((ob) => ob.intact && ob.id !== barrel.id && ob.x === tx && ob.y === ty);
        if (hitEnemy || hitBarrel || !tc || !isPassable(tc.type, false)) {
          if (hitEnemy) {
            bx = tx;
            by = ty;
          }
          hitTarget = true;
          break;
        }
        bx = tx;
        by = ty;
      }
      barrel.x = bx;
      barrel.y = by;
      if (hitTarget) {
        this.addLog(
          `You kick the ${barrel.kind === 'explosive' ? 'Powder Keg' : 'Oil Barrel'} — it smashes on impact!`,
          'combat'
        );
        this.detonateBarrel(barrel);
      } else {
        this.addLog(`You kick the ${barrel.kind === 'explosive' ? 'Powder Keg' : 'Oil Barrel'} across the floor!`, 'info');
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
      this.addLog('You pry open the treasure chest!', 'loot');
      this.finishHeroAction(1);
      return true;
    }

    // 5. Passability check (and diagonal corner protection)
    const levitating = hasStatus(hero.statuses, 'levitation');
    if (!isPassable(cell.type, levitating)) {
      return false;
    }
    if (dx !== 0 && dy !== 0) {
      const a1 = getTile(floor, hero.x + dx, hero.y);
      const a2 = getTile(floor, hero.x, hero.y + dy);
      if ((a1 && isSolid(a1.type)) || (a2 && isSolid(a2.type))) {
        return false;
      }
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
      if (!floor.crackingBridges) floor.crackingBridges = [];
      floor.crackingBridges.push({ x: fromX, y: fromY });
      this.addLog('The wooden bridge planks crack behind you!', 'danger');
    }
    hero.x = nx;
    hero.y = ny;

    // Lever puzzle trigger (#2580 item 5)
    if (cell.type === TileType.LeverOff) {
      cell.type = TileType.LeverOn;
      const puzzle = floor.puzzles?.find((p) => !p.solved && p.kind === 'lever' && p.leverX === nx && p.leverY === ny);
      if (puzzle) {
        puzzle.solved = true;
        const gateCell = getTile(floor, puzzle.gateX, puzzle.gateY);
        if (gateCell && gateCell.type === TileType.VaultGate) {
          gateCell.type = TileType.DoorOpen;
          this.events.emit({ type: 'door_toggled', x: puzzle.gateX, y: puzzle.gateY, open: true });
        }
        this.addLog('⚙️ You pull the iron lever — a distant vault gate grinds open!', 'positive');
      } else {
        this.addLog('You pull the iron lever.', 'info');
      }
      propagateNoise(floor, nx, ny, 5, this.events);
    }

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
      if (it && tpl) it.name = tpl.name;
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
  private pushEnemy(enemy: Enemy, dx: number, dy: number, by: string): void {
    if (!dx && !dy) return;
    const floor = this.getFloor();
    if (enemy.isBoss || enemy.kind === 'golem' || enemy.kind === 'gaol_bulwark' || enemy.scale >= 1.2) {
      this.addLog(`${enemy.name} is too heavy to budge.`, 'info');
      return;
    }
    const tx = enemy.x + dx;
    const ty = enemy.y + dy;
    const dest = getTile(floor, tx, ty);
    const slam = 2 + Math.floor(floor.depth / 3);
    const other = this.getEnemyAt(tx, ty);
    const heroThere = this.state.hero.x === tx && this.state.hero.y === ty;
    if (!dest || isSolid(dest.type) || dest.type === TileType.DoorClosed || heroThere) {
      this.addLog(`${by} slams ${enemy.name} into the ${dest && dest.type === TileType.DoorClosed ? 'door' : 'wall'} for ${slam}!`, 'combat');
      this.applyDamageToEnemy(enemy, slam, 'slam', false);
      return;
    }
    if (other) {
      const k = Math.max(1, slam - 1);
      this.addLog(`${by} knocks ${enemy.name} into ${other.name}: ${k} damage each!`, 'combat');
      this.applyDamageToEnemy(enemy, k, 'slam', false);
      if (other.hp > 0) this.applyDamageToEnemy(other, k, 'slam', false);
      return;
    }
    const fromX = enemy.x;
    const fromY = enemy.y;
    enemy.x = tx;
    enemy.y = ty;
    this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX, fromY, toX: tx, toY: ty });
    if (dest.type === TileType.Chasm) {
      this.addLog(`${by} sends ${enemy.name} tumbling into the chasm!`, 'positive');
      this.applyDamageToEnemy(enemy, enemy.hp + 999, 'the chasm', false);
    } else if (dest.type === TileType.Lava) {
      applyStatus(enemy.statuses, 'burning', 5, 2 + Math.floor(floor.depth / 4), 'lava');
      this.applyDamageToEnemy(enemy, slam * 2, 'lava', false);
      if (enemy.hp > 0) this.addLog(`${by} shoves ${enemy.name} into the lava!`, 'positive');
    } else if (dest.type === TileType.TrapHidden || dest.type === TileType.TrapRevealed) {
      this.addLog(`${by} shoves ${enemy.name} onto a trap!`, 'positive');
      triggerTrap(floor, tx, ty, { isHero: false, enemy }, this.state.hero, this.rng, this.events, this.makeEnvCallbacks());
      if (enemy.hp <= 0 && floor.enemies.includes(enemy)) this.applyDamageToEnemy(enemy, 0, 'trap', false);
    } else {
      this.addLog(`${by} knocks ${enemy.name} back.`, 'combat');
    }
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
    this.pushEnemy(enemy, Math.sign(tx - hero.x), Math.sign(ty - hero.y), 'Your kick');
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
    const floor = this.getFloor();
    const out: { x: number; y: number }[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const x = hero.x + dx;
        const y = hero.y + dy;
        const cell = getTile(floor, x, y);
        if (!cell || cell.type !== TileType.DoorOpen) continue;
        if (this.getEnemyAt(x, y)) continue;
        if (floor.groundItems.some((g) => g.x === x && g.y === y)) continue;
        if (floor.barrels?.some((b) => b.intact && b.x === x && b.y === y)) continue;
        out.push({ x, y });
      }
    }
    return out;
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
    for (const d of doors) {
      const cell = getTile(floor, d.x, d.y)!;
      cell.type = TileType.DoorClosed;
      this.events.emit({ type: 'door_toggled', x: d.x, y: d.y, open: false });
    }
    const hero = this.state.hero;
    propagateNoise(floor, hero.x, hero.y, hero.sneaking ? 1 : 3, this.events);
    this.addLog(doors.length === 1 ? '🚪 You pull the door shut.' : `🚪 You pull ${doors.length} doors shut.`, 'info');
    this.recomputeFOV();
    this.finishHeroAction(1);
    return true;
  }

  public waitTurn(): boolean {
    if (this.state.status !== 'playing') return false;
    this.finishHeroAction(1);
    return true;
  }

  /**
   * Rests turn-by-turn until full HP, starving, or any hostile enemy becomes visible.
   */
  public restUntilHealed(maxTurns = 80): number {
    if (this.state.status !== 'playing') return 0;
    const hero = this.state.hero;
    let rested = 0;
    while (
      rested < maxTurns &&
      this.state.status === 'playing' &&
      hero.hp < hero.maxHp &&
      hero.hunger < 450 &&
      this.getVisibleEnemies().length === 0
    ) {
      const hpBefore = hero.hp;
      this.finishHeroAction(1);
      rested++;
      if (hero.hp < hpBefore) break; // stop immediately if hurt by poison/gas/etc.
    }
    if (rested > 0) {
      this.addLog(
        hero.hp >= hero.maxHp
          ? `You rested for ${rested} turn${rested === 1 ? '' : 's'} and feel fully restored.`
          : `Rest interrupted after ${rested} turn${rested === 1 ? '' : 's'}.`,
        'info'
      );
    }
    return rested;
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
    if (!this.state.floors[nextDepth]) {
      const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${nextDepth}`)) >>> 0;
      const generated = generateFloor(
        nextDepth,
        nextSeed,
        this.state.config.difficulty,
        () => this.allocId(),
        this.state.config.maxDepth
      );
      this.applyChallengesToFloor(generated);
      this.applyPityToFloor(generated);
      this.state.floors[nextDepth] = generated;
    }
    const hero = this.state.hero;
    this.state.currentDepth = nextDepth;
    const nextFloor = this.state.floors[nextDepth];
    hero.x = nextFloor.entrance.x;
    hero.y = nextFloor.entrance.y;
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
    this.announcePity();
    this.events.emit({ type: 'state_updated' });
    return true;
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
    enemyIntent?: string;
    enemyStatuses?: { kind: string; turns: number }[];
    enemyPumpedUp?: number;
    isBoss?: boolean;
    isElite?: boolean;
    eliteAffix?: string;
    enemyShield?: number;
    enemyMaxShield?: number;
    hitChance?: number;
    threat?: ThreatRating;
  } | null {
    const floor = this.getFloor();
    const cell = getTile(floor, x, y);
    if (!cell || !cell.explored) return null;

    if (cell.visible) {
      const enemy = this.getEnemyAt(x, y);
      if (enemy) {
        const hitInfo = computeHitChance(floor, this.state.hero, enemy);
        return {
          title: `${enemy.name}${enemy.isBoss ? ' (BOSS)' : ''}`,
          detail: enemy.description,
          willSurprise: hitInfo.surprise,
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
          enemyIntent: getEnemyIntentLabel(enemy, floor, this.state.hero),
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
          detail: shrine.used ? 'The runes have faded.' : `${meta.costLabel} → ${meta.rewardLabel}`,
        };
      }

      // Inspect Explosive / Oil Barrel (#2563)
      const barrel = floor.barrels?.find((b) => b.intact && b.x === x && b.y === y);
      if (barrel) {
        return {
          title: barrel.kind === 'explosive' ? '🧨 Explosive Powder Keg' : '🛢️ Oil Barrel',
          detail:
            barrel.kind === 'explosive'
              ? 'Walk into it to kick it into enemies, or ignite with fire for a 3×3 chain explosion!'
              : 'Walk into it to kick & spill slippery oil (slows foes), then ignite with fire!',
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

    const gi = floor.groundItems.find((i) => i.x === x && i.y === y);
    if (gi) {
      return {
        title: this.getDisplayName(gi.item),
        detail: this.isItemIdentified(gi.item) ? gi.item.description : 'Unidentified item on the floor.',
      };
    }

    const tileInfo: Partial<Record<TileType, [string, string]>> = {
      [TileType.Water]: ['Water', 'Extinguishes burning and washes off Caustic Ooze. Amplifies Frost & Lightning.'],
      [TileType.Lava]: ['Molten Lava', 'Ignites and sears anything without Levitation or Brimstone armor!'],
      [TileType.HighGrass]: ['Tall Grass', 'Blocks vision, grants surprise attacks, and yields Mist Beads or Seeds when trampled.'],
      [TileType.DoorClosed]: ['Wooden Door', 'Stepping through lures chasing foes into a guaranteed Surprise Attack!'],
      [TileType.DoorLocked]: ['Locked Iron Door', 'Requires an Iron Key found elsewhere on this floor.'],
      [TileType.Barricade]: ['Wooden Barricade', 'Blocks a hidden vault. Burn it down with a Potion of Liquid Flame or Fireblast!'],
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
        floor.perilousStairs && floor.perilousStairs.x === x && floor.perilousStairs.y === y
          ? ['☠️ Perilous Stairs', 'A harder way down: the next floor gets a twist and an elite, and hides an Upgrade Scroll.']
          : ['Stairs Down', 'Descend deeper into the dungeon.'],
      [TileType.StairsUp]: ['Stairs Up', 'Ascend to the previous floor.'],
    };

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
      }
    }

    this.events.emit({ type: 'search_pulse', x, y, found });
    return found;
  }

  public useStairs(): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const hero = this.state.hero;
    const cell = getTile(floor, hero.x, hero.y);
    if (!cell) return false;

    if (cell.type === TileType.StairsDown) {
      if (floor.depth >= this.state.config.maxDepth) {
        if (floor.depth % 5 === 0 && !floor.bossDefeated) {
          this.addLog('Defeat the floor boss before descending further!', 'boss');
          return false;
        }
        this.state.status = 'victory';
        this.addLog('You conquered the dungeon depths!', 'boss');
        this.syncMeta();
        this.events.emit({ type: 'state_updated' });
        return true;
      }

      const nextDepth = floor.depth + 1;
      this.updateBounty(true);
      if (hero.hunger >= 300 && hero.hunger < 450) {
        this.addLog('⚠️ You are getting hungry — starving will begin next floor if you do not eat!', 'danger');
      }
      const perilous = !!floor.perilousStairs && floor.perilousStairs.x === hero.x && floor.perilousStairs.y === hero.y;
      if (!this.state.floors[nextDepth]) {
        const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${nextDepth}`)) >>> 0;
        const generated = generateFloor(
          nextDepth,
          nextSeed,
          this.state.config.difficulty,
          () => this.allocId(),
          this.state.config.maxDepth,
          perilous
        );
        this.applyChallengesToFloor(generated);
        this.applyPityToFloor(generated);
        if (perilous) this.makePerilous(generated);
        this.trySpawnBonesOnFloor(generated);
        this.state.floors[nextDepth] = generated;
        if (!this.state.rush) this.startFloorBounty(generated);
      } else if (this.state.bounty && this.state.bounty.depth !== nextDepth) {
        this.state.bounty = null;
      }
      this.state.currentDepth = nextDepth;
      const nextFloor = this.state.floors[nextDepth];
      hero.x = nextFloor.entrance.x;
      hero.y = nextFloor.entrance.y;
      hero.deepestFloor = Math.max(hero.deepestFloor, nextDepth);
      this.recalcHeroDerived();
      this.initSchedulerForFloor(nextFloor);
      this.recomputeFOV();
      const nextRegion = getRegionForDepth(nextDepth);
      const rMeta = REGION_META[nextRegion];
      this.addLog(`You descend to ${rMeta.name} — Floor ${nextDepth}.`, nextDepth % 5 === 0 ? 'boss' : 'system');
      if (perilous && nextFloor.perilous) {
        this.addLog('☠️ You took the perilous way down: an elite stalks this floor, and an Upgrade Scroll waits at its far end.', 'boss');
      }
      if (nextFloor.modifier) {
        const mMeta = FLOOR_MODIFIER_META[nextFloor.modifier];
        this.addLog(`${mMeta.icon} Floor Twist — ${mMeta.name}: ${mMeta.desc}`, 'boss');
      }
      if (nextDepth % 5 === 0) {
        this.addLog('An ominous presence guards the chamber ahead...', 'boss');
      }
      this.syncMeta();
      this.events.emit({ type: 'floor_changed', depth: nextDepth });
      this.announcePity();
      if (!this.state.visitedRegions) this.state.visitedRegions = ['sewers'];
      if (!this.state.visitedRegions.includes(nextRegion)) {
        this.state.visitedRegions.push(nextRegion);
        this.events.emit({
          type: 'region_enter',
          region: nextRegion,
          depth: nextDepth,
          title: `${rMeta.name} — Floor ${nextDepth}`,
          subtitle: nextFloor.modifier ? `${FLOOR_MODIFIER_META[nextFloor.modifier].icon} ${FLOOR_MODIFIER_META[nextFloor.modifier].name}` : `Region ${Math.ceil(nextDepth / 5)} of 5`,
        });
      }
      this.events.emit({ type: 'state_updated' });
      return true;
    }

    if (cell.type === TileType.StairsUp) {
      if (floor.depth <= 1) {
        if (this.state.hasAmulet && this.state.ascending) {
          this.state.status = 'victory';
          this.addLog('You emerge into the sunlight bearing the Crown of the Shattered Heart! TRUE ASCENT VICTORY!', 'boss');
          this.syncMeta();
          this.events.emit({ type: 'state_updated' });
          return true;
        }
        this.addLog('There is no turning back without the Crown of the Shattered Heart.', 'info');
        return false;
      }
      const prevDepth = floor.depth - 1;
      if (!this.state.floors[prevDepth]) {
        const prevSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${prevDepth}`)) >>> 0;
        this.state.floors[prevDepth] = generateFloor(
          prevDepth,
          prevSeed,
          this.state.config.difficulty,
          () => this.allocId(),
          this.state.config.maxDepth
        );
      }
      this.state.currentDepth = prevDepth;
      const prevFloor = this.state.floors[prevDepth];
      hero.x = prevFloor.exit.x;
      hero.y = prevFloor.exit.y;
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

  public equipItem(itemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return false;
    const item = hero.inventory[idx];

    if (item.category !== 'weapon' && item.category !== 'armor' && item.category !== 'ring') {
      return false;
    }

    const slot: 'weapon' | 'armor' | 'ring' = item.category;
    const current = hero.equipment[slot];
    if (current?.cursed) {
      current.cursedKnown = true;
      this.addLog(`You cannot remove your cursed ${this.getDisplayName(current)}!`, 'danger');
      this.events.emit({ type: 'state_updated' });
      return false;
    }

    // Transfer Vanguard's Aegis Sigil when swapping armor!
    if (slot === 'armor' && current?.hasSeal) {
      current.hasSeal = false;
      item.hasSeal = true;
      if (item.level === 0 && current.level > 0) {
        // The Aegis Sigil carries up to +1 upgrade on Vanguard
        item.level = Math.max(item.level, 1);
      }
      this.addLog('You transfer your Aegis Sigil onto the new armor.', 'positive');
    }

    hero.inventory.splice(idx, 1);
    if (current) {
      hero.inventory.push(current);
    }
    hero.equipment[slot] = item;
    item.cursedKnown = true;
    if (slot === 'ring') {
      hero.ringEquipTurns = 0;
      if (!item.cursed && !item.identified) {
        this.recordPartialClue(item.templateId, 'Uncursed — wearing reveals effect');
      }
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

  public unequipSlot(slot: 'weapon' | 'armor' | 'ring'): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const item = hero.equipment[slot];
    if (!item) return false;
    if (item.cursed) {
      item.cursedKnown = true;
      this.addLog(`You cannot unequip a cursed item! Use a Scroll of Remove Curse.`, 'danger');
      this.events.emit({ type: 'state_updated' });
      return false;
    }
    hero.equipment[slot] = null;
    hero.inventory.push(item);
    this.addLog(`Unequipped ${this.getDisplayName(item)}.`, 'info');
    this.recalcHeroDerived();
    this.finishHeroAction(1);
    return true;
  }

  public dropItem(itemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return false;
    const [item] = hero.inventory.splice(idx, 1);
    this.getFloor().groundItems.push({ x: hero.x, y: hero.y, item });
    this.addLog(`Dropped ${this.getDisplayName(item)}.`, 'info');
    this.finishHeroAction(1);
    return true;
  }

  public useItem(itemId: string, targetItemId?: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const item = hero.inventory.find((i) => i.id === itemId);
    if (!item) return false;

    if (item.category === 'weapon' || item.category === 'armor' || item.category === 'ring') {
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

    if (item.templateId === 'cloak_of_shadows') {
      return this.activateCloak();
    }

    if (item.templateId === 'artifact_hourglass') {
      if ((item.charges ?? 0) <= 0) {
        this.addLog("Stillwater Hourglass has no sand left!", 'info');
        return false;
      }
      item.charges = (item.charges ?? 1) - 1;
      applyStatus(hero.statuses, 'haste', 5, 1, 'hourglass');
      hero.shield = Math.max(hero.shield, 8 + hero.level * 2);
      this.addLog("⏳ Time slows around you! Haste + Arcane Shield active.", 'positive');
      this.finishHeroAction(1);
      return true;
    }

    if (item.templateId === 'artifact_bell') {
      if ((item.charges ?? 0) <= 0) {
        this.addLog('The Warding Bell is silent: wait for it to recharge.', 'info');
        return false;
      }
      item.charges = (item.charges ?? 1) - 1;
      hero.shield = Math.max(hero.shield, 6 + hero.level * 2);
      const dazed = this.getFloor().enemies.filter((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 2);
      for (const e of dazed) applyStatus(e.statuses, 'paralysis', 2, 1, 'warding bell');
      this.events.emit({ type: 'explosion', x: hero.x, y: hero.y, radius: 2, color: '#93c5fd' });
      this.addLog(`🔔 The Warding Bell rings out: you're shielded${dazed.length ? ` and ${dazed.length} foe${dazed.length > 1 ? 's are' : ' is'} dazed` : ''}!`, 'positive');
      this.finishHeroAction(1);
      return true;
    }

    if (item.templateId === 'artifact_horn') {
      if ((item.charges ?? 0) <= 0) {
        this.addLog('Hearth Horn is empty — wait for it to recharge.', 'info');
        return false;
      }
      item.charges = (item.charges ?? 1) - 1;
      hero.hunger = Math.max(0, hero.hunger - 220);
      this.addLog('🥐 You feast from the Hearth Horn!', 'positive');
      this.finishHeroAction(1);
      return true;
    }

    if (item.category === 'food') {
      this.consumeInventoryItem(itemId, 1);
      hero.itemsUsed++;
      const dietMult = this.hasChallenge('on_diet') ? 0.5 : 1.0;
      let eatDelay = 2;
      if (item.templateId === 'pasty') {
        hero.hunger = Math.max(0, hero.hunger - Math.round(450 * dietMult));
        applyStatus(hero.statuses, 'healing', 4, 1, 'pasty');
        eatDelay = 3;
      } else if (item.templateId === 'meat_pie') {
        hero.hunger = Math.max(0, hero.hunger - Math.round(450 * dietMult));
        applyStatus(hero.statuses, 'healing', 12, 1, 'meat pie');
        eatDelay = 3;
      } else if (item.templateId === 'honeyed_stew') {
        hero.hunger = Math.max(0, hero.hunger - Math.round(350 * dietMult));
        removeStatus(hero.statuses, 'poison');
        removeStatus(hero.statuses, 'bleeding');
        const heal = Math.max(4, Math.round(hero.maxHp * 0.35));
        hero.hp = Math.min(hero.maxHp, hero.hp + heal);
        this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
        eatDelay = 2;
      } else if (item.templateId === 'trail_jerky') {
        hero.hunger = Math.max(0, hero.hunger - Math.round(140 * dietMult));
        applyStatus(hero.statuses, 'haste', 2, 1, 'trail jerky');
        eatDelay = 0.5;
      } else if (item.templateId === 'ration') {
        hero.hunger = Math.max(0, hero.hunger - Math.round(300 * dietMult));
        eatDelay = 2;
      } else {
        hero.hunger = Math.max(0, hero.hunger - Math.round(180 * dietMult));
        eatDelay = 2;
      }
      if (item.templateId === 'mystery_meat' && this.rng.chance(0.35)) {
        applyStatus(hero.statuses, 'poison', 4, 1, 'raw meat');
        this.addLog('Ugh! The raw mystery meat upsets your stomach!', 'danger');
      } else if (item.templateId === 'trail_jerky') {
        this.addLog('You chew the Trail Jerky on the move (+Haste, 0.5 turn)!', 'positive');
      } else if (item.templateId === 'meat_pie') {
        this.addLog('You feast on the Spiced Meat Pie — Well Fed (12 turns regen)!', 'positive');
      } else if (item.templateId === 'honeyed_stew') {
        this.addLog('The Honeyed Stew warms your bones, curing toxins and restoring HP!', 'positive');
      } else {
        this.addLog(`You eat the ${item.name}. That tastes good!`, 'positive');
      }
      // Class eating talents
      const hearty = talentRank(hero, 'hearty_meal');
      if (hearty > 0) {
        if (hero.heroClass === 'mage' && hero.equipment.weapon?.templateId === 'mages_staff') {
          const st = hero.equipment.weapon;
          st.charges = Math.min(st.maxCharges ?? 4, (st.charges ?? 0) + hearty);
        } else if (hero.heroClass === 'duelist') {
          hero.weaponCharges = Math.min(hero.maxWeaponCharges, hero.weaponCharges + hearty);
        } else if (hero.heroClass === 'cleric') {
          const tome = hero.inventory.find((i) => i.templateId === 'holy_tome');
          if (tome) tome.charges = Math.min(tome.maxCharges ?? 5, (tome.charges ?? 0) + hearty);
        } else if (hero.hp < hero.maxHp * 0.6) {
          const heal = hearty * 3;
          hero.hp = Math.min(hero.maxHp, hero.hp + heal);
          this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
        }
      }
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
      if (item.templateId === 'seed_sungrass') {
        applyStatus(hero.statuses, 'healing', 10, 2, 'sungrass');
        this.addLog('Sunmoss herbs mend your wounds.', 'positive');
      } else if (item.templateId === 'seed_earthroot') {
        applyStatus(hero.statuses, 'barkskin', 12, 4 + hero.level, 'earthroot');
        this.addLog('Thick earthen roots armor your skin!', 'positive');
      } else if (item.templateId === 'seed_firebloom') {
        igniteArea(this.getFloor(), hero.x, hero.y, 1);
        this.addLog('Emberbud bursts into flames!', 'danger');
      } else if (item.templateId === 'seed_icecap') {
        frostBurst(this.getFloor(), hero.x, hero.y, 1, hero, this.events);
        this.addLog('Frostcap erupts in freezing mist!', 'info');
      } else if (item.templateId === 'seed_sorrowmoss') {
        applyStatus(hero.statuses, 'poison', 4, 2, 'sorrowmoss');
        this.addLog('Mirewort coats you in venom!', 'danger');
      } else if (item.templateId === 'seed_dreamleaf') {
        for (const k of ['poison', 'bleeding', 'burning', 'weakness'] as const) removeStatus(hero.statuses, k);
        this.addLog('The Dusk Poppy calms your blood: poison, bleeding, burning and weakness fade.', 'positive');
      } else if (item.templateId === 'seed_swiftthistle') {
        applyStatus(hero.statuses, 'haste', 4, 1, 'windthistle');
        this.addLog('Windthistle quickens your step!', 'positive');
      }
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

    const line = bresenhamLine(hero.x, hero.y, tx, ty);
    let landX = hero.x;
    let landY = hero.y;
    let hitEnemy: Enemy | undefined;

    for (let i = 1; i < line.length; i++) {
      const pt = line[i];
      const cell = getTile(floor, pt.x, pt.y);
      if (!cell || isSolid(cell.type)) break;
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
    hero.itemsUsed++;

    // Iconic Runestones on impact!
    if (single.templateId === 'stone_blink') {
      const destCell = getTile(floor, landX, landY);
      if (destCell && isPassable(destCell.type, true) && !this.getEnemyAt(landX, landY)) {
        const ox = hero.x;
        const oy = hero.y;
        hero.x = landX;
        hero.y = landY;
        this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: landX, toY: landY });
        this.addLog('✨ You blink instantly to the Stone of Blink!', 'positive');
      }
      this.finishHeroAction(1);
      return true;
    }

    if (single.templateId === 'stone_blast') {
      this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#f97316' });
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const c = getTile(floor, landX + dx, landY + dy);
          if (c?.type === TileType.Barricade || c?.type === TileType.DoorClosed) {
            c.type = TileType.Embers;
          }
          const e = this.getEnemyAt(landX + dx, landY + dy);
          if (e) {
            const boom = this.rng.int(10 + floor.depth * 2, 18 + floor.depth * 3);
            this.applyDamageToEnemy(e, boom, 'Stone of Blast', false);
          }
        }
      }
      this.addLog('💥 Stone of Blast detonates in a thunderous shockwave!', 'combat');
      this.finishHeroAction(1);
      return true;
    }

    if (single.templateId === 'stone_aggression') {
      this.alertFloor(landX, landY);
      for (const e of floor.enemies) {
        if (chebyshev(e.x, e.y, landX, landY) <= 3) {
          applyStatus(e.statuses, 'vulnerable', 10, 1, 'aggression');
        }
      }
      this.addLog('😡 Stone of Aggression enrages nearby foes, leaving them Vulnerable!', 'combat');
      this.finishHeroAction(1);
      return true;
    }

    // Shattering potions on impact!
    if (single.category === 'potion') {
      this.identifyTemplate(single.templateId);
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
      } else if (single.templateId === 'potion_purification') {
        purifyArea(floor, landX, landY, 2);
        this.addLog('Purifying vapors cleanse the surrounding air.', 'positive');
      } else {
        this.addLog(`The ${single.name} shatters harmlessly on the stone floor.`, 'info');
      }
      this.finishHeroAction(1);
      return true;
    }

    // Thrown seeds burst where they land (#2589 item 5): Emberbud ignites, Frostcap freezes, Mirewort poisons,
    // Stonetuber snares; before this the attack seeds only worked on the hero, so nobody used them
    if (single.category === 'seed') {
      const near = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, landX, landY) <= 1);
      if (single.templateId === 'seed_firebloom') {
        igniteArea(floor, landX, landY, 1);
        this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#f97316' });
        this.addLog('The Emberbud bursts into flames where it lands!', 'combat');
      } else if (single.templateId === 'seed_icecap') {
        frostBurst(floor, landX, landY, 1, hero, this.events);
        this.addLog('The Frostcap erupts in freezing mist!', 'combat');
      } else if (single.templateId === 'seed_sorrowmoss') {
        for (const e of near) applyStatus(e.statuses, 'poison', 6, 2 + Math.floor(floor.depth / 5), 'mirewort');
        this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#4ade80' });
        this.addLog(`Mirewort spores coat ${near.length ? near.map((e) => e.name).join(', ') : 'the floor'} in venom!`, 'combat');
      } else if (single.templateId === 'seed_earthroot') {
        for (const e of near) applyStatus(e.statuses, 'rooted', 4, 1, 'earthroot');
        this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#a16207' });
        this.addLog(`Stonetuber roots burst up${near.length ? `, snaring ${near.map((e) => e.name).join(', ')}` : ''}!`, 'combat');
      } else if (single.templateId === 'seed_dreamleaf') {
        for (const e of near) if (!e.isBoss) e.aiState = 'sleeping';
        this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#c084fc' });
        this.addLog(`Dusk Poppy pollen drifts down${near.length ? `: ${near.filter((e) => !e.isBoss).map((e) => e.name).join(', ') || 'nothing'} falls asleep` : ''}.`, 'combat');
      } else if (single.templateId === 'seed_swiftthistle') {
        for (const e of near) applyStatus(e.statuses, 'crippled', 5, 1, 'windthistle');
        this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 1, color: '#5eead4' });
        this.addLog(`Windthistle burrs tangle${near.length ? ` ${near.map((e) => e.name).join(', ')}` : ' the floor'}!`, 'combat');
      } else if (this.dropThrown(landX, landY, single)) {
        this.addLog(`The ${single.name} lands on the floor.`, 'info');
      }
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
      applyStatus(hero.statuses, 'invisibility', 4, 1, 'smoke bomb');
      this.events.emit({ type: 'explosion', x: landX, y: landY, radius: 2, color: '#94a3b8' });
      for (const e of floor.enemies) {
        if (e.hp > 0 && chebyshev(e.x, e.y, landX, landY) <= 2) {
          applyStatus(e.statuses, 'blindness', 3, 1, 'smoke bomb');
        }
      }
      this.addLog('💨 Smoke Bomb bursts! You vanish into the veil of smoke (4 turns).', 'positive');
      this.finishHeroAction(1);
      return true;
    }

    // Thrown weapon hits enemy!
    if (hitEnemy) {
      const surprise = hitEnemy.aiState === 'sleeping' || !hitEnemy.alerted || hasStatus(hero.statuses, 'invisibility');
      const outcome = resolveHeroAttack(hero, hitEnemy, this.rng, {
        surprise,
        thrownItem: single.category === 'thrown' ? single : undefined,
      });
      this.events.emit({
        type: 'attack',
        attackerId: hero.id,
        defenderId: hitEnemy.id,
        damage: outcome.damage,
        hit: outcome.hit,
        surprise: outcome.surprise,
        crit: outcome.crit,
        x: hitEnemy.x,
        y: hitEnemy.y,
      });
      if (outcome.hit) {
        this.applyDamageToEnemy(hitEnemy, this.shieldBlock(hitEnemy, outcome.damage), single.name, false);
        if (single.templateId === 'throwing_bola' && hitEnemy.hp > 0) {
          applyStatus(hitEnemy.statuses, 'rooted', 3, 1, 'bola');
          this.addLog(`🕸️ Your Weighted Bola tangles ${hitEnemy.name}, rooting them in place!`, 'combat');
        } else if (single.templateId === 'caltrops' && hitEnemy.hp > 0) {
          applyStatus(hitEnemy.statuses, 'bleeding', 4, 2, 'caltrops');
          applyStatus(hitEnemy.statuses, 'crippled', 3, 1, 'caltrops');
          this.addLog(`🩸 Your Iron Caltrops slice ${hitEnemy.name} (Bleeding & Crippled)!`, 'combat');
        } else {
          this.addLog(
            `Your ${single.name} strikes ${hitEnemy.name} for ${outcome.damage} damage${outcome.surprise ? ' (surprise!)' : ''}!`,
            'combat'
          );
        }
        // heavy throwables knock the target back a tile (#2585 item 10)
        if ((single.templateId === 'throwing_stone' || single.templateId === 'fishing_spear') && hitEnemy.hp > 0) {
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
    this.finishHeroAction(1);
    return true;
  }

  public buyShopItem(index: number): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const entry = floor.shopItems[index];
    if (!entry) return false;
    if (this.state.hero.gold < entry.price) {
      this.addLog(`Not enough gold (need ${entry.price}g).`, 'info');
      return false;
    }
    this.state.hero.gold -= entry.price;
    floor.shopItems.splice(index, 1);
    this.addItemToInventory(entry.item);
    this.addLog(`Purchased ${this.getDisplayName(entry.item)} for ${entry.price}g.`, 'loot');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Sell an unequipped inventory item back to the shopkeeper for half value (#2565). */
  public sellInventoryItem(itemId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const hero = this.state.hero;
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return false;
    const item = hero.inventory[idx];
    if (item.cursed && item.cursedKnown) {
      this.addLog('The merchant refuses to buy visibly cursed goods.', 'info');
      return false;
    }
    const unitPrice = Math.max(5, Math.round((item.value + item.level * 25) * 0.5));
    const name = this.getDisplayName(item);
    if (item.stackable && item.quantity > 1) {
      item.quantity -= 1;
    } else {
      hero.inventory.splice(idx, 1);
      hero.quickslots = hero.quickslots.map((q) => (q === itemId ? null : q));
    }
    hero.gold += unitPrice;
    this.addLog(`Sold ${name} to the merchant for ${unitPrice}g.`, 'loot');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Once-per-shop Haggle roll: 55% chance for 20% off, 45% chance for +10% markup (#2565). */
  public haggleShop(): 'success' | 'fail' | null {
    if (this.state.status !== 'playing') return null;
    const floor = this.getFloor();
    if (floor.shopItems.length === 0) return null;
    if (floor.shopHaggled === 'success' || floor.shopHaggled === 'fail') return null;

    if (this.rng.chance(0.55)) {
      floor.shopHaggled = 'success';
      for (const si of floor.shopItems) {
        si.originalPrice = si.originalPrice ?? si.price;
        si.price = Math.max(10, Math.round(si.price * 0.8));
      }
      this.addLog('🎲 Haggle succeeded! The merchant grins and takes 20% off all items!', 'positive');
    } else {
      floor.shopHaggled = 'fail';
      for (const si of floor.shopItems) {
        si.price = Math.round(si.price * 1.1);
      }
      this.addLog('🎲 Haggle failed! The merchant scowls and raises prices by 10%.', 'danger');
    }
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return floor.shopHaggled;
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
      const champ = floor.enemies.find((e) => e.id === ch.championId);
      if (champ) {
        champ.aiState = 'hunting';
        champ.alerted = true;
        champ.targetX = h.x;
        champ.targetY = h.y;
      }
      this.addLog(`${meta.icon} The seal shatters! The champion rises. Once you step inside, the seal closes behind you.`, 'boss');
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
      const onRing = ch.doorCoords.some((d) => d.x === h.x && d.y === h.y);
      const inRoom = !onRing && heroCell?.roomId === ch.roomId;
      if (!ch.triggered && inRoom) {
        ch.triggered = true;
        this.setSealTiles(ch, true);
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
    if (!ch) return;
    ch.completed = true;
    ch.triggered = true;
    ch.accepted = true;
    this.setSealTiles(ch, false);
    const room = floor.rooms.find((r) => r.id === ch.roomId);
    const x = room ? Math.floor(room.x + room.w / 2) : enemy.x;
    const y = room ? Math.floor(room.y + room.h / 2) : enemy.y;
    if (ch.rewardItem && !ch.rewardClaimed) {
      ch.rewardClaimed = true;
      floor.groundItems.push({ x, y, item: ch.rewardItem });
      this.addLog(`🏆 The champion falls and the seal breaks! ${this.getDisplayName(ch.rewardItem)} appears on the pedestal.`, 'loot');
    }
    this.events.emit({ type: 'explosion', x, y, radius: 1, color: CHALLENGE_ROOM_META.elite_sanctum.color });
  }

  /** Returns an unused Shrine adjacent to the hero, if any (#2562). */
  public getAdjacentShrine(): import('./types').ShrineData | null {
    const floor = this.getFloor();
    if (!floor.shrines) return null;
    const h = this.state.hero;
    return floor.shrines.find((s) => !s.used && chebyshev(s.x, s.y, h.x, h.y) <= 1) ?? null;
  }

  /** Activate a Shrine / Altar trade (#2562). */
  public activateShrine(shrineId: string): boolean {
    if (this.state.status !== 'playing') return false;
    const floor = this.getFloor();
    const shrine = floor.shrines?.find((s) => s.id === shrineId && !s.used);
    if (!shrine) return false;
    const hero = this.state.hero;
    if (chebyshev(shrine.x, shrine.y, hero.x, hero.y) > 1) return false;

    if (shrine.kind === 'blood') {
      const hpCost = Math.max(4, Math.round(hero.maxHp * 0.25));
      if (hero.hp <= hpCost) {
        this.addLog(`You need more than ${hpCost} HP to offer blood safely!`, 'info');
        return false;
      }
      shrine.used = true;
      hero.hp -= hpCost;
      const target = hero.equipment.weapon ?? hero.equipment.armor;
      if (target) {
        target.level += 1;
        target.identified = true;
        target.cursed = false;
        this.recalcHeroDerived();
      }
      hero.shield = Math.max(hero.shield, Math.round(hero.maxHp * 0.35));
      applyStatus(hero.statuses, 'haste', 8, 1, 'Altar of Blood');
      this.addLog(
        `🩸 You offer ${hpCost} HP to the Altar of Blood! ${target ? `${this.getDisplayName(target)} surges to +${target.level}` : 'Power surges through you'} + Shield & Haste!`,
        'positive'
      );
    } else if (shrine.kind === 'greed') {
      if (hero.gold < 60) {
        this.addLog('The Altar of Greed demands 60 Gold.', 'info');
        return false;
      }
      shrine.used = true;
      hero.gold -= 60;
      const rewardTpl = this.rng.pick(['ring_might', 'ring_haste', 'ring_furor', 'wand_fireblast', 'wand_lightning', 'scroll_upgrade']);
      const reward = createItemFromTemplate(rewardTpl, this.allocId(), {
        identified: true,
        level: rewardTpl.startsWith('ring_') || rewardTpl.startsWith('wand_') ? 1 : 0,
      });
      this.addItemToInventory(reward);
      this.addLog(`💰 You offer 60g to the Altar of Greed and receive ${this.getDisplayName(reward)}!`, 'loot');
    } else {
      // Altar of Fate gamble
      shrine.used = true;
      if (this.rng.chance(0.6)) {
        hero.hp = hero.maxHp;
        if (this.rng.chance(0.5)) {
          hero.strength += 1;
          this.recalcHeroDerived();
          this.addLog('🎲 Fate smiles upon you! Full Heal + Permanent +1 Strength!', 'positive');
        } else {
          const gear = hero.equipment.weapon ?? hero.equipment.armor;
          if (gear) gear.level += 1;
          this.recalcHeroDerived();
          this.addLog('🎲 Fate smiles upon you! Full Heal + +1 Gear Upgrade!', 'positive');
        }
        this.events.emit({ type: 'heal', targetId: hero.id, amount: hero.maxHp, x: hero.x, y: hero.y });
      } else {
        applyStatus(hero.statuses, 'weakness', 6, 1, 'Altar of Fate');
        const occupied = new Set<number>([hero.y * floor.width + hero.x]);
        for (const e of floor.enemies) if (e.hp > 0) occupied.add(e.y * floor.width + e.x);
        const spot = adjacentOpenTile(floor, shrine.x, shrine.y, occupied);
        if (spot) {
          const mimic = createScaledMimic(this.allocId(), spot.x, spot.y, floor.depth, this.state.config.difficulty);
          mimic.name = 'Cursed Guardian';
          floor.enemies.push(mimic);
          this.scheduler.add(mimic.id, this.state.time + 1);
        }
        this.addLog('🎲 The Altar of Fate laughs wickedly — you are hexed with Weakness and ambushed!', 'danger');
      }
    }
    this.finishHeroAction(1);
    return true;
  }

  private detonateBarrel(barrel: import('./types').BarrelData): void {
    if (!barrel.intact) return;
    barrel.intact = false;
    const floor = this.getFloor();
    const hero = this.state.hero;

    if (barrel.kind === 'explosive') {
      this.events.emit({ type: 'explosion', x: barrel.x, y: barrel.y, radius: 2, color: '#f97316' });
      igniteArea(floor, barrel.x, barrel.y, 1);
      const dmg = 12 + floor.depth * 3;
      for (const e of [...floor.enemies]) {
        if (e.hp > 0 && chebyshev(e.x, e.y, barrel.x, barrel.y) <= 1) {
          this.applyDamageToEnemy(e, dmg, 'Powder Keg explosion', false);
          applyStatus(e.statuses, 'burning', 4, 2, 'Powder Keg');
        }
      }
      if (chebyshev(hero.x, hero.y, barrel.x, barrel.y) <= 1) {
        const selfDmg = Math.max(4, Math.round(dmg * 0.45));
        this.damageHero(selfDmg, 'Powder Keg blast');
      }
      this.addLog(`💥 BOOM! The Powder Keg explodes in a 3×3 fireball!`, 'combat');
    } else {
      // Oil Barrel: slicks 3×3 area, slowing enemies and erupting if any fire is present!
      let hasFireNearby = false;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const c = getTile(floor, barrel.x + dx, barrel.y + dy);
          if (c && (c.fire > 0 || c.type === TileType.Lava)) hasFireNearby = true;
        }
      }
      for (const e of floor.enemies) {
        if (e.hp > 0 && chebyshev(e.x, e.y, barrel.x, barrel.y) <= 1) {
          applyStatus(e.statuses, 'crippled', 5, 1, 'Oil slick');
          applyStatus(e.statuses, 'slow', 5, 1, 'Oil slick');
        }
      }
      if (hasFireNearby) {
        this.events.emit({ type: 'explosion', x: barrel.x, y: barrel.y, radius: 2, color: '#fb923c' });
        igniteArea(floor, barrel.x, barrel.y, 2);
        this.addLog('🔥 The spilled oil catches fire in a blazing inferno!', 'combat');
      } else {
        this.events.emit({ type: 'explosion', x: barrel.x, y: barrel.y, radius: 1, color: '#a16207' });
        this.addLog('🛢️ Oil splashes across the floor, slowing nearby foes! Light it with fire!', 'positive');
      }
    }

    // Chain-detonate any adjacent intact barrels!
    for (const other of floor.barrels ?? []) {
      if (other.intact && other.id !== barrel.id && chebyshev(other.x, other.y, barrel.x, barrel.y) <= 1) {
        if (barrel.kind === 'explosive') {
          this.detonateBarrel(other);
        }
      }
    }
  }

  public sellItem(itemId: string): boolean {
    if (this.state.status !== 'playing' || !this.isInShop()) return false;
    const hero = this.state.hero;
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return false;
    const item = hero.inventory[idx];
    const price = Math.max(5, Math.round(item.value * 0.5 * (1 + item.level * 0.5)) * item.quantity);
    hero.inventory.splice(idx, 1);
    hero.gold += price;
    this.addLog(`Sold ${this.getDisplayName(item)} for ${price}g.`, 'loot');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public spendTalentPoint(talentId: string): boolean {
    const hero = this.state.hero;
    if (hero.talentPoints <= 0) return false;
    const cur = hero.talents[talentId] ?? 0;
    if (cur >= 3) return false;
    hero.talents[talentId] = cur + 1;
    hero.talentPoints--;
    if (talentId === 'arcane_surge') {
      for (const it of [hero.equipment.weapon, ...hero.inventory]) {
        if (it && it.maxCharges && it.templateId !== 'spirit_bow') {
          it.maxCharges += 1;
          it.charges = Math.min(it.maxCharges, (it.charges ?? 0) + 1);
        }
      }
    }
    if (hero.pendingLevelUpChoices && hero.pendingLevelUpChoices.length > 0 && hero.talentPoints <= 0) {
      hero.pendingLevelUpChoices = [];
    }
    this.recalcHeroDerived();
    this.addLog(`Learned talent: ${talentId.replace(/_/g, ' ')} (Rank ${cur + 1}).`, 'positive');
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
    const hero = this.state.hero;
    const classDef = HERO_CLASS_DEFS[hero.heroClass] ?? HERO_CLASS_DEFS.warrior;
    const pool: { id: string; name: string; desc: string; preview: (r: number) => string }[] = [
      ...classDef.talents.map((t) => ({
        id: t.id,
        name: t.name,
        desc: t.desc,
        preview: (r: number) =>
          t.id.endsWith('_iron_will')
            ? `+${r * 2} Shield / Barrier`
            : t.id.endsWith('_arms_mastery')
              ? `+${r * 2} Surprise & Zap DMG`
              : `+${r * 3} Eat Heal / +${r} Charge`,
      })),
      ...UNIVERSAL_TALENTS.map((t) => ({
        id: t.id,
        name: t.name,
        desc: t.desc,
        preview: t.statFormula,
      })),
    ];
    const eligible = pool.filter((p) => (hero.talents[p.id] ?? 0) < 3);
    const shuffled = this.rng.shuffle(eligible);
    return shuffled.slice(0, 3).map((p) => {
      const cur = hero.talents[p.id] ?? 0;
      return {
        talentId: p.id,
        name: p.name,
        description: p.desc,
        currentRank: cur,
        nextRank: cur + 1,
        statPreview: p.preview(cur + 1),
      };
    });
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

  public interactQuestNpc(rewardChoice?: 'weapon' | 'armor'): boolean {
    const floor = this.getFloor();
    const npc = floor.questNpc;
    if (!npc || npc.rewardClaimed) return false;

    if (!npc.accepted) {
      this.addLog(acceptQuest(npc, floor, this.state.hero.inventory), 'positive');
      this.events.emit({ type: 'state_updated' });
      return true;
    }

    if (!npc.completed && isQuestDone(npc, floor, this.state.hero.inventory) && questKind(npc) === 'fetch') npc.completed = true;
    if (npc.completed && rewardChoice) {
      if (questKind(npc) === 'fetch' && !isQuestDone(npc, floor, this.state.hero.inventory)) {
        this.addLog(`${npc.npcName}: "Where is it? Bring it back first."`, 'info');
        return false;
      }
      const wasFlawless = questKind(npc) === 'flawless' && !npc.flawlessBroken;
      const wasRescue = questKind(npc) === 'rescue';
      const rewards = claimQuest(npc, rewardChoice, this.state.hero.inventory);
      bumpRunCounter(this.state, 'quests');
      if (wasFlawless) markFlawless(this.state);
      if (wasRescue) bumpRunCounter(this.state, 'rescues');
      for (const r of rewards) this.addItemToInventory(r);
      this.addLog(`${npc.npcName} thanks you and hands over ${rewards.map((r) => this.getDisplayName(r)).join(' and ')}!`, 'loot');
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
    const prot = talentRank(hero, 'iron_will');
    if (prot > 0) {
      hero.shield = Math.max(hero.shield, prot * 3);
    }
    this.addLog(`You vanish beneath the Smokeweave Mantle (${cloak.charges}/${cloak.maxCharges} charges).`, 'positive');
    this.finishHeroAction(1);
    return true;
  }

  public imbueStaff(wandId: string): boolean {
    const hero = this.state.hero;
    const staff = hero.equipment.weapon;
    if (!staff || staff.templateId !== 'mages_staff') return false;
    const wandIdx = hero.inventory.findIndex((i) => i.id === wandId && i.category === 'wand' && i.templateId.startsWith('wand_'));
    if (wandIdx < 0) return false;
    const [wand] = hero.inventory.splice(wandIdx, 1);
    staff.imbuedWand = wand.templateId;
    staff.level = Math.max(staff.level, wand.level);
    staff.maxCharges = Math.max(staff.maxCharges ?? 4, (wand.maxCharges ?? 3) + 1);
    staff.charges = staff.maxCharges;
    this.addLog(`You imbue your Rune Rod with ${wand.name}!`, 'positive');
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
    if (item.templateId === 'artifact_chains') {
      const targetEnemy = this.getEnemyAt(tx, ty);
      const targetCell = getTile(floor, tx, ty);
      if (targetEnemy) {
        const pullX = hero.x + Math.sign(tx - hero.x);
        const pullY = hero.y + Math.sign(ty - hero.y);
        const pc = getTile(floor, pullX, pullY);
        if (pc && isPassable(pc.type, false) && !this.getEnemyAt(pullX, pullY)) {
          item.charges = (item.charges ?? 1) - 1;
          const ox = targetEnemy.x;
          const oy = targetEnemy.y;
          targetEnemy.x = pullX;
          targetEnemy.y = pullY;
          applyStatus(targetEnemy.statuses, 'crippled', 3, 1, 'chains');
          this.events.emit({ type: 'actor_moved', actorId: targetEnemy.id, fromX: ox, fromY: oy, toX: pullX, toY: pullY });
          this.addLog(`⛓️ Gaolbreaker Chains yank ${targetEnemy.name} right in front of you!`, 'positive');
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
      const bonus = 6 + hero.level * 2 + talentRank(hero, 'iron_will') * 3;
      hero.shield = Math.max(hero.shield, bonus);
      this.addLog(`Shield of Light surrounds you with +${bonus} radiant barrier!`, 'positive');
      this.finishHeroAction(1);
      return true;
    }

    const effectKind = isStaff ? item.imbuedWand ?? 'wand_magic_missile' : item.templateId;
    const line = bresenhamLine(hero.x, hero.y, tx, ty);
    let landX = hero.x;
    let landY = hero.y;
    let hitEnemy: Enemy | undefined;
    const piercedEnemies: Enemy[] = [];
    for (let i = 1; i < line.length; i++) {
      const pt = line[i];
      const cell = getTile(floor, pt.x, pt.y);
      if (!cell) break;
      if (effectKind === 'wand_disintegration') {
        if (cell.type === TileType.Barricade || cell.type === TileType.HighGrass) {
          cell.type = TileType.Floor;
        } else if (isSolid(cell.type)) {
          break;
        }
        landX = pt.x;
        landY = pt.y;
        const e = this.getEnemyAt(pt.x, pt.y);
        if (e && !e.isAlly) {
          piercedEnemies.push(e);
          if (!hitEnemy) hitEnemy = e;
        }
        continue;
      }
      if (isSolid(cell.type)) break;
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
      // Runecaster Backup Barrier talent on last charge
      if (isStaff && item.charges === 0 && talentRank(hero, 'iron_will') > 0) {
        hero.shield = Math.max(hero.shield, talentRank(hero, 'iron_will') * 4);
      }
    }

    removeStatus(hero.statuses, 'invisibility');
    propagateNoise(floor, hero.x, hero.y, 6, this.events);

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
                      : isTome
                        ? '#fde047'
                        : isBow
                          ? '#f8fafc'
                          : '#60a5fa';

    const projStyle =
      effectKind === 'wand_fireblast'
        ? 'fire'
        : effectKind === 'wand_frost'
          ? 'frost'
          : effectKind === 'wand_lightning'
            ? 'lightning'
            : effectKind === 'wand_corruption'
              ? 'corruption'
              : isBow
                ? 'arrow'
                : 'magic';

    this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: landX, toY: landY, color: beamColor, style: projStyle });
    this.events.emit({ type: 'zap_fx', wandKind: effectKind, fromX: hero.x, fromY: hero.y, toX: landX, toY: landY, color: beamColor });

    const activeSynergies = getActiveSynergiesForHero(hero);

    if (effectKind === 'wand_fireblast') {
      igniteArea(floor, landX, landY, 1);
    } else if (effectKind === 'wand_frost') {
      frostBurst(floor, landX, landY, 1, hero, this.events);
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

    const targets = effectKind === 'wand_disintegration' ? piercedEnemies : hitEnemy ? [hitEnemy] : [];
    if (targets.length > 0) {
      for (const targetEnemy of targets) {
        hero.lastTargetEnemyId = targetEnemy.id;
        const talentBonus = talentRank(hero, 'arms_mastery') * 2;
        let dmg = 0;
        let wasCrit = hero.subclass === 'sniper' || hero.subclass === 'priest';
        if (isBow) {
          const min = 2 + Math.floor(hero.level / 2);
          const max = 6 + hero.level;
          dmg = this.rng.normalInt(min, max) + talentBonus;
          if (hero.equipment.ring?.templateId === 'ring_sharpshooting') {
            dmg += 2 + hero.equipment.ring.level * 2;
          }
          if (activeSynergies.some((s) => s.id === 'deadeye_volley') && this.rng.chance(0.25)) {
            dmg = Math.round(dmg * 1.4);
            wasCrit = true;
          }
          if (hero.subclass === 'sniper') {
            dmg = Math.round(dmg * 1.35);
          } else {
            dmg = Math.max(1, dmg - this.rng.int(0, targetEnemy.dr));
          }
        } else if (isTome) {
          dmg = this.rng.normalInt(4 + hero.level, 8 + hero.level * 2) + talentBonus;
          if (hero.subclass === 'priest') {
            dmg = Math.round(dmg * 1.5);
            applyStatus(targetEnemy.statuses, 'vulnerable', 6, 1, 'guiding light');
          }
        } else {
          const lvl = item.level;
          dmg = this.rng.normalInt(3 + lvl * 2, 8 + lvl * 3) + talentBonus;
          if (activeSynergies.some((s) => s.id === 'arcane_conduit')) {
            dmg = Math.round(dmg * 1.2);
          }
          const standingWater = getTile(floor, targetEnemy.x, targetEnemy.y)?.type === TileType.Water;
          if (effectKind === 'wand_fireblast' && activeSynergies.some((s) => s.id === 'inferno_resonance')) {
            dmg = Math.round(dmg * 1.35);
            applyStatus(targetEnemy.statuses, 'burning', 6, 2, 'inferno resonance');
          }
          if (effectKind === 'wand_frost') {
            if (standingWater) dmg = Math.round(dmg * 1.4);
            applyStatus(targetEnemy.statuses, 'slow', 5, 1, 'frost');
          }
          if (effectKind === 'wand_lightning') {
            if (standingWater) dmg = Math.round(dmg * 1.5);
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
          }
          if (effectKind === 'wand_corruption') {
            if (
              !targetEnemy.isBoss &&
              (targetEnemy.hp <= targetEnemy.maxHp * 0.5 || targetEnemy.corruptPrimed || this.rng.chance(0.45))
            ) {
              targetEnemy.isAlly = true;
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
          if (hero.subclass === 'warlock') {
            applyStatus(targetEnemy.statuses, 'weakness', 8, 1, 'soul mark');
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
        this.applyDamageToEnemy(targetEnemy, this.shieldBlock(targetEnemy, dmg), item.name, false);
        if (wasAlive && targetEnemy.hp <= 0 && !isBow && activeSynergies.some((s) => s.id === 'arcane_conduit') && this.rng.chance(0.25)) {
          item.charges = Math.min(item.maxCharges ?? 3, (item.charges ?? 0) + 1);
          this.addLog('✨ Arcane Conduit refunds 1 wand charge!', 'positive');
        }
        if (targetEnemy.hp > 0 && !targetEnemy.isAlly) {
          targetEnemy.aiState = 'hunting';
          targetEnemy.targetX = hero.x;
          targetEnemy.targetY = hero.y;
          targetEnemy.alerted = true;
        }
        this.addLog(`${item.name} strikes ${targetEnemy.name} for ${dmg} damage!`, 'combat');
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
    const hero = this.state.hero;
    if (hero.weaponCharges <= 0) {
      this.addLog('No Weapon Art charges ready! Charges recover as you fight and explore.', 'info');
      return false;
    }
    const art = getWeaponFamilyArt(hero.equipment.weapon);
    const enemy = this.getEnemyAt(tx, ty);
    if (!enemy) {
      this.addLog(`Target an enemy within range ${art.range} for ${art.name}.`, 'info');
      return false;
    }
    const dist = chebyshev(hero.x, hero.y, tx, ty);
    if (dist > art.range) {
      this.addLog(`Move closer (range ${art.range}) to use ${art.name}!`, 'info');
      return false;
    }

    hero.weaponCharges -= 1;
    const weapon = hero.equipment.weapon;
    const bonus = (hero.heroClass === 'duelist' ? 4 : 2) + talentRank(hero, 'arms_mastery') * 3;
    const floor = this.getFloor();

    const strikeTarget = (target: Enemy, mult: number, extraCrit = true) => {
      const outcome = resolveHeroAttack(hero, target, this.rng, { surprise: true });
      const dmg = Math.max(3, Math.round((outcome.damage + bonus) * mult));
      this.events.emit({
        type: 'attack',
        attackerId: hero.id,
        defenderId: target.id,
        damage: dmg,
        hit: true,
        surprise: true,
        crit: extraCrit,
        x: target.x,
        y: target.y,
      });
      hero.damageDealt += dmg;
      this.applyDamageToEnemy(target, this.shieldBlock(target, dmg), `${weapon?.name ?? 'Weapon'} (${art.name})`, true);
      return dmg;
    };

    if (art.family === 'sword') {
      // 3-tile Arc Sweep: hits primary target + up to 2 other enemies adjacent to hero
      const mainDmg = strikeTarget(enemy, 1.25);
      const extras = floor.enemies
        .filter((e) => e.id !== enemy.id && e.hp > 0 && chebyshev(hero.x, hero.y, e.x, e.y) <= 1)
        .slice(0, 2);
      for (const ex of extras) strikeTarget(ex, 1.1, false);
      this.addLog(
        `⚔️ ${art.name} cleaves ${enemy.name} for ${mainDmg}${extras.length > 0 ? ` + ${extras.length} adjacent foe(s)` : ''}!`,
        'positive'
      );
    } else if (art.family === 'spear') {
      // 2-tile Piercing Lunge: pierces enemy at mid-tile AND target tile!
      const dx = Math.sign(tx - hero.x);
      const dy = Math.sign(ty - hero.y);
      const midEnemy = dist === 2 ? this.getEnemyAt(hero.x + dx, hero.y + dy) : null;
      const dmg = strikeTarget(enemy, 1.45);
      if (midEnemy && midEnemy.id !== enemy.id) strikeTarget(midEnemy, 1.25, false);
      this.addLog(`🔱 ${art.name} skewers ${enemy.name} for ${dmg} damage!`, 'positive');
    } else if (art.family === 'axe') {
      // Heavy Cleave: 165% + Vulnerable armor shred
      const dmg = strikeTarget(enemy, 1.65);
      if (enemy.hp > 0) applyStatus(enemy.statuses, 'vulnerable', 4, 1, art.name);
      this.addLog(`🪓 ${art.name} shatters ${enemy.name}'s guard for ${dmg} damage (Vulnerable)!`, 'positive');
    } else if (art.family === 'dagger') {
      // Shadow Backstab: 185% crit + 2 turns Invisibility
      const dmg = strikeTarget(enemy, 1.85);
      applyStatus(hero.statuses, 'invisibility', 2, 1, art.name);
      this.addLog(`🗡️ ${art.name} strikes ${enemy.name} for ${dmg} and shrouds you in shadow!`, 'positive');
    } else {
      // Mace / Hammer Concussive Smash: 135% + 2-turn Paralysis stun
      const dmg = strikeTarget(enemy, 1.35);
      if (enemy.hp > 0) applyStatus(enemy.statuses, 'paralysis', 2, 1, art.name);
      this.addLog(`🔨 ${art.name} stuns ${enemy.name} for ${dmg} damage!`, 'positive');
    }

    const parry = talentRank(hero, 'iron_will');
    if (parry > 0) hero.shield = Math.max(hero.shield, parry * 3);
    if (hero.subclass === 'monk') {
      hero.hp = Math.min(hero.maxHp, hero.hp + 4);
      hero.shield = Math.max(hero.shield, 4);
      this.events.emit({ type: 'heal', targetId: hero.id, amount: 4, x: hero.x, y: hero.y });
    }
    this.finishHeroAction(1);
    return true;
  }

  public useDuelistAbility(tx: number, ty: number): boolean {
    return this.useWeaponArt(tx, ty);
  }

  /** Apply permanent cross-run meta unlocks earned via achievements (#2570). */
  public applyMetaPerks(unlockedAchievements: string[]): void {
    const hero = this.state.hero;
    const set = new Set(unlockedAchievements);
    if (set.has('mire_slayer')) {
      this.addItemToInventory(createItemFromTemplate('ration', this.allocId()));
    }
    if (set.has('hoarder')) {
      hero.gold += 50;
    }
    if (set.has('gaol_slayer')) {
      this.addItemToInventory(createItemFromTemplate('scroll_magic_mapping', this.allocId(), { identified: true }));
    }
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  // ---------------- DEBUG MODE ----------------

  public claimAmuletVictory(): void {
    if (!this.state.hasAmulet) return;
    this.state.status = 'victory';
    this.addLog('You hold the Crown of the Shattered Heart aloft and claim victory!', 'boss');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  public beginAmuletAscent(): void {
    if (!this.state.hasAmulet) return;
    this.state.ascending = true;
    this.addLog('The Amulet pulses with power! Ascend all the way back to Floor 1 to escape!', 'boss');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  /** Find the nearest visible living enemy + best thrown item for 1-tap Quick Throw (#2582 item 7). */
  public getQuickThrowOption(): { item: Item; enemy: Enemy; hitChance: number } | null {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const priority = ['caltrops', 'throwing_bola', 'fishing_spear', 'throwing_knife', 'throwing_stone', 'smoke_bomb'];
    const thrownItems = hero.inventory.filter((i) => i.category === 'thrown');
    if (thrownItems.length === 0) return null;
    thrownItems.sort((a, b) => {
      const ia = priority.indexOf(a.templateId);
      const ib = priority.indexOf(b.templateId);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    const item = thrownItems[0];
    const visibleEnemies = floor.enemies
      .filter((e) => {
        if (e.hp <= 0 || e.isAlly) return false;
        const c = getTile(floor, e.x, e.y);
        if (!c?.visible) return false;
        const d = chebyshev(hero.x, hero.y, e.x, e.y);
        return d >= 1 && d <= 7 && hasLineOfSight(floor, hero.x, hero.y, e.x, e.y);
      })
      .sort((a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y));
    if (visibleEnemies.length === 0) return null;
    const enemy = visibleEnemies[0];
    const hitInfo = computeHitChance(floor, hero, enemy, item);
    return { item, enemy, hitChance: hitInfo.percent };
  }

  /** Spawn a fallen hero's Bones Cache on a matching floor depth (#2582 item 8). */
  public trySpawnBonesOnFloor(floor: DungeonFloor, explicitCache?: BonesCacheEntry | null): boolean {
    const cache = explicitCache !== undefined ? explicitCache : loadBonesCache();
    if (!cache || cache.depth !== floor.depth) return false;
    const spot = floor.tiles.find(
      (t, idx) => {
        const x = idx % floor.width;
        const y = Math.floor(idx / floor.width);
        return (
          t.type === TileType.Floor &&
          chebyshev(x, y, floor.entrance.x, floor.entrance.y) >= 2 &&
          !floor.groundItems.some((gi) => gi.x === x && gi.y === y)
        );
      }
    );
    if (!spot) return false;
    const idx = floor.tiles.indexOf(spot);
    const bx = idx % floor.width;
    const by = Math.floor(idx / floor.width);
    const cloned: Item = { ...cache.item, id: this.allocId(), cursed: false };
    floor.groundItems.push({ x: bx, y: by, item: cloned });
    if (cache.gold > 0) {
      floor.groundItems.push({
        x: bx,
        y: by,
        item: createItemFromTemplate('gold', this.allocId(), { quantity: Math.min(150, cache.gold) }),
      });
    }
    if (explicitCache === undefined) clearBonesCache();
    this.addLog(`🦴 You sense the remains of a fallen ${HERO_CLASS_DEFS[cache.heroClass]?.name ?? 'hero'} on this floor…`, 'loot');
    return true;
  }

  public debugJumpFloor(depth: number): void {
    const clamped = Math.max(1, Math.min(this.state.config.maxDepth, depth));
    if (!this.state.floors[clamped]) {
      const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${clamped}`)) >>> 0;
      const generated = generateFloor(
        clamped,
        nextSeed,
        this.state.config.difficulty,
        () => this.allocId(),
        this.state.config.maxDepth
      );
      this.applyChallengesToFloor(generated);
      this.applyPityToFloor(generated);
      this.state.floors[clamped] = generated;
    }
    this.state.currentDepth = clamped;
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
    const t = getTile(this.getFloor(), x, y);
    if (t && (t.type === TileType.Chasm || t.type === TileType.Lava)) {
      this.addLog(`The ${item.name} ${t.type === TileType.Lava ? 'is swallowed by the lava' : 'tumbles into the chasm'}.`, 'info');
      return false;
    }
    this.getFloor().groundItems.push({ x, y, item });
    return true;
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
    const level = t.category === 'weapon' || t.category === 'armor' || t.category === 'ring' || t.category === 'wand' ? Math.min(3, Math.floor(stage / 2) + 1) : 0;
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
    // levels to match the boss: 3 / 7 / 11 / 15 / 19, each one a talent pick
    const target = 3 + stage * 4;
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
    const depth = GameEngine.rushDepth(stage);
    const seedN = (hashSeed(this.state.config.seed) ^ hashSeed(`rush-${depth}`)) >>> 0;
    const f = generateFloor(depth, seedN, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth);
    this.applyChallengesToFloor(f);
    this.state.floors[depth] = f;
    this.state.currentDepth = depth;
    hero.x = f.entrance.x;
    hero.y = f.entrance.y;
    hero.deepestFloor = Math.max(hero.deepestFloor, depth);
    this.initSchedulerForFloor(f);
    this.recomputeFOV();
    this.addLog(`⚔️ Boss ${stage + 1} of 5: ${REGION_META[getRegionForDepth(depth)].name}, Floor ${depth}.`, 'boss');
    this.syncMeta();
    this.events.emit({ type: 'floor_changed', depth });
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  /** Endless Depths is offered after a full-length win that didn't ascend (#2585 item 12). */
  public canContinueEndless(): boolean {
    return this.state.status === 'victory' && !this.state.ascending && this.state.config.maxDepth === 25 && !this.state.config.endless && !this.state.config.bossRush;
  }

  /** Carry the run on below the final boss: scaling floors with no end; the run is scored by depth when it ends. */
  public continueEndless(): boolean {
    if (!this.canContinueEndless()) return false;
    this.state.config.endless = true;
    this.state.config.maxDepth = 999;
    this.state.status = 'playing';
    const depth = 26;
    if (!this.state.floors[depth]) {
      const nextSeed = (hashSeed(this.state.config.seed) ^ hashSeed(`floor-${depth}`)) >>> 0;
      const generated = generateFloor(depth, nextSeed, this.state.config.difficulty, () => this.allocId(), this.state.config.maxDepth);
      this.applyChallengesToFloor(generated);
      this.state.floors[depth] = generated;
    }
    this.state.currentDepth = depth;
    const f = this.state.floors[depth];
    this.state.hero.x = f.entrance.x;
    this.state.hero.y = f.entrance.y;
    this.state.hero.deepestFloor = Math.max(this.state.hero.deepestFloor, depth);
    this.initSchedulerForFloor(f);
    this.recomputeFOV();
    this.addLog('🌀 You step past the shattered throne into the Endless Depths. Every floor is deadlier; how far can you go?', 'boss');
    this.syncMeta();
    this.events.emit({ type: 'floor_changed', depth });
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

  public debugFullHeal(): void {
    const h = this.state.hero;
    h.hp = h.maxHp;
    h.shield = h.maxShield;
    h.hunger = 0;
    h.statuses = [];
    this.addLog('[DEBUG] Restored HP, Shield, and Satiety.', 'system');
    this.events.emit({ type: 'state_updated' });
  }

  // ---------------- INTERNAL MECHANICS ----------------

  private drinkPotion(item: Item): boolean {
    const hero = this.state.hero;
    const floor = this.getFloor();
    this.consumeInventoryItem(item.id, 1);
    this.identifyTemplate(item.templateId);
    hero.itemsUsed++;
    bumpRunCounter(this.state, 'potions');

    switch (item.templateId) {
      case 'potion_healing': {
        const heal = hero.maxHp;
        hero.hp = hero.maxHp;
        removeStatus(hero.statuses, 'poison');
        removeStatus(hero.statuses, 'bleeding');
        removeStatus(hero.statuses, 'crippled');
        removeStatus(hero.statuses, 'weakness');
        this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
        this.addLog('You drink a Potion of Healing! Your wounds close completely.', 'positive');
        break;
      }
      case 'potion_strength': {
        hero.strength += 1;
        this.addLog(`Newfound vigor surges through you! Strength increased to ${hero.strength}.`, 'positive');
        break;
      }
      case 'potion_invisibility': {
        applyStatus(hero.statuses, 'invisibility', 20, 1, 'potion');
        this.addLog('You fade from sight, becoming completely invisible!', 'positive');
        break;
      }
      case 'potion_levitation': {
        applyStatus(hero.statuses, 'levitation', 20, 1, 'potion');
        this.addLog('You float gently above the dungeon floor!', 'positive');
        break;
      }
      case 'potion_haste': {
        applyStatus(hero.statuses, 'haste', 20, 1, 'potion');
        this.addLog('Time seems to slow as your feet blur with haste!', 'positive');
        break;
      }
      case 'potion_purification': {
        purifyArea(floor, hero.x, hero.y, 2);
        applyStatus(hero.statuses, 'magic_immunity', 20, 1, 'potion');
        this.addLog('Clean air surrounds you, granting immunity to toxic gases.', 'positive');
        break;
      }
      case 'potion_liquid_flame': {
        igniteArea(floor, hero.x, hero.y, 1);
        applyStatus(hero.statuses, 'burning', 4, 2, 'potion');
        this.addLog('Ouch! You drank Liquid Flame and burst into fire!', 'danger');
        break;
      }
      case 'potion_toxic_gas': {
        releaseGas(floor, hero.x, hero.y, 1, 7);
        this.addLog('Choking green vapors pour from the flask!', 'danger');
        break;
      }
      case 'potion_frost': {
        frostBurst(floor, hero.x, hero.y, 1, hero, this.events);
        this.addLog('Bitter frost chills everything nearby!', 'info');
        break;
      }
      case 'potion_shielding': {
        const shield = 12 + hero.level * 3;
        hero.shield = Math.max(hero.shield, shield);
        this.addLog(`An arcane barrier absorbs up to ${shield} damage!`, 'positive');
        break;
      }
    }

    this.finishHeroAction(1);
    return true;
  }

  private readScroll(item: Item, targetItemId?: string): boolean {
    const hero = this.state.hero;
    const floor = this.getFloor();
    this.consumeInventoryItem(item.id, 1);
    this.identifyTemplate(item.templateId);
    hero.itemsUsed++;

    if (item.templateId === 'scroll_upgrade') bumpRunCounter(this.state, 'upgrades');
    switch (item.templateId) {
      case 'scroll_upgrade': {
        const target =
          this.findHeroItemById(targetItemId) ??
          hero.equipment.weapon ??
          hero.equipment.armor ??
          hero.equipment.ring;
        if (target) {
          target.level += 1;
          target.identified = true;
          if (target.cursed) {
            target.cursed = false;
            target.cursedKnown = true;
          }
          this.recalcHeroDerived();
          this.events.emit({
            type: 'item_upgraded',
            itemId: target.id,
            itemName: this.getDisplayName(target),
            level: target.level,
            kind: 'upgrade',
            x: hero.x,
            y: hero.y,
          });
          this.addLog(`Your ${this.getDisplayName(target)} glows with golden power!`, 'positive');
        } else {
          this.addLog('The Scroll of Upgrade fades with no gear to empower.', 'info');
        }
        break;
      }
      case 'scroll_identify': {
        const target =
          this.findHeroItemById(targetItemId) ??
          hero.inventory.find((i) => !this.isItemIdentified(i)) ??
          hero.equipment.weapon;
        if (target) {
          target.identified = true;
          target.cursedKnown = true;
          if (target.category === 'potion' || target.category === 'scroll') {
            this.identifyTemplate(target.templateId);
          }
          this.addLog(`Identified: ${this.getDisplayName(target)}.`, 'positive');
        } else {
          this.addLog('All your items are already identified.', 'info');
        }
        break;
      }
      case 'scroll_remove_curse': {
        let cleansed = 0;
        const all = [hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring, ...hero.inventory];
        for (const it of all) {
          if (it?.cursed) {
            it.cursed = false;
            it.cursedKnown = true;
            cleansed++;
          }
        }
        this.addLog(
          cleansed > 0
            ? `A cleansing light banishes ${cleansed} curse${cleansed > 1 ? 's' : ''} from your gear!`
            : 'A gentle chime echoes — none of your items were cursed.',
          'positive'
        );
        break;
      }
      case 'scroll_magic_mapping': {
        for (const tile of floor.tiles) {
          tile.explored = true;
          if (tile.type === TileType.DoorSecret) tile.type = TileType.DoorClosed;
          if (tile.type === TileType.TrapHidden) tile.type = TileType.TrapRevealed;
        }
        this.addLog('The entire floor layout burns into your mind!', 'positive');
        break;
      }
      case 'scroll_teleport': {
        // only tiles you could walk to from the entrance: never inside a barricaded or locked vault (a softlock
        // the balance harness found, #2585 item 9)
        const reach = this.walkableFromEntrance(floor);
        const safe: { x: number; y: number }[] = [];
        for (let y = 1; y < floor.height - 1; y++) {
          for (let x = 1; x < floor.width - 1; x++) {
            const c = floor.tiles[y * floor.width + x];
            if (c.type === TileType.Floor && reach[y * floor.width + x] && !this.getEnemyAt(x, y) && !(x === hero.x && y === hero.y)) {
              safe.push({ x, y });
            }
          }
        }
        if (safe.length > 0) {
          const dest = this.rng.pick(safe);
          const ox = hero.x;
          const oy = hero.y;
          hero.x = dest.x;
          hero.y = dest.y;
          this.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: dest.x, toY: dest.y });
          this.addLog('In a blink of arcane light, you teleport across the floor!', 'positive');
        }
        break;
      }
      case 'scroll_terror': {
        let affected = 0;
        for (const e of this.getVisibleEnemies()) {
          applyStatus(e.statuses, 'terror', 12, 1, 'scroll');
          e.aiState = 'fleeing';
          affected++;
        }
        this.addLog(`A wave of dread sends ${affected} nearby foe${affected === 1 ? '' : 's'} fleeing!`, 'positive');
        break;
      }
      case 'scroll_lullaby': {
        for (const e of this.getVisibleEnemies()) {
          e.aiState = 'sleeping';
          e.pumpedUp = 0;
        }
        this.addLog('A soothing melody lulls nearby enemies to sleep.', 'positive');
        break;
      }
      case 'scroll_rage': {
        this.alertFloor(hero.x, hero.y);
        for (const e of this.getVisibleEnemies()) {
          applyStatus(e.statuses, 'vulnerable', 10, 1, 'rage');
        }
        this.addLog('A furious war cry echoes through the dungeon!', 'combat');
        break;
      }
      case 'scroll_enchantment':
      case 'stone_enchantment': {
        const w = hero.equipment.weapon;
        if (w) {
          w.enchant = this.rng.pick(['blazing', 'chilling', 'venomous', 'shocking', 'vampiric', 'lucky']);
          w.identified = true;
          this.events.emit({
            type: 'item_upgraded',
            itemId: w.id,
            itemName: this.getDisplayName(w),
            level: w.level,
            kind: 'enchant',
            x: hero.x,
            y: hero.y,
          });
          this.addLog(`Your ${this.getDisplayName(w)} shimmers with elemental power!`, 'positive');
        } else {
          this.addLog('Equip a weapon first to enchant it.', 'info');
        }
        break;
      }
    }

    this.finishHeroAction(1);
    return true;
  }

  private attackEnemy(enemy: Enemy): boolean {
    const hero = this.state.hero;
    const floor = this.getFloor();

    // The Ironclad Colossus Pylon Invulnerability Check!
    if (enemy.kind === 'ironclad_colossus' && floor.tiles.some((t) => t.type === TileType.PylonActive)) {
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
      this.addLog('⚡ The Ironclad Colossus is supercharged and invulnerable! Destroy the glowing Crystal Pylon first!', 'boss');
      this.finishHeroAction(getHeroAttackDelay(hero));
      return true;
    }

    const surprise = willSurpriseAttack(floor, hero, enemy);
    hero.lastTargetEnemyId = enemy.id;
    propagateNoise(floor, hero.x, hero.y, 6, this.events);

    const outcome = resolveHeroAttack(hero, enemy, this.rng, { surprise });
    this.events.emit({
      type: 'attack',
      attackerId: hero.id,
      defenderId: enemy.id,
      damage: outcome.damage,
      hit: outcome.hit,
      surprise: outcome.surprise,
      crit: outcome.crit,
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
      }
      if (hero.subclass === 'gladiator') hero.comboCount = Math.min(8, hero.comboCount + 1);
      if (hero.subclass === 'battlemage' && hero.equipment.weapon?.templateId === 'mages_staff') {
        const st = hero.equipment.weapon;
        st.charges = Math.min(st.maxCharges ?? 4, (st.charges ?? 0) + 1);
      }
      if (hero.subclass === 'warlock' && hasStatus(enemy.statuses, 'weakness')) {
        const siphon = Math.max(1, Math.round(outcome.damage * 0.35));
        hero.hp = Math.min(hero.maxHp, hero.hp + siphon);
        hero.hunger = Math.max(0, hero.hunger - 15);
        this.events.emit({ type: 'heal', targetId: hero.id, amount: siphon, x: hero.x, y: hero.y });
      }
      if (hero.subclass === 'paladin') {
        hero.shield = Math.min(Math.max(hero.maxShield, 8), hero.shield + 2);
      }
      this.applyDamageToEnemy(enemy, this.shieldBlock(enemy, outcome.damage), hero.equipment.weapon?.name ?? 'fists', true);
      const tags = [outcome.surprise ? 'surprise!' : '', outcome.note ?? ''].filter(Boolean).join(', ');
      this.addLog(
        `You hit ${enemy.name} for ${outcome.damage} damage${tags ? ` (${tags})` : ''}.`,
        outcome.surprise ? 'positive' : 'combat'
      );
    }

    if (enemy.hp > 0) {
      enemy.aiState = 'hunting';
      enemy.targetX = hero.x;
      enemy.targetY = hero.y;
      enemy.alerted = true;
    }

    this.finishHeroAction(getHeroAttackDelay(hero));
    return true;
  }

  /**
   * Gaol Bulwark tower shield (#2585 item 3): the hero's hits from the 3 tiles it faces lose 80%, unless its guard is
   * down (it just spent a turn turning). Explosions, fire, poison and allies on its flanks go around the shield.
   */
  private shieldBlock(enemy: Enemy, amount: number): number {
    if (amount > 0 && isWarded(this.getFloor(), enemy)) {
      const halved = Math.max(1, Math.floor(amount / 2));
      this.addLog(`🔥 A Brimstone Warden's aura halves your blow on ${enemy.name} (${amount} → ${halved}).`, 'info');
      amount = halved;
    }
    if (amount <= 0 || !isShieldFacing(enemy, this.state.hero.x, this.state.hero.y)) return amount;
    const kept = Math.max(0, Math.floor(amount * 0.2));
    this.addLog(`🛡️ ${enemy.name}'s tower shield blocks ${amount - kept} damage. Step around it!`, 'info');
    return kept;
  }

  private applyDamageToEnemy(enemy: Enemy, amount: number, source: string, isMelee: boolean): void {
    const floor = this.getFloor();
    let remaining = amount;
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

    // Fetid Rat releases toxic gas when struck!
    if (enemy.kind === 'fetid_rat' && enemy.hp > 0 && this.rng.chance(0.5)) {
      releaseGas(floor, enemy.x, enemy.y, 1, 5);
    }

    // The Ironclad Colossus activates a Crystal Pylon when dropping below 50% HP!
    if (
      enemy.kind === 'ironclad_colossus' &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * 0.5 &&
      !floor.tiles.some((t) => t.type === TileType.PylonActive)
    ) {
      const dormant = floor.tiles.find((t) => t.type === TileType.PylonInactive);
      if (dormant) {
        dormant.type = TileType.PylonActive;
        this.addLog('⚡ The Ironclad Colossus enters Supercharged Mode! Shatter the glowing corner Crystal Pylon!', 'boss');
      }
    }

    // Sovereign Auric summons undead dwarf retainers when damaged!
    if (enemy.kind === 'sovereign_auric' && enemy.hp > 0 && floor.enemies.length < 4 && this.rng.chance(0.28)) {
      const occupied = new Set<number>([this.state.hero.y * floor.width + this.state.hero.x]);
      for (const e of floor.enemies) if (e.hp > 0) occupied.add(e.y * floor.width + e.x);
      const spot = adjacentOpenTile(floor, enemy.x, enemy.y, occupied);
      if (spot) {
        const ghoul = createEnemyFromTemplate('dwarf_ghoul', this.allocId(), spot.x, spot.y, this.state.config.difficulty);
        ghoul.aiState = 'hunting';
        ghoul.alerted = true;
        floor.enemies.push(ghoul);
        this.scheduler.add(ghoul.id, this.state.time + 1);
        this.addLog(`${enemy.name} summons a ${ghoul.name}!`, 'boss');
      }
    }

    if (enemy.hp <= 0) {
      this.handleEnemyDeath(enemy);
    }
  }

  private handleEnemyDeath(enemy: Enemy): void {
    const floor = this.getFloor();
    const hero = this.state.hero;
    this.resolveChampionDeath(floor, enemy);
    this.scheduler.remove(enemy.id);
    floor.enemies = floor.enemies.filter((e) => e.id !== enemy.id);
    hero.kills++;
    this.events.emit({ type: 'death', actorId: enemy.id, x: enemy.x, y: enemy.y, isHero: false, isBoss: enemy.isBoss });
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
    if (hero.level <= enemy.maxLvl) {
      const shortMult = this.state.config.maxDepth === 10 ? 1.35 : 1.0;
      const xpMult = (floor.modifier === 'swarm' ? 1.25 : 1.0) * shortMult;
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

    // Ring of Wealth bonus gold & treasure drops (#2580)
    if (hero.equipment.ring?.templateId === 'ring_wealth') {
      const wLvl = hero.equipment.ring.level;
      if (this.rng.chance(0.35 + wLvl * 0.08)) {
        const bonusGold = Math.round(this.rng.int(10, 22) * (1 + 0.25 * (wLvl + 1)));
        floor.groundItems.push({
          x: enemy.x,
          y: enemy.y,
          item: createItemFromTemplate('gold', this.allocId(), { quantity: bonusGold }),
        });
      }
    }

    // Soul Harvest synergy: heal +3 HP on kill if an ally is active
    if (
      floor.enemies.some((e) => e.isAlly && e.hp > 0) &&
      getActiveSynergiesForHero(hero).some((s) => s.id === 'soul_harvest') &&
      hero.hp < hero.maxHp
    ) {
      hero.hp = Math.min(hero.maxHp, hero.hp + 3);
      this.events.emit({ type: 'heal', targetId: hero.id, amount: 3, x: hero.x, y: hero.y });
    }

    // Weapon Enchantment: Lucky bonus gold on kill
    if (hero.equipment.weapon?.enchant === 'lucky' && this.rng.chance(0.5)) {
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate('gold', this.allocId(), { quantity: this.rng.int(10, 25) }),
      });
    }

    // Loot drops
    if (enemy.kind === 'gnoll' && this.rng.chance(0.6)) {
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate('gold', this.allocId(), { quantity: this.rng.int(12, 30) }),
      });
    } else if (enemy.kind === 'crab' && this.rng.chance(0.4)) {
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
      const elitePool = [
        'potion_healing',
        'potion_strength',
        'scroll_upgrade',
        'scroll_identify',
        'scroll_magic_mapping',
        'ring_might',
        'ring_haste',
        'ring_furor',
        'wand_magic_missile',
        'wand_fireblast',
      ];
      const dropTpl = this.rng.pick(elitePool);
      const bonusLvl = dropTpl.startsWith('ring_') || dropTpl.startsWith('wand_') ? 1 : 0;
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate(dropTpl, this.allocId(), { level: bonusLvl }),
      });
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate('gold', this.allocId(), { quantity: this.rng.int(25, 55) }),
      });
      this.addLog(`★ Elite ${enemy.name} dropped bonus treasure!`, 'loot');
    }

    // Explosive Elite fiery detonation on death (#2553)
    if (enemy.eliteAffix === 'explosive') {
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

    // Any Regional Boss Defeated (Floors 5,10,15,20,25 in Full Run; Floors 3,6,10 in Short Run)!
    if (enemy.isBoss && isBossDepth(floor.depth, this.state.config.maxDepth)) {
      floor.bossDefeated = true;
      for (const cell of floor.tiles) {
        if (cell.type === TileType.BossExitLocked) {
          cell.type = TileType.DoorOpen;
        }
      }
      floor.groundItems.push({
        x: enemy.x,
        y: enemy.y,
        item: createItemFromTemplate('gold', this.allocId(), { quantity: 100 + floor.depth * 20 }),
      });
      this.addLog(
        floor.depth === this.state.config.maxDepth
          ? `${enemy.name} shatters into dust! The chamber holding the Crown of the Shattered Heart is unsealed!`
          : `${enemy.name} is vanquished! The exit to the next region is now unsealed!`,
        'boss'
      );
      // Boss Rush (#2585 item 8): straight to the next draft, or the win after the fifth boss
      const rush = this.state.rush;
      if (this.state.config.bossRush && rush && floor.depth === GameEngine.rushDepth(rush.stage)) {
        if (rush.stage >= 4) {
          this.state.status = 'victory';
          this.addLog(`🏆 Boss Rush complete in ${this.state.turn} turns!`, 'boss');
          this.syncMeta();
        } else {
          rush.stage += 1;
          rush.draft = this.rollRushDraft(rush.stage);
          this.addLog('🎁 Pick your reward, then the next boss awaits.', 'boss');
        }
      }
    }
  }

  private damageHero(amount: number, source: string): void {
    const hero = this.state.hero;
    if (amount <= 0 || this.state.status !== 'playing') return;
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
    hero.hp = Math.max(0, hero.hp - amount);
    hero.damageTaken += amount;
    recordHeroDamage(this.state, source, amount);
    // Second Wind talent (phase 4): once per floor, a heal when you fall below a quarter
    const windRank = hero.talents['second_wind'] ?? 0;
    if (windRank > 0 && hero.hp > 0 && hero.hp < hero.maxHp * 0.25 && hero.secondWindFloor !== this.state.currentDepth) {
      hero.secondWindFloor = this.state.currentDepth;
      const heal = Math.max(1, Math.round(hero.maxHp * 0.12 * windRank));
      hero.hp = Math.min(hero.maxHp, hero.hp + heal);
      this.events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
      this.addLog(`💨 Second Wind! You steady yourself and recover ${heal} HP.`, 'positive');
    }
    const duelLine = questOnHeroHit(this.getFloor(), source);
    if (duelLine) this.addLog(`📜 ${duelLine}`, 'danger');
    if (hero.subclass === 'berserker') {
      hero.rage = Math.min(30, hero.rage + Math.max(2, amount));
    }
    this.events.emit({ type: 'damage', targetId: hero.id, amount, source, x: hero.x, y: hero.y, color: '#ef4444' });

    if (hero.hp <= 0) {
      this.state.status = 'dead';
      this.state.causeOfDeath = `Slain by ${source} on Floor ${this.state.currentDepth}`;
      this.events.emit({ type: 'death', actorId: hero.id, x: hero.x, y: hero.y, isHero: true });
      this.addLog(`You were killed by ${source}...`, 'danger');
    }
  }

  private finishHeroAction(cost: number): void {
    const hero = this.state.hero;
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

      // Tick enemy statuses once per action
      const standingWater = getTile(floor, enemy.x, enemy.y)?.type === TileType.Water;
      const stTick = tickStatuses(enemy.statuses, standingWater, 1);
      if (stTick.damage > 0) {
        this.applyDamageToEnemy(enemy, stTick.damage, stTick.damageSource, false);
        if (enemy.hp <= 0) continue;
      }

      const asc = this.state.config.ascensionLevel ?? 0;
      const countBefore = floor.enemies.length;
      const res = runEnemyTurn(enemy, floor, hero, this.rng, this.events, this.makeEnvCallbacks(), {
        enemyDmgMult: asc >= 5 ? 1.15 : 1.0,
        phaseThreshold: asc >= 4 ? 0.6 : 0.5,
        allocId: () => this.allocId(),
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
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
  }

  private startFloorBounty(floor: DungeonFloor): void {
    const b = rollFloorBounty(this.state.config.seed, floor, this.state.hero, this.state.turn);
    this.state.bounty = b;
    if (b) this.addLog(`${BOUNTY_META[b.kind].icon} Floor bounty — ${BOUNTY_META[b.kind].name}: ${b.goal} (optional)`, 'loot');
  }

  /** Check this floor's bounty after an action, and pay out when it is met (#2589 item 7). */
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
    hero.gold += b.rewardGold;
    const item = createItemFromTemplate(b.rewardItem, this.allocId(), { identified: true });
    this.addItemToInventory(item);
    this.state.bountiesDone = (this.state.bountiesDone ?? 0) + 1;
    this.addLog(`${meta.icon} Bounty complete — ${meta.name}! +${b.rewardGold} gold and ${item.name}.`, 'loot');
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
    const def = getBoon(id);
    if (!offer || !offer.includes(id) || !def) return false;
    const hero = this.state.hero;
    for (const it of def.items ?? []) {
      const item = createItemFromTemplate(it.tpl, this.allocId(), { quantity: it.qty ?? 1, level: it.level, identified: true });
      if (item.category === 'wand') item.charges = item.maxCharges;
      this.addItemToInventory(item);
      this.identifyTemplate(it.tpl);
    }
    const ringTpl = boonRing(this.state.config.seed, def);
    if (ringTpl) {
      const ring = createItemFromTemplate(ringTpl, this.allocId(), { identified: true, cursed: false });
      this.addItemToInventory(ring);
      this.identifyTemplate(ringTpl);
    }
    if (def.maxHp) {
      hero.maxHp += def.maxHp;
      hero.hp += def.maxHp;
    }
    this.state.boon = id;
    this.state.boonOffer = undefined;
    this.addLog(`${def.icon} Starting boon: ${def.name}. ${def.desc}`, 'positive');
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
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
    return !!cell && (cell.toxicGas > 0.35 || cell.fire > 0);
  }

  /** First step of the shortest walk to the nearest tile free of gas and fire (#2589 item 2 'Escape gas'). */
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

    // Hunger & starvation (with 1-floor warning grace & Ascension II drain)
    const prevHunger = hero.hunger;
    const asc = this.state.config.ascensionLevel ?? 0;
    const hungerGain = asc >= 2 && this.state.turn % 7 === 0 ? 2 : 1;
    hero.hunger = Math.min(450, hero.hunger + hungerGain);
    if (prevHunger < 300 && hero.hunger >= 300) {
      this.addLog('You are getting hungry.', 'info');
    } else if (prevHunger < 360 && hero.hunger >= 360) {
      this.addLog('⚠️ You are ravenous! Eat soon — starvation is approaching.', 'danger');
    } else if (prevHunger < 450 && hero.hunger >= 450) {
      if (!hero.starvingGraceFloor) {
        hero.starvingGraceFloor = floor.depth;
        this.addLog('⚠️ You are starving! Eat before descending — starvation damage starts next floor!', 'danger');
      } else {
        this.addLog('You are starving! Eat food soon.', 'danger');
      }
    }

    const hasChalice = hero.inventory.some((i) => i.templateId === 'artifact_chalice');
    const regenRing = hero.equipment.ring?.templateId === 'ring_regeneration' ? hero.equipment.ring : null;
    const regenEvery = hasChalice
      ? 4
      : regenRing
        ? Math.max(3, 10 - 2 * (regenRing.level + 1))
        : 10;
    const inStarveGrace = hero.starvingGraceFloor === floor.depth && hero.hunger >= 450 && this.state.turn % 40 !== 0;
    if (hero.hunger >= 450) {
      // Starvation damage every 10 turns (after 1-floor warning grace!)
      if (!inStarveGrace && this.state.turn % 10 === 0) {
        this.damageHero(1, 'starvation');
        if (this.state.status !== 'playing') return;
      }
    } else if (hero.hp < hero.maxHp && this.state.turn % regenEvery === 0) {
      // Natural regeneration when not starving (faster with Chalice or Ring of Regeneration!)
      hero.hp = Math.min(hero.maxHp, hero.hp + 1);
    }

    // Auto-identify worn rings after 15 turns (#2579 item 5)
    if (hero.equipment.ring && !hero.equipment.ring.identified) {
      hero.ringEquipTurns = (hero.ringEquipTurns ?? 0) + 1;
      if (hero.ringEquipTurns >= 15) {
        hero.equipment.ring.identified = true;
        this.addLog(`You realize you are wearing a ${this.getDisplayName(hero.equipment.ring)}!`, 'positive');
      }
    }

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
                  createItemFromTemplate('gold', this.allocId(), { quantity: 120 }),
                ],
              });
              this.events.emit({ type: 'explosion', x: cx, y: cy, radius: 1, color: '#facc15' });
              this.addLog('🏆 TIMED ARENA CLEARED! A Golden Reward Chest appears in the center!', 'loot');
            }
          }
        }
      }
    }

    // Pilgrim's Lantern: spot traps within 2 tiles
    if (hero.inventory.some((i) => i.templateId === 'artifact_lantern')) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const c = getTile(floor, hero.x + dx, hero.y + dy);
          if (c && c.type === TileType.TrapHidden) {
            c.type = TileType.TrapRevealed;
            c.explored = true;
            this.addLog("🏮 Your Pilgrim's Lantern picks out a hidden trap!", 'info');
          }
        }
      }
    }

    // Shielded status mirrors the shield pool, so the HUD shows when damage is being absorbed
    if (hero.shield > 0 && !hasStatus(hero.statuses, 'shielding')) applyStatus(hero.statuses, 'shielding', 9999, 1, 'shield');
    else if (hero.shield <= 0 && hasStatus(hero.statuses, 'shielding')) removeStatus(hero.statuses, 'shielding');

    // Vanguard Aegis Sigil shield recharge
    if (hero.equipment.armor?.hasSeal && hero.shield < hero.maxShield) {
      hero.shieldRegenAccum += 1;
      if (hero.shieldRegenAccum >= 12) {
        hero.shieldRegenAccum = 0;
        hero.shield = Math.min(hero.maxShield, hero.shield + 1);
      }
    }

    // Passive recharge for Wands, Rune Rod, Smokeweave Mantle, Ember Psalter, and Bladedancer Weapon Charges
    const rechargeable: Item[] = [
      ...(hero.equipment.weapon?.maxCharges ? [hero.equipment.weapon] : []),
      ...hero.inventory.filter((i) => i.maxCharges && i.templateId !== 'spirit_bow'),
    ];
    const energyRing = hero.equipment.ring?.templateId === 'ring_energy' ? hero.equipment.ring : null;
    const arcaneSurge = hero.talents['arcane_surge'] ?? 0;
    const rechargeSpeed =
      (energyRing ? 1 + 0.3 * (energyRing.level + 1) : 1.0) * (1 + arcaneSurge * 0.25);
    for (const rItem of rechargeable) {
      if ((rItem.charges ?? 0) < (rItem.maxCharges ?? 0)) {
        rItem.chargeAccum = (rItem.chargeAccum ?? 0) + rechargeSpeed;
        const rate = rItem.templateId === 'mages_staff' ? 8 : rItem.templateId === 'cloak_of_shadows' ? 9 : 12;
        if (rItem.chargeAccum >= rate) {
          rItem.chargeAccum = 0;
          rItem.charges = (rItem.charges ?? 0) + 1;
        }
      }
    }
    if (hero.weaponCharges < hero.maxWeaponCharges) {
      hero.weaponChargeAccum += 1;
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

    // Chain-detonate any intact barrels sitting on burning tiles (#2563)
    for (const b of floor.barrels ?? []) {
      if (!b.intact) continue;
      const bc = getTile(floor, b.x, b.y);
      if (bc && (bc.fire > 0 || bc.type === TileType.Lava)) {
        this.detonateBarrel(b);
      }
    }
  }

  private makeEnvCallbacks(): EnvDamageCallback {
    return {
      damageHero: (amount, source) => this.damageHero(amount, source),
      damageEnemy: (enemy, amount, source) => this.applyDamageToEnemy(enemy, amount, source, false),
      alertFloor: (x, y) => this.alertFloor(x, y),
      addLog: (text, tone) => this.addLog(text, tone ?? 'info'),
    };
  }

  private alertFloor(x: number, y: number): void {
    const floor = this.getFloor();
    for (const e of floor.enemies) {
      if (chebyshev(e.x, e.y, x, y) <= 14) {
        e.aiState = 'investigating';
        e.targetX = x;
        e.targetY = y;
        e.alerted = true;
      }
    }
  }

  private pickupItemsAt(x: number, y: number): void {
    const floor = this.getFloor();
    const hero = this.state.hero;
    const remaining = [];
    for (const gi of floor.groundItems) {
      if (gi.x === x && gi.y === y) {
        if (gi.item.category === 'gold') {
          const forager = hero.talents['forager'] ?? 0;
          if (forager > 0) gi.item.quantity = Math.round(gi.item.quantity * (1 + 0.15 * forager));
          hero.gold += gi.item.quantity;
          this.events.emit({ type: 'item_pickup', x, y, itemName: `${gi.item.quantity} gold` });
          this.recordFind(gi.item, gi.item.quantity);
          this.addLog(`Picked up ${gi.item.quantity} gold.`, 'loot');
        } else if (gi.item.templateId === 'lore_page' && gi.item.loreId) {
          const lore = LORE_PAGES.find((p) => p.id === gi.item.loreId);
          const { list, isNew } = collectLorePage(gi.item.loreId);
          this.events.emit({ type: 'item_pickup', x, y, itemName: lore?.title ?? 'Lore Page' });
          this.addLog(`📜 Found Lore Page: "${lore?.title ?? 'Ancient Note'}" (added to Journal).`, 'positive');
          if (isNew && lore) {
            const regionPages = LORE_PAGES.filter((p) => p.region === lore.region);
            if (regionPages.every((p) => list.includes(p.id))) {
              hero.maxHp += 2;
              hero.hp = Math.min(hero.maxHp, hero.hp + 2);
              this.addLog(`✨ Region Lore Complete (${REGION_META[lore.region].name})! Permanent +2 Max HP bonus!`, 'positive');
            }
          }
        } else {
          this.addItemToInventory(gi.item);
          const name = this.getDisplayName(gi.item);
          this.events.emit({ type: 'item_pickup', x, y, itemName: name });
          this.recordFind(gi.item);
          this.addLog(`Picked up ${name}${gi.item.quantity > 1 ? ` x${gi.item.quantity}` : ''}.`, 'loot');
          if (gi.item.templateId === 'iron_key') this.pointToVault(gi.item.keyDepth);
          if (gi.item.templateId === 'amulet_of_yendor') {
            this.state.hasAmulet = true;
            this.addLog('You hold the Crown of the Shattered Heart! Claim Victory now or ascend back to Floor 1!', 'boss');
          }
        }
      } else {
        remaining.push(gi);
      }
    }
    floor.groundItems = remaining;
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

  private addItemToInventory(item: Item): void {
    const hero = this.state.hero;
    if (item.stackable) {
      const existing = hero.inventory.find(
        (i) => i.templateId === item.templateId && i.keyDepth === item.keyDepth
      );
      if (existing) {
        existing.quantity += item.quantity;
        return;
      }
    }
    hero.inventory.push(item);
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

  private findHeroItemById(id?: string): Item | undefined {
    if (!id) return undefined;
    const h = this.state.hero;
    if (h.equipment.weapon?.id === id) return h.equipment.weapon;
    if (h.equipment.armor?.id === id) return h.equipment.armor;
    if (h.equipment.ring?.id === id) return h.equipment.ring;
    return h.inventory.find((i) => i.id === id);
  }

  private identifyTemplate(templateId: string): void {
    if (!this.state.identifiedTemplates.includes(templateId)) {
      this.state.identifiedTemplates.push(templateId);
    }
  }

  private recalcHeroDerived(): void {
    const hero = this.state.hero;
    const ironWill = talentRank(hero, 'iron_will');
    const sealBase = hero.equipment.armor?.hasSeal
      ? 4 + (hero.equipment.armor.tier ?? 1) + hero.equipment.armor.level + ironWill * 2
      : 0;
    hero.maxShield = sealBase;
    if (hero.equipment.armor?.hasSeal) {
      hero.shield = Math.min(hero.shield, hero.maxShield);
    }
    if (hero.heroClass === 'duelist') {
      hero.maxWeaponCharges = hero.subclass === 'champion' ? 4 : 2;
    }
    const keenEye = hero.talents['keen_eye'] ?? 0;
    const baseView = this.hasChallenge('into_darkness') ? 4 : 8;
    const floorDarkPenalty = this.getFloor().modifier === 'darkness' ? 2 : 0;
    const lantern = hero.inventory.some((i) => i.templateId === 'artifact_lantern') ? 1 : 0;
    hero.viewDistance = Math.max(4, baseView - floorDarkPenalty + (keenEye >= 2 ? 1 : 0) + lantern);
  }
}
