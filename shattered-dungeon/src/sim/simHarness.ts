/**
 * Headless gameplay simulation harness (production readiness §6).
 *
 * Wraps the balance bot (balanceBot.ts) with what a test system needs: the engine's top-level calls are recorded
 * as an action history, stalls / position loops / exceptions / invariant breaks are detected while the run plays,
 * and a failing run is preserved as a diagnostic bundle (config, actions, log tail, full state, hash) that
 * `replayBundle` reproduces exactly from the seed. No three.js, no DOM.
 */
import { GameEngine } from '../core/engine';
import { allUnlocks } from '../core/hearth';
import type { GameConfig, HeroClass } from '../core/types';
import { botGameSteps, type BotOptions, type RunResult } from './balanceBot';
import { hashString, soloInvariants } from './qaSweep';

export const SIM_HARNESS_VERSION = 1;

export interface SimConfig {
  seed: string;
  heroClass: HeroClass;
  difficulty?: 'normal' | 'hard';
  policy?: BotOptions['policy'];
  maxDepth?: number;
  maxTurns?: number;
  ascension?: number;
  unlocks?: 'none' | 'all';
  challenges?: GameConfig['challenges'];
  /** Invariant check cadence in bot steps (0 = off). */
  checkEvery?: number;
  /** Bot steps without the turn counter moving before the run counts as stalled. */
  stallSteps?: number;
  /** Bot steps confined to a few tiles, with no foe in sight and no healing, before it counts as a loop. */
  loopSteps?: number;
  /** Keep the full action history and final hash even when nothing went wrong (replay checks). */
  keepHistory?: boolean;
}

export interface RecordedAction {
  /** bot step the call was made in */
  s: number;
  m: string;
  a: unknown[];
}

export type SimProblemKind = 'stall' | 'loop' | 'exception' | 'invariant' | 'bot_stuck';

export interface SimBundle {
  harness: number;
  reason: { kind: SimProblemKind; detail: string; step: number; turn: number; depth: number };
  sim: SimConfig;
  engineConfig: GameConfig;
  actions: RecordedAction[];
  logTail: string[];
  hash: string;
  state: unknown;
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
  history?: { engineConfig: GameConfig; actions: RecordedAction[]; hash: string };
  ms: number;
}

/** Engine calls a refusal of which is worth counting (returning false means "nothing happened"). */
const ACTION_METHODS = new Set([
  'moveOrAct', 'useItem', 'zapItem', 'throwItem', 'equipItem', 'unequipSlot', 'dropItem', 'useStairs', 'kickAt',
  'buyShopItem', 'useShopService', 'sellInventoryItem', 'swapGroundItem', 'chooseEdge', 'chooseRelic', 'choosePrep', 'brace', 'toggleDoorAjar', 'useWeaponArt', 'escapeHazard',
  'acceptChallenge', 'activateShrine', 'interactQuestNpc', 'spendTalentPoint', 'chooseSubclass', 'brewRecipe',
]);

export function engineConfigFor(c: SimConfig): GameConfig {
  const u = c.unlocks === 'all' ? allUnlocks() : null;
  return {
    seed: c.seed,
    difficulty: c.difficulty ?? 'normal',
    heroClass: c.heroClass,
    maxDepth: c.maxDepth ?? 25,
    ascensionLevel: c.ascension ?? 0,
    ...(c.challenges?.length ? { challenges: c.challenges } : {}),
    ...(u ? { unlockedBoons: u.boons, unlockedRelics: u.relics, unlockedEncounters: u.encounters, unlockedKits: u.kits, altKit: true } : {}),
  };
}

/**
 * Record every top-level public call on this engine instance (nested calls the engine makes to itself are not
 * recorded, so a replay applies each exactly once). Returns the live list and the refusal counts.
 */
export function recordEngine(eng: GameEngine, stepRef: { step: number }) {
  const actions: RecordedAction[] = [];
  const invalid: Record<string, number> = {};
  /** refused calls (returned false) after which the turn counter had moved anyway: a refused action must be free */
  const refusedButSpent: Record<string, number> = {};
  let depth = 0;
  const proto = GameEngine.prototype as unknown as Record<string, unknown>;
  for (const name of Object.getOwnPropertyNames(GameEngine.prototype)) {
    if (name === 'constructor' || typeof proto[name] !== 'function') continue;
    if (/^(get|is|evaluate|export|groundItemsHere|freeSlots|packCapacity|getDisplayName|debug)/.test(name)) continue;
    const orig = proto[name] as (...a: unknown[]) => unknown;
    (eng as unknown as Record<string, unknown>)[name] = function (this: GameEngine, ...args: unknown[]) {
      const top = depth === 0;
      if (top) actions.push({ s: stepRef.step, m: name, a: JSON.parse(JSON.stringify(args)) as unknown[] });
      depth++;
      const turn0 = top ? this.state.turn : 0;
      const status0 = top ? this.state.status : 'playing';
      try {
        const r = orig.apply(this, args);
        if (top && r === false && ACTION_METHODS.has(name)) {
          invalid[name] = (invalid[name] ?? 0) + 1;
          if (this.state.turn !== turn0 && this.state.status === status0) refusedButSpent[name] = (refusedButSpent[name] ?? 0) + 1;
        }
        return r;
      } finally {
        depth--;
      }
    };
  }
  return { actions, invalid, refusedButSpent };
}

export function stateHash(eng: GameEngine): string {
  return hashString(JSON.stringify(eng.exportState()));
}

/** Play one bot run under the harness. */
export function simulate(config: SimConfig): SimResult {
  const steps = simulateSteps(config);
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/** The same run, yielding before every bot decision, so a caller can pause between them (a long run blocks its thread). */
export function* simulateSteps(config: SimConfig): Generator<void, SimResult, void> {
  const t0 = performance.now();
  const engineConfig = engineConfigFor(config);
  const eng = new GameEngine(engineConfig);
  const stepRef = { step: 0 };
  const { actions, invalid, refusedButSpent } = recordEngine(eng, stepRef);
  const stallSteps = config.stallSteps ?? 300;
  const loopSteps = config.loopSteps ?? 400;
  const checkEvery = config.checkEvery ?? 25;
  let problem: SimBundle | null = null;
  const fail = (kind: SimProblemKind, detail: string) => {
    if (problem) return;
    problem = {
      harness: SIM_HARNESS_VERSION,
      reason: { kind, detail, step: stepRef.step, turn: eng.state.turn, depth: eng.state.currentDepth },
      sim: config,
      engineConfig,
      actions,
      logTail: eng.state.log.slice(-30).map((l) => l.text),
      hash: stateHash(eng),
      state: eng.exportState(),
    };
  };

  let lastTurn = -1, sameTurn = 0;
  const recent: number[] = [];
  let loopHp = 0, loopDepth = 0;
  const onStep = (e: GameEngine) => {
    stepRef.step++;
    const s = e.state;
    // stall: the bot keeps deciding but no turn passes
    if (s.turn === lastTurn) {
      if (++sameTurn >= stallSteps) fail('stall', `${sameTurn} bot steps on turn ${s.turn}`);
    } else {
      lastTurn = s.turn;
      sameTurn = 0;
    }
    // loop: confined to ≤3 tiles for loopSteps steps, no foe in sight, not healing, same floor
    const h = s.hero;
    const key = h.y * 1000 + h.x;
    if (s.currentDepth !== loopDepth || h.hp > loopHp || e.getVisibleEnemies().some((x) => !x.isAlly && x.hp > 0)) recent.length = 0;
    loopDepth = s.currentDepth;
    loopHp = h.hp;
    recent.push(key);
    if (recent.length > loopSteps) recent.shift();
    if (recent.length >= loopSteps && new Set(recent).size <= 3) fail('loop', `${loopSteps} steps within ${new Set(recent).size} tiles at ${h.x},${h.y}`);
    if (checkEvery && stepRef.step % checkEvery === 0) {
      const errs = soloInvariants(e);
      if (errs.length) fail('invariant', errs.slice(0, 3).join(' | '));
    }
    if (problem) throw new StopRun();
  };

  let run: RunResult | null = null;
  try {
    const it = botGameSteps(config.seed, config.heroClass, config.difficulty ?? 'normal', {
      engine: eng, policy: config.policy, maxDepth: config.maxDepth, maxTurns: config.maxTurns, onStep,
    });
    for (;;) {
      const r = it.next();
      if (r.done) {
        run = r.value;
        break;
      }
      yield;
    }
    if (run.stuck) fail('bot_stuck', 'the bot gave up (400 idle decisions)');
  } catch (err) {
    if (!(err instanceof StopRun)) fail('exception', err instanceof Error ? (err.stack ?? err.message).split('\n').slice(0, 4).join(' ') : String(err));
  }
  const history = config.keepHistory ? { engineConfig, actions, hash: stateHash(eng) } : undefined;
  return { config, run, steps: stepRef.step, actions: actions.length, invalid, refusedButSpent, problem, history, ms: Math.round(performance.now() - t0) };
}

class StopRun extends Error {}

/**
 * Re-apply a bundle's actions to a fresh engine. `ok` when the final state hash matches the bundle's, which is
 * what "deterministic reproduction" means here; `stopAt` replays only actions before that bot step.
 */
export function replayBundle(b: Pick<SimBundle, 'engineConfig' | 'actions' | 'hash'>, stopAt?: number): { engine: GameEngine; hash: string; ok: boolean; applied: number } {
  const eng = new GameEngine(b.engineConfig);
  eng.confirmDangers = false;
  const api = eng as unknown as Record<string, (...a: unknown[]) => unknown>;
  let applied = 0;
  for (const a of b.actions) {
    if (stopAt !== undefined && a.s >= stopAt) break;
    if (a.m === 'confirmDangers') continue;
    api[a.m](...a.a);
    applied++;
  }
  const hash = stateHash(eng);
  return { engine: eng, hash, ok: stopAt === undefined && hash === b.hash, applied };
}
