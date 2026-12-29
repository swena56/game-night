/**
 * A short theme for each guardian, played by the same synthesiser as the regions' music and grown from the same root and
 * character as its voice (guardianVoices.ts). `pattern` is heard twice, then `answer` twice. A second voice joins at the
 * second stage and a running line at the third, so the fight can be followed by ear.
 */
import { getRegionForDepth, REGION_META } from '../core/content';
import { isBossDepth } from '../core/dungeon';
import type { EnemyKind } from '../core/types';

export interface GuardianTheme {
  title: string;
  /** For the caption: what someone who can't hear it is missing. */
  caption: string;
  scale: number[];
  pattern: number[];
  answer: number[];
  tempoMs: number;
  wave: OscillatorType;
  bassHz: number;
  cutoffHz: number;
  /** How long a note rings, in steps. */
  ring: number;
  /** An overtone, as a ratio of the note and a share of its strength: bells and quarrels. */
  overtone?: { ratio: number; gain: number };
  /** Seconds to full strength; left out, a note opens softly. A few thousandths is a pluck or a stab. */
  attack?: number;
  /** Notes slide up from this ratio of themselves. */
  slide?: number;
  /** Stage 2: the second voice, as a ratio of the melody. */
  second: number;
  /** Stage 3: the running line between the beats, scale steps, four to a bar. */
  run: number[];
}

export const GUARDIAN_THEMES: Partial<Record<EnemyKind, GuardianTheme>> = {
  /** Slow and wet: it lurches in threes and every note is dragged up out of the water. F sharp. */
  mire_sovereign: {
    title: 'What the Water Kept', caption: 'slow, dragging notes',
    scale: [185.0, 196.0, 220.0, 246.94, 277.18, 293.66],
    pattern: [0, -1, -1, 1, -1, -1, 0, -1, 3, -1, -1, 2, -1, -1, 1, -1],
    answer: [0, -1, -1, 4, -1, -1, 3, -1, 2, -1, -1, 1, -1, -1, 0, -1],
    tempoMs: 330, wave: 'sine', bassHz: 46.25, cutoffHz: 1100, ring: 2.6, slide: 0.84, second: 0.5, run: [0, 1, 0, 2],
  },
  /** A drawn blade: short low stabs at a gallop, up on the balls of its feet, with a sudden reach at the end of the line. G. */
  razor_phantom: {
    title: 'The Quiet Blade', caption: 'quick, stabbing low strings',
    scale: [196.0, 207.65, 233.08, 293.66, 311.13, 392.0],
    pattern: [0, 0, -1, 0, 0, -1, 3, -1, 0, 0, -1, 0, 0, -1, 4, 3],
    answer: [5, 5, -1, 4, 3, -1, 1, -1, 0, 0, -1, 0, 2, -1, 1, -1],
    tempoMs: 170, wave: 'sawtooth', bassHz: 98.0, cutoffHz: 2400, ring: 0.8, attack: 0.004, second: 2, run: [0, 1, 0, 2],
  },
  /** Pistons: two blows, a breath, a blow. C. */
  ironclad_colossus: {
    title: 'Pressure', caption: 'a pounding machine rhythm',
    scale: [130.81, 155.56, 174.61, 185.0, 196.0, 233.08],
    pattern: [0, 0, -1, 0, 3, -1, 2, -1, 0, 0, -1, 0, 1, -1, -1, -1],
    answer: [0, 0, -1, 0, 5, -1, 4, -1, 3, 3, -1, 2, 0, -1, -1, -1],
    tempoMs: 240, wave: 'square', bassHz: 65.41, cutoffHz: 750, ring: 0.8, second: 2, run: [0, 0, 1, 0],
  },
  /** A coronation march for a king who should have been buried: slow dotted brass that climbs and never quite arrives. C. */
  sovereign_auric: {
    title: 'The Cracked Crown', caption: 'a slow, heavy march of brass',
    scale: [130.81, 146.83, 155.56, 196.0, 207.65, 246.94, 261.63],
    pattern: [0, -1, -1, 0, 3, -1, -1, 3, 6, -1, -1, 5, 3, -1, -1, -1],
    answer: [6, -1, -1, 5, 4, -1, -1, 3, 4, -1, -1, 2, 1, -1, -1, -1],
    tempoMs: 265, wave: 'sawtooth', bassHz: 65.41, cutoffHz: 1700, ring: 2.4, attack: 0.045, overtone: { ratio: 2, gain: 0.35 }, slide: 0.97, second: 1.5, run: [0, 3, 2, 3],
  },
  /** Two notes that don't agree, and neither gives way. D. */
  vaelor: {
    title: 'Neither Gives Way', caption: 'two notes grinding against each other',
    scale: [146.83, 155.56, 174.61, 220.0, 233.08, 277.18],
    pattern: [0, -1, 1, 0, -1, -1, 3, -1, 0, -1, 1, 0, -1, -1, 4, -1],
    answer: [5, -1, 4, 5, -1, -1, 3, -1, 2, -1, 1, 2, -1, -1, 0, -1],
    tempoMs: 260, wave: 'sawtooth', bassHz: 73.42, cutoffHz: 1200, ring: 1.6, overtone: { ratio: 1.0595, gain: 0.45 }, second: 2, run: [0, 1, 0, 1],
  },
};

/** Whose theme is hinted at on this floor: the guardian's one or two floors below, in a run `maxDepth` floors deep. */
export function hintedGuardian(depth: number, maxDepth = 25): EnemyKind | null {
  if (isBossDepth(depth, maxDepth)) return null; // this floor has a guardian of its own
  for (const at of [depth + 1, depth + 2]) if (at <= maxDepth && isBossDepth(at, maxDepth)) return REGION_META[getRegionForDepth(at)].bossKind;
  return null;
}

/** The hint: how the theme opens, as frequencies (0 is a rest). About two seconds of it, so a quick theme gives more notes. */
export function hintNotes(theme: GuardianTheme): number[] {
  return theme.pattern.slice(0, Math.max(8, Math.floor(2400 / theme.tempoMs / 4) * 4)).map((i) => (i < 0 ? 0 : theme.scale[i]));
}
