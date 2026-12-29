import type { SchedulerEntry } from './types';

/**
 * Deterministic action-based turn scheduler.
 * Actors act in ascending `nextTime` order; ties break hero-first, then actorId.
 * Game time only advances when actors consume time (never via frame rate).
 */
export class TurnScheduler {
  private entries: SchedulerEntry[];

  constructor(initial: SchedulerEntry[] = []) {
    this.entries = initial.map((e) => ({ ...e }));
  }

  exportState(): SchedulerEntry[] {
    return this.entries.map((e) => ({ ...e }));
  }

  clear(): void {
    this.entries = [];
  }

  add(actorId: string, startTime: number): void {
    const existing = this.entries.find((e) => e.actorId === actorId);
    if (existing) {
      existing.nextTime = startTime;
    } else {
      this.entries.push({ actorId, nextTime: startTime });
    }
  }

  remove(actorId: string): void {
    this.entries = this.entries.filter((e) => e.actorId !== actorId);
  }

  has(actorId: string): boolean {
    return this.entries.some((e) => e.actorId === actorId);
  }

  getNextTime(actorId: string): number {
    return this.entries.find((e) => e.actorId === actorId)?.nextTime ?? 0;
  }

  /** Advance an actor's next action time by `cost` (rounded to 4 decimals for determinism). */
  spend(actorId: string, cost: number): number {
    const entry = this.entries.find((e) => e.actorId === actorId);
    const safeCost = Math.max(0.05, Math.round(cost * 10000) / 10000);
    if (!entry) {
      const next = safeCost;
      this.entries.push({ actorId, nextTime: next });
      return next;
    }
    entry.nextTime = Math.round((entry.nextTime + safeCost) * 10000) / 10000;
    return entry.nextTime;
  }

  /** Bring an actor's next action forward (a turn given to them), but not before `notBefore`. */
  hasten(actorId: string, by: number, notBefore = -Infinity): void {
    const entry = this.entries.find((e) => e.actorId === actorId);
    if (entry) entry.nextTime = Math.max(notBefore, Math.round((entry.nextTime - by) * 10000) / 10000);
  }

  /** Peek the actor whose turn is earliest. */
  peekNext(heroId = 'hero'): SchedulerEntry | null {
    if (this.entries.length === 0) return null;
    let best = this.entries[0];
    for (let i = 1; i < this.entries.length; i++) {
      const cand = this.entries[i];
      if (cand.nextTime < best.nextTime - 1e-6) {
        best = cand;
      } else if (Math.abs(cand.nextTime - best.nextTime) <= 1e-6) {
        if (cand.actorId === heroId && best.actorId !== heroId) {
          best = cand;
        } else if (best.actorId !== heroId && cand.actorId < best.actorId) {
          best = cand;
        }
      }
    }
    return best;
  }
}
