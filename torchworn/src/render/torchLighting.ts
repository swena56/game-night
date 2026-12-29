import { shadowcastTiles } from '../core/fov';
import { isOpaqueProp } from './visualTopology';
import type { DungeonFloor, TileCell } from '../core/types';

/** Unknown cells block visual light independently of their hidden terrain type. */
export function blocksVisualLight(cell: TileCell): boolean {
  return !cell.visible || isOpaqueProp(cell.type);
}

/** Shared heat signal keeps the flame silhouette and its pooled illumination in step. */
export function torchHeat(time: number, phase: number, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  return Math.sin(time * 9 + phase) * 0.5 + Math.cos(time * 15.3 + phase * 1.3) * 0.24 -
    Math.max(0, Math.sin(time * 0.9 + phase * 0.7) - 0.92) * 9;
}

/**
 * How bright a wall torch is drawn (#2786). Looks only: the rules light a tile from their own radius (core), so sanity,
 * stealth and oil don't move with these.
 */
export const TORCH_POOL_INTENSITY = 12;
export const TORCH_BAKE_RADIUS = 6.5;

export interface TorchSource { x: number; y: number }

/** A cache key includes exact obstruction positions and visible sources, not a collision-prone checksum. */
export function torchLightKey(floor: DungeonFloor, torches: readonly TorchSource[], topology?: Uint8Array): string {
  if (topology && topology.length !== floor.tiles.length) throw new Error('Visual topology dimensions do not match the floor');
  const opaque: number[] = [];
  for (let i = 0; i < floor.tiles.length; i++) if (topology ? topology[i] !== 1 : blocksVisualLight(floor.tiles[i])) opaque.push(i);
  const sources = torches.map(({ x, y }) => {
    const inBounds = x >= 0 && y >= 0 && x < floor.width && y < floor.height;
    return `${x},${y},${inBounds && floor.tiles[y * floor.width + x]?.visible ? 1 : 0}`;
  });
  return `${floor.width}x${floor.height}|${opaque.join(',')}|${sources.join(';')}`;
}

/**
 * Light only comes from sources currently visible to this player. An unseen torch must not tint an explored tile,
 * as this would disclose its position. The visibility sets also stop the baked component at opaque cells.
 */
export function bakeVisibleTorches(floor: DungeonFloor, torches: readonly TorchSource[], radius = 5.5, topology?: Uint8Array): {
  strength: Float32Array;
  visibleTiles: Set<number>[];
} {
  if (topology && topology.length !== floor.tiles.length) throw new Error('Visual topology dimensions do not match the floor');
  const strength = new Float32Array(floor.tiles.length);
  const visibleTiles = torches.map(({ x, y }) => {
    if (x < 0 || y < 0 || x >= floor.width || y >= floor.height || !floor.tiles[y * floor.width + x]?.visible) {
      return new Set<number>();
    }
    const lit = shadowcastTiles(floor, x, y, Math.ceil(radius), (cell, tx, ty) =>
      topology ? topology[ty * floor.width + tx] !== 1 : blocksVisualLight(cell));
    for (const idx of lit) {
      const distance = Math.hypot((idx % floor.width) - x, Math.floor(idx / floor.width) - y);
      const value = Math.pow(Math.max(0, 1 - distance / (radius + 0.45)), 1.65);
      if (value > strength[idx]) strength[idx] = value;
    }
    return lit;
  });
  return { strength, visibleTiles };
}

/** Flames that burn where they stand besides the wall torches: relit sconces, flares and candles, hearths, braziers. */
export function standingFires(floor: DungeonFloor): TorchSource[] {
  return [
    ...(floor.sconces ?? []).filter((s) => s.lit).map((s) => ({ x: s.fx, y: s.fy })),
    ...(floor.flares ?? []).filter((f) => f.turns > 0).map((f) => ({ x: f.x, y: f.y })),
    ...(floor.campfires ?? []).map((c) => ({ x: c.x, y: c.y })),
    ...(floor.stations ?? []).filter((s) => s.kind === 'brazier' && !s.used).map((s) => ({ x: s.x, y: s.y })),
  ];
}

/** Release unseen sources immediately while retaining the renderer's fixed-size light pool. */
export function releaseHiddenTorchLights(
  slots: { torch: number; level: number; light: { intensity: number } }[],
  torches: readonly { flame: { visible: boolean } }[],
  wanted: Set<number>,
): boolean {
  let released = false;
  for (const slot of slots) {
    if (slot.torch < 0 || torches[slot.torch]?.flame.visible) continue;
    wanted.delete(slot.torch);
    slot.torch = -1;
    slot.level = 0;
    slot.light.intensity = 0;
    released = true;
  }
  return released;
}

/**
 * The hero's own flame, frame by frame. Pure so it can be tested headlessly.
 *
 *   - Stance changes ease rather than snap: relighting flares up quickly, dimming settles more slowly.
 *   - Below the "dim" oil line the flame starts to sputter, with stronger flicker and stray embers.
 *   - When it gutters out there is a burn-out of about two seconds: deep sputtering dips, a burst of embers that
 *     thins out, then smoke curling off the dead wick. Sight fades slower during it, so the dark closes in.
 *   - With the flame gone, `dark` drives the cool ambient fill so the dungeon reads as night, not as unlit black.
 *
 * Switching to another hero (a spectator changing view) snaps to that hero's flame and plays no burn-out.
 */
export interface TorchFrameState {
  glow: number;
  /** seconds left in the burn-out */
  outTimer: number;
  wasOut: boolean;
  emberAcc: number;
  smokeAcc: number;
  heroId: string;
}
export interface TorchFrameInput {
  heroId: string;
  stance: 'bright' | 'low' | 'doused';
  guttering: boolean;
  fuel: number;
  /** oil at which the flame starts to sputter (TORCH_DIM) */
  dimAt: number;
  dt: number;
  time: number;
  reducedMotion: boolean;
}
export interface TorchFrame {
  /** 0..1 light carried (multiplies the hero light's intensity and reach) */
  glow: number;
  /** additive flicker on the base intensity */
  flicker: number;
  /** 0..1 multiplier: dips while the flame is dying */
  sputter: number;
  /** 0..1 how dark it is around the hero: blends in the cool ambient fill */
  dark: number;
  /** particles to emit this frame */
  embers: number;
  smoke: number;
  /** how fast sight fades this frame (visionField stepVisionField) */
  visionFade: number;
}

export const TORCH_GLOW = { bright: 1, low: 0.62, doused: 0.22, out: 0.05 } as const;
export const TORCH_BURNOUT_SECS = 2.2;

export function torchFrame(s: TorchFrameState, inp: TorchFrameInput): TorchFrame {
  const target = inp.guttering ? TORCH_GLOW.out : TORCH_GLOW[inp.stance];
  const dt = Math.max(0, Math.min(0.1, inp.dt));
  if (s.heroId !== inp.heroId) {
    s.heroId = inp.heroId;
    s.glow = target;
    s.outTimer = 0;
    s.wasOut = inp.guttering;
    s.emberAcc = s.smokeAcc = 0;
  }
  if (inp.guttering && !s.wasOut) s.outTimer = TORCH_BURNOUT_SECS;
  if (!inp.guttering) s.outTimer = 0;
  s.wasOut = inp.guttering;
  const burning = s.outTimer > 0;
  const rate = s.glow < target ? 3.2 : burning ? 1.05 : 2.4;
  s.glow += (target - s.glow) * Math.min(1, dt * rate);
  s.outTimer = Math.max(0, s.outTimer - dt);

  const t = inp.time;
  const low = !inp.guttering && inp.fuel > 0 && inp.fuel <= inp.dimAt ? 1 - inp.fuel / inp.dimAt : 0;
  const burnP = burning ? 1 - s.outTimer / TORCH_BURNOUT_SECS : 0;
  let flicker = 0, sputter = 1;
  if (!inp.reducedMotion) {
    // three waves that never line up twice, and a slow wandering draught that swells and starves them: a flame, not a pulse
    const draught = 0.7 + 0.3 * Math.sin(t * 0.83 + 1.1) * Math.sin(t * 0.31) + 0.25 * Math.sin(t * 2.17 + Math.sin(t * 0.57) * 2.4);
    flicker = (Math.sin(t * 6.4) * 0.26 + Math.cos(t * 11.7) * 0.13 + Math.sin(t * 19.1 + 0.6) * 0.06 * (1 + low)) * draught * (1 + low * 1.6 + burnP * 2);
    // sputter: sharp dips where two incommensurate waves line up, deeper and more frequent as the oil runs out
    const gate = Math.max(0, Math.sin(t * 17.3) * Math.sin(t * 5.9 + 1.7));
    const depth = burning ? 0.35 + 0.55 * burnP : low * 0.45;
    sputter = Math.max(0.12, 1 - depth * Math.pow(gate, burning ? 0.6 : 1.4));
  }
  const dark = Math.max(0, Math.min(1, (0.4 - s.glow) / 0.35));

  let embers = 0, smoke = 0;
  if (!inp.reducedMotion) {
    const emberRate = burning ? 16 * (1 - burnP) + 2 : low > 0 ? 0.4 + 2.2 * low : 0;
    const smokeRate = burning ? 3 + 8 * burnP : inp.guttering ? 0.7 : 0;
    s.emberAcc += emberRate * dt;
    s.smokeAcc += smokeRate * dt;
    embers = Math.floor(s.emberAcc);
    smoke = Math.floor(s.smokeAcc);
    s.emberAcc -= embers;
    s.smokeAcc -= smoke;
  }
  return { glow: s.glow, flicker, sputter, dark, embers, smoke, visionFade: burning ? 0.7 : 1.6 };
}
