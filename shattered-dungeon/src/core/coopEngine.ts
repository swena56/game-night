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
} from './types';
import type {
  ActionIntent,
  CoopGameState,
  CoopHero,
  CoopRoomSettings,
  PlayerCommand,
} from './coopTypes';
import { hashSeed, SeededRNG } from './rng';
import { EventBus } from './events';
import { TurnScheduler } from './scheduler';
import { bresenhamLine, chebyshev, computeFOV, getTile, inBounds, isPassable, isSolid } from './fov';
import { findPath } from './pathfinding';
import {
  ALCHEMY_RECIPES,
  createEnemyFromTemplate,
  createItemFromTemplate,
  generateAliases,
  getRegionForDepth,
  HERO_CLASS_DEFS,
  ITEM_TEMPLATES,
  REGION_META,
  applyEliteAffix,
} from './content';
import { generateFloor } from './dungeon';
import { applyStatus, hasStatus, removeStatus, tickStatuses } from './status';
import { getHeroAttackDelay, getHeroMoveDelay, resolveHeroAttack } from './combat';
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
import { runEnemyTurn } from './ai';

const COOP_SAVE_VERSION = 1;
const MAX_LOG = 140;
const PLAYER_COLORS = ['#38bdf8', '#facc15', '#4ade80', '#f472b6'];

export interface CoopRosterEntry {
  playerId: string;
  name: string;
  heroClass: HeroClass;
  color?: string;
  isBot?: boolean;
}

export class CoopEngine {
  public state: CoopGameState;
  public readonly events: EventBus;
  private rng: SeededRNG;
  private scheduler: TurnScheduler;
  private logSeq = 1;
  private stepEvents: SimEvent[] = [];

  constructor(
    roomCode: string,
    settings: CoopRoomSettings,
    roster: CoopRosterEntry[],
    existingState?: CoopGameState
  ) {
    this.events = new EventBus();
    this.events.subscribe((ev) => this.stepEvents.push(ev));

    if (existingState) {
      this.state = JSON.parse(JSON.stringify(existingState)) as CoopGameState;
      this.rng = new SeededRNG(this.state.rngState);
      this.rng.setState(this.state.rngState);
      this.scheduler = new TurnScheduler(this.state.scheduler);
      this.logSeq = (this.state.log[this.state.log.length - 1]?.id ?? 0) + 1;
      this.recomputeAllFOV();
      return;
    }

    this.rng = new SeededRNG(settings.seed);
    this.scheduler = new TurnScheduler();
    const aliases = generateAliases(this.rng);

    let nextEntityId = 1;
    const allocId = () => `c_${nextEntityId++}`;

    const partySize = Math.max(1, Math.min(4, roster.length));
    const floor1Seed = (hashSeed(settings.seed) ^ hashSeed('coop-floor-1')) >>> 0;
    const floor1 = this.buildScaledFloor(1, floor1Seed, settings.difficulty, partySize, allocId);

    const heroes: Record<string, CoopHero> = {};
    const heroOrder: string[] = [];
    const identifiedSet = new Set<string>(['potion_healing', 'scroll_upgrade']);

    const spawnTiles = this.pickPartySpawnTiles(floor1, floor1.entrance.x, floor1.entrance.y, partySize);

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
        color: member.color ?? PLAYER_COLORS[idx % PLAYER_COLORS.length],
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
        weaponCharges: def.id === 'duelist' ? 2 : 0,
        maxWeaponCharges: def.id === 'duelist' ? 2 : 0,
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
        equipment: { weapon, armor, ring: null },
        inventory: inv,
        quickslots,
        statuses: [],
        dewVial: 0,
        maxDewVial: 10,
        talentPoints: 0,
        talents: { hearty_meal: 0, arms_mastery: 0, iron_will: 0 },
        kills: 0,
        damageDealt: 0,
        damageTaken: 0,
        itemsUsed: 0,
        deepestFloor: 1,
        downed: false,
        dead: false,
        bleedoutTurns: 0,
        connected: true,
        readyForStairs: false,
        isBot: Boolean(member.isBot),
      };
      heroOrder.push(heroId);
    });

    this.state = {
      version: COOP_SAVE_VERSION,
      roomCode,
      settings: { ...settings },
      turnId: 0,
      time: 0,
      turnMode: 'exploration',
      combatDeadline: null,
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
      score: 0,
      discoveredEnemies: [],
    };

    this.initSchedulerForFloor(floor1);
    if (settings.bossRush && settings.maxDepth === 25) this.openRushDrafts(0);
    this.recomputeAllFOV();
    this.updateTurnMode();
    this.addLog(
      `Party of ${partySize} enters the ${REGION_META.sewers.name} (Seed: ${settings.seed}${settings.hardcore ? ' · Hardcore' : ''}).`,
      'system'
    );
    this.syncMeta();
  }

  /** Furthest tile a throw or zap may target, so a client can't strike across the map. */
  static readonly MAX_TARGET_RANGE = 12;

  /** True when this hero stands in the floor's shop room (same rule as solo isInShop). */
  public heroInShop(hero: CoopHero): boolean {
    const floor = this.getFloor();
    if (floor.shopItems.length === 0) return false;
    const cell = getTile(floor, hero.x, hero.y);
    if (!cell || cell.roomId < 0) return false;
    return floor.rooms[cell.roomId]?.kind === 'shop';
  }

  static fromState(saved: CoopGameState): CoopEngine {
    return new CoopEngine(saved.roomCode, saved.settings, [], saved);
  }

  exportState(): CoopGameState {
    this.syncMeta();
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

  private addLog(text: string, tone: LogEntry['tone'] = 'info'): void {
    const entry: LogEntry = { id: this.logSeq++, turn: this.state.turnId, text, tone };
    this.state.log.push(entry);
    if (this.state.log.length > MAX_LOG) this.state.log.shift();
    this.events.emit({ type: 'log', entry });
  }

  private buildScaledFloor(
    depth: number,
    floorSeed: number,
    difficulty: 'normal' | 'hard',
    partySize: number,
    allocId: () => string,
    perilous = false
  ): DungeonFloor {
    const floor = generateFloor(depth, floorSeed, difficulty, allocId, 25, perilous);
    const extraPlayers = Math.max(0, partySize - 1);
    if (extraPlayers === 0) return floor;

    const rng = new SeededRNG((floorSeed ^ 0x99aabbcc) >>> 0);

    // Scale bosses modestly (+25% HP per extra player) rather than excessive HP sponges
    for (const e of floor.enemies) {
      if (e.isBoss) {
        const mult = 1 + extraPlayers * 0.25;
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

    if (depth % 5 !== 0 && openSpots.length > 0 && floor.enemies.length > 0) {
      const sampleKinds = floor.enemies.map((e) => e.kind);
      for (let i = 0; i < extraPlayers * 2; i++) {
        const pos = rng.pick(openSpots);
        const key = pos.y * floor.width + pos.x;
        if (occupied.has(key)) continue;
        occupied.add(key);
        const kind = rng.pick(sampleKinds);
        floor.enemies.push(createEnemyFromTemplate(kind, allocId(), pos.x, pos.y, difficulty));
      }
    }

    // Extra food & healing potions scaled for party size
    for (let i = 0; i < extraPlayers && openSpots.length > 0; i++) {
      const p1 = rng.pick(openSpots);
      floor.groundItems.push({ x: p1.x, y: p1.y, item: createItemFromTemplate('ration', allocId()) });
      const p2 = rng.pick(openSpots);
      floor.groundItems.push({ x: p2.x, y: p2.y, item: createItemFromTemplate('potion_healing', allocId()) });
    }

    return floor;
  }

  private pickPartySpawnTiles(floor: DungeonFloor, cx: number, cy: number, count: number): { x: number; y: number }[] {
    const out: { x: number; y: number }[] = [{ x: cx, y: cy }];
    for (const d of DIRS_8) {
      if (out.length >= count) break;
      const nx = cx + d.dx;
      const ny = cy + d.dy;
      const c = getTile(floor, nx, ny);
      if (c && isPassable(c.type, false)) {
        out.push({ x: nx, y: ny });
      }
    }
    return out;
  }

  private initSchedulerForFloor(floor: DungeonFloor): void {
    this.scheduler.clear();
    for (const hid of this.state.heroOrder) {
      const h = this.state.heroes[hid];
      if (!h.dead) this.scheduler.add(hid, this.state.time);
    }
    for (const e of floor.enemies) {
      if (e.hp > 0) this.scheduler.add(e.id, this.state.time + 0.5);
    }
    this.state.scheduler = this.scheduler.exportState();
  }

  public getAliveHeroes(): CoopHero[] {
    return this.state.heroOrder
      .map((id) => this.state.heroes[id])
      .filter((h) => h && !h.dead && !h.downed);
  }

  public getEligibleHeroIds(): string[] {
    const alive = this.getAliveHeroes();
    if (alive.length === 0) return [];
    let minTime = Infinity;
    for (const h of alive) {
      const t = this.scheduler.getNextTime(h.id);
      if (t < minTime) minTime = t;
    }
    // Heroes within 0.45 time units of the earliest hero are eligible for this simultaneous combat round
    return alive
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
      const radius = h.dead ? 3 : h.downed ? 2 : hasStatus(h.statuses, 'blindness') ? 1 : h.viewDistance;
      const vis = computeFOV(floor, h.x, h.y, radius, true);
      visibleByHero[hid] = [...vis];
      vis.forEach((idx) => unionVisible.add(idx));
    }

    for (let i = 0; i < floor.tiles.length; i++) {
      const isVis = unionVisible.has(i);
      floor.tiles[i].visible = isVis;
      if (isVis) floor.tiles[i].explored = true;
    }

    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      if (unionVisible.has(e.y * floor.width + e.x) && !this.state.discoveredEnemies.includes(e.kind)) {
        this.state.discoveredEnemies.push(e.kind);
      }
    }

    this.state.visibleByHero = visibleByHero;
  }

  public updateTurnMode(): void {
    const floor = this.getFloor();
    const anyDanger = floor.enemies.some(
      (e) => e.hp > 0 && Boolean(getTile(floor, e.x, e.y)?.visible)
    );
    const prev = this.state.turnMode;
    this.state.turnMode = anyDanger ? 'combat' : 'exploration';

    if (this.state.turnMode === 'combat' && prev !== 'combat') {
      // Synchronize party initiative cleanly when transitioning from free exploration into Tactical Combat
      let syncTime = this.state.time;
      for (const h of this.getAliveHeroes()) {
        syncTime = Math.max(syncTime, this.scheduler.getNextTime(h.id));
      }
      for (const h of this.getAliveHeroes()) {
        this.scheduler.add(h.id, syncTime);
      }
      this.state.intents = {};
      if (this.state.settings.turnTimerSec > 0) {
        this.state.combatDeadline = Date.now() + this.state.settings.turnTimerSec * 1000;
      }
      this.addLog('⚔️ Tactical Combat initiated! Choose and confirm your actions.', 'combat');
    } else if (this.state.turnMode === 'exploration') {
      this.state.intents = {};
      this.state.combatDeadline = null;
    }
  }

  /** Check if a clear line of sight exists between two tiles (no solid walls/closed doors). */
  private hasLineOfSight(x0: number, y0: number, x1: number, y1: number): boolean {
    const floor = this.getFloor();
    const line = bresenhamLine(x0, y0, x1, y1);
    for (let i = 1; i < line.length - 1; i++) {
      const t = getTile(floor, line[i].x, line[i].y);
      if (!t || isSolid(t.type) || t.type === TileType.DoorClosed || t.type === TileType.DoorLocked) {
        return false;
      }
    }
    return true;
  }

  /** Choose the best single step toward (tx, ty) avoiding other living heroes. */
  private stepToward(h: CoopHero, tx: number, ty: number, allowTargetOccupied = false): { dx: number; dy: number } | null {
    const floor = this.getFloor();
    const heroOccupied = new Set<number>();
    for (const other of this.getAliveHeroes()) {
      if (other.id !== h.id) {
        heroOccupied.add(other.y * floor.width + other.x);
      }
    }
    const path = findPath(floor, h.x, h.y, tx, ty, {
      avoidHazards: true,
      maxSteps: 40,
      occupied: heroOccupied,
      allowGoalOccupied: allowTargetOccupied,
    });
    if (path.length > 0) {
      const next = path[0];
      return { dx: Math.sign(next.x - h.x), dy: Math.sign(next.y - h.y) };
    }
    // Greedy fallback if A* is blocked by a narrow choke
    let best: { dx: number; dy: number; dist: number } | null = null;
    for (const { dx, dy } of DIRS_8) {
      const nx = h.x + dx;
      const ny = h.y + dy;
      if (!inBounds(floor, nx, ny)) continue;
      const t = getTile(floor, nx, ny);
      if (!t || (!isPassable(t.type) && t.type !== TileType.DoorClosed)) continue;
      if (heroOccupied.has(ny * floor.width + nx)) continue;
      const d = Math.hypot(tx - nx, ty - ny);
      if (!best || d < best.dist) best = { dx, dy, dist: d };
    }
    if (best && best.dist < Math.hypot(tx - h.x, ty - h.y)) {
      return { dx: best.dx, dy: best.dy };
    }
    return null;
  }

  /** Smart AI decision for bot teammates and disconnected heroes: heal, revive, equip, fight, loot, or follow party. */
  private computeBotDecision(h: CoopHero): { command: PlayerCommand; label: string; targetX?: number; targetY?: number } {
    const floor = this.getFloor();

    // 1. Heal if critically low HP
    if (h.hp <= h.maxHp * 0.45) {
      const healPot = h.inventory.find((i) => i.templateId === 'potion_healing');
      if (healPot) {
        return { command: { type: 'use_item', itemId: healPot.id }, label: 'Bot: Drink Healing' };
      }
      if (h.dewVial >= 3) {
        return { command: { type: 'drink_dew' }, label: 'Bot: Drink Mist' };
      }
    }

    // 2. Revive downed teammate (adjacent immediately, or pathfind toward them)
    const downedAlly = this.state.heroOrder
      .map((id) => this.state.heroes[id])
      .filter((a) => a && a.id !== h.id && a.downed && !a.dead)
      .sort((a, b) => chebyshev(h.x, h.y, a.x, a.y) - chebyshev(h.x, h.y, b.x, b.y))[0];
    if (downedAlly) {
      const d = chebyshev(h.x, h.y, downedAlly.x, downedAlly.y);
      if (d <= 1) {
        return {
          command: { type: 'revive', targetHeroId: downedAlly.id },
          label: `Bot: Revive ${downedAlly.playerName}`,
          targetX: downedAlly.x,
          targetY: downedAlly.y,
        };
      }
      if (d <= 10) {
        const step = this.stepToward(h, downedAlly.x, downedAlly.y, true);
        if (step) {
          return {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: `Bot: Rescue ${downedAlly.playerName}`,
            targetX: h.x + step.dx,
            targetY: h.y + step.dy,
          };
        }
      }
    }

    // 3. Auto-equip strictly better weapon or armor when out of immediate melee danger
    const adjEnemies = floor.enemies
      .filter((e) => e.hp > 0 && chebyshev(h.x, h.y, e.x, e.y) === 1)
      .sort((a, b) => a.hp - b.hp);

    if (adjEnemies.length === 0) {
      const curWepScore = (h.equipment.weapon?.tier ?? 1) + (h.equipment.weapon?.level ?? 0);
      const betterWep = h.inventory.find(
        (i) =>
          i.category === 'weapon' &&
          !i.cursed &&
          (i.strReq ?? 10) <= h.strength &&
          (i.tier ?? 1) + i.level > curWepScore
      );
      if (betterWep && !h.equipment.weapon?.cursed) {
        return { command: { type: 'equip_item', itemId: betterWep.id }, label: `Bot: Equip ${betterWep.name}` };
      }
      const curArmScore = (h.equipment.armor?.tier ?? 1) + (h.equipment.armor?.level ?? 0);
      const betterArm = h.inventory.find(
        (i) =>
          i.category === 'armor' &&
          !i.cursed &&
          (i.strReq ?? 10) <= h.strength &&
          (i.tier ?? 1) + i.level > curArmScore
      );
      if (betterArm && !h.equipment.armor?.cursed) {
        return { command: { type: 'equip_item', itemId: betterArm.id }, label: `Bot: Equip ${betterArm.name}` };
      }
    }

    // 4. Attack lowest-HP adjacent enemy
    if (adjEnemies.length > 0) {
      const target = adjEnemies[0];
      return {
        command: { type: 'move', dx: Math.sign(target.x - h.x), dy: Math.sign(target.y - h.y) },
        label: `Bot: Attack ${target.name}`,
        targetX: target.x,
        targetY: target.y,
      };
    }

    // 5. Find visible enemies within engagement range
    const visibleEnemies = floor.enemies
      .filter((e) => {
        if (e.hp <= 0) return false;
        const tile = getTile(floor, e.x, e.y);
        return Boolean(tile?.visible);
      })
      .sort((a, b) => chebyshev(h.x, h.y, a.x, a.y) - chebyshev(h.x, h.y, b.x, b.y));

    if (visibleEnemies.length > 0) {
      const target = visibleEnemies[0];
      const dist = chebyshev(h.x, h.y, target.x, target.y);

      // Ranged zap (wand / mage staff / spirit bow) if clear LOS
      if (dist >= 2 && dist <= 5 && this.hasLineOfSight(h.x, h.y, target.x, target.y)) {
        const wand =
          (h.equipment.weapon?.templateId === 'mages_staff' && (h.equipment.weapon.charges ?? 0) > 0
            ? h.equipment.weapon
            : null) ??
          h.inventory.find(
            (i) =>
              (i.category === 'wand' && (i.charges ?? 0) > 0) ||
              i.templateId === 'spirit_bow'
          );
        if (wand) {
          return {
            command: { type: 'zap_item', itemId: wand.id, tx: target.x, ty: target.y },
            label: `Bot: Zap ${target.name}`,
            targetX: target.x,
            targetY: target.y,
          };
        }
      }

      // Close distance to visible enemy
      if (this.state.turnMode === 'combat' || dist <= 7) {
        const step = this.stepToward(h, target.x, target.y, true);
        if (step) {
          return {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: `Bot: Advance on ${target.name}`,
            targetX: h.x + step.dx,
            targetY: h.y + step.dy,
          };
        }
      }
    }

    // 6. Follow nearest living human ally (prefer non-bot connected heroes)
    const humans = this.state.heroOrder
      .map((id) => this.state.heroes[id])
      .filter((a) => a && a.id !== h.id && !a.isBot && a.connected && !a.dead && !a.downed);
    const leader =
      humans[0] ??
      this.state.heroOrder
        .map((id) => this.state.heroes[id])
        .find((a) => a && a.id !== h.id && !a.dead && !a.downed);

    if (leader) {
      const dist = chebyshev(h.x, h.y, leader.x, leader.y);
      const followThreshold = leader.readyForStairs ? 1 : 2;
      if (dist > followThreshold) {
        const step = this.stepToward(h, leader.x, leader.y, false);
        if (step) {
          return {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: 'Bot: Follow Party',
            targetX: h.x + step.dx,
            targetY: h.y + step.dy,
          };
        }
      }
    }

    // 7. Pick up nearby floor loot within 2 tiles during exploration
    if (this.state.turnMode === 'exploration') {
      const nearItem = floor.groundItems.find(
        (fi) =>
          chebyshev(h.x, h.y, fi.x, fi.y) > 0 &&
          chebyshev(h.x, h.y, fi.x, fi.y) <= 2 &&
          (!leader || chebyshev(leader.x, leader.y, fi.x, fi.y) <= 3)
      );
      if (nearItem) {
        const step = this.stepToward(h, nearItem.x, nearItem.y, false);
        if (step) {
          return {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: 'Bot: Grab Loot',
            targetX: h.x + step.dx,
            targetY: h.y + step.dy,
          };
        }
      }
    }

    return { command: { type: 'wait' }, label: 'Bot: Guard' };
  }

  /** Smart fallback bot intent for bot teammates & disconnected heroes in combat. */
  private computeDisconnectedBotIntent(h: CoopHero): ActionIntent {
    const decision = this.computeBotDecision(h);
    return {
      heroId: h.id,
      command: decision.command,
      confirmed: true,
      label: decision.label,
      targetX: decision.targetX,
      targetY: decision.targetY,
      submittedAt: Date.now(),
    };
  }

  /** Run 1 exploration turn for every living non-downed bot hero. */
  private runExplorationBots(excludeHeroId?: string): void {
    const depthBefore = this.state.currentDepth;
    for (const hid of this.state.heroOrder) {
      if (hid === excludeHeroId) continue;
      if (this.state.status !== 'playing' || this.state.currentDepth !== depthBefore) break;
      const bot = this.state.heroes[hid];
      if (!bot || !bot.isBot || bot.dead || bot.downed) continue;
      const decision = this.computeBotDecision(bot);
      const cost = this.executeTurnCommand(bot, decision.command);
      this.scheduler.spend(bot.id, cost > 0 ? cost : 1);
    }
  }

  /**
   * Autonomous bot tick for when no living human can currently issue a command
   * (e.g., all humans are downed and a bot is walking over to revive them, or only bots are eligible in combat).
   */
  public tickBots(): boolean {
    if (this.state.status !== 'playing') return false;
    const livingBots = this.getAliveHeroes().filter((h) => h.isBot);
    if (livingBots.length === 0) return false;

    const livingHumans = this.getAliveHeroes().filter((h) => !h.isBot && h.connected);
    if (this.state.turnMode === 'combat') {
      const eligible = this.getEligibleHeroIds();
      if (eligible.length > 0 && eligible.every((id) => Boolean(this.state.heroes[id]?.isBot || !this.state.heroes[id]?.connected))) {
        return this.tryResolveCombatRound();
      }
      return false;
    }

    // In exploration, only auto-tick bots if there are no active (non-downed) connected humans
    if (livingHumans.length > 0) return false;
    this.runExplorationBots();
    this.advanceEnemiesAndWorld();
    this.state.turnId += 1;
    this.recomputeAllFOV();
    this.updateTurnMode();
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return true;
  }

  public setPlayerConnected(heroId: string, connected: boolean): void {
    const h = this.state.heroes[heroId];
    if (!h) return;
    h.connected = connected;
    if (!connected && this.state.turnMode === 'combat') {
      this.state.intents[heroId] = this.computeDisconnectedBotIntent(h);
      this.tryResolveCombatRound();
    }
  }

  /**
   * Main entry point for player commands from Socket.IO or offline co-op tests.
   * - In Exploration mode: resolves immediately for that hero.
   * - In Tactical Combat mode: previews/modifies/confirms the hero's intent, and resolves once all eligible heroes confirm.
   */
  public handlePlayerCommand(
    heroId: string,
    command: PlayerCommand,
    opts: { confirm?: boolean; expectedTurnId?: number } = {}
  ): { ok: boolean; error?: string; resolved: boolean } {
    if (this.state.status !== 'playing') {
      return { ok: false, error: 'Game is already over.', resolved: false };
    }
    const hero = this.state.heroes[heroId];
    if (!hero || hero.dead) {
      return { ok: false, error: 'Hero cannot act.', resolved: false };
    }
    if (hero.downed) {
      return { ok: false, error: 'You are downed! Wait for a teammate to revive you.', resolved: false };
    }
    if (opts.expectedTurnId !== undefined && opts.expectedTurnId !== this.state.turnId) {
      return { ok: false, error: 'Stale turn id.', resolved: false };
    }

    // Free non-turn actions (subclasses, talents, shop buy/sell, quest dialog, Floor-1 class switch) always execute immediately
    if (
      command.type === 'rush_pick' ||
      command.type === 'choose_subclass' ||
      command.type === 'spend_talent' ||
      command.type === 'buy_shop' ||
      command.type === 'sell_item' ||
      command.type === 'quest_npc' ||
      command.type === 'switch_class'
    ) {
      const ok = this.executeFreeCommand(hero, command);
      this.syncMeta();
      return { ok, resolved: ok };
    }

    if (this.state.turnMode === 'exploration') {
      const cost = this.executeTurnCommand(hero, command);
      if (cost <= 0) return { ok: false, error: 'Invalid action.', resolved: false };
      this.scheduler.spend(hero.id, cost);
      this.recomputeAllFOV();
      this.runExplorationBots(hero.id);
      this.advanceEnemiesAndWorld();
      this.state.turnId += 1;
      this.recomputeAllFOV();
      this.updateTurnMode();
      this.syncMeta();
      this.events.emit({ type: 'state_updated' });
      return { ok: true, resolved: true };
    }

    // Tactical Combat Mode: check eligibility
    const eligible = this.getEligibleHeroIds();
    if (!eligible.includes(heroId)) {
      return { ok: false, error: 'Not eligible to act this round (recovering from slower action).', resolved: false };
    }

    const intent = this.describeIntent(hero, command, opts.confirm ?? true);
    this.state.intents[heroId] = intent;

    const resolved = this.tryResolveCombatRound();
    this.syncMeta();
    this.events.emit({ type: 'state_updated' });
    return { ok: true, resolved };
  }

  public forceResolveTimeout(): boolean {
    if (this.state.status !== 'playing' || this.state.turnMode !== 'combat') return false;
    const eligible = this.getEligibleHeroIds();
    for (const hid of eligible) {
      const existing = this.state.intents[hid];
      if (!existing || !existing.confirmed) {
        this.state.intents[hid] = {
          heroId: hid,
          command: existing?.command ?? { type: 'wait' },
          confirmed: true,
          label: existing ? `${existing.label} (auto)` : 'Wait (timeout)',
          targetX: existing?.targetX,
          targetY: existing?.targetY,
          submittedAt: Date.now(),
        };
      }
    }
    return this.tryResolveCombatRound();
  }

  private tryResolveCombatRound(): boolean {
    const eligible = this.getEligibleHeroIds();
    if (eligible.length === 0) return false;

    for (const hid of eligible) {
      const h = this.state.heroes[hid];
      if ((h.isBot || !h.connected) && !this.state.intents[hid]) {
        this.state.intents[hid] = this.computeDisconnectedBotIntent(h);
      }
      if (!this.state.intents[hid]?.confirmed) return false;
    }

    // Sort eligible heroes deterministically by nextTime, then heroOrder
    const ordered = [...eligible].sort((a, b) => {
      const ta = this.scheduler.getNextTime(a);
      const tb = this.scheduler.getNextTime(b);
      if (Math.abs(ta - tb) > 1e-6) return ta - tb;
      return this.state.heroOrder.indexOf(a) - this.state.heroOrder.indexOf(b);
    });

    for (const hid of ordered) {
      const hero = this.state.heroes[hid];
      if (!hero || hero.dead || hero.downed) continue;
      const intent = this.state.intents[hid];
      const cost = this.executeTurnCommand(hero, intent.command);
      this.scheduler.spend(hero.id, cost > 0 ? cost : 1);
    }

    this.state.intents = {};
    this.advanceEnemiesAndWorld();
    this.state.turnId += 1;
    this.recomputeAllFOV();
    this.updateTurnMode();
    if (this.state.turnMode === 'combat' && this.state.settings.turnTimerSec > 0) {
      this.state.combatDeadline = Date.now() + this.state.settings.turnTimerSec * 1000;
    }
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
      label = e ? `Attack ${e.name}` : `Move (${targetX},${targetY})`;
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

  private executeFreeCommand(hero: CoopHero, cmd: PlayerCommand): boolean {
    if (cmd.type === 'rush_pick') return this.pickRush(hero, cmd.templateId);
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
      hero.weaponCharges = def.id === 'duelist' ? 2 : 0;
      hero.maxWeaponCharges = def.id === 'duelist' ? 2 : 0;
      this.addLog(`${hero.playerName} switched class to ${def.icon} ${def.name}!`, 'system');
      return true;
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
    if (cmd.type === 'spend_talent') {
      if (hero.talentPoints <= 0) return false;
      const cur = hero.talents[cmd.talentId] ?? 0;
      if (cur >= 2) return false;
      hero.talents[cmd.talentId] = cur + 1;
      hero.talentPoints--;
      this.recalcHeroDerived(hero);
      return true;
    }
    if (cmd.type === 'buy_shop') {
      const floor = this.getFloor();
      if (!this.heroInShop(hero) || !Number.isInteger(cmd.index)) return false;
      const entry = floor.shopItems[cmd.index];
      if (!entry || this.state.sharedGold < entry.price) return false;
      this.state.sharedGold -= entry.price;
      floor.shopItems.splice(cmd.index, 1);
      this.addItemToHero(hero, entry.item);
      this.addLog(`${hero.playerName} bought ${entry.item.name} for ${entry.price}g.`, 'loot');
      return true;
    }
    if (cmd.type === 'sell_item') {
      if (!this.heroInShop(hero)) return false;
      const idx = hero.inventory.findIndex((i) => i.id === cmd.itemId);
      if (idx < 0) return false;
      const [item] = hero.inventory.splice(idx, 1);
      const price = Math.max(5, Math.round(item.value * 0.5) * item.quantity);
      this.state.sharedGold += price;
      this.addLog(`${hero.playerName} sold ${item.name} for ${price}g.`, 'loot');
      return true;
    }
    if (cmd.type === 'quest_npc') {
      const floor = this.getFloor();
      const npc = floor.questNpc;
      if (!npc || npc.rewardClaimed) return false;
      if (!npc.accepted) {
        npc.accepted = true;
        if (!floor.enemies.some((e) => e.kind === npc.targetKind && e.hp > 0)) npc.completed = true;
        this.addLog(`${hero.playerName} spoke with the Drowned Lamplighter.`, 'positive');
        return true;
      }
      if (npc.completed && cmd.rewardChoice) {
        const reward = cmd.rewardChoice === 'weapon' ? npc.rewardWeapon : npc.rewardArmor;
        npc.rewardClaimed = true;
        this.addItemToHero(hero, reward);
        this.addLog(`${hero.playerName} claimed ${reward.name} from the Drowned Lamplighter!`, 'loot');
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
    if (hasStatus(hero.statuses, 'paralysis')) {
      this.addLog(`${hero.playerName} is paralyzed!`, 'danger');
      return 1;
    }

    const floor = this.getFloor();

    switch (cmd.type) {
      case 'wait':
        return 1;

      case 'search': {
        let found = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const c = getTile(floor, hero.x + dx, hero.y + dy);
            if (!c) continue;
            if (c.type === TileType.DoorSecret) {
              c.type = TileType.DoorClosed;
              found++;
            } else if (c.type === TileType.TrapHidden) {
              c.type = TileType.TrapRevealed;
              found++;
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
        if (!cell) return 0;

        // 1. Enemy on target tile -> Melee Attack!
        const enemy = this.getEnemyAt(nx, ny);
        if (enemy) {
          this.heroAttackEnemy(hero, enemy);
          return getHeroAttackDelay(hero);
        }

        // 2. Teammate on target tile -> Movement conflict resolution (safe wait/revive if downed!)
        const ally = this.getHeroAt(nx, ny, hero.id);
        if (ally) {
          if (ally.downed) {
            this.reviveTeammate(hero, ally);
            return 1;
          }
          // Movement conflict: yield safely instead of overlapping
          return this.state.turnMode === 'combat' ? 1 : 0;
        }

        // 3. Locked door -> shared Iron Key
        if (cell.type === TileType.DoorLocked) {
          const keys = this.state.sharedKeys[floor.depth] ?? 0;
          if (keys > 0) {
            this.state.sharedKeys[floor.depth] = keys - 1;
            cell.type = TileType.DoorOpen;
            this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
            this.addLog(`${hero.playerName} unlocked the iron door (shared key).`, 'positive');
            return 1;
          }
          return 0;
        }

        if (cell.type === TileType.BossExitLocked) return 0;

        // 4. Chest
        const chest = floor.chests.find((c) => !c.opened && c.x === nx && c.y === ny);
        if (chest) {
          chest.opened = true;
          for (const it of chest.items) floor.groundItems.push({ x: nx, y: ny, item: it });
          chest.items = [];
          this.events.emit({ type: 'chest_opened', x: nx, y: ny });
          this.addLog(`${hero.playerName} opened a treasure chest!`, 'loot');
          return 1;
        }

        const lev = hasStatus(hero.statuses, 'levitation');
        if (!isPassable(cell.type, lev)) return 0;
        if (dx !== 0 && dy !== 0) {
          const a1 = getTile(floor, hero.x + dx, hero.y);
          const a2 = getTile(floor, hero.x, hero.y + dy);
          if ((a1 && isSolid(a1.type)) || (a2 && isSolid(a2.type))) return 0;
        }

        const ox = hero.x;
        const oy = hero.y;
        hero.x = nx;
        hero.y = ny;
        hero.readyForStairs = false;

        if (cell.type === TileType.DoorClosed) {
          cell.type = TileType.DoorOpen;
          this.events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
        }
        if (cell.type === TileType.HighGrass && !lev) {
          cell.type = TileType.Grass;
          if (this.rng.chance(0.28)) {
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
        return getHeroMoveDelay(hero);
      }

      case 'revive': {
        const ally = this.state.heroes[cmd.targetHeroId];
        if (!ally || !ally.downed || chebyshev(hero.x, hero.y, ally.x, ally.y) > 1) return 0;
        this.reviveTeammate(hero, ally);
        return 1;
      }

      case 'give_item': {
        const ally = this.state.heroes[cmd.targetHeroId];
        if (!ally || ally.dead || ally.id === hero.id || chebyshev(hero.x, hero.y, ally.x, ally.y) > 2) {
          return 0;
        }
        const idx = hero.inventory.findIndex((i) => i.id === cmd.itemId);
        if (idx < 0) return 0;
        const item = hero.inventory[idx];
        if (item.cursed) return 0;
        hero.inventory.splice(idx, 1);
        this.addItemToHero(ally, item);
        this.addLog(`${hero.playerName} gave ${item.name} to ${ally.playerName}.`, 'loot');
        return 1;
      }

      case 'kick': {
        const target = this.getEnemyAt(cmd.tx, cmd.ty);
        if (!target || target.isAlly || chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) !== 1) return 0;
        this.kickEnemy(hero, target, Math.sign(cmd.tx - hero.x), Math.sign(cmd.ty - hero.y));
        return 1;
      }

      case 'stairs': {
        const cell = getTile(floor, hero.x, hero.y);
        if (!cell || (cell.type !== TileType.StairsDown && cell.type !== TileType.StairsUp)) return 0;
        hero.readyForStairs = true;
        // standing on the red stairs is a vote for the perilous way down (#2589 item 6)
        hero.stairsChoice =
          floor.perilousStairs && floor.perilousStairs.x === hero.x && floor.perilousStairs.y === hero.y ? 'perilous' : 'calm';
        const alive = this.getAliveHeroes();
        const allNear = alive.every(
          (h) => h.isBot || h.readyForStairs || chebyshev(h.x, h.y, hero.x, hero.y) <= 2
        );
        if (!allNear) {
          this.addLog(`${hero.playerName} is waiting at the stairs for the party to gather.`, 'system');
          return 1;
        }
        this.transitionPartyStairs(cell.type === TileType.StairsDown ? 'down' : 'up');
        return 1;
      }

      case 'equip_item': {
        const idx = hero.inventory.findIndex((i) => i.id === cmd.itemId);
        if (idx < 0) return 0;
        const item = hero.inventory[idx];
        if (item.category !== 'weapon' && item.category !== 'armor' && item.category !== 'ring') return 0;
        const cur = hero.equipment[item.category];
        if (cur?.cursed) return 0;
        if (item.category === 'armor' && cur?.hasSeal) {
          cur.hasSeal = false;
          item.hasSeal = true;
        }
        hero.inventory.splice(idx, 1);
        if (cur) hero.inventory.push(cur);
        hero.equipment[item.category] = item;
        this.recalcHeroDerived(hero);
        this.addLog(`${hero.playerName} equipped ${item.name}.`, 'info');
        return 1;
      }

      case 'unequip_slot': {
        const cur = hero.equipment[cmd.slot];
        if (!cur || cur.cursed) return 0;
        hero.equipment[cmd.slot] = null;
        hero.inventory.push(cur);
        this.recalcHeroDerived(hero);
        return 1;
      }

      case 'drop_item': {
        const idx = hero.inventory.findIndex((i) => i.id === cmd.itemId);
        if (idx < 0) return 0;
        const [item] = hero.inventory.splice(idx, 1);
        floor.groundItems.push({ x: hero.x, y: hero.y, item });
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
        // Co-op Synergy: Nightblade Smoke Bomb cloaks adjacent teammates for 2 turns!
        let cloakedAllies = 0;
        for (const ally of this.getAliveHeroes()) {
          if (ally.id !== hero.id && chebyshev(hero.x, hero.y, ally.x, ally.y) <= 1) {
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
        const item = hero.inventory.find((i) => i.id === cmd.itemId);
        if (!item) return 0;
        if (item.category === 'food') {
          this.consumeItem(hero, item.id, 1);
          hero.hunger = Math.max(0, hero.hunger - (item.templateId === 'pasty' ? 450 : 300));
          this.addLog(`${hero.playerName} ate ${item.name}.`, 'positive');
          return 2;
        }
        if (item.category === 'potion') {
          this.consumeItem(hero, item.id, 1);
          this.identifyTemplate(item.templateId);
          if (item.templateId === 'potion_healing') {
            hero.hp = hero.maxHp;
            removeStatus(hero.statuses, 'poison');
            removeStatus(hero.statuses, 'bleeding');
            this.events.emit({ type: 'heal', targetId: hero.id, amount: hero.maxHp, x: hero.x, y: hero.y });
          } else if (item.templateId === 'potion_strength') {
            hero.strength++;
          } else if (item.templateId === 'potion_invisibility') {
            applyStatus(hero.statuses, 'invisibility', 20, 1, 'potion');
          } else if (item.templateId === 'potion_haste') {
            applyStatus(hero.statuses, 'haste', 20, 1, 'potion');
          } else if (item.templateId === 'potion_shielding') {
            hero.shield = Math.max(hero.shield, 12 + hero.level * 3);
          } else if (item.templateId === 'potion_purification') {
            purifyArea(floor, hero.x, hero.y, 2);
            applyStatus(hero.statuses, 'magic_immunity', 20, 1, 'potion');
          }
          this.addLog(`${hero.playerName} drank ${item.name}.`, 'positive');
          return 1;
        }
        if (item.category === 'scroll') {
          this.consumeItem(hero, item.id, 1);
          this.identifyTemplate(item.templateId);
          if (item.templateId === 'scroll_upgrade') {
            const target = this.findHeroItem(hero, cmd.targetItemId) ?? hero.equipment.weapon ?? hero.equipment.armor;
            if (target) {
              target.level++;
              target.cursed = false;
              this.recalcHeroDerived(hero);
              this.addLog(`${hero.playerName} upgraded ${target.name} to +${target.level}!`, 'positive');
            }
          } else if (item.templateId === 'scroll_magic_mapping') {
            for (const c of floor.tiles) {
              c.explored = true;
              if (c.type === TileType.DoorSecret) c.type = TileType.DoorClosed;
              if (c.type === TileType.TrapHidden) c.type = TileType.TrapRevealed;
            }
            this.addLog(`${hero.playerName} mapped the entire floor for the party!`, 'positive');
          } else if (item.templateId === 'scroll_remove_curse') {
            [hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring, ...hero.inventory].forEach((it) => {
              if (it) it.cursed = false;
            });
            this.addLog(`${hero.playerName} cleansed curses.`, 'positive');
          }
          return 1;
        }
        return 0;
      }

      case 'throw_item': {
        const item = hero.inventory.find((i) => i.id === cmd.itemId);
        if (!item || !inBounds(floor, cmd.tx, cmd.ty) || chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) > CoopEngine.MAX_TARGET_RANGE) return 0;
        const line = bresenhamLine(hero.x, hero.y, cmd.tx, cmd.ty);
        let lx = hero.x;
        let ly = hero.y;
        let hitEnemy: Enemy | undefined;
        for (let i = 1; i < line.length; i++) {
          const pt = line[i];
          const c = getTile(floor, pt.x, pt.y);
          if (!c || isSolid(c.type)) break;
          lx = pt.x;
          ly = pt.y;
          const e = this.getEnemyAt(pt.x, pt.y);
          if (e) {
            hitEnemy = e;
            break;
          }
        }
        this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: lx, toY: ly, color: item.color });
        this.consumeItem(hero, item.id, 1);
        if (item.category === 'potion') {
          this.identifyTemplate(item.templateId);
          if (item.templateId === 'potion_liquid_flame') igniteArea(floor, lx, ly, 1);
          else if (item.templateId === 'potion_toxic_gas') releaseGas(floor, lx, ly, 1, 8);
          else if (item.templateId === 'potion_frost') frostBurst(floor, lx, ly, 1, hero, this.events);
          return 1;
        }
        if (hitEnemy) {
          const out = resolveHeroAttack(hero, hitEnemy, this.rng, { surprise: !hitEnemy.alerted, thrownItem: item });
          if (out.hit) this.damageEnemy(hitEnemy, out.damage, hero, false);
        }
        return 1;
      }

      case 'zap_item': {
        const item = this.findHeroItem(hero, cmd.itemId);
        if (!item || !inBounds(floor, cmd.tx, cmd.ty) || chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) > CoopEngine.MAX_TARGET_RANGE) return 0;
        const isBow = item.templateId === 'spirit_bow';
        if (!isBow && (item.charges ?? 0) <= 0) return 0;

        // Lampbearer Ember Psalter: shields targeted ally (or self + ALL allies within 2 tiles!)
        if (item.templateId === 'holy_tome') {
          const ally = this.getHeroAt(cmd.tx, cmd.ty);
          if (ally) {
            item.charges = (item.charges ?? 1) - 1;
            const sh = 6 + hero.level * 2;
            ally.shield = Math.max(ally.shield, sh);
            if (ally.id === hero.id) {
              // Co-op Synergy: Self-cast radiates Shield of Light to teammates within 2 tiles!
              let blessed = 0;
              for (const mate of this.getAliveHeroes()) {
                if (mate.id !== hero.id && chebyshev(hero.x, hero.y, mate.x, mate.y) <= 2) {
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

        const effectKind = item.templateId === 'mages_staff' ? item.imbuedWand ?? 'wand_magic_missile' : item.templateId;
        const line = bresenhamLine(hero.x, hero.y, cmd.tx, cmd.ty);
        let lx = hero.x;
        let ly = hero.y;
        let hitEnemy: Enemy | undefined;
        const pierced: Enemy[] = [];
        for (let i = 1; i < line.length; i++) {
          const pt = line[i];
          const c = getTile(floor, pt.x, pt.y);
          if (!c) break;
          if (effectKind === 'wand_disintegration') {
            if (c.type === TileType.Barricade || c.type === TileType.HighGrass) c.type = TileType.Floor;
            else if (isSolid(c.type)) break;
            lx = pt.x;
            ly = pt.y;
            const e = this.getEnemyAt(pt.x, pt.y);
            if (e && !e.isAlly) {
              pierced.push(e);
              if (!hitEnemy) hitEnemy = e;
            }
            continue;
          }
          if (isSolid(c.type)) break;
          lx = pt.x;
          ly = pt.y;
          const e = this.getEnemyAt(pt.x, pt.y);
          if (e && !e.isAlly) {
            hitEnemy = e;
            break;
          }
        }
        if (!isBow) item.charges = (item.charges ?? 1) - 1;
        this.events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: lx, toY: ly, color: item.color });
        this.events.emit({ type: 'zap_fx', wandKind: effectKind, fromX: hero.x, fromY: hero.y, toX: lx, toY: ly, color: item.color });

        if (effectKind === 'wand_fireblast') {
          igniteArea(floor, lx, ly, 1);
        } else if (effectKind === 'wand_frost') {
          frostBurst(floor, lx, ly, 1, hero, this.events);
        } else if (effectKind === 'wand_regrowth') {
          for (const pt of line.slice(1)) {
            const c = getTile(floor, pt.x, pt.y);
            if (c && c.type === TileType.Floor && this.rng.chance(0.75)) c.type = TileType.HighGrass;
            if (pt.x === lx && pt.y === ly) break;
          }
        } else if (effectKind === 'wand_warding') {
          if (!this.getEnemyAt(lx, ly) && !this.getHeroAt(lx, ly)) {
            const ward = createEnemyFromTemplate('arcane_ward', this.allocId(), lx, ly, 'normal');
            ward.isAlly = true;
            ward.allyOwnerId = hero.id;
            ward.allyTurnsLeft = 8 + item.level * 2;
            floor.enemies.push(ward);
            this.scheduler.add(ward.id, this.state.time + 1);
            this.addLog(`${hero.playerName} conjured an Arcane Ward!`, 'positive');
          }
          return 1;
        }

        const targets = effectKind === 'wand_disintegration' ? pierced : hitEnemy ? [hitEnemy] : [];
        for (const tEnemy of targets) {
          hero.lastTargetEnemyId = tEnemy.id;
          if (
            effectKind === 'wand_corruption' &&
            !tEnemy.isBoss &&
            (tEnemy.hp <= tEnemy.maxHp * 0.5 || tEnemy.corruptPrimed || this.rng.chance(0.45))
          ) {
            tEnemy.isAlly = true;
            tEnemy.allyOwnerId = hero.id;
            tEnemy.allyTurnsLeft = 18 + item.level * 4;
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
          let dmg = this.rng.normalInt(4 + item.level * 2, 9 + item.level * 3 + hero.level);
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
            this.events.emit({ type: 'lightning_arc', points: arcPoints, color: '#38bdf8' });
          } else if (effectKind === 'wand_blast_wave') {
            const kdx = Math.sign(tEnemy.x - hero.x);
            const kdy = Math.sign(tEnemy.y - hero.y);
            const kx = tEnemy.x + kdx;
            const ky = tEnemy.y + kdy;
            const kc = getTile(floor, kx, ky);
            if (kc && isPassable(kc.type, false) && !this.getEnemyAt(kx, ky) && !this.getHeroAt(kx, ky)) {
              const ox = tEnemy.x;
              const oy = tEnemy.y;
              tEnemy.x = kx;
              tEnemy.y = ky;
              this.events.emit({ type: 'actor_moved', actorId: tEnemy.id, fromX: ox, fromY: oy, toX: kx, toY: ky });
            } else {
              dmg += 4 + item.level * 2;
              applyStatus(tEnemy.statuses, 'paralysis', 2, 1, 'wall slam');
            }
          }
          this.events.emit({
            type: 'attack',
            attackerId: hero.id,
            defenderId: tEnemy.id,
            damage: dmg,
            hit: true,
            surprise: false,
            crit: false,
            x: tEnemy.x,
            y: tEnemy.y,
          });
          this.damageEnemy(tEnemy, dmg, hero, false);
        }
        return 1;
      }

      case 'duelist_ability': {
        if (hero.heroClass !== 'duelist' || hero.weaponCharges <= 0) return 0;
        const enemy = this.getEnemyAt(cmd.tx, cmd.ty);
        if (!enemy || chebyshev(hero.x, hero.y, cmd.tx, cmd.ty) > 2) return 0;
        hero.weaponCharges--;
        const out = resolveHeroAttack(hero, enemy, this.rng, { surprise: true });
        this.damageEnemy(enemy, Math.max(2, out.damage + 4), hero, true);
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
        return 1;
      }

      default:
        return 0;
    }
  }

  private reviveTeammate(helper: CoopHero, ally: CoopHero): void {
    ally.downed = false;
    ally.bleedoutTurns = 0;
    ally.hp = Math.max(4, Math.round(ally.maxHp * 0.35));
    this.scheduler.add(ally.id, this.state.time + 1);
    this.events.emit({ type: 'heal', targetId: ally.id, amount: ally.hp, x: ally.x, y: ally.y });
    this.addLog(`💖 ${helper.playerName} revived ${ally.playerName}!`, 'positive');
  }

  private transitionPartyStairs(dir: 'down' | 'up'): void {
    const floor = this.getFloor();
    const partySize = this.state.heroOrder.length;

    if (dir === 'down') {
      if (floor.depth >= this.state.settings.maxDepth) {
        if (floor.depth % 5 === 0 && !floor.bossDefeated) return;
        this.state.status = 'victory';
        this.addLog('🏆 Your party conquered the dungeon!', 'boss');
        return;
      }
      const nextDepth = floor.depth + 1;
      // Perilous stairs vote (#2589 item 6): a strict majority of the living humans must stand on the red stairs;
      // bots go with the majority, and a tie takes the calm way
      const voters = this.getAliveHeroes().filter((h) => !h.isBot);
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
          this.makePerilousFloor(this.state.floors[nextDepth]);
          this.addLog('☠️ An elite stalks this floor, and an Upgrade Scroll waits at its far end.', 'boss');
        }
      }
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
        }
      });
      this.initSchedulerForFloor(nextFloor);
      const rMeta = REGION_META[getRegionForDepth(nextDepth)];
      this.addLog(`⬇️ The party descended to ${rMeta.name} — Floor ${nextDepth}.`, 'system');
      this.events.emit({ type: 'floor_changed', depth: nextDepth });
    } else {
      if (floor.depth <= 1) {
        if (this.state.hasAmulet && this.state.ascending) {
          this.state.status = 'victory';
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
        }
      });
      this.initSchedulerForFloor(prevFloor);
      this.events.emit({ type: 'floor_changed', depth: prevDepth });
    }
  }

  private heroAttackEnemy(hero: CoopHero, enemy: Enemy): void {
    const floor = this.getFloor();
    const surprise =
      enemy.aiState === 'sleeping' ||
      !enemy.alerted ||
      hasStatus(hero.statuses, 'invisibility') ||
      getTile(floor, enemy.x, enemy.y)?.type === TileType.DoorOpen;

    const outcome = resolveHeroAttack(hero, enemy, this.rng, { surprise });
    // Co-op Synergy: Flanking Bonus (+20% damage when 2+ teammates are adjacent to the same enemy!)
    const adjacentAllies = this.getAliveHeroes().filter(
      (h) => h.id !== hero.id && chebyshev(h.x, h.y, enemy.x, enemy.y) <= 1
    ).length;
    const finalDmg =
      outcome.hit && adjacentAllies > 0
        ? Math.max(outcome.damage + 1, Math.round(outcome.damage * 1.2))
        : outcome.damage;

    this.events.emit({
      type: 'attack',
      attackerId: hero.id,
      defenderId: enemy.id,
      damage: finalDmg,
      hit: outcome.hit,
      surprise: outcome.surprise,
      crit: outcome.crit || adjacentAllies > 0,
      x: enemy.x,
      y: enemy.y,
    });

    if (outcome.hit) {
      hero.damageDealt += finalDmg;
      this.damageEnemy(enemy, finalDmg, hero, true);
      const tags = [outcome.surprise ? 'surprise!' : '', adjacentAllies > 0 ? 'flank +20%!' : '']
        .filter(Boolean)
        .join(', ');
      this.addLog(
        `${hero.playerName} hits ${enemy.name} for ${finalDmg}${tags ? ` (${tags})` : ''}.`,
        outcome.surprise || adjacentAllies > 0 ? 'positive' : 'combat'
      );
    } else {
      this.addLog(`${hero.playerName} missed ${enemy.name}.`, 'info');
    }

    if (enemy.hp > 0) {
      enemy.aiState = 'hunting';
      enemy.targetX = hero.x;
      enemy.targetY = hero.y;
      enemy.alerted = true;
    }
  }

  private damageEnemy(enemy: Enemy, amount: number, attacker: CoopHero, isMelee: boolean): void {
    const floor = this.getFloor();
    enemy.hp -= amount;
    this.events.emit({ type: 'damage', targetId: enemy.id, amount, source: attacker.playerName, x: enemy.x, y: enemy.y });

    if (enemy.hp <= 0) {
      this.scheduler.remove(enemy.id);
      floor.enemies = floor.enemies.filter((e) => e.id !== enemy.id);
      attacker.kills++;
      this.events.emit({ type: 'death', actorId: enemy.id, x: enemy.x, y: enemy.y, isHero: false, isBoss: enemy.isBoss });

      // Share EXP across all alive heroes!
      for (const h of this.getAliveHeroes()) {
        if (h.level <= enemy.maxLvl) {
          h.exp += enemy.exp;
          while (h.exp >= h.expToNext) {
            h.exp -= h.expToNext;
            h.level++;
            h.maxHp += 5;
            h.hp = Math.min(h.maxHp, h.hp + 5);
            h.attackSkill++;
            h.defenseSkill++;
            h.expToNext = 5 + h.level * 5;
            h.talentPoints++;
            this.events.emit({
              type: 'level_up',
              level: h.level,
              x: h.x,
              y: h.y,
              actorId: h.id,
              statsText: '+5 HP  +1 ATK  +1 DEF',
            });
            this.addLog(`${h.playerName} reached Level ${h.level}!`, 'positive');
          }
        }
      }

      if (floor.questNpc && !floor.questNpc.completed && enemy.kind === floor.questNpc.targetKind) {
        floor.questNpc.completed = true;
        this.addLog('The party slew the Fetid Rat! Return to the Drowned Lamplighter.', 'positive');
      }

      if (enemy.isBoss && floor.depth % 5 === 0) {
        floor.bossDefeated = true;
        for (const c of floor.tiles) {
          if (c.type === TileType.BossExitLocked) c.type = TileType.DoorOpen;
        }
        this.addLog(`🏆 ${enemy.name} has been defeated! The exit is unsealed!`, 'boss');
        // Party Boss Rush (#2589 item 6): next draft, or the win after the fifth boss
        const rush = this.state.rush;
        if (this.state.settings.bossRush && rush && floor.depth === rushDepth(rush.stage)) {
          if (rush.stage >= 4) {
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
    const floor = this.getFloor();
    enemy.aiState = 'hunting';
    enemy.targetX = hero.x;
    enemy.targetY = hero.y;
    enemy.alerted = true;
    if (enemy.isBoss || enemy.kind === 'golem' || enemy.kind === 'gaol_bulwark' || enemy.scale >= 1.2) {
      this.addLog(`${enemy.name} is too heavy to budge.`, 'info');
      return;
    }
    const tx = enemy.x + dx;
    const ty = enemy.y + dy;
    const dest = getTile(floor, tx, ty);
    const slam = 2 + Math.floor(floor.depth / 3);
    const other = this.getEnemyAt(tx, ty);
    const heroThere = this.getHeroAt(tx, ty);
    if (!dest || isSolid(dest.type) || dest.type === TileType.DoorClosed || heroThere) {
      this.addLog(`${hero.playerName} slams ${enemy.name} into the ${dest && dest.type === TileType.DoorClosed ? 'door' : 'wall'} for ${slam}!`, 'combat');
      this.damageEnemy(enemy, slam, hero, false);
      return;
    }
    if (other) {
      const k = Math.max(1, slam - 1);
      this.addLog(`${hero.playerName} knocks ${enemy.name} into ${other.name}: ${k} damage each!`, 'combat');
      this.damageEnemy(enemy, k, hero, false);
      if (other.hp > 0) this.damageEnemy(other, k, hero, false);
      return;
    }
    const fromX = enemy.x;
    const fromY = enemy.y;
    enemy.x = tx;
    enemy.y = ty;
    this.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX, fromY, toX: tx, toY: ty });
    if (dest.type === TileType.Chasm) {
      this.addLog(`${hero.playerName} sends ${enemy.name} tumbling into the chasm!`, 'positive');
      this.damageEnemy(enemy, enemy.hp + 999, hero, false);
    } else if (dest.type === TileType.Lava) {
      applyStatus(enemy.statuses, 'burning', 5, 2 + Math.floor(floor.depth / 4), 'lava');
      this.damageEnemy(enemy, slam * 2, hero, false);
      if (enemy.hp > 0) this.addLog(`${hero.playerName} shoves ${enemy.name} into the lava!`, 'positive');
    } else if (dest.type === TileType.TrapHidden || dest.type === TileType.TrapRevealed) {
      this.addLog(`${hero.playerName} shoves ${enemy.name} onto a trap!`, 'positive');
      triggerTrap(floor, tx, ty, { isHero: false, enemy }, hero, this.rng, this.events, this.makeEnvCb(hero));
    } else {
      this.addLog(`${hero.playerName} knocks ${enemy.name} back.`, 'combat');
    }
  }

  /** The perilous floor for the party: one elite and a guaranteed upgrade scroll at the far end (#2589 item 6). */
  private makePerilousFloor(floor: DungeonFloor): void {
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
    const level = t.category === 'weapon' || t.category === 'armor' || t.category === 'ring' || t.category === 'wand' ? Math.min(3, Math.floor(stage / 2) + 1) : 0;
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
    const target = 3 + stage * 4;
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
      }
    });
    this.initSchedulerForFloor(f);
    this.recomputeAllFOV();
    this.addLog(`⚔️ Boss ${stage + 1} of 5: ${REGION_META[getRegionForDepth(depth)].name}, Floor ${depth}.`, 'boss');
    this.events.emit({ type: 'floor_changed', depth });
    this.events.emit({ type: 'state_updated' });
  }

  private damageHero(hero: CoopHero, amount: number, source: string): void {
    if (amount <= 0 || hero.dead || hero.downed) return;
    hero.hp = Math.max(0, hero.hp - amount);
    hero.damageTaken += amount;
    this.events.emit({ type: 'damage', targetId: hero.id, amount, source, x: hero.x, y: hero.y, color: '#ef4444' });

    if (hero.hp <= 0) {
      if (this.state.settings.hardcore || this.state.heroOrder.length === 1) {
        hero.dead = true;
        this.scheduler.remove(hero.id);
        this.events.emit({ type: 'death', actorId: hero.id, x: hero.x, y: hero.y, isHero: true });
        this.addLog(`💀 ${hero.playerName} was slain by ${source}!`, 'danger');
      } else {
        hero.downed = true;
        hero.bleedoutTurns = 10;
        this.scheduler.remove(hero.id);
        this.addLog(`🩹 ${hero.playerName} is DOWNED (${hero.bleedoutTurns} turns to revive)!`, 'danger');
      }

      // Check party wipe
      if (this.getAliveHeroes().length === 0) {
        this.state.status = 'dead';
        this.state.causeOfDeath = `Party defeated by ${source} on Floor ${this.state.currentDepth}`;
        this.addLog('💀 The entire party has fallen...', 'danger');
      }
    }
  }

  private advanceEnemiesAndWorld(): void {
    const floor = this.getFloor();
    const alive = this.getAliveHeroes();
    if (alive.length === 0) return;

    let minHeroTime = Infinity;
    for (const h of alive) {
      const t = this.scheduler.getNextTime(h.id);
      if (t < minHeroTime) minHeroTime = t;
    }

    const prevInt = Math.floor(this.state.time);
    let safety = 0;

    while (this.state.status === 'playing' && safety < 250) {
      safety++;
      const next = this.scheduler.peekNext();
      if (!next || next.nextTime > minHeroTime + 1e-6) break;
      if (this.state.heroes[next.actorId]) break;

      this.state.time = next.nextTime;
      const enemy = floor.enemies.find((e) => e.id === next.actorId);
      if (!enemy || enemy.hp <= 0) {
        this.scheduler.remove(next.actorId);
        continue;
      }

      // Target nearest alive hero
      const targetHero = this.nearestAliveHero(enemy.x, enemy.y);
      if (!targetHero) break;

      const stTick = tickStatuses(enemy.statuses, getTile(floor, enemy.x, enemy.y)?.type === TileType.Water, 1);
      if (stTick.damage > 0) {
        this.damageEnemy(enemy, stTick.damage, targetHero, false);
        if (enemy.hp <= 0) continue;
      }

      const res = runEnemyTurn(enemy, floor, targetHero, this.rng, this.events, this.makeEnvCb(targetHero));
      this.scheduler.spend(enemy.id, res.timeSpent);
    }

    this.state.time = Math.max(this.state.time, minHeroTime);
    const newInt = Math.floor(this.state.time);
    const fullTurns = Math.max(0, newInt - prevInt);

    for (let t = 0; t < fullTurns && this.state.status === 'playing'; t++) {
      this.tickPartyAndEnvironment();
    }
  }

  private tickPartyAndEnvironment(): void {
    const floor = this.getFloor();
    for (const hid of this.state.heroOrder) {
      const h = this.state.heroes[hid];
      if (!h || h.dead) continue;
      if (h.downed) {
        h.bleedoutTurns--;
        if (h.bleedoutTurns <= 0) {
          h.downed = false;
          h.dead = true;
          this.addLog(`💀 ${h.playerName} bled out...`, 'danger');
          if (this.getAliveHeroes().length === 0) {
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

      h.hunger = Math.min(450, h.hunger + 1);
      if (h.hunger >= 450 && this.state.turnId % 10 === 0) {
        this.damageHero(h, 1, 'starvation');
      } else if (h.hunger < 450 && h.hp < h.maxHp && this.state.turnId % 10 === 0) {
        h.hp = Math.min(h.maxHp, h.hp + 1);
      }

      if (h.equipment.armor?.hasSeal && h.shield < h.maxShield) {
        h.shieldRegenAccum++;
        if (h.shieldRegenAccum >= 12) {
          h.shieldRegenAccum = 0;
          h.shield = Math.min(h.maxShield, h.shield + 1);
        }
      }
    }

    const lead = this.getAliveHeroes()[0];
    if (lead) {
      tickEnvironment(floor, lead, this.rng, this.events, this.makeEnvCb(lead));
    }
  }

  private pickupItemsAt(hero: CoopHero, x: number, y: number): void {
    const floor = this.getFloor();
    const rem = [];
    for (const gi of floor.groundItems) {
      if (gi.x === x && gi.y === y) {
        if (gi.item.category === 'gold') {
          this.state.sharedGold += gi.item.quantity;
          this.addLog(`${hero.playerName} collected ${gi.item.quantity}g (shared: ${this.state.sharedGold}g).`, 'loot');
        } else if (gi.item.templateId === 'iron_key') {
          this.state.sharedKeys[floor.depth] = (this.state.sharedKeys[floor.depth] ?? 0) + gi.item.quantity;
          this.addLog(`${hero.playerName} picked up an Iron Key (shared).`, 'loot');
        } else {
          let recipient = hero;
          if (this.state.settings.lootMode === 'round_robin') {
            const alive = this.getAliveHeroes();
            if (alive.length > 0) {
              recipient = alive[this.state.lootRoundRobinIdx % alive.length];
              this.state.lootRoundRobinIdx++;
            }
          }
          this.addItemToHero(recipient, gi.item);
          this.addLog(`${recipient.playerName} received ${gi.item.name}.`, 'loot');
          if (gi.item.templateId === 'amulet_of_yendor') {
            this.state.hasAmulet = true;
            this.state.status = 'victory';
            this.addLog(`🏆 ${recipient.playerName} claimed the Crown of the Shattered Heart! VICTORY!`, 'boss');
          }
        }
      } else {
        rem.push(gi);
      }
    }
    floor.groundItems = rem;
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

  private addItemToHero(hero: CoopHero, item: Item): void {
    if (item.stackable) {
      const ex = hero.inventory.find((i) => i.templateId === item.templateId);
      if (ex) {
        ex.quantity += item.quantity;
        return;
      }
    }
    hero.inventory.push(item);
  }

  private consumeItem(hero: CoopHero, itemId: string, qty: number): void {
    const idx = hero.inventory.findIndex((i) => i.id === itemId);
    if (idx < 0) return;
    hero.inventory[idx].quantity -= qty;
    if (hero.inventory[idx].quantity <= 0) {
      hero.inventory.splice(idx, 1);
    }
  }

  private findHeroItem(hero: CoopHero, id?: string): Item | undefined {
    if (!id) return undefined;
    if (hero.equipment.weapon?.id === id) return hero.equipment.weapon;
    if (hero.equipment.armor?.id === id) return hero.equipment.armor;
    if (hero.equipment.ring?.id === id) return hero.equipment.ring;
    return hero.inventory.find((i) => i.id === id);
  }

  private identifyTemplate(tpl: string): void {
    if (!this.state.identifiedTemplates.includes(tpl)) {
      this.state.identifiedTemplates.push(tpl);
    }
  }

  private recalcHeroDerived(hero: CoopHero): void {
    const ironWill = hero.talents['iron_will'] ?? 0;
    hero.maxShield = hero.equipment.armor?.hasSeal
      ? 4 + (hero.equipment.armor.tier ?? 1) + hero.equipment.armor.level + ironWill * 2
      : 0;
    if (hero.heroClass === 'duelist') {
      hero.maxWeaponCharges = hero.subclass === 'champion' ? 4 : 2;
    }
  }

  private makeEnvCb(targetHero: CoopHero): EnvDamageCallback {
    return {
      damageHero: (amt, src) => this.damageHero(targetHero, amt, src),
      damageEnemy: (e, amt) => this.damageEnemy(e, amt, targetHero, false),
      alertFloor: (x, y) => {
        for (const e of this.getFloor().enemies) {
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
    this.state.rngState = this.rng.getState();
    this.state.scheduler = this.scheduler.exportState();
    const totalKills = this.state.heroOrder.reduce((s, id) => s + (this.state.heroes[id]?.kills ?? 0), 0);
    const maxLvl = Math.max(1, ...this.state.heroOrder.map((id) => this.state.heroes[id]?.level ?? 1));
    this.state.score =
      this.state.currentDepth * 250 +
      maxLvl * 120 +
      totalKills * 35 +
      this.state.sharedGold * 2 +
      (this.state.status === 'victory' ? 2000 : 0);
  }
}
