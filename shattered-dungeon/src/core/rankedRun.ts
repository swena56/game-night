/**
 * Daily and weekly expeditions with a verified leaderboard (content expansion §11).
 *
 * A ranked run is an ordinary solo run on the period's shared seed with the canonical setup (no Hearth unlocks, no
 * omens, normal difficulty, full length) so every entry on a board played the same dungeon. While it is played, every
 * top-level call the UI makes on the engine is recorded into the run's own state (so it survives saves and resumes).
 * The leaderboard never takes a score from the client: the server replays the recorded calls on a fresh engine and
 * ranks what the replay produced. A run that cannot be reproduced is refused, never "adjusted".
 *
 * No streaks: missing a day or a week costs nothing, and a board only ever shows the period's best runs.
 */
import { GameEngine } from './engine';
import { hashSeed, SeededRNG } from './rng';
import type { ChallengeMutatorId, GameConfig, HeroClass } from './types';

export type BoardKind = 'daily' | 'weekly';

export interface MutatorDef {
  id: ChallengeMutatorId;
  name: string;
  icon: string;
  desc: string;
  scoreMult: number;
}

export const MUTATOR_DEFS: Record<ChallengeMutatorId, MutatorDef> = {
  glass_cannon: { id: 'glass_cannon', name: 'Glass Cannon', icon: '💥', desc: '+35% damage dealt, but -25% max HP.', scoreMult: 1.2 },
  endless_fog: { id: 'endless_fog', name: 'Endless Fog', icon: '🌫️', desc: 'Torch burns 25% faster and -1 sight range, but +25% score.', scoreMult: 1.25 },
  double_bounties: { id: 'double_bounties', name: 'Double Bounties', icon: '🪙', desc: 'Floor bounties pay 2× gold, but each floor spawns an extra elite.', scoreMult: 1.15 },
  ember_surge: { id: 'ember_surge', name: 'Ember Surge', icon: '⚡', desc: 'Wands and weapon arts deal +25% damage, but foes have +20% HP.', scoreMult: 1.15 },
  iron_gauntlet: { id: 'iron_gauntlet', name: 'Iron Gauntlet', icon: '🛡️', desc: '+2 armor, but healing potions restore 25% less HP.', scoreMult: 1.2 },
};

export const MUTATOR_IDS = Object.keys(MUTATOR_DEFS) as ChallengeMutatorId[];

/** #46: Deterministically pick the curated mutator for a daily or weekly seed. */
export function curatedMutatorForSeed(seed: string): ChallengeMutatorId | null {
  if (!/^(DAILY|WEEKLY)-/.test(seed)) return null;
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed('mutator')) >>> 0);
  return rng.pick(MUTATOR_IDS);
}

export interface RankedBoard {
  kind: BoardKind;
  /** 2026-12-20 or 2026-W51 */
  period: string;
  /** daily:2026-12-20 or daily:2026-12-20:glass_cannon */
  id: string;
  mutator?: ChallengeMutatorId;
}

export interface RankedAction {
  m: string;
  a: unknown[];
}

export interface RankedLog {
  v: 1;
  /** The engine's danger-confirm setting when the run began (later changes are recorded as actions). */
  confirmDangers: boolean;
  actions: RankedAction[];
}

export interface RankedEntry {
  name: string;
  heroClass: HeroClass;
  score: number;
  depth: number;
  turns: number;
  status: 'victory' | 'dead';
  at: string;
}

export interface RankedSubmission {
  name: string;
  config: GameConfig;
  log: RankedLog;
  /** What the client believes happened: only compared against the replay, never stored. */
  claimed: { score: number; depth: number; turns: number; status: string };
}

/** Longest run accepted (a full run is ~10–30k calls); a hard cap keeps one replay from hogging the server. */
export const RANKED_MAX_ACTIONS = 80_000;
const CONFIRM = '@confirmDangers';
/** Calls that read and never change the run; not recorded. */
const READS = /^(get|is|has|can|evaluate|export|groundItemsHere|freeSlots|packCapacity|getDisplayName|checkAchievements|describe|preview|peek|list)/;
/** Never part of an honest run. */
const FORBIDDEN = /^(debug|load|fromState|soak)/i;

// ---------------------------------------------------------------- periods

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function dailyKey(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** ISO-8601 week, UTC: 2026-W51. */
export function isoWeekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((t.getTime() - yearStart) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${pad(week)}`;
}

export function weeklySeed(now = new Date()): string {
  return `WEEKLY-${isoWeekKey(now)}`;
}

export function rankedBoardForSeed(seed: string, mutators?: readonly ChallengeMutatorId[]): RankedBoard | null {
  const mut = mutators && mutators.length === 1 && MUTATOR_DEFS[mutators[0]] ? mutators[0] : undefined;
  const suffix = mut ? `:${mut}` : '';
  let m = /^DAILY-(\d{4}-\d{2}-\d{2})$/.exec(seed);
  if (m) return { kind: 'daily', period: m[1], id: `daily:${m[1]}${suffix}`, mutator: mut };
  m = /^WEEKLY-(\d{4}-W\d{2})$/.exec(seed);
  if (m) return { kind: 'weekly', period: m[1], id: `weekly:${m[1]}${suffix}`, mutator: mut };
  return null;
}

/** A board takes runs in its own period and the one after (a run started before midnight may end after it). */
export function boardOpen(board: RankedBoard, now = new Date()): boolean {
  if (board.kind === 'daily') {
    const prev = new Date(now.getTime() - 86400000);
    return board.period === dailyKey(now) || board.period === dailyKey(prev);
  }
  const prev = new Date(now.getTime() - 7 * 86400000);
  return board.period === isoWeekKey(now) || board.period === isoWeekKey(prev);
}

// ---------------------------------------------------------------- canonical setup

const CLASSES: readonly HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'] as HeroClass[];

/** Why this config can't go on a board, or null. */
export function rankedConfigProblem(cfg: GameConfig): string | null {
  if (!rankedBoardForSeed(cfg.seed, cfg.mutators)) return 'not a daily or weekly seed';
  if (!CLASSES.includes(cfg.heroClass)) return 'unknown class';
  if (cfg.difficulty !== 'normal') return 'ranked runs are on normal difficulty';
  if ((cfg.maxDepth ?? 25) !== 25) return 'ranked runs are full length';
  if (cfg.bossRush || cfg.endless || cfg.heroic) return 'ranked runs are plain expeditions';
  if ((cfg.ascensionLevel ?? 0) !== 0) return 'no ascension on a board';
  if (cfg.challenges?.length) return 'no omens on a board';
  if (cfg.mutators && cfg.mutators.length > 0) {
    if (cfg.mutators.length > 1 || !MUTATOR_DEFS[cfg.mutators[0]]) return 'invalid mutator for ranked board';
  }
  for (const k of ['unlockedBoons', 'unlockedRelics', 'unlockedEncounters', 'unlockedKits'] as const) {
    const v = (cfg as unknown as Record<string, unknown>)[k];
    if (Array.isArray(v) && v.length) return 'Hearth unlocks are off on a board';
  }
  if (cfg.altKit) return 'Hearth kits are off on a board';
  return null;
}

/** The only config a board replays with: built from the seed, class, and optional mutator alone. */
export function canonicalRankedConfig(seed: string, heroClass: HeroClass, mutators: ChallengeMutatorId[] = []): GameConfig {
  return { seed, heroClass, difficulty: 'normal', maxDepth: 25, mutators: [...mutators], unlockedBoons: [], unlockedRelics: [], unlockedEncounters: [], unlockedKits: [], altKit: false } as GameConfig;
}

// ---------------------------------------------------------------- recording

/**
 * Record every top-level call on this engine into `log` (nested calls the engine makes to itself are not recorded,
 * so a replay applies each exactly once), and changes to `confirmDangers`.
 */
export function attachRecorder(eng: GameEngine, log: RankedLog): void {
  const target = eng as unknown as Record<string, unknown> & { __ranked?: boolean };
  if (target.__ranked) return;
  target.__ranked = true;
  let depth = 0;
  const proto = GameEngine.prototype as unknown as Record<string, unknown>;
  for (const name of Object.getOwnPropertyNames(GameEngine.prototype)) {
    if (name === 'constructor' || typeof proto[name] !== 'function' || READS.test(name)) continue;
    const orig = proto[name] as (...a: unknown[]) => unknown;
    target[name] = function (this: GameEngine, ...args: unknown[]) {
      if (depth === 0 && log.actions.length < RANKED_MAX_ACTIONS + 1) {
        let a: unknown[];
        try {
          a = JSON.parse(JSON.stringify(args)) as unknown[];
        } catch {
          a = [];
        }
        log.actions.push({ m: name, a });
      }
      depth++;
      try {
        return orig.apply(this, args);
      } finally {
        depth--;
      }
    };
  }
  let confirm = eng.confirmDangers;
  Object.defineProperty(eng, 'confirmDangers', {
    configurable: true,
    get: () => confirm,
    set: (v: boolean) => {
      if (v !== confirm && depth === 0) log.actions.push({ m: CONFIRM, a: [Boolean(v)] });
      confirm = Boolean(v);
    },
  });
}

// ---------------------------------------------------------------- verification

export type VerifyResult = { ok: true; board: RankedBoard; entry: RankedEntry } | { ok: false; reason: string };

export function cleanName(name: unknown): string {
  const s = typeof name === 'string' ? name.replace(/[^\p{L}\p{N} _'.-]/gu, '').trim().slice(0, 20) : '';
  return s || 'Wanderer';
}

/** Replay a submission on a fresh engine; the board entry is built from the replay alone. */
export function verifyRankedRun(sub: RankedSubmission, now = new Date()): VerifyResult {
  if (!sub || typeof sub !== 'object' || !sub.config || !sub.log || !Array.isArray(sub.log.actions)) return { ok: false, reason: 'malformed submission' };
  const board = rankedBoardForSeed(String(sub.config.seed), sub.config.mutators);
  if (!board) return { ok: false, reason: 'not a daily or weekly seed' };
  if (!boardOpen(board, now)) return { ok: false, reason: 'that board has closed' };
  const problem = rankedConfigProblem(sub.config);
  if (problem) return { ok: false, reason: problem };
  if (sub.log.actions.length > RANKED_MAX_ACTIONS) return { ok: false, reason: 'run too long to verify' };
  const eng = new GameEngine(canonicalRankedConfig(sub.config.seed, sub.config.heroClass, sub.config.mutators ?? []));
  eng.confirmDangers = Boolean(sub.log.confirmDangers);
  const api = eng as unknown as Record<string, unknown>;
  const proto = GameEngine.prototype as unknown as Record<string, unknown>;
  for (const act of sub.log.actions) {
    if (!act || typeof act.m !== 'string' || !Array.isArray(act.a)) return { ok: false, reason: 'malformed action' };
    if (act.m === CONFIRM) {
      eng.confirmDangers = Boolean(act.a[0]);
      continue;
    }
    if (FORBIDDEN.test(act.m) || READS.test(act.m) || act.m === 'constructor' || typeof proto[act.m] !== 'function') return { ok: false, reason: `refused call ${act.m}` };
    try {
      (api[act.m] as (...a: unknown[]) => unknown).apply(eng, act.a);
    } catch {
      return { ok: false, reason: `the run could not be reproduced (${act.m})` };
    }
  }
  const st = eng.exportState();
  if (st.status === 'playing') return { ok: false, reason: 'the run has not ended' };
  const c = sub.claimed ?? ({} as RankedSubmission['claimed']);
  if (st.score !== Number(c.score) || st.hero.deepestFloor !== Number(c.depth) || st.status !== c.status) {
    return { ok: false, reason: 'the replay does not match the claimed result' };
  }
  return {
    ok: true,
    board,
    entry: { name: cleanName(sub.name), heroClass: st.hero.heroClass, score: st.score, depth: st.hero.deepestFloor, turns: st.turn, status: st.status as 'victory' | 'dead', at: now.toISOString() },
  };
}

// ---------------------------------------------------------------- boards

export const BOARD_SIZE = 50;

/** Insert into a board: one entry per name (their best), highest score first, capped. Returns the new board and the rank (1-based) or 0. */
export function insertEntry(board: readonly RankedEntry[], e: RankedEntry): { board: RankedEntry[]; rank: number } {
  const others = board.filter((x) => x.name !== e.name);
  const prev = board.find((x) => x.name === e.name);
  const keep = prev && prev.score >= e.score ? prev : e;
  const next = [...others, keep].sort((a, b) => b.score - a.score || a.turns - b.turns).slice(0, BOARD_SIZE);
  const rank = next.indexOf(keep) + 1;
  return { board: next, rank: keep === e ? rank : 0 };
}
