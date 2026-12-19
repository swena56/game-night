import { isOpaque, shadowcastTiles } from '../core/fov';
import type { DungeonFloor, TileCell } from '../core/types';

/** Unknown cells block visual light independently of their hidden terrain type. */
export function blocksVisualLight(cell: TileCell): boolean {
  return !cell.visible || isOpaque(cell.type);
}

/** Shared heat signal keeps the flame silhouette and its pooled illumination in step. */
export function torchHeat(time: number, phase: number, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  return Math.sin(time * 9 + phase) * 0.5 + Math.cos(time * 15.3 + phase * 1.3) * 0.24 -
    Math.max(0, Math.sin(time * 0.9 + phase * 0.7) - 0.92) * 9;
}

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
