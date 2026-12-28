/**
 * New journal entries, shown one after another at the top of the screen (WorldUi.tsx, JournalToast). A note is a button, so one
 * that lay over an open window took the taps meant for it. While a window is open the notes wait, and a note cut short comes again.
 */
export class NoteQueue {
  private waiting: string[] = [];
  private shown: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private held = false;

  constructor(private readonly show: (entry: string | null) => void, private readonly ms = 3600) {}

  push(entry: string): void {
    this.waiting.push(entry);
    if (this.shown === null) this.next();
  }

  /** A window opened over the dungeon, or the last one closed. */
  hold(on: boolean): void {
    if (this.held === on) return;
    this.held = on;
    if (on) {
      if (this.shown !== null) this.waiting.unshift(this.shown);
      this.put(null);
    } else this.next();
  }

  /** The note on the screen was tapped. It opens the journal, and the next note comes when that is closed. */
  taken(): void {
    this.put(null);
  }

  private next(): void {
    if (!this.held) this.put(this.waiting.shift() ?? null);
  }

  private put(entry: string | null): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (entry === null && this.shown === null) return;
    this.shown = entry;
    this.show(entry);
    if (entry !== null) this.timer = setTimeout(() => this.next(), this.ms);
  }
}
