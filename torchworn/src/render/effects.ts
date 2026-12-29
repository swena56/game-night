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
  // Gameplay events that used the scene's ad-hoc spray/wisp emitters (overhaul brief §9). Parameters match the old calls.
  bleed: { label: 'Bleeding', category: 'combat', layers: [layer({ count: 6, color: 0x8f1d1d, speed: 0.9, spread: 1, gravity: 7.5, size: 0.07, life: 0.42, height: 0.5, rise: 1.1, shape: 'drop' })] },
  impactSparks: { label: 'Metal sparks', category: 'combat', layers: [layer({ count: 8, color: 0xffd27a, speed: 2.4, spread: 0.9, gravity: 9, size: 0.05, life: 0.3, height: 0.55, rise: 0.5, shape: 'spark' })] },
  impactWisps: { label: 'Spectral hit', category: 'combat', layers: [layer({ count: 6, color: 0x9aa7c7, speed: 1.2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: 'expand' })] },
  heroDeath: { label: 'Hero falls', category: 'combat', layers: [layer({ count: 10, color: 0x7a1616, speed: 1.2, spread: 1, gravity: 8, size: 0.08, life: 0.42, height: 0.45, rise: 1, shape: 'drop' })] },
  deathFall: { label: 'Death: falls away', category: 'combat', layers: [layer({ count: 9, color: 0x8f1d1d, speed: 1.3, spread: 0.8, gravity: 8, size: 0.075, life: 0.42, height: 0.45, rise: 1, shape: 'drop' })] },
  deathCrumble: { label: 'Death: crumbles', category: 'combat', layers: [layer({ count: 10, color: 0x9a9184, speed: 1.2, spread: 1, gravity: 9, size: 0.08, life: 0.42, height: 0.5, rise: 1, shape: 'chip' })] },
  deathCollapse: { label: 'Death: slumps', category: 'combat', layers: [layer({ count: 8, color: 0x7d5a3c, speed: 1, spread: 1, gravity: 9, size: 0.07, life: 0.42, height: 0.3, rise: 1 })] },
  deathDissolve: { label: 'Death: dissolves', category: 'magic', layers: [layer({ count: 12, color: 0xa8b4d0, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: 'expand' })] },
  statusWisps: { label: 'Status motes', category: 'magic', layers: [layer({ count: 6, color: 0xc9c2b4, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: 'expand' })] },
  sconceSparks: { label: 'Sconce catches', category: 'environment', layers: [layer({ count: 8, color: 0xffc46b, speed: 0.7, spread: 1.2, gravity: 3, size: 0.04, life: 0.6, height: 1.08, rise: 1.3, shape: 'spark' })] },
  doorDust: { label: 'Door frame dust', category: 'environment', layers: [layer({ count: 4, color: 0x8d8273, speed: 0.4, spread: 1, gravity: 5, size: 0.05, life: 0.6, height: 1.05, rise: 2 })] },
  // gold catching the light as the lid lifts: a few sparks out of the box, then slow motes that drift and fade
  chestGlint: { label: 'Chest glints', category: 'environment', layers: [
    layer({ count: 7, color: 0xf0c878, speed: 0.8, spread: 0.55, gravity: 3.2, size: 0.045, life: 0.75, height: 0.3, radius: 0.16, rise: 1, shape: 'spark' }),
    layer({ count: 6, color: 0xe8bd6a, speed: 0.25, spread: 0.6, gravity: -0.15, size: 0.035, life: 1.5, height: 0.33, radius: 0.18, rise: 0.38, opacity: 0.7, turbulence: 0.05, shape: 'spark' }),
  ] },
  pickupGlint: { label: 'Pickup glints', category: 'environment', layers: [layer({ count: 5, color: 0xe6dccb, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: 'expand', shape: 'spark' })] },
  trapSparks: { label: 'Trap fires', category: 'environment', layers: [layer({ count: 6, color: 0xcbd5e1, speed: 1.6, spread: 0.6, gravity: 9, size: 0.05, life: 0.42, height: 0.4, rise: 0.8, shape: 'spark' })] },
  trapChill: { label: 'Chilling trap', category: 'environment', layers: [layer({ count: 10, color: 0x9fd0e6, speed: 1.2, spread: 1, gravity: 3, size: 0.06, life: 0.8, height: 0.3, rise: 0.9, shape: 'shard' })] },
  trapFumes: { label: 'Trap fumes', category: 'environment', layers: [layer({ count: 12, color: 0x6b8f3a, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.08, life: 1.1, height: 0.45, radius: 0.25, rise: 0.62, opacity: 0.7, turbulence: 0.12, sizeCurve: 'expand' })] },
  trapFlames: { label: 'Fire trap', category: 'environment', layers: [layer({ count: 10, color: 0xf08a3c, speed: 2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.8, height: 0.45, radius: 0.2, rise: 0.62, opacity: 0.85, sizeCurve: 'shrink' })] },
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
