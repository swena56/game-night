/**
 * Auto graphics (production readiness §3): pick the preset from measured frame rate, not from device names.
 *
 * Only *busy* frames count (a turn-based view idles at ~30 fps on purpose). Frames are grouped into windows; a
 * step down needs `downWindows` slow windows in a row, a step up needs `upWindows` fast ones (more evidence to
 * climb than to fall). After any change there is a cooldown, and a level that was just dropped stays blocked for
 * `retryAfterSec`, so the setting cannot bounce between two presets. Ultra is never chosen automatically.
 * Pure: no DOM, no three.js. The renderer feeds it frames and applies what it returns.
 */
import type { GraphicsQuality } from './graphicsQuality';

/** One level Automatic can choose. `sharp` draws a phone's picture at 1.5 pixels a point instead of 1. */
export interface AutoStep { quality: GraphicsQuality; sharp: boolean }

export const AUTO_STEPS: readonly AutoStep[] = [{ quality: 'low', sharp: false }, { quality: 'medium', sharp: false }, { quality: 'high', sharp: false }];
/** A phone gains most from a sharper picture, so that comes first. High is left out: its bloom costs a phone too much. */
export const PHONE_STEPS: readonly AutoStep[] = [{ quality: 'low', sharp: false }, { quality: 'low', sharp: true }, { quality: 'medium', sharp: true }];
/** The same without the sharper picture, for whoever turned it off. */
export const PHONE_STEPS_SOFT: readonly AutoStep[] = [{ quality: 'low', sharp: false }, { quality: 'medium', sharp: false }];

export interface AutoQualityConfig {
  windowSec: number;
  /** Mean busy fps under this marks a slow window. */
  downFps: number;
  /** Mean busy fps at or over this marks a fast window. */
  upFps: number;
  downWindows: number;
  upWindows: number;
  cooldownSec: number;
  retryAfterSec: number;
  slowFrameSec?: number;
  slowShareDown?: number;
  /** Under the lowest level, may the picture be drawn at three quarters of its size? */
  small?: boolean;
}

export const DEFAULT_AUTO_QUALITY: AutoQualityConfig = {
  windowSec: 3,
  downFps: 40,
  upFps: 56,
  downWindows: 2,
  upWindows: 6,
  cooldownSec: 15,
  retryAfterSec: 180,
  slowFrameSec: 0.036,
  slowShareDown: 0.25,
  small: true,
};

/**
 * A phone in the middle of play draws about 50 frames a second. Between 40 and 56 it neither fell nor climbed, and stayed
 * on Low for good. Steady matters more than fast in a game of turns, so it climbs from 46 and gives way under 34, and
 * a level that didn't hold is left alone for ten minutes: a warm phone doesn't cool in three.
 */
export const PHONE_AUTO_QUALITY: AutoQualityConfig = { ...DEFAULT_AUTO_QUALITY, downFps: 34, upFps: 46, retryAfterSec: 600, small: false };

export interface AutoQualityChange {
  quality: GraphicsQuality;
  sharp: boolean;
  /** Drawn at three quarters of its size: a computer's step below Low. */
  small: boolean;
  from: GraphicsQuality;
  fps: number;
  direction: 'down' | 'up';
}

const RANK: Record<GraphicsQuality, number> = { low: 0, medium: 1, high: 2, ultra: 3 };

/** The highest step that costs no more than this. A phone on plain Medium counts as Low and sharp: about the same work. */
export function autoStepIndex(steps: readonly AutoStep[], quality: GraphicsQuality, sharp: boolean): number {
  let at = 0;
  const cost = (q: GraphicsQuality, fine: boolean) => RANK[q] + (fine ? 0.5 : 0);
  steps.forEach((s, i) => { if (cost(s.quality, s.sharp) <= cost(quality, sharp)) at = i; });
  return at;
}

/** The steps Automatic has on this device. A phone with plain pixels has nothing to sharpen. */
export function autoSteps(phone: boolean, sharper = true, dpr = 1): readonly AutoStep[] {
  return !phone ? AUTO_STEPS : sharper && dpr > 1 ? PHONE_STEPS : PHONE_STEPS_SOFT;
}

/** Where Automatic begins from what was kept: known before the view is built, so no other level is prepared for nothing. */
export function autoStart(steps: readonly AutoStep[], quality: GraphicsQuality, sharp: boolean, ceiling = steps.length - 1): AutoStep {
  return steps[Math.min(Math.max(0, ceiling), autoStepIndex(steps, quality, sharp))];
}

export class AutoQualityGovernor {
  private level: number;
  private ceiling: number;
  private smaller = false;
  private smallSince = -Infinity;
  private frames = 0;
  private time = 0;
  private slowFrames = 0;
  private slow = 0;
  private fast = 0;
  private lastChangeAt = -Infinity;
  /** Seconds at which each level was last dropped from. */
  private droppedAt: number[];
  public lastFps = 0;
  public windows = 0;

  constructor(start: GraphicsQuality, private readonly cfg: AutoQualityConfig = DEFAULT_AUTO_QUALITY, private readonly steps: readonly AutoStep[] = AUTO_STEPS, sharp = false) {
    this.droppedAt = steps.map(() => -Infinity);
    this.level = autoStepIndex(steps, start, sharp);
    this.ceiling = steps.length - 1;
  }

  get quality(): GraphicsQuality {
    return this.steps[this.level].quality;
  }

  get sharp(): boolean {
    return this.steps[this.level].sharp;
  }

  get small(): boolean {
    return this.smaller;
  }

  /** Is this what it has chosen? */
  isAt(q: GraphicsQuality, sharp: boolean): boolean {
    return this.quality === q && this.sharp === sharp;
  }

  /** Never climb above this step (after a GPU context loss, for example). Lowers the current level if needed. */
  capAt(step: number): void {
    this.ceiling = Math.max(0, Math.min(this.ceiling, step));
    if (this.level > this.ceiling) this.level = this.ceiling;
  }

  /** Follow an outside change (benchmark, recovery) without counting it as the governor's own. */
  sync(q: GraphicsQuality, sharp: boolean, nowSec: number): void {
    this.level = Math.min(this.ceiling, autoStepIndex(this.steps, q, sharp));
    if (this.level > 0) this.smaller = false;
    this.lastChangeAt = nowSec;
    this.resetWindow();
    this.slow = this.fast = 0;
  }

  /**
   * Feed one frame interval. Returns a change to apply, or null. `held`: the even beat (frameRhythm.ts) draws only so
   * many pictures a second and could draw more, so it is judged by whether it keeps that. Every third beat counts as
   * slow all the same: the picture gives way before the pace does.
   */
  sample(frameSec: number, nowSec: number, busy: boolean, held?: { fps: number; every: number }): AutoQualityChange | null {
    if (!busy || !(frameSec > 0.001) || frameSec > 0.25) return null;
    this.frames++;
    this.time += frameSec;
    if (frameSec > Math.max(this.cfg.slowFrameSec ?? 0.036, held ? 1.25 / held.fps : 0)) this.slowFrames++;
    if (this.time < this.cfg.windowSec) return null;
    const fps = this.frames / this.time;
    const slowShare = this.slowFrames / Math.max(1, this.frames);
    this.lastFps = Math.round(fps);
    this.windows++;
    this.resetWindow();
    const downFps = held?.every === 2 ? Math.min(this.cfg.downFps, held.fps * 0.85) : this.cfg.downFps;
    // from an even 45 it may climb as from 46 uneven; an even 30 says nothing about room for more
    const upFps = held && held.fps >= this.cfg.upFps * 0.9 ? Math.min(this.cfg.upFps, held.fps * 0.95) : this.cfg.upFps;
    if (fps < downFps || (held && held.every > 2) || slowShare >= (this.cfg.slowShareDown ?? 0.25)) {
      this.slow++;
      this.fast = 0;
    } else if (fps >= upFps && slowShare < 0.08) {
      this.fast++;
      this.slow = 0;
    } else {
      this.slow = this.fast = 0;
    }
    if (nowSec - this.lastChangeAt < this.cfg.cooldownSec) return null;
    const from = this.quality;
    if (this.slow >= this.cfg.downWindows && this.level > 0) {
      this.droppedAt[this.level] = nowSec;
      this.level--;
      return this.changed(from, fps, 'down', nowSec);
    }
    if (this.slow >= this.cfg.downWindows && this.cfg.small && !this.smaller) {
      this.smaller = true;
      this.smallSince = nowSec;
      return this.changed(from, fps, 'down', nowSec);
    }
    if (this.smaller) {
      if (this.fast < this.cfg.upWindows || nowSec - this.smallSince < this.cfg.retryAfterSec) return null;
      this.smaller = false;
      return this.changed(from, fps, 'up', nowSec);
    }
    const next = this.level + 1;
    if (this.fast >= this.cfg.upWindows && next <= this.ceiling && nowSec - this.droppedAt[next] >= this.cfg.retryAfterSec) {
      this.level = next;
      return this.changed(from, fps, 'up', nowSec);
    }
    return null;
  }

  private changed(from: GraphicsQuality, fps: number, direction: 'down' | 'up', nowSec: number): AutoQualityChange {
    this.lastChangeAt = nowSec;
    this.slow = this.fast = 0;
    return { quality: this.quality, sharp: this.sharp, small: this.smaller, from, fps: Math.round(fps), direction };
  }

  private resetWindow(): void {
    this.frames = 0;
    this.time = 0;
    this.slowFrames = 0;
  }
}
