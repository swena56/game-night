/**
 * Omens in the dark (dungeon identity round, 2026-12-20).
 *
 * The torch decides what you see; this decides what you hear. Every so often the hero hears one real, awake foe
 * that is out of sight: claws on stone to the north-east, chains to the west. The dimmer the flame, the more often
 * the dark speaks, and a guttering torch adds a line of plain unease when nothing is out there. Omens never lie
 * (every sound is a real foe, in the direction given) and never reveal a sleeping foe, so the dark is tense without
 * being unfair: it warns, it does not ambush.
 *
 * Pure function of the floor, the hero and the turn number: no random draws, so seeded runs and co-op lockstep
 * are unchanged. Competitive matches don't call it.
 */
import type { DungeonFloor, Enemy, EnemyKind, Hero } from './types';
import { chebyshev, inBounds, isPassable } from './fov';
import { effectiveStance, isGuttering, TORCH_DIM, torchFuel } from './light';

/** How far (Chebyshev) a hero can hear an unseen foe. */
export const HEAR_RANGE = 9;

export type DreadTier = 'calm' | 'uneasy' | 'tense' | 'haunted';

/** Map numeric dread (0..100) to a descriptive tier. */
export function dreadTier(dread: number): DreadTier {
  if (dread >= 75) return 'haunted';
  if (dread >= 50) return 'tense';
  if (dread >= 25) return 'uneasy';
  return 'calm';
}

/**
 * Update the hero's deterministic dread meter (0..100) for one turn.
 * Bright firelight calms dread; Low/Doused/guttering light steadily builds it.
 */
export function tickDread(hero: Hero, litBySconce = false): number {
  const cur = hero.dread ?? 0;
  const stance = effectiveStance(hero);
  const guttering = isGuttering(hero);
  const dim = torchFuel(hero) <= TORCH_DIM;
  let next = cur;
  if (guttering) {
    next = Math.min(100, cur + 3);
  } else if (litBySconce || stance === 'bright') {
    next = Math.max(0, cur - 4);
  } else if (stance === 'doused') {
    next = Math.min(100, cur + (dim ? 3 : 2));
  } else {
    // Low stance: builds slowly, faster when fuel is dim
    next = Math.min(dim ? 85 : 65, cur + 1);
  }
  hero.dread = next;
  return next;
}

/** Turns between omens: the weaker the flame (and higher the dread), the more often. */
export function omenInterval(h: Pick<Hero, 'torchFuel' | 'hunger' | 'torchStance' | 'dread'>): number {
  const dread = h.dread ?? 0;
  if (isGuttering(h) || dread >= 75) return 6;
  if (torchFuel(h) <= TORCH_DIM || dread >= 50) return 8;
  const st = effectiveStance(h);
  return st === 'doused' ? 9 : st === 'low' ? 11 : 16;
}

const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];

/** Compass word for a step (dx, dy) on the map (y grows southward). */
export function compass(dx: number, dy: number): string {
  if (dx === 0 && dy === 0) return 'here';
  const a = Math.atan2(dy, dx);
  const i = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  return DIRS[i];
}

/** What a foe sounds like when you can't see it. */
export function soundOf(kind: EnemyKind): string {
  if (/rat|swarm|bat/.test(kind)) return /bat/.test(kind) ? 'wings flutter' : 'something small skitters';
  if (/crab|scorpio|spinner|silt/.test(kind)) return 'claws click on stone';
  if (/skeleton|ghoul/.test(kind)) return 'bones scrape';
  if (/guard|binder|bulwark|warden/.test(kind)) return 'chains rattle';
  if (/automaton|golem|colossus/.test(kind)) return 'stone grinds on stone';
  if (/slime|mire/.test(kind)) return 'something wet slops along';
  if (/shade|phantom|succubus|herald|eye|vaelor/.test(kind)) return 'a voice whispers';
  if (/thief/.test(kind)) return 'soft footsteps pause';
  if (/gnoll/.test(kind)) return 'something sniffs the air';
  return 'something heavy shifts';
}

const UNEASE = [
  'Your shadow stretches and shrinks with the dying flame.',
  'The dark at the edge of the light seems closer than it was.',
  'You could swear the walls lean in when the flame dips.',
  'Every drip of water sounds like a footstep.',
];

const WHISPERS_TENSE = [
  'Faint whispering echoes from the corridor behind you, then cuts off.',
  'A cold draft brushes your neck where no passage opens.',
  'Something shifts just at the rim of your torchlight—and is gone.',
];

const WHISPERS_HAUNTED = [
  'A tall shadow flickers at the edge of your sight, vanishing as you turn.',
  'Hollow echoes repeat your own footsteps a beat too late.',
  'Darkness pools in the corners like watching eyes.',
];

export interface Omen {
  text: string;
  /** The foe heard (null for unease / dread cues with nothing there). */
  enemyId: string | null;
  kind: EnemyKind | null;
  /** A rough bearing for panning the sound: 3 tiles from the hero toward the foe (not its real tile). */
  x: number;
  y: number;
  /** Optional false shadow silhouette tile at the edge of FOV when dread is high. */
  shadow?: { x: number; y: number };
}

/** True when a foe is out of the party's sight (tile.visible is the party's current view in both engines). */
function unseen(floor: DungeonFloor, e: Enemy): boolean {
  return !floor.tiles[e.y * floor.width + e.x]?.visible;
}

/** Deterministically pick a visible passable tile near the rim of FOV for a false shadow glimpse. */
function pickEdgeShadowTile(floor: DungeonFloor, hero: Hero, turn: number): { x: number; y: number } | undefined {
  const candidates: { x: number; y: number }[] = [];
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy));
      if (d < 2 || d > 5) continue;
      const nx = hero.x + dx;
      const ny = hero.y + dy;
      if (!inBounds(floor, nx, ny)) continue;
      const cell = floor.tiles[ny * floor.width + nx];
      if (!cell?.visible || !isPassable(cell.type)) continue;
      if (floor.enemies.some((e) => e.hp > 0 && e.x === nx && e.y === ny)) continue;
      candidates.push({ x: nx, y: ny });
    }
  }
  if (candidates.length === 0) return undefined;
  return candidates[turn % candidates.length];
}

/**
 * The omen this hero hears this turn, or null. `who` is the subject for the line ('You', or a co-op player's name).
 */
export function hearOmen(floor: DungeonFloor, hero: Hero, turn: number, who = 'You'): Omen | null {
  const every = omenInterval(hero);
  if (turn <= 0 || turn % every !== 0) return null;
  let pick: Enemy | null = null;
  let pickScore = Infinity;
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly || e.aiState === 'sleeping' || e.ambushRoom !== undefined || !unseen(floor, e)) continue;
    const d = chebyshev(e.x, e.y, hero.x, hero.y);
    if (d > HEAR_RANGE || d < 2) continue;
    // a foe on the hunt is what matters most, then the nearest; ties by id so the pick never depends on list order
    const score = d - (e.aiState === 'hunting' ? 20 : 0);
    if (score < pickScore || (score === pickScore && pick && e.id < pick.id)) {
      pick = e;
      pickScore = score;
    }
  }
  const verb = who === 'You' ? 'hear' : 'hears';
  if (pick) {
    const d = chebyshev(pick.x, pick.y, hero.x, hero.y);
    const where = compass(pick.x - hero.x, pick.y - hero.y);
    const near = d <= 4 ? 'close by' : 'somewhere';
    const hunting = pick.aiState === 'hunting' ? ' It is coming closer.' : '';
    const sound = pick.isBoss ? 'something vast stirs' : soundOf(pick.kind);
    // the event carries only a rough bearing (3 tiles out along the compass line), never the foe's real tile, so
    // the client can pan the sound without learning a hidden position
    const ax = hero.x + Math.sign(pick.x - hero.x) * 3;
    const ay = hero.y + Math.sign(pick.y - hero.y) * 3;
    return { text: `👂 ${who} ${verb} ${sound} ${near} to the ${where}.${hunting}`, enemyId: pick.id, kind: pick.kind, x: ax, y: ay };
  }
  const dread = hero.dread ?? 0;
  const tier = dreadTier(dread);
  const slot = Math.floor(turn / every);
  if (tier === 'haunted' && slot % 2 === 0) {
    const line = WHISPERS_HAUNTED[(slot >> 1) % WHISPERS_HAUNTED.length];
    const shadow = pickEdgeShadowTile(floor, hero, turn);
    return { text: `👁️ ${line}`, enemyId: null, kind: null, x: shadow?.x ?? hero.x, y: shadow?.y ?? hero.y, shadow };
  }
  if (tier === 'tense' && slot % 2 === 0) {
    const line = WHISPERS_TENSE[(slot >> 1) % WHISPERS_TENSE.length];
    const shadow = pickEdgeShadowTile(floor, hero, turn);
    return { text: `🕯️ ${line}`, enemyId: null, kind: null, x: shadow?.x ?? hero.x, y: shadow?.y ?? hero.y, shadow };
  }
  if ((isGuttering(hero) || tier === 'uneasy') && slot % 3 === 0) {
    const line = UNEASE[Math.floor(slot / 3) % UNEASE.length];
    return { text: `🕯️ ${line}`, enemyId: null, kind: null, x: hero.x, y: hero.y };
  }
  return null;
}
