/**
 * Working together (co-op only, never in matches):
 *
 *  - #2631 trade places in a fight, #2636 put an item straight into a friend's quick slot: one asks, the other agrees.
 *  - #2632 give your turn to a friend, once per fight.
 *  - #2633 breach: get ready at a shut door; when two are ready it bursts and they act in the order they got ready.
 *  - #2634 twin levers: two levers in different rooms, pulled by two different heroes, open a cache between them.
 *  - #2635 when two people commit to the same thing, both are asked again before anything is spent.
 *
 * Rules and state only; coopEngine.ts applies them.
 */
import type { CoopHero, PlayerCommand } from '../coopTypes';
import { chebyshev, getTile, hasLineOfSight } from '../fov';
import { findPath } from '../pathfinding';
import { SeededRNG } from '../rng';
import { TileType, type DungeonFloor, type Enemy } from '../types';

export interface PartyOffer {
  kind: 'swap' | 'hand';
  from: string;
  to: string;
  itemId?: string;
  itemName?: string;
  /** Round it was made in; it lapses after OFFER_ROUNDS. */
  turnId: number;
  /** The other hero said yes (a hand-over then replaces their last quick slot). */
  agreed?: boolean;
}

export interface Breach {
  x: number;
  y: number;
  depth: number;
  /** Heroes ready, in the order they will act. */
  ready: string[];
}

export interface TwinLevers {
  a: { x: number; y: number };
  b: { x: number; y: number };
  /** Where the cache rises: both heroes come back here. */
  meet: { x: number; y: number };
  first?: { by: string; at: 'a' | 'b' };
  done?: boolean;
}

export const OFFER_ROUNDS = 3;
export const BREACH_REACH = 6;

export function liveOffers(offers: PartyOffer[] | undefined, heroes: Record<string, CoopHero>, turnId: number): PartyOffer[] {
  return (offers ?? []).filter((o) => {
    const a = heroes[o.from];
    const b = heroes[o.to];
    return a && b && !a.dead && !b.dead && !a.downed && !b.downed && turnId - o.turnId <= OFFER_ROUNDS && chebyshev(a.x, a.y, b.x, b.y) <= 1;
  });
}

/** What a command would use up, when two people doing it at once wastes one of them. */
export function claimOf(hero: CoopHero, cmd: PlayerCommand, floor: DungeonFloor): { key: string; label: string } | null {
  if (cmd.type === 'use_shrine') return { key: `shrine:${cmd.shrineId}`, label: 'the shrine' };
  if (cmd.type === 'meeting') return { key: 'meeting', label: 'the same meeting' };
  if (cmd.type === 'revive') return { key: `revive:${cmd.targetHeroId}`, label: 'the same rescue' };
  if (cmd.type === 'use_ground_item') return { key: `item:${cmd.groundItemId}`, label: 'the same item' };
  if (cmd.type === 'move') {
    const x = hero.x + Math.sign(cmd.dx);
    const y = hero.y + Math.sign(cmd.dy);
    const chest = floor.chests.find((c) => !c.opened && c.x === x && c.y === y);
    if (chest) return { key: `chest:${chest.id}`, label: 'the chest' };
    const item = floor.groundItems.find((g) => g.x === x && g.y === y);
    if (item) return { key: `tile:${x},${y}`, label: 'the same item' };
    // two on one foe is teamwork, and two on one empty tile costs nobody anything: neither is worth a question
  }
  return null;
}

/** Heroes ready at a door: still up, still beside it. */
export function stillReady(b: Breach, heroes: Record<string, CoopHero>): string[] {
  return b.ready.filter((id) => {
    const h = heroes[id];
    return h && !h.dead && !h.downed && chebyshev(h.x, h.y, b.x, b.y) <= 2;
  });
}

/** Foes the bursting door catches: in sight of the doorway, on the far side from whoever is waiting. */
export function breachTargets(floor: DungeonFloor, b: { x: number; y: number }, from: { x: number; y: number }): Enemy[] {
  const dx = Math.sign(b.x - from.x);
  const dy = Math.sign(b.y - from.y);
  return floor.enemies.filter(
    (e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, b.x, b.y) <= BREACH_REACH && (e.x - b.x) * dx + (e.y - b.y) * dy > 0 && hasLineOfSight(floor, b.x, b.y, e.x, e.y)
  );
}

// ---------------------------------------------------------------------------------------------------------------
// #2634 twin levers
// ---------------------------------------------------------------------------------------------------------------

export const TWIN_CHANCE = 0.35;

/** Two levers a real walk apart, each on its own side of a meeting point, on a party's floor. */
export function placeTwinLevers(floor: DungeonFloor, floorSeed: number, taken: Set<number>): void {
  const rng = new SeededRNG((floorSeed ^ 0x7c1e42b5) >>> 0);
  if (!rng.chance(TWIN_CHANCE)) return;
  const start = floor.tiles[floor.entrance.y * floor.width + floor.entrance.x].roomId;
  const spots = rng
    .shuffle(floor.rooms.filter((r) => r.kind === 'standard' && r.id !== start && !r.template && !r.story && !r.landmark && r.w >= 4 && r.h >= 4))
    .flatMap((r) => {
      const inner: { x: number; y: number }[] = [];
      for (let y = r.y + 1; y < r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
        const t = getTile(floor, x, y);
        if (t?.type === TileType.Floor && t.roomId === r.id && !taken.has(y * floor.width + x)) inner.push({ x, y });
      }
      return inner.length ? [rng.pick(inner)] : [];
    });
  const walks = new Map<string, ReturnType<typeof findPath>>();
  const walk = (from: number, to: number) => {
    const key = `${from}>${to}`;
    let w = walks.get(key);
    if (!w) walks.set(key, (w = findPath(floor, spots[from].x, spots[from].y, spots[to].x, spots[to].y)));
    return w;
  };
  for (const [m, meet] of spots.entries()) for (const [i, a] of spots.entries()) for (const [j, b] of spots.entries()) {
    if (a === meet || b === meet || a === b) continue;
    const toA = walk(m, i);
    if (toA.length < 7 || toA.length > 30) continue;
    const toB = walk(m, j);
    if (toA.length < 7 || toB.length < 7 || toA.length > 30 || toB.length > 30) continue;
    // parallel routes: neither lever is on the way to the other
    const onA = new Set(toA.map((p) => `${p.x},${p.y}`));
    if (toB.filter((p) => onA.has(`${p.x},${p.y}`)).length > toB.length / 2) continue;
    floor.twin = { a, b, meet };
    for (const p of [a, b]) getTile(floor, p.x, p.y)!.type = TileType.LeverOff;
    for (const p of [a, b, meet]) taken.add(p.y * floor.width + p.x);
    return;
  }
}

/** Which of the pair stands at (x, y), if it is one of them. */
export function twinAt(floor: DungeonFloor, x: number, y: number): 'a' | 'b' | null {
  const t = floor.twin;
  if (!t) return null;
  return t.a.x === x && t.a.y === y ? 'a' : t.b.x === x && t.b.y === y ? 'b' : null;
}
