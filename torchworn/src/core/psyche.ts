/**
 * What low sanity makes a hero see and hear. Presentation only: a cue is an event for one player's screen and
 * speakers, chosen by a pure function of the floor, the hero and the turn, so replays and co-op peers agree and no
 * random draw is spent.
 *
 * The line that must hold: nothing here ever speaks for the game. Cues never name a foe, an item, a number or an
 * outcome. A real foe heard in the dark is the 👂 line in darkOmens.ts, and that one is always true.
 */
import { getTile, isPassable } from './fov';
import { hashSeed } from './rng';
import { sanityOf, sanityTier } from './sanity';
import type { DungeonFloor, Hero } from './types';

export type PsycheCueKind = 'whisper' | 'footsteps' | 'creak' | 'breath' | 'shadow' | 'silhouette';

export interface PsycheCue {
  kind: PsycheCueKind;
  x: number;
  y: number;
  /** 1 uneasy .. 4 fractured */
  tier: number;
  /** A line for the log, now and then. */
  text?: string;
}

/** Turns between cues, by sanity tier (composed never has any). */
export const CUE_EVERY = [0, 15, 11, 8, 6] as const;

const POOL: readonly (readonly PsycheCueKind[])[] = [
  [],
  ['creak', 'footsteps', 'shadow'],
  ['whisper', 'footsteps', 'shadow', 'creak', 'breath'],
  ['whisper', 'silhouette', 'footsteps', 'breath', 'shadow'],
  ['silhouette', 'whisper', 'breath', 'footsteps', 'shadow'],
];

const LINES: Record<PsycheCueKind, readonly string[]> = {
  whisper: ['Whispering, from the way you came. It stops when you do.', 'Someone says a word you nearly know.', 'A murmur runs along the wall and is gone.'],
  footsteps: ['Your footsteps go on for one step after you stop.', 'Something keeps pace with you, just out of time.', 'Every drip of water sounds like a footstep.'],
  creak: ['Timber groans somewhere. There is no timber here.', 'The stone settles, the way a chair does when someone sits.'],
  breath: ['A breath, close to your ear. It is not yours.', 'The dark breathes out. It is cold.'],
  shadow: ['Your shadow moves a little after you do.', 'The dark at the edge of the light seems closer than it was.', 'A shadow slides along the wall and does not come back.'],
  silhouette: ['Someone is standing at the edge of your sight. No one is.', 'A tall shape watches from the dark. When you look, it is only the dark.'],
};

const mix = (seed: number, turn: number, salt: number) => hashSeed(`${seed}:${turn}:${salt}`);

/** A seen tile near the rim of sight for a shape to stand on, never one with a foe, an item or anything to use. */
function rimTile(floor: DungeonFloor, hero: Hero, pick: number): { x: number; y: number } | null {
  const out: { x: number; y: number; d: number }[] = [];
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const d = Math.max(Math.abs(dx), Math.abs(dy));
    if (d < 2) continue;
    const x = hero.x + dx, y = hero.y + dy;
    const c = getTile(floor, x, y);
    if (!c?.visible || !isPassable(c.type)) continue;
    if (floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y) || floor.groundItems.some((g) => g.x === x && g.y === y)) continue;
    out.push({ x, y, d });
  }
  if (!out.length) return null;
  const far = Math.max(...out.map((t) => t.d));
  const rim = out.filter((t) => t.d >= Math.max(2, far - 1));
  return rim[pick % rim.length];
}

/** The cue this hero gets this turn, or null. */
export function psycheCue(floor: DungeonFloor, hero: Hero, turn: number): PsycheCue | null {
  const tier = sanityTier(sanityOf(hero));
  const every = CUE_EVERY[tier];
  if (!every || turn <= 0 || turn % every !== 0) return null;
  // a fight is loud enough: nothing imagined talks over a foe in reach
  if (floor.enemies.some((e) => e.hp > 0 && !e.isAlly && e.aiState === 'hunting' && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) <= 3)) return null;
  const slot = Math.floor(turn / every);
  const pool = POOL[tier];
  // walk the pool in order from a per-floor start, so the same cue never comes twice running
  let kind = pool[(slot + (mix(floor.seed, 0, 1) % pool.length)) % pool.length];
  const h = mix(floor.seed, turn, 2);
  let at: { x: number; y: number } | null = null;
  if (kind === 'shadow' || kind === 'silhouette') {
    at = rimTile(floor, hero, h);
    if (!at) kind = 'whisper';
  }
  if (!at) {
    // a sound: a bearing three tiles off, which may well be inside a wall
    const a = ((h % 8) * Math.PI) / 4;
    at = { x: hero.x + Math.round(Math.cos(a) * 3), y: hero.y + Math.round(Math.sin(a) * 3) };
  }
  const line = slot % 3 === 0 ? `🕯️ ${LINES[kind][(h >>> 3) % LINES[kind].length]}` : undefined;
  return { kind, x: at.x, y: at.y, tier, text: line };
}
