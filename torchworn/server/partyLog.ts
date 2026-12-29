/**
 * What the party server writes down about play: how long people waited in a co-op run and why (TW-405), and how many
 * matches of each mode were started in a month (TW-704). Totals only: no names, no room codes, no seeds, no moves.
 */
import * as fs from 'fs';
import * as path from 'path';
import { AWAY_MS, BREAK_MS, waitCause, WAIT_CAUSES, type WaitCause, type WaitContext, type WaitSummary } from '../src/core/waiting';
import type { CoopGameState } from '../src/core/coopTypes';

/** A gap between two looks longer than this is a stalled server, not somebody waiting. */
const MAX_STEP_MS = 2000;

/** Adds up one run. Keep it for as long as the run lasts; a restart of the server begins a new one. */
export class WaitTally {
  private last = 0;
  private played = 0;
  private playedBy = new Map<string, number>();
  private causes = new Map<WaitCause, number>();
  private acted = new Map<string, number>();
  private now = new Map<string, { cause: WaitCause; ms: number }>();
  private longest: { cause: WaitCause; ms: number } | null = null;

  /** Somebody did something. */
  act(playerId: string, now: number): void {
    this.acted.set(playerId, now);
  }

  look(cs: CoopGameState, now: number, roams?: WaitContext['roams']): void {
    const step = this.last ? now - this.last : 0;
    this.last = now;
    if (cs.match || cs.status !== 'playing' || step <= 0 || step > MAX_STEP_MS) return;
    const people = cs.heroOrder.filter((id) => { const h = cs.heroes[id]; return h && !h.isBot && h.connected; });
    for (const id of people) if (!this.acted.has(id)) this.acted.set(id, now); // seen for the first time: not away yet
    if (people.length < 2) return; // alone with bots there is nobody to wait for
    if (people.every((id) => now - this.acted.get(id)! > BREAK_MS)) return;
    const away = (id: string) => now - (this.acted.get(id) ?? now) > AWAY_MS;
    for (const id of people) {
      this.played += step;
      this.playedBy.set(id, (this.playedBy.get(id) ?? 0) + step);
      const cause = waitCause(cs, id, { away, roams });
      const was = this.now.get(id);
      if (!cause) { this.now.delete(id); continue; }
      this.causes.set(cause, (this.causes.get(cause) ?? 0) + step);
      const run = { cause, ms: (was?.cause === cause ? was.ms : 0) + step };
      this.now.set(id, run);
      if (!this.longest || run.ms > this.longest.ms) this.longest = run;
    }
  }

  /** Null until two people have played together for a minute. */
  summary(): WaitSummary | null {
    const longestSeat = Math.max(0, ...this.playedBy.values());
    if (longestSeat < 60_000) return null;
    const waited = [...this.causes.values()].reduce((a, b) => a + b, 0);
    return {
      people: this.playedBy.size,
      minutes: Math.round(longestSeat / 6000) / 10,
      share: Math.round((waited / this.played) * 1000) / 1000,
      causes: Object.fromEntries(WAIT_CAUSES.filter((c) => this.causes.has(c)).map((c) => [c, Math.round(this.causes.get(c)! / 1000)])),
      longest: this.longest ? { cause: this.longest.cause, seconds: Math.round(this.longest.ms / 1000) } : undefined,
    };
  }
}

export interface PartyLine extends WaitSummary {
  /** The day, not the hour. */
  day: string;
  end: 'victory' | 'dead' | 'stopped';
  floor: number;
  floors: number;
}

/** Month -> mode -> matches started, and how many of them had two people or more in them. */
export type ModeCounts = Record<string, Record<string, { matches: number; together: number }>>;

/** The two files, beside the saves. Neither name can be a room code. */
export class PartyLog {
  constructor(private readonly dir: string) {}
  private file = (name: string) => path.join(this.dir, name);
  get waitingFile(): string { return this.file('party-waiting.jsonl'); }
  get modesFile(): string { return this.file('mode-counts.json'); }

  run(cs: CoopGameState, tally: WaitTally | undefined, now = new Date()): WaitSummary | null {
    const w = tally?.summary();
    if (!w) return null;
    const line: PartyLine = {
      day: now.toISOString().slice(0, 10),
      end: cs.status === 'victory' ? 'victory' : cs.status === 'playing' ? 'stopped' : 'dead',
      floor: cs.currentDepth, floors: cs.settings.maxDepth, ...w,
    };
    try {
      fs.appendFileSync(this.waitingFile, `${JSON.stringify(line)}\n`, 'utf-8');
    } catch {
      // ignore disk errors
    }
    return w;
  }

  modes(): ModeCounts {
    try {
      const v = JSON.parse(fs.readFileSync(this.modesFile, 'utf-8'));
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  }

  started(mode: string, people: number, now = new Date()): void {
    const all = this.modes(), month = now.toISOString().slice(0, 7);
    const c = ((all[month] ??= {})[mode] ??= { matches: 0, together: 0 });
    c.matches++;
    if (people >= 2) c.together++;
    try {
      fs.writeFileSync(`${this.modesFile}.tmp`, JSON.stringify(all), 'utf-8');
      fs.renameSync(`${this.modesFile}.tmp`, this.modesFile);
    } catch {
      // ignore disk errors
    }
  }
}
