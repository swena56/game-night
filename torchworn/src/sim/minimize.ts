/**
 * Cuts a failure down to the few commands that cause it.
 *
 * A captured run can be thousands of commands long. Two steps: find the latest saved moment from which the same thing still
 * goes wrong, then drop commands from what is left for as long as it does (delta debugging). The result is an ordinary bundle
 * that starts from that moment, so the replay command and the replay page open it like any other.
 *
 * Only what the rules themselves show can be cut down: a broken invariant or an exception. A stall or a loop belongs to the
 * agent's decisions, which a recording does not hold.
 */
import type { GameEngine } from '../core/engine';
import { InvariantWatch } from './invariants';
import { openReplay, SEVERITY, stateHash, type RecordedAction, type SimBundle } from './simHarness';

export interface Failure { kind: 'exception' | 'invariant'; detail: string; at: number }

/** The same failure in other numbers is the same failure. */
export function signature(f: Pick<Failure, 'kind' | 'detail'>): string {
  return `${f.kind}: ${f.detail.split(' | ')[0].replace(/^d\d+ t\d+: /, '').replace(/\b\w*\d[\w.]*\b/g, '#').slice(0, 160)}`;
}

/** Play the commands and stop at the first thing wrong. `quietUntil` skips the checks for the first commands. */
function firstFailure(b: SimBundle, actions: RecordedAction[], start: unknown, quietUntil = 0, onBefore?: (i: number, eng: GameEngine) => void, want?: string): { failure: Failure; engine: GameEngine } | null {
  const r = openReplay({ ...b, actions, start, pulses: [] });
  const watch = new InvariantWatch();
  try {
    for (let i = 0; i < r.actions.length; i++) {
      onBefore?.(i, r.engine);
      let failure: Failure | null = null;
      try {
        const { result } = r.next()!;
        if (result instanceof Error) failure = { kind: 'exception', detail: result.message, at: i };
      } catch (e) { failure = { kind: 'exception', detail: (e as Error).message, at: i }; }
      if (!failure) {
        watch.follow(r.engine);
        if (i >= quietUntil) {
          const errs = watch.check(r.engine, i === r.actions.length - 1);
          if (errs.length) failure = { kind: 'invariant', detail: errs.slice(0, 3).join(' | '), at: i };
        }
      }
      if (failure && (!want || signature(failure) === want)) return { failure, engine: r.engine };
    }
    return null;
  } finally { r.close(); }
}

export interface Minimized { bundle: SimBundle; from: number; to: number; tries: number; note?: string }

/** Null, with a reason, when the bundle cannot be cut down. Bounded by `maxMs`; what was reached by then is returned. */
export function minimize(b: SimBundle, maxMs = 60_000): Minimized | string {
  if (b.reason.kind !== 'invariant' && b.reason.kind !== 'exception') return `a ${b.reason.kind} (${SEVERITY[b.reason.kind]}) is about the agent's decisions, which a recording does not hold; look at it with --replay ... --trace`;
  const t0 = performance.now();
  const all = b.actions.filter((a) => a.m !== 'confirmDangers');
  // the harness looks every few steps, so the cause is a little before the end; from there on look after every command
  const near = Math.max(0, all.findIndex((a) => a.s >= b.reason.step - 12));
  const first = firstFailure(b, all, b.start, near) ?? firstFailure(b, all, b.start, 0);
  if (!first) return 'it does not go wrong when played again on this version';
  const want = signature(first.failure);
  const cut = all.slice(0, first.failure.at + 1);

  // saved moments 1, 2, 4, 8... commands before it went wrong
  const marks = new Map<number, unknown>();
  const wanted = new Set<number>();
  for (let k = 1; k <= cut.length; k *= 2) wanted.add(cut.length - k);
  firstFailure(b, cut, b.start, cut.length, (i, eng) => { if (wanted.has(i)) marks.set(i, eng.exportState()); });

  let tries = 0;
  const fails = (actions: RecordedAction[], start: unknown) => { tries++; return firstFailure(b, actions, start, 0, undefined, want); };
  let start: unknown = b.start;
  let left = cut;
  for (const i of [...marks.keys()].sort((x, y) => y - x)) {
    const got = fails(cut.slice(i), marks.get(i));
    if (got) { start = marks.get(i); left = cut.slice(i, i + got.failure.at + 1); break; }
    if (performance.now() - t0 > maxMs) break;
  }
  for (let n = 2; left.length > 1 && performance.now() - t0 < maxMs;) {
    const size = Math.ceil(left.length / n);
    let smaller: RecordedAction[] | null = null;
    for (let i = 0; i < left.length && !smaller && performance.now() - t0 < maxMs; i += size) {
      const rest = [...left.slice(0, i), ...left.slice(i + size)];
      const got = fails(rest, start);
      if (got) smaller = rest.slice(0, got.failure.at + 1);
    }
    if (smaller) { left = smaller; n = Math.max(2, n - 1); } else if (size === 1) break; else n = Math.min(left.length, n * 2);
  }

  const end = fails(left, start)!;
  const s = end.engine.state;
  return {
    from: all.length, to: left.length, tries, ...(performance.now() - t0 >= maxMs ? { note: 'stopped at the time limit; it may get smaller' } : {}),
    bundle: {
      ...b, start, actions: left, pulses: [], minimized: { from: all.length, to: left.length, tries },
      reason: { ...b.reason, kind: end.failure.kind, detail: end.failure.detail, step: left[left.length - 1].s, turn: s.turn },
      logTail: s.log.slice(-30).map((l) => l.text), hash: stateHash(end.engine), state: end.engine.exportState(),
    },
  };
}
