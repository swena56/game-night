import type { EnemyKind } from '../core/types';
import { guardianCue, type GuardianCue } from './guardianVoices';
import type { BossPose } from '../core/encounter';
import type { MerchantKind } from '../core/economy';
import type { RegionId } from '../core/types';
import { creatureVoice } from './creatureVoice';
import { GUARDIAN_THEMES, hintNotes, type GuardianTheme } from './guardianThemes';
import { AudioMixer } from './mixer';
import { synthesizeCombatImpact, synthesizeSwing } from './combatFoley';
import { elementFromWandOrStyle, synthesizeMagicAttack } from './magicAudio';
import type {
  AccessibilityCueKind,
  ArmorWeight,
  AudioDiagnostics,
  CombatIntensityTier,
  CombatOutcome,
  CombatSoundOptions,
  EnemyWindupKind,
  FootSurface,
  LootRarity,
  MagicElement,
  RoomAcousticZone,
  TargetMaterial,
  WeaponCategory,
} from './types';

export type {
  AccessibilityCueKind,
  ArmorWeight,
  AudioDiagnostics,
  CombatIntensityTier,
  CombatOutcome,
  CombatSoundOptions,
  EnemyWindupKind,
  FootSurface,
  LootRarity,
  MagicElement,
  RoomAcousticZone,
  TargetMaterial,
  WeaponCategory,
} from './types';

/**
 * Procedural Web Audio soundscape, regional music & SFX synthesizer (100% offline, zero external files).
 * Supports separate volume controls for SFX, Music, Ambience, and UI.
 */
/** What the renderer hears around the hero (see DungeonRenderer AmbientField); kept loose to avoid a render import. */
export interface AmbientSurroundings {
  torch: number;
  torchPan: number;
  water: number;
  theme: string;
  space: number;
  /** World building: a landmark already found and within hearing, how close (0..1) and where (pan). */
  landmark?: string;
  landmarkNear?: number;
  landmarkPan?: number;
}

export interface AudioSettings {
  muted: boolean;
  masterVolume?: number;  // 0..1 (defaults to 1)
  sfxVolume: number;      // 0..1
  musicVolume: number;    // 0..1
  ambienceVolume: number; // 0..1
  uiVolume: number;       // 0..1
  /** Optional audio-only stereo panning accessibility cues (#79, defaults to false). */
  accessibilityCuesEnabled?: boolean;
  /** What a frayed mind hears (psyche.ts), apart from every other channel: 0 turns it off. */
  unsettlingVolume?: number;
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

const stepS = (theme: { tempoMs: number }): number => theme.tempoMs / 1000;

/** How far ahead music notes are queued on the AudioContext clock, and how often the queue is topped up. */
const MUSIC_LOOKAHEAD_S = 0.25;
const MUSIC_TICK_MS = 60;

/** Classify an enemy wind-up / telegraph label into a distinct sonic signature (#73). */
export function classifyWindupKind(label?: string): EnemyWindupKind {
  const s = (label ?? '').toLowerCase();
  if (/\b(charge|dash|rush|bull|lunge|ram)\b/.test(s)) return 'charge';
  if (/\b(slam|crush|crushing|smash|cleave|stomp|quake)\b/.test(s)) return 'slam';
  if (/\b(leap|pounce|jump|dive)\b/.test(s)) return 'leap';
  if (/\b(spell|cast|arcane|bolt|hex|curse|ritual)\b/.test(s)) return 'spell';
  if (/\b(breath|fire|flame|frost|acid|spit|cone)\b/.test(s)) return 'breath';
  if (/\b(snipe|sniper|aim|shot|arrow|mark|lock)\b/.test(s)) return 'snipe';
  if (/\b(spin|whirl|whirlwind|sweep|flurry)\b/.test(s)) return 'spin';
  if (/\b(summon|call|raise|beckon)\b/.test(s)) return 'summon';
  return 'generic';
}

/** Normalize a loot rarity tier name or numeric rank into 0..5 (#76). */
export function lootRarityRank(rarity: LootRarity | number): number {
  if (typeof rarity === 'number') return Math.max(0, Math.min(5, Math.round(rarity)));
  switch (rarity) {
    case 'common': return 0;
    case 'uncommon': return 1;
    case 'rare': return 2;
    case 'epic': return 3;
    case 'legendary': return 4;
    case 'mythic': return 5;
  }
}

const MERCHANT_CUES: Record<MerchantKind, { notes: number[]; type: OscillatorType; dur: number; step: number; over: number }> = {
  quartermaster: { notes: [392, 587.33, 783.99], type: 'sine', dur: 0.6, step: 0.13, over: 1568 },
  armorer: { notes: [293.66, 293.66, 440], type: 'triangle', dur: 0.32, step: 0.16, over: 2349 }, // hammer, hammer, ring
  alchemist: { notes: [523.25, 659.25, 622.25], type: 'sine', dur: 0.35, step: 0.1, over: 1318.5 },
  arcanist: { notes: [493.88, 739.99, 987.77], type: 'sine', dur: 0.9, step: 0.18, over: 1975.5 },
  curio: { notes: [466.16, 554.37, 830.61], type: 'triangle', dur: 0.4, step: 0.11, over: 1661.2 },
  peddler: { notes: [587.33, 783.99, 880], type: 'triangle', dur: 0.28, step: 0.09, over: 1760 },
  archivist: { notes: [349.23, 440, 523.25], type: 'sine', dur: 0.8, step: 0.2, over: 1046.5 },
  lampless: { notes: [220, 207.65, 155.56], type: 'sine', dur: 1.4, step: 0.34, over: 311.13 },
};

export class DungeonAudio {
  private torchFuelFraction: number | null = null;
  private torchBurning = false;

  /** Track the local torch independently of nearby sconces. Warn once on crossing 20%. */
  public setTorchFuel(fraction: number | null, burning: boolean): void {
    const previous = this.torchFuelFraction;
    this.torchFuelFraction = fraction === null ? null : Math.max(0, Math.min(1, fraction));
    this.torchBurning = burning && this.torchFuelFraction !== null && this.torchFuelFraction > 0;
    const f = this.torchFuelFraction;
    // a spit as the oil passes a fifth, then closer and closer together as it runs down
    if (previous !== null && f !== null && f > 0 && this.torchBurning && [0.2, 0.13, 0.08, 0.055, 0.035, 0.02, 0.01].some((l) => previous > l && f <= l)) {
      const ctx = this.ensureContext();
      if (ctx && this.settings.ambienceVolume > 0) {
        this.noiseBurst(ctx, { type: 'bandpass', freq: 2400, sweepTo: 550, q: 1.2, gain: 0.08 * this.settings.ambienceVolume, dur: 0.5 });
        this.noiseBurst(ctx, { type: 'highpass', freq: 1900, gain: 0.05 * this.settings.ambienceVolume, dur: 0.12, at: ctx.currentTime + 0.2 });
      }
    }
  }
  private ctx: AudioContext | null = null;
  private mixer: AudioMixer | null = null;
  private settings: AudioSettings = {
    muted: false,
    masterVolume: 1,
    sfxVolume: 0.6,
    musicVolume: 0.25,
    ambienceVolume: 0.3,
    uiVolume: 0.5,
    accessibilityCuesEnabled: false,
    unsettlingVolume: 0.7,
  };
  private ambTimer: number | null = null;
  private musicTimer: number | null = null;
  private region: RegionId = 'sewers';
  private musicStep = 0;
  /** AudioContext time of the next music step; 0 until the first step is queued. */
  private nextMusicTime = 0;
  private combatIntensity = 0;
  private targetCombatIntensity = 0;
  private combatTier: CombatIntensityTier = 'ambient';
  private accessibilityCooldown = new Map<string, number>();

  public setInCombat(inCombat: boolean, tier?: CombatIntensityTier): void {
    if (!inCombat) {
      this.setCombatIntensityTier('ambient');
      return;
    }
    this.setCombatIntensityTier(tier ?? 'boss');
  }

  /** Set adaptive music intensity tier: ambient drones crossfade into percussion & strings for elites/bosses (#71). */
  public setCombatIntensityTier(tier: CombatIntensityTier): void {
    this.combatTier = tier;
    switch (tier) {
      case 'ambient':
        this.targetCombatIntensity = 0;
        break;
      case 'skirmish':
        this.targetCombatIntensity = 0.45;
        break;
      case 'elite':
        this.targetCombatIntensity = 0.8;
        break;
      case 'boss':
        this.targetCombatIntensity = 1.0;
        break;
    }
  }

  private guardianTheme: GuardianTheme | null = null;
  private guardianStage = 1;
  private themeHint: GuardianTheme | null = null;

  /** The guardian whose theme takes the place of the region's music (null: none), and the stage it has reached. */
  public setGuardianTheme(kind: EnemyKind | null, stage = 1): void {
    const theme = (kind && GUARDIAN_THEMES[kind]) || null;
    this.guardianStage = stage;
    if (theme === this.guardianTheme) return;
    this.guardianTheme = theme;
    this.musicStep = 0; // it opens on its first note
  }

  /** The guardian whose theme is hinted at on this floor. */
  public setThemeHint(kind: EnemyKind | null): void {
    this.themeHint = (kind && GUARDIAN_THEMES[kind]) || null;
  }

  private musicTheme(): Pick<RegionMusicTheme, 'scale' | 'pattern' | 'tempoMs' | 'bassHz' | 'cutoffHz' | 'wave'> {
    return this.guardianTheme ?? REGION_MUSIC[this.region] ?? REGION_MUSIC.sewers;
  }

  private torchIsOut(): boolean {
    return this.torchFuelFraction !== null && !this.torchBurning;
  }

  /** Inspect current adaptive music layer mix gains for UI/diagnostics/tests (#71). */
  public getMusicLayerState(): {
    tier: CombatIntensityTier;
    combatIntensity: number;
    targetCombatIntensity: number;
    droneGain: number;
    percussionGain: number;
    stringsGain: number;
  } {
    const ci = this.combatIntensity;
    return {
      tier: this.combatTier,
      combatIntensity: ci,
      targetCombatIntensity: this.targetCombatIntensity,
      droneGain: Math.max(0.25, 1 - ci * 0.55),
      percussionGain: ci > 0.05 ? ci : 0,
      stringsGain: ci >= 0.35 ? Math.min(1, (ci - 0.35) / 0.65) : 0,
    };
  }

  public setSettings(partial: Partial<AudioSettings>): void {
    const prevMuted = this.settings.muted;
    this.settings = { ...this.settings, ...partial };
    this.syncMixerVolumes();
    if (this.ctx) {
      if (this.settings.muted && !prevMuted) {
        this.mixer?.cancelCues();
        if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
      } else if (!this.settings.muted && prevMuted && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  /** Explicit user-gesture unlock for browser autoplay policies. */
  public unlock(): void {
    this.ensureContext();
  }

  /** Handle tab visibility changes cleanly so music/cues never burst on return. */
  public onVisibilityChange(hidden: boolean): void {
    if (!this.ctx) return;
    if (hidden) {
      this.nextMusicTime = 0;
      if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
    } else if (!this.settings.muted && this.ctx.state === 'suspended') {
      this.nextMusicTime = 0;
      this.ctx.resume().catch(() => {});
    }
  }

  private syncMixerVolumes(): void {
    if (!this.mixer) return;
    this.mixer.setVolumes({
      muted: this.settings.muted,
      masterVolume: this.settings.masterVolume ?? 1,
      sfxVolume: this.settings.sfxVolume,
      musicVolume: this.settings.musicVolume,
      ambienceVolume: this.settings.ambienceVolume,
      uiVolume: this.settings.uiVolume,
    });
  }

  private ensureContext(): AudioContext | null {
    if (this.settings.muted) return null;
    if (!this.ctx) {
      if (typeof window === 'undefined') return null;
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.mixer = new AudioMixer(this.ctx);
      this.syncMixerVolumes();
      this.mixer.setAcoustics(this.region, this.surroundings.space, this.region === 'halls');
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // ---- Buses, noise and panning ----
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  /** Music goes through the mixer's dedicated music bus so big hits can duck it. */
  private musicOut(ctx: AudioContext): AudioNode {
    if (this.mixer && this.mixer.getContext() === ctx) {
      return this.mixer.getBus('music');
    }
    if (!this.musicBus || this.musicBus.context !== ctx) {
      this.musicBus = ctx.createGain();
      this.musicBus.connect(ctx.destination);
    }
    return this.musicBus;
  }

  private sfxOut(ctx: AudioContext): AudioNode {
    if (this.mixer && this.mixer.getContext() === ctx) {
      return this.mixer.getBus('playerCombat');
    }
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

  /** Dip the music & ambience for ~200 ms under a big hit. */
  public duck(amount = 0.35, ms = 200): void {
    if (this.mixer) {
      this.mixer.duck(amount, ms);
      return;
    }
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
    this.startCrackle();
    this.ambTimer = window.setInterval(() => {
      if (this.settings.muted || this.settings.ambienceVolume <= 0.01) {
        if (this.windGain && this.ctx) this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
        return;
      }
      if (!this.ctx || this.ctx.state !== 'running') return;
      this.updateWind();
      // a hushed landmark (the library, the king's statue) is kept quiet on purpose: no stray cues near it
      if (this.hushed()) return;
      if (Math.random() < 0.45) this.playAmbientCue();
      else if (Math.random() < 0.22) this.playDistantCue();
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
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.windGain && this.ctx) this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    if (this.ambTimer !== null) {
      window.clearInterval(this.ambTimer);
      this.ambTimer = null;
    }
  }

  public setRegion(region: RegionId, depth?: number): void {
    if (typeof depth === 'number') this.floorDepth = depth;
    this.mixer?.cancelCues();
    if (this.region === region) {
      this.mixer?.setAcoustics(region, this.surroundings.space, region === 'halls');
      return;
    }
    this.region = region;
    this.mixer?.setAcoustics(region, this.surroundings.space, region === 'halls');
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
    const length = stepS(this.musicTheme());
    // First step, or we fell far behind (tab was asleep): restart just ahead of now instead of bursting notes
    if (this.nextMusicTime === 0 || this.nextMusicTime < ctx.currentTime - length) this.nextMusicTime = ctx.currentTime + 0.05;
    let guard = 0;
    while (this.nextMusicTime < ctx.currentTime + MUSIC_LOOKAHEAD_S && guard++ < 8) {
      this.playMusicStep(this.nextMusicTime);
      this.nextMusicTime += length;
    }
  }

  private playMusicStep(at: number): void {
    if (this.settings.muted || this.settings.musicVolume <= 0.01) return;
    // Wait until a user gesture has unlocked AudioContext so we never trigger autoplay warnings
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const own = this.guardianTheme;
    const theme = this.musicTheme();
    const step = this.musicStep % theme.pattern.length;
    const bar = Math.floor(this.musicStep / theme.pattern.length);
    const phrase = own ? (bar % 4 < 2 ? own.pattern : own.answer) : musicPhrase(theme.pattern, bar);
    this.musicStep++;

    // Smoothly ramp adaptive combat percussion & strings layers in/out (#71)
    if (this.targetCombatIntensity > this.combatIntensity) {
      this.combatIntensity = Math.min(this.targetCombatIntensity, this.combatIntensity + 0.25);
    } else if (this.targetCombatIntensity < this.combatIntensity) {
      this.combatIntensity = Math.max(this.targetCombatIntensity, this.combatIntensity - 0.12);
    }

    const now = Math.max(at, ctx.currentTime);
    const droneMix = Math.max(0.25, 1 - this.combatIntensity * 0.55);

    // Adaptive combat percussion layer: war-drum kick, snare accent (elite/boss), & hi-hat pulse
    if (this.combatIntensity > 0.05) {
      const cVol = this.combatIntensity * this.settings.musicVolume;
      if (step % 4 === 0) {
        const kick = ctx.createOscillator();
        const kGain = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(115, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        kGain.gain.setValueAtTime(0.0001, now);
        kGain.gain.linearRampToValueAtTime(0.12 * cVol, now + 0.01);
        kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        kick.connect(kGain).connect(this.musicOut(ctx));
        kick.start(now);
        kick.stop(now + 0.2);
      } else if (this.combatIntensity >= 0.55 && step % 8 === 4) {
        // Driving snare/rimshot hit on backbeats during elite/boss encounters
        this.noiseBurst(ctx, {
          type: 'bandpass',
          freq: 1650,
          q: 1.8,
          gain: 0.065 * cVol,
          dur: 0.11,
          attack: 0.003,
          at: now,
          out: this.musicOut(ctx),
        });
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

    // Adaptive rhythmic strings ostinato when elites or bosses enter combat (#71)
    if (this.combatIntensity >= 0.35) {
      const sLevel = Math.min(1, (this.combatIntensity - 0.35) / 0.65);
      const sVol = sLevel * this.settings.musicVolume;
      const strFilter = ctx.createBiquadFilter();
      strFilter.type = 'lowpass';
      strFilter.frequency.setValueAtTime(1100 + sLevel * 1200, now);
      strFilter.connect(this.musicOut(ctx));

      const strNote = theme.scale[(step % 4 === 0 ? 0 : step % 2 === 0 ? 2 : 4) % theme.scale.length] * 0.5;
      const strDur = Math.min(0.32, (theme.tempoMs / 1000) * 0.72);
      const strOsc = ctx.createOscillator();
      const strGain = ctx.createGain();
      strOsc.type = 'sawtooth';
      strOsc.frequency.setValueAtTime(strNote, now);
      strGain.gain.setValueAtTime(0.0001, now);
      strGain.gain.linearRampToValueAtTime(0.045 * sVol, now + 0.025);
      strGain.gain.exponentialRampToValueAtTime(0.0001, now + strDur);
      strOsc.connect(strGain).connect(strFilter);
      strOsc.start(now);
      strOsc.stop(now + strDur + 0.03);

      // High octave string tension pulse on boss/elite intensity
      if (this.combatIntensity >= 0.75 && step % 2 === 0) {
        const hiOsc = ctx.createOscillator();
        const hiGain = ctx.createGain();
        hiOsc.type = 'sawtooth';
        hiOsc.frequency.setValueAtTime(strNote * 2, now);
        hiGain.gain.setValueAtTime(0.0001, now);
        hiGain.gain.linearRampToValueAtTime(0.025 * sVol, now + 0.015);
        hiGain.gain.exponentialRampToValueAtTime(0.0001, now + strDur * 0.75);
        hiOsc.connect(hiGain).connect(strFilter);
        hiOsc.start(now);
        hiOsc.stop(now + strDur + 0.02);
      }
    }

    const noteIdx = phrase[step];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(theme.cutoffHz, now);
    filter.connect(this.musicOut(ctx));

    // Subtle ambient bass drone on bar downbeats (crossfades down during intense combat)
    if (step % 8 === 0) {
      const bass = ctx.createOscillator();
      const bGain = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(theme.bassHz, now);
      bGain.gain.setValueAtTime(0.0001, now);
      bGain.gain.linearRampToValueAtTime(0.08 * this.settings.musicVolume * droneMix, now + 0.25);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      bass.connect(bGain).connect(filter);
      bass.start(now);
      bass.stop(now + 2.45);
    }

    if (own) {
      this.playThemeNote(ctx, own, noteIdx, step, now, filter);
      return;
    }
    // the guardian below: how its theme opens, under the bar where the region's own tune thins out
    if (this.themeHint && !this.torchIsOut() && bar % 4 === 3 && step >= theme.pattern.length / 2) {
      const f = hintNotes(this.themeHint)[step - theme.pattern.length / 2];
      if (f) this.musicNote(ctx, { freq: f, wave: this.themeHint.wave, gain: 0.05 * droneMix, dur: stepS(theme) * 1.6, at: now, out: filter, slide: this.themeHint.slide });
      return;
    }
    if (noteIdx < 0 || this.torchIsOut()) return; // no light, no tune: only the drone is left
    const freq = theme.scale[noteIdx % theme.scale.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = theme.wave;
    osc.frequency.setValueAtTime(freq, now);
    const dur = (theme.tempoMs / 1000) * 1.45;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065 * this.settings.musicVolume * droneMix, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(filter);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  /**
   * One step of a guardian's theme: the tune, a second voice from stage 2 and a running line from stage 3. The tune leaves
   * with the light, as a region's does, but the stage's own voices stay: they say how far the fight has gone.
   */
  private playThemeNote(ctx: AudioContext, theme: GuardianTheme, idx: number, step: number, at: number, out: AudioNode): void {
    const s = stepS(theme);
    if (idx >= 0) {
      const freq = theme.scale[idx];
      const dur = s * theme.ring;
      const lit = !this.torchIsOut();
      if (lit) this.musicNote(ctx, { freq, wave: theme.wave, gain: 0.1, dur, at, out, slide: theme.slide });
      if (lit && theme.overtone) this.musicNote(ctx, { freq: freq * theme.overtone.ratio, wave: theme.wave, gain: 0.1 * theme.overtone.gain, dur: dur * 0.7, at, out });
      if (this.guardianStage >= 2) this.musicNote(ctx, { freq: freq * theme.second, wave: 'triangle', gain: 0.06, dur, at, out });
    }
    if (this.guardianStage >= 3) this.musicNote(ctx, { freq: theme.scale[theme.run[step % 4]] * 2, wave: 'triangle', gain: 0.035, dur: s * 0.45, at: at + s / 2, out });
  }

  private musicNote(ctx: AudioContext, n: { freq: number; wave: OscillatorType; gain: number; dur: number; at: number; out: AudioNode; slide?: number }): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = n.wave;
    osc.frequency.setValueAtTime(n.freq * (n.slide ?? 1), n.at);
    if (n.slide) osc.frequency.exponentialRampToValueAtTime(n.freq, n.at + Math.min(0.18, n.dur * 0.4));
    g.gain.setValueAtTime(0.0001, n.at);
    g.gain.linearRampToValueAtTime(n.gain * this.settings.musicVolume, n.at + Math.min(0.04, n.dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, n.at + n.dur);
    osc.connect(g).connect(n.out);
    osc.start(n.at);
    osc.stop(n.at + n.dur + 0.04);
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

  public playFootstep(surface: FootSurface, pan = 0, level = 1, armorWeight: ArmorWeight = 'medium'): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const weightGain = armorWeight === 'heavy' ? 1.25 : armorWeight === 'light' ? 0.78 : 1.0;
    const sv = this.settings.sfxVolume * level * weightGain;
    // Stone, metal, grate, and marble ring back off the walls
    const out =
      surface === 'stone' || surface === 'metal' || surface === 'grate' || surface === 'marble'
        ? this.echoSend(ctx, pan)
        : this.panOut(ctx, pan);

    if (surface === 'water') {
      this.waterStep(ctx, now, sv, armorWeight === 'heavy' ? 1 : armorWeight === 'light' ? 0 : 0.5, out);
      return;
    } else if (surface === 'grass') {
      this.noiseBurst(ctx, { type: 'highpass', freq: 3200, gain: 0.05 * sv, dur: 0.14, attack: 0.02, out });
    } else if (surface === 'metal') {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 3400, q: 9, gain: 0.06 * sv, dur: 0.16, out });
    } else if (surface === 'grate') {
      // Hollow grate: metallic resonant ring + hollow chamber thud
      this.noiseBurst(ctx, { type: 'bandpass', freq: 720 + Math.random() * 80, q: 8.5, gain: 0.065 * sv, dur: 0.18, out });
      this.noiseBurst(ctx, { type: 'bandpass', freq: 2800, q: 10, gain: 0.035 * sv, dur: 0.12, out });
    } else if (surface === 'marble') {
      // Echoing marble: crisp high-mid heel click + bright stone reflection
      this.noiseBurst(ctx, { type: 'bandpass', freq: 2600 + Math.random() * 250, q: 3.4, gain: 0.06 * sv, dur: 0.055, out });
      this.noiseBurst(ctx, { type: 'bandpass', freq: 1200, q: 2.0, gain: 0.035 * sv, dur: 0.12, at: now + 0.015, out });
    } else if (surface === 'wood') {
      // Hollow knock on planks
      this.noiseBurst(ctx, { type: 'bandpass', freq: 650 + Math.random() * 80, q: 3.5, gain: 0.07 * sv, dur: 0.09, out });
    } else if (surface === 'gravel') {
      // Grit and ash crunching underfoot: two quick grainy bursts
      this.noiseBurst(ctx, { type: 'highpass', freq: 2300, gain: 0.05 * sv, dur: 0.07, out });
      this.noiseBurst(ctx, { type: 'bandpass', freq: 1100 + Math.random() * 400, q: 1.2, gain: 0.035 * sv, dur: 0.09, attack: 0.03, out });
    } else {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 1700 + Math.random() * 300, q: 2.2, gain: 0.05 * sv, dur: 0.05, out });
    }

    // Armor-weight foley layer: heavy plate clink/rattle vs medium leather/chain vs light cloth (#72)
    if (armorWeight === 'heavy') {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 2400 + Math.random() * 300, q: 6.5, gain: 0.032 * sv, dur: 0.08, at: now + 0.015, out });
    } else if (armorWeight === 'medium') {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 1500, q: 2.5, gain: 0.016 * sv, dur: 0.055, at: now + 0.015, out });
    }

    const bodySurface = surface === 'metal' || surface === 'marble' ? 'stone' : surface;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (bodySurface === 'grass') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.06);
    } else if (bodySurface === 'wood') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.08);
    } else if (bodySurface === 'grate') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(88, now + 0.11);
    } else {
      const pitchBase = armorWeight === 'heavy' ? 115 : armorWeight === 'light' ? 165 : 140;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitchBase + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.055);
    }
    gain.gain.setValueAtTime(0.11 * sv, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  private lastWaterStep = -1;
  private lastSplashAt = -1;

  /**
   * One wading step, drawn from four gaits (a plunge, a slosh, a drag, a light patter) and never the same one twice
   * running, each with its own pitch and length. At most three short voices.
   */
  private waterStep(ctx: AudioContext, now: number, sv: number, weight: number, out: AudioNode): void {
    let kind = Math.floor(Math.random() * 4);
    if (kind === this.lastWaterStep) kind = (kind + 1) % 4;
    this.lastWaterStep = kind;
    const pitch = (1.12 - weight * 0.24) * (0.9 + Math.random() * 0.2);
    const n = (type: BiquadFilterType, freq: number, sweepTo: number, gain: number, dur: number, attack: number, at = 0, q = 1) =>
      this.noiseBurst(ctx, { type, freq: freq * pitch, sweepTo: sweepTo * pitch, q, gain: gain * sv, dur: dur * (0.9 + Math.random() * 0.25), attack, at: now + at, out });
    switch (kind) {
      case 0:
        n('lowpass', 1300, 380, 0.1, 0.2, 0.008);
        n('bandpass', 2300, 1000, 0.032, 0.1, 0.01, 0.06, 1.8);
        break;
      case 1:
        n('lowpass', 780, 1250, 0.075, 0.26, 0.07);
        n('bandpass', 1700, 800, 0.03, 0.13, 0.02, 0.13, 1.6);
        break;
      case 2:
        n('bandpass', 620, 980, 0.085, 0.3, 0.1, 0, 0.9);
        break;
      default:
        n('lowpass', 1700, 620, 0.07, 0.13, 0.006);
        n('bandpass', 2700, 1500, 0.022, 0.07, 0.006, 0.05 + Math.random() * 0.05, 2.4);
    }
    // the hollow note under the splash: sometimes full, sometimes barely there
    this.bloop(ctx, now + 0.01, (210 + Math.random() * 130) * pitch, 1.7, (0.012 + Math.random() * 0.04) * sv, 0.08, out);
  }

  /** An air pocket closing under water: a short sine gliding up. */
  private bloop(ctx: AudioContext, at: number, hz: number, rise: number, gain: number, dur: number, out: AudioNode): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hz, at);
    osc.frequency.exponentialRampToValueAtTime(hz * rise, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gain, at + dur * 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g).connect(out);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }

  /** Something hits the water: `weight` 0..1 from an arrow to a falling body. Bursts of cues collapse into one splash. */
  public playSplashAt(pan: number, weight: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.settings.muted || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    if (now - this.lastSplashAt < 0.11) return;
    this.lastSplashAt = now;
    const w = Math.max(0, Math.min(1, weight));
    if (w < 0.04) return;
    const sv = this.settings.sfxVolume;
    const pitch = (1.25 - w * 0.5) * (0.88 + Math.random() * 0.24);
    const out = this.echoSend(ctx, pan);
    this.noiseBurst(ctx, { type: 'lowpass', freq: 1900 * pitch, sweepTo: 340 * pitch, gain: (0.04 + 0.1 * w) * sv, dur: 0.16 + w * 0.26, attack: 0.006, out });
    // the spray coming back down
    if (w > 0.35) this.noiseBurst(ctx, { type: 'bandpass', freq: 2600 * pitch, sweepTo: 1500 * pitch, q: 1.3, gain: 0.028 * w * sv, dur: 0.22, attack: 0.05, at: now + 0.12 + Math.random() * 0.06, out });
    this.bloop(ctx, now + 0.02, (260 - 130 * w) * pitch, 1.6, 0.06 * w * sv, 0.12, out);
  }

  /** Marsh gas breaking the surface: two or three soft bubbles. */
  public playBubbleAt(pan: number, level: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.settings.muted) return;
    const v = this.settings.ambienceVolume * level;
    if (v <= 0.005) return;
    const out = this.panOut(ctx, pan);
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) this.bloop(ctx, ctx.currentTime + i * (0.07 + Math.random() * 0.06), 150 + Math.random() * 160, 1.9, 0.035 * v, 0.07 + Math.random() * 0.04, out);
  }

  /** Legacy single-oscillator hit for A/B comparison in the developer audio laboratory. */
  public playLegacyHit(crit = false, pan = 0, heavy = false): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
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

  public playHit(crit = false, pan = 0, heavy = false, opts?: CombatSoundOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    synthesizeCombatImpact(this.mixer, {
      weaponCategory: 'sword',
      material: 'flesh',
      outcome: crit ? 'crit' : 'hit',
      crit,
      pan,
      intensity: heavy ? 1.3 : 1,
      ...opts,
    });
  }

  public playMiss(pan = 0, opts?: CombatSoundOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    synthesizeCombatImpact(this.mixer, {
      weaponCategory: opts?.weaponCategory ?? 'sword',
      outcome: opts?.outcome ?? 'miss',
      pan,
      ...opts,
    });
  }

  public playCombatSwing(opts: CombatSoundOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    synthesizeSwing(this.mixer, opts);
  }

  public playCombatImpact(opts: CombatSoundOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    synthesizeCombatImpact(this.mixer, opts);
  }

  public playMagic(element: MagicElement, opts?: { pan?: number; distance?: number; intensity?: number; delay?: number; isPlayer?: boolean }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    synthesizeMagicAttack(this.mixer, element, opts);
  }

  public cancelPendingCues(key?: string): void {
    this.mixer?.cancelCues(key);
  }

  public getDiagnostics(): AudioDiagnostics {
    if (!this.mixer) {
      return {
        contextState: this.ctx ? this.ctx.state : 'uninitialized',
        sampleRate: this.ctx ? this.ctx.sampleRate : 0,
        activeVoices: 0,
        peakDb: -96,
        clipCount: 0,
        biome: this.region === 'halls' ? 'lava' : this.region === 'caves' ? 'cavern' : 'small_stone',
        region: this.region,
        muted: this.settings.muted,
      };
    }
    return this.mixer.sampleDiagnostics(this.settings.muted);
  }

  public resetDiagnostics(): void {
    this.mixer?.resetDiagnostics();
  }

  public setAcoustics(region: RegionId, space: number, isLava = false, roomTheme?: string): void {
    this.region = region;
    this.surroundings = { ...this.surroundings, space, ...(roomTheme ? { theme: roomTheme } : {}) };
    this.mixer?.setAcoustics(region, space, isLava, roomTheme);
  }

  public getAcousticProfile(): {
    biome: string;
    zone: RoomAcousticZone;
    wetGain: number;
    cutoffHz: number;
    space: number;
  } | null {
    return this.mixer?.getAcousticProfile() ?? null;
  }

  // ---------------------------------------------------------------- Phase 3: weapons, bodies, creatures

  private tone(ctx: AudioContext, o: { type: OscillatorType; f0: number; f1?: number; at: number; dur: number; gain: number; out: AudioNode; attack?: number }): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type;
    osc.frequency.setValueAtTime(o.f0, o.at);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, o.at + o.dur);
    g.gain.setValueAtTime(0.0001, o.at);
    g.gain.linearRampToValueAtTime(o.gain, o.at + (o.attack ?? 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, o.at + o.dur);
    osc.connect(g).connect(o.out);
    osc.start(o.at);
    osc.stop(o.at + o.dur + 0.02);
  }

  /**
   * Layered weapon swing synchronized to animation timing.
   */
  public playSwing(move: string, pan = 0, delay = 0, level = 1, opts?: CombatSoundOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    const defaultCat: WeaponCategory =
      move === 'smash' ? 'hammer'
      : move === 'thrust' ? 'spear'
      : move === 'jab2' ? 'dagger'
      : move === 'draw' ? 'bow'
      : move === 'flick' || move === 'cast' ? 'wand'
      : move === 'bite' ? 'natural'
      : 'sword';
    synthesizeSwing(this.mixer, {
      weaponCategory: opts?.weaponCategory ?? defaultCat,
      pan,
      delay,
      gainScale: level,
      isPlayer: opts?.isPlayer ?? level >= 0.9,
      ...opts,
    });
  }

  /** Layered material-aware combat impact synchronized to strike frame. */
  public playImpact(material: string, crit = false, pan = 0, delay = 0, heavy = false, opts?: CombatSoundOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    const matMap: Record<string, TargetMaterial> = {
      shield: 'shield',
      metal: 'metal',
      bone: 'bone',
      stone: 'stone',
      ooze: 'ooze',
      spirit: 'spirit',
      chitin: 'chitin',
      leather: 'leather',
      barrier: 'barrier',
      wood: 'wood',
      env: 'env',
    };
    const resolvedMat: TargetMaterial = matMap[material] ?? 'flesh';
    const outcome = opts?.outcome ?? (resolvedMat === 'shield' ? 'block' : crit ? 'crit' : 'hit');
    synthesizeCombatImpact(this.mixer, {
      material: resolvedMat,
      outcome,
      crit,
      pan,
      delay,
      intensity: heavy ? 1.3 : 1,
      ...opts,
    });
  }

  private lastVoiceAt = 0;

  /** A short creature voice as it attacks (rate-limited so a pack doesn't become a choir). */
  public playCreature(kind: string, pan = 0, delay = 0, gain = 1): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    if (ctx.currentTime - this.lastVoiceAt < 0.6) return;
    this.lastVoiceAt = ctx.currentTime;
    const v = this.settings.sfxVolume * 0.8 * gain;
    const at = ctx.currentTime + Math.max(0, delay);
    const out = this.panOut(ctx, pan);
    const voice = creatureVoice(kind);
    switch (voice) {
      case 'squeak':
        this.tone(ctx, { type: 'triangle', f0: 1700 + Math.random() * 400, f1: 2400, at, dur: 0.07, gain: 0.035 * v, out });
        break;
      case 'click':
        for (let i = 0; i < 3; i++) this.noiseBurst(ctx, { type: 'bandpass', freq: 3000, q: 8, gain: 0.05 * v, dur: 0.02, at: at + i * 0.035, out });
        break;
      case 'rattle':
        for (let i = 0; i < 4; i++) this.noiseBurst(ctx, { type: 'bandpass', freq: 1800 + i * 150, q: 5, gain: 0.04 * v, dur: 0.025, at: at + i * 0.03, out });
        break;
      case 'grind':
        this.noiseBurst(ctx, { type: 'lowpass', freq: 400, gain: 0.07 * v, dur: 0.25, attack: 0.05, at, out });
        this.tone(ctx, { type: 'sawtooth', f0: 55, f1: 48, at, dur: 0.25, gain: 0.03 * v, attack: 0.05, out });
        break;
      case 'whisper':
        this.noiseBurst(ctx, { type: 'bandpass', freq: 2200, sweepTo: 1300, q: 4, gain: 0.04 * v, dur: 0.3, attack: 0.08, at, out });
        break;
      case 'croak':
        this.tone(ctx, { type: 'square', f0: 140, f1: 90, at, dur: 0.12, gain: 0.03 * v, out });
        this.tone(ctx, { type: 'square', f0: 150, f1: 95, at: at + 0.16, dur: 0.14, gain: 0.03 * v, out });
        break;
      case 'clang':
        // a cracked handbell: two inharmonic partials with a long ring
        for (const [f, g] of [[880, 0.05], [1320 * 1.07, 0.03], [2210, 0.018]] as const) {
          this.tone(ctx, { type: 'sine', f0: f, f1: f * 0.995, at, dur: 1.1, gain: g * v * 2, out });
          this.tone(ctx, { type: 'sine', f0: f, f1: f * 0.995, at: at + 0.32, dur: 1.0, gain: g * v * 1.6, out });
        }
        break;
      case 'gurgle':
        this.tone(ctx, { type: 'sine', f0: 110, f1: 210, at, dur: 0.14, gain: 0.06 * v, out });
        this.tone(ctx, { type: 'sine', f0: 130, f1: 240, at: at + 0.1, dur: 0.1, gain: 0.04 * v, out });
        break;
      default: {
        // a throaty growl: a low saw through a closing filter
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(700, at);
        f.frequency.exponentialRampToValueAtTime(260, at + 0.22);
        f.connect(out);
        this.tone(ctx, { type: 'sawtooth', f0: 92 + Math.random() * 20, f1: 70, at, dur: 0.22, gain: 0.05 * v, attack: 0.03, out: f });
      }
    }
  }

  /** Quaffing / eating: a glug or a crunch, so using an item is heard as well as seen. */
  public playConsume(kind: 'drink' | 'eat' | 'read', pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    const at = ctx.currentTime;
    const out = this.panOut(ctx, pan);
    if (kind === 'drink') {
      for (let i = 0; i < 3; i++) this.tone(ctx, { type: 'sine', f0: 240 + i * 30, f1: 420 + i * 40, at: at + i * 0.11, dur: 0.08, gain: 0.06 * v, out });
    } else if (kind === 'eat') {
      for (let i = 0; i < 3; i++) this.noiseBurst(ctx, { type: 'bandpass', freq: 1400 + Math.random() * 600, q: 2, gain: 0.07 * v, dur: 0.05, at: at + i * 0.13, out });
    } else {
      this.noiseBurst(ctx, { type: 'highpass', freq: 3600, sweepTo: 1800, gain: 0.04 * v, dur: 0.25, attack: 0.05, at, out });
      this.tone(ctx, { type: 'sine', f0: 523, f1: 784, at: at + 0.12, dur: 0.3, gain: 0.04 * v, attack: 0.05, out });
    }
  }

  /** Phase 4: a sconce catching: a soft whoomp of air and a crackle as the old wood takes. */
  public playIgnite(pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    const at = ctx.currentTime;
    const out = this.panOut(ctx, pan);
    this.noiseBurst(ctx, { type: 'lowpass', freq: 900, sweepTo: 2400, gain: 0.09 * v, dur: 0.32, attack: 0.04, at, out });
    for (let i = 0; i < 4; i++) {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 2600 + Math.random() * 1800, q: 3, gain: 0.035 * v, dur: 0.03, at: at + 0.18 + i * (0.06 + Math.random() * 0.05), out });
    }
  }

  /**
   * The torch gutters out: a wet hiss that falls away, a soft low gasp as the flame collapses, a last few crackles,
   * then a faint cold draught. Synthesized like every other cue, no audio files.
   */
  public playExtinguish(pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    const at = ctx.currentTime;
    const out = this.panOut(ctx, pan);
    // the gasp: a low, quick lowpass thump as the flame collapses
    this.noiseBurst(ctx, { type: 'lowpass', freq: 520, sweepTo: 140, q: 0.9, gain: 0.11 * v, dur: 0.5, attack: 0.02, at, out });
    // the hiss: bright noise falling away
    this.noiseBurst(ctx, { type: 'highpass', freq: 5200, sweepTo: 1400, q: 0.6, gain: 0.05 * v, dur: 1.3, attack: 0.06, at: at + 0.04, out });
    // a few dying crackles, further apart and quieter each time
    for (let i = 0; i < 5; i++) {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 2200 + Math.random() * 2000, q: 3, gain: (0.035 - i * 0.006) * v, dur: 0.025, at: at + 0.12 + i * (0.12 + i * 0.05), out });
    }
    // the cold: a quiet draught that swells in after the flame is gone
    this.noiseBurst(ctx, { type: 'bandpass', freq: 320, sweepTo: 520, q: 0.7, gain: 0.03 * v, dur: 2.4, attack: 0.9, at: at + 0.5, out });
  }

  public playDoor(pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    this.creak(ctx, now + 0.05, 0.045 * vol, pan, 0.45 + Math.random() * 0.25);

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

  public playBossIntro(kind?: EnemyKind): void {
    this.playBossChamberStinger(kind);
    if (kind) this.playGuardian(kind, 'enter');
  }

  /** A guardian's own voice (guardianVoices.ts). False when this creature has none, so the caller can use a plain cue. */
  public playGuardian(kind: EnemyKind, cue: GuardianCue, pose?: BossPose, pan = 0): boolean {
    const sound = guardianCue(kind, cue, pose);
    if (!sound) return false;
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return true;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    const out = this.mixer ? this.mixer.route({ bus: 'enemyCombat', pan, distance: 0, isPlayer: false, reverbSend: 0.4 }) : this.panOut(ctx, pan);
    for (const n of sound.notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + n.at;
      osc.type = n.wave;
      osc.frequency.setValueAtTime(Math.max(20, n.from), t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, n.to), t + n.dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(n.gain * vol, t + Math.min(0.05, n.dur / 3));
      g.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + n.dur + 0.03);
    }
    for (const h of sound.hiss) this.noiseBurst(ctx, { type: h.type, freq: h.freq, sweepTo: h.to, gain: h.gain * vol, dur: h.dur, at: now + h.at, out });
    return true;
  }

  /**
   * Dramatic brass & percussion stinger when entering a boss chamber (#78).
   */
  public playBossChamberStinger(bossKind?: string, pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    const out = this.mixer
      ? this.mixer.route({ bus: 'music', pan, isPlayer: true, reverbSend: 0.55 })
      : this.panOut(ctx, pan);

    // Brass flare filter: opens up like low horns + trombones
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.28);
    filter.frequency.exponentialRampToValueAtTime(620, now + 1.3);
    filter.connect(out);

    // Minor-second / fifth brass chord (darker if warden/lord/lich)
    const root = bossKind && /warden|lich|king/i.test(bossKind) ? 65.41 : 73.42;
    [root, root * 1.5, root * 2, root * 2.12].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime((idx === 3 ? 0.05 : 0.095) * vol, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(gain).connect(filter);
      osc.start(now);
      osc.stop(now + 1.4);
    });

    // Timpani / war-drum percussion hit + metallic crash
    const drum = ctx.createOscillator();
    const dGain = ctx.createGain();
    drum.type = 'sine';
    drum.frequency.setValueAtTime(135, now);
    drum.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    dGain.gain.setValueAtTime(0.0001, now);
    dGain.gain.linearRampToValueAtTime(0.24 * vol, now + 0.01);
    dGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    drum.connect(dGain).connect(out);
    drum.start(now);
    drum.stop(now + 0.58);

    this.noiseBurst(ctx, { type: 'highpass', freq: 1800, gain: 0.09 * vol, dur: 0.45, attack: 0.005, at: now, out });
  }

  /**
   * Escalating brass & percussion stinger when a boss triggers a phase shift (#78).
   */
  public playBossPhaseTransition(phase = 2, pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    const out = this.mixer
      ? this.mixer.route({ bus: 'music', pan, isPlayer: true, reverbSend: 0.6 })
      : this.panOut(ctx, pan);

    const p = Math.max(1, Math.min(4, phase));
    const base = 73.42 * (1 + (p - 1) * 0.12);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.22);
    filter.connect(out);

    // Double percussion impact for phase shift
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.14;
      const drum = ctx.createOscillator();
      const dGain = ctx.createGain();
      drum.type = 'sine';
      drum.frequency.setValueAtTime(150 + i * 20, t);
      drum.frequency.exponentialRampToValueAtTime(44, t + 0.28);
      dGain.gain.setValueAtTime(0.0001, t);
      dGain.gain.linearRampToValueAtTime(0.22 * vol, t + 0.008);
      dGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      drum.connect(dGain).connect(out);
      drum.start(t);
      drum.stop(t + 0.4);
    }

    // Rising brass fanfare
    [base, base * 1.25, base * 1.5, base * 2].forEach((freq, idx) => {
      const t = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.095 * vol, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      osc.connect(gain).connect(filter);
      osc.start(t);
      osc.stop(t + 0.78);
    });

    this.noiseBurst(ctx, { type: 'bandpass', freq: 2400, q: 1.5, gain: 0.08 * vol, dur: 0.35, attack: 0.004, at: now + 0.14, out });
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

  /**
   * Inventory overhaul: a rare find. Restrained: Rare gets a soft two-note lift, Epic a third note, Legendary and
   * Mythic a low bell under it. Rank 0–1 use the plain pickup.
   */
  public playRareFind(rank: number): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const notes = rank >= 4 ? [523.25, 783.99, 1046.5, 1318.5] : rank >= 3 ? [587.33, 880, 1174.66] : [659.25, 987.77];
    const vol = (rank >= 4 ? 0.13 : 0.1) * this.settings.sfxVolume;
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      osc.connect(gain).connect(this.sfxOut(ctx));
      osc.start(now);
      osc.stop(now + 0.42);
    });
    if (rank >= 4) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(rank >= 5 ? 130.81 : 174.61, now);
      gain.gain.setValueAtTime(0.09 * this.settings.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      osc.connect(gain).connect(this.sfxOut(ctx));
      osc.start(now);
      osc.stop(now + 1.15);
    }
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

  public playWandZap(wandKind: string, pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    const el = elementFromWandOrStyle(wandKind);
    synthesizeMagicAttack(this.mixer, el, { pan, isPlayer: true, intensity: 1.05 });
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

  public playBossTelegraph(pan = 0, label?: string, distance = 0): void {
    this.playEnemyWindup(label ? classifyWindupKind(label) : 'generic', pan, distance);
  }

  /**
   * Directional, recognizable wind-up signatures for major enemy telegraphs (#73).
   */
  public playEnemyWindup(kind: EnemyWindupKind | string, pan = 0, distance = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const resolved: EnemyWindupKind =
      kind === 'charge' || kind === 'slam' || kind === 'leap' || kind === 'spell' ||
      kind === 'breath' || kind === 'snipe' || kind === 'spin' || kind === 'summon' || kind === 'generic'
        ? kind
        : classifyWindupKind(kind);

    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    const out = this.mixer
      ? this.mixer.route({ bus: 'enemyCombat', pan, distance, isPlayer: false, reverbSend: 0.45 })
      : this.panOut(ctx, pan);

    switch (resolved) {
      case 'charge': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(85, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.34);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.14 * vol, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        osc.connect(g).connect(out);
        osc.start(now);
        osc.stop(now + 0.38);
        this.noiseBurst(ctx, { type: 'bandpass', freq: 520, sweepTo: 1800, q: 2.2, gain: 0.1 * vol, dur: 0.32, attack: 0.04, at: now, out });
        break;
      }
      case 'slam': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.38);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.18 * vol, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        osc.connect(g).connect(out);
        osc.start(now);
        osc.stop(now + 0.42);
        this.noiseBurst(ctx, { type: 'lowpass', freq: 380, gain: 0.12 * vol, dur: 0.25, attack: 0.05, at: now, out });
        break;
      }
      case 'leap': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.24);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.14 * vol, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.connect(g).connect(out);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }
      case 'spell': {
        [440, 659.25, 880].forEach((hz, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(hz, now + idx * 0.04);
          osc.frequency.exponentialRampToValueAtTime(hz * 1.25, now + 0.32);
          g.gain.setValueAtTime(0.0001, now + idx * 0.04);
          g.gain.linearRampToValueAtTime(0.08 * vol, now + idx * 0.04 + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
          osc.connect(g).connect(out);
          osc.start(now + idx * 0.04);
          osc.stop(now + 0.38);
        });
        break;
      }
      case 'breath': {
        this.noiseBurst(ctx, { type: 'bandpass', freq: 420, sweepTo: 2400, q: 2.8, gain: 0.14 * vol, dur: 0.42, attack: 0.12, at: now, out });
        break;
      }
      case 'snipe': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1180, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.18);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.11 * vol, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        osc.connect(g).connect(out);
        osc.start(now);
        osc.stop(now + 0.26);
        break;
      }
      case 'spin': {
        for (let i = 0; i < 3; i++) {
          this.noiseBurst(ctx, { type: 'bandpass', freq: 900 + i * 240, q: 2.0, gain: 0.09 * vol, dur: 0.09, attack: 0.01, at: now + i * 0.09, out });
        }
        break;
      }
      case 'summon': {
        [196, 293.66].forEach((hz) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(hz, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.09 * vol, now + 0.1);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
          osc.connect(g).connect(out);
          osc.start(now);
          osc.stop(now + 0.5);
        });
        break;
      }
      default: {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.linearRampToValueAtTime(60, now + 0.32);
        g.gain.setValueAtTime(0.16 * vol, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(g).connect(out);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }
    }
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

  /** The regions' own mechanics (core/regionMechanics.ts): water taking hold, a gate, a crystal, a bell, a breath of fire. */
  public playWorks(kind: 'sweep' | 'gate_down' | 'gate_up' | 'gate_broken' | 'crystal' | 'watcher' | 'vent' | 'odd', pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    if (kind === 'sweep') this.noiseBurst(ctx, { type: 'bandpass', freq: 520, sweepTo: 260, q: 0.7, gain: 0.16 * v, dur: 0.55, attack: 0.12, pan });
    else if (kind === 'gate_down') {
      this.noiseBurst(ctx, { type: 'highpass', freq: 1900, gain: 0.14 * v, dur: 0.22, pan });
      this.noiseBurst(ctx, { type: 'lowpass', freq: 700, sweepTo: 90, gain: 0.45 * v, dur: 0.5, pan, at: ctx.currentTime + 0.2 });
      this.notes([196, 131], { type: 'triangle', dur: 0.5, step: 0.2, gain: 0.12, pan });
    } else if (kind === 'gate_up') this.noiseBurst(ctx, { type: 'bandpass', freq: 900, sweepTo: 1300, q: 5, gain: 0.12 * v, dur: 0.7, attack: 0.1, pan });
    else if (kind === 'gate_broken') this.playImpact('metal', true, pan, 0, true);
    else if (kind === 'crystal') this.notes([1318.5, 1975.5], { type: 'sine', dur: 0.9, step: 0.08, gain: 0.035, pan });
    else if (kind === 'odd') {
      this.noiseBurst(ctx, { type: 'lowpass', freq: 220, sweepTo: 70, gain: 0.2 * v, dur: 1.6, attack: 0.5, pan });
      this.notes([98, 92.5], { type: 'sine', dur: 1.8, step: 0.3, gain: 0.07, pan });
    } else if (kind === 'watcher') this.notes([392, 392, 370], { type: 'triangle', dur: 1.3, step: 0.42, gain: 0.12, pan });
    else this.noiseBurst(ctx, { type: 'lowpass', freq: 500, sweepTo: 2200, gain: 0.2 * v, dur: 0.45, attack: 0.05, pan });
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

  /** A foe caught something but isn't sure: one soft, low note, well under the alarm of being spotted. */
  public playGlimpse(pan = 0): void {
    this.notes([330], { type: 'triangle', dur: 0.12, step: 0.07, gain: 0.035, pan });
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
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    synthesizeMagicAttack(this.mixer, 'lightning', { pan, intensity: 1.15 });
  }

  public playSearch(found: number): void {
    this.notes(found > 0 ? [440, 660, 880] : [440], { type: 'sine', dur: found > 0 ? 0.3 : 0.18, step: 0.07, gain: 0.05 });
  }

  private gearToneAt = 0;
  /** Worn gear answering: two soft notes, pitched by its theme, and never more than one of them a third of a second. */
  public playGearTrigger(theme: string): void {
    const now = performance.now();
    if (now - this.gearToneAt < 350) return;
    this.gearToneAt = now;
    const root = ({ light: 523, dark: 196, heavy: 147, precision: 784, defence: 294, elemental: 622, consumable: 440, mind: 233, resource: 392 } as Record<string, number>)[theme] ?? 392;
    this.notes([root, root * 1.5], { type: 'triangle', dur: 0.16, step: 0.05, gain: 0.028 });
  }

  public playStatus(kind: string, pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.mixer || this.settings.sfxVolume <= 0) return;
    if (kind === 'poison' || kind === 'corrosion') synthesizeMagicAttack(this.mixer, 'poison', { pan, intensity: 0.7 });
    else if (kind === 'burning') synthesizeMagicAttack(this.mixer, 'fire', { pan, intensity: 0.65 });
    else if (kind === 'slow' || kind === 'crippled' || kind === 'rooted') synthesizeMagicAttack(this.mixer, 'ice', { pan, intensity: 0.6 });
    else if (kind === 'paralysis') synthesizeMagicAttack(this.mixer, 'lightning', { pan, intensity: 0.6 });
    else if (kind === 'weakness' || kind === 'vulnerable' || kind === 'terror') synthesizeMagicAttack(this.mixer, 'dark', { pan, intensity: 0.6 });
    else if (kind === 'haste' || kind === 'barkskin' || kind === 'shielding' || kind === 'invisibility') {
      synthesizeMagicAttack(this.mixer, 'holy', { pan, intensity: 0.55 });
    } else {
      synthesizeMagicAttack(this.mixer, 'arcane', { pan, intensity: 0.5 });
    }
  }

  /** Coins picked up: a small pile clinks twice, a hoard spills. */
  public playCoins(amount = 30, hoard = false): void {
    const all = [1568, 2093, 1760, 2349, 1976, 2637, 2217, 2794];
    const n = hoard ? 8 : amount >= 60 ? 5 : amount >= 25 ? 3 : 2;
    this.notes(all.slice(0, n), { type: 'triangle', dur: 0.12, step: 0.045, gain: 0.06 });
    if (hoard) this.notes([523.25, 783.99], { type: 'sine', dur: 0.5, step: 0.12, gain: 0.05 });
  }

  /** Coin across the counter: out (falling clinks and a soft knock), in (rising), or paid for work (a hammer tap). */
  public playTrade(kind: 'buy' | 'sell' | 'service'): void {
    const f = kind === 'sell' ? [1318.5, 1760, 2093] : kind === 'buy' ? [2093, 1568] : [1760, 1318.5];
    this.notes(f, { type: 'triangle', dur: 0.1, step: 0.05, gain: 0.05 });
    if (kind !== 'sell') this.notes([kind === 'service' ? 392 : 165], { type: 'sine', dur: 0.16, gain: 0.06 });
  }

  /** A merchant found: a warm two-note greeting over a soft bell. */
  public playMerchantMet(kind: MerchantKind = 'quartermaster'): void {
    // the same three-note bell for all of them, voiced for the trade: you know who it is before you see them
    const cue = MERCHANT_CUES[kind] ?? MERCHANT_CUES.quartermaster;
    this.notes(cue.notes, { type: cue.type, dur: cue.dur, step: cue.step, gain: 0.07 });
    this.notes([cue.over], { type: 'triangle', dur: 0.4, gain: 0.03 });
  }

  /** Run won: a bright rising fanfare over the music. */
  public playVictorySting(): void {
    this.notes([523.25, 659.25, 783.99, 1046.5], { type: 'triangle', dur: 0.5, step: 0.14, gain: 0.14 });
    this.notes([261.63, 392, 523.25], { type: 'sine', dur: 1.4, step: 0.14, gain: 0.08 });
  }

  /** A run that ended well: a phrase for each way it can (endings.ts moods), slow enough to read over. */
  public playEnding(mood: 'dawn' | 'night' | 'still' | 'ember' | 'gold'): void {
    const phrase = {
      dawn: { line: [261.63, 329.63, 392, 523.25, 659.25, 783.99], bass: [130.81, 196], step: 0.42, type: 'triangle' as OscillatorType },
      night: { line: [293.66, 277.18, 220, 207.65, 146.83], bass: [73.42, 69.3], step: 0.75, type: 'sine' as OscillatorType },
      still: { line: [440, 392, 349.23, 392, 293.66, 261.63], bass: [87.31, 130.81], step: 0.6, type: 'sine' as OscillatorType },
      ember: { line: [220, 261.63, 246.94, 329.63, 293.66], bass: [110, 98], step: 0.58, type: 'sine' as OscillatorType },
      gold: { line: [392, 493.88, 587.33, 783.99, 739.99, 783.99], bass: [196, 146.83], step: 0.34, type: 'triangle' as OscillatorType },
    }[mood];
    if (mood === 'night') this.playExtinguish();
    this.notes(phrase.line, { type: phrase.type, dur: 1.5, step: phrase.step, gain: 0.09 });
    this.notes(phrase.bass, { type: 'sine', dur: 3.4, step: phrase.step * 2.5, gain: 0.08 });
  }

  /** Run lost: a falling minor line, low and slow. */
  public playDefeatSting(): void {
    this.notes([392, 349.23, 311.13, 261.63], { type: 'sine', dur: 0.7, step: 0.32, gain: 0.12 });
    this.notes([98], { type: 'triangle', dur: 2.0, gain: 0.08 });
  }

  public playUI(): void {
    this.playSpatialUI(0, 'confirm');
  }

  /**
   * Spatialized UI feedback chime routed through the UI bus with stereo panning (#76).
   */
  public playSpatialUI(pan = 0, kind: 'hover' | 'confirm' | 'alert' | 'back' = 'confirm'): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.uiVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.uiVolume;
    const out = this.mixer
      ? this.mixer.route({ bus: 'ui', pan, isPlayer: true, reverbSend: 0 })
      : this.panOut(ctx, pan);

    const spec = {
      hover: { freqs: [780], dur: 0.03, gain: 0.045, type: 'sine' as OscillatorType },
      confirm: { freqs: [640, 880], dur: 0.045, gain: 0.065, type: 'sine' as OscillatorType },
      alert: { freqs: [880, 1174.66], dur: 0.08, gain: 0.08, type: 'triangle' as OscillatorType },
      back: { freqs: [520, 390], dur: 0.045, gain: 0.055, type: 'sine' as OscillatorType },
    }[kind];

    spec.freqs.forEach((hz, idx) => {
      const t = now + idx * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = spec.type;
      osc.frequency.setValueAtTime(hz, t);
      gain.gain.setValueAtTime(spec.gain * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + spec.dur);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + spec.dur + 0.01);
    });
  }

  /**
   * Spatialized loot drop chime when items hit the floor, differentiating Common vs. Rare vs. Mythic (#76).
   */
  public playLootDrop(rarity: LootRarity | number, pan = 0, distance = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const rank = lootRarityRank(rarity);
    const now = ctx.currentTime;
    const vol = this.settings.sfxVolume;
    const out = this.mixer
      ? this.mixer.route({ bus: 'ui', pan, distance, isPlayer: false, reverbSend: rank >= 2 ? 0.35 : 0.1 })
      : this.panOut(ctx, pan);

    if (rank === 0) {
      // Common: subtle metallic clink on stone
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
      g.gain.setValueAtTime(0.065 * vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(g).connect(out);
      osc.start(now);
      osc.stop(now + 0.09);
      return;
    }

    const tierNotes: Record<number, number[]> = {
      1: [587.33, 880], // Uncommon
      2: [659.25, 987.77, 1318.51], // Rare
      3: [587.33, 880, 1174.66, 1760], // Epic
      4: [523.25, 783.99, 1046.5, 1318.51, 1567.98], // Legendary
      5: [523.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0], // Mythic
    };
    const freqs = tierNotes[rank] ?? tierNotes[2];
    const step = rank >= 4 ? 0.055 : 0.065;
    const noteGain = (rank >= 4 ? 0.11 : rank >= 2 ? 0.085 : 0.07) * vol;

    freqs.forEach((hz, idx) => {
      const t = now + idx * step;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(noteGain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (rank >= 4 ? 0.55 : 0.32));
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + (rank >= 4 ? 0.58 : 0.35));
    });

    // Mythic & Legendary get a warm low bell fundamental underneath
    if (rank >= 4) {
      const bell = ctx.createOscillator();
      const bg = ctx.createGain();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(rank >= 5 ? 130.81 : 174.61, now);
      bg.gain.setValueAtTime(0.0001, now);
      bg.gain.linearRampToValueAtTime(0.095 * vol, now + 0.015);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      bell.connect(bg).connect(out);
      bell.start(now);
      bell.stop(now + 1.0);
    }
  }

  /**
   * Optional audio-only stereo panning accessibility cues for nearby doors, stairs, and hazards (#79).
   */
  public playAccessibilityCue(kind: AccessibilityCueKind, pan = 0, distance = 1): void {
    if (!this.settings.accessibilityCuesEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || this.settings.uiVolume <= 0) return;
    const now = ctx.currentTime;
    const vol = this.settings.uiVolume;
    const out = this.mixer
      ? this.mixer.route({ bus: 'ui', pan, distance: Math.max(0, distance - 1), isPlayer: false, reverbSend: 0 })
      : this.panOut(ctx, pan);

    if (kind === 'door') {
      // Crisp double latch knock
      [0, 0.08].forEach((offset) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(160, t + 0.05);
        g.gain.setValueAtTime(0.08 * vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 0.07);
      });
    } else if (kind === 'stairs_down' || kind === 'stairs_up' || kind === 'exit') {
      const freqs = kind === 'stairs_down' ? [659.25, 523.25, 392.0] : [392.0, 523.25, 659.25];
      freqs.forEach((hz, idx) => {
        const t = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, t);
        g.gain.setValueAtTime(0.065 * vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    } else {
      // hazard / trap / lava: urgent pulsing double-ping warning
      [0, 0.11].forEach((offset) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(kind === 'lava' ? 240 : 480, t);
        g.gain.setValueAtTime(0.055 * vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 0.085);
      });
    }
  }

  /** Batch-trigger nearby accessibility cues with per-kind cooldown throttling (#79). */
  public playNearbyAccessibilityCues(
    cues: Array<{ kind: AccessibilityCueKind; pan: number; distance: number }>,
    cooldownMs = 1400
  ): void {
    if (!this.settings.accessibilityCuesEnabled) return;
    const nowMs = Date.now();
    for (const cue of cues) {
      const key = `${cue.kind}:${Math.round(cue.pan * 2)}`;
      const last = this.accessibilityCooldown.get(key) ?? 0;
      if (nowMs - last < cooldownMs) continue;
      this.accessibilityCooldown.set(key, nowMs);
      this.playAccessibilityCue(cue.kind, cue.pan, cue.distance);
    }
  }

  // ---- Layered environmental soundscape ----
  private echoIn: GainNode | null = null;
  private echoDelay: DelayNode | null = null;
  private echoFb: GainNode | null = null;
  private windSrc: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private surroundings: AmbientSurroundings = { torch: 0, torchPan: 0, water: 0, theme: 'plain', space: 0.3 };
  private crackleTimer: number | null = null;
  private recentCues: string[] = [];
  private cueCooldown = new Map<string, number>();
  private floorDepth = 1;

  /** The renderer's picture of the hero's surroundings: drives crackle, echo, wind, biome reverb and distant cues. */
  public setSurroundings(f: AmbientSurroundings): void {
    this.surroundings = f;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    this.mixer?.setAcoustics(this.region, f.space, f.theme === 'lava' || this.region === 'halls', f.theme);
    const t = ctx.currentTime;
    // Bigger rooms (Grand Halls, Cisterns) ring longer; tight Gaol corridors stay dry
    const isDryCorridor = f.theme === 'gaol_corridor' || (this.region === 'prison' && f.space < 0.35);
    const delayS = isDryCorridor ? 0.055 : 0.07 + f.space * 0.13;
    const fb = isDryCorridor ? 0.1 : 0.18 + f.space * 0.24;
    const send = isDryCorridor ? 0.09 : 0.16 + f.space * 0.26;
    if (this.echoDelay && this.echoFb && this.echoIn) {
      this.echoDelay.delayTime.setTargetAtTime(delayS, t, 0.4);
      this.echoFb.gain.setTargetAtTime(fb, t, 0.4);
      this.echoIn.gain.setTargetAtTime(send, t, 0.4);
    }
    this.updateWind();
    this.updateLandmarkBed();
  }

  private hushed(): boolean {
    return this.surroundings.landmark === 'hush' && (this.surroundings.landmarkNear ?? 0) > 0.25;
  }

  // ---- World building: landmark beds and discoveries ----
  private lmSrc: AudioBufferSourceNode | null = null;
  private lmFilter: BiquadFilterNode | null = null;
  private lmPan: StereoPannerNode | null = null;
  private lmGain: GainNode | null = null;
  private lmLfo: OscillatorNode | null = null;
  private lmLfoGain: GainNode | null = null;
  private lmVoices: OscillatorNode[] = [];
  private lmKind = '';

  /**
   * A found landmark's own sound while the hero is near it: falling water, wind through iron, the slow breath behind
   * the Heart Gate, a held choir note. Chimes and the drowned bell sound now and then instead of looping. Only what
   * has been found plays, so a sound never gives away a place before it is seen.
   */
  private updateLandmarkBed(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const f = this.surroundings;
    const v = this.settings.muted ? 0 : this.settings.ambienceVolume;
    const near = f.landmark ? (f.landmarkNear ?? 0) : 0;
    const kind = near > 0 ? (f.landmark ?? '') : '';
    const t = ctx.currentTime;
    const loops = kind === 'falls' || kind === 'wind' || kind === 'breath' || kind === 'choir';
    if (loops && kind !== this.lmKind) this.stopLandmarkBed();
    if (loops && !this.lmGain) {
      this.lmGain = ctx.createGain();
      this.lmGain.gain.value = 0;
      this.lmPan = ctx.createStereoPanner();
      this.lmFilter = ctx.createBiquadFilter();
      this.lmFilter.connect(this.lmGain).connect(this.lmPan).connect(this.sfxOut(ctx));
      if (kind === 'choir') {
        // one held, hollow note: two voices a breath apart and a fifth above, through a closed vowel
        this.lmFilter.type = 'bandpass';
        this.lmFilter.frequency.value = 620;
        this.lmFilter.Q.value = 2.2;
        for (const hz of [146.8, 147.5, 220.2]) {
          const o = ctx.createOscillator();
          o.type = 'sawtooth';
          o.frequency.value = hz;
          o.connect(this.lmFilter);
          o.start();
          this.lmVoices.push(o);
        }
      } else {
        this.lmSrc = ctx.createBufferSource();
        this.lmSrc.buffer = this.noise(ctx);
        this.lmSrc.loop = true;
        this.lmFilter.type = kind === 'falls' ? 'lowpass' : kind === 'wind' ? 'bandpass' : 'lowpass';
        this.lmFilter.frequency.value = kind === 'falls' ? 1400 : kind === 'wind' ? 540 : 240;
        this.lmFilter.Q.value = kind === 'wind' ? 6 : 0.7;
        this.lmSrc.connect(this.lmFilter);
        this.lmSrc.start();
        if (kind === 'breath') {
          // in, and out, slowly
          this.lmLfo = ctx.createOscillator();
          this.lmLfo.frequency.value = 0.11;
          this.lmLfoGain = ctx.createGain();
          this.lmLfoGain.gain.value = 0;
          this.lmLfo.connect(this.lmLfoGain).connect(this.lmGain.gain);
          this.lmLfo.start();
        }
      }
      this.lmKind = kind;
    }
    if (this.lmGain && this.lmPan) {
      const level = { falls: 0.09, wind: 0.035, breath: 0.07, choir: 0.012 }[this.lmKind] ?? 0;
      const g = loops ? level * v * near * near : 0;
      this.lmGain.gain.setTargetAtTime(this.lmKind === 'breath' ? g * 0.5 : g, t, 0.8);
      if (this.lmLfoGain) this.lmLfoGain.gain.setTargetAtTime(g * 0.5, t, 0.8);
      this.lmPan.pan.setTargetAtTime(Math.max(-1, Math.min(1, f.landmarkPan ?? 0)), t, 0.3);
      if (!loops && this.lmGain.gain.value < 0.0005) this.stopLandmarkBed();
    }
    if (kind === 'chime' && Math.random() < 0.25 * near) {
      // crystal answering crystal
      const hz = [1568, 1760, 2093, 2349][Math.floor(Math.random() * 4)];
      this.notes([hz, hz * 1.5], { type: 'sine', dur: 1.4, step: 0.18, gain: 0.03 * near, pan: f.landmarkPan, vol: v });
    }
    if (kind === 'bell' && Math.random() < 0.05 * near) {
      // the drowned bell, stirred by the water: a low, muffled bong
      this.notes([82.4, 164.8], { type: 'sine', dur: 3.2, step: 0, gain: 0.05 * near, pan: f.landmarkPan, vol: v });
    }
  }

  private stopLandmarkBed(): void {
    for (const n of [this.lmSrc, this.lmLfo, ...this.lmVoices]) {
      try {
        n?.stop();
      } catch {
        /* already stopped */
      }
    }
    this.lmGain?.disconnect();
    this.lmSrc = null;
    this.lmLfo = null;
    this.lmLfoGain = null;
    this.lmVoices = [];
    this.lmGain = null;
    this.lmPan = null;
    this.lmFilter = null;
    this.lmKind = '';
  }

  /** Something found: a landmark gets a low swell; a journal entry a soft two-note pluck. */
  public playDiscovery(landmark: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.muted) return;
    const v = Math.max(this.settings.sfxVolume, this.settings.ambienceVolume);
    if (landmark) {
      const now = ctx.currentTime;
      for (const [hz, gain] of [[110, 0.05], [164.8, 0.035], [329.6, 0.012]] as const) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = hz;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(gain * v, now + 1.4);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
        o.connect(g).connect(this.sfxOut(ctx));
        o.start(now);
        o.stop(now + 4.3);
      }
    } else {
      this.notes([523.25, 784], { type: 'triangle', dur: 0.9, step: 0.16, gain: 0.045, vol: v });
    }
  }

  /** A moment the stone kept: a held breath of a chord, and as many soft steps as there are people in it (0: none). */
  public playEcho(pan: number, figures: number): void {
    const level = this.settings.unsettlingVolume ?? 0.7;
    const ctx = this.ensureContext();
    if (!ctx || this.settings.muted || level <= 0.01) return;
    const now = ctx.currentTime;
    for (const [hz, gain] of [[220, 0.022], [277.2, 0.012], [415.3, 0.007]] as const) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain * level, now + 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (figures ? 3.4 : 1.9));
      o.connect(g).connect(this.echoSend(ctx, pan));
      o.start(now);
      o.stop(now + 3.5);
    }
    const out = this.echoSend(ctx, pan);
    for (let i = 0; i < Math.min(9, figures * 2); i++) this.noiseBurst(ctx, { type: 'lowpass', freq: 340 + Math.random() * 120, q: 1.2, gain: 0.03 * level, dur: 0.1, at: now + 0.4 + i * 0.29 + Math.random() * 0.08, out });
  }

  /** Footsteps and scrapes go out dry and into a short echo. */
  private echoSend(ctx: AudioContext, pan = 0): AudioNode {
    if (!this.echoIn || this.echoIn.context !== ctx) {
      this.echoIn = ctx.createGain();
      this.echoIn.gain.value = 0.25;
      this.echoDelay = ctx.createDelay(0.6);
      this.echoDelay.delayTime.value = 0.12;
      this.echoFb = ctx.createGain();
      this.echoFb.gain.value = 0.28;
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 1700;
      this.echoIn.connect(this.echoDelay).connect(tone).connect(this.echoFb).connect(this.echoDelay);
      tone.connect(this.sfxOut(ctx));
    }
    const split = ctx.createGain();
    split.connect(this.panOut(ctx, pan));
    split.connect(this.echoIn);
    return split;
  }

  /** A slow, breathing underground draught: looped noise through a wandering band-pass. */
  private updateWind(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const v = this.settings.muted ? 0 : this.settings.ambienceVolume;
    if (!this.windSrc || this.windSrc.context !== ctx) {
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      // brown-ish noise: smoother than white, reads as moving air rather than hiss
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.2;
      }
      this.windSrc = ctx.createBufferSource();
      this.windSrc.buffer = buf;
      this.windSrc.loop = true;
      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.Q.value = 0.9;
      this.windFilter.frequency.value = 320;
      this.windGain = ctx.createGain();
      this.windGain.gain.value = 0;
      this.windSrc.connect(this.windFilter).connect(this.windGain).connect(this.sfxOut(ctx));
      this.windSrc.start();
    }
    const t = ctx.currentTime;
    const deep: Record<RegionId, number> = { sewers: 0.6, prison: 0.75, caves: 0.9, metropolis: 0.8, halls: 1.1 };
    // hush: the wind drops away near the library and the king's statue
    const hush = this.surroundings.landmark === 'hush' ? 1 - (this.surroundings.landmarkNear ?? 0) * 0.7 : 1;
    const base = (deep[this.region] ?? 0.7) * 0.05 * v * (0.6 + this.surroundings.space * 0.6) * hush;
    // gusts: the level and pitch drift toward a new random target every update
    const gust = 0.55 + Math.random() * 0.9;
    this.windGain!.gain.setTargetAtTime(base * gust, t, 1.6);
    const pitch = (this.region === 'halls' ? 210 : this.region === 'caves' ? 260 : 330) * (0.8 + Math.random() * 0.5);
    this.windFilter!.frequency.setTargetAtTime(pitch, t, 2.2);
  }

  /** Torch crackle: quick pops from the nearest flame, denser the closer it burns. */
  private startCrackle(): void {
    if (this.crackleTimer !== null || typeof window === 'undefined') return;
    this.crackleTimer = window.setInterval(() => {
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running' || this.settings.muted) return;
      const f = this.surroundings;
      const v = this.settings.ambienceVolume;
      if (f.torch <= 0.05 || v <= 0.01) return;
      if (Math.random() > 0.25 + f.torch * 0.5) return;
      const t = ctx.currentTime + Math.random() * 0.1;
      const n = Math.random() < 0.3 ? 2 + Math.floor(Math.random() * 3) : 1;
      for (let i = 0; i < n; i++) {
        const fuelPitch = this.torchBurning && this.torchFuelFraction !== null ? 0.65 + 0.35 * this.torchFuelFraction : 1;
        this.noiseBurst(ctx, { type: 'highpass', freq: (2200 + Math.random() * 3500) * fuelPitch, q: 0.7, gain: (0.02 + Math.random() * 0.03) * f.torch * v, dur: 0.012 + Math.random() * 0.02, pan: f.torchPan, at: t + i * (0.015 + Math.random() * 0.04) });
      }
      // the soft roar under the pops when standing right by it
      if (f.torch > 0.6 && Math.random() < 0.15) this.noiseBurst(ctx, { type: 'lowpass', freq: 420, gain: 0.02 * f.torch * v, dur: 0.9, attack: 0.3, pan: f.torchPan, at: t });
    }, 140);
  }

  /** A drop landing somewhere in view (from the renderer), panned and scaled by distance. */
  public playDripAt(pan: number, level: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.settings.muted) return;
    const v = this.settings.ambienceVolume * level;
    if (v <= 0.005) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    // from a fat drop in deep water to a tick on wet stone
    const base = 520 + Math.pow(Math.random(), 1.4) * 1150;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * (1.35 + Math.random() * 0.6), now + 0.045 + Math.random() * 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.07 * v, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain).connect(this.echoSend(ctx, pan));
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /** A hinge or timber groaning: stick-slip pulses through a resonant band. */
  private creak(ctx: AudioContext, at: number, gain: number, pan: number, dur: number): void {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const f0 = 28 + Math.random() * 18;
    osc.frequency.setValueAtTime(f0, at);
    osc.frequency.linearRampToValueAtTime(f0 * (1.6 + Math.random() * 0.8), at + dur * 0.45);
    osc.frequency.linearRampToValueAtTime(f0 * 0.9, at + dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(700 + Math.random() * 500, at);
    bp.Q.value = 7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.05);
    g.gain.setValueAtTime(gain * 0.8, at + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(bp).connect(g).connect(this.panOut(ctx, pan));
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }

  /**
   * The rarer layer: distant sounds chosen for the place, never the same one twice running and each with its own
   * cool-down, so long sessions don't settle into a loop. Deeper regions lean toward the unsettling.
   */
  private lastPsyche: { kind: string; at: number } = { kind: '', at: -99 };
  /**
   * What the mind makes up in the dark (core/psyche.ts). Quiet, from a side, through the room's own echo, on its own
   * volume; never twice in four seconds, and held back while music says a fight is on.
   */
  public playPsyche(kind: 'whisper' | 'footsteps' | 'creak' | 'breath' | 'shadow' | 'silhouette', pan: number, tier: number, surface: FootSurface = 'stone'): void {
    const level = this.settings.unsettlingVolume ?? 0.7;
    if (this.settings.muted || level <= 0.01 || this.combatIntensity > 0.5) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastPsyche.at < 4) return;
    this.lastPsyche = { kind, at: now };
    const v = level * (0.55 + 0.15 * Math.max(0, tier - 1));
    const p = Math.max(-0.9, Math.min(0.9, pan || (Math.random() < 0.5 ? -0.7 : 0.7)));
    switch (kind) {
      case 'whisper': {
        const n = 2 + (tier >= 3 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          this.noiseBurst(ctx, { type: 'bandpass', freq: 850 + Math.random() * 500, sweepTo: 1500 + Math.random() * 900, q: 7, gain: 0.03 * v, dur: 0.38 + Math.random() * 0.3, attack: 0.12, pan: p, at: now + i * (0.3 + Math.random() * 0.22) });
        }
        break;
      }
      case 'footsteps': {
        // someone else's steps, stopping a moment after yours would
        const send = this.echoSend(ctx, p);
        const n = 2 + Math.floor(Math.random() * 2);
        const soft = surface === 'water' ? 900 : 420;
        for (let i = 0; i < n; i++) this.noiseBurst(ctx, { type: 'lowpass', freq: soft + Math.random() * 120, q: 1.4, gain: 0.06 * v * (1 - i * 0.18), dur: 0.11, at: now + 0.25 + i * (0.46 + Math.random() * 0.06), out: send });
        break;
      }
      case 'creak':
        this.creak(ctx, now, 0.022 * v, p, 0.7 + Math.random() * 0.5);
        break;
      case 'breath':
        this.noiseBurst(ctx, { type: 'bandpass', freq: 480, sweepTo: 760, q: 1.6, gain: 0.03 * v, dur: 0.9, attack: 0.4, pan: p });
        this.noiseBurst(ctx, { type: 'bandpass', freq: 640, sweepTo: 340, q: 1.6, gain: 0.034 * v, dur: 1.2, attack: 0.3, pan: p, at: now + 1.05 });
        break;
      default:
        // a shape at the edge of sight: the air moves, no sting
        this.noiseBurst(ctx, { type: 'lowpass', freq: 210, sweepTo: 120, q: 0.9, gain: 0.055 * v, dur: 1.5, attack: 0.55, pan: p });
    }
  }

  /** The Hollow itself, which is real, so it plays on the ordinary effects channel: it comes, turns on you, or lets go. */
  public playHollow(phase: 'stalk' | 'hunt' | 'fade', pan = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.settings.sfxVolume <= 0) return;
    const v = this.settings.sfxVolume;
    const now = ctx.currentTime;
    if (phase === 'fade') {
      this.noiseBurst(ctx, { type: 'bandpass', freq: 900, sweepTo: 2600, q: 1.2, gain: 0.05 * v, dur: 1.1, attack: 0.15, pan });
      return;
    }
    this.noiseBurst(ctx, { type: 'lowpass', freq: 150, sweepTo: phase === 'hunt' ? 320 : 90, q: 1.2, gain: (phase === 'hunt' ? 0.16 : 0.1) * v, dur: 1.4, attack: 0.35, pan });
    this.notes(phase === 'hunt' ? [87.3, 92.5] : [73.4], { type: 'sine', dur: 1.5, step: 0, gain: 0.05, pan, vol: v });
  }

  private playDistantCue(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const v = this.settings.ambienceVolume;
    const f = this.surroundings;
    const depth = { sewers: 0, prison: 1, caves: 2, metropolis: 3, halls: 4 }[this.region] ?? 0;
    const options: [string, number, number][] = [
      // name, weight, cool-down seconds
      ['scrape', 1.2, 25],
      ['creature', 0.6 + depth * 0.25, 30],
      ['knock', 0.3 + depth * 0.15, 45],
      ['creak', f.theme === 'storage' || f.theme === 'guardpost' ? 1.2 : 0.5, 20],
      ['water', f.water > 0.1 || f.theme === 'flooded' || this.region === 'sewers' ? 1.4 : 0.2, 12],
      ['whisper', depth >= 2 ? 0.2 + depth * 0.12 + (this.floorDepth >= 21 ? 0.25 : 0) : f.theme === 'burial' || f.theme === 'shrine' ? 0.25 : 0, 90],
      ['stones', f.theme === 'collapsed' ? 1.5 : 0.4, 18],
      // each region's own far-off sounds: chains in the Gaol, crystal ringing in the Warren, a bell in the Underhold,
      // the deep rumble of the Sanctum (intensifying as the expedition nears the end)
      ['chains', this.region === 'prison' ? 1.3 : 0, 22],
      ['crystal', this.region === 'caves' ? 1.2 : 0, 20],
      ['farbell', this.region === 'metropolis' ? 0.7 : 0, 60],
      ['rumble', this.region === 'halls' ? 1.1 + Math.max(0, this.floorDepth - 21) * 0.18 : this.region === 'metropolis' && this.floorDepth >= 18 ? 0.55 : 0, 25],
    ];
    const now = ctx.currentTime;
    const pool = options.filter(([n, w, cd]) => w > 0 && !this.recentCues.includes(n) && (this.cueCooldown.get(n) ?? 0) <= now - cd);
    if (pool.length === 0) return;
    let pick = Math.random() * pool.reduce((a, [, w]) => a + w, 0);
    let name = pool[0][0];
    for (const [n, w] of pool) {
      pick -= w;
      if (pick <= 0) {
        name = n;
        break;
      }
    }
    this.recentCues.push(name);
    if (this.recentCues.length > 2) this.recentCues.shift();
    this.cueCooldown.set(name, now);
    const pan = Math.random() * 1.8 - 0.9;
    const far = { type: 'lowpass' as BiquadFilterType };
    switch (name) {
      case 'scrape':
        // a stone block dragged somewhere beyond the walls
        this.noiseBurst(ctx, { ...far, type: 'bandpass', freq: 240, sweepTo: 420, q: 3, gain: 0.05 * v, dur: 1.4 + Math.random(), attack: 0.4, pan });
        break;
      case 'creature': {
        // a low growl or moan from far off: a gliding saw through a muffling low-pass
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        const f0 = 55 + Math.random() * 40 - depth * 4;
        o.frequency.setValueAtTime(f0, now);
        o.frequency.linearRampToValueAtTime(f0 * (1.25 + Math.random() * 0.3), now + 0.7);
        o.frequency.linearRampToValueAtTime(f0 * 0.8, now + 1.8);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 260;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.05 * v, now + 0.5);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
        o.connect(lp).connect(g).connect(this.echoSend(ctx, pan));
        o.start(now);
        o.stop(now + 2);
        break;
      }
      case 'knock': {
        const n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) this.noiseBurst(ctx, { type: 'lowpass', freq: 180, q: 2, gain: 0.08 * v, dur: 0.12, pan, at: now + i * (0.32 + Math.random() * 0.12) });
        break;
      }
      case 'creak':
        this.creak(ctx, now, 0.025 * v, pan, 0.8 + Math.random() * 0.6);
        break;
      case 'water':
        // water lapping in a channel, or a slow trickle
        for (let i = 0, at = now; i < 2 + Math.floor(Math.random() * 3); i++, at += 0.32 + Math.random() * 0.3) {
          this.noiseBurst(ctx, { type: 'lowpass', freq: 520 + Math.random() * 480, sweepTo: 420 + Math.random() * 300, gain: (0.016 + Math.random() * 0.012) * v, dur: 0.4 + Math.random() * 0.3, attack: 0.18, pan: pan + (Math.random() - 0.5) * 0.2, at });
        }
        break;
      case 'whisper': {
        // breathy, formant-swept noise: almost a voice, never a word
        for (let i = 0; i < 2; i++) this.noiseBurst(ctx, { type: 'bandpass', freq: 900 + Math.random() * 400, sweepTo: 1800 + Math.random() * 600, q: 8, gain: 0.03 * v, dur: 0.7, attack: 0.25, pan: pan * 0.6, at: now + i * 0.6 });
        break;
      }
      case 'chains':
        for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) this.noiseBurst(ctx, { type: 'bandpass', freq: 2600 + Math.random() * 1800, q: 12, gain: 0.025 * v, dur: 0.09, pan, at: now + i * (0.08 + Math.random() * 0.1) });
        break;
      case 'crystal':
        this.notes([1760 + Math.random() * 600], { type: 'sine', dur: 1.6, gain: 0.025, pan, vol: v });
        break;
      case 'farbell':
        this.notes([196, 392], { type: 'sine', dur: 3.5, step: 0, gain: 0.025, pan, vol: v });
        break;
      case 'rumble':
        this.noiseBurst(ctx, { type: 'lowpass', freq: 90, q: 0.8, gain: 0.09 * v, dur: 2.4, attack: 0.8, pan: pan * 0.4 });
        break;
      case 'stones':
        // pebbles skittering down a heap
        for (let i = 0; i < 4 + Math.floor(Math.random() * 4); i++) this.noiseBurst(ctx, { type: 'bandpass', freq: 1400 + Math.random() * 1600, q: 5, gain: 0.03 * v, dur: 0.04, pan, at: now + i * (0.05 + Math.random() * 0.09) });
        break;
    }
  }

  public dispose(): void {
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    try {
      this.windSrc?.stop();
    } catch {
      /* already stopped */
    }
    this.windSrc = null;
    this.stopLandmarkBed();
    this.stopAmbience();
    this.stopMusic();
    this.mixer?.dispose();
    this.mixer = null;
    this.musicBus = null;
    this.sfxBus = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
