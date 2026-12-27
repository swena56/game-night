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

export const AUTO_LEVELS: GraphicsQuality[] = ['low', 'medium', 'high'];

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
};

export interface AutoQualityChange {
  quality: GraphicsQuality;
  from: GraphicsQuality;
  fps: number;
  direction: 'down' | 'up';
}

export class AutoQualityGovernor {
  private level: number;
  private ceiling: number;
  private frames = 0;
  private time = 0;
  private slowFrames = 0;
  private slow = 0;
  private fast = 0;
  private lastChangeAt = -Infinity;
  /** Seconds at which each level was last dropped from. */
  private droppedAt: number[] = AUTO_LEVELS.map(() => -Infinity);
  public lastFps = 0;
  public windows = 0;

  constructor(start: GraphicsQuality, private readonly cfg: AutoQualityConfig = DEFAULT_AUTO_QUALITY) {
    this.level = AutoQualityGovernor.indexOf(start);
    this.ceiling = AUTO_LEVELS.length - 1;
  }

  static indexOf(q: GraphicsQuality): number {
    return q === 'ultra' ? AUTO_LEVELS.length - 1 : Math.max(0, AUTO_LEVELS.indexOf(q));
  }

  get quality(): GraphicsQuality {
    return AUTO_LEVELS[this.level];
  }

  /** Never climb above this (after a GPU context loss, for example). Lowers the current level if needed. */
  capAt(q: GraphicsQuality): void {
    this.ceiling = AutoQualityGovernor.indexOf(q);
    if (this.level > this.ceiling) this.level = this.ceiling;
  }

  /** Follow an outside change (benchmark, recovery) without counting it as the governor's own. */
  sync(q: GraphicsQuality, nowSec: number): void {
    this.level = Math.min(this.ceiling, AutoQualityGovernor.indexOf(q));
    this.lastChangeAt = nowSec;
    this.resetWindow();
    this.slow = this.fast = 0;
  }

  /** Feed one frame interval. Returns a change to apply, or null. */
  sample(frameSec: number, nowSec: number, busy: boolean): AutoQualityChange | null {
    if (!busy || !(frameSec > 0.001) || frameSec > 0.25) return null;
    this.frames++;
    this.time += frameSec;
    if (frameSec > (this.cfg.slowFrameSec ?? 0.036)) this.slowFrames++;
    if (this.time < this.cfg.windowSec) return null;
    const fps = this.frames / this.time;
    const slowShare = this.slowFrames / Math.max(1, this.frames);
    this.lastFps = Math.round(fps);
    this.windows++;
    this.resetWindow();
    if (fps < this.cfg.downFps || slowShare >= (this.cfg.slowShareDown ?? 0.25)) {
      this.slow++;
      this.fast = 0;
    } else if (fps >= this.cfg.upFps && slowShare < 0.08) {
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
    return { quality: this.quality, from, fps: Math.round(fps), direction };
  }

  private resetWindow(): void {
    this.frames = 0;
    this.time = 0;
    this.slowFrames = 0;
  }
}
