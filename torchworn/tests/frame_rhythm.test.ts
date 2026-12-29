import { describe, expect, it } from 'vitest';
import { FramePacer } from '../src/render/framePacer';
import { FrameRhythm } from '../src/render/frameRhythm';
import { AutoQualityGovernor, DEFAULT_AUTO_QUALITY, PHONE_AUTO_QUALITY, PHONE_STEPS, AUTO_STEPS } from '../src/render/autoQuality';
import { playReport } from '../scripts/playReport';

/** A screen at `hz` and a game whose picture takes `work(n)` ms: which beats pictures land on. */
function play(hz: number, seconds: number, work: (n: number, t: number) => number, pacer = new FramePacer(0), from = 0) {
  const beat = 1000 / hz, gaps: number[] = [];
  const opts = { busy: true, hidden: false, contextLost: false, reduceMotion: false };
  // a moment at rest first, as there always is: the screen's own beat shows between its pictures
  let free = 0, last = 0, n = 0;
  for (let k = 0; k * beat < (seconds + 3) * 1000; k++) {
    const now = from + k * beat;
    if (now < free) continue; // still at work: the browser offers nothing
    const busy = k * beat > 3000;
    pacer.beginBrowserFrame(now, false);
    if (!pacer.shouldDraw(now, { ...opts, busy }).draw) continue;
    pacer.consumeFrameDelta(now);
    pacer.recordDrawnFrame(now, 1, busy);
    if (busy && last) gaps.push(now - last);
    if (busy) last = now;
    free = now + work(n++, now - from);
  }
  return { pacer, gaps, end: from + (seconds + 3) * 1000 };
}
const uneven = (short: number, long: number, every: number) => (n: number) => (n % every === 0 ? long : short);
const even = (gaps: number[]) => {
  const count = new Map<number, number>();
  for (const g of gaps) count.set(Math.round(g), (count.get(Math.round(g)) ?? 0) + 1);
  return Math.max(...count.values()) / gaps.length;
};

describe('an even beat', () => {
  it('draws every second beat when the full rate is missed too often, at 60, 90 and 120 Hz', () => {
    for (const hz of [60, 90, 120]) {
      const beat = 1000 / hz;
      const { pacer, gaps } = play(hz, 24, uneven(beat * 0.8, beat * 1.7, 2));
      expect(pacer.rhythm.beatMs, `${hz}`).toBeCloseTo(beat, 0);
      expect(even(gaps.slice(0, 200)), `${hz} before`).toBeLessThan(0.7);
      expect(even(gaps.slice(-300)), `${hz} after`).toBeGreaterThan(0.9);
      expect(gaps.at(-1)).toBeCloseTo(beat * 2, 0);
    }
  });

  it('leaves a scene that keeps up at the full rate', () => {
    const { pacer, gaps } = play(90, 40, uneven(7, 14, 12));
    expect(pacer.rhythm.hold).toBe(1);
    expect(even(gaps)).toBeGreaterThan(0.85);
  });

  it('goes back up when the scene grows lighter, and stops trying for a while when it does not', () => {
    const lighter = play(90, 60, (n, t) => (t < 15_000 ? uneven(9, 19, 2)(n) : 6));
    expect(lighter.pacer.rhythm.hold).toBe(1);
    const same = play(90, 120, uneven(9, 19, 2));
    expect(same.pacer.rhythm.hold).toBe(2);
    const at90 = same.gaps.slice(800).filter((g) => g < 12).length;
    expect(at90 / same.gaps.length).toBeLessThan(0.05); // one try of three seconds in two minutes
    expect(even(same.gaps.slice(800))).toBeGreaterThan(0.9); // that try included
  });

  it('never trades many pictures for few, and never goes under 28 a second', () => {
    expect(play(60, 30, uneven(10, 20, 4)).pacer.rhythm.hold).toBe(1); // 48 a second against an even 30
    const slow = play(60, 30, () => 40);
    expect(slow.pacer.rhythm.hold).toBeLessThanOrEqual(2);
    expect(1000 / (slow.pacer.rhythm.beatMs * slow.pacer.rhythm.hold)).toBeGreaterThan(FrameRhythm.SLOWEST_FPS);
  });

  it('keeps that floor when the screen itself slows down afterwards, as with a battery saver', () => {
    const { pacer, end } = play(60, 60, uneven(13, 28, 2)); // long enough to have tried the full rate and given it up for five minutes
    expect(pacer.rhythm.hold).toBe(2);
    const saver = play(30, 20, () => 10, pacer, end);
    expect(pacer.rhythm.beatMs).toBeCloseTo(33.3, 0);
    expect(pacer.rhythm.hold).toBe(1);
    expect(saver.gaps.at(-1)).toBeCloseTo(33.3, 0); // 15 a second before
  });

  it('can be turned off, and then draws every picture as soon as it can', () => {
    const pacer = new FramePacer(0);
    pacer.rhythm.setOn(false);
    expect(play(90, 30, uneven(9, 19, 2), pacer).pacer.rhythm.hold).toBe(1);
  });

  it('a movement begins on the next beat, whatever is held', () => {
    const { pacer, end } = play(90, 24, uneven(9, 19, 2));
    expect(pacer.rhythm.hold).toBe(2);
    const opts = { busy: false, hidden: false, contextLost: false, reduceMotion: false };
    let now = end + 100;
    expect(pacer.shouldDraw(now, opts).draw).toBe(true);
    pacer.consumeFrameDelta(now);
    pacer.recordDrawnFrame(now, 1, false);
    now += 11.2;
    expect(pacer.shouldDraw(now, { ...opts, busy: true }).draw).toBe(true);
    pacer.consumeFrameDelta(now);
    pacer.recordDrawnFrame(now, 1, true);
    expect(pacer.shouldDraw(now + 11.2, { ...opts, busy: true })).toEqual({ draw: false, reason: 'beat' });
    expect(pacer.shouldDraw(now + 22.3, { ...opts, busy: true }).draw).toBe(true);
  });
});

describe('honest numbers', () => {
  it('does not count the slow pace of a scene at rest as slow pictures', () => {
    const pacer = new FramePacer(0);
    let now = 0;
    for (let i = 0; i < 40; i++) pacer.recordDrawnFrame((now += 66), 2, false);
    expect(pacer.getPerfSnapshot().p95Ms).toBe(0);
    for (let i = 0; i < 200; i++) pacer.recordDrawnFrame((now += 16), 3, true, 2);
    expect(pacer.getPerfSnapshot().p95Ms).toBe(16);
    const span = pacer.takeSpan();
    expect(span.gaps).toEqual([0, 199, 0, 0, 0, 0, 0]);
    expect(span.resting).toBe(40);
    expect(span.drawn).toBe(240);
    expect(span.drawMs).toBeCloseTo(400 / 240, 1);
    expect(pacer.takeSpan().drawn).toBe(0);
  });

  it('the play report reads the whole span, passes over repeated beats and marks the old kind', () => {
    const beat = (at: number, build: string, over: object) => ({ at, type: 'heartbeat', visibility: 'visible', session: build, build, gpu: { floor: 2, quality: 'low', res: '571×1028', ratio: 1, fps: 45, p95Ms: 22, idle: false, foes: 1, ...over } });
    const span = { gaps: [0, 0, 97, 0, 0, 3, 0], late: 5, beat: 11.1, hold: 2, updateMs: 2, drawMs: 3, drawn: 100 };
    const text = playReport([
      ...Array.from({ length: 8 }, (_, i) => beat(1000 + i * 15, '1.11.0+a', { frames: 100 * (i + 1), span })),
      ...Array.from({ length: 9 }, (_, i) => beat(1200 + i * 15, '1.11.0+a', { frames: 800, span })),
      ...Array.from({ length: 8 }, (_, i) => beat(2000 + i * 15, '1.10.0+a', { frames: i })),
    ], [], 0);
    expect(text).toContain('800 pictures in motion  rough 3%, off the beat 5%  aims at 45 of 90 a second  processor 2.0 + 3.0 ms');
    expect(text).toMatch(/1\.10\.0\+a.*not comparable/);
  });
});

describe('Automatic graphics and the even beat', () => {
  const run = (gov: AutoQualityGovernor, fps: number, seconds: number, held?: { fps: number; every: number }, from = 100) => {
    const out: string[] = [];
    for (let t = 0; t < seconds; t += 1 / fps) {
      const c = gov.sample(1 / fps, from + t, true, held);
      if (c) out.push(`${c.direction} ${c.quality}${c.sharp ? ' sharp' : ''}${c.small ? ' small' : ''}`);
    }
    return out;
  };

  it('a held 30 is not taken for a slow computer, nor a held 45 for a slow phone', () => {
    expect(run(new AutoQualityGovernor('medium'), 30, 60, { fps: 30, every: 2 })).toEqual([]);
    expect(run(new AutoQualityGovernor('low', PHONE_AUTO_QUALITY, PHONE_STEPS), 45, 25, { fps: 45, every: 2 })).toEqual(['up low sharp']);
    expect(run(new AutoQualityGovernor('medium'), 30, 20)[0]).toBe('down low'); // not held: as before
  });

  it('missing the held rate, or needing every third beat, lowers the picture first', () => {
    expect(run(new AutoQualityGovernor('medium'), 24, 12, { fps: 30, every: 2 })[0]).toBe('down low');
    expect(run(new AutoQualityGovernor('low', PHONE_AUTO_QUALITY, PHONE_STEPS, true), 30, 12, { fps: 30, every: 3 })[0]).toBe('down low');
  });

  it('a computer has one step below Low, and climbs from it again; a phone has not', () => {
    const gov = new AutoQualityGovernor('low');
    expect(run(gov, 24, 30)).toEqual(['down low small']);
    expect(gov.small).toBe(true);
    gov.sync('low', false, 130);
    expect(gov.small).toBe(true);
    expect(run(gov, 60, 60, undefined, 131)).toEqual([]); // left alone for a while after it was needed
    expect(run(gov, 60, 40, undefined, 131 + DEFAULT_AUTO_QUALITY.retryAfterSec)[0]).toBe('up low');
    expect(gov.small).toBe(false);
    expect(run(new AutoQualityGovernor('low', PHONE_AUTO_QUALITY, PHONE_STEPS), 24, 30)).toEqual([]);
    expect(AUTO_STEPS).toHaveLength(3);
  });
});
