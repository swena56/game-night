import type { GameState } from './types';

/** A snapshot taken as the hero arrives on a floor; the summary diffs consecutive ones. */
export interface FloorMark {
  depth: number;
  turn: number;
  kills: number;
  damageTaken: number;
  gold: number;
  level: number;
}

/** Recent harm event recorded for the death-recap timeline. */
export interface HarmEvent {
  turn: number;
  depth: number;
  source: string;
  amount: number;
  hpAfter: number;
}

export interface RunStats {
  floors: FloorMark[];
  /** Damage the hero took, keyed by what dealt it ("gnoll brute", "poison", …). */
  damageBySource: Record<string, number>;
  /** Last 6 damage events for the death-recap timeline. */
  recentHarm?: HarmEvent[];
  /** Run counters for "win without…" achievements and quest badges (phase 4). */
  potions?: number;
  upgrades?: number;
  quests?: number;
  flawless?: boolean;
  rescues?: number;
  tacticalHits?: { flanks: number; openings: number; counters: number };
  /** Marked attacks the hero was initially standing in and had moved clear of when they resolved. */
  telegraphsEvaded?: number;
  /** Total HP restored from potions, food, springs, and relics. */
  healingConsumed?: number;
  /** Total torch fuel burned during the expedition. */
  torchOilUsed?: number;
  /** Concise chronological milestones (subclass, bosses, relics, shrines). */
  milestones?: string[];
  /** Boss-specific environmental counterplay achievements earned this run. */
  bossCounterplays?: string[];
}

export function recordBossCounterplay(state: GameState, id: string): void {
  const rs = ensure(state);
  const list = (rs.bossCounterplays ??= []);
  if (!list.includes(id)) list.push(id);
}

export function recordHealing(state: GameState, amount: number): void {
  if (!(amount > 0)) return;
  const rs = ensure(state);
  rs.healingConsumed = (rs.healingConsumed ?? 0) + amount;
}

export function recordTorchOil(state: GameState, amount: number): void {
  if (!(amount > 0)) return;
  const rs = ensure(state);
  rs.torchOilUsed = (rs.torchOilUsed ?? 0) + amount;
}

/** The floor number to show a player. Side branches are filed under made-up keys (1071, 1072…), which must never show. */
export function floorNumber(state: Pick<GameState, 'currentDepth' | 'floors'>): number {
  return state.floors[state.currentDepth]?.depth ?? state.currentDepth;
}

export function recordMilestone(state: GameState, label: string): void {
  const rs = ensure(state);
  const list = (rs.milestones ??= []);
  list.push(`F${floorNumber(state)}: ${label}`);
  if (list.length > 40) list.shift();
}

export function recordTelegraphEvaded(state: GameState): void {
  const rs = ensure(state);
  rs.telegraphsEvaded = (rs.telegraphsEvaded ?? 0) + 1;
}

/** Count resolved melee hits, with separate categories when a hit qualifies for more than one. */
export function recordTacticalHit(state: GameState, tactical: { flank: boolean; opening: boolean; recovery: boolean }): void {
  if (!tactical.flank && !tactical.opening && !tactical.recovery) return;
  const rs = ensure(state);
  const hits = rs.tacticalHits ??= { flanks: 0, openings: 0, counters: 0 };
  if (tactical.flank) hits.flanks++;
  if (tactical.opening) hits.openings++;
  if (tactical.recovery) hits.counters++;
}

/** Bump a run counter (creates the run stats for older saves). */
export function bumpRunCounter(state: GameState, key: 'potions' | 'upgrades' | 'quests' | 'rescues', by = 1): void {
  const rs = ensure(state);
  rs[key] = (rs[key] ?? 0) + by;
}

export function markFlawless(state: GameState): void {
  ensure(state).flawless = true;
}

export interface FloorTimelineRow {
  depth: number;
  turns: number;
  kills: number;
  damageTaken: number;
  gold: number;
  levels: number;
  /** True for the floor the run ended on. */
  last: boolean;
}

function mark(state: GameState, depth: number): FloorMark {
  const h = state.hero;
  return { depth, turn: state.turn, kills: h.kills, damageTaken: h.damageTaken, gold: h.gold, level: h.level };
}

function ensure(state: GameState): RunStats {
  if (!state.runStats) {
    // Older saves: start the timeline where we are, so the totals still add up
    state.runStats = { floors: [mark(state, floorNumber(state))], damageBySource: {} };
  }
  return state.runStats;
}

/** Call when the hero arrives on a floor (descend, ascend, teleport, Boss Rush stage). */
export function recordFloor(state: GameState, depth: number): void {
  depth = state.floors[depth]?.depth ?? depth;
  const rs = ensure(state);
  const prev = rs.floors[rs.floors.length - 1];
  if (prev && prev.depth === depth && prev.turn === state.turn) return;
  rs.floors.push(mark(state, depth));
  // Bound save size on very long Endless runs
  if (rs.floors.length > 120) rs.floors.splice(1, rs.floors.length - 120);
}

export function recordHeroDamage(state: GameState, source: string, amount: number): void {
  if (!(amount > 0)) return;
  const rs = ensure(state);
  const key = (source || 'unknown').trim().toLowerCase().slice(0, 40) || 'unknown';
  rs.damageBySource[key] = (rs.damageBySource[key] ?? 0) + amount;
  if (!rs.recentHarm) rs.recentHarm = [];
  rs.recentHarm.push({
    turn: state.turn,
    depth: floorNumber(state),
    source: key,
    amount,
    hpAfter: state.hero.hp,
  });
  if (rs.recentHarm.length > 6) rs.recentHarm.splice(0, rs.recentHarm.length - 6);
}

/** One row per floor visit, oldest first; the last row runs to the current state. */
export function floorTimeline(state: GameState): FloorTimelineRow[] {
  const rs = ensure(state);
  const marks = [...rs.floors, mark(state, floorNumber(state))];
  const rows: FloorTimelineRow[] = [];
  for (let i = 0; i < marks.length - 1; i++) {
    const a = marks[i];
    const b = marks[i + 1];
    rows.push({
      depth: a.depth,
      turns: Math.max(0, b.turn - a.turn),
      kills: Math.max(0, b.kills - a.kills),
      damageTaken: Math.max(0, b.damageTaken - a.damageTaken),
      gold: Math.max(0, b.gold - a.gold),
      levels: Math.max(0, b.level - a.level),
      last: i === marks.length - 2,
    });
  }
  return rows;
}

/** Sources of damage taken, biggest first, with the tail folded into "other". */
export function damageBreakdown(state: GameState, top = 6): { source: string; amount: number; share: number }[] {
  const rs = ensure(state);
  const entries = Object.entries(rs.damageBySource).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total <= 0) return [];
  const head = entries.slice(0, top);
  const rest = entries.slice(top).reduce((s, [, v]) => s + v, 0);
  if (rest > 0) head.push(['other', rest]);
  return head.map(([source, amount]) => ({ source, amount, share: amount / total }));
}
