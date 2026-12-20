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
 *   frost + water   frost over water freezes it around the legs of whoever stands there (Rooted)
 *
 * Every reaction is deterministic (no random draws), so seeded floors, co-op lockstep and replays are unchanged
 * unless a reaction actually fires. Competitive matches pass `off` and keep their tuning.
 */
import { DIRS_4, TileType, type DungeonFloor, type Enemy, type Hero } from './types';
import { getTile, inBounds, isSolid } from './fov';
import type { EventBus } from './events';
import { applyStatus, hasStatus } from './status';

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
export function conductShock(ctx: ShockCtx, x: number, y: number, dmg: number, skipIds: readonly string[] = []): number {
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
    ctx.damageEnemy(e, share, 'charged water');
    n++;
  }
  for (const h of ctx.heroes) {
    if (h.hp <= 0 || skipIds.includes(h.id) || !wet.has(h.y * ctx.floor.width + h.x)) continue;
    if (hasStatus(h.statuses, 'levitation')) continue;
    points.push({ x: h.x, y: h.y });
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

/** Burst damage a gas flash deals on a floor. */
export function flashDamage(depth: number): number {
  return Math.max(2, Math.round(2 + depth * 0.3));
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
  return n;
}

/** One line each for the rules reference and tips. */
export const ELEMENT_RULES: readonly { icon: string; title: string; text: string }[] = [
  { icon: '⚡', title: 'Shock + water', text: 'Lightning on a wet target runs through the whole pool and hits everyone standing in it, you included.' },
  { icon: '🔥', title: 'Fire + gas', text: 'Flame touching a toxic cloud burns it off in one flash: a burst of damage and fire for everyone inside.' },
  { icon: '❄️', title: 'Frost + water', text: 'Frost over water freezes whoever is wading there in place for two turns.' },
  { icon: '💧', title: 'Water + fire', text: 'Stepping into water puts out burning; fire never spreads over water.' },
  { icon: '🌫️', title: 'Frost + fire', text: 'A frost burst puts out flames and burning in its area.' },
];
