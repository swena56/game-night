/**
 * Procedural Web Audio soundscape & SFX synthesizer (100% offline, zero external files).
 * Supports separate volume controls for SFX, Ambience, and UI.
 */
export interface AudioSettings {
  muted: boolean;
  sfxVolume: number;      // 0..1
  ambienceVolume: number; // 0..1
  uiVolume: number;       // 0..1
}

export class DungeonAudio {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    muted: false,
    sfxVolume: 0.6,
    ambienceVolume: 0.3,
    uiVolume: 0.5,
  };
  private ambTimer: number | null = null;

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
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(185, now + 0.14);
    gain.gain.setValueAtTime(0.08 * this.settings.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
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
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.14 * this.settings.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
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
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
