/**
 * What each guardian sounds like. One small voice per boss (a body tone, a texture and an interval), played through the
 * same few cues, so a player learns the voice once and then knows whose warning they are hearing. Warnings rise and sit
 * between 300 and 1500 Hz, above the music's low brass and under the interface chimes.
 */
import type { BossPose } from '../core/encounter';
import type { EnemyKind } from '../core/types';

export type GuardianCue = 'enter' | 'warn' | 'hold' | 'land' | 'broken' | 'stage' | 'fall' | 'snuff';

export interface GuardianVoice {
  wave: OscillatorType;
  /** Body tone, Hz, and the note its warning climbs to. */
  root: number;
  climb: number;
  /** Texture: filtered noise. */
  noise: { type: BiquadFilterType; freq: number; to: number; gain: number };
}

export const GUARDIAN_VOICES: Partial<Record<EnemyKind, GuardianVoice>> = {
  /** Wet and slow. */
  mire_sovereign: { wave: 'sine', root: 92, climb: 370, noise: { type: 'lowpass', freq: 420, to: 1100, gain: 0.16 } },
  /** A blade drawn in a quiet room. */
  razor_phantom: { wave: 'triangle', root: 196, climb: 988, noise: { type: 'highpass', freq: 3200, to: 5200, gain: 0.07 } },
  /** Pistons and pressure. */
  ironclad_colossus: { wave: 'square', root: 65, climb: 330, noise: { type: 'bandpass', freq: 900, to: 2400, gain: 0.12 } },
  /** Cracked bells. */
  sovereign_auric: { wave: 'triangle', root: 131, climb: 622, noise: { type: 'bandpass', freq: 2100, to: 1500, gain: 0.05 } },
  /** Two notes that don't agree. */
  vaelor: { wave: 'sawtooth', root: 73, climb: 466, noise: { type: 'bandpass', freq: 500, to: 1800, gain: 0.09 } },
};

export interface Note {
  at: number;
  dur: number;
  from: number;
  to: number;
  gain: number;
  wave: OscillatorType;
}
export interface Hiss {
  at: number;
  dur: number;
  type: BiquadFilterType;
  freq: number;
  to: number;
  gain: number;
}

/** Heavy poses warn low and long; quick ones high and short. */
const WEIGHT: Record<BossPose, number> = { slam: 0.75, swell: 0.7, charge: 0.85, vent: 1, throw: 1.25, aim: 1.3, cast: 1.05, gaze: 0.9, snuff: 1.15, command: 0.95 };

/** The notes of a cue, quiet by design: `warn` is the only one meant to turn a head. Null for a creature with no voice. */
export function guardianCue(kind: EnemyKind, cue: GuardianCue, pose: BossPose = 'slam'): { notes: Note[]; hiss: Hiss[] } | null {
  const v = GUARDIAN_VOICES[kind];
  if (!v) return null;
  const w = WEIGHT[pose];
  const n = (at: number, dur: number, from: number, to: number, gain: number, wave = v.wave): Note => ({ at, dur, from, to, gain, wave });
  const h = (at: number, dur: number, gain = 1, back = false): Hiss => ({ at, dur, type: v.noise.type, freq: back ? v.noise.to : v.noise.freq, to: back ? v.noise.freq : v.noise.to, gain: v.noise.gain * gain });
  switch (cue) {
    case 'enter':
      return { notes: [n(0, 1.3, v.root, v.root * 0.94, 0.13), n(0.35, 0.9, v.root * 2.12, v.root * 2, 0.05)], hiss: [h(0, 0.9), h(0.7, 0.6, 0.6, true)] };
    case 'warn':
      return { notes: [n(0, 0.42 / w, v.climb * w * 0.6, v.climb * w, 0.12), n(0.16 / w, 0.36 / w, v.climb * w * 0.9, v.climb * w * 1.5, 0.08)], hiss: [h(0, 0.4 / w)] };
    case 'hold': // still coming: the same last note, short
      return { notes: [n(0, 0.14, v.climb * w, v.climb * w, 0.07), n(0.17, 0.14, v.climb * w, v.climb * w * 1.06, 0.07)], hiss: [] };
    case 'land':
      return { notes: [n(0, 0.34, v.root * 2.4, v.root * 0.8, 0.17)], hiss: [h(0, 0.3, 1.2, true)] };
    case 'broken':
      return { notes: [n(0, 0.4, v.climb * w, v.climb * w * 0.4, 0.12), n(0.12, 0.35, v.climb * w * 0.75, v.climb * w * 0.3, 0.08)], hiss: [h(0, 0.25, 0.8, true)] };
    case 'stage':
      return { notes: [n(0, 0.9, v.root, v.root * 1.5, 0.12), n(0.12, 0.8, v.root * 1.5, v.root * 2.24, 0.08)], hiss: [h(0, 0.8, 1.1)] };
    case 'snuff':
      return { notes: [], hiss: [{ at: 0, dur: 0.35, type: 'bandpass', freq: 2600, to: 500, gain: 0.1 }] };
    case 'fall': // the voice runs down, and one clear note is left after it
      return { notes: [n(0, 1.8, v.root * 2, v.root * 0.5, 0.15), n(0.3, 1.5, v.climb, v.climb * 0.35, 0.06), n(1.9, 1.6, 523, 523, 0.045, 'sine'), n(2.15, 1.5, 784, 784, 0.03, 'sine')], hiss: [h(0, 1.4, 1, true)] };
  }
}
