/**
 * Living dungeon: sound in the rules, which has nothing to do with what the speakers play.
 *
 * A noise spreads through open floor, a tile at a time. Walls stop it and shut doors muffle it. Whoever it reaches goes
 * to look at where it came from; it never tells them who made it. Three things keep one racket from emptying the floor:
 *
 *   - at most RESPONDERS creatures react to a noise, the nearest first
 *   - a sleeper at the edge of earshot only stirs; it takes a second noise to wake it
 *   - floor.stir counts who was roused lately, and past STIR_LIMIT only close noises wake anyone else
 *
 * No random draws. Competitive matches (floor.plainSenses) keep the older rule: everyone in earshot wakes.
 */
import { DIRS_4, TileType, type DungeonFloor, type Enemy } from './types';
import { getTile, inBounds, isPassable } from './fov';
import { answerWays, RING_LOUDNESS, RING_REACH } from './wayAnswers';
import type { EventBus } from './events';
import { sensesOf } from './senses';

/** How far each kind of noise carries, in tiles of open floor, for average ears. */
export const LOUDNESS = {
  /** Ending a foe that never saw it coming. */
  quietKill: 3,
  lightWeapon: 5,
  weapon: 6,
  heavyWeapon: 8,
  quietSpell: 4,
  spell: 6,
  loudSpell: 9,
  trap: 5,
  smash: 7,
  collapse: 9,
  explosion: 12,
  alarm: 20,
} as const;

/** What a shut door adds to a sound's way. */
export const DOOR_MUFFLE = 3;
export const RESPONDERS = 5;
export const ALARM_RESPONDERS = 8;
export const STIR_LIMIT = 6;
/** With the floor already stirred up, only noise this near still wakes a sleeper. */
export const STIR_NEAR = 4;
/** Past this share of its earshot a sound is faint: a sleeper stirs, and a waker is only roughly sure where it came from. */
export const FAINT = 0.7;
const FAR = 9999;

const SOUNDPROOF: ReadonlySet<TileType> = new Set([TileType.Void, TileType.Wall, TileType.DoorSecret, TileType.Barricade, TileType.Bookshelf]);
const MUFFLING: ReadonlySet<TileType> = new Set([TileType.DoorClosed, TileType.DoorLocked, TileType.VaultGate]);

/** How far sound has to travel from (x, y) to every tile, up to `reach` (FAR past it). */
export function soundField(floor: DungeonFloor, x: number, y: number, reach: number): Int16Array {
  const { width, height } = floor;
  const dist = new Int16Array(width * height).fill(FAR);
  if (!inBounds(floor, x, y)) return dist;
  dist[y * width + x] = 0;
  const rings: number[][] = [[y * width + x]];
  for (let d = 0; d < rings.length; d++) {
    for (const i of rings[d] ?? []) {
      if (dist[i] !== d) continue;
      const cx = i % width;
      const cy = (i - cx) / width;
      for (const dir of DIRS_4) {
        const nx = cx + dir.dx;
        const ny = cy + dir.dy;
        if (!inBounds(floor, nx, ny)) continue;
        const n = ny * width + nx;
        const type = floor.tiles[n].type;
        if (SOUNDPROOF.has(type)) continue;
        const nd = d + (MUFFLING.has(type) ? DOOR_MUFFLE : 1);
        if (nd > reach || nd >= dist[n]) continue;
        dist[n] = nd;
        (rings[nd] ??= []).push(n);
      }
    }
  }
  return dist;
}

/** What a developer sees of the last noises on a floor (never saved, never read by the rules). */
export interface NoiseRecord { x: number; y: number; radius: number; field: Int16Array; heard: string[] }
const lastNoises = new WeakMap<DungeonFloor, NoiseRecord[]>();
export const noiseLog = (floor: DungeonFloor): readonly NoiseRecord[] => lastNoises.get(floor) ?? [];

export interface NoiseOpts {
  responders?: number;
  /** A deliberate distraction chooses one listener without grazing other sleepers. */
  distraction?: boolean;
  /** Alarms are meant to wake the place: they ignore how stirred up it is, and nobody mistakes where they are. */
  alarm?: boolean;
}

/** Where a creature thinks a faint sound came from: a tile or two off, the same way every time. */
function guessSpot(floor: DungeonFloor, field: Int16Array, e: Enemy, x: number, y: number): { x: number; y: number } {
  let h = (x * 73856093) ^ (y * 19349663);
  for (let i = 0; i < e.id.length; i++) h = Math.imul(h ^ e.id.charCodeAt(i), 16777619);
  const gx = x + (((h >>> 8) % 5) - 2);
  const gy = y + (((h >>> 16) % 5) - 2);
  const c = getTile(floor, gx, gy);
  return c && isPassable(c.type) && c.fire <= 0 && field[gy * floor.width + gx] < FAR ? { x: gx, y: gy } : { x, y };
}

/** Send a foe to look at (x, y). Does nothing to one already fighting or running. */
export function sendToLook(e: Enemy, x: number, y: number): void {
  e.aiState = 'investigating';
  e.targetX = x;
  e.targetY = y;
  e.goingHome = undefined;
  e.search = { left: 24, x, y, step: 0, arrived: false };
}

/**
 * Make a noise at (x, y) that carries `radius` tiles. Returns how many sleepers it woke.
 */
export function makeNoise(floor: DungeonFloor, x: number, y: number, radius: number, events?: EventBus, opts: NoiseOpts = {}): number {
  if (radius <= 0 || !inBounds(floor, x, y)) return 0;
  if (radius >= RING_LOUDNESS) answerWays(floor, x, y, RING_REACH, 'sound');
  const { width } = floor;
  const plain = floor.plainSenses;
  const reach = plain ? radius : Math.ceil(radius * 1.5);
  const earshotOf = (e: Enemy) => (plain ? radius : radius * sensesOf(e.kind).hearing);
  // nobody near enough to hear: skip the flood
  if (!floor.enemies.some((e) => e.hp > 0 && !e.isAlly && !e.isBoss && Math.max(Math.abs(e.x - x), Math.abs(e.y - y)) <= earshotOf(e))) return 0;
  const field = soundField(floor, x, y, reach);

  if (plain) {
    let woken = 0;
    for (const e of floor.enemies) {
      if (e.hp <= 0 || e.isAlly || e.isBoss || field[e.y * width + e.x] > radius) continue;
      if (e.aiState !== 'sleeping' && e.aiState !== 'wandering') continue;
      if (e.aiState === 'sleeping') {
        e.alerted = true;
        woken++;
        events?.emit({ type: 'enemy_alert', enemyId: e.id, state: 'alert', x: e.x, y: e.y });
      }
      e.aiState = 'investigating';
      e.targetX = x;
      e.targetY = y;
    }
    return woken;
  }

  const hearers = floor.enemies
    .filter((e) => e.hp > 0 && !e.isAlly && !e.isBoss && e.kind !== 'hollow' && !e.anchored && (e.aiState === 'sleeping' || e.aiState === 'wandering' || e.aiState === 'investigating'))
    .map((e) => ({ e, d: field[e.y * width + e.x], earshot: earshotOf(e) }))
    .filter((h) => h.d <= h.earshot)
    .sort((a, b) => a.d - b.d || (a.e.id < b.e.id ? -1 : 1));

  let woken = 0;
  let left = opts.responders ?? RESPONDERS;
  const heard: string[] = [];
  for (const { e, d, earshot } of hearers) {
    if (left <= 0) break;
    const faint = !opts.alarm && !opts.distraction && radius >= 4 && d > earshot * FAINT;
    if (e.aiState === 'sleeping') {
      if (!opts.alarm && (floor.stir ?? 0) >= STIR_LIMIT && d > STIR_NEAR) continue;
      if (faint) {
        const before = e.awareness ?? 0;
        e.awareness = before + 50;
        if (e.awareness < 100) {
          if (before === 0) events?.emit({ type: 'enemy_alert', enemyId: e.id, state: 'stirs', x: e.x, y: e.y });
          continue;
        }
      }
      woken++;
      floor.stir = (floor.stir ?? 0) + 1;
    }
    const wasAsleep = e.aiState === 'sleeping';
    const wasCalm = wasAsleep || e.aiState === 'wandering';
    const spot = faint ? guessSpot(floor, field, e, x, y) : { x, y };
    sendToLook(e, spot.x, spot.y);
    if (wasAsleep) e.alerted = true;
    e.awareness = Math.max(e.awareness ?? 0, 50);
    if (wasCalm) events?.emit({ type: 'enemy_alert', enemyId: e.id, state: 'suspicious', x: e.x, y: e.y });
    heard.push(e.id);
    left--;
  }
  const log = lastNoises.get(floor) ?? [];
  log.push({ x, y, radius, field, heard });
  if (log.length > 4) log.shift();
  lastNoises.set(floor, log);
  return woken;
}

/** Once a world turn: the floor calms down, one roused creature every four turns. */
export function settleNoise(floor: DungeonFloor): void {
  if (floor.stir) floor.stir = floor.stir > 0.25 ? floor.stir - 0.25 : undefined;
}
