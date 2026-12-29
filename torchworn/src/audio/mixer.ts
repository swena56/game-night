import type { RegionId } from '../core/types';
import { getAudioBuffers, type CachedAudioBuffers } from './buffers';
import type { AudioBusId, AudioDiagnostics, DungeonBiome, RoomAcousticZone } from './types';

export interface BusVolumeState {
  muted: boolean;
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  ambienceVolume: number;
  uiVolume: number;
}

const MAX_CONCURRENT_VOICES = 28;

/** A place among the sounds playing at once; the builder that took it sets `stop`. */
export interface ActiveVoice {
  id: number;
  bus: AudioBusId;
  startTime: number;
  endTime: number;
  priority: number;
  stop: () => void;
}

/** The volume a sound is shaped with, and the filter in front of it if it has one. Making these nodes is most of what a sound costs. */
export interface Strip {
  filter: BiquadFilterNode | null;
  gain: GainNode;
  out: AudioNode;
  /** When the sound on it ends and another may have it. */
  freeAt: number;
}

/** How long a sound has to play before an equal may take its place. Sounds of one turn start within a few milliseconds. */
const HEARD_SEC = 0.03;
/** Foes stand still for turns on end, so their sounds keep coming from the same few places. */
const MAX_SHARED_ROUTES = 48;

/** The whole mix sat about 30 dB under full scale, lost on a phone at an ordinary volume (#2791). The compressor and soft clip catch the peaks. */
const MASTER_LIFT = 1.8;

function makeSoftClipCurve(): Float32Array<ArrayBuffer> {
  const n = 1024;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    // Soft knee saturation approaching +/-0.95 ceiling so simultaneous impacts never hard-clip
    curve[i] = Math.tanh(x * 1.15) * 0.95;
  }
  return curve;
}

export function selectDungeonBiome(region: RegionId, space: number, isLava = false): DungeonBiome {
  if (isLava || region === 'halls') return 'lava';
  if (region === 'caves') return 'cavern';
  if (space >= 0.42 || region === 'metropolis') return 'large_chamber';
  return 'small_stone';
}

/**
 * Classifies the room acoustic zone for echo & reverb sizing (#75):
 * Grand Halls and Cisterns get stronger, longer acoustic reverb than tight, dry Gaol corridors.
 */
export function selectAcousticZone(
  region: RegionId,
  space: number,
  theme?: string,
  isLava = false
): RoomAcousticZone {
  if (isLava || region === 'halls') return 'lava';
  if (region === 'caves') return 'cavern';
  const t = (theme ?? '').toLowerCase();
  if (t.includes('cistern') || (region === 'sewers' && space >= 0.48)) return 'cistern';
  if (t.includes('grand_hall') || t.includes('hall') || region === 'metropolis' || space >= 0.58) {
    return 'grand_hall';
  }
  if (t.includes('gaol') || t.includes('corridor') || (region === 'prison' && space < 0.35) || space < 0.24) {
    return 'gaol_corridor';
  }
  return 'standard_room';
}

export class AudioMixer {
  private ctx: AudioContext;
  private buffers: CachedAudioBuffers;

  private masterGain: GainNode;
  private masterHpf: BiquadFilterNode;
  private compressor: DynamicsCompressorNode;
  private limiterShaper: WaveShaperNode;
  private analyser: AnalyserNode;
  private analyserData: Float32Array<ArrayBuffer>;

  private buses: Record<AudioBusId, GainNode>;
  private reverbConvolver: ConvolverNode | null = null;
  private reverbSend: GainNode;
  private reverbReturn: GainNode;
  private reverbFilter: BiquadFilterNode;

  private biome: DungeonBiome = 'small_stone';
  private acousticZone: RoomAcousticZone = 'standard_room';
  private region: RegionId = 'sewers';
  private space = 0.3;
  private wetGain = 0.16;
  private reverbCutoff = 3400;
  private duckFactor = 1;
  private duckUntil = 0;
  private volumes: BusVolumeState = {
    muted: false,
    masterVolume: 1,
    sfxVolume: 0.6,
    musicVolume: 0.25,
    ambienceVolume: 0.3,
    uiVolume: 0.5,
  };

  private voices: ActiveVoice[] = [];
  private readonly sharedRoutes = new Map<string, AudioNode>();
  private readonly strips: Strip[] = [];
  private nextVoiceId = 1;
  private pendingCues = new Map<string, Set<() => void>>();
  private clipCount = 0;
  private peakDb = -96;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.buffers = getAudioBuffers(ctx);

    this.masterGain = ctx.createGain();
    this.masterHpf = ctx.createBiquadFilter();
    this.masterHpf.type = 'highpass';
    this.masterHpf.frequency.value = 28;
    this.masterHpf.Q.value = 0.707;

    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -8;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.14;

    this.limiterShaper = ctx.createWaveShaper();
    this.limiterShaper.curve = makeSoftClipCurve();
    this.limiterShaper.oversample = '2x';

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyserData = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4));

    this.masterGain
      .connect(this.masterHpf)
      .connect(this.compressor)
      .connect(this.limiterShaper)
      .connect(this.analyser)
      .connect(ctx.destination);

    // Independent buses
    const makeBus = () => {
      const g = ctx.createGain();
      g.connect(this.masterGain);
      return g;
    };

    this.buses = {
      playerCombat: makeBus(),
      enemyCombat: makeBus(),
      magic: makeBus(),
      enemyVoice: makeBus(),
      ambience: makeBus(),
      music: makeBus(),
      ui: makeBus(),
    };

    // Slight clarity boost on player combat vs enemy combat
    this.buses.playerCombat.gain.value = 1.0;
    this.buses.enemyCombat.gain.value = 0.85;

    // Dungeon acoustics convolution send
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.18;
    this.reverbFilter = ctx.createBiquadFilter();
    this.reverbFilter.type = 'lowpass';
    this.reverbFilter.frequency.value = 3400;
    this.reverbReturn = ctx.createGain();
    this.reverbReturn.gain.value = 0.32;

    if (typeof ctx.createConvolver === 'function') {
      this.reverbConvolver = ctx.createConvolver();
      this.reverbConvolver.buffer = this.buffers.irByBiome[this.biome];
      this.reverbSend
        .connect(this.reverbFilter)
        .connect(this.reverbConvolver)
        .connect(this.reverbReturn)
        .connect(this.masterGain);
    } else {
      // Fallback for minimal mock contexts in unit tests
      this.reverbSend.connect(this.reverbFilter).connect(this.reverbReturn).connect(this.masterGain);
    }

    this.applyVolumes();
  }

  public getContext(): AudioContext {
    return this.ctx;
  }

  public getBuffers(): CachedAudioBuffers {
    return this.buffers;
  }

  public getBus(bus: AudioBusId): GainNode {
    return this.buses[bus];
  }

  public setVolumes(v: BusVolumeState): void {
    this.volumes = { ...v };
    this.applyVolumes();
  }

  private applyVolumes(): void {
    const t = this.ctx.currentTime;
    const muted = this.volumes.muted;
    const master = muted ? 0 : Math.max(0, Math.min(1, this.volumes.masterVolume));
    const sfx = Math.max(0, Math.min(1, this.volumes.sfxVolume));
    const music = Math.max(0, Math.min(1, this.volumes.musicVolume));
    const amb = Math.max(0, Math.min(1, this.volumes.ambienceVolume));
    const ui = Math.max(0, Math.min(1, this.volumes.uiVolume));

    const duck = this.ctx.currentTime < this.duckUntil ? this.duckFactor : 1;

    this.masterGain.gain.setTargetAtTime(master * MASTER_LIFT, t, 0.015);
    this.buses.playerCombat.gain.setTargetAtTime(sfx, t, 0.015);
    this.buses.enemyCombat.gain.setTargetAtTime(sfx * 0.85, t, 0.015);
    this.buses.magic.gain.setTargetAtTime(sfx * 0.95, t, 0.015);
    this.buses.enemyVoice.gain.setTargetAtTime(sfx * 0.8, t, 0.015);
    this.buses.ambience.gain.setTargetAtTime(amb * (0.5 + 0.5 * duck), t, 0.04);
    this.buses.music.gain.setTargetAtTime(music * duck, t, 0.03);
    this.buses.ui.gain.setTargetAtTime(ui, t, 0.015);
  }

  public setAcoustics(region: RegionId, space: number, isLava = false, roomTheme?: string): void {
    this.region = region;
    this.space = Math.max(0, Math.min(1, space));
    const zone = selectAcousticZone(region, this.space, roomTheme, isLava);
    this.acousticZone = zone;

    // Grand halls and cisterns use the larger impulse responses even if base region is sewers/small
    const biomeSpace = zone === 'grand_hall' || zone === 'cistern' ? Math.max(this.space, 0.6) : this.space;
    const nextBiome = selectDungeonBiome(region, biomeSpace, isLava);
    if (nextBiome !== this.biome) {
      this.biome = nextBiome;
      if (this.reverbConvolver) {
        this.reverbConvolver.buffer = this.buffers.irByBiome[this.biome];
      }
    }
    const t = this.ctx.currentTime;
    // Tight, dry Gaol corridors vs. lush, spacious Grand Halls & Cisterns
    const zoneProfile: Record<RoomAcousticZone, { wet: number; cutoff: number }> = {
      gaol_corridor: { wet: 0.06 + this.space * 0.04, cutoff: 2400 },
      standard_room: { wet: 0.14 + this.space * 0.08, cutoff: 3600 },
      grand_hall: { wet: 0.34 + this.space * 0.12, cutoff: 3200 },
      cistern: { wet: 0.38 + this.space * 0.12, cutoff: 3900 },
      cavern: { wet: 0.28 + this.space * 0.12, cutoff: 3600 },
      lava: { wet: 0.18 + this.space * 0.08, cutoff: 1450 },
    };
    const { wet, cutoff } = zoneProfile[zone];
    this.wetGain = wet;
    this.reverbCutoff = cutoff;
    this.reverbReturn.gain.setTargetAtTime(wet, t, 0.2);
    this.reverbFilter.frequency.setTargetAtTime(cutoff, t, 0.2);
  }

  public getAcousticProfile(): {
    biome: DungeonBiome;
    zone: RoomAcousticZone;
    wetGain: number;
    cutoffHz: number;
    space: number;
  } {
    return {
      biome: this.biome,
      zone: this.acousticZone,
      wetGain: this.wetGain,
      cutoffHz: this.reverbCutoff,
      space: this.space,
    };
  }

  /** Sidechain duck music and ambience briefly on heavy combat impacts. */
  public duck(amount = 0.38, durationMs = 220): void {
    const now = this.ctx.currentTime;
    const target = Math.max(0.15, Math.min(1, amount));
    this.duckFactor = target;
    this.duckUntil = now + durationMs / 1000;

    const mBase = this.volumes.musicVolume;
    const aBase = this.volumes.ambienceVolume;
    const mg = this.buses.music.gain;
    const ag = this.buses.ambience.gain;

    mg.cancelScheduledValues(now);
    mg.setValueAtTime(mg.value, now);
    mg.linearRampToValueAtTime(mBase * target, now + 0.015);
    mg.linearRampToValueAtTime(mBase, now + durationMs / 1000 + 0.14);

    ag.cancelScheduledValues(now);
    ag.setValueAtTime(ag.value, now);
    ag.linearRampToValueAtTime(aBase * (0.5 + 0.5 * target), now + 0.02);
    ag.linearRampToValueAtTime(aBase, now + durationMs / 1000 + 0.16);
  }

  /**
   * Create a spatialized output node routed to the target bus (and optionally the biome reverb send).
   * Player attacks keep minimal distance attenuation so they stay prominent regardless of camera.
   */
  public route(opts: {
    bus: AudioBusId;
    pan?: number;
    distance?: number;
    isPlayer?: boolean;
    reverbSend?: number;
  }): AudioNode {
    const busNode = this.buses[opts.bus];
    const dist = Math.max(0, opts.distance ?? 0);
    // Player attacks stay prominent; distant enemies attenuate smoothly without vanishing
    const atten = opts.isPlayer ? 1 : 1 / (1 + dist * 0.14);
    const outGain = this.ctx.createGain();
    outGain.gain.value = atten;

    const panVal = Math.max(-1, Math.min(1, opts.pan ?? 0));
    if (panVal !== 0 && typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = opts.isPlayer ? panVal * 0.45 : panVal;
      outGain.connect(panner).connect(busNode);
    } else {
      outGain.connect(busNode);
    }

    const wet = opts.reverbSend ?? (opts.bus === 'ui' ? 0 : opts.isPlayer ? 0.35 : 0.65);
    if (wet > 0.01) {
      const sendTap = this.ctx.createGain();
      sendTap.gain.value = wet;
      outGain.connect(sendTap).connect(this.reverbSend);
    }
    return outGain;
  }

  /**
   * `route`, but sounds from the same place through the same bus share one set of nodes. For callers that only connect
   * to it: changing a shared route would change every sound on it.
   */
  public sharedRoute(opts: Parameters<AudioMixer['route']>[0]): AudioNode {
    const near = (v: number | undefined, step: number) => (v === undefined ? undefined : Math.round(v / step) * step);
    const at = { ...opts, pan: near(opts.pan, 0.02), distance: near(opts.distance, 0.1), reverbSend: near(opts.reverbSend, 0.01) };
    const key = `${at.bus}|${at.pan?.toFixed(2)}|${at.distance?.toFixed(1)}|${Boolean(at.isPlayer)}|${at.reverbSend?.toFixed(2)}`;
    let node = this.sharedRoutes.get(key);
    if (!node) {
      node = this.route(at);
      // the oldest is only forgotten, not cut off: what still plays through it plays on
      if (this.sharedRoutes.size >= MAX_SHARED_ROUTES) this.sharedRoutes.delete(this.sharedRoutes.keys().next().value!);
      this.sharedRoutes.set(key, node);
    }
    return node;
  }

  /** A strip that leads to `out`, for a sound that ends at `endTime`: one whose sound is over, or else a new one. */
  public takeStrip(filtered: boolean, out: AudioNode, endTime: number): Strip {
    const now = this.ctx.currentTime;
    let strip: Strip | undefined;
    for (const s of this.strips) {
      if (s.freeAt > now || Boolean(s.filter) !== filtered) continue;
      strip = s;
      if (s.out === out) break; // already leads there
    }
    if (!strip) {
      const gain = this.ctx.createGain();
      const filter = filtered ? this.ctx.createBiquadFilter() : null;
      filter?.connect(gain);
      gain.connect(out);
      strip = { filter, gain, out, freeAt: 0 };
      this.strips.push(strip);
    } else {
      strip.gain.gain.cancelScheduledValues(0);
      strip.filter?.frequency.cancelScheduledValues(0);
      if (strip.out !== out) {
        strip.gain.disconnect();
        strip.gain.connect(out);
        strip.out = out;
      }
    }
    strip.freeAt = endTime;
    return strip;
  }

  /**
   * Take a place for a sound before building it, or get null when every place is held by something that matters as much.
   * A crowd's turn asks for about 50 at once and only 28 play, so building first meant making nodes to throw away.
   * A sound that matters less gives way; an equal gives way only once it has been heard.
   */
  public claimVoice(bus: AudioBusId, startTime: number, endTime: number, priority: number): ActiveVoice | null {
    const now = this.ctx.currentTime;
    this.voices = this.voices.filter((v) => v.endTime > now);

    if (this.voices.length >= MAX_CONCURRENT_VOICES) {
      // Evict lowest priority, then earliest ending voice
      let victimIdx = -1;
      for (let i = 0; i < this.voices.length; i++) {
        const v = this.voices[i];
        if (v.priority < priority || (v.priority === priority && v.startTime < now - HEARD_SEC)) {
          if (victimIdx === -1 || v.priority < this.voices[victimIdx].priority || (v.priority === this.voices[victimIdx].priority && v.endTime < this.voices[victimIdx].endTime)) {
            victimIdx = i;
          }
        }
      }
      if (victimIdx === -1) return null;
      const [victim] = this.voices.splice(victimIdx, 1);
      try {
        victim.stop();
      } catch {
        /* already stopped */
      }
    }

    const voice: ActiveVoice = { id: this.nextVoiceId++, bus, startTime, endTime, priority, stop: () => {} };
    this.voices.push(voice);
    return voice;
  }

  /** Register a cancellable scheduled cue (e.g. tied to an actor ID or floor). */
  public registerCue(key: string, cancel: () => void): void {
    let set = this.pendingCues.get(key);
    if (!set) {
      set = new Set();
      this.pendingCues.set(key, set);
    }
    set.add(cancel);
  }

  public cancelCues(key?: string): void {
    if (key) {
      const set = this.pendingCues.get(key);
      if (!set) return;
      for (const fn of set) fn();
      this.pendingCues.delete(key);
      return;
    }
    for (const set of this.pendingCues.values()) {
      for (const fn of set) fn();
    }
    this.pendingCues.clear();
  }

  public stopAllActiveVoices(): void {
    this.cancelCues();
    for (const v of this.voices) {
      try {
        v.stop();
      } catch {
        /* already stopped */
      }
    }
    this.voices = [];
  }

  /** Sample real-time analyser for peak dBFS and clipping diagnostics. */
  public sampleDiagnostics(muted: boolean): AudioDiagnostics {
    const now = this.ctx.currentTime;
    this.voices = this.voices.filter((v) => v.endTime > now);

    if (typeof this.analyser.getFloatTimeDomainData === 'function') {
      this.analyser.getFloatTimeDomainData(this.analyserData);
      let peak = 0;
      for (let i = 0; i < this.analyserData.length; i++) {
        const a = Math.abs(this.analyserData[i]);
        if (a > peak) peak = a;
      }
      if (peak >= 0.99) this.clipCount++;
      this.peakDb = peak > 1e-5 ? 20 * Math.log10(peak) : -96;
    }

    return {
      contextState: this.ctx.state,
      sampleRate: this.ctx.sampleRate,
      activeVoices: this.voices.length,
      peakDb: Math.round(this.peakDb * 10) / 10,
      clipCount: this.clipCount,
      biome: this.biome,
      acousticZone: this.acousticZone,
      region: this.region,
      muted,
    };
  }

  public resetDiagnostics(): void {
    this.clipCount = 0;
    this.peakDb = -96;
  }

  public dispose(): void {
    this.stopAllActiveVoices();
    try {
      this.masterGain.disconnect();
      this.reverbSend.disconnect();
      this.reverbReturn.disconnect();
    } catch {
      /* ignore */
    }
  }
}
