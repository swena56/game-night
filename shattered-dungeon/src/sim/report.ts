/**
 * Turning many runs into findings. Pure: the command line writes these reports and the dashboard recomputes them from the
 * same rows, so both always agree. Every rate comes with its sample and a 95% interval; nothing here decides whether the
 * game is balanced.
 */
import type { SimProblemKind, SimResult } from './simHarness';
import type { RunMetrics } from './metrics';

export const REPORT_VERSION = 1;

/** One run, small enough to keep thousands of. */
export interface RunRow {
  seed: string; agent: string; heroClass: string; difficulty: string; ascension: number;
  tuning?: Record<string, number>; setup?: Record<string, unknown>;
  won: boolean; diedOn: number | null; deepest: number; cause: string | null; turns: number; capped: boolean;
  problem?: { kind: SimProblemKind; detail: string; turn: number; depth: number; bundle?: string; reproduces?: boolean };
  relics: string[];
  refused: number;
  metrics: RunMetrics;
  turnMs: SimResult['turnMs'];
  ms: number;
  hash: string;
  game?: string;
}

export function rowOf(r: SimResult, extra: Partial<RunRow> = {}): RunRow {
  const c = r.config;
  return {
    seed: c.seed, agent: c.agent ?? c.policy ?? 'balanced', heroClass: c.heroClass, difficulty: c.difficulty ?? 'normal', ascension: c.ascension ?? 0,
    ...(c.tuning ? { tuning: c.tuning as Record<string, number> } : {}), ...(c.setup ? { setup: c.setup as Record<string, unknown> } : {}),
    won: r.run?.won ?? false, diedOn: r.run?.diedOn ?? null, deepest: r.run?.deepest ?? Math.max(1, ...r.metrics.floors.map((f) => f.depth)), cause: r.run?.cause ?? null,
    turns: r.turnMs.turns, capped: r.capped,
    ...(r.problem ? { problem: { kind: r.problem.reason.kind, detail: r.problem.reason.detail.slice(0, 600), turn: r.problem.reason.turn, depth: r.problem.reason.depth } } : {}),
    relics: r.run?.relics ?? [], refused: Object.values(r.invalid).reduce((a, b) => a + b, 0),
    metrics: r.metrics, turnMs: r.turnMs, ms: r.ms, hash: r.hash, ...extra,
  };
}

/** Wilson 95% interval for k of n. */
export function interval(k: number, n: number): [number, number] {
  if (!n) return [0, 1];
  const z = 1.96, p = k / n, d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d, half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [+Math.max(0, mid - half).toFixed(3), +Math.min(1, mid + half).toFixed(3)];
}
export function quantile(xs: readonly number[], q: number): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * q))];
}
export const mean = (xs: readonly number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const r1 = (x: number) => +x.toFixed(1);
const r3 = (x: number) => +x.toFixed(3);
const sum = (rows: readonly RunRow[], f: (r: RunRow) => number) => rows.reduce((a, r) => a + f(r), 0);
function merge<T extends object>(maps: Record<string, T>[]): Record<string, T> {
  const out: Record<string, Record<string, number>> = {};
  for (const m of maps) for (const [k, row] of Object.entries(m)) {
    const o = (out[k] ??= {});
    for (const [f, v] of Object.entries(row as Record<string, number>)) o[f] = (o[f] ?? 0) + v;
  }
  return out as unknown as Record<string, T>;
}
function tally(maps: Record<string, number>[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of maps) for (const [k, v] of Object.entries(m)) out[k] = (out[k] ?? 0) + v;
  return Object.fromEntries(Object.entries(out).sort((a, b) => b[1] - a[1]));
}

export interface GroupRow { runs: number; won: number; winRate: number; ci: [number, number]; medianDeepest: number; medianTurns: number; capped: number; problems: number }
export function groupRow(rows: readonly RunRow[]): GroupRow {
  const won = rows.filter((r) => r.won).length;
  return {
    runs: rows.length, won, winRate: r3(won / Math.max(1, rows.length)), ci: interval(won, rows.length), medianDeepest: quantile(rows.map((r) => r.deepest), 0.5),
    medianTurns: quantile(rows.map((r) => r.turns), 0.5), capped: rows.filter((r) => r.capped).length, problems: rows.filter((r) => r.problem).length,
  };
}
export function groupBy<T>(xs: readonly T[], f: (x: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const x of xs) (out[f(x)] ??= []).push(x);
  return out;
}

export function buildReport(rows: readonly RunRow[]) {
  const by = (f: (r: RunRow) => string) => Object.fromEntries(Object.entries(groupBy(rows, f)).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, groupRow(v)]));
  const depths = [...new Set(rows.flatMap((r) => r.metrics.floors.map((f) => f.depth)))].sort((a, b) => a - b);
  const floors = depths.map((depth) => {
    const at = rows.flatMap((r) => r.metrics.floors.filter((f) => f.depth === depth));
    const arrived = rows.filter((r) => r.metrics.floors.some((f) => f.depth === depth)).length;
    const died = at.filter((f) => f.died).length;
    return {
      depth, region: at[0]?.region ?? '', arrived, reach: r3(arrived / rows.length), died, deathRate: r3(died / Math.max(1, arrived)), ci: interval(died, arrived),
      medianTurns: quantile(at.map((f) => f.turns), 0.5), medianDamage: quantile(at.map((f) => f.damage), 0.5), p90Damage: quantile(at.map((f) => f.damage), 0.9),
      meanHeal: r1(mean(at.map((f) => f.healing))), meanGold: r1(mean(at.map((f) => f.gold))), meanKills: r1(mean(at.map((f) => f.kills))),
      darkShare: r3(mean(at.map((f) => f.dark / Math.max(1, f.turns)))), meanSanity: r1(mean(at.map((f) => f.sanity))), meanTorch: r1(mean(at.map((f) => f.torch))),
      packFullShare: r3(mean(at.map((f) => f.packFull / Math.max(1, f.turns)))), meanHpLeft: r3(mean(at.filter((f) => !f.died).map((f) => f.hpPct))),
    };
  });
  const c = (f: (m: RunMetrics['combat']) => number) => sum(rows, (r) => f(r.metrics.combat));
  const combatTurns = c((m) => m.turns);
  const swings = c((m) => m.swings);
  const foes = Object.fromEntries(Object.entries(merge(rows.map((r) => r.metrics.foes))).map(([k, f]) => [k, {
    ...f, hitRate: r3(f.hits / Math.max(1, f.swings)), damagePerMeeting: r1(f.damage / Math.max(1, f.met)), killShare: r3(f.killed / Math.max(1, f.met)), deadliness: r3(f.kills / Math.max(1, f.met)),
  }]).sort((a, b) => (b[1] as { damage: number }).damage - (a[1] as { damage: number }).damage));
  const weapons = Object.fromEntries(Object.entries(merge(rows.map((r) => r.metrics.weapons))).map(([k, w]) => [k, {
    ...w, runs: rows.filter((r) => r.metrics.weapons[k]).length, damagePerTurn: r1(w.damage / Math.max(1, w.turns)), hitRate: r3(w.hits / Math.max(1, w.swings)), critRate: r3(w.crits / Math.max(1, w.hits)),
  }]).sort((a, b) => (b[1] as { swings: number }).swings - (a[1] as { swings: number }).swings));
  const bouts = rows.flatMap((r) => r.metrics.bosses);
  const bosses = Object.fromEntries(Object.entries(groupBy(bouts, (b) => b.kind)).map(([k, v]) => {
    const fought = v.filter((b) => b.outcome !== 'left');
    const lost = fought.filter((b) => b.outcome === 'lost').length;
    const attacks = v.reduce((a, b) => a + b.attacks.hit + b.attacks.missed, 0);
    return [k, {
      bouts: v.length, won: fought.length - lost, lost, left: v.length - fought.length, lossRate: r3(lost / Math.max(1, fought.length)), ci: interval(lost, fought.length),
      medianTurns: quantile(v.map((b) => b.turns), 0.5), p90Turns: quantile(v.map((b) => b.turns), 0.9),
      medianHealing: quantile(v.map((b) => b.healing), 0.5), marksHitRate: r3(v.reduce((a, b) => a + b.attacks.hit, 0) / Math.max(1, attacks)),
      broken: v.reduce((a, b) => a + b.attacks.broken, 0), wards: v.reduce((a, b) => a + b.wards, 0), wardsBroken: v.reduce((a, b) => a + b.wardsBroken, 0),
      dark: v.filter((b) => b.torch === 0).length, darkLost: v.filter((b) => b.torch === 0 && b.outcome === 'lost').length,
      lowSanity: v.filter((b) => b.sanity < 40).length, lowSanityLost: v.filter((b) => b.sanity < 40 && b.outcome === 'lost').length,
    }];
  }));
  const dk = (f: (m: RunMetrics['dark']) => number) => sum(rows, (r) => f(r.metrics.dark));
  const darkTurns = Math.max(1, dk((m) => m.turns));
  const share = (t: Record<string, number>) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, r3(v / darkTurns)]));
  const n = Math.max(1, rows.length);
  const ec = (f: (m: RunMetrics['economy']) => number) => sum(rows, (r) => f(r.metrics.economy));
  const hollowed = rows.filter((r) => /hollow/i.test(r.cause ?? '')).length;
  return {
    version: REPORT_VERSION,
    total: groupRow(rows),
    byAgent: by((r) => r.agent), byClass: by((r) => r.heroClass), byDifficulty: by((r) => `${r.difficulty}${r.ascension ? `+${r.ascension}` : ''}`),
    floors,
    causes: tally(rows.filter((r) => r.cause).map((r) => ({ [r.cause!.replace(/ (on|in) Floor \d+.*/, '')]: 1 }))),
    combat: {
      turns: combatTurns, fights: c((m) => m.fights), turnsPerFight: r1(combatTurns / Math.max(1, c((m) => m.fights))), longestFight: Math.max(0, ...rows.map((r) => r.metrics.combat.longest)),
      damagePerTurn: r1(c((m) => m.damage) / Math.max(1, combatTurns)), hitRate: r3(c((m) => m.hits) / Math.max(1, swings)), critRate: r3(c((m) => m.crits) / Math.max(1, c((m) => m.hits))),
      surpriseRate: r3(c((m) => m.surprises) / Math.max(1, swings)), foeHitRate: r3(c((m) => m.foeHits) / Math.max(1, c((m) => m.foeSwings))), grazeRate: r3(c((m) => m.grazes) / Math.max(1, c((m) => m.foeSwings))),
      hitsOverHalfHealth: rows.filter((r) => r.metrics.combat.biggestHitPct > 0.5).length, worstHitPct: r3(Math.max(0, ...rows.map((r) => r.metrics.combat.biggestHitPct))), marksEvaded: c((m) => m.marksEvaded),
    },
    foes, weapons, bosses,
    harm: Object.fromEntries(Object.entries(tally(rows.map((r) => r.metrics.harm))).slice(0, 40)),
    properties: tally(rows.map((r) => r.metrics.properties)),
    statuses: { onFoes: tally(rows.map((r) => r.metrics.statuses.onFoes)), onHero: tally(rows.map((r) => r.metrics.statuses.onHero)) },
    dark: {
      bands: share(tally(rows.map((r) => r.metrics.dark.bands))), states: share(tally(rows.map((r) => r.metrics.dark.states))), torchOutShare: r3(dk((m) => m.torchOutTurns) / darkTurns),
      torchOuts: dk((m) => m.torchOuts), recoveries: dk((m) => m.recoveries), sanityLostPerRun: r1(dk((m) => m.lost) / n), sanityGainedPerRun: r1(dk((m) => m.gained) / n),
      medianLowest: quantile(rows.map((r) => r.metrics.dark.lowest), 0.5), runsBelow40: rows.filter((r) => r.metrics.dark.lowest < 40).length, runsAtZero: rows.filter((r) => r.metrics.dark.lowest <= 0).length,
      hollow: { stalk: dk((m) => m.hollow.stalk), hunt: dk((m) => m.hollow.hunt), fade: dk((m) => m.hollow.fade), deaths: hollowed }, manifestationsPerRun: r1(dk((m) => m.manifestations) / n),
      hungryShare: r3(dk((m) => m.hungryTurns) / darkTurns), starvingShare: r3(dk((m) => m.starvingTurns) / darkTurns),
    },
    economy: {
      foundPerRun: r1(ec((m) => m.found) / n), spentPerRun: r1(ec((m) => m.spent) / n), soldPerRun: r1(ec((m) => m.sold) / n), leftMedian: quantile(rows.map((r) => r.metrics.economy.left), 0.5),
      leftP90: quantile(rows.map((r) => r.metrics.economy.left), 0.9), merchantsPerRun: r1(ec((m) => m.merchants.length) / n), merchants: tally(rows.map((r) => tally(r.metrics.economy.merchants.map((k) => ({ [k]: 1 }))))),
      buysPerRun: r1(ec((m) => m.buys) / n), servicesPerRun: r1(ec((m) => m.services) / n), packFullShare: r3(ec((m) => m.packFullTurns) / darkTurns),
    },
    endings: tally(rows.filter((r) => r.won).map((r) => ({ [r.metrics.ending ?? 'none']: 1 }))),
    finds: { discoveriesPerRun: r1(sum(rows, (r) => r.metrics.finds.discoveries) / n), chestsPerRun: r1(sum(rows, (r) => r.metrics.finds.chests) / n), trapsPerRun: r1(sum(rows, (r) => r.metrics.finds.traps) / n) },
    speed: {
      turnsPerSecond: Math.round(sum(rows, (r) => r.turns) / Math.max(0.001, sum(rows, (r) => r.ms) / 1000)), medianRunMs: quantile(rows.map((r) => r.ms), 0.5),
      turnP50: quantile(rows.map((r) => r.turnMs.p50), 0.5), turnP95: quantile(rows.map((r) => r.turnMs.p95), 0.5), turnP99: quantile(rows.map((r) => r.turnMs.p99), 0.5), worstTurn: Math.max(0, ...rows.map((r) => r.turnMs.max)),
    },
    problems: tally(rows.filter((r) => r.problem).map((r) => ({ [r.problem!.kind]: 1 }))),
  };
}
export type Report = ReturnType<typeof buildReport>;

/** The head of a report file: enough to know what was measured, and to run it again. */
export interface ReportHead {
  made: string; game: string; tuningVersion: string; harness: number; command: string; seconds: number; workers: number;
  /** False when the batch was cut short: the numbers are from the runs that finished. */
  complete: boolean; planned: number;
}
export interface ReportFile { head: ReportHead; report: Report; rows: RunRow[] }

const pairKey = (r: RunRow) => `${r.seed}|${r.agent}|${r.heroClass}|${r.difficulty}|${r.ascension}`;

export interface Comparison {
  pairs: number; unpaired: number;
  wins: { before: number; after: number; onlyBefore: number; onlyAfter: number; /** two-sided exact sign test on the runs that changed sides */ p: number };
  means: Record<string, { before: number; after: number; change: number; /** 95% half-width of the change */ plusMinus: number }>;
  verdict: string;
}

/** The same seeds, agents and classes under two versions. Runs without a partner are left out and counted. */
export function compareRuns(before: readonly RunRow[], after: readonly RunRow[]): Comparison {
  const old = new Map(before.map((r) => [pairKey(r), r]));
  const pairs = after.flatMap((a): [RunRow, RunRow][] => { const b = old.get(pairKey(a)); return b ? [[b, a]] : []; });
  const onlyBefore = pairs.filter(([b, a]) => b.won && !a.won).length;
  const onlyAfter = pairs.filter(([b, a]) => !b.won && a.won).length;
  const p = signTest(onlyBefore, onlyAfter);
  const means: Comparison['means'] = {};
  const measures: Record<string, (r: RunRow) => number> = {
    deepest: (r) => r.deepest, turns: (r) => r.turns, damagePerFloor: (r) => mean(r.metrics.floors.map((f) => f.damage)), goldLeft: (r) => r.metrics.economy.left,
    goldSpent: (r) => r.metrics.economy.spent, lowestSanity: (r) => r.metrics.dark.lowest, torchOutTurns: (r) => r.metrics.dark.torchOutTurns,
    bossTurns: (r) => mean(r.metrics.bosses.map((b) => b.turns)), bossesLost: (r) => r.metrics.bosses.filter((b) => b.outcome === 'lost').length,
  };
  for (const [k, f] of Object.entries(measures)) {
    const d = pairs.map(([b, a]) => f(a) - f(b));
    const m = mean(d);
    const sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, d.length - 1));
    means[k] = { before: r1(mean(pairs.map(([b]) => f(b)))), after: r1(mean(pairs.map(([, a]) => f(a)))), change: +m.toFixed(2), plusMinus: +((1.96 * sd) / Math.sqrt(Math.max(1, d.length))).toFixed(2) };
  }
  const changed = onlyBefore + onlyAfter;
  return {
    pairs: pairs.length, unpaired: before.length + after.length - 2 * pairs.length,
    wins: { before: pairs.filter(([b]) => b.won).length, after: pairs.filter(([, a]) => a.won).length, onlyBefore, onlyAfter, p: r3(p) }, means,
    verdict: !pairs.length ? 'nothing to compare: no run has a partner with the same seed, agent and class'
      : p < 0.05 ? `wins moved by more than chance (${changed} runs changed sides)` : `no change in wins that ${pairs.length} pairs can show (${changed} runs changed sides)`,
  };
}

/** Two-sided exact sign test. */
export function signTest(a: number, b: number): number {
  const n = a + b;
  if (!n) return 1;
  let term = Math.exp(-n * Math.LN2), tail = 0;
  for (let i = 0; i <= Math.min(a, b); i++) { tail += term; term = (term * (n - i)) / (i + 1); }
  return Math.min(1, 2 * tail);
}

const cell = (v: unknown) => { const s = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function toCsv(rows: readonly Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n') + '\n';
}
/** One line a run, for a spreadsheet. */
export function runsCsv(rows: readonly RunRow[]): string {
  return toCsv(rows.map((r) => ({
    seed: r.seed, agent: r.agent, class: r.heroClass, difficulty: r.difficulty, ascension: r.ascension, tuning: r.tuning ? JSON.stringify(r.tuning) : '', won: r.won, deepest: r.deepest, died_on: r.diedOn,
    cause: r.cause, turns: r.turns, capped: r.capped, problem: r.problem?.kind ?? '', weapon: r.metrics.gear.weapon, armor: r.metrics.gear.armor, damage_dealt: r.metrics.combat.damage, fights: r.metrics.combat.fights,
    combat_turns: r.metrics.combat.turns, biggest_hit_pct: r.metrics.combat.biggestHitPct, gold_found: r.metrics.economy.found, gold_spent: r.metrics.economy.spent, gold_left: r.metrics.economy.left,
    merchants: r.metrics.economy.merchants.length, lowest_sanity: r.metrics.dark.lowest, torch_out_turns: r.metrics.dark.torchOutTurns, hollow_hunts: r.metrics.dark.hollow.hunt,
    bosses_won: r.metrics.bosses.filter((b) => b.outcome === 'won').length, ending: r.metrics.ending ?? '', ms: r.ms, turn_p99_ms: r.turnMs.p99, hash: r.hash,
  })));
}
