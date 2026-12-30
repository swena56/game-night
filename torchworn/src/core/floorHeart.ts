/**
 * A floor's question (roadmap TW-808). Every ordinary floor holds several things that could be asked of a hero; one of
 * them is its heart, and the floor says so once, near the stairs, by something heard, smelt or seen, and roughly where
 * from. Nothing is built or marked for it, and there is no list to tick off. Each costs something that has to be
 * weighed: health, light, a clear head, or a fight that could be walked past.
 *
 * It is settled when the heroes arrive and not when the floor is made, because only then is it known what the last
 * floor asked: never the same kind twice running. Both engines call `askFloor` on a first visit.
 */
import { chebyshev } from './fov';
import { compass } from './darkOmens';
import { hashSeed } from './rng';
import type { SituationId } from './situations';
import type { DungeonFloor } from './types';

export type HeartKind = 'situation' | 'sleepers' | 'guard_post' | 'way' | 'strange' | 'meeting' | 'treasury' | 'altar' | 'ritual' | 'cursed_chest' | 'elite';

export interface FloorHeart {
  kind: HeartKind;
  x: number;
  y: number;
  /** A hero has been there. */
  met?: boolean;
}

/** `%` is where it comes from, as in "the north-east". */
const SITUATION_SAYS: Record<SituationId, string> = {
  flooded_hall: '💧 A lot of water is moving, somewhere to %.',
  powder_store: '🛢️ The draught from % smells of lamp oil and powder.',
  overgrown_den: '🌾 Dry grass rustles to %, and something turns over in it.',
  dead_sanctuary: '🕯️ A cold comes from % that your torch does nothing about.',
  choked_cellar: '🌫️ The air from % tastes foul, and it isn’t moving.',
};
const SAYS: Record<Exclude<HeartKind, 'situation'>, string> = {
  sleepers: '😴 Slow breathing, more than one of them, from % where no light shows.',
  guard_post: '🏮 Mail shifts to %, where the lamps have been let go out. Somebody is standing very still.',
  way: '🧱 Air whistles through a wall to %. Whatever closed it did not use a key.',
  strange: '🔔 One sound to % does not belong with the rest of this floor.',
  meeting: '🗣️ Somebody is humming to %, and not to themselves.',
  treasury: '💎 Crystal sings thinly to %. Whoever holds the key to it is walking about.',
  altar: '🩸 Candle smoke hangs to %. Somebody still brings things to the altar there.',
  ritual: '🔥 Cold lamps stand in a ring to %, waiting to be lit.',
  cursed_chest: '🟣 A violet light comes and goes to %.',
  elite: '👣 One tread to % is heavier than the others.',
};

/** Everything on this floor that could be its heart. An elite only when there is nothing else: it walks about. */
export function heartsOf(floor: DungeonFloor): FloorHeart[] {
  const out: FloorHeart[] = [];
  const add = (kind: HeartKind, at: { x: number; y: number } | undefined) => { if (at) out.push({ kind, x: at.x, y: at.y }); };
  add('situation', floor.situation);
  add('sleepers', floor.sleepers);
  add('guard_post', floor.guardPost);
  const way = floor.ways?.find((w) => !w.open);
  add('way', way && { x: way.fx, y: way.fy });
  add('strange', floor.strange?.done ? undefined : floor.strange);
  add('meeting', floor.meeting?.done ? undefined : floor.meeting);
  const vault = floor.treasuries?.find((t) => !t.opened);
  add('treasury', vault && { x: vault.gateX, y: vault.gateY });
  add('altar', floor.shrines?.find((s) => !s.used && s.kind !== 'spring'));
  add('ritual', floor.rituals?.find((r) => !r.done));
  add('cursed_chest', floor.chests.find((c) => c.cursed && !c.opened));
  if (!out.length) add('elite', floor.enemies.find((e) => e.isElite && !e.isBoss && !e.isAlly && e.hp > 0));
  // what stands in the doorway of the stairs is no question
  return out.filter((h) => chebyshev(h.x, h.y, floor.entrance.x, floor.entrance.y) > 4);
}

/**
 * On a first visit: choose the floor's heart and return the line that tells of it. `before` is what the floor above asked.
 * Null when the floor has nothing to ask but what the last one did.
 */
export function askFloor(floor: DungeonFloor, before: HeartKind | undefined, from: { x: number; y: number } = floor.entrance): string | null {
  if (floor.heart || floor.enemies.some((e) => e.isBoss)) return null;
  const all = heartsOf(floor).filter((h) => h.kind !== before);
  if (!all.length) return null;
  const heart = all[hashSeed(`${floor.seed}|heart`) % all.length];
  floor.heart = heart;
  const says = heart.kind === 'situation' ? SITUATION_SAYS[floor.situation!.id] : SAYS[heart.kind];
  return says.replace('%', `the ${compass(heart.x - from.x, heart.y - from.y)}`);
}

/** Once a hero stands by it. Kept for the run's figures and the test players. */
export function meetHeart(floor: DungeonFloor, heroes: readonly { x: number; y: number; hp: number }[]): void {
  const h = floor.heart;
  if (h && !h.met && heroes.some((p) => p.hp > 0 && chebyshev(p.x, p.y, h.x, h.y) <= 2)) h.met = true;
}

/** Things that are not this floor's heart speak more quietly when they come into view: the line, without the scroll. */
export const speaksUp = (floor: DungeonFloor, at: { x: number; y: number }): boolean => !floor.heart || (floor.heart.x === at.x && floor.heart.y === at.y);
