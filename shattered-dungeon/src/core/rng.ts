/**
 * Deterministic Mulberry32 PRNG with full state serialization.
 * Identical seeds reproduce identical dungeon layouts, loot, and simulation sequences.
 */
export function hashSeed(seed: string | number): number {
  if (typeof seed === 'number') {
    return (seed >>> 0) || 0x9e3779b9;
  }
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 0x9e3779b9;
}

export class SeededRNG {
  private state: number;

  constructor(seed: string | number) {
    this.state = hashSeed(seed);
  }

  getState(): number {
    return this.state >>> 0;
  }

  setState(state: number): void {
    this.state = (state >>> 0) || 0x9e3779b9;
  }

  /** Returns float in [0, 1). */
  next(): number {
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Inclusive integer in [min, max]. */
  int(min: number, max: number): number {
    if (max <= min) return min;
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** Float in [min, max). */
  float(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** Normal-like triangular roll in [min, max] (SPD uses triangular rolls for damage). */
  normalInt(min: number, max: number): number {
    if (max <= min) return min;
    return Math.round((this.float(min, max) + this.float(min, max)) * 0.5);
  }

  chance(probability: number): boolean {
    return this.next() < probability;
  }

  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  weightedPick<T>(entries: readonly { item: T; weight: number }[]): T {
    let total = 0;
    for (const e of entries) total += e.weight;
    let roll = this.next() * total;
    for (const e of entries) {
      roll -= e.weight;
      if (roll <= 0) return e.item;
    }
    return entries[entries.length - 1].item;
  }

  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  fork(salt: string | number): SeededRNG {
    const combined = (this.getState() ^ hashSeed(salt)) >>> 0;
    return new SeededRNG(combined);
  }
}
