/** Presentation-only cue scheduler. Its clock advances with animation time, including hit-stop. */
export class VisualImpactQueue {
  private now = 0;
  private entries: { due: number; actorId?: string; fn: () => void }[] = [];

  enqueue(delay: number, actorId: string | undefined, fn: () => void): void {
    if (delay <= 0.001) { fn(); return; }
    this.entries.push({ due: this.now + delay, actorId, fn });
    this.entries.sort((a, b) => a.due - b.due);
  }

  remaining(actorId: string): number {
    let remaining = 0;
    for (const entry of this.entries) if (entry.actorId === actorId) remaining = Math.max(remaining, entry.due - this.now);
    return remaining;
  }

  advance(dt: number): void {
    this.now += Math.max(0, dt);
    this.flush(false);
  }

  flush(all: boolean): void {
    while (this.entries.length && (all || this.entries[0].due <= this.now)) this.entries.shift()!.fn();
  }

  clear(): void { this.entries.length = 0; }
  get length(): number { return this.entries.length; }
}
