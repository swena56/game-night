import * as THREE from 'three';
import type { DungeonFloor } from '../core/types';

/**
 * Darkness is three separate things:
 *
 *   light    who lights a surface: the hero's torch, wall sconces, lava, glowing feature tiles (the point lights, the
 *            torch/lava bakes; all masked by line of sight from their source so nothing shines through a wall)
 *   sight    which tiles this viewer sees right now (the sim's `visible`, its field of view)
 *   memory   which tiles this viewer has ever seen (the sim's `explored`)
 *
 * This module owns sight and memory as a smooth per-tile field. Every lit surface in the dungeon reads it in its
 * shader (pointLightOcclusion.ts): seen surfaces keep their lit colour, remembered ones fall back to a faint, cool,
 * desaturated version of their own albedo (so memory never depends on which lights are near), and unexplored ones
 * melt into the background. Walls, floors, props, decorations and actors all obey the same rule because they all
 * sample the same texel by their world position.
 *
 * Both channels ease toward their targets frame by frame, so visibility changes (a step, a door, a torch going out)
 * fade instead of snapping. Tiles at the edge of sight are only partly lit, so the boundary is a soft falloff.
 */
export interface VisionField {
  width: number;
  height: number;
  /** current, eased sight 0..1 */
  vis: Float32Array;
  /** current, eased memory 0..1 */
  mem: Float32Array;
  visTarget: Float32Array;
  memTarget: Float32Array;
  data: Uint8Array;
  texture: THREE.DataTexture;
  /** true once current == target everywhere (no upload needed) */
  settled: boolean;
}

/** How quickly tiles come into sight, leave it, and are first remembered (per second, linear). */
export const VISION_RATE = { reveal: 5, fade: 1.6, remember: 2.5 } as const;
/** Sight at the outermost seen ring of open floor, and one step inside it: the soft edge of the light. */
export const VISION_EDGE = [0.5, 0.82] as const;

export function createVisionField(width: number, height: number): VisionField {
  const n = width * height;
  const data = new Uint8Array(n * 4);
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return {
    width, height, data, texture, settled: true,
    vis: new Float32Array(n), mem: new Float32Array(n), visTarget: new Float32Array(n), memTarget: new Float32Array(n),
  };
}

type FieldFloor = Pick<DungeonFloor, 'width' | 'height' | 'tiles'>;

/**
 * Set where sight and memory should settle. `topology` is the viewer's own record of what is open (1) or opaque
 * (2, 3), 0 unknown: the soft edge is worked out from it, never from hidden terrain, so it reveals nothing.
 * `focus` tiles (the hero, visible foes, things to pick up) are always shown at full sight so darkness never hides
 * what the player must read to move, aim or interact. `instant` jumps straight to the targets (new floor, new viewer).
 */
export function setVisionTargets(field: VisionField, floor: FieldFloor, topology: Uint8Array, focus: readonly number[] = [], instant = false): void {
  const { width: w, height: h, visTarget, memTarget } = field;
  if (floor.width !== w || floor.height !== h || topology.length !== w * h) throw new Error('Vision field dimensions do not match the floor');
  const n = w * h;
  // 1) memory, and raw sight
  for (let i = 0; i < n; i++) {
    const cell = floor.tiles[i];
    memTarget[i] = cell?.explored ? 1 : 0;
    visTarget[i] = cell?.visible ? 1 : 0;
  }
  // 2) soft edge: open seen tiles touching unseen, non-opaque ground are the rim; one step in is the inner rim
  const open = (i: number) => topology[i] !== 2 && topology[i] !== 3;
  const rim = new Uint8Array(n); // 0 inside, 1 outer rim, 2 inner rim
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!visTarget[i] || !open(i)) continue;
    if ((x > 0 && !visTarget[i - 1] && open(i - 1)) || (x < w - 1 && !visTarget[i + 1] && open(i + 1)) ||
        (y > 0 && !visTarget[i - w] && open(i - w)) || (y < h - 1 && !visTarget[i + w] && open(i + w))) rim[i] = 1;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (rim[i] || !visTarget[i] || !open(i)) continue;
    if ((x > 0 && rim[i - 1] === 1) || (x < w - 1 && rim[i + 1] === 1) || (y > 0 && rim[i - w] === 1) || (y < h - 1 && rim[i + w] === 1)) rim[i] = 2;
  }
  for (let i = 0; i < n; i++) if (rim[i]) visTarget[i] = VISION_EDGE[rim[i] - 1];
  // 3) a seen wall is as bright as the brightest seen floor beside it, so walls never glow past the light's edge
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!visTarget[i] || open(i)) continue;
    let best = 0, any = false;
    const look = (j: number) => { if (visTarget[j] && open(j)) { any = true; best = Math.max(best, rim[j] ? VISION_EDGE[rim[j] - 1] : 1); } };
    if (x > 0) look(i - 1);
    if (x < w - 1) look(i + 1);
    if (y > 0) look(i - w);
    if (y < h - 1) look(i + w);
    if (any) visTarget[i] = best;
  }
  for (const i of focus) if (i >= 0 && i < n && floor.tiles[i]?.visible) visTarget[i] = 1;
  if (instant) {
    field.vis.set(visTarget);
    field.mem.set(memTarget);
    writeVisionTexels(field);
    field.settled = true;
    return;
  }
  field.settled = false;
}

/** Ease toward the targets; returns true when the texture changed. `rates` lets a dying torch fade slower. */
export function stepVisionField(field: VisionField, dt: number, fade: number = VISION_RATE.fade): boolean {
  if (field.settled) return false;
  const { vis, mem, visTarget, memTarget } = field;
  const up = VISION_RATE.reveal * dt, down = fade * dt, learn = VISION_RATE.remember * dt;
  let moving = false;
  for (let i = 0; i < vis.length; i++) {
    const tv = visTarget[i];
    let v = vis[i];
    if (v !== tv) {
      v = v < tv ? Math.min(tv, v + up) : Math.max(tv, v - down);
      vis[i] = v;
      if (v !== tv) moving = true;
    }
    const tm = memTarget[i];
    let m = mem[i];
    if (m !== tm) {
      // forgetting only happens on a new floor or viewer, which resets instantly; learning fades in from the dark
      m = m < tm ? Math.min(tm, m + learn) : tm;
      mem[i] = m;
      if (m !== tm) moving = true;
    }
  }
  writeVisionTexels(field);
  field.settled = !moving;
  return true;
}

function writeVisionTexels(field: VisionField): void {
  const { vis, mem, data } = field;
  for (let i = 0; i < vis.length; i++) {
    const o = i * 4;
    data[o] = Math.round(vis[i] * 255);
    data[o + 1] = Math.round(mem[i] * 255);
  }
  field.texture.needsUpdate = true;
}

/** The look of remembered stone: faint, cool and nearly colourless (per region via `lift`). */
export function memoryTint(lift: number, out = new THREE.Vector3()): THREE.Vector3 {
  const level = 0.2 * lift;
  return out.set(0.78 * level, 0.88 * level, 1.06 * level);
}

/** Sight for one tile as the shader sees it (tests/debugging). */
export function readVision(field: VisionField, idx: number): { vis: number; mem: number } {
  return { vis: field.vis[idx], mem: field.mem[idx] };
}
