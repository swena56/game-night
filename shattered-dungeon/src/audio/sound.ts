import type { RegionId } from '../core/types';

/**
 * Procedural Web Audio soundscape, regional music & SFX synthesizer (100% offline, zero external files).
 * Supports separate volume controls for SFX, Music, Ambience, and UI.
 */
export interface AudioSettings {
  muted: boolean;
  sfxVolume: number;      // 0..1
  musicVolume: number;    // 0..1
  ambienceVolume: number; // 0..1
  uiVolume: number;       // 0..1
}

interface RegionMusicTheme {
  scale: number[];
  pattern: number[];
  tempoMs: number;
  wave: OscillatorType;
  bassHz: number;
  cutoffHz: number;
}

const REGION_MUSIC: Record<RegionId, RegionMusicTheme> = {
  sewers: {
    scale: [293.66, 329.63, 349.23, 440.0, 523.25, 587.33], // D minor
    pattern: [0, 2, 3, -1, 4, 3, 2, -1, 0, 3, 5, -1, 4, 2, 1, -1],
    tempoMs: 780,
    wave: 'sine',
    bassHz: 73.42,
    cutoffHz: 1600,
  },
  prison: {
    scale: [261.63, 293.66, 311.13, 392.0, 440.0, 466.16], // C dorian
    pattern: [0, -1, 2, 3, 2, -1, 5, 3, 0, 1, 2, -1, 4, 3, 1, -1],
    tempoMs: 720,
    wave: 'triangle',
    bassHz: 65.41,
    cutoffHz: 1400,
  },
  caves: {
    scale: [329.63, 349.23, 392.0, 440.0, 493.88, 523.25], // E phrygian
    pattern: [0, 1, -1, 4, 3, -1, 2, 1, 0, -1, 5, 4, -1, 3, 1, -1],
    tempoMs: 860,
    wave: 'sine',
    bassHz: 82.41,
    cutoffHz: 1300,
  },
  metropolis: {
    scale: [220.0, 246.94, 261.63, 329.63, 349.23, 415.3], // A harmonic minor
    pattern: [0, 2, 3, 5, 4, 3, 2, -1, 0, 3, 4, 5, 3, 2, 1, -1],
    tempoMs: 680,
    wave: 'triangle',
    bassHz: 110.0,
    cutoffHz: 1700,
  },
  halls: {
    scale: [185.0, 196.0, 220.0, 246.94, 261.63, 311.13], // F# dark ominous
    pattern: [0, 1, -1, 4, 0, -1, 5, 4, 2, 1, -1, 3, 1, -1, 0, -1],
    tempoMs: 640,
    wave: 'sawtooth',
    bassHz: 92.5,
    cutoffHz: 850,
  },
};

/**
 * The phrase a 16-step bar plays, so the loop doesn't repeat endlessly (Phase 3 audio).
 * A four-bar cycle: the theme, the theme again, an answer a scale degree up with rests shifted,
 * then a sparse cadence that keeps the downbeats and resolves to the root.
 */
export function musicPhrase(pattern: number[], bar: number): number[] {
  const kind = ((bar % 4) + 4) % 4;
  if (kind < 2) return pattern;
  if (kind === 2) {
    const n = pattern.length;
    return pattern.map((_, i) => {
      const v = pattern[(i + n / 4) % n];
      return v < 0 ? -1 : v + 1;
    });
  }
  return pattern.map((v, i) => (i === pattern.length - 2 ? 0 : i % 4 === 0 ? v : i % 4 === 2 && v >= 0 ? v : -1));
}

/** How far ahead music notes are queued on the AudioContext clock, and how often the queue is topped up. */
const MUSIC_LOOKAHEAD_S = 0.25;
const MUSIC_TICK_MS = 60;

export class DungeonAudio {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    muted: false,
    sfxVolume: 0.6,
    musicVolume: 0.25,
    ambienceVolume: 0.3,
    uiVolume: 0.5,
  };
  private ambTimer: number | null = null;
  private musicTimer: number | null = null;
  private region: RegionId = 'sewers';
  private musicStep = 0;
  /** AudioContext time of the next music step; 0 until the first step is queued. */
  private nextMusicTime = 0;
  private combatIntensity = 0;
  private targetCombatIntensity = 0;

  public setInCombat(inCombat: boolean): void {
    this.targetCombatIntensity = inCombat ? 1 : 0;
  }

  public setSettings(partial: Partial<AudioSettings>): void {
    this.settings = { ...this.settings, ...partial };
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private ensureContext(): AudioContext | null {
    if (this.settings.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // ---- Buses, noise and panning (#2588 item 9) ----
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  /** Music goes through its own gain so big hits can duck it. */
  private musicOut(ctx: AudioContext): AudioNode {
    if (!this.musicBus || this.musicBus.context !== ctx) {
      this.musicBus = ctx.createGain();
      this.musicBus.connect(ctx.destination);
    }
    return this.musicBus;
  }

  private sfxOut(ctx: AudioContext): AudioNode {
    if (!this.sfxBus || this.sfxBus.context !== ctx) {
      this.sfxBus = ctx.createGain();
      this.sfxBus.connect(ctx.destination);
    }
    return this.sfxBus;
  }

  /** A stereo panner into the sfx bus; pan -1 (left) .. 1 (right) from the source's screen x. */
  private panOut(ctx: AudioContext, pan = 0): AudioNode {
    if (!pan || typeof ctx.createStereoPanner !== 'function') return this.sfxOut(ctx);
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(this.sfxOut(ctx));
    return p;
  }

  private noise(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuf || this.noiseBuf.sampleRate !== ctx.sampleRate) {
      const len = Math.floor(ctx.sampleRate * 1.0);
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return this.noiseBuf;
  }

  /**
   * A filtered noise burst: the texture under footsteps, impacts and ambience. No audio files needed.
   * `attack`/`dur` in seconds; `type` is the biquad filter shape.
   */
  private noiseBurst(
    ctx: AudioContext,
    opts: { type: BiquadFilterType; freq: number; q?: number; gain: number; dur: number; attack?: number; pan?: number; at?: number; sweepTo?: number; out?: AudioNode }
  ): void {
    const now = opts.at ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = opts.type;
    f.frequency.setValueAtTime(opts.freq, now);
    if (opts.sweepTo) f.frequency.exponentialRampToValueAtTime(opts.sweepTo, now + opts.dur);
    f.Q.value = opts.q ?? 1;
    const g = ctx.createGain();
    const atk = opts.attack ?? 0.004;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(opts.gain, now + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, now + opts.dur);
    src.connect(f).connect(g).connect(opts.out ?? this.panOut(ctx, opts.pan));
    src.start(now, Math.random() * 0.5);
    src.stop(now + opts.dur + 0.02);
  }

  /** Dip the music for ~200 ms under a big hit. */
  public duck(amount = 0.35, ms = 200): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const g = this.musicBus.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(amount, now + 0.02);
    g.linearRampToValueAtTime(1, now + ms / 1000 + 0.12);
  }

  public startAmbience(): void {
    if (this.ambTimer !== null || typeof window === 'undefined') return;
    // A quiet bed per region (#2588 item 9): drips, distant chains, crystal hum, gilded-hall wind, fire roar
    this.ambTimer = window.setInterval(() => {
      if (this.settings.muted || this.settings.ambienceVolume <= 0.01) return;
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < 0.5) this.playAmbientCue();
    }, 2800);
  }

  private playAmbientCue(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const v = this.settings.ambienceVolume;
    const pan = Math.random() * 1.6 - 0.8;
    switch (this.region) {
      case 'sewers':
        this.playDrip();
        if (Math.random() < 0.35) this.noiseBurst(ctx, { type: 'lowpass', freq: 500, gain: 0.03 * v, dur: 1.4, attack: 0.5, pan });
        break;
      case 'prison': {
        // distant chain: a few metallic clinks
        const t0 = ctx.currentTime;
        for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) {
          this.noiseBurst(ctx, { type: 'bandpass', freq: 2600 + Math.random() * 1400, q: 14, gain: 0.05 * v, dur: 0.12, pan, at: t0 + i * 0.11 });
        }
        break;
      }
      case 'caves': {
        // crystal hum: two soft detuned sines
        const t0 = ctx.currentTime;
        const base = [523.25, 659.25, 783.99][Math.floor(Math.random() * 3)];
        for (const mult of [1, 1.501]) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(base * mult, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.025 * v, t0 + 0.6);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
          o.connect(g).connect(this.panOut(ctx, pan));
          o.start(t0);
          o.stop(t0 + 2.7);
        }
        break;
      }
      case 'metropolis':
        // wind through the gilded halls
        this.noiseBurst(ctx, { type: 'bandpass', freq: 380, sweepTo: 900, q: 0.8, gain: 0.045 * v, dur: 2.6, attack: 1.1, pan });
        break;
      case 'halls':
        // low fire roar
        this.noiseBurst(ctx, { type: 'lowpass', freq: 260, q: 0.7, gain: 0.07 * v, dur: 2.2, attack: 0.6, pan });
        break;
    }
  }

  public stopAmbience(): void {
    if (this.ambTimer !== null) {
      window.clearInterval(this.ambTimer);
      this.ambTimer = null;
    }
  }

  public setRegion(region: RegionId): void {
    if (this.region === region) return;
    this.region = region;
    this.musicStep = 0;
    this.nextMusicTime = 0;
    if (this.musicTimer !== null) {
      this.stopMusic();
      this.startMusic();
    }
  }

  public startMusic(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    this.nextMusicTime = 0;
    // Lookahead scheduling: a light timer queues every step due in the next quarter second at exact
    // AudioContext times, so background-tab throttling or a busy frame can't make the rhythm stagger.
    this.musicTimer = window.setInterval(() => this.scheduleMusic(), MUSIC_TICK_MS);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.nextMusicTime = 0;
  }

  private scheduleMusic(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      this.nextMusicTime = 0;
      return;
    }
    const theme = REGION_MUSIC[this.region] ?? REGION_MUSIC.sewers;
    const stepS = theme.tempoMs / 1000;
    // First step, or we fell far behind (tab was asleep): restart just ahead of now instead of bursting notes
    if (this.nextMusicTime === 0 || this.nextMusicTime < ctx.currentTime - stepS) this.nextMusicTime = ctx.currentTime + 0.05;
    let guard = 0;
    while (this.nextMusicTime < ctx.currentTime + MUSIC_LOOKAHEAD_S && guard++ < 8) {
      this.playMusicStep(this.nextMusicTime);
      this.nextMusicTime += stepS;
    }
  }

  private playMusicStep(at: number): void {
    if (this.settings.muted || this.settings.musicVolume <= 0.01) return;
    // Wait until a user gesture has unlocked AudioContext so we never trigger autoplay warnings
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const theme = REGION_MUSIC[this.region] ?? REGION_MUSIC.sewers;
    const step = this.musicStep % theme.pattern.length;
    const phrase = musicPhrase(theme.pattern, Math.floor(this.musicStep / theme.pattern.length));
    this.musicStep++;

    // Smoothly ramp adaptive combat percussion layer in/out (#2567)
    if (this.targetCombatIntensity > this.combatIntensity) {
      this.combatIntensity = Math.min(1, this.combatIntensity + 0.25);
    } else if (this.targetCombatIntensity < this.combatIntensity) {
      this.combatIntensity = Math.max(0, this.combatIntensity - 0.1);
    }

    const now = Math.max(at, ctx.currentTime);

    // Adaptive combat percussion layer: muted war-drum kick & hi-hat pulse
    if (this.combatIntensity > 0.05) {
      const cVol = this.combatIntensity * this.settings.musicVolume;
      if (step % 4 === 0) {
        const kick = ctx.createOscillator();
        const kGain = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(110, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        kGain.gain.setValueAtTime(0.0001, now);
        kGain.gain.linearRampToValueAtTime(0.11 * cVol, now + 0.01);
        kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        kick.connect(kGain).connect(this.musicOut(ctx));
        kick.start(now);
        kick.stop(now + 0.2);
      } else if (step % 2 === 1) {
        const hat = ctx.createOscillator();
        const hFilter = ctx.createBiquadFilter();
        const hGain = ctx.createGain();
        hat.type = 'triangle';
        hat.frequency.setValueAtTime(420, now);
        hFilter.type = 'highpass';
        hFilter.frequency.setValueAtTime(900, now);
        hGain.gain.setValueAtTime(0.0001, now);
        hGain.gain.linearRampToValueAtTime(0.035 * cVol, now + 0.006);
        hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
        hat.connect(hFilter).connect(hGain).connect(this.musicOut(ctx));
        hat.start(now);
        hat.stop(now + 0.08);
      }
    }
    const noteIdx = phrase[step];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(theme.cutoffHz, now);
    filter.connect(this.musicOut(ctx));

    // Subtle bass drone on bar downbeats
    if (step % 8 === 0) {
      const bass = ctx.createOscillator();
      const bGain = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(theme.bassHz, now);
      bGain.gain.setValueAtTime(0.0001, now);
      bGain.gain.linearRampToValueAtTime(0.08 * this.settings.musicVolume, now + 0.25);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      bass.connect(bGain).connect(filter);
      bass.start(now);
      bass.stop(now + 2.45);
    }

    if (noteIdx < 0) return;
    const freq = theme.scale[noteIdx % theme.scale.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = theme.wave;
    osc.frequency.setValueAtTime(freq, now);
    const dur = (theme.tempoMs / 1000) * 1.45;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065 * this.settings.musicVolume, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(filter);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  private playDrip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 750 + Math.random() * 450;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.6, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06 * this.settings.ambienceVolume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playFootstep(surface: 'stone' | 'water' | 'grass' | 'metal'): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    // a noise layer per surface so stone, water, grass and metal sound different with eyes closed (#2588 item 9)
    const sv = this.settings.sfxVolume;
    if (surface === 'water') {
      this.noiseBurst(ctx, { type: 'lowpass', freq: 1400, sweepTo: 500, gain: 0.09 * sv, dur: 0.22, attack: 0.01 });
    } else if (surface === 'grass') {
      this.noiseBurst(ctx, { type: 'highpass', freq: 3200, gain: 0.05 * sv, dur: 0.14, attack: 0.02 });
    } else if (surface === 'metal') {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 3400, q: 9, gain: 0.06 * sv, dur: 0.16 });
    } else {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 1700 + Math.random() * 300, q: 2.2, gain: 0.05 * sv, dur: 0.05 });
    }
    if (surface === 'metal') surface = 'stone';
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (surface === 'water') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
    } else if (surface === 'grass') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.06);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.05);
    }
    gain.gain.setValueAtTime(0.11 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playHit(crit = false, pan = 0, heavy = false): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    // filtered-noise thud under the tone, panned to where the blow lands, and the music ducks on big ones
    this.noiseBurst(ctx, { type: 'lowpass', freq: crit ? 1800 : 1200, sweepTo: 300, gain: (crit ? 0.22 : 0.14) * this.settings.sfxVolume, dur: crit ? 0.2 : 0.12, pan });
    if (crit || heavy) this.duck(0.35, 200);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = crit ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(crit ? 320 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + (crit ? 0.16 : 0.1));
    gain.gain.setValueAtTime((crit ? 0.24 : 0.16) * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (crit ? 0.17 : 0.11));
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playMiss(pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    // a whoosh of air for the swing that missed
    this.noiseBurst(ctx, { type: 'bandpass', freq: 900, sweepTo: 2400, q: 1.4, gain: 0.05 * this.settings.sfxVolume, dur: 0.14, attack: 0.03, pan });
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.08);
    gain.gain.setValueAtTime(0.08 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playDoor(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;

    // 1. Crisp iron latch click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(620, now);
    clickOsc.frequency.exponentialRampToValueAtTime(190, now + 0.032);
    clickGain.gain.setValueAtTime(0.11 * vol, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    clickOsc.connect(clickGain).connect(this.sfxOut(ctx));
    clickOsc.start(now);
    clickOsc.stop(now + 0.04);

    // 2. Warm low-pass filtered wooden hinge creak
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now + 0.025);
    filter.frequency.linearRampToValueAtTime(520, now + 0.14);
    filter.frequency.linearRampToValueAtTime(280, now + 0.24);
    filter.Q.value = 3.2;
    filter.connect(this.sfxOut(ctx));

    const woodOsc = ctx.createOscillator();
    const woodGain = ctx.createGain();
    woodOsc.type = 'sawtooth';
    woodOsc.frequency.setValueAtTime(98, now + 0.025);
    woodOsc.frequency.linearRampToValueAtTime(132, now + 0.11);
    woodOsc.frequency.linearRampToValueAtTime(86, now + 0.23);

    woodGain.gain.setValueAtTime(0.0001, now + 0.025);
    woodGain.gain.linearRampToValueAtTime(0.08 * vol, now + 0.06);
    woodGain.gain.linearRampToValueAtTime(0.045 * vol, now + 0.15);
    woodGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    woodOsc.connect(woodGain).connect(filter);
    woodOsc.start(now + 0.025);
    woodOsc.stop(now + 0.26);
  }

  public playBleedTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.14);
    gain.gain.setValueAtTime(0.14 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playHeartbeat(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    // Double-beat "lub-dub" low pulse
    [0, 0.18].forEach((offset, i) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 74 : 62, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.12);
      gain.gain.setValueAtTime((i === 0 ? 0.2 : 0.14) * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain).connect(this.sfxOut(ctx));
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playBossIntro(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750, now);
    filter.connect(this.sfxOut(ctx));
    [73.42, 110.0, 146.83].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09 * vol, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(gain).connect(filter);
      osc.start(now);
      osc.stop(now + 0.9);
    });
  }

  public playDeath(isHero = false): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    if (isHero) {
      const notes = [246.94, 220.0, 185.0, 130.81];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16 * vol, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        osc.connect(gain).connect(this.sfxOut(ctx));
        osc.start(t);
        osc.stop(t + 0.36);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
      gain.gain.setValueAtTime(0.16 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain).connect(this.sfxOut(ctx));
      osc.start(now);
      osc.stop(now + 0.25);
    }
  }

  public playPickup(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.setValueAtTime(780, now + 0.05);
    gain.gain.setValueAtTime(0.12 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playLevelUp(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === notes.length - 1 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.14 * this.settings.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.connect(gain).connect(this.sfxOut(ctx));
      osc.start(now);
      osc.stop(now + 0.32);
    });
  }

  public playUpgradeChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.15 * this.settings.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      osc.connect(gain).connect(this.sfxOut(ctx));
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  public playWandZap(wandKind: string): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (wandKind === 'wand_lightning') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.18);
    } else if (wandKind === 'wand_fireblast') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.24);
    } else if (wandKind === 'wand_frost') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.2);
    } else if (wandKind === 'wand_blast_wave') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.16);
    }
    gain.gain.setValueAtTime(0.13 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playRegionEnter(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const notes = [220, 277.18, 329.63];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09 * this.settings.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
      osc.connect(gain).connect(this.sfxOut(ctx));
      osc.start(now);
      osc.stop(now + 0.78);
    });
  }

  public playBossTelegraph(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(60, now + 0.32);
    gain.gain.setValueAtTime(0.2 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.35);
  }

  // ---- Event sounds added in the polish pass: every SimEvent that matters now makes a sound ----

  /** A short run of oscillator notes, `step` seconds apart; the base of most stings below. */
  private notes(
    freqs: number[],
    opts: { type?: OscillatorType; dur?: number; gain?: number; step?: number; pan?: number; glideTo?: number; vol?: number } = {}
  ): void {
    const ctx = this.ensureContext();
    const vol = opts.vol ?? this.settings.sfxVolume;
    if (!ctx || vol <= 0) return;
    const out = this.panOut(ctx, opts.pan);
    freqs.forEach((freq, i) => {
      const now = ctx.currentTime + i * (opts.step ?? 0.07);
      const dur = opts.dur ?? 0.2;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = opts.type ?? 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (opts.glideTo) osc.frequency.exponentialRampToValueAtTime(opts.glideTo, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime((opts.gain ?? 0.12) * vol, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g).connect(out);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  }

  public playTrap(kind: string, pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    // a mechanical click, then the trap's own voice
    this.noiseBurst(ctx, { type: 'highpass', freq: 2400, gain: 0.22 * v, dur: 0.05, pan });
    if (kind === 'fire') this.noiseBurst(ctx, { type: 'lowpass', freq: 900, sweepTo: 3000, gain: 0.3 * v, dur: 0.5, attack: 0.03, pan });
    else if (kind === 'alarm') this.notes([880, 660, 880, 660], { type: 'square', dur: 0.12, step: 0.14, gain: 0.08, pan });
    else if (kind === 'chilling') this.notes([1500, 1200], { type: 'sine', dur: 0.35, step: 0.05, gain: 0.08, pan });
    else if (kind === 'toxic_vent') this.noiseBurst(ctx, { type: 'bandpass', freq: 500, q: 0.8, gain: 0.25 * v, dur: 0.7, attack: 0.08, pan });
    else this.notes([300], { type: 'sawtooth', dur: 0.12, glideTo: 120, gain: 0.1, pan });
  }

  public playExplosion(pan = 0, big = false): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    this.noiseBurst(ctx, { type: 'lowpass', freq: 1800, sweepTo: 120, gain: (big ? 0.55 : 0.42) * v, dur: big ? 0.9 : 0.6, attack: 0.006, pan });
    this.notes([90], { type: 'sine', dur: 0.5, glideTo: 35, gain: 0.3, pan });
    this.duck(0.3, 300);
  }

  public playChestOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    this.noiseBurst(ctx, { type: 'bandpass', freq: 700, sweepTo: 400, q: 3, gain: 0.14 * this.settings.sfxVolume, dur: 0.22 });
    this.notes([659.25, 830.61, 987.77, 1318.5], { type: 'sine', dur: 0.32, step: 0.05, gain: 0.08 });
  }

  /** A foe spotted you: a sharp two-note "!" so you hear danger before you see it. */
  public playAlert(pan = 0): void {
    this.notes([740, 988], { type: 'square', dur: 0.09, step: 0.07, gain: 0.06, pan });
  }

  public playStairs(down = true): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    for (let i = 0; i < 4; i++) {
      this.noiseBurst(ctx, { type: 'lowpass', freq: 500 - i * 60, gain: 0.16 * v, dur: 0.09, at: ctx.currentTime + i * 0.11 });
    }
    this.notes(down ? [392, 329.63, 261.63] : [261.63, 329.63, 392], { type: 'triangle', dur: 0.5, step: 0.12, gain: 0.07 });
  }

  public playHeal(pan = 0): void {
    this.notes([523.25, 659.25, 783.99], { type: 'sine', dur: 0.4, step: 0.06, gain: 0.08, pan });
  }

  public playThrow(style: string | undefined, pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    if (style === 'arrow') this.noiseBurst(ctx, { type: 'highpass', freq: 3000, sweepTo: 1200, gain: 0.12 * v, dur: 0.18, pan });
    else if (style === 'fire') this.noiseBurst(ctx, { type: 'lowpass', freq: 1200, sweepTo: 400, gain: 0.2 * v, dur: 0.3, pan });
    else this.noiseBurst(ctx, { type: 'bandpass', freq: 1400, sweepTo: 600, q: 1.2, gain: 0.14 * v, dur: 0.2, pan });
  }

  public playLightning(pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    this.noiseBurst(ctx, { type: 'highpass', freq: 1800, gain: 0.3 * this.settings.sfxVolume, dur: 0.25, attack: 0.002, pan });
    this.notes([1200], { type: 'sawtooth', dur: 0.2, glideTo: 150, gain: 0.07, pan });
  }

  public playSearch(found: number): void {
    this.notes(found > 0 ? [440, 660, 880] : [440], { type: 'sine', dur: found > 0 ? 0.3 : 0.18, step: 0.07, gain: 0.05 });
  }

  public playStatus(kind: string, pan = 0): void {
    if (kind === 'poison' || kind === 'corrosion') this.notes([220, 207], { type: 'sawtooth', dur: 0.18, step: 0.06, gain: 0.04, pan });
    else if (kind === 'burning') this.notes([180], { type: 'sawtooth', dur: 0.25, glideTo: 320, gain: 0.05, pan });
    else if (kind === 'slow' || kind === 'crippled') this.notes([660, 440], { type: 'sine', dur: 0.2, step: 0.06, gain: 0.04, pan });
    else if (kind === 'paralysis' || kind === 'rooted') this.notes([300, 300], { type: 'square', dur: 0.06, step: 0.08, gain: 0.04, pan });
    else if (kind === 'haste' || kind === 'barkskin' || kind === 'shielding' || kind === 'invisibility') {
      this.notes([660, 990], { type: 'sine', dur: 0.22, step: 0.05, gain: 0.045, pan });
    }
    else this.notes([520], { type: 'triangle', dur: 0.12, gain: 0.035, pan });
  }

  public playCoins(): void {
    this.notes([1568, 2093, 1760], { type: 'triangle', dur: 0.12, step: 0.045, gain: 0.06 });
  }

  /** Run won: a bright rising fanfare over the music. */
  public playVictorySting(): void {
    this.notes([523.25, 659.25, 783.99, 1046.5], { type: 'triangle', dur: 0.5, step: 0.14, gain: 0.14 });
    this.notes([261.63, 392, 523.25], { type: 'sine', dur: 1.4, step: 0.14, gain: 0.08 });
  }

  /** Run lost: a falling minor line, low and slow. */
  public playDefeatSting(): void {
    this.notes([392, 349.23, 311.13, 261.63], { type: 'sine', dur: 0.7, step: 0.32, gain: 0.12 });
    this.notes([98], { type: 'triangle', dur: 2.0, gain: 0.08 });
  }

  public playUI(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.uiVolume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    gain.gain.setValueAtTime(0.07 * this.settings.uiVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain).connect(this.sfxOut(ctx));
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public dispose(): void {
    this.stopAmbience();
    this.stopMusic();
    this.musicBus = null;
    this.sfxBus = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
