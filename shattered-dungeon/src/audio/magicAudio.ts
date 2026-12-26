import { clampAudioTime, playFilteredNoise, playOsc } from './combatFoley';
import type { AudioMixer } from './mixer';
import type { MagicElement } from './types';

export function elementFromWandOrStyle(kind: string): MagicElement {
  const k = kind.toLowerCase();
  if (k.includes('fire') || k.includes('blaz') || k.includes('ember') || k.includes('cinder')) return 'fire';
  if (k.includes('frost') || k.includes('ice') || k.includes('chill')) return 'ice';
  if (k.includes('light') || k.includes('shock') || k.includes('spark') || k.includes('storm')) return 'lightning';
  if (k.includes('poison') || k.includes('venom') || k.includes('corros') || k.includes('regrowth')) return 'poison';
  if (k.includes('corrupt') || k.includes('dark') || k.includes('shadow') || k.includes('disinteg')) return 'dark';
  if (k.includes('holy') || k.includes('ward') || k.includes('radiant') || k.includes('sun')) return 'holy';
  if (k.includes('blast') || k.includes('earth')) return 'earth';
  if (k.includes('tides')) return 'ice';
  if (k.includes('briars')) return 'poison';
  if (k.includes('dawn')) return 'holy';
  if (k.includes('hush')) return 'dark';
  return 'arcane';
}

/**
 * Synthesizes elemental magic casts & impacts with distinct sonic vocabularies:
 * - Fire: ignition whoomp, combustion roar, crackle texture, natural decay
 * - Ice: crystalline partials, freezing hiss, brittle fracture, shattering shards
 * - Lightning: electrical buildup, sharp discharge crack, residual arcs
 * - Poison: organic hiss, bubbling formant pops, corrosive sizzle
 * - Dark: unsettling low resonance, detuned supernatural tension
 * - Holy: harmonic fifth/octave resonance, controlled brightness
 */
export function synthesizeMagicAttack(
  mixer: AudioMixer,
  element: MagicElement,
  opts: { pan?: number; distance?: number; intensity?: number; delay?: number; isPlayer?: boolean } = {}
): void {
  const ctx = mixer.getContext();
  const bufs = mixer.getBuffers();
  const at = clampAudioTime(ctx, ctx.currentTime + Math.max(0, opts.delay ?? 0));
  const intensity = Math.max(0.5, Math.min(2, opts.intensity ?? 1));
  const pitch = 1 + (Math.random() * 2 - 1) * 0.05;
  const out = mixer.route({
    bus: 'magic',
    pan: opts.pan,
    distance: opts.distance,
    isPlayer: opts.isPlayer ?? true,
    reverbSend: 0.55,
  });

  switch (element) {
    case 'fire': {
      // Ignition + combustion + crackling embers
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus: 'magic',
        type: 'lowpass',
        freq: 420 * pitch,
        sweepTo: 2200 * pitch,
        q: 0.9,
        gain: 0.16 * intensity,
        dur: 0.28,
        attack: 0.025,
        at,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.brownNoise, {
        bus: 'magic',
        type: 'lowpass',
        freq: 620 * pitch,
        sweepTo: 180 * pitch,
        q: 0.8,
        gain: 0.18 * intensity,
        dur: 0.42,
        attack: 0.04,
        at: at + 0.04,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.crackle, {
        bus: 'magic',
        type: 'bandpass',
        freq: 3200 * pitch,
        q: 2.0,
        gain: 0.09 * intensity,
        dur: 0.36,
        attack: 0.03,
        at: at + 0.06,
        out,
      });
      break;
    }

    case 'ice': {
      // Freezing hiss + crystalline chimes + brittle fracture shards
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus: 'magic',
        type: 'highpass',
        freq: 3800 * pitch,
        sweepTo: 1900 * pitch,
        q: 1.4,
        gain: 0.09 * intensity,
        dur: 0.28,
        attack: 0.015,
        at,
        out,
      });
      for (const [hz, delay, dur] of [[1568, 0, 0.34], [2349, 0.02, 0.28], [3136, 0.045, 0.22]] as const) {
        playOsc(mixer, ctx, {
          bus: 'magic',
          type: 'sine',
          f0: hz * pitch,
          f1: hz * 0.992 * pitch,
          gain: 0.045 * intensity,
          dur,
          attack: 0.003,
          at: at + delay,
          out,
        });
      }
      playFilteredNoise(mixer, ctx, bufs.crackle, {
        bus: 'magic',
        type: 'highpass',
        freq: 4200 * pitch,
        q: 2.5,
        gain: 0.1 * intensity,
        dur: 0.16,
        attack: 0.002,
        at: at + 0.05,
        out,
      });
      break;
    }

    case 'lightning': {
      // Rapid buildup + sharp electrical discharge + residual snap
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sawtooth',
        f0: 260 * pitch,
        f1: 1180 * pitch,
        gain: 0.05 * intensity,
        dur: 0.045,
        attack: 0.004,
        at,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus: 'magic',
        type: 'highpass',
        freq: 1900 * pitch,
        sweepTo: 700 * pitch,
        q: 1.1,
        gain: 0.22 * intensity,
        dur: 0.18,
        attack: 0.002,
        at: at + 0.035,
        out,
      });
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sawtooth',
        f0: 1420 * pitch,
        f1: 145 * pitch,
        gain: 0.08 * intensity,
        dur: 0.16,
        attack: 0.002,
        at: at + 0.035,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.crackle, {
        bus: 'magic',
        type: 'bandpass',
        freq: 3600 * pitch,
        q: 3.0,
        gain: 0.08 * intensity,
        dur: 0.22,
        attack: 0.01,
        at: at + 0.09,
        out,
      });
      break;
    }

    case 'poison': {
      // Organic hiss + bubbling resonant pops + corrosive sizzle
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus: 'magic',
        type: 'bandpass',
        freq: 1450 * pitch,
        sweepTo: 820 * pitch,
        q: 2.2,
        gain: 0.11 * intensity,
        dur: 0.34,
        attack: 0.025,
        at,
        out,
      });
      for (let i = 0; i < 4; i++) {
        playOsc(mixer, ctx, {
          bus: 'magic',
          type: 'sine',
          f0: (240 + i * 75) * pitch,
          f1: (480 + i * 90) * pitch,
          gain: 0.045 * intensity,
          dur: 0.065,
          attack: 0.004,
          at: at + 0.04 + i * 0.055,
          out,
        });
      }
      break;
    }

    case 'dark': {
      // Unsettling low resonance + tritone tension + eerie breath
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sawtooth',
        f0: 82.4 * pitch,
        f1: 68 * pitch,
        gain: 0.085 * intensity,
        dur: 0.42,
        attack: 0.04,
        at,
        out,
      });
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sine',
        f0: 116.5 * pitch,
        f1: 110 * pitch,
        gain: 0.06 * intensity,
        dur: 0.42,
        attack: 0.05,
        at,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus: 'magic',
        type: 'bandpass',
        freq: 920 * pitch,
        sweepTo: 420 * pitch,
        q: 4.0,
        gain: 0.075 * intensity,
        dur: 0.38,
        attack: 0.06,
        at,
        out,
      });
      break;
    }

    case 'holy': {
      // Harmonic fifth/octave resonance + controlled bright shimmer
      for (const [hz, g] of [[440, 0.065], [659.25, 0.045], [880, 0.032], [1318.5, 0.018]] as const) {
        playOsc(mixer, ctx, {
          bus: 'magic',
          type: 'sine',
          f0: hz * pitch,
          gain: g * intensity,
          dur: 0.45,
          attack: 0.025,
          at,
          out,
        });
      }
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus: 'magic',
        type: 'highpass',
        freq: 4600 * pitch,
        q: 1.2,
        gain: 0.035 * intensity,
        dur: 0.28,
        attack: 0.03,
        at,
        out,
      });
      break;
    }

    case 'earth': {
      // Deep tectonic concussive blast
      playFilteredNoise(mixer, ctx, bufs.brownNoise, {
        bus: 'magic',
        type: 'lowpass',
        freq: 550 * pitch,
        sweepTo: 110 * pitch,
        q: 1.0,
        gain: 0.22 * intensity,
        dur: 0.32,
        attack: 0.004,
        at,
        out,
      });
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sine',
        f0: 130 * pitch,
        f1: 38 * pitch,
        gain: 0.2 * intensity,
        dur: 0.26,
        attack: 0.003,
        at,
        out,
      });
      break;
    }

    default: {
      // Arcane: crisp harmonic whoosh
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus: 'magic',
        type: 'bandpass',
        freq: 1400 * pitch,
        sweepTo: 2800 * pitch,
        q: 2.8,
        gain: 0.09 * intensity,
        dur: 0.22,
        attack: 0.015,
        at,
        out,
      });
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'triangle',
        f0: 523.25 * pitch,
        f1: 784 * pitch,
        gain: 0.055 * intensity,
        dur: 0.22,
        attack: 0.01,
        at,
        out,
      });
      break;
    }
  }
}
