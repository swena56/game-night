/**
 * Element reactions (dungeon identity round, 2026-12-20).
 *
 * Several elements already met before this round: water puts out fire and burning heroes, frost puts out fire,
 * lightning and frost wands hit harder on a target standing in water, and a shocking weapon's arc hits harder on
 * wet foes. This module adds the reactions that were missing, so a room's terrain changes how a fight goes:
 *
 *   shock + water   lightning that lands on a wet target runs through the whole connected pool, hitting everyone
 *                   standing in it (heroes too: don't zap the pool you are wading in)
 *   fire  + gas     a flame touching a toxic cloud burns the whole cloud off in one flash: everyone inside takes a
 *                   burst and catches fire, and the gas is gone
 *   frost + water   frost over water freezes it around the legs of whoever stands there (Rooted), and the pool itself
 *                   turns to ice for ICE_TURNS: no charge runs through it, it puts out no fire and hides no scent,
 *                   whoever stands on it dodges worse, and anything kicked across it keeps sliding
 *   fire  + ice     flame on or beside ice melts it in a hiss of steam
 *
 * Every reaction is deterministic (no random draws), so seeded floors, co-op lockstep and replays are unchanged
 * unless a reaction actually fires. Competitive matches pass `off` and keep their tuning.
 */
import { WAKE_REACH, wakeCrystals } from './regionMechanics';
import { insulatorTakes, shockImmune } from './legendaries';
import { recordFloorCounterplay } from './bossScripts';
import { DIRS_4, TileType, type DungeonFloor, type Enemy, type Hero } from './types';
import { getTile, inBounds, isSolid } from './fov';
import { answerWays } from './wayAnswers';
import type { EventBus } from './events';
import { applyStatus, hasStatus, removeStatus } from './status';

/** Largest pool a single shock spreads through, and how far from the strike it can reach. */
export const POOL_CAP = 30;
export const POOL_REACH = 5;
/** Share of the strike every other actor in the pool takes. */
export const POOL_SHARE = 0.5;

/** The connected water tiles around (x, y), 4-way, up to POOL_REACH away and POOL_CAP tiles. Empty if (x, y) is dry. */
export function waterPool(floor: DungeonFloor, x: number, y: number): { x: number; y: number }[] {
  if (getTile(floor, x, y)?.type !== TileType.Water) return [];
  const seen = new Set<number>([y * floor.width + x]);
  const out = [{ x, y }];
  for (let i = 0; i < out.length && out.length < POOL_CAP; i++) {
    const c = out[i];
    for (const d of DIRS_4) {
      const nx = c.x + d.dx;
      const ny = c.y + d.dy;
      if (!inBounds(floor, nx, ny) || Math.max(Math.abs(nx - x), Math.abs(ny - y)) > POOL_REACH) continue;
      const k = ny * floor.width + nx;
      if (seen.has(k) || floor.tiles[k].type !== TileType.Water) continue;
      seen.add(k);
      out.push({ x: nx, y: ny });
      if (out.length >= POOL_CAP) break;
    }
  }
  return out;
}

export interface ShockCtx {
  floor: DungeonFloor;
  heroes: readonly Hero[];
  events: EventBus;
  damageHero: (hero: Hero, amount: number, source: string) => void;
  damageEnemy: (enemy: Enemy, amount: number, source: string) => void;
  addLog: (text: string, tone?: 'info' | 'combat' | 'danger' | 'positive') => void;
}

/**
 * Lightning that struck (x, y) for `dmg` runs through the pool there. Everyone else standing in that water takes
 * POOL_SHARE of it (at least 1). `skipIds` are actors the strike itself already hit. Returns how many it reached.
 */
/** Lightning came down at (x, y): a dead contact within a step of it, or of the pool it ran through, wakes. */
export function sparkWays(floor: DungeonFloor, x: number, y: number): void {
  if (!floor.ways?.some((w) => !w.open && w.answers === 'spark')) return;
  answerWays(floor, x, y, 1, 'spark');
  for (const p of waterPool(floor, x, y)) answerWays(floor, p.x, p.y, 1, 'spark');
}

export function conductShock(ctx: ShockCtx, x: number, y: number, dmg: number, skipIds: readonly string[] = []): number {
  wakeCrystals(ctx.floor, x, y, WAKE_REACH, ctx.events); // the Warren's crystal answers a spark
  sparkWays(ctx.floor, x, y);
  const pool = waterPool(ctx.floor, x, y);
  if (pool.length < 2) return 0;
  const wet = new Set(pool.map((p) => p.y * ctx.floor.width + p.x));
  const share = Math.max(1, Math.round(dmg * POOL_SHARE));
  const points: { x: number; y: number }[] = [{ x, y }];
  let n = 0;
  for (const e of [...ctx.floor.enemies]) {
    if (e.hp <= 0 || e.isAlly || skipIds.includes(e.id) || !wet.has(e.y * ctx.floor.width + e.x)) continue;
    if (hasStatus(e.statuses, 'levitation')) continue;
    points.push({ x: e.x, y: e.y });
    if (e.kind === 'mire_sovereign') recordFloorCounterplay(ctx.floor, 'counter_mire');
    ctx.damageEnemy(e, share, 'charged water');
    n++;
  }
  for (const h of ctx.heroes) {
    if (h.hp <= 0 || skipIds.includes(h.id) || !wet.has(h.y * ctx.floor.width + h.x)) continue;
    if (shockImmune(h)) continue; // Stormglass Phial
    if (hasStatus(h.statuses, 'levitation')) continue;
    points.push({ x: h.x, y: h.y });
    if (insulatorTakes(h)) {
      ctx.addLog('⚡ The Porcelain Insulator takes the jolt and cracks.', 'positive');
      continue;
    }
    ctx.damageHero(h, share, 'charged water');
    n++;
  }
  if (n > 0) {
    ctx.events.emit({ type: 'lightning_arc', points, color: '#7dd3fc' });
    ctx.addLog(`⚡ The charge races through the water and jolts ${n === 1 ? 'one more' : `${n} more`}!`, 'combat');
  }
  return n;
}

/** True when two actors stand in the same connected pool (bots check this before zapping lightning). */
export function sharePool(floor: DungeonFloor, ax: number, ay: number, bx: number, by: number): boolean {
  return waterPool(floor, ax, ay).some((p) => p.x === bx && p.y === by);
}

/** Gas thicker than this burns when flame touches it. */
export const GAS_FLASH = 0.5;
const FLASH_CAP = 40;

/**
 * Fire touching a toxic cloud: every burning tile with gas on it or beside it flashes the whole connected cloud.
 * The gas is cleared and each flashed tile catches fire briefly. Returns the flashed tiles (callers damage whoever
 * stands on them; tickEnvironment does the lead hero and foes, the co-op engine the rest of the party).
 */
export function combustGas(floor: DungeonFloor, events: EventBus): { x: number; y: number }[] {
  const { width, height, tiles } = floor;
  const flashed: { x: number; y: number }[] = [];
  const done = new Set<number>();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (tiles[i].fire <= 0) continue;
      const seeds: number[] = [];
      if (tiles[i].toxicGas > GAS_FLASH) seeds.push(i);
      for (const d of DIRS_4) {
        const nx = x + d.dx;
        const ny = y + d.dy;
        if (inBounds(floor, nx, ny) && tiles[ny * width + nx].toxicGas > GAS_FLASH) seeds.push(ny * width + nx);
      }
      for (const s of seeds) {
        if (done.has(s)) continue;
        const start = flashed.length;
        const queue = [s];
        done.add(s);
        while (queue.length && flashed.length - start < FLASH_CAP) {
          const k = queue.shift()!;
          const kx = k % width;
          const ky = (k - kx) / width;
          flashed.push({ x: kx, y: ky });
          for (const d of DIRS_4) {
            const nx = kx + d.dx;
            const ny = ky + d.dy;
            if (!inBounds(floor, nx, ny)) continue;
            const nk = ny * width + nx;
            if (done.has(nk) || tiles[nk].toxicGas <= GAS_FLASH) continue;
            done.add(nk);
            queue.push(nk);
          }
        }
        const cloud = flashed.slice(start);
        let cx = 0;
        let cy = 0;
        for (const p of cloud) {
          const c = tiles[p.y * width + p.x];
          c.toxicGas = 0;
          if (c.type !== TileType.Water && !isSolid(c.type)) c.fire = Math.max(c.fire, 2);
          cx += p.x;
          cy += p.y;
        }
        events.emit({
          type: 'explosion',
          x: Math.round(cx / cloud.length),
          y: Math.round(cy / cloud.length),
          radius: Math.min(3, Math.max(1, Math.round(Math.sqrt(cloud.length) / 2))),
          color: '#fb923c',
        });
      }
    }
  }
  return flashed;
}

/** Burst damage a gas flash deals a hero on a floor. */
export function flashDamage(depth: number): number {
  return Math.max(2, Math.round(2 + depth * 0.3));
}

/** What the same flash, or an oil slick going up, does to a foe: about half an ordinary one's health, at any depth. */
export function flashFoeDamage(depth: number): number {
  return Math.round(4 + depth * 1.6);
}

/**
 * Frost over water: anyone standing in water inside the burst is frozen in place for two turns. frostBurst
 * (environment.ts) calls this, so every frost source (wand, potion, seed, trap) freezes water.
 */
export function freezeWater(
  floor: DungeonFloor,
  cx: number,
  cy: number,
  radius: number,
  heroes: readonly Hero[],
  events?: EventBus
): number {
  let n = 0;
  const wet = (x: number, y: number) => Math.max(Math.abs(x - cx), Math.abs(y - cy)) <= radius && getTile(floor, x, y)?.type === TileType.Water;
  for (const e of floor.enemies) {
    if (e.hp <= 0 || !wet(e.x, e.y) || hasStatus(e.statuses, 'levitation')) continue;
    applyStatus(e.statuses, 'rooted', 2, 1, 'ice');
    events?.emit({ type: 'status_applied', targetId: e.id, kind: 'rooted', x: e.x, y: e.y });
    n++;
  }
  for (const h of heroes) {
    if (h.hp <= 0 || !wet(h.x, h.y) || hasStatus(h.statuses, 'levitation')) continue;
    applyStatus(h.statuses, 'rooted', 2, 1, 'ice');
    events?.emit({ type: 'status_applied', targetId: h.id, kind: 'rooted', x: h.x, y: h.y });
    n++;
  }
  freezePool(floor, cx, cy, radius, events);
  return n;
}

/**
 * Fire meeting frost/ice: thaws chilled or ice-rooted targets and deals a deterministic thermal-shock burst.
 * Returns the bonus damage dealt (0 if the target wasn't chilled/frozen).
 */
export function thermalShock(
  target: { statuses: Enemy['statuses'] },
  depth: number
): number {
  const chilled = target.statuses.some((s) => s.kind === 'slow' && (s.source === 'frost' || s.source === 'chilling' || s.source === 'chilling trap'));
  const iced = target.statuses.some((s) => s.kind === 'rooted' && s.source === 'ice');
  if (!chilled && !iced) return 0;
  if (chilled) removeStatus(target.statuses, 'slow');
  if (iced) removeStatus(target.statuses, 'rooted');
  return Math.max(2, Math.round(2 + depth * 0.25));
}

/**
 * Physical impact against frozen/chilled or corroded (brittle) targets:
 * heavy weapons (axe, mace, hammer) or kinetic blasts shatter brittle/frozen foes for +35% damage
 * and crack their guard (Vulnerable for 2 turns).
 */
export function shatterImpact(
  target: Pick<Enemy, 'statuses'>,
  isHeavyImpact: boolean
): { mult: number; shatteredIce: boolean } {
  if (!isHeavyImpact) return { mult: 1, shatteredIce: false };
  const iced = target.statuses.some((s) => s.kind === 'rooted' && s.source === 'ice');
  const brittle = hasStatus(target.statuses, 'corrosion') || hasStatus(target.statuses, 'slow');
  if (!iced && !brittle) return { mult: 1, shatteredIce: false };
  if (iced) {
    removeStatus(target.statuses, 'rooted');
    applyStatus(target.statuses, 'vulnerable', 2, 1, 'shatter');
  }
  return { mult: 1.35, shatteredIce: iced };
}

export type MagicTrapElement = 'fire' | 'frost' | 'lightning' | 'blast';

/**
 * Magical effects interacting with untriggered traps in a small radius (bounded, non-recursive):
 * - frost disarms fire and poison-dart traps
 * - fire detonates fire and toxic-vent traps at range
 * - lightning / blast shorts out or triggers mechanical/alarm traps at range
 * Returns a concise description of any trap interactions, or null.
 */
export function interactTrapsWithMagic(
  floor: DungeonFloor,
  cx: number,
  cy: number,
  radius: number,
  element: MagicTrapElement,
  events?: EventBus
): string | null {
  let count = 0;
  let lastAction = '';
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = cx + dx;
      const y = cy + dy;
      const cell = getTile(floor, x, y);
      if (!cell?.trap || cell.trap.triggered) continue;
      const kind = cell.trap.kind;
      if (element === 'frost' && (kind === 'fire' || kind === 'poison_dart')) {
        cell.trap.triggered = true;
        cell.type = TileType.TrapTriggered;
        events?.emit({ type: 'trap_triggered', x, y, kind });
        count++;
        lastAction = 'froze and disarmed';
      } else if (element === 'fire' && (kind === 'fire' || kind === 'toxic_vent')) {
        cell.trap.triggered = true;
        cell.type = TileType.TrapTriggered;
        if (kind === 'fire') cell.fire = Math.max(cell.fire, 4);
        else cell.toxicGas = Math.min(10, cell.toxicGas + 6);
        events?.emit({ type: 'trap_triggered', x, y, kind });
        count++;
        lastAction = 'detonated';
      } else if ((element === 'lightning' || element === 'blast') && (kind === 'alarm' || kind === 'gripping' || kind === 'chilling')) {
        cell.trap.triggered = true;
        cell.type = TileType.TrapTriggered;
        events?.emit({ type: 'trap_triggered', x, y, kind });
        count++;
        lastAction = element === 'lightning' ? 'shorted out' : 'shattered';
      }
    }
  }
  if (count === 0) return null;
  return `The ${element} ${lastAction} ${count === 1 ? 'a trap' : `${count} traps`}!`;
}

/** Default duration in turns for steam clouds spawned when fire or lava meets water. */
export const STEAM_TURNS = 3;
/** Default duration in turns for flammable oil slicks. */
export const OIL_TURNS = 10;

/** Spawn a steam/mist cloud on (x, y) if it is a non-solid tile. Returns true if steam was placed/refreshed. */
export function spawnSteam(floor: DungeonFloor, x: number, y: number, turns = STEAM_TURNS): boolean {
  const cell = getTile(floor, x, y);
  if (!cell || isSolid(cell.type)) return false;
  cell.steam = Math.max(cell.steam ?? 0, turns);
  return true;
}

/** True when (x, y) is shrouded in a steam/mist cloud. */
export function inSteam(floor: DungeonFloor, x: number, y: number): boolean {
  return (getTile(floor, x, y)?.steam ?? 0) > 0;
}

/**
 * Splash flammable oil onto passable dry tiles around (cx, cy).
 * Tiles already on fire or lava ignite immediately instead of holding unlit oil.
 * Returns the number of tiles newly or further oiled.
 */
export function spawnOilSlick(floor: DungeonFloor, cx: number, cy: number, radius = 1, turns = OIL_TURNS): number {
  let count = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const cell = getTile(floor, cx + dx, cy + dy);
      if (!cell || isSolid(cell.type) || cell.type === TileType.Water) continue;
      if (cell.fire > 0 || cell.type === TileType.Lava) {
        if (cell.type !== TileType.Lava) cell.fire = Math.max(cell.fire, 5);
        continue;
      }
      cell.oil = Math.max(cell.oil ?? 0, turns);
      count++;
    }
  }
  return count;
}

/** True when (x, y) is coated in a flammable oil slick. */
export function inOil(floor: DungeonFloor, x: number, y: number): boolean {
  return (getTile(floor, x, y)?.oil ?? 0) > 0;
}

/**
 * Fire or lava touching an oil slick ignites the entire connected slick (bounded by FLASH_CAP)
 * into a 5-turn blaze. Returns the ignited tile coordinates.
 */
export function igniteOil(floor: DungeonFloor, events?: EventBus): { x: number; y: number }[] {
  const { width, height, tiles } = floor;
  const ignited: { x: number; y: number }[] = [];
  const done = new Set<number>();
  const isHeatSource = (c: DungeonFloor['tiles'][number]) => c.fire > 0 || c.type === TileType.Lava;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!isHeatSource(tiles[i])) continue;
      const seeds: number[] = [];
      if ((tiles[i].oil ?? 0) > 0) seeds.push(i);
      for (const d of DIRS_4) {
        const nx = x + d.dx;
        const ny = y + d.dy;
        if (!inBounds(floor, nx, ny)) continue;
        const ni = ny * width + nx;
        if ((tiles[ni].oil ?? 0) > 0) seeds.push(ni);
      }
      for (const s of seeds) {
        if (done.has(s)) continue;
        const start = ignited.length;
        const queue = [s];
        done.add(s);
        while (queue.length && ignited.length - start < FLASH_CAP) {
          const k = queue.shift()!;
          const kx = k % width;
          const ky = (k - kx) / width;
          ignited.push({ x: kx, y: ky });
          for (const d of DIRS_4) {
            const nx = kx + d.dx;
            const ny = ky + d.dy;
            if (!inBounds(floor, nx, ny)) continue;
            const nk = ny * width + nx;
            if (done.has(nk) || (tiles[nk].oil ?? 0) <= 0) continue;
            done.add(nk);
            queue.push(nk);
          }
        }
        const patch = ignited.slice(start);
        let cx = 0;
        let cy = 0;
        for (const p of patch) {
          const c = tiles[p.y * width + p.x];
          delete c.oil;
          if (c.type !== TileType.Water && !isSolid(c.type)) c.fire = Math.max(c.fire, 5);
          cx += p.x;
          cy += p.y;
        }
        events?.emit({
          type: 'explosion',
          x: Math.round(cx / patch.length),
          y: Math.round(cy / patch.length),
          radius: Math.min(3, Math.max(1, Math.round(Math.sqrt(patch.length) / 2))),
          color: '#f97316',
        });
      }
    }
  }
  return ignited;
}

// ---- ice --------------------------------------------------------------------------------------------------------

/** Turns a frozen pool holds before it thaws. */
export const ICE_TURNS = 12;
/** From here down the ice is drawn cracked, so nobody is surprised when the water comes back. */
export const ICE_CRACKING = 3;
/** Share of its defence anyone standing on ice keeps. */
export const ICE_FOOTING = 0.8;
/** Tiles a shoved body slides across ice, past the shove itself. */
export const ICE_SLIDE = 3;

/** Turn the water within `radius` to ice. Competitive matches keep their tuning: frost only roots there. */
export function freezePool(floor: DungeonFloor, cx: number, cy: number, radius: number, events?: EventBus): number {
  if (floor.plainSenses) return 0;
  let n = 0;
  for (let y = cy - radius; y <= cy + radius; y++) {
    for (let x = cx - radius; x <= cx + radius; x++) {
      const c = getTile(floor, x, y);
      if (!c || (c.type !== TileType.Water && c.type !== TileType.Ice)) continue;
      if (c.type === TileType.Water) {
        c.type = TileType.Ice;
        events?.emit({ type: 'ice_changed', x, y, frozen: true });
        n++;
      }
      c.ice = ICE_TURNS;
    }
  }
  return n;
}

function thaw(cell: DungeonFloor['tiles'][number]): void {
  cell.type = TileType.Water;
  delete cell.ice;
}

/** One turn on the ice: it melts at once where a flame or lava touches it, and thaws by itself when its time is up. */
export function tickIce(floor: DungeonFloor, events?: EventBus): void {
  const { width, height, tiles } = floor;
  let melted: number[] | null = null;
  for (let i = 0; i < tiles.length; i++) {
    const c = tiles[i];
    if (c.type !== TileType.Ice) continue;
    const x = i % width;
    const y = (i - x) / width;
    let isHot = c.fire > 0;
    if (!isHot) {
      if (y > 0) { const n = tiles[i - width]; if (n.fire > 0 || n.type === TileType.Lava) isHot = true; }
      if (!isHot && y + 1 < height) { const n = tiles[i + width]; if (n.fire > 0 || n.type === TileType.Lava) isHot = true; }
      if (!isHot && x > 0) { const n = tiles[i - 1]; if (n.fire > 0 || n.type === TileType.Lava) isHot = true; }
      if (!isHot && x + 1 < width) { const n = tiles[i + 1]; if (n.fire > 0 || n.type === TileType.Lava) isHot = true; }
    }
    if (isHot) (melted ??= []).push(i);
    else if ((c.ice = (c.ice ?? 1) - 1) <= 0) {
      thaw(c);
      events?.emit({ type: 'ice_changed', x, y, frozen: false });
    }
  }
  if (melted !== null) {
    for (let k = 0; k < melted.length; k++) {
      const i = melted[k];
      const x = i % width;
      const y = (i - x) / width;
      thaw(tiles[i]);
      tiles[i].fire = 0;
      spawnSteam(floor, x, y);
      events?.emit({ type: 'ice_changed', x, y, frozen: false });
    }
  }
}

/** What standing on (x, y) does to a body's defence: ice is bad footing for heroes and foes alike. */
export function footing(floor: DungeonFloor | undefined, x: number, y: number): number {
  return floor && getTile(floor, x, y)?.type === TileType.Ice ? ICE_FOOTING : 1;
}
