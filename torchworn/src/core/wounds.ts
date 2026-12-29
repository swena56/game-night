/**
 * What rest can and can't mend.
 *
 * Health used to come back to full by waiting, so only a fight that killed could matter: heroes left nearly every floor at
 * 94-100% health, two turns in five were rest, and healing, hearths and a merchant's care had nothing to do
 * (docs/descent-1.3.md). Now a body mends itself only so far by the light it carries. The rest takes something the
 * dungeon has to give:
 *
 *   a fire of the place   a sconce you kindled, a hearth, a vigil candle, a sanctuary or an open shop, close by. Each floor has
 *                         only so much of this warmth (FIRE_MEND), so it is a place to go back to, not a tap.
 *   something you carry   a healing draught, food, a merchant's care: these heal as they always did.
 *   a ring or a relic     the Ring of Regeneration and the Aether Chalice know no such line.
 *
 * It never takes health away, and never touches the first two floors. Shared by solo and co-op. Competitive matches, boss
 * practice, scenarios and Boss Rush keep the old rule: they are one fight at a time.
 */
import { workingArtifact, wornRing } from './equipment';
import { illuminationAt, isRefuge, type LightKind } from './illumination';
import type { DungeonFloor, Hero } from './types';

/** Share of full health rest reaches by the hero's own torch. */
export const REST_LINE = { normal: 0.75, hard: 0.6 } as const;
/** Floors on which rest still mends everything: nobody should meet this rule before they have met a sconce. */
export const REST_FREE_DEPTH = 2;
/** Health one floor's fires can give one hero past the line, as a share of full health. */
export const FIRE_MEND = 0.15;
/** How close a fire has to be, in tiles. */
export const FIRE_REACH = 2;

const FIRES: ReadonlySet<LightKind> = new Set<LightKind>(['sconce', 'hearth', 'candle', 'brazier']);

type Mending = Pick<Hero, 'id' | 'x' | 'y' | 'hp' | 'maxHp' | 'inventory' | 'equipment' | 'threeSlots'>;

/** A fire that isn't the hero's own torch, within arm's reach, or a safe lit place. */
export function byAFire(floor: DungeonFloor, x: number, y: number): boolean {
  const light = illuminationAt(floor, x, y);
  if (isRefuge(floor, x, y, light)) return true;
  return light.sources.some((s) => FIRES.has(s.kind) && Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) <= FIRE_REACH);
}

/** Health this floor's fires can still give this hero past the line. */
export function warmthLeft(floor: Pick<DungeonFloor, 'warmth'>, h: Pick<Hero, 'id' | 'maxHp'>): number {
  return Math.max(0, Math.round(h.maxHp * FIRE_MEND) - (floor.warmth?.[h.id] ?? 0));
}

/** Health rest reaches here by the hero's own light alone. */
export function restLine(floor: Pick<DungeonFloor, 'depth'>, h: Pick<Mending, 'maxHp' | 'inventory' | 'equipment' | 'threeSlots'>, difficulty: 'normal' | 'hard'): number {
  if (floor.depth <= REST_FREE_DEPTH) return h.maxHp;
  if (wornRing(h, 'ring_regeneration') || workingArtifact(h, 'artifact_chalice')) return h.maxHp;
  return Math.ceil(h.maxHp * REST_LINE[difficulty]);
}

export interface Mend {
  /** Health rest can reach on this spot. */
  upTo: number;
  /** What holds it there: nothing, the hero's own light, or fires with no more warmth to give. */
  held: null | 'line' | 'spent';
}

export function mendHere(floor: DungeonFloor, h: Mending, difficulty: 'normal' | 'hard'): Mend {
  const line = restLine(floor, h, difficulty);
  if (line >= h.maxHp) return { upTo: h.maxHp, held: null };
  // the light is only worked out for a hero who has come to the line
  if (h.hp < line) return { upTo: line, held: 'line' };
  if (!byAFire(floor, h.x, h.y)) return { upTo: line, held: 'line' };
  const left = warmthLeft(floor, h);
  return left > 0 ? { upTo: Math.min(h.maxHp, h.hp + left), held: h.hp + left >= h.maxHp ? null : 'spent' } : { upTo: line, held: 'spent' };
}

/** One point of natural healing, if this spot allows it. Returns what was gained. */
export function mendTick(floor: DungeonFloor, h: Mending & { hp: number }, difficulty: 'normal' | 'hard' | null, amount = 1): number {
  if (h.hp >= h.maxHp) return 0;
  const to = difficulty === null ? h.maxHp : mendHere(floor, h, difficulty).upTo;
  const got = Math.min(amount, Math.max(0, to - h.hp));
  if (got <= 0) return 0;
  h.hp += got;
  if (difficulty !== null) {
    const past = h.hp - Math.max(restLine(floor, h, difficulty), h.hp - got);
    if (past > 0) (floor.warmth ??= {})[h.id] = (floor.warmth[h.id] ?? 0) + past;
  }
  return got;
}
