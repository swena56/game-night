/**
 * Does a run that was saved, closed and opened again play on exactly as if it had never stopped?
 *
 * `InvariantWatch.roundTrip` asks whether a save loads to the same data. That misses anything the engine remembers outside
 * its saved state, which shows only in what happens next. Here a recorded run is played again beside itself: one engine
 * never stops, the other is saved, thrown away and loaded at chosen commands, and the two are compared after every command.
 */
import { GameEngine } from '../core/engine';
import { SeededRNG } from '../core/rng';
import { firstDifference } from './invariants';
import { TUNING_VERSION } from '../core/tuning';
import { openReplay, pulse, SIM_HARNESS_VERSION, type RecordedAction, type Replayable, type SimBundle, type SimResult } from './simHarness';

export interface ResumeFault {
  /** Commands played before the save that led to it. */
  savedAt: number;
  /** The command after which the two runs were first apart, and its place in the recording. */
  apartAt: number;
  command: string;
  before: string | null;
  turn: number;
  depth: number;
  /** The first thing that differs, as a path into the state. */
  difference: string;
}
export interface ResumeReport { commands: number; saves: number; faults: ResumeFault[] }

/** Kinds of moment worth a save of their own: what is under way when a player closes the page. */
export function momentOf(eng: GameEngine): string {
  const s = eng.state;
  const foes = eng.getVisibleEnemies().filter((e) => !e.isAlly && e.hp > 0);
  if (s.boonOffer?.length || s.hero.relicOffer?.length || s.hero.edgeOffer || s.hero.pendingLevelUpChoices?.length) return 'choice';
  if (foes.some((e) => e.isBoss)) return 'guardian';
  if (foes.some((e) => e.aiState === 'hunting')) return 'combat';
  if (eng.isInShop()) return 'shop';
  if ((s.hero.statuses ?? []).length) return 'status';
  return 'walking';
}

const show = (a: RecordedAction | undefined) => (a ? `${a.m}(${a.a.map((x) => JSON.stringify(x)).join(', ')})` : null);

/**
 * Replay `tape` with about `saves` saves, spread over every kind of moment it holds. After a fault the loaded run is
 * set right again from the unbroken one, so that one recording can show several.
 */
export function checkResume(tape: Replayable, saves = 40, seed = 'resume', maxFaults = 5): ResumeReport {
  // one pass to see what there is to interrupt
  const kinds = new Map<string, number[]>();
  const scout = openReplay(tape);
  try {
    while (scout.applied < scout.actions.length) {
      if (scout.engine.state.status !== 'playing') break;
      const k = momentOf(scout.engine);
      (kinds.get(k) ?? kinds.set(k, []).get(k)!).push(scout.applied);
      scout.next();
    }
  } finally { scout.close(); }
  const rng = new SeededRNG(seed);
  const each = Math.max(1, Math.ceil(saves / Math.max(1, kinds.size)));
  const at = new Set([...kinds.values()].flatMap((xs) => rng.shuffle([...xs]).slice(0, each)));

  const straight = openReplay(tape);
  const report: ResumeReport = { commands: straight.actions.length, saves: 0, faults: [] };
  let other: GameEngine | null = null;
  let savedAt = 0;
  let watched = 0;
  const reload = (eng: GameEngine) => {
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(eng.exportState())));
    back.confirmDangers = false;
    return back;
  };
  const apart = () => firstDifference(plain(straight.engine), plain(other!));
  try {
    while (straight.applied < straight.actions.length && report.faults.length < maxFaults) {
      const i = straight.applied;
      if (at.has(i)) {
        other = reload(straight.engine);
        savedAt = i;
        watched = 0;
        report.saves++;
      }
      const { action } = straight.next()!;
      if (!other) continue;
      try { (other as unknown as Record<string, (...a: unknown[]) => unknown>)[action.m](...action.a); } catch { /* a command that throws, throws in both; the state left behind is compared */ }
      watched++;
      // the cheap fingerprint every time, the whole state while the save is fresh and now and then after
      const gone = watched >= 200;
      if (pulse(straight.engine) === pulse(other) && !gone && watched !== 1 && (watched > 3 && watched % 25 !== 0 || sameHere(straight.engine, other))) continue;
      const difference = apart();
      if (difference) {
        const s = straight.engine.state;
        report.faults.push({ savedAt, apartAt: i, command: show(action)!, before: show(straight.actions[savedAt - 1]), turn: s.turn, depth: s.currentDepth, difference });
        other = null;
      } else if (gone) other = null; // whatever a load forgets has shown by now
    }
  } finally { straight.close(); }
  return report;
}

/** Hero and floor alike, read in place: no copy is made, so it can be asked often. */
function sameHere(a: GameEngine, b: GameEngine): boolean {
  return alike(a.state.hero, b.state.hero) && alike(a.getFloor(), b.getFloor());
}
function alike(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return a === undefined ? b === undefined : Number.isNaN(a) && Number.isNaN(b);
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>;
  for (const k in x) if (!alike(x[k], y[k])) return false;
  for (const k in y) if (y[k] !== undefined && x[k] === undefined) return false;
  return true;
}

const plain = (eng: GameEngine): unknown => eng.exportState();

/** The finding as a failure bundle: the whole recording, which replays as it was, and where a save made the difference. */
export function resumeBundle(r: SimResult, detail: string, f: ResumeFault): SimBundle {
  const h = r.history!;
  return {
    harness: SIM_HARNESS_VERSION, reason: { kind: 'resume', detail, step: h.actions[f.apartAt]?.s ?? 0, turn: f.turn, depth: f.depth }, sim: r.config, engineConfig: h.engineConfig,
    actions: h.actions, pulses: h.pulses, events: [], tuningVersion: TUNING_VERSION, logTail: [], hash: h.hash, state: null,
  };
}
