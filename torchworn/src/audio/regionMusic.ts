/**
 * Each region's music. The first set differed only in its notes: the same soft tone, pace and rhythm five times over, and
 * someone asked to tell them apart got one in five. So a region is told by what plays, how fast and how high, before any
 * tune: drops in a cistern, a chain gang, glass bells, a court waltz, a choir.
 */
import type { RegionId } from '../core/types';

export interface RegionVoice {
  gain: number;
  /** How long a note rings, in steps. */
  ring: number;
  /** Seconds to full strength (default 0.02: struck). */
  attack?: number;
  /** Notes slide from this ratio of themselves. */
  slide?: number;
  /** Overtones, as ratio of the note and share of its strength. */
  partials?: readonly (readonly [number, number])[];
  /** The note comes back, `steps` later each time, at `keep` of the strength. */
  echo?: { steps: number; times: number; keep: number };
}

export interface RegionMusicTheme {
  /** For the caption: what someone who can't hear it is missing. */
  caption: string;
  scale: number[];
  /** Four bars of the tune, as steps of the scale; -1 is a rest. */
  bars: readonly (readonly number[])[];
  /** Length of a step. */
  tempoMs: number;
  wave: OscillatorType;
  bassHz: number;
  cutoffHz: number;
  voice: RegionVoice;
  /** What keeps time under the tune, and on which steps of the bar. */
  beat?: { thud?: readonly number[]; anvil?: readonly number[]; chain?: readonly number[]; heart?: readonly number[] };
  /** One chord a bar. `swell` rises and falls over the whole bar, `strum` is struck on the steps given. */
  chords?: { style: 'swell' | 'strum'; on?: readonly number[]; bars: readonly (readonly number[])[]; gain: number };
}

const _ = -1;

export const REGION_MUSIC: Record<RegionId, RegionMusicTheme> = {
  /** Drops into deep water: single high plinks, far apart, that come back off the walls. D. */
  sewers: {
    caption: 'water drops, echoing',
    scale: [587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66],
    bars: [
      [3, _, _, _, _, _, 1, _, _, _, _, 0, _, _, _, _],
      [5, _, _, _, _, _, _, 3, _, _, _, _, _, _, _, _],
      [2, _, _, _, _, 4, _, _, _, _, _, 1, _, _, _, _],
      [3, _, _, _, _, _, _, _, _, 0, _, _, _, _, _, _],
    ],
    tempoMs: 310, wave: 'sine', bassHz: 73.42, cutoffHz: 3400,
    voice: { gain: 0.1, ring: 1.6, attack: 0.008, slide: 0.62, echo: { steps: 2, times: 3, keep: 0.45 } },
  },
  /** A chain gang: hammer, chain, and a low tune hummed on the beat. A. */
  prison: {
    caption: 'hammer blows and a low work song',
    scale: [110.0, 130.81, 146.83, 164.81, 196.0, 220.0],
    bars: [
      [0, _, 0, _, _, _, 2, _, 3, _, _, _, 2, _, _, _],
      [0, _, 0, _, _, _, 2, _, 1, _, _, _, 0, _, _, _],
      [3, _, 3, _, _, _, 5, _, 4, _, _, _, 3, _, _, _],
      [2, _, 1, _, _, _, 1, _, 0, _, _, _, _, _, _, _],
    ],
    tempoMs: 290, wave: 'triangle', bassHz: 55.0, cutoffHz: 1500,
    voice: { gain: 0.1, ring: 1.9, attack: 0.05, slide: 0.94, partials: [[2, 0.4], [3, 0.22]] },
    beat: { thud: [0, 8], anvil: [4, 12], chain: [6, 14, 15] },
  },
  /** Glass bells, quick and high, one ringing into the next. E, with the bright fourth. */
  caves: {
    caption: 'quick glass bells',
    scale: [659.25, 739.99, 830.61, 987.77, 1108.73, 1318.51, 1661.22],
    bars: [
      [0, 2, 3, 5, 3, 2, 4, _, 0, 2, 3, 6, 3, 2, 1, _],
      [0, 2, 3, 5, 3, 2, 4, _, 1, 2, 4, 5, 4, _, _, _],
      [2, 3, 5, 6, 5, 3, 4, _, 2, 3, 5, 6, 4, 3, 2, _],
      [1, 2, 4, _, 3, _, 2, _, 0, _, _, _, _, _, _, _],
    ],
    tempoMs: 175, wave: 'sine', bassHz: 164.81, cutoffHz: 7000,
    voice: { gain: 0.028, ring: 6, attack: 0.004, partials: [[2.76, 0.32], [5.4, 0.12]] },
  },
  /** The court dances: a waltz, one-two-three, on plucked strings. A minor. Twelve steps are two turns of the floor. */
  metropolis: {
    caption: 'a court waltz on plucked strings',
    scale: [440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 830.61, 880.0],
    bars: [
      [4, _, 5, 4, 3, 2, 3, _, 4, 3, 2, 1],
      [2, _, 3, 2, 1, 0, 1, _, 6, _, 4, _],
      [7, _, 6, 7, 5, 4, 5, _, 4, 5, 3, 2],
      [3, _, 2, 1, 6, 1, 0, _, _, _, _, _],
    ],
    tempoMs: 205, wave: 'sawtooth', bassHz: 110.0, cutoffHz: 2600,
    voice: { gain: 0.05, ring: 1.7, attack: 0.004, partials: [[2, 0.35]] },
    chords: {
      style: 'strum', on: [2, 4, 8, 10], gain: 0.02,
      bars: [[220.0, 261.63, 329.63], [220.0, 261.63, 329.63], [220.0, 293.66, 349.23], [207.65, 246.94, 329.63]],
    },
  },
  /** A choir behind a wall: no tune at all, long chords that swell and sink, over a heart. F sharp. */
  halls: {
    caption: 'a slow, dark choir over a heartbeat',
    scale: [185.0, 196.0, 220.0, 246.94, 277.18, 293.66],
    bars: [
      [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
      [_, _, _, _, _, _, _, _, 4, _, _, _, 3, _, _, _],
      [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
      [_, _, _, _, 5, _, _, _, 4, _, _, _, 2, _, _, _],
    ],
    tempoMs: 320, wave: 'sawtooth', bassHz: 46.25, cutoffHz: 780,
    voice: { gain: 0.03, ring: 5, attack: 0.5 },
    beat: { heart: [0, 1, 8, 9] },
    chords: {
      style: 'swell', gain: 0.043,
      bars: [[92.5, 138.59, 220.0], [98.0, 146.83, 246.94], [92.5, 138.59, 185.0], [87.31, 138.59, 207.65]],
    },
  },
};

/** How often a guardian's theme may be hinted at: about once in this many seconds, in the last bar of a round of four. */
const HINT_S = 50;
export function hintBar(theme: Pick<RegionMusicTheme, 'bars' | 'tempoMs'>, bar: number): boolean {
  const barS = (theme.bars[0].length * theme.tempoMs) / 1000;
  const every = Math.max(1, Math.round(HINT_S / barS / 4)) * 4;
  return bar % every === every - 1;
}

/** What the synthesiser lends the music. */
export interface MusicKit {
  note(n: { freq: number; wave: OscillatorType; gain: number; dur: number; at: number; attack?: number; slide?: number }): void;
  noise(n: { type: BiquadFilterType; freq: number; q?: number; gain: number; dur: number; at: number }): void;
}

/** One step of a region's music. Nothing here plays with the torch out: then only the drone is left. */
export function playRegionStep(kit: MusicKit, theme: RegionMusicTheme, bar: number, step: number, at: number, level = 1): void {
  const s = theme.tempoMs / 1000, v = theme.voice, turn = bar % theme.bars.length;
  const idx = theme.bars[turn][step];
  if (idx >= 0) {
    const freq = theme.scale[idx], dur = s * v.ring;
    for (let n = 0; n <= (v.echo?.times ?? 0); n++) {
      const gain = v.gain * level * (v.echo ? v.echo.keep ** n : 1);
      const when = at + n * (v.echo?.steps ?? 0) * s;
      kit.note({ freq, wave: theme.wave, gain, dur, at: when, attack: v.attack ?? 0.02, slide: v.slide });
      for (const [ratio, share] of v.partials ?? []) kit.note({ freq: freq * ratio, wave: theme.wave, gain: gain * share, dur: dur / Math.sqrt(ratio), at: when, attack: v.attack ?? 0.02, slide: v.slide });
    }
  }
  const b = theme.beat;
  if (b?.thud?.includes(step)) {
    kit.note({ freq: 48, wave: 'sine', gain: 0.17 * level, dur: 0.34, at, attack: 0.004, slide: 2.4 });
    kit.noise({ type: 'lowpass', freq: 240, gain: 0.05 * level, dur: 0.12, at });
  }
  if (b?.anvil?.includes(step)) {
    for (const [ratio, share] of [[1, 1], [2.76, 0.6], [4.07, 0.35]]) kit.note({ freq: 988 * ratio, wave: 'triangle', gain: 0.034 * share * level, dur: 0.5 / ratio + 0.12, at, attack: 0.002 });
    kit.noise({ type: 'highpass', freq: 3800, gain: 0.03 * level, dur: 0.05, at });
  }
  if (b?.chain?.includes(step)) for (const [n, f] of [3100, 4300, 3600].entries()) kit.noise({ type: 'bandpass', freq: f, q: 6, gain: 0.05 * level, dur: 0.05, at: at + n * 0.055 });
  if (b?.heart?.includes(step)) kit.note({ freq: 41, wave: 'sine', gain: (step % 8 === 0 ? 0.17 : 0.11) * level, dur: 0.3, at, attack: 0.008, slide: 1.5 });
  const c = theme.chords;
  if (!c) return;
  const chord = c.bars[turn];
  if (c.style === 'strum' && c.on?.includes(step)) for (const [n, f] of chord.entries()) kit.note({ freq: f, wave: 'triangle', gain: c.gain * level, dur: 0.22, at: at + n * 0.008, attack: 0.004 });
  if (c.style === 'swell' && step === 0) {
    const long = theme.bars[0].length * s;
    // each voice twice, a shade apart: one voice is an organ, two that disagree are people
    for (const f of chord) for (const off of [0.9965, 1.0035]) kit.note({ freq: f * off, wave: theme.wave, gain: (c.gain / 1.6) * level, dur: long * 1.15, at, attack: long * 0.45 });
  }
}
