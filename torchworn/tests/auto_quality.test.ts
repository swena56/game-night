import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AutoQualityGovernor, autoStart, autoStepIndex, autoSteps, DEFAULT_AUTO_QUALITY, PHONE_AUTO_QUALITY, PHONE_STEPS, PHONE_STEPS_SOFT } from '../src/render/autoQuality';
import { lostAt, viewCeiling } from '../src/render/viewLost';
import type { GraphicsQuality } from '../src/render/graphicsQuality';

/** Drive the governor with `seconds` of busy frames at `fps`, starting at t0; returns changes and the end time. */
function run(g: AutoQualityGovernor, fps: number, seconds: number, t0: number) {
  const changes: { t: number; quality: GraphicsQuality; direction: string }[] = [];
  const dt = 1 / fps;
  let t = t0;
  for (; t < t0 + seconds; t += dt) {
    const c = g.sample(dt, t, true);
    if (c) changes.push({ t: +t.toFixed(1), quality: c.quality, direction: c.direction });
  }
  return { changes, t };
}

describe('production readiness §3: Auto graphics governor', () => {
  it('steps down after sustained slow frames, one level per cooldown', () => {
    const g = new AutoQualityGovernor('high');
    const { changes } = run(g, 25, 40, 0);
    expect(changes.map((c) => c.quality)).toEqual(['medium', 'low']);
    expect(changes[1].t - changes[0].t).toBeGreaterThanOrEqual(DEFAULT_AUTO_QUALITY.cooldownSec);
  });

  it('a short hitch (one slow window) does not change anything', () => {
    const g = new AutoQualityGovernor('high');
    let t = run(g, 60, 9, 0).t;
    const hitch = run(g, 20, 3, t);
    t = hitch.t;
    expect(hitch.changes).toEqual([]);
    expect(run(g, 60, 9, t).changes).toEqual([]);
    expect(g.quality).toBe('high');
  });

  it('climbs back only after a long smooth stretch, and never to Ultra', () => {
    const g = new AutoQualityGovernor('low');
    const up = run(g, 60, 120, 0).changes;
    expect(up.map((c) => c.quality)).toEqual(['medium', 'high']);
    expect(up[0].t).toBeGreaterThanOrEqual(DEFAULT_AUTO_QUALITY.windowSec * DEFAULT_AUTO_QUALITY.upWindows - 1);
    expect(g.quality).toBe('high');
  });

  it('does not oscillate: a level just dropped stays blocked for the retry period', () => {
    const g = new AutoQualityGovernor('high');
    // slow on High, smooth on Medium (a device right on the line)
    let t = 0;
    const seen: GraphicsQuality[] = [];
    for (let step = 0; step < 600; step++) {
      const fps = g.quality === 'high' ? 30 : 60;
      const r = run(g, fps, 1, t);
      t = r.t;
      seen.push(...r.changes.map((c) => c.quality));
    }
    // 10 minutes: drop, then at most one retry per retry period (not a bounce every cooldown)
    const flips = seen.length;
    expect(seen[0]).toBe('medium');
    expect(flips).toBeLessThanOrEqual(1 + 2 * Math.ceil(600 / DEFAULT_AUTO_QUALITY.retryAfterSec));
  });

  it('idle (throttled) frames and huge gaps are ignored', () => {
    const g = new AutoQualityGovernor('high');
    for (let t = 0; t < 60; t += 1 / 30) expect(g.sample(1 / 30, t, false)).toBeNull();
    expect(g.sample(2, 61, true)).toBeNull();
    expect(g.windows).toBe(0);
  });

  it('capAt pins the ceiling (after a GPU context loss) and sync follows outside changes', () => {
    const g = new AutoQualityGovernor('high');
    g.capAt(0);
    expect(g.quality).toBe('low');
    expect(run(g, 60, 200, 0).changes).toEqual([]);
    const h = new AutoQualityGovernor('medium');
    h.sync('low', false, 0);
    expect(h.quality).toBe('low');
    // the cooldown starts at the sync, so nothing changes right away
    expect(run(h, 20, 10, 0).changes).toEqual([]);
  });

  it('steps down on sustained frame-pacing spikes even when mean FPS stays above downFps', () => {
    const g = new AutoQualityGovernor('high');
    let t = 0;
    const changes: GraphicsQuality[] = [];
    // Mix fast 12ms frames with 45ms stutter frames (~33% slow tail, mean ~44 FPS > downFps 40).
    for (let i = 0; i < 360; i++) {
      const dt = i % 3 === 0 ? 0.045 : 0.012;
      t += dt;
      const c = g.sample(dt, t, true);
      if (c) changes.push(c.quality);
    }
    expect(changes).toContain('medium');
    expect(g.quality).toBe('medium');
  });

  it('the settings screen offers Auto, and a hand-picked preset or override turns it off', () => {
    const modals = readFileSync('src/ui/SettingsModal.tsx', 'utf8');
    expect(modals).toMatch(/testId="gfx"/);
    expect(modals).toMatch(/\['auto', 'Auto'\]/);
    expect(modals).toMatch(/gfxAuto: false, gfxQuality: q/);
    expect(modals).toMatch(/gfxAuto: false, graphicsOverrides: sanitizeGraphicsOverrides/);
    const app = readFileSync('src/ui/App.tsx', 'utf8');
    expect(app).toMatch(/const auto = !soak && p\.gfxAuto !== false && Object\.keys\(overrides\)\.length === 0;/);
    expect(app).toMatch(/r\.setAutoQuality\(auto, /);
  });
});

describe('Automatic on a phone', () => {
  const phone = (q: GraphicsQuality, sharp = false) => new AutoQualityGovernor(q, PHONE_AUTO_QUALITY, PHONE_STEPS, sharp);

  it('climbs at 50 frames a second, where it used to stay on Low for good', () => {
    expect(run(new AutoQualityGovernor('low'), 50, 300, 0).changes).toEqual([]);
    const g = phone('low');
    const { changes } = run(g, 50, 120, 0);
    expect(changes.map((c) => c.quality)).toEqual(['low', 'medium']);
    expect(g.sharp).toBe(true);
    expect(changes[1].t - changes[0].t).toBeGreaterThanOrEqual(PHONE_AUTO_QUALITY.cooldownSec);
  });

  it('keeps a steady 38, gives way at 30, and leaves that step alone for ten minutes', () => {
    expect(run(phone('low', true), 38, 200, 0).changes).toEqual([]);
    const g = phone('low', true);
    const down = run(g, 30, 30, 0);
    expect(down.changes.map((c) => c.direction)).toEqual(['down']);
    expect([g.quality, g.sharp]).toEqual(['low', false]);
    expect(run(g, 60, 500, down.t).changes).toEqual([]);
    expect(run(g, 60, 200, down.t + 500).changes[0]?.direction).toBe('up');
  });

  it('places what it does not offer at the nearest step that costs no more', () => {
    expect(autoStepIndex(PHONE_STEPS, 'low', false)).toBe(0);
    expect(autoStepIndex(PHONE_STEPS, 'medium', false)).toBe(1);
    expect(autoStepIndex(PHONE_STEPS, 'high', false)).toBe(2);
    expect(autoStepIndex(PHONE_STEPS_SOFT, 'low', true)).toBe(0);
    expect(autoStepIndex(PHONE_STEPS_SOFT, 'high', false)).toBe(1);
  });

  it('remembers the step that cost the view, for this version, and stays below it', () => {
    const at = (quality: GraphicsQuality, sharp: boolean, elapsed = 600) => ({ quality, sharp, elapsed });
    const lost = lostAt(undefined, at('medium', true), true);
    expect(viewCeiling(lost)).toBe(1);
    expect(viewCeiling(lostAt(lost, at('low', false), true))).toBe(0);
    expect(viewCeiling(lostAt(lostAt(undefined, at('low', true), true), at('medium', true), true))).toBe(0); // the lowest counts
    expect(viewCeiling({ version: '0.0.1', step: 1 })).toBeUndefined();
    expect(lostAt(undefined, at('medium', true, 5), true)).toBeUndefined(); // too soon to say anything
    expect(lostAt(undefined, at('high', false), false)).toBeUndefined(); // a desktop
    expect(lostAt(undefined, at('medium', true), true, false)).toBeUndefined(); // the page was put away: not the level's doing
    const g = phone('low');
    g.capAt(viewCeiling(lost)!);
    expect(run(g, 60, 300, 0).changes.map((c) => c.quality)).toEqual(['low']);
  });

  it('knows its first step before the view is built, so no level is prepared for nothing', () => {
    const steps = autoSteps(true, true, 2.6);
    expect(autoStart(steps, 'medium', false)).toEqual({ quality: 'low', sharp: true }); // what a new phone is given
    expect(autoStart(steps, 'medium', true, 0)).toEqual({ quality: 'low', sharp: false }); // below a remembered loss
    expect(autoSteps(true, true, 1)).toBe(PHONE_STEPS_SOFT); // nothing to sharpen
    expect(autoStart(autoSteps(false), 'high', false).quality).toBe('high');
    const app = readFileSync('src/ui/App.tsx', 'utf8'), scene = readFileSync('src/render/scene.ts', 'utf8');
    expect(app).toMatch(/startStep\(p\)/);
    expect(scene).toMatch(/setGraphicsQuality\(lowered, \{\}, false\)/); // a repaired view gives up the sharper picture too
  });
});
