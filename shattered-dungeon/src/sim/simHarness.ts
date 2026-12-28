/**
 * Headless gameplay simulation harness (production readiness §6, quality engineering round).
 *
 * Plays one agent (agents.ts) on the real GameEngine and keeps what a test system needs: every command as an action
 * history, stalls / position loops / exceptions / broken invariants caught while the run plays, metrics, and for a failing
 * run a bundle (config, commands, events, log tail, full state, hashes) that `replayBundle` reproduces exactly. No
 * three.js, no DOM.
 */
import { GameEngine } from '../core/engine';
import { CHALLENGE_DEFS, createItemFromTemplate } from '../core/content';
import { allUnlocks } from '../core/hearth';
import { SeededRNG } from '../core/rng';
import { floorNumber } from '../core/runStats';
import { TUNING_VERSION, withTuning, type Tuning } from '../core/tuning';
import type { GameConfig, GameState, HeroClass, SimEvent } from '../core/types';
import { AGENTS } from './agents';
import type { BotOptions, RunResult } from './balanceBot';
import { WELL_READ } from './wellRead';
import { commandError, isPlayerCommand } from './commands';
import { InvariantWatch } from './invariants';
import { watchRun, type RunMetrics } from './metrics';
import { hashString } from './qaSweep';

export const SIM_HARNESS_VERSION = 2;

export interface SimConfig {
  seed: string;
  heroClass: HeroClass;
  difficulty?: 'normal' | 'hard';
  /** Who plays: a key of AGENTS. Default 'balanced'. */
  agent?: string;
  /** The older way to name the balance bot's three ways of playing. `agent` wins. */
  policy?: BotOptions['policy'];
  /** Controlled experiment: balance knobs turned for this run only (core/tuning.ts). */
  tuning?: Partial<Tuning>;
  /** What the hero starts with, in place of or on top of the class kit. */
  setup?: SimSetup;
  maxDepth?: number;
  maxTurns?: number;
  ascension?: number;
  unlocks?: 'none' | 'all';
  challenges?: GameConfig['challenges'];
  /** Lore pages the hero's player had before; every one unless told otherwise (wellRead.ts). */
  loreKnown?: string[];
  /** Invariant check cadence in bot steps (0 = off). */
  checkEvery?: number;
  /** Bot steps without the turn counter moving before the run counts as stalled. */
  stallSteps?: number;
  /** Bot steps confined to a few tiles, with no foe in sight and no healing, before it counts as a loop. */
  loopSteps?: number;
  /** Keep the full action history and final hash even when nothing went wrong (replay checks). */
  keepHistory?: boolean;
  /** Real time before the run is given up as hung, in ms (0 = no limit). */
  maxMs?: number;
}

/** Called before every decision of a run on this thread, for tools that look on (guardian captures). Never changes a run. */
export type Onlooker = (eng: GameEngine) => void;

export interface SimSetup {
  weapon?: string;
  armor?: string;
  ring?: string;
  /** Upgrade level of what is worn from here. */
  level?: number;
  /** More things for the pack, by template. */
  items?: string[];
  /** Start on this floor. */
  depth?: number;
  gold?: number;
  sanity?: number;
  torch?: number;
}

export interface RecordedAction {
  /** bot step the call was made in */
  s: number;
  m: string;
  a: unknown[];
}

export type SimProblemKind = 'stall' | 'loop' | 'exception' | 'invariant' | 'bot_stuck' | 'illegal_command' | 'exploit' | 'timeout' | 'resume';

/** How bad it is until someone has looked. Agents get stuck too, so a stall is a lead, not yet a softlock. */
export const SEVERITY: Record<SimProblemKind, 'critical' | 'high' | 'medium'> = {
  exception: 'critical', invariant: 'critical', timeout: 'critical', exploit: 'high', resume: 'high', illegal_command: 'high', stall: 'medium', loop: 'medium', bot_stuck: 'medium',
};

/** A cheap fingerprint of a moment, taken every PULSE_EVERY steps: the first that differs says where a replay went astray. */
export interface Pulse { s: number; turn: number; h: string }
export const PULSE_EVERY = 50;
export function pulse(eng: GameEngine): string {
  const { hero: h, rngState, turn, currentDepth } = eng.state;
  return hashString(`${turn}|${rngState}|${currentDepth}|${h.x},${h.y}|${h.hp}|${h.gold}|${h.torchFuel}|${h.sanity}|${h.inventory.length}`);
}

export interface SimBundle {
  harness: number;
  reason: { kind: SimProblemKind; detail: string; step: number; turn: number; depth: number };
  sim: SimConfig;
  engineConfig: GameConfig;
  actions: RecordedAction[];
  pulses: Pulse[];
  /** The last things that happened, newest last. */
  events: SimEvent[];
  tuningVersion: string;
  /** Build that produced it, filled in by the command line. */
  game?: string;
  logTail: string[];
  hash: string;
  state: unknown;
  /** A bundle cut down by sim/minimize.ts begins from this state and not from the run's first turn. */
  start?: unknown;
  minimized?: { from: number; to: number; tries: number };
}

export interface SimResult {
  config: SimConfig;
  run: RunResult | null;
  steps: number;
  actions: number;
  /** action name → calls that returned false (refused) */
  invalid: Record<string, number>;
  /** refused actions that still advanced the turn (each one is a defect to look at) */
  refusedButSpent: Record<string, number>;
  problem: SimBundle | null;
  metrics: RunMetrics;
  /** The turn limit ended it. */
  capped: boolean;
  /** Final state, for telling whether two runs were the same. */
  hash: string;
  saveKb: number;
  /** What a tester noticed (agents `exploit`). */
  findings: string[];
  history?: { engineConfig: GameConfig; actions: RecordedAction[]; hash: string; pulses: Pulse[]; sim: SimConfig };
  ms: number;
  /** Real time per game turn, in ms: middle, high percentiles and worst. Differs from machine to machine. */
  turnMs: { p50: number; p95: number; p99: number; max: number; turns: number };
}

export function engineConfigFor(c: SimConfig): GameConfig {
  const u = c.unlocks === 'all' ? allUnlocks() : null;
  return {
    seed: c.seed,
    difficulty: c.difficulty ?? 'normal',
    heroClass: c.heroClass,
    maxDepth: c.maxDepth ?? 25,
    ascensionLevel: c.ascension ?? 0,
    loreKnown: c.loreKnown ?? WELL_READ,
    ...(c.challenges?.length ? { challenges: c.challenges } : {}),
    ...(u ? { unlockedBoons: u.boons, unlockedRelics: u.relics, unlockedEncounters: u.encounters, unlockedKits: u.kits, altKit: true } : {}),
  };
}

/** Questions, not commands: they change nothing, so they are left out of recordings. */
/** Time this process has worked, where it can be told: a machine that stalls or sleeps is not a run that hangs. */
const busyMs = (): number => {
  const p = (globalThis as { process?: { cpuUsage?: () => { user: number; system: number } } }).process;
  if (!p?.cpuUsage) return performance.now();
  const u = p.cpuUsage();
  return (u.user + u.system) / 1000;
};

const QUERIES = /^(get|is|evaluate|export|groundItemsHere|freeSlots|packCapacity|planPathTo|findAutoExploreTarget|preview|inspect|descentHere|crownOffer|mendHere|restsTo|debug)/;

/**
 * Record every top-level public call on this engine instance (nested calls the engine makes to itself are not
 * recorded, so a replay applies each exactly once). Returns the live list and the refusal counts.
 */
export function recordEngine(
  eng: GameEngine,
  stepRef: { step: number },
  onCall?: (c: { m: string; a: unknown[] }, ms: number, turns: number) => void,
  onBefore?: (c: { m: string; a: unknown[] }) => void
) {
  const actions: RecordedAction[] = [];
  const invalid: Record<string, number> = {};
  /** refused calls (returned false) after which the turn counter had moved anyway: a refused action must be free */
  const refusedButSpent: Record<string, number> = {};
  let depth = 0;
  const proto = GameEngine.prototype as unknown as Record<string, unknown>;
  for (const name of Object.getOwnPropertyNames(GameEngine.prototype)) {
    if (name === 'constructor' || typeof proto[name] !== 'function') continue;
    const orig = proto[name] as (...a: unknown[]) => unknown;
    if (QUERIES.test(name)) {
      // what a question calls on the way is not a command either
      (eng as unknown as Record<string, unknown>)[name] = function (this: GameEngine, ...args: unknown[]) {
        if (depth > 0) return orig.apply(this, args);
        depth++;
        try { return orig.apply(this, args); } finally { depth--; }
      };
      continue;
    }
    (eng as unknown as Record<string, unknown>)[name] = function (this: GameEngine, ...args: unknown[]) {
      if (depth > 0) return orig.apply(this, args); // the engine calling itself: nothing to note, and it is most calls
      actions.push({ s: stepRef.step, m: name, a: args.some((x) => typeof x === 'object') ? (JSON.parse(JSON.stringify(args)) as unknown[]) : args });
      depth++;
      const turn0 = this.state.turn;
      const status0 = this.state.status;
      onBefore?.({ m: name, a: args });
      const t0 = onCall ? performance.now() : 0;
      try {
        const r = orig.apply(this, args);
        if (r === false && isPlayerCommand(name)) {
          invalid[name] = (invalid[name] ?? 0) + 1;
          if (this.state.turn !== turn0 && this.state.status === status0) refusedButSpent[name] = (refusedButSpent[name] ?? 0) + 1;
        }
        return r;
      } finally {
        depth--;
        onCall?.({ m: name, a: args }, performance.now() - t0, this.state.turn - turn0);
      }
    };
  }
  return { actions, invalid, refusedButSpent };
}

export function stateHash(eng: GameEngine): string {
  return hashString(JSON.stringify(eng.exportState()));
}

/** Play one bot run under the harness. */
export function simulate(config: SimConfig, look?: Onlooker): SimResult {
  const steps = simulateSteps(config, look);
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/** The engine a config describes, with its starting kit: what both a run and its replay begin from. */
export function openEngine(engineConfig: GameConfig, setup?: SimSetup): GameEngine {
  const eng = new GameEngine(engineConfig);
  eng.confirmDangers = false;
  if (!setup) return eng;
  const h = eng.state.hero;
  let n = 0;
  const make = (template: string, slot?: 'weapon' | 'armor' | 'ring') => {
    const it = createItemFromTemplate(template, `setup_${n++}`);
    if (slot && it.category !== slot) throw new Error(`Bad setup: ${template} is a ${it.category}, not ${slot}`);
    if (slot) it.level = setup.level ?? 0;
    it.identified = true;
    return it;
  };
  for (const slot of ['weapon', 'armor', 'ring'] as const) if (setup[slot]) h.equipment[slot] = make(setup[slot]!, slot);
  for (const t of setup.items ?? []) h.inventory.push(make(t));
  if (setup.gold !== undefined) h.gold = setup.gold;
  if (setup.depth && setup.depth > 1) eng.debugJumpFloor(setup.depth);
  if (setup.sanity !== undefined) eng.debugSetSanity(setup.sanity);
  if (setup.torch !== undefined) eng.debugSetTorch(setup.torch);
  eng.debugResync();
  return eng;
}

const AGENT_OF_POLICY = { careful: 'balanced', strong: 'practised', rogue: 'nightblade' } as const;

/** Broken configs are refused before anything is played. */
export function configError(c: SimConfig): string | null {
  const id = c.agent ?? AGENT_OF_POLICY[c.policy ?? 'careful'];
  if (!Object.prototype.hasOwnProperty.call(AGENTS, id)) return `no agent "${id}" (known: ${Object.keys(AGENTS).join(', ')})`;
  const odd = (c.challenges ?? []).filter((x) => !CHALLENGE_DEFS.some((d) => d.id === x));
  if (odd.length) return `no omen "${odd.join(', ')}" (known: ${CHALLENGE_DEFS.map((d) => d.id).join(', ')})`;
  if (c.maxTurns !== undefined && !(c.maxTurns > 0)) return `maxTurns ${c.maxTurns}`;
  if (c.setup?.depth !== undefined && !(c.setup.depth >= 1 && c.setup.depth <= (c.maxDepth ?? 25))) return `setup.depth ${c.setup.depth}`;
  return null;
}

/** The same run, yielding before every decision, so a caller can pause between them (a long run blocks its thread). */
export function* simulateSteps(config: SimConfig, look?: Onlooker): Generator<void, SimResult, void> {
  const bad = configError(config);
  if (bad) throw new Error(`Bad simulation: ${bad}`);
  // turned only while the run itself is computing, so two runs taking turns on one thread don't share them
  const tuned = config.tuning && Object.keys(config.tuning).length > 0;
  const run = playSteps(config, look);
  for (;;) {
    const restore = tuned ? withTuning(config.tuning) : null;
    let r;
    try { r = run.next(); } finally { restore?.(); }
    if (r.done) return r.value;
    yield;
  }
}

function* playSteps(config: SimConfig, look?: Onlooker): Generator<void, SimResult, void> {
  const t0 = performance.now();
  const busy0 = busyMs();
  const agent = AGENTS[config.agent ?? AGENT_OF_POLICY[config.policy ?? 'careful']];
  const tester = agent.id === 'random' || agent.id === 'exploit';
  const engineConfig = engineConfigFor(config);
  const eng = openEngine(engineConfig, config.setup);
  const maxTurns = config.maxTurns ?? 20000;
  const stepRef = { step: 0 };
  const samples: number[] = [];
  let foul: string | null = null;
  const book = watchRun(eng);
  const { actions, invalid, refusedButSpent } = recordEngine(eng, stepRef, (c, ms, turns) => {
    book.endCommand(c.m, c.a, turns);
    if (turns > 0) samples.push(ms / turns);
    // the exploit tester sends malformed commands on purpose; nobody may send one a player doesn't have
    const err = tester && isPlayerCommand(c.m) ? null : commandError(c);
    if (err) foul ??= err;
  }, (c) => book.beginCommand(c.m, c.a));
  const watch = new InvariantWatch();
  const events: SimEvent[] = [];
  const offEvents = eng.events.subscribe((e) => {
    if (e.type === 'state_updated' || e.type === 'log') return;
    events.push(e);
    if (events.length > 60) events.shift();
  });
  const pulses: Pulse[] = [];
  const findings: string[] = [];
  const stallSteps = config.stallSteps ?? 300;
  const loopSteps = config.loopSteps ?? 400;
  const checkEvery = config.checkEvery ?? 5;
  let capped = false;
  let problem: SimBundle | null = null;
  const fail = (kind: SimProblemKind, detail: string) => {
    if (problem) return;
    problem = {
      harness: SIM_HARNESS_VERSION,
      reason: { kind, detail, step: stepRef.step, turn: eng.state.turn, depth: floorNumber(eng.state) },
      sim: config,
      engineConfig,
      actions,
      pulses,
      events,
      tuningVersion: TUNING_VERSION,
      logTail: eng.state.log.slice(-30).map((l) => l.text),
      hash: stateHash(eng),
      state: JSON.parse(JSON.stringify(eng.exportState())),
    };
  };
  const checkRules = (full = false) => {
    const errs = watch.check(eng, full);
    if (errs.length) fail('invariant', errs.slice(0, 3).join(' | '));
  };

  let lastTurn = -1, sameTurn = 0;
  const recent: number[] = [];
  /** where it stood over a much longer stretch, whoever was watching: foes in sight reset the short count */
  const long: number[] = [];
  let loopHp = 0, loopDepth = 0;
  const onStep = () => {
    stepRef.step++;
    const s = eng.state;
    book.tick();
    if (stepRef.step % PULSE_EVERY === 0) pulses.push({ s: stepRef.step, turn: s.turn, h: pulse(eng) });
    // stall: the agent keeps deciding but no turn passes
    if (s.turn === lastTurn) {
      if (++sameTurn >= stallSteps) fail('stall', `${sameTurn} decisions on turn ${s.turn}`);
    } else {
      lastTurn = s.turn;
      sameTurn = 0;
    }
    // loop: confined to 3 tiles for loopSteps steps, no foe in sight, not healing, same floor
    const h = s.hero;
    const arrived = s.currentDepth !== loopDepth;
    if (arrived || h.hp > loopHp || eng.getVisibleEnemies().some((x) => !x.isAlly && x.hp > 0)) recent.length = 0;
    loopDepth = s.currentDepth;
    loopHp = h.hp;
    if (arrived) long.length = 0;
    look?.(eng);
    recent.push(h.y * 1000 + h.x);
    long.push(h.y * 1000 + h.x);
    if (long.length > loopSteps * 9) long.shift();
    if (recent.length > loopSteps) recent.shift();
    if (!tester && recent.length >= loopSteps && new Set(recent).size <= 3) fail('loop', `${loopSteps} steps within ${new Set(recent).size} tiles at ${h.x},${h.y}`);
    if (config.agent !== 'random' && long.length >= loopSteps * 9 && new Set(long).size <= 4) fail('loop', `${long.length} steps within ${new Set(long).size} tiles at ${h.x},${h.y}, with foes in sight`);
    if (checkEvery) watch.follow(eng);
    if (checkEvery && (arrived || stepRef.step % checkEvery === 0)) checkRules();
    if (foul) fail('illegal_command', foul);
    if (config.maxMs && stepRef.step % 20 === 0 && busyMs() - busy0 > config.maxMs) fail('timeout', `still playing after ${config.maxMs} ms, turn ${s.turn}`);
    if (problem) throw new StopRun();
    // a run that spends decisions without turns is bounded by the stall check; this bounds one that spends both
    if (s.turn >= maxTurns || stepRef.step > maxTurns * 4) { capped = true; throw new StopRun(); }
  };

  let botRow: RunResult | null = null;
  try {
    const it = agent.play({
      eng, maxTurns, onStep, rng: new SeededRNG(`${config.seed}|${agent.id}`),
      report: (f) => { if (f.startsWith('stuck')) fail('bot_stuck', f); else if (findings.length < 50) findings.push(f); },
      result: (r) => { botRow = r; },
    });
    for (;;) {
      if (it.next().done) break;
      yield;
    }
    book.tick();
    if (!problem && checkEvery) checkRules(true);
    if (!problem && eng.state.status === 'playing' && !capped) {
      if (eng.state.turn >= maxTurns) capped = true;
      else fail('bot_stuck', 'the agent gave up');
    }
  } catch (err) {
    if (!(err instanceof StopRun)) fail('exception', err instanceof Error ? (err.stack ?? err.message).split('\n').slice(0, 6).join(' ') : String(err));
  }
  if (!problem && findings.length) fail('exploit', findings.slice(0, 5).join(' | '));
  offEvents();
  const metrics = book.finish();
  const finalSave = JSON.stringify(eng.exportState());
  const hash = hashString(finalSave);
  const history = config.keepHistory ? { engineConfig, actions, hash, pulses, sim: config } : undefined;
  samples.sort((a, b) => a - b);
  const at = (q: number) => +(samples[Math.min(samples.length - 1, Math.floor(samples.length * q))] ?? 0).toFixed(3);
  return {
    config, run: botRow ?? (problem ? null : resultOf(eng)), steps: stepRef.step, actions: actions.length, invalid, refusedButSpent, problem, metrics, capped, hash, saveKb: Math.round(finalSave.length / 1024), findings, history,
    ms: Math.round(performance.now() - t0), turnMs: { p50: at(0.5), p95: at(0.95), p99: at(0.99), max: at(1), turns: eng.state.turn },
  };
}

/** The balance bot's own row has more in it; this is the part every agent has. */
function resultOf(eng: GameEngine): RunResult {
  const s = eng.state;
  const h = s.hero;
  return {
    seed: s.config.seed, heroClass: h.heroClass, subclass: h.subclass !== 'none' ? h.subclass : undefined, difficulty: s.config.difficulty,
    won: s.status === 'victory', deepest: h.deepestFloor, diedOn: s.status === 'dead' ? floorNumber(s) : null,
    cause: s.status === 'dead' ? s.causeOfDeath || 'unknown' : null, turns: s.turn, stuck: false,
    damageDealt: h.damageDealt, damageTaken: h.damageTaken, healingConsumed: s.runStats?.healingConsumed ?? 0, torchOilUsed: s.runStats?.torchOilUsed ?? 0,
    relics: [...(h.runRelics ?? [])], picked: {}, used: {},
  };
}

class StopRun extends Error {}

export type Replayable = Pick<SimBundle, 'engineConfig' | 'actions' | 'hash'> & { start?: unknown; pulses?: Pulse[]; sim?: Pick<SimConfig, 'setup' | 'tuning'> };
export interface ReplayResult { engine: GameEngine; hash: string; ok: boolean; applied: number; /** first fingerprint that differs */ strayed?: { step: number; turn: number } }

/**
 * A bundle opened for playing back one command at a time (the dev replay page, and `replayBundle` below). Tuning set by
 * the bundle stays in force until `close`.
 */
export function openReplay(b: Replayable) {
  const close = withTuning(b.sim?.tuning);
  const engine = b.start ? GameEngine.fromState(JSON.parse(JSON.stringify(b.start)) as GameState) : openEngine(b.engineConfig, b.sim?.setup);
  engine.confirmDangers = false;
  const api = engine as unknown as Record<string, (...a: unknown[]) => unknown>;
  const pulses = [...(b.pulses ?? [])];
  const actions = b.actions.filter((a) => a.m !== 'confirmDangers');
  let applied = 0;
  let strayed: ReplayResult['strayed'];
  return {
    engine, actions, close,
    get applied() { return applied; },
    get strayed() { return strayed; },
    /** Play the next command. Null at the end. */
    next(): { action: RecordedAction; result: unknown } | null {
      const action = actions[applied];
      if (!action) return null;
      // a fingerprint taken at step n is of the state before that step's commands
      while (pulses.length && pulses[0].s <= action.s) {
        const p = pulses.shift()!;
        if (!strayed && pulse(engine) !== p.h) strayed = { step: p.s, turn: p.turn };
      }
      let result: unknown;
      // a command that threw when recorded throws again; the state it left behind is what is compared
      try { result = api[action.m](...action.a); } catch (e) { result = e; }
      applied++;
      return { action, result };
    },
  };
}

/**
 * Re-apply a bundle's commands to a fresh engine. `ok` when the final state hash matches the bundle's, which is
 * what "deterministic reproduction" means here; `stopAt` replays only commands before that step. `onAction` is called
 * after each one (turn-by-turn inspection).
 */
export function replayBundle(b: Replayable, stopAt?: number, onAction?: (eng: GameEngine, a: RecordedAction, result: unknown) => void): ReplayResult {
  const r = openReplay(b);
  try {
    while (r.applied < r.actions.length && (stopAt === undefined || r.actions[r.applied].s < stopAt)) {
      const { action, result } = r.next()!;
      onAction?.(r.engine, action, result);
    }
    const hash = stateHash(r.engine);
    return { engine: r.engine, hash, ok: stopAt === undefined && hash === b.hash, applied: r.applied, strayed: r.strayed };
  } finally {
    r.close();
  }
}
