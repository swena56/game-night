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
  /** A blade in a quiet room: high, few, and never quite where the beat is. G. */
  razor_phantom: {
    title: 'The Quiet Blade', caption: 'thin high notes and long silences',
    scale: [392.0, 466.16, 523.25, 587.33, 739.99, 783.99],
    pattern: [0, -1, -1, 4, 5, -1, -1, -1, -1, 3, -1, -1, 4, -1, -1, -1],
    answer: [5, 4, -1, -1, 1, -1, -1, -1, -1, 2, -1, 1, 0, -1, -1, -1],
    tempoMs: 230, wave: 'triangle', bassHz: 98.0, cutoffHz: 3200, ring: 1.8, second: 1.5, run: [5, 4, 5, 3],
  },
  /** Pistons: two blows, a breath, a blow. C. */
  ironclad_colossus: {
    title: 'Pressure', caption: 'a pounding machine rhythm',
    scale: [130.81, 155.56, 174.61, 185.0, 196.0, 233.08],
    pattern: [0, 0, -1, 0, 3, -1, 2, -1, 0, 0, -1, 0, 1, -1, -1, -1],
    answer: [0, 0, -1, 0, 5, -1, 4, -1, 3, 3, -1, 2, 0, -1, -1, -1],
    tempoMs: 240, wave: 'square', bassHz: 65.41, cutoffHz: 750, ring: 0.8, second: 2, run: [0, 0, 1, 0],
  },
  /** A coronation on cracked bells: a proud climb that lands on the wrong note. C. */
  sovereign_auric: {
    title: 'The Cracked Crown', caption: 'a stately tune on cracked bells',
    scale: [261.63, 293.66, 311.13, 392.0, 415.3, 493.88],
    pattern: [0, -1, 2, -1, 3, -1, -1, 3, 4, -1, 3, -1, 5, -1, -1, -1],
    answer: [5, -1, 4, -1, 3, -1, -1, 2, 3, -1, 1, -1, 0, -1, -1, -1],
    tempoMs: 290, wave: 'triangle', bassHz: 65.41, cutoffHz: 2600, ring: 3, overtone: { ratio: 2.76, gain: 0.3 }, second: 0.75, run: [0, 2, 3, 2],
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

/** The hint: how the theme opens, as frequencies for the second half of a bar (0 is a rest). */
export function hintNotes(theme: GuardianTheme): number[] {
  return theme.pattern.slice(0, 8).map((i) => (i < 0 ? 0 : theme.scale[i]));
}
