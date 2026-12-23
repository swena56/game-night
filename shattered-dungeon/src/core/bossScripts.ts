/**
 * Boss scripts (gameplay depth round 2, phase 2).
 *
 * Every boss fights in three stages (at 66% and 33% HP; earlier under ascension), and each stage has a rotation of
 * telegraphed moves run through the same wind-up engine regular foes use (enemyMoves.ts): the boss marks its tiles
 * one turn ahead and strikes exactly those. Between moves it fights as it always did.
 *
 * - Burst a boss for 12% of its health while it winds up and the move breaks: it reels for 2 turns.
 * - Every stage change costs the boss a turn and opens with a ward to break (bossStages.ts). Its telegraphed moves are heavy smashes: dodge them, don't trade.
 * - Each boss has one arena trick that uses the round 1 systems (water, sconces and light, pylons, gold, darkness).
 *
 * Shared by both engines through runEnemyTurn. Competitive matches keep the old boss behaviour.
 */
import { relicUnmovable } from './relics';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type RoomRect } from './types';
import { chebyshev, getTile, hasLineOfSight } from './fov';
import { applyStatus } from './status';
import { createEnemyFromTemplate, createItemFromTemplate } from './content';
import { breakStageWard, isStagedBoss, raiseStageWard, STAGE_NUMERAL, stageLines, stageName } from './bossStages';
import { igniteArea, releaseGas } from './environment';
import { litTiles } from './actions/delve';
import {
  knockBack,
  lineTiles,
  onTiles,
  openForStrike,
  occupiedByFoe,
  anyHeroAt,
  ringTiles,
  recordEvadedTelegraph,
  standable,
  strike,
  targets,
  threatenedHeroes,
  type MoveCtx,
  type Target,
} from './enemyMoves';

export type BossKind = 'mire_sovereign' | 'razor_phantom' | 'ironclad_colossus' | 'sovereign_auric' | 'vaelor';

type Tiles = { x: number; y: number }[];

interface BossMove {
  id: string;
  name: string;
  icon: string;
  /** For a wind-up: the tiles it will strike, or null when it can't be used from here. */
  aim?: (ctx: MoveCtx) => Tiles | null;
  /** Lands on the heroes standing on the marked tiles. */
  land?: (ctx: MoveCtx, tiles: Tiles, hit: Target[]) => void;
  /** An instant move (no wind-up): returns false when it can't be used now. */
  now?: (ctx: MoveCtx) => boolean;
}

interface BossScript {
  /** Move ids in rotation, per phase (index 0 = phase 1). */
  rotation: [string[], string[], string[]];
  /** Boss turns between moves, per phase. */
  cooldown: [number, number, number];
  /** What changes in the arena when a phase starts (2 or 3). */
  onPhase: (ctx: MoveCtx, phase: 2 | 3, room: RoomRect | undefined) => void;
  /** Every turn, before anything else (Auric's gold tithe). */
  everyTurn?: (ctx: MoveCtx, room: RoomRect | undefined) => void;
}

const BREAK_SHARE = 0.12;

// -------------------------------------------------------------------------------------------------------------------
// Shapes
// -------------------------------------------------------------------------------------------------------------------

/** A Bresenham line from the boss through (tx, ty), `len` tiles long, stopping at walls. */
function rayTiles(floor: DungeonFloor, x0: number, y0: number, tx: number, ty: number, len: number): Tiles {
  const out: Tiles = [];
  const dx = Math.abs(tx - x0);
  const dy = Math.abs(ty - y0);
  if (!dx && !dy) return out;
  const sx = x0 < tx ? 1 : -1;
  const sy = y0 < ty ? 1 : -1;
  let err = dx - dy;
  let cx = x0;
  let cy = y0;
  while (out.length < len) {
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx += dx ? sx : 0;
    }
    if (e2 < dx) {
      err += dx;
      cy += dy ? sy : 0;
    }
    if (!openForStrike(floor, cx, cy)) break;
    out.push({ x: cx, y: cy });
  }
  return out;
}

function squareAt(floor: DungeonFloor, cx: number, cy: number, r: number): Tiles {
  const out: Tiles = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (openForStrike(floor, cx + dx, cy + dy)) out.push({ x: cx + dx, y: cy + dy });
  return out;
}

function crossAt(floor: DungeonFloor, cx: number, cy: number, r: number): Tiles {
  const out: Tiles = openForStrike(floor, cx, cy) ? [{ x: cx, y: cy }] : [];
  for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let i = 1; i <= r; i++) {
      const x = cx + ux * i;
      const y = cy + uy * i;
      if (!openForStrike(floor, x, y)) break;
      out.push({ x, y });
    }
  }
  return out;
}

/** A fan of tiles within `r` of the boss, within about 50° of the line to the hero, in sight. */
function fanTiles(floor: DungeonFloor, ex: number, ey: number, hx: number, hy: number, r: number): Tiles {
  const out: Tiles = [];
  const ax = hx - ex;
  const ay = hy - ey;
  const al = Math.hypot(ax, ay) || 1;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (!dx && !dy) continue;
      const cos = (dx * ax + dy * ay) / (Math.hypot(dx, dy) * al);
      if (cos < 0.64) continue;
      const x = ex + dx;
      const y = ey + dy;
      if (openForStrike(floor, x, y) && hasLineOfSight(floor, ex, ey, x, y, r + 1)) out.push({ x, y });
    }
  }
  return out;
}

function aligned(ex: number, ey: number, hx: number, hy: number): boolean {
  const adx = Math.abs(hx - ex);
  const ady = Math.abs(hy - ey);
  return adx === 0 || ady === 0 || adx === ady;
}

function bossRoom(floor: DungeonFloor): RoomRect | undefined {
  return floor.rooms.find((r) => r.kind === 'boss');
}

function inRoom(floor: DungeonFloor, room: RoomRect | undefined, x: number, y: number): boolean {
  if (!room) return true;
  return getTile(floor, x, y)?.roomId === room.id;
}

function roomFloorTiles(floor: DungeonFloor, room: RoomRect | undefined): Tiles {
  if (!room) return [];
  const out: Tiles = [];
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      const t = getTile(floor, x, y);
      if (t && t.roomId === room.id && t.type === TileType.Floor) out.push({ x, y });
    }
  }
  return out;
}

function roomSconces(floor: DungeonFloor, room: RoomRect | undefined) {
  return (floor.sconces ?? []).filter((s) => !room || s.roomId === room.id);
}

/** Record an environmental boss counterplay feat once on the floor. */
export function recordFloorCounterplay(floor: DungeonFloor, id: string): void {
  const list = (floor.bossCounterplays ??= []);
  if (!list.includes(id)) list.push(id);
}

/** Collapse up to `maxCount` stone pillars in the boss room into rubble (floor) with dust/impact bursts. */
function collapseArenaPillars(c: MoveCtx, room: RoomRect | undefined, maxCount: number): number {
  if (!room || maxCount <= 0) return 0;
  let collapsed = 0;
  for (let y = room.y; y < room.y + room.h && collapsed < maxCount; y++) {
    for (let x = room.x; x < room.x + room.w && collapsed < maxCount; x++) {
      const t = getTile(c.floor, x, y);
      if (t && t.roomId === room.id && t.type === TileType.Pillar) {
        t.type = TileType.Floor;
        c.events.emit({ type: 'explosion', x, y, radius: 1, color: '#a8a29e' });
        collapsed++;
      }
    }
  }
  return collapsed;
}

/** Crack magma vents in the Halls of Ash boss room, turning unoccupied ring tiles into lava & embers. */
function crackMagmaVents(c: MoveCtx, room: RoomRect | undefined, phase: 2 | 3): number {
  if (!room) return 0;
  const cx = room.x + Math.floor(room.w / 2);
  const cy = room.y + Math.floor(room.h / 2);
  const [lo, hi] = phase === 2 ? [4, 5] : [2, 3];
  let cracked = 0;
  for (const p of roomFloorTiles(c.floor, room)) {
    const d = chebyshev(p.x, p.y, cx, cy);
    if (d < lo || d > hi || (p.x + p.y) % 3 !== 0) continue;
    if (anyHeroAt(c, p.x, p.y) || occupiedByFoe(c.floor, p.x, p.y)) continue;
    const t = getTile(c.floor, p.x, p.y)!;
    t.type = (p.x + p.y) % 2 === 0 ? TileType.Lava : TileType.Embers;
    c.events.emit({ type: 'explosion', x: p.x, y: p.y, radius: 1, color: '#f97316' });
    cracked++;
  }
  return cracked;
}

// -------------------------------------------------------------------------------------------------------------------
// The moves
// -------------------------------------------------------------------------------------------------------------------

const MOVES: Record<string, BossMove> = {
  // --- Mire Sovereign
  tidal_slam: {
    id: 'tidal_slam',
    name: 'Tidal Slam',
    icon: '🌊',
    aim: (c) => (c.dist <= ((c.enemy.bossPhase ?? 1) >= 3 ? 4 : 3) ? ringTiles(c.floor, c.enemy.x, c.enemy.y, (c.enemy.bossPhase ?? 1) >= 3 ? 3 : 2) : null),
    land: (c, _t, hit) => {
      c.events.emit({ type: 'explosion', x: c.enemy.x, y: c.enemy.y, radius: 2, color: '#39ff14' });
      for (const t of hit) if (strike(c, t, 1, 'tidal slam', true) > 0) applyStatus(t.hero.statuses, 'corrosion', 6, 1, c.enemy.name);
    },
  },
  undertow: {
    id: 'undertow',
    name: 'Undertow',
    icon: '🌀',
    aim: (c) => (c.dist >= 2 && c.dist <= 5 && aligned(c.enemy.x, c.enemy.y, c.hero.x, c.hero.y) ? lineTiles(c.floor, c.enemy.x, c.enemy.y, c.hero.x, c.hero.y, 5) : null),
    land: (c, tiles, hit) => {
      for (const t of hit) {
        // dragged to the tile in front of the sovereign (into its water, usually)
        const front = tiles.find((p) => chebyshev(p.x, p.y, c.enemy.x, c.enemy.y) === 1);
        if (front && !relicUnmovable(t.hero) && standable(c.floor, front.x, front.y) && !occupiedByFoe(c.floor, front.x, front.y) && !anyHeroAt(c, front.x, front.y)) {
          const ox = t.hero.x;
          const oy = t.hero.y;
          t.hero.x = front.x;
          t.hero.y = front.y;
          c.events.emit({ type: 'actor_moved', actorId: t.hero.id, fromX: ox, fromY: oy, toX: front.x, toY: front.y });
        }
        strike(c, t, 0.6, 'undertow', true);
      }
      if (!hit.length) c.cb.addLog('The undertow sucks at empty water.', 'positive');
    },
  },
  ooze_rain: {
    id: 'ooze_rain',
    name: 'Ooze Rain',
    icon: '🟢',
    aim: (c) => (c.canSeeHero && c.dist <= 7 ? squareAt(c.floor, c.hero.x, c.hero.y, 1) : null),
    land: (c, tiles, hit) => {
      c.events.emit({ type: 'explosion', x: tiles[4]?.x ?? c.hero.x, y: tiles[4]?.y ?? c.hero.y, radius: 1, color: '#39ff14' });
      for (const t of hit) if (strike(c, t, 0.7, 'ooze rain', true) > 0) applyStatus(t.hero.statuses, 'corrosion', 8, 1, c.enemy.name);
    },
  },

  // --- Vex, the Razor Phantom
  shuriken_fan: {
    id: 'shuriken_fan',
    name: 'Shuriken Fan',
    icon: '✴️',
    aim: (c) => (c.canSeeHero && c.dist <= 3 ? fanTiles(c.floor, c.enemy.x, c.enemy.y, c.hero.x, c.hero.y, 3) : null),
    land: (c, _t, hit) => {
      for (const t of hit) if (strike(c, t, 0.65, 'shuriken fan', true) > 0 && (c.enemy.bossPhase ?? 1) >= 2) applyStatus(t.hero.statuses, 'bleeding', 3, 2, c.enemy.name);
      if (!hit.length) c.cb.addLog('The shuriken clatter off the stone behind you.', 'positive');
    },
  },
  fire_line: {
    id: 'fire_line',
    name: 'Fire Line',
    icon: '🔥',
    aim: (c) => (c.canSeeHero && c.dist >= 2 && c.dist <= 6 ? rayTiles(c.floor, c.enemy.x, c.enemy.y, c.hero.x, c.hero.y, 6) : null),
    land: (c, tiles, hit) => {
      for (const p of tiles) if (getTile(c.floor, p.x, p.y)?.type !== TileType.Water) igniteArea(c.floor, p.x, p.y, 0);
      for (const t of hit) if (strike(c, t, 0.75, 'fire line', true) > 0) applyStatus(t.hero.statuses, 'burning', 3, 1, c.enemy.name);
    },
  },
  shadow_step: {
    id: 'shadow_step',
    name: 'Shadow Step',
    icon: '💨',
    now: (c) => {
      if (c.enemy.stageWard) return false; // he holds his ground behind his afterimages
      const room = bossRoom(c.floor);
      const lit = litTiles(c.floor);
      const spots = roomFloorTiles(c.floor, room).filter(
        (p) =>
          !lit.has(p.y * c.floor.width + p.x) &&
          targets(c).every((t) => chebyshev(p.x, p.y, t.hero.x, t.hero.y) >= 3) &&
          !occupiedByFoe(c.floor, p.x, p.y, c.enemy.id)
      );
      if (!spots.length) {
        // nowhere dark to vanish into: the light pins him
        c.enemy.recoveryTurns = Math.max(c.enemy.recoveryTurns ?? 0, 1);
        recordFloorCounterplay(c.floor, 'counter_vex');
        c.cb.addLog(`${c.enemy.name} reaches for the shadows, but the firelight pins him in place! Strike now!`, 'positive');
        return true;
      }
      const dst = c.rng.pick(spots);
      const ox = c.enemy.x;
      const oy = c.enemy.y;
      c.enemy.x = dst.x;
      c.enemy.y = dst.y;
      c.events.emit({ type: 'actor_moved', actorId: c.enemy.id, fromX: ox, fromY: oy, toX: dst.x, toY: dst.y });
      c.cb.addLog(`${c.enemy.name} melts into the dark and steps out somewhere else. Light the sconces to pin him!`, 'boss');
      return true;
    },
  },

  // --- The Ironclad Colossus
  overdrive_slam: {
    id: 'overdrive_slam',
    name: 'Overdrive Slam',
    icon: '💥',
    aim: (c) => {
      const r = (c.enemy.bossPhase ?? 1) >= 2 ? 3 : 2;
      return c.dist <= r ? ringTiles(c.floor, c.enemy.x, c.enemy.y, r) : null;
    },
    land: (c, _t, hit) => {
      c.events.emit({ type: 'explosion', x: c.enemy.x, y: c.enemy.y, radius: 3, color: '#f59e0b' });
      releaseGas(c.floor, c.enemy.x, c.enemy.y, 1, 2);
      for (const t of hit) {
        const d = strike(c, t, 1.2, 'overdrive slam', true);
        if (d > 0) knockBack(c, t, c.enemy.x, c.enemy.y, d);
      }
      overloadPylons(c);
    },
  },
  piston_line: {
    id: 'piston_line',
    name: 'Piston Drive',
    icon: '🔩',
    aim: (c) => (c.dist >= 2 && c.dist <= 5 && aligned(c.enemy.x, c.enemy.y, c.hero.x, c.hero.y) ? lineTiles(c.floor, c.enemy.x, c.enemy.y, c.hero.x, c.hero.y, 5) : null),
    land: (c, tiles, hit) => {
      // it charges down the line and stops before the first thing in the way
      const ox = c.enemy.x;
      const oy = c.enemy.y;
      for (const p of tiles) {
        if (anyHeroAt(c, p.x, p.y) || occupiedByFoe(c.floor, p.x, p.y, c.enemy.id) || !standable(c.floor, p.x, p.y)) break;
        c.enemy.x = p.x;
        c.enemy.y = p.y;
      }
      if (c.enemy.x !== ox || c.enemy.y !== oy) c.events.emit({ type: 'actor_moved', actorId: c.enemy.id, fromX: ox, fromY: oy, toX: c.enemy.x, toY: c.enemy.y });
      for (const t of hit) {
        const d = strike(c, t, 0.85, 'piston drive', true);
        if (d > 0) knockBack(c, t, c.enemy.x, c.enemy.y, d);
      }
      overloadPylons(c);
    },
  },
  steam_vent: {
    id: 'steam_vent',
    name: 'Steam Vent',
    icon: '♨️',
    aim: (c) => (c.dist <= 4 ? crossAt(c.floor, c.enemy.x, c.enemy.y, 4).filter((p) => p.x !== c.enemy.x || p.y !== c.enemy.y) : null),
    land: (c, _t, hit) => {
      releaseGas(c.floor, c.enemy.x, c.enemy.y, 1, 3);
      for (const t of hit) strike(c, t, 0.65, 'steam vent', true);
    },
  },

  // --- Sovereign Auric
  bone_lance: {
    id: 'bone_lance',
    name: 'Bone Lance',
    icon: '🦴',
    aim: (c) => (c.canSeeHero && c.dist >= 2 && c.dist <= 6 ? rayTiles(c.floor, c.enemy.x, c.enemy.y, c.hero.x, c.hero.y, 7) : null),
    land: (c, _t, hit) => {
      for (const t of hit) strike(c, t, 0.7, 'bone lance', true);
      if (!hit.length) c.cb.addLog('The bone lance shatters on the far wall.', 'positive');
    },
  },
  necrotic_nova: {
    id: 'necrotic_nova',
    name: 'Necrotic Nova',
    icon: '💀',
    aim: (c) => (c.dist <= 2 ? ringTiles(c.floor, c.enemy.x, c.enemy.y, 2) : null),
    land: (c, _t, hit) => {
      c.events.emit({ type: 'explosion', x: c.enemy.x, y: c.enemy.y, radius: 2, color: '#a855f7' });
      for (const t of hit) if (strike(c, t, 1, 'necrotic nova', true) > 0) applyStatus(t.hero.statuses, 'weakness', 4, 1, c.enemy.name);
    },
  },
  raise_court: { id: 'raise_court', name: 'Raise the Court', icon: '👑', now: (c) => raiseCourt(c, 2) },
  tithe: { id: 'tithe', name: 'Golden Tithe', icon: '🪙', now: (c) => scatterTithe(c, 3) },

  // --- Vaelor
  cosmic_beam: {
    id: 'cosmic_beam',
    name: 'Cosmic Beam',
    icon: '⚡',
    aim: (c) => (c.canSeeHero && c.dist >= 2 && c.dist <= 7 ? rayTiles(c.floor, c.enemy.x, c.enemy.y, c.hero.x, c.hero.y, 9) : null),
    land: (c, tiles, hit) => {
      const end = tiles[tiles.length - 1] ?? { x: c.hero.x, y: c.hero.y };
      c.events.emit({ type: 'projectile', fromX: c.enemy.x, fromY: c.enemy.y, toX: end.x, toY: end.y, color: '#f43f5e', style: 'lightning' });
      for (const t of hit) strike(c, t, 1.0, 'cosmic beam', true);
      if (!hit.length) c.cb.addLog('The cosmic beam scorches the stone where you stood.', 'positive');
    },
  },
  rift_cross: {
    id: 'rift_cross',
    name: 'Rift Cross',
    icon: '✚',
    aim: (c) => (c.canSeeHero && c.dist <= 7 ? crossAt(c.floor, c.hero.x, c.hero.y, 2) : null),
    land: (c, tiles, hit) => {
      for (const p of tiles) c.events.emit({ type: 'explosion', x: p.x, y: p.y, radius: 0, color: '#c084fc' });
      for (const t of hit) if (strike(c, t, 0.85, 'rift cross', true) > 0) applyStatus(t.hero.statuses, 'burning', 2, 1, c.enemy.name);
    },
  },
  rift_rain: {
    id: 'rift_rain',
    name: 'Rift Rain',
    icon: '☄️',
    aim: (c) => (c.canSeeHero && c.dist <= 7 ? squareAt(c.floor, c.hero.x, c.hero.y, 1) : null),
    land: (c, tiles, hit) => {
      const mid = tiles.find((p) => p.x === tiles[0].x + 1 && p.y === tiles[0].y + 1) ?? tiles[0];
      if (mid) igniteArea(c.floor, mid.x, mid.y, 0);
      for (const t of hit) strike(c, t, 0.75, 'rift rain', true);
    },
  },
};

/** The Colossus' arena trick: a slam next to a charged pylon overloads it. The pylon goes dark and the Colossus reels. */
function overloadPylons(c: MoveCtx): void {
  let blown = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const t = getTile(c.floor, c.enemy.x + dx, c.enemy.y + dy);
      if (t?.type === TileType.PylonActive) {
        t.type = TileType.PylonInactive;
        blown++;
        c.events.emit({ type: 'explosion', x: c.enemy.x + dx, y: c.enemy.y + dy, radius: 1, color: '#facc15' });
      }
    }
  }
  if (!blown) return;
  recordFloorCounterplay(c.floor, 'counter_colossus');
  if (c.enemy.stageWard && !c.floor.tiles.some((t) => t.type === TileType.PylonActive)) breakStageWard(c);
  const dmg = Math.round(c.enemy.maxHp * 0.08 * blown);
  c.cb.damageEnemy(c.enemy, dmg, 'pylon overload');
  c.enemy.recoveryTurns = Math.max(c.enemy.recoveryTurns ?? 0, 2);
  c.cb.addLog(`⚡ The slam overloads the pylon! ${c.enemy.name} takes ${dmg} and staggers for 2 turns!`, 'positive');
}

function raiseCourt(c: MoveCtx, n: number): boolean {
  const room = bossRoom(c.floor);
  const court = c.floor.enemies.filter((e) => e.hp > 0 && !e.isBoss && !e.isAlly && inRoom(c.floor, room, e.x, e.y)).length;
  if (court >= 3) return false;
  const alloc = c.allocId ?? (() => `court_${Math.floor(c.rng.next() * 1e9)}`);
  const spots = roomFloorTiles(c.floor, room).filter(
    (p) => chebyshev(p.x, p.y, c.enemy.x, c.enemy.y) <= 2 && !occupiedByFoe(c.floor, p.x, p.y) && !anyHeroAt(c, p.x, p.y)
  );
  let made = 0;
  for (const p of c.rng.shuffle(spots).slice(0, Math.min(n, 3 - court))) {
    const g = createEnemyFromTemplate('dwarf_ghoul', alloc(), p.x, p.y, 'normal');
    g.name = 'Court Retainer';
    g.exp = 1;
    g.aiState = 'hunting';
    g.alerted = true;
    g.targetX = c.hero.x;
    g.targetY = c.hero.y;
    g.summonerId = c.enemy.id;
    c.floor.enemies.push(g);
    made++;
  }
  if (!made) return false;
  c.events.emit({ type: 'explosion', x: c.enemy.x, y: c.enemy.y, radius: 2, color: '#fde68a' });
  c.cb.addLog(`👑 ${c.enemy.name} raises ${made} retainer${made > 1 ? 's' : ''} from the floor! They crumble when he falls.`, 'boss');
  return true;
}

function scatterTithe(c: MoveCtx, n: number): boolean {
  const room = bossRoom(c.floor);
  const have = titheCount(c.floor, room);
  if (have >= 3) return false;
  const spots = roomFloorTiles(c.floor, room).filter(
    (p) => targets(c).every((t) => chebyshev(p.x, p.y, t.hero.x, t.hero.y) >= 2) && !c.floor.groundItems.some((g) => g.x === p.x && g.y === p.y)
  );
  const alloc = c.allocId ?? (() => `tithe_${Math.floor(c.rng.next() * 1e9)}`);
  let made = 0;
  for (const p of c.rng.shuffle(spots).slice(0, n - have)) {
    const gold = createItemFromTemplate('gold', alloc(), { quantity: 15 + c.floor.depth });
    gold.cursed = true;
    gold.name = 'Tithe Gold';
    c.floor.groundItems.push({ x: p.x, y: p.y, item: gold });
    made++;
  }
  if (!made) return false;
  c.cb.addLog(`🪙 ${c.enemy.name} scatters a golden tithe. Every pile left on the floor feeds him: pick them up!`, 'boss');
  return true;
}

function titheCount(floor: DungeonFloor, room: RoomRect | undefined): number {
  return floor.groundItems.filter((g) => g.item.templateId === 'gold' && g.item.cursed && inRoom(floor, room, g.x, g.y)).length;
}

// -------------------------------------------------------------------------------------------------------------------
// The scripts
// -------------------------------------------------------------------------------------------------------------------

export const BOSS_SCRIPTS: Record<BossKind, BossScript> = {
  mire_sovereign: {
    rotation: [['tidal_slam', 'undertow'], ['ooze_rain', 'tidal_slam', 'undertow'], ['undertow', 'tidal_slam', 'ooze_rain']],
    cooldown: [4, 3, 3],
    onPhase: (c, phase, room) => {
      // the water rises in rings from the walls inward (it regenerates standing in water: fight it on dry stone)
      if (!room) return;
      const cx = room.x + Math.floor(room.w / 2);
      const cy = room.y + Math.floor(room.h / 2);
      const [lo, hi] = phase === 2 ? [5, 6] : [3, 4];
      let n = 0;
      for (const p of roomFloorTiles(c.floor, room)) {
        const d = chebyshev(p.x, p.y, cx, cy);
        if (d >= lo && d <= hi && (p.x + p.y) % 2 === 0) {
          const t = getTile(c.floor, p.x, p.y)!;
          t.type = TileType.Water;
          n++;
        }
      }
      if (phase === 3) collapseArenaPillars(c, room, 2);
      c.cb.addLog(`🌊 The cistern floods (${n} tiles)! The Sovereign heals in water. Drag the fight onto dry stone.`, 'boss');
    },
  },
  razor_phantom: {
    rotation: [['shuriken_fan', 'shadow_step'], ['fire_line', 'shuriken_fan', 'shadow_step'], ['shadow_step', 'fire_line', 'shuriken_fan']],
    cooldown: [4, 3, 2],
    onPhase: (c, phase, room) => {
      if (phase === 3) {
        const sc = roomSconces(c.floor, room).filter((s) => s.lit);
        for (const s of sc) s.lit = false;
        collapseArenaPillars(c, room, 2);
        c.cb.addLog(`🌑 Vex snuffs ${sc.length ? 'every sconce in the yard' : 'the light'} and shatters cover. Relight them to deny him the shadows!`, 'boss');
      } else {
        const collapsed = collapseArenaPillars(c, room, 2);
        const floorTiles = roomFloorTiles(c.floor, room).filter((p) => !anyHeroAt(c, p.x, p.y) && !occupiedByFoe(c.floor, p.x, p.y));
        for (const p of floorTiles.filter((_, idx) => idx % 7 === 0).slice(0, 4)) {
          const cell = getTile(c.floor, p.x, p.y);
          if (cell) cell.oil = Math.max(cell.oil ?? 0, 8);
        }
        c.cb.addLog(`🔥 Vex spills oil across the yard${collapsed ? ` and topples ${collapsed} pillar${collapsed > 1 ? 's' : ''}` : ''}. Watch the fire lines!`, 'boss');
      }
    },
  },
  ironclad_colossus: {
    rotation: [['overdrive_slam', 'piston_line'], ['piston_line', 'overdrive_slam', 'steam_vent'], ['overdrive_slam', 'steam_vent', 'piston_line']],
    cooldown: [3, 2, 2],
    onPhase: (c, _phase, room) => {
      // one more corner pylon charges each phase: lure the Colossus next to it and let it slam
      const pylons: { x: number; y: number }[] = [];
      for (let i = 0; i < c.floor.tiles.length; i++) if (c.floor.tiles[i].type === TileType.PylonInactive) pylons.push({ x: i % c.floor.width, y: (i / c.floor.width) | 0 });
      pylons.sort((a, b) => chebyshev(a.x, a.y, c.enemy.x, c.enemy.y) - chebyshev(b.x, b.y, c.enemy.x, c.enemy.y));
      const lit = c.floor.tiles.some((t) => t.type === TileType.PylonActive);
      const p = lit ? undefined : pylons[0];
      if (p && inRoom(c.floor, room, p.x, p.y)) getTile(c.floor, p.x, p.y)!.type = TileType.PylonActive;
      const collapsed = collapseArenaPillars(c, room, 2);
      releaseGas(c.floor, c.enemy.x, c.enemy.y, 1, 2);
      c.cb.addLog(`⚡ A corner pylon charges${collapsed ? ` and ${collapsed} pillar${collapsed > 1 ? 's' : ''} collapse` : ''}! Lure the Colossus beside it: its own slam will overload it.`, 'boss');
    },
  },
  sovereign_auric: {
    rotation: [['bone_lance', 'necrotic_nova'], ['raise_court', 'necrotic_nova', 'bone_lance'], ['tithe', 'necrotic_nova', 'bone_lance', 'raise_court']],
    cooldown: [4, 3, 3],
    onPhase: (c, phase, room) => {
      const collapsed = collapseArenaPillars(c, room, 2);
      // stage II's court is the ward itself (bossStages.ts)
      if (phase === 3) scatterTithe(c, 3);
      c.cb.addLog(`👑 The Sovereign ${phase === 2 ? 'calls his court' : 'pays himself in gold'}${collapsed ? ' as gilded pillars crumble' : ''}!`, 'boss');
    },
    everyTurn: (c, room) => {
      const piles = titheCount(c.floor, room);
      if (!piles || c.enemy.hp >= c.enemy.maxHp) return;
      const heal = Math.max(1, Math.round(c.enemy.maxHp * 0.005)) * piles;
      c.enemy.hp = Math.min(c.enemy.maxHp, c.enemy.hp + heal);
      c.events.emit({ type: 'heal', targetId: c.enemy.id, amount: heal, x: c.enemy.x, y: c.enemy.y });
    },
  },
  vaelor: {
    rotation: [['cosmic_beam', 'rift_cross'], ['rift_cross', 'cosmic_beam', 'rift_rain'], ['cosmic_beam', 'rift_rain', 'rift_cross']],
    cooldown: [4, 3, 3],
    onPhase: (c, phase, room) => {
      const vents = crackMagmaVents(c, room, phase);
      if (phase === 3) {
        c.floor.eclipse = true;
        for (const s of roomSconces(c.floor, room)) s.lit = true;
        collapseArenaPillars(c, room, 2);
        c.cb.addLog(`🌑 Vaelor eclipses the hall${vents ? ' and cracks the floor with magma' : ''}! Only the sconces still burn. Fight from their light.`, 'boss');
      } else {
        c.cb.addLog(`☄️ Vaelor tears the sky open${vents ? ` and cracks ${vents} magma vent${vents > 1 ? 's' : ''} across the hall` : ''}!`, 'boss');
      }
    },
  },
};

export function isScriptedBoss(kind: EnemyKind): kind is BossKind {
  return kind in BOSS_SCRIPTS;
}

export function bossMoveName(id: string): { name: string; icon: string } | undefined {
  const m = MOVES[id];
  return m ? { name: m.name, icon: m.icon } : undefined;
}

/** The phase a boss should be in at its current health. `threshold` is the old single-phase line (0.5, 0.6 at A4+). */
export function phaseFor(enemy: Enemy, threshold = 0.5): 1 | 2 | 3 {
  const f = enemy.hp / Math.max(1, enemy.maxHp);
  const [p2, p3] = stageLines(threshold);
  return f <= p3 ? 3 : f <= p2 ? 2 : 1;
}

/**
 * Enter any phases the boss has dropped into (one at a time; each costs it a turn). Returns true when a phase
 * changed this turn.
 */
export function advanceBossPhase(c: MoveCtx, threshold?: number): boolean {
  const e = c.enemy;
  if (!isScriptedBoss(e.kind) || e.hp <= 0) return false;
  const want = phaseFor(e, threshold);
  const cur = e.bossPhase ?? 1;
  if (want <= cur) return false;
  const next = (cur + 1) as 2 | 3;
  e.bossPhase = next;
  e.windup = undefined;
  e.bossMoveIdx = 0;
  e.moveCooldown = 1;
  c.events.emit({ type: 'boss_phase', enemyId: e.id, phase: next, x: e.x, y: e.y, name: e.name });
  c.events.emit({ type: 'explosion', x: e.x, y: e.y, radius: 2, color: e.accentColor || '#f59e0b' });
  c.cb.addLog(`⚔️ STAGE ${STAGE_NUMERAL[next]}: ${stageName(e.kind, next)}`, 'boss');
  BOSS_SCRIPTS[e.kind].onPhase(c, next, bossRoom(c.floor));
  if (isStagedBoss(e.kind)) raiseStageWard(c, next);
  return true;
}

/**
 * The scripted part of a boss turn: land a stored wind-up, or start the next move in the rotation when its cooldown
 * is up. Returns null to let the boss fight normally this turn.
 */
export function runBossScript(c: MoveCtx): { timeSpent: number; free?: boolean } | null {
  const e = c.enemy;
  if (!isScriptedBoss(e.kind)) return null;
  const script = BOSS_SCRIPTS[e.kind];
  const room = bossRoom(c.floor);
  script.everyTurn?.(c, room);

  if (e.windup) {
    const w = e.windup;
    e.windup = undefined;
    const move = MOVES[w.moveId];
    if (w.hpAt !== undefined && w.hpAt - e.hp >= e.maxHp * BREAK_SHARE) {
      e.recoveryTurns = Math.max(e.recoveryTurns ?? 0, 2);
      c.cb.addLog(`💥 You broke ${e.name}'s ${move?.name ?? 'attack'}! It reels for 2 turns.`, 'positive');
      return { timeSpent: 1 };
    }
    recordEvadedTelegraph(c, w);
    const hit = targets(c).filter((t) => onTiles(w.tiles, t.hero.x, t.hero.y));
    move?.land?.(c, w.tiles, hit);
    if (!hit.length) e.recoveryTurns = Math.max(e.recoveryTurns ?? 0, 1);
    return { timeSpent: 1 };
  }

  if ((e.moveCooldown ?? 0) > 0) {
    e.moveCooldown = (e.moveCooldown ?? 1) - 1;
    return null;
  }
  if (!c.canSeeHero || e.aiState !== 'hunting') return null;
  const phase = e.bossPhase ?? 1;
  const rot = script.rotation[phase - 1];
  // try the moves in rotation order from where it left off; the first one usable from here is the one it does
  for (let k = 0; k < rot.length; k++) {
    const i = ((e.bossMoveIdx ?? 0) + k) % rot.length;
    const move = MOVES[rot[i]];
    if (!move) continue;
    if (move.now) {
      if (!move.now(c)) continue;
      e.bossMoveIdx = i + 1;
      e.moveCooldown = script.cooldown[phase - 1];
      return { timeSpent: 1 };
    }
    const tiles = move.aim?.(c);
    if (!tiles || !tiles.length) continue;
    // only a move that would catch someone where they stand now is worth winding up
    if (!targets(c).some((t) => onTiles(tiles, t.hero.x, t.hero.y))) continue;
    e.bossMoveIdx = i + 1;
    e.moveCooldown = script.cooldown[phase - 1];
    e.windup = { moveId: move.id, tiles, fromX: e.x, fromY: e.y, name: move.name, icon: move.icon, hpAt: e.hp, threatenedHeroIds: threatenedHeroes(c, tiles) };
    c.events.emit({ type: 'boss_telegraph', enemyId: e.id, x: e.x, y: e.y, stage: 1, label: move.name });
    c.cb.addLog(`${move.icon} ${e.name} winds up ${move.name}! Get off the marked tiles, or hit it hard to break it.`, 'boss');
    return { timeSpent: 1 };
  }
  return null;
}
