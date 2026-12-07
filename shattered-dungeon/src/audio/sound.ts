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

  public startAmbience(): void {
    if (this.ambTimer !== null || typeof window === 'undefined') return;
    // Periodic soft Sewer water drips
    this.ambTimer = window.setInterval(() => {
      if (this.settings.muted || this.settings.ambienceVolume <= 0.01) return;
      if (Math.random() < 0.45) this.playDrip();
    }, 2800);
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
    if (this.musicTimer !== null) {
      this.stopMusic();
      this.startMusic();
    }
  }

  public startMusic(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    const theme = REGION_MUSIC[this.region] ?? REGION_MUSIC.sewers;
    this.musicTimer = window.setInterval(() => {
      this.playMusicStep();
    }, theme.tempoMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMusicStep(): void {
    if (this.settings.muted || this.settings.musicVolume <= 0.01) return;
    // Wait until a user gesture has unlocked AudioContext so we never trigger autoplay warnings
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const theme = REGION_MUSIC[this.region] ?? REGION_MUSIC.sewers;
    const step = this.musicStep % theme.pattern.length;
    this.musicStep++;

    // Smoothly ramp adaptive combat percussion layer in/out (#2567)
    if (this.targetCombatIntensity > this.combatIntensity) {
      this.combatIntensity = Math.min(1, this.combatIntensity + 0.25);
    } else if (this.targetCombatIntensity < this.combatIntensity) {
      this.combatIntensity = Math.max(0, this.combatIntensity - 0.1);
    }

    const now = ctx.currentTime;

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
        kick.connect(kGain).connect(ctx.destination);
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
        hat.connect(hFilter).connect(hGain).connect(ctx.destination);
        hat.start(now);
        hat.stop(now + 0.08);
      }
    }
    const noteIdx = theme.pattern[step];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(theme.cutoffHz, now);
    filter.connect(ctx.destination);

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
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playFootstep(surface: 'stone' | 'water' | 'grass'): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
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
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playHit(crit = false): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = crit ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(crit ? 320 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + (crit ? 0.16 : 0.1));
    gain.gain.setValueAtTime((crit ? 0.24 : 0.16) * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (crit ? 0.17 : 0.11));
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playMiss(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.08);
    gain.gain.setValueAtTime(0.08 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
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
    clickOsc.connect(clickGain).connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.04);

    // 2. Warm low-pass filtered wooden hinge creak
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now + 0.025);
    filter.frequency.linearRampToValueAtTime(520, now + 0.14);
    filter.frequency.linearRampToValueAtTime(280, now + 0.24);
    filter.Q.value = 3.2;
    filter.connect(ctx.destination);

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
    osc.connect(gain).connect(ctx.destination);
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
      osc.connect(gain).connect(ctx.destination);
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
    filter.connect(ctx.destination);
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
        osc.connect(gain).connect(ctx.destination);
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
      osc.connect(gain).connect(ctx.destination);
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
    osc.connect(gain).connect(ctx.destination);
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
      osc.connect(gain).connect(ctx.destination);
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
      osc.connect(gain).connect(ctx.destination);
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
    osc.connect(gain).connect(ctx.destination);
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
      osc.connect(gain).connect(ctx.destination);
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
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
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
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public dispose(): void {
    this.stopAmbience();
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
