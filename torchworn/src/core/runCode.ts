/**
 * A run as one line of text: everything that decides what the dungeon will be and how the hero sets out, and the version
 * it was written on. Whoever pastes it plays the same challenge.
 *
 *   TW2|g=1|r=1|seed=TW-4K9M2X|class=mage|diff=hard|depth=15|omens=thin_mind|origin=debtor|asc=2|opt=heroic|k=3f9a
 *
 * `k` is a check on the rest, so a line cut short in a chat is refused and not half read. `TW1` cards from earlier
 * versions still open: they carry no version, and say so. Anything unknown (an omen from a later version) is left out
 * and named, never guessed at. Practice, scenarios, daily and weekly runs have no code: they are already the same for
 * everyone.
 */
import { CHALLENGE_DEFS, HERO_CLASS_DEFS, sanitizeChallenges } from './content';
import { ORIGIN_BY_ID, type OriginId } from './origins';
import { hashSeed } from './rng';
import { packRooms, unpackRooms } from './roomCode';
import { isSideRun, RUN_DEPTHS } from './runModes';
import type { RunRecord } from './runRecord';
import type { ChallengeId, GameConfig, HeroClass } from './types';
import { versionNote, type MadeWith } from './versions';

export interface RunSetup extends MadeWith {
  seed: string;
  /** Absent in an old card that named only a seed: the player's own choice stands. */
  heroClass?: HeroClass;
  difficulty: 'normal' | 'hard';
  maxDepth: number;
  challenges: ChallengeId[];
  origin?: OriginId;
  ascension: number;
  heroic: boolean;
  bossRush: boolean;
  mystery: boolean;
  knowsGenre?: boolean;
  /** Rooms its floors hold back (recentRooms.ts). */
  recentRooms?: string[];
}

export type ReadCode = { ok: true; setup: RunSetup; notes: string[] } | { ok: false; why: string };

const cleanSeed = (raw: string): string => raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
const check = (body: string): string => (hashSeed(body) >>> 0).toString(16).padStart(8, '0').slice(-4);

export const isRunCode = (raw: string): boolean => /^\s*TW\d+\s*\|/i.test(raw);

/** Runs that are the same for everyone already, or are not runs, have no code. */
export function canShare(cfg: GameConfig): boolean {
  return !isSideRun(cfg) && !/^(DAILY|WEEKLY)-/.test(cfg.seed);
}

/** What a run was set up with. An endless run is shared as the descent it began as. */
export function setupOf(cfg: GameConfig): RunSetup {
  return {
    gen: cfg.gen, rules: cfg.rules, seed: cfg.seed, heroClass: cfg.heroClass, difficulty: cfg.difficulty,
    maxDepth: (RUN_DEPTHS as readonly number[]).includes(cfg.maxDepth) ? cfg.maxDepth : 25,
    challenges: sanitizeChallenges(cfg.challenges ?? []), origin: cfg.origin, ascension: cfg.ascensionLevel ?? 0,
    heroic: Boolean(cfg.heroic), bossRush: Boolean(cfg.bossRush), mystery: Boolean(cfg.mysteryConsumables), knowsGenre: cfg.knowsGenre || undefined, recentRooms: cfg.recentRooms,
  };
}

/** The same, from a finished run. Records from before all of it was kept give what they have. */
export function setupOfRecord(r: RunRecord): RunSetup {
  return {
    gen: r.gen, rules: r.rules, seed: r.seed, heroClass: r.heroClass as HeroClass | undefined, difficulty: r.difficulty === 'hard' ? 'hard' : 'normal',
    maxDepth: (RUN_DEPTHS as readonly number[]).includes(r.maxDepth ?? 25) ? r.maxDepth ?? 25 : 25,
    challenges: sanitizeChallenges((r.challenges ?? []) as ChallengeId[]), origin: r.origin && ORIGIN_BY_ID.has(r.origin) ? (r.origin as OriginId) : undefined,
    ascension: r.ascension ?? 0, heroic: Boolean(r.heroic), bossRush: Boolean(r.bossRush), mystery: Boolean(r.mystery), knowsGenre: r.knowsGenre || undefined, recentRooms: unpackRooms(r.recentRooms),
  };
}

export function writeRunCode(s: RunSetup): string {
  const opt = [s.heroic && 'heroic', s.bossRush && 'rush', s.mystery && 'unlabelled', s.knowsGenre && 'seasoned'].filter(Boolean).join(',');
  const parts = ['TW2'];
  // a run begun before versions were noted stays unversioned: saying "this one" would be a guess
  if (s.gen !== undefined) parts.push(`g=${s.gen}`, `r=${s.rules ?? 0}`);
  parts.push(`seed=${cleanSeed(s.seed)}`);
  if (s.heroClass) parts.push(`class=${s.heroClass}`);
  parts.push(`diff=${s.difficulty}`, `depth=${s.maxDepth}`);
  // in the order they are listed, so the same challenge is always the same line
  const omens = CHALLENGE_DEFS.filter((c) => s.challenges.includes(c.id)).map((c) => c.id);
  if (omens.length) parts.push(`omens=${omens.join(',')}`);
  if (s.origin) parts.push(`origin=${s.origin}`);
  if (s.ascension) parts.push(`asc=${s.ascension}`);
  if (opt) parts.push(`opt=${opt}`);
  const held = packRooms(s.recentRooms);
  if (held) parts.push(`rooms=${held}`);
  const body = parts.join('|');
  return `${body}|k=${check(body)}`;
}

const int = (v: string | undefined): number | undefined => (v !== undefined && /^\d{1,6}$/.test(v) ? Number(v) : undefined);

export function readRunCode(raw: string): ReadCode {
  const text = raw.replace(/\s+/g, '');
  if (text.length > 600) return { ok: false, why: 'That is too long to be a run code.' };
  const head = /^TW(\d+)\|/i.exec(text);
  if (!head) return { ok: false, why: 'That is not a run code.' };
  const v = Number(head[1]);
  if (v > 2) return { ok: false, why: 'This code is from a newer version of the game.' };
  if (v === 2) {
    const m = /^(.*)\|k=([0-9a-f]{4})$/.exec(text);
    if (!m || check(m[1]) !== m[2]) return { ok: false, why: 'Part of this code is missing or changed. Copy the whole line again.' };
  }
  const f = new Map(text.split('|').slice(1).map((p) => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1)] as const));
  const seed = cleanSeed(f.get('seed') ?? '');
  if (!seed) return { ok: false, why: 'This code names no seed.' };
  if (/^(DAILY|WEEKLY)-/.test(seed)) return { ok: false, why: 'That is a daily or weekly seed: start it with its own button.' };
  const notes: string[] = [];
  const list = (k: string) => (f.get(k) ?? '').split(',').filter(Boolean);
  const cls = f.get('class');
  const heroClass = cls && Object.hasOwn(HERO_CLASS_DEFS, cls) ? (cls as HeroClass) : undefined;
  if (cls && !heroClass) notes.push('It names a hero this version does not have; choose your own.');
  const asked = list(v === 1 ? 'mut' : 'omens') as ChallengeId[];
  const challenges = sanitizeChallenges(asked);
  if (challenges.length < new Set(asked).size) notes.push('Some of its omens are unknown here or cannot be combined, and were left out.');
  const from = f.get('origin');
  const origin = from && ORIGIN_BY_ID.has(from) ? (from as OriginId) : undefined;
  if (from && !origin) notes.push('It names an origin this version does not have; it was left out.');
  const depth = int(f.get('depth'));
  const opt = list('opt');
  const setup: RunSetup = {
    gen: int(f.get('g')), rules: int(f.get('r')), seed, heroClass,
    difficulty: f.get('diff') === 'hard' ? 'hard' : 'normal',
    maxDepth: (RUN_DEPTHS as readonly number[]).includes(depth ?? 25) ? depth ?? 25 : 25,
    challenges, origin, ascension: Math.min(5, int(f.get('asc')) ?? 0),
    heroic: opt.includes('heroic'), bossRush: opt.includes('rush'), mystery: opt.includes('unlabelled'), knowsGenre: opt.includes('seasoned') || undefined, recentRooms: unpackRooms(f.get('rooms')),
  };
  const gap = versionNote(setup);
  if (gap) notes.unshift(gap);
  return { ok: true, setup, notes };
}

/** One line in words. */
export function setupLine(s: RunSetup): string {
  return [
    s.heroClass && HERO_CLASS_DEFS[s.heroClass].name,
    s.bossRush ? 'Boss Rush' : s.maxDepth === 25 ? 'Full descent' : `${s.maxDepth} floors`,
    `${s.difficulty === 'hard' ? 'Hard' : 'Normal'}${s.ascension ? ` A${s.ascension}` : ''}`,
    s.heroic && 'Heroic', s.origin && ORIGIN_BY_ID.get(s.origin)?.name, s.mystery && 'Unlabelled',
    ...s.challenges.map((id) => CHALLENGE_DEFS.find((c) => c.id === id)?.name),
  ].filter(Boolean).join(' · ');
}
