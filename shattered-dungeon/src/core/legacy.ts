/**
 * Those who came before: now and then a run finds what an earlier one of the player's own left behind. Bones and a stub
 * of torch with a name scratched beside them; sometimes a pale figure doing the last thing they did; rarely, deeper down,
 * something wearing what they were.
 *
 * The rules that keep this atmosphere and not income:
 * - The engine never reads storage. The page chooses the traces (`pickTraces`) from the archive and puts them in the run's
 *   config, so the dungeon still follows from its config alone. Daily, weekly, typed-in and practice runs get none.
 * - Nothing an earlier hero owned is ever handed on. What lies there is a flask, a ration or a few coins, chosen by the
 *   floor, whatever they died with.
 * - A trace is met once: the page strikes it off (profile.ts), and only runs that got somewhere leave one
 *   (`leavesTrace`), so dying on purpose earns nothing.
 * - What is left of someone sleeps, is no elite, and drops only what any foe drops.
 */
import { createEnemyFromTemplate, createItemFromTemplate, HERO_CLASS_DEFS } from './content';
import type { EchoFigure } from './echoes';
import type { EventBus } from './events';
import { chebyshev, getTile, hasLineOfSight } from './fov';
import { hashSeed, SeededRNG } from './rng';
import { RISEN } from './strangeRooms';
import { TileType, type DungeonFloor, type Enemy, type GameConfig, type Hero, type HeroClass } from './types';
import { claimedRooms, claimedTiles, usableRooms } from './worldPlaces';

export interface LegacyTrace {
  /** The run it comes from: struck off once met. */
  id: string;
  name: string;
  heroClass: HeroClass;
  depth: number;
  /** What ended them, lower case: 'gnoll brute'. */
  slainBy: string;
  /** What they fought with, in words only. */
  weapon?: string;
}

export type LegacyKind = 'remains' | 'apparition' | 'shade';

export interface PlacedLegacy {
  kind: LegacyKind;
  who: LegacyTrace;
  x: number;
  y: number;
  roomId: number;
  met?: boolean;
}

/** The parts of an archived run a trace is made from (runRecord.ts). */
export interface TraceSource {
  id: string;
  outcome: 'victory' | 'dead';
  depth: number;
  turns?: number;
  heroClass?: string;
  name?: string;
  slainBy?: string;
  finalGear?: string[];
  entry?: string;
  side?: boolean;
}

/** A run has to have gone somewhere to be remembered. */
export const TRACE_MIN_DEPTH = 3;
export const TRACE_MIN_TURNS = 400;
export const TRACE_CHANCE = 0.45;
export const LEGACY_SIGHT = 4;
export const SHADE_MIN_DEPTH = 7;

export function leavesTrace(r: TraceSource): boolean {
  return r.outcome === 'dead' && !r.side && r.entry !== 'seeded' && Boolean(r.name) && r.depth >= TRACE_MIN_DEPTH && r.depth <= 24
    && (r.turns ?? 0) >= TRACE_MIN_TURNS && Boolean(r.heroClass && r.heroClass in HERO_CLASS_DEFS);
}

/** Which earlier heroes this run may come across: usually nobody, sometimes one, seldom two. The seed decides. */
export function pickTraces(records: readonly TraceSource[], seed: string, met: readonly string[] = []): LegacyTrace[] {
  const pool = records.filter((r) => leavesTrace(r) && !met.includes(r.id)).slice(0, 12);
  if (!pool.length) return [];
  const rng = new SeededRNG(hashSeed(`${seed}|legacy`));
  if (!rng.chance(TRACE_CHANCE)) return [];
  const out: LegacyTrace[] = [];
  for (const r of rng.shuffle([...pool]).slice(0, rng.chance(0.2) ? 2 : 1)) {
    if (out.some((t) => t.depth === r.depth)) continue;
    out.push({
      id: r.id, name: String(r.name).slice(0, 40), heroClass: r.heroClass as HeroClass, depth: r.depth,
      slainBy: (r.slainBy ?? 'the dark').slice(0, 40), weapon: r.finalGear?.[0]?.replace(/\s*[+−-]\d+.*$/, '').slice(0, 40),
    });
  }
  return out;
}

/** Traces as they may arrive from a saved or hand-made config. */
export function cleanTraces(v: unknown): LegacyTrace[] {
  return (Array.isArray(v) ? v : []).filter((t): t is LegacyTrace => Boolean(t) && typeof t.id === 'string' && typeof t.name === 'string' && Number.isInteger(t.depth) && t.heroClass in HERO_CLASS_DEFS && typeof t.slainBy === 'string').slice(0, 2);
}

/** Lay a trace on a fresh floor, from its own seeded stream. One open floor tile beside a wall; nothing is blocked. */
export function placeLegacy(floor: DungeonFloor, config: GameConfig, allocId: () => string): PlacedLegacy | null {
  const who = (config.legacy ?? []).find((t) => t.depth === floor.depth);
  if (!who || floor.legacy || floor.branch || config.bossRush || config.endless) return null;
  const rng = new SeededRNG((floor.seed ^ hashSeed(`legacy:${who.id}`)) >>> 0);
  const taken = claimedTiles(floor);
  const busy = claimedRooms(floor);
  for (const e of floor.enemies) taken.add(e.y * floor.width + e.x);
  for (const r of rng.shuffle(usableRooms(floor, true).filter((q) => !busy.has(q.id)))) {
    const spots: { x: number; y: number }[] = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = y * floor.width + x;
      if (floor.tiles[i]?.type !== TileType.Floor || floor.tiles[i].roomId !== r.id || taken.has(i)) continue;
      const wall = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => getTile(floor, x + dx, y + dy)?.type === TileType.Wall);
      const door = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const t = getTile(floor, x + dx, y + dy)?.type;
        return t === TileType.DoorClosed || t === TileType.DoorOpen;
      });
      if (wall && !door) spots.push({ x, y });
    }
    if (!spots.length) continue;
    const at = rng.pick(spots);
    const roll = rng.next();
    const kind: LegacyKind = roll < 0.14 && floor.depth >= SHADE_MIN_DEPTH ? 'shade' : roll < 0.45 ? 'apparition' : 'remains';
    floor.legacy = { kind, who, x: at.x, y: at.y, roomId: r.id };
    const left = rng.next();
    const item = left < 0.45 ? createItemFromTemplate('oil_flask', allocId(), { identified: true })
      : left < 0.75 ? createItemFromTemplate('ration', allocId(), { identified: true })
      : createItemFromTemplate('gold', allocId(), { quantity: 8 + floor.depth * 2 });
    floor.groundItems.push({ x: at.x, y: at.y, item });
    if (kind === 'shade') {
      const near = spots.filter((s) => chebyshev(s.x, s.y, at.x, at.y) >= 1 && chebyshev(s.x, s.y, at.x, at.y) <= 3);
      const spot = near.length ? rng.pick(near) : null;
      if (spot) floor.enemies.push(makeShade(floor, who, allocId(), spot.x, spot.y, config.difficulty));
      else floor.legacy.kind = 'remains';
    }
    return floor.legacy;
  }
  return null;
}

/** A sleeping foe of this region with something of the hero about it: stout, quick, or sure of its aim. */
function makeShade(floor: DungeonFloor, who: LegacyTrace, id: string, x: number, y: number, difficulty: 'normal' | 'hard'): Enemy {
  const e = createEnemyFromTemplate(RISEN[floor.region], id, x, y, difficulty);
  e.aiState = 'sleeping';
  e.name = `What Is Left of ${who.name}`;
  if (who.heroClass === 'warrior' || who.heroClass === 'cleric') e.maxHp = e.hp = Math.round(e.maxHp * 1.2);
  else if (who.heroClass === 'rogue' || who.heroClass === 'duelist') e.moveSpeed = +(e.moveSpeed * 1.15).toFixed(2);
  else e.maxDmg = Math.round(e.maxDmg * 1.12);
  e.description = `It stands the way ${who.name} stood. It does not have the rest of them.`;
  return e;
}

const LAST_ACT: Record<HeroClass, string> = {
  warrior: 'The shield is on top, set down carefully.',
  mage: 'The stone round them is scorched in a neat half circle.',
  rogue: 'They are sitting with their back to the wall, facing the door.',
  huntress: 'Three arrows are laid out in a row, ready.',
  duelist: 'One glove is off.',
  cleric: 'The psalter is open at the last page.',
};

export function legacyLines(l: PlacedLegacy): string[] {
  const cls = HERO_CLASS_DEFS[l.who.heroClass].name;
  const by = l.who.slainBy;
  const lines = [`Bones, a burnt-out torch, and a name scratched in the floor: ${l.who.name}, ${cls}.`];
  if (l.kind === 'apparition') lines.push(`For a moment somebody pale is standing over them, looking down. You have seen that stance before.`);
  else if (l.kind === 'shade') lines.push('The bones are too few. Something in this room is wearing the rest.');
  else lines.push(LAST_ACT[l.who.heroClass]);
  lines.push(by.startsWith('the ') || /^(poison|burning|bleeding|fire|lava|starvation|toxic gas)$/.test(by) ? `Under the name, smaller: “It was ${by}.”` : `Under the name, smaller: “Mind the ${by}.”`);
  return lines;
}

/** Notice a trace by coming near it. Free, and once. */
export function tickLegacy(ctx: { floor: DungeonFloor; events: EventBus; log: (text: string, tone: 'info') => void }, hero: Hero): void {
  const l = ctx.floor.legacy;
  if (!l || l.met || chebyshev(hero.x, hero.y, l.x, l.y) > LEGACY_SIGHT) return;
  if (!getTile(ctx.floor, l.x, l.y)?.visible || !hasLineOfSight(ctx.floor, hero.x, hero.y, l.x, l.y, LEGACY_SIGHT + 1)) return;
  l.met = true;
  for (const line of legacyLines(l)) ctx.log(`🦴 ${line}`, 'info');
  if (l.kind === 'apparition') {
    const figures: EchoFigure[] = [{ pose: 'walk', path: [{ x: l.x, y: l.y }, { x: l.x, y: l.y }], delay: 0, secs: 3 }];
    ctx.events.emit({ type: 'echo', echo: 'legacy', x: l.x, y: l.y, figures });
  }
  ctx.events.emit({ type: 'legacy_met', id: l.who.id, name: l.who.name, kind: l.kind, x: l.x, y: l.y });
}
