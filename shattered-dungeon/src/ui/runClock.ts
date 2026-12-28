/**
 * How long the run in hand has been played, on this device: time with the page hidden, a phone put down or a window of
 * the title open is not counted. Kept through a reload. It is shown and sent only with the questions after a run.
 */
import type { GameState } from '../core/types';

const KEY = 'torchworn_run_clock_v1';
interface Clock { seed: string; sec: number; turn: number }

export class RunClock {
  private at: Clock | null = null;

  private open(): Clock | null {
    if (this.at) return this.at;
    try {
      const o = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Clock | null;
      if (o && typeof o.seed === 'string' && Number.isFinite(o.sec) && o.sec >= 0 && Number.isFinite(o.turn)) this.at = { seed: o.seed, sec: o.sec, turn: o.turn };
    } catch { /* storage is optional */ }
    return this.at;
  }

  /** Another seed, or a turn count that went back, is another run. A few turns back is this one, after a reload that lost them. */
  private same(state: GameState, c: Clock | null): c is Clock {
    return Boolean(c) && c!.seed === state.config.seed && state.turn > 0 && state.turn >= c!.turn - 30;
  }

  add(state: GameState, sec: number): void {
    const c = this.open();
    this.at = { seed: state.config.seed, sec: (this.same(state, c) ? c.sec : 0) + sec, turn: state.turn };
    try { localStorage.setItem(KEY, JSON.stringify(this.at)); } catch { /* the clock never gets in the way of play */ }
  }

  seconds(state: GameState): number {
    const c = this.open();
    return this.same(state, c) ? c.sec : 0;
  }
}

/** The one clock of this page. */
export const runClock = new RunClock();
