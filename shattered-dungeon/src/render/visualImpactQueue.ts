/** Presentation-only cue scheduler. Its clock advances with animation time, including hit-stop. */
export class VisualImpactQueue {
  private now = 0;
  // A stalled renderer or a burst of turns must not build an unbounded backlog.
  private readonly capacity = 128;
  private entries: { due: number; actorId?: string; fn: () => void }[] = [];

  enqueue(delay: number, actorId: string | undefined, fn: () => void): void {
    if (!Number.isFinite(delay) || delay <= 0.001) { fn(); return; }
    // Resolve oldest cues rather than dropping outcomes when presentation falls behind.
    while (this.entries.length >= this.capacity) this.entries.shift()!.fn();
    this.entries.push({ due: this.now + delay, actorId, fn });
    this.entries.sort((a, b) => a.due - b.due);
  }

  remaining(actorId: string): number {
    let remaining = 0;
    for (const entry of this.entries) if (entry.actorId === actorId) remaining = Math.max(remaining, entry.due - this.now);
    return remaining;
  }

  advance(dt: number): void {
    if (Number.isFinite(dt)) this.now += Math.max(0, dt);
    this.flush(false);
  }

  flush(all: boolean): void {
    while (this.entries.length && (all || this.entries[0].due <= this.now)) this.entries.shift()!.fn();
  }

  clear(): void { this.entries.length = 0; }
  cancelActor(actorId: string): void {
    this.entries = this.entries.filter((e) => e.actorId !== actorId);
  }
  /** Immediately resolve all queued cues for a specific actor (e.g. before floor transition or death). */
  flushActor(actorId: string): void {
    const keep: typeof this.entries = [];
    const run: typeof this.entries = [];
    for (const e of this.entries) {
      if (e.actorId === actorId) run.push(e);
      else keep.push(e);
    }
    this.entries = keep;
    for (const e of run) e.fn();
  }
  hasPending(): boolean { return this.entries.length > 0; }
  get length(): number { return this.entries.length; }
}
