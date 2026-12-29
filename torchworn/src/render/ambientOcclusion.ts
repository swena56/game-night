import * as THREE from 'three';
import type { DungeonFloor } from '../core/types';
import { observeVisualTopology } from './visualTopology';

export interface WallOcclusion {
  width: number;
  height: number;
  data: Uint8Array;
  observed: Uint8Array;
  texture: THREE.DataTexture;
}

/** Four edge flags per tile, one small nearest-filtered texture for the whole floor. */
export function createWallOcclusion(width: number, height: number): WallOcclusion {
  const data = new Uint8Array(width * height * 4);
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return { width, height, data, observed: new Uint8Array(width * height), texture };
}

/** Return true only when a texture upload is needed. Channels are west, east, north, south. */
export function updateWallOcclusion(map: WallOcclusion, floor: DungeonFloor, topology?: Uint8Array): boolean {
  if (map.width !== floor.width || map.height !== floor.height || (topology && topology.length !== floor.tiles.length)) throw new Error('Wall occlusion dimensions do not match the floor');
  if (!topology) observeVisualTopology(floor, map.observed);
  const seen = topology ?? map.observed;
  let changed = false;
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;
  for (let y = 0; y < floor.height; y++) for (let x = 0; x < floor.width; x++) {
    const cell = floor.tiles[y * floor.width + x];
    const known = Boolean(cell?.visible || cell?.explored);
    for (let c = 0; c < 4; c++) {
      const nx = x + directions[c][0], ny = y + directions[c][1];
      const value = known && nx >= 0 && ny >= 0 && nx < floor.width && ny < floor.height && seen[ny * floor.width + nx] === 3 ? 255 : 0;
      const offset = (y * floor.width + x) * 4 + c;
      if (map.data[offset] !== value) { map.data[offset] = value; changed = true; }
    }
  }
  if (changed) map.texture.needsUpdate = true;
  return changed;
}
