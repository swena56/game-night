/**
 * An even beat. A screen shows a picture every 11 ms at 90 Hz, 17 ms at 60 Hz. A game that needs a little longer than
 * that shows some pictures for one beat, some for two or three, and it looks rougher than fewer pictures shown equally
 * long. When too many miss the beat, every second one (or third) is drawn instead, until the full rate holds again.
 *
 * Pure: the pacer tells it when the browser offers a frame and when a picture was drawn.
 */
export class FrameRhythm {
  /** Play between two judgements. */
  static readonly WINDOW_MS = 3000;
  /** More than this share of late pictures makes a bad window; two in a row slow the beat. */
  static readonly LATE_SHARE = 0.2;
  static readonly RETRY_MS = 20_000;
  static readonly LEAVE_ALONE_MS = 300_000;
  static readonly SLOWEST_FPS = 28;
  /** Not held if that gave up more than this: 52 pictures a second look better than an even 30. */
  static readonly WORTH_IT = 1.6;

  private on = true;
  /** One picture every so many beats. */
  private every = 1;
  private beat = 0;
  private lastOffer = 0;
  private lightOffer = false;
  /** Gaps between offers after a frame without a picture: nothing delayed them, so they show the screen's own beat. */
  private light: number[] = [];
  private any: number[] = [];
  private played = 0;
  private pictures = 0;
  private late = 0;
  private bad = 0;
  private trialFrom = 0;
  private changedAt = 0;
  private aloneUntil = 0;

  /** Beats for one picture. The beat can grow after it was chosen (a battery saver halves the screen's rate, a busy computer
   *  offers fewer frames), so the floor is kept here too: seen on a laptop on 29 December, two beats of 33 ms, 15 a second. */
  get hold(): number {
    if (!this.on) return 1;
    let n = this.every;
    while (n > 1 && this.beat * n > 1000 / FrameRhythm.SLOWEST_FPS) n--;
    return n;
  }

  /** The screen's beat in ms, or 0 while unknown. */
  get beatMs(): number {
    return this.beat;
  }

  /** Pictures a second while held, or 0. */
  get heldFps(): number {
    return this.hold > 1 && this.beat ? 1000 / (this.beat * this.every) : 0;
  }

  setOn(on: boolean): void {
    if (this.on === on) return;
    this.on = on;
    this.freshStart();
  }

  /** The work has changed (another graphics level): what was learnt about the full rate no longer counts. */
  freshStart(): void {
    this.every = 1;
    this.trialFrom = this.aloneUntil = this.bad = 0;
    this.clear();
  }

  /** The browser offers a frame. */
  offer(now: number): void {
    const gap = now - this.lastOffer;
    this.lastOffer = now;
    const list = this.lightOffer ? this.light : this.any;
    this.lightOffer = true; // until a picture is drawn in it
    if (gap < 3 || gap > 40) return;
    list.push(gap);
    if (list.length < 30) return;
    const sorted = list.splice(0).sort((a, b) => a - b);
    if (list === this.light) this.beat = sorted[15];
    else if (!this.beat || sorted[6] < this.beat * 0.9) this.beat = sorted[6];
  }

  pause(): void {
    this.lastOffer = 0;
    this.lightOffer = false;
  }

  /** May the next picture of a movement be drawn, `gap` ms after the last? */
  due(gap: number): boolean {
    return this.hold === 1 || !this.beat || gap >= (this.hold - 0.5) * this.beat;
  }

  /** A picture was drawn. `gap` is the time since the last one if both belong to a movement, else 0. */
  drew(now: number, gap: number): void {
    this.lightOffer = false;
    if (!this.on || !this.beat || gap <= 0 || gap > 250) return;
    this.played += gap;
    this.pictures++;
    if (gap > (this.hold + 0.5) * this.beat) this.late++;
    if (this.played >= FrameRhythm.WINDOW_MS) this.judge(now);
  }

  private judge(now: number): void {
    const bad = this.late > this.pictures * FrameRhythm.LATE_SHARE;
    const fps = (this.pictures * 1000) / this.played;
    this.clear();
    if (this.trialFrom) {
      if (bad) {
        this.every = this.trialFrom;
        this.aloneUntil = now + FrameRhythm.LEAVE_ALONE_MS;
      }
      this.trialFrom = 0;
      this.changedAt = now;
      this.bad = 0;
      return;
    }
    this.bad = bad ? this.bad + 1 : 0;
    const slower = 1000 / (this.beat * (this.every + 1));
    if (this.bad >= 2 && this.every < 3 && slower >= FrameRhythm.SLOWEST_FPS && fps <= slower * FrameRhythm.WORTH_IT) {
      this.every++;
      this.changedAt = now;
      this.bad = 0;
    } else if (this.every > 1 && !bad && now - this.changedAt >= FrameRhythm.RETRY_MS && now >= this.aloneUntil) {
      this.trialFrom = this.every--;
    }
  }

  private clear(): void {
    this.played = this.pictures = this.late = 0;
  }
}
