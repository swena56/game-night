/**
 * Frame pacing, modal pause, idle throttling, and 1-second rolling perf-window accounting
 * for DungeonRenderer. Pure / headless-testable so pacing policies can be verified without WebGL.
 */

export interface FrameStats {
  drawn: number;
  skipped: number;
  idle: boolean;
}

export interface PerfWindowSnapshot {
  fps: number;
  cpuMs: number;
  browserFps: number;
  avgMs: number;
  p95Ms: number;
}

export interface FrameDecision {
  draw: boolean;
  reason: 'draw' | 'wake' | 'hidden' | 'modal' | 'throttled';
}

export class FramePacer {
  /** Hold full frame rate briefly after any input, camera movement, or engine event. */
  public static readonly ACTIVE_HOLD_MS = 1200;
  /** Initial idle frame rate while ambient transitions settle. */
  public static readonly IDLE_FPS = 30;
  /** Calm-dungeon deep-idle frame rate once nothing has moved for DEEP_IDLE_AFTER_MS. */
  public static readonly DEEP_IDLE_FPS = 15;
  /** Further lowered deep-idle cadence when the user enabled reduced motion. */
  public static readonly REDUCED_MOTION_DEEP_IDLE_FPS = 10;
  /** Nobody has touched it for a good while: just enough that the flames still move, for a phone's battery. */
  public static readonly AWAY_FPS = 8;
  public static readonly AWAY_AFTER_MS = 45_000;
  /** Milliseconds of calm after last activity before stepping down from IDLE_FPS to DEEP_IDLE_FPS. */
  public static readonly DEEP_IDLE_AFTER_MS = 4000;

  public readonly frameStats: FrameStats = { drawn: 0, skipped: 0, idle: false };

  private modalPaused = false;
  private wakePending = false;
  private lastActivityAt = 0;
  private lastCamSig = '';
  private lastDrawTime = 0;

  private perf = {
    start: 0,
    frames: 0,
    fps: 0,
    browserFrames: 0,
    browserFps: 0,
    cpuMs: 0,
    cpuAcc: 0,
    frameTimes: [] as number[],
    lastDraw: 0,
    avgMs: 0,
    p95Ms: 0,
  };

  constructor(initialNow = 0) {
    this.lastDrawTime = initialNow;
  }

  public isModalPaused(): boolean {
    return this.modalPaused;
  }

  /**
   * Pause or resume rendering behind full-screen modals (Backpack, Shop, Settings, Journal).
   * Resets the perf window cleanly on pause/resume so auto-quality and FPS telemetry are not skewed,
   * and arms an immediate wake draw on resume so there is never a stale frame.
   */
  public setModalPaused(paused: boolean, now = typeof performance !== 'undefined' ? performance.now() : 0): boolean {
    const next = Boolean(paused);
    if (this.modalPaused === next) return false;
    this.modalPaused = next;
    this.resetPerfWindow();
    if (next) {
      this.wakePending = false;
      this.frameStats.idle = true;
      return false;
    }
    this.wakePending = true;
    this.lastActivityAt = now;
    // Anchor lastDrawTime so the resumed frame gets a clean, bounded delta instead of the modal duration.
    this.lastDrawTime = now;
    return true;
  }

  /** One more picture even behind a full window: what it shows at its edges has changed. */
  public drawOnce(): void {
    this.wakePending = true;
  }

  /** Mark the scene as active: full frame rate for ACTIVE_HOLD_MS. */
  public poke(now = typeof performance !== 'undefined' ? performance.now() : 0): void {
    this.lastActivityAt = now;
  }

  public isRecentActivity(now: number): boolean {
    return now - this.lastActivityAt < FramePacer.ACTIVE_HOLD_MS;
  }

  /** Returns true if camera parameters changed since the previous check (and refreshes activity). */
  public checkCameraSignature(sig: string, now: number): boolean {
    if (sig !== this.lastCamSig) {
      this.lastCamSig = sig;
      this.lastActivityAt = now;
      return true;
    }
    return false;
  }

  /** Target idle FPS given time since last activity and reduced-motion preference. */
  public targetIdleFps(now: number, reduceMotion: boolean): number {
    if (now - this.lastActivityAt >= FramePacer.AWAY_AFTER_MS) return FramePacer.AWAY_FPS;
    if (now - this.lastActivityAt >= FramePacer.DEEP_IDLE_AFTER_MS) {
      return reduceMotion ? FramePacer.REDUCED_MOTION_DEEP_IDLE_FPS : FramePacer.DEEP_IDLE_FPS;
    }
    return FramePacer.IDLE_FPS;
  }

  public resetPerfWindow(): void {
    this.perf.start = 0;
    this.perf.lastDraw = 0;
  }

  /** Track browser requestAnimationFrame cadence; resets window cleanly while suspended. */
  public beginBrowserFrame(now: number, suspended: boolean): void {
    const pw = this.perf;
    if (suspended || this.modalPaused) {
      pw.start = 0;
      pw.lastDraw = 0;
      return;
    }
    if (!pw.start) {
      pw.start = now;
      pw.frames = 0;
      pw.browserFrames = 0;
      pw.cpuAcc = 0;
      pw.frameTimes = [];
    }
    pw.browserFrames++;
  }

  /**
   * Decide whether this tick should perform a GPU render pass or skip it.
   * Updates frameStats.idle / drawn / skipped consistently.
   */
  public shouldDraw(
    now: number,
    opts: { busy: boolean; hidden: boolean; contextLost: boolean; reduceMotion: boolean }
  ): FrameDecision {
    if (opts.hidden || opts.contextLost) {
      return { draw: false, reason: 'hidden' };
    }
    if (this.modalPaused && !this.wakePending) {
      this.frameStats.idle = true;
      this.frameStats.skipped++;
      return { draw: false, reason: 'modal' };
    }
    if (this.wakePending) {
      this.wakePending = false;
      this.frameStats.idle = false;
      this.frameStats.drawn++;
      return { draw: true, reason: 'wake' };
    }
    this.frameStats.idle = !opts.busy;
    if (!opts.busy) {
      const targetFps = this.targetIdleFps(now, opts.reduceMotion);
      if (now - this.lastDrawTime < 1000 / targetFps - 2) {
        this.frameStats.skipped++;
        return { draw: false, reason: 'throttled' };
      }
    }
    this.frameStats.drawn++;
    return { draw: true, reason: 'draw' };
  }

  /** Advance draw timestamp and return both wall frame interval and clamped simulation dt. */
  public consumeFrameDelta(now: number): { frameSec: number; rawDt: number } {
    const frameSec = Math.max(0, (now - this.lastDrawTime) / 1000);
    const rawDt = Math.min(0.05, frameSec);
    this.lastDrawTime = now;
    return { frameSec, rawDt };
  }

  public syncDrawTime(now: number): void {
    this.lastDrawTime = now;
  }

  /** Record a completed frame's CPU time and roll the 1-second perf window when elapsed. */
  public recordDrawnFrame(now: number, cpuMs: number): void {
    const pw = this.perf;
    if (!pw.start) {
      pw.start = now;
      pw.frames = 0;
      pw.browserFrames = 0;
      pw.cpuAcc = 0;
      pw.frameTimes = [];
    }
    pw.frames++;
    if (pw.lastDraw > 0 && now > pw.lastDraw) pw.frameTimes.push(now - pw.lastDraw);
    pw.lastDraw = now;
    pw.cpuAcc += cpuMs;
    if (now - pw.start >= 1000) {
      pw.fps = Math.round((pw.frames * 1000) / Math.max(1, now - pw.start));
      pw.cpuMs = +(pw.cpuAcc / Math.max(1, pw.frames)).toFixed(1);
      pw.browserFps = Math.round((pw.browserFrames * 1000) / Math.max(1, now - pw.start));
      const sorted = pw.frameTimes.sort((a, b) => a - b);
      pw.avgMs = sorted.length ? +(sorted.reduce((sum, value) => sum + value, 0) / sorted.length).toFixed(1) : 0;
      pw.p95Ms = sorted.length ? +sorted[Math.ceil(sorted.length * 0.95) - 1].toFixed(1) : 0;
      pw.frameTimes = [];
      pw.browserFrames = 0;
      pw.start = now;
      pw.frames = 0;
      pw.cpuAcc = 0;
    }
  }

  public getPerfSnapshot(): PerfWindowSnapshot {
    const pw = this.perf;
    return {
      fps: pw.fps,
      cpuMs: pw.cpuMs,
      browserFps: pw.browserFps,
      avgMs: pw.avgMs,
      p95Ms: pw.p95Ms,
    };
  }
}
