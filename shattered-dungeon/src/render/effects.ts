import type { ParticlePool } from './particles';

/** Cosmetic recipes only. Calling code remains responsible for visibility and authoritative outcomes. */
export interface EffectLayer {
  count: number; color: number; speed: number; spread: number; gravity: number;
  size: number; life: number; height: number; rise: number; radius: number;
  opacity: number; turbulence: number; sizeCurve: 'shrink' | 'expand'; shape: 'soft' | 'shard' | 'spark' | 'drop' | 'chip' | 'splinter';
}
export interface EffectDefinition { label: string; category: 'combat' | 'environment' | 'magic'; layers: EffectLayer[] }
const layer = (values: Partial<EffectLayer>): EffectLayer => ({ count: 8, color: 0xb5aa98, speed: 1, spread: 1, gravity: 7, size: 0.07, life: 0.5, height: 0.5, rise: 0.8, radius: 0, opacity: 1, turbulence: 0, sizeCurve: 'shrink', shape: 'soft', ...values });
export const EFFECTS = {
  impact: { label: 'Physical impact', category: 'combat', layers: [layer({ speed: 1.5, spread: 0.75, gravity: 8 })] },
  stoneImpact: { label: 'Stone chips', category: 'combat', layers: [layer({ shape: 'chip', size: 0.09, speed: 1.5, spread: 0.55, gravity: 8 })] },
  woodImpact: { label: 'Wood splinters', category: 'combat', layers: [layer({ shape: 'splinter', size: 0.09, speed: 1.5, spread: 0.7, gravity: 8 })] },
  crystalImpact: { label: 'Crystal fragments', category: 'combat', layers: [layer({ shape: 'shard', size: 0.055, speed: 1.5, spread: 0.85, gravity: 8 })] },
  block: { label: 'Shield block', category: 'combat', layers: [layer({ color: 0xffd99c, count: 7, speed: 2.2, gravity: 9, size: 0.045, life: 0.26, shape: 'spark' })] },
  critical: { label: 'Critical impact', category: 'combat', layers: [layer({ color: 0xc7b8a1, count: 10, speed: 1.8 }), layer({ color: 0xf3d79a, count: 6, speed: 2.8, spread: 0.5, gravity: 6, size: 0.045, life: 0.25, shape: 'spark' })] },
  dust: { label: 'Dust', category: 'environment', layers: [layer({ color: 0x8a7f70, count: 6, height: 0.06, radius: 0.12, speed: 0.9, gravity: 1.4, size: 0.09, rise: 0.4 })] },
  fire: { label: 'Fire embers and smoke', category: 'environment', layers: [layer({ color: 0xd67c38, count: 9, height: 0.15, radius: 0.18, speed: 0.25, gravity: -0.25, size: 0.055, life: 0.9, rise: 0.9 }), layer({ color: 0x6e6860, count: 5, height: 0.4, radius: 0.15, speed: 0.2, gravity: -0.1, size: 0.13, life: 1.1, rise: 0.5, opacity: 0.35, turbulence: 0.14, sizeCurve: 'expand' })] },
  water: { label: 'Water splash', category: 'environment', layers: [layer({ color: 0x789b9b, count: 9, height: 0.05, speed: 0.9, gravity: 4, size: 0.05, life: 0.55, shape: 'drop' })] },
  frost: { label: 'Frost fragments', category: 'magic', layers: [layer({ color: 0xa8c5c4, speed: 1.3, gravity: 3, size: 0.055, life: 0.65, shape: 'shard' })] },
  lightning: { label: 'Lightning sparks', category: 'magic', layers: [layer({ color: 0xd8d5a5, count: 12, speed: 2.5, gravity: 1, size: 0.04, life: 0.18, shape: 'spark' })] },
  poison: { label: 'Poison vapor', category: 'magic', layers: [layer({ color: 0x77845a, count: 8, speed: 0.2, gravity: -0.1, radius: 0.25, size: 0.11, life: 1.1, rise: 0.45, opacity: 0.5, turbulence: 0.12, sizeCurve: 'expand' })] },
  arcane: { label: 'Arcane motes', category: 'magic', layers: [layer({ color: 0x998cb4, speed: 0.4, gravity: -0.2, size: 0.06, life: 0.8, rise: 0.6 })] },
  holy: { label: 'Holy motes', category: 'magic', layers: [layer({ color: 0xd7c791, speed: 0.25, gravity: -0.2, size: 0.05, life: 0.9, rise: 0.8 })] },
  shadow: { label: 'Shadow wisps', category: 'magic', layers: [layer({ color: 0x655b73, speed: 0.25, gravity: -0.2, size: 0.1, life: 1, rise: 0.6, opacity: 0.5, turbulence: 0.14, sizeCurve: 'expand' })] },
} satisfies Record<string, EffectDefinition>;
export type EffectId = keyof typeof EFFECTS;
export interface EffectOptions { x: number; y?: number; z: number; dx?: number; dz?: number; intensity?: number; scale?: number; color?: number; speedMultiplier?: number; spreadMultiplier?: number; lifeMultiplier?: number; gravityMultiplier?: number; random?: () => number }
/** Emit into the same bounded pool used by the game. Seeded random makes previews comparable. */
export function emitEffect(pool: ParticlePool, id: EffectId, options: EffectOptions): void {
  const random = options.random ?? Math.random;
  const nonnegative = (n: number | undefined) => Number.isFinite(n) ? Math.max(0, n!) : 1;
  const scale = nonnegative(options.scale), intensity = nonnegative(options.intensity);
  const speed = nonnegative(options.speedMultiplier), spread = nonnegative(options.spreadMultiplier);
  const life = nonnegative(options.lifeMultiplier), gravity = nonnegative(options.gravityMultiplier);
  for (const l of EFFECTS[id].layers) {
    const motion = { opacity: l.opacity, turbulence: l.turbulence * scale, sizeCurve: l.sizeCurve, shape: l.shape };
    for (let i = 0; i < Math.min(1000, Math.round(l.count * intensity)); i++) {
    const a = random() * Math.PI * 2, r = random() * l.spread * spread * l.speed * speed * 0.6;
    const offset = random() * l.radius * scale;
    pool.emit(options.x + Math.cos(a) * offset, (options.y ?? 0) + l.height * scale, options.z + Math.sin(a) * offset,
      ((options.dx ?? 0) * l.speed * speed + Math.cos(a) * r) * scale, (l.rise * speed * (0.75 + random() * 0.5)) * scale,
      ((options.dz ?? 0) * l.speed * speed + Math.sin(a) * r) * scale, options.color ?? l.color, l.size * scale * (0.7 + random() * 0.6), l.life * life * (0.75 + random() * 0.5), l.gravity * gravity * scale, motion);
    }
  }
}
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}
