import type { DungeonBiome } from './types';

/**
 * Shuffle-bag selector: yields every item in random order before reshuffling,
 * and avoids repeating the last picked item across bag boundaries.
 */
export class ShuffleBag<T> {
  private readonly items: readonly T[];
  private bag: T[] = [];
  private last: T | undefined;

  constructor(items: readonly T[]) {
    this.items = items;
  }

  public next(): T {
    if (this.items.length === 0) {
      throw new Error('ShuffleBag requires at least one item');
    }
    if (this.items.length === 1) return this.items[0];
    if (this.bag.length === 0) {
      this.bag = [...this.items];
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
      if (this.bag[this.bag.length - 1] === this.last) {
        const swapIdx = Math.floor(Math.random() * (this.bag.length - 1));
        [this.bag[this.bag.length - 1], this.bag[swapIdx]] = [this.bag[swapIdx], this.bag[this.bag.length - 1]];
      }
    }
    const picked = this.bag.pop()!;
    this.last = picked;
    return picked;
  }
}

export interface CachedAudioBuffers {
  sampleRate: number;
  whiteNoise: AudioBuffer;
  pinkNoise: AudioBuffer;
  brownNoise: AudioBuffer;
  crackle: AudioBuffer;
  irByBiome: Record<DungeonBiome, AudioBuffer>;
}

/** Deterministic PRNG for reproducible impulse responses and buffer generation. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildWhiteNoise(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  const rnd = mulberry32(0x51a7e1);
  for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
  return buf;
}

/** Paul Kellet's pink noise filter for warm, natural air and combustion textures. */
function buildPinkNoise(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  const rnd = mulberry32(0x9e3779b9);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = rnd() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    b3 = 0.86650 * b3 + w * 0.3104856;
    b4 = 0.55000 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.0168980;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return buf;
}

function buildBrownNoise(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  const rnd = mulberry32(0x243f6a88);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (rnd() * 2 - 1)) / 1.02;
    d[i] = Math.max(-1, Math.min(1, last * 3.2));
  }
  return buf;
}

function buildCrackle(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  const rnd = mulberry32(0xb7e15162);
  let env = 0;
  for (let i = 0; i < len; i++) {
    if (rnd() < 0.008) env = (rnd() * 0.7 + 0.3) * (rnd() < 0.5 ? 1 : -1);
    d[i] = env;
    env *= 0.92;
  }
  return buf;
}

/**
 * Generates stereo convolution impulse responses tailored to each dungeon biome:
 * - small_stone: tight enclosed reflections (0.22s)
 * - large_chamber: spacious stone hall (0.65s)
 * - cavern: natural discrete echoes + diffuse rocky tail (0.85s)
 * - lava: heavy, dark, low-mid damped oppressive space (0.52s)
 */
function buildBiomeIR(ctx: BaseAudioContext, biome: DungeonBiome): AudioBuffer {
  const sr = ctx.sampleRate;
  const spec = {
    small_stone: { dur: 0.22, decay: 5.5, lpCoeff: 0.35, echoes: [0.012, 0.023, 0.041], echoGain: 0.45 },
    large_chamber: { dur: 0.65, decay: 3.2, lpCoeff: 0.55, echoes: [0.028, 0.055, 0.092, 0.14], echoGain: 0.35 },
    cavern: { dur: 0.85, decay: 2.6, lpCoeff: 0.48, echoes: [0.045, 0.11, 0.19, 0.29], echoGain: 0.5 },
    lava: { dur: 0.52, decay: 3.6, lpCoeff: 0.78, echoes: [0.02, 0.048, 0.088], echoGain: 0.32 },
  }[biome];

  const len = Math.floor(sr * spec.dur);
  const buf = ctx.createBuffer(2, len, sr);
  const rnd = mulberry32(biome.charCodeAt(0) * 1337 + biome.length * 97);

  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env = Math.exp(-spec.decay * t);
      const raw = (rnd() * 2 - 1) * env;
      lp = lp * spec.lpCoeff + raw * (1 - spec.lpCoeff);
      data[i] = lp * 0.45;
    }
    // Early reflections / echoes
    for (let e = 0; e < spec.echoes.length; e++) {
      const offset = Math.floor((spec.echoes[e] + (ch === 1 ? 0.004 : 0)) * sr);
      if (offset < len) {
        data[offset] += spec.echoGain * Math.pow(0.65, e);
      }
    }
  }
  return buf;
}

const bufferCache = new WeakMap<BaseAudioContext, CachedAudioBuffers>();

export function getAudioBuffers(ctx: BaseAudioContext): CachedAudioBuffers {
  const existing = bufferCache.get(ctx);
  if (existing && existing.sampleRate === ctx.sampleRate) {
    return existing;
  }
  const built: CachedAudioBuffers = {
    sampleRate: ctx.sampleRate,
    whiteNoise: buildWhiteNoise(ctx, 2.0),
    pinkNoise: buildPinkNoise(ctx, 2.0),
    brownNoise: buildBrownNoise(ctx, 4.0),
    crackle: buildCrackle(ctx, 1.5),
    irByBiome: {
      small_stone: buildBiomeIR(ctx, 'small_stone'),
      large_chamber: buildBiomeIR(ctx, 'large_chamber'),
      cavern: buildBiomeIR(ctx, 'cavern'),
      lava: buildBiomeIR(ctx, 'lava'),
    },
  };
  bufferCache.set(ctx, built);
  return built;
}
