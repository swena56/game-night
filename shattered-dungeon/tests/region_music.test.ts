import { describe, expect, it } from 'vitest';
import { hintBar, playRegionStep, REGION_MUSIC } from '../src/audio/regionMusic';
import type { RegionId } from '../src/core/types';

const REGIONS = Object.keys(REGION_MUSIC) as RegionId[];

/** What ten seconds of a region are made of. */
function hear(region: RegionId) {
  const t = REGION_MUSIC[region], s = t.tempoMs / 1000, notes: { freq: number; at: number; dur: number; gain: number; wave: string }[] = [];
  let noises = 0;
  for (let i = 0; i * s < 10; i++) playRegionStep({ note: (n) => notes.push(n), noise: () => { noises++; } }, t, Math.floor(i / t.bars[0].length), i % t.bars[0].length, i * s);
  const loud = notes.filter((n) => n.at < 10);
  const weight = loud.reduce((a, n) => a + n.gain * n.dur, 0);
  return { starts: new Set(loud.map((n) => n.at.toFixed(2))).size, height: Math.exp(loud.reduce((a, n) => a + Math.log(n.freq) * n.gain * n.dur, 0) / weight), length: loud.reduce((a, n) => a + n.dur * n.gain, 0) / loud.reduce((a, n) => a + n.gain, 0), noises };
}

describe('region music', () => {
  it('plays four bars of one length, no two alike, inside its scale', () => {
    for (const r of REGIONS) {
      const t = REGION_MUSIC[r];
      expect(t.bars, r).toHaveLength(4);
      for (const b of t.bars) {
        expect(b, r).toHaveLength(t.bars[0].length);
        for (const n of b) expect(n, r).toBeLessThan(t.scale.length);
      }
      const heard = t.bars.map((b, i) => b.join() + (t.chords?.bars[i] ?? ''));
      expect(new Set(heard).size, r).toBe(4);
      expect(t.caption.length).toBeGreaterThan(8);
    }
  });

  it('can be told apart without knowing a tune: by pace, height or length of what is heard', () => {
    // the first set shared one pace, tone and height, and a listener got one of five
    const all = REGIONS.map((r) => ({ r, ...hear(r) }));
    for (const a of all) for (const b of all) {
      if (a.r >= b.r) continue;
      const apart = [Math.abs(Math.log2(a.starts / b.starts)) > 0.8, Math.abs(Math.log2(a.height / b.height)) > 0.8, Math.abs(Math.log2(a.length / b.length)) > 0.8, (a.noises > 0) !== (b.noises > 0), REGION_MUSIC[a.r].wave !== REGION_MUSIC[b.r].wave];
      expect(apart.filter(Boolean).length, `${a.r} and ${b.r}: ${JSON.stringify([a, b])}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('leaves a bar for the hint about once in fifty seconds, never the first', () => {
    for (const r of REGIONS) {
      const t = REGION_MUSIC[r], barS = (t.bars[0].length * t.tempoMs) / 1000, at = Array.from({ length: 80 }, (_, i) => i).filter((i) => hintBar(t, i));
      expect(at[0] * barS, r).toBeGreaterThan(30);
      expect((at[1] - at[0]) * barS, r).toBeLessThan(75);
      expect(at.every((i) => i % 4 === 3), r).toBe(true);
    }
  });
});
