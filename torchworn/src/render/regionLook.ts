/**
 * How each region's stone looks to the renderer, in one table, and how one region's stone turns into the next at the
 * border between them. What a region is made of in play is core/biomes.ts.
 */
import type { DungeonFloor, RegionId } from '../core/types';

export interface RegionLook {
  floorRough: number; floorMetal: number; wallRough: number; wallMetal: number; capColor: number; capMetal: number;
  wallVeins: boolean; floorVeins: boolean; memoryLift?: number; hemi?: number;
  /** Cool light along the edges of things. */
  rim: number;
  /** The colour its stone leans to, used to stain the last rooms before it and the first rooms after. */
  stain: [number, number, number];
}

export const REGION_LOOK: Record<RegionId, RegionLook> = {
  sewers: { floorRough: 0.72, floorMetal: 0.04, wallRough: 0.84, wallMetal: 0.02, capColor: 0x62707d, capMetal: 0, wallVeins: false, floorVeins: false, rim: 0x8e9cab, stain: [0.8, 1.04, 0.95] },
  prison: { floorRough: 0.84, floorMetal: 0.02, wallRough: 0.85, wallMetal: 0.06, capColor: 0x596575, capMetal: 0, wallVeins: false, floorVeins: false, rim: 0x8f9aa8, stain: [0.86, 0.94, 1.12] },
  caves: { floorRough: 0.82, floorMetal: 0.02, wallRough: 0.78, wallMetal: 0.04, capColor: 0x6b6478, capMetal: 0, wallVeins: true, floorVeins: false, rim: 0x8aa4b4, stain: [0.95, 0.88, 1.2] },
  metropolis: { floorRough: 0.70, floorMetal: 0.08, wallRough: 0.76, wallMetal: 0.12, capColor: 0xc9a24a, capMetal: 0.55, wallVeins: false, floorVeins: false, rim: 0xa3acbc, stain: [1.2, 1.04, 0.74] },
  // basalt is darker than other regions' stone: remembered tiles and the cool fill are lifted so explored halls
  // still read with a guttering torch, without touching how bright lit stone looks
  halls: { floorRough: 0.86, floorMetal: 0.02, wallRough: 0.9, wallMetal: 0.02, capColor: 0x4a4442, capMetal: 0, wallVeins: false, floorVeins: false, memoryLift: 1.6, hemi: 1.1, rim: 0x8e9ab0, stain: [1.14, 0.78, 0.66] },
};

const ORDER: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];
/** How far from the stairs the other region's stone shows. */
export const STAIN_REACH = 15;

/**
 * How far each tile's stone has turned toward the neighbouring region: strongest at the stairs that lead there, on the
 * floor above the warden and the first floor past it. Null on every other floor.
 */
export function borderStain(floor: DungeonFloor): { at: (x: number, y: number) => number; stain: [number, number, number] } | null {
  const here = ORDER.indexOf(floor.region);
  const down = floor.depth % 5 === 4 && here < ORDER.length - 1;
  const up = floor.depth % 5 === 1 && floor.depth > 1 && here > 0;
  if (floor.plainSenses || (!down && !up)) return null;
  const from = down ? floor.exit : floor.entrance;
  const most = down ? 0.85 : 0.65;
  return {
    stain: REGION_LOOK[ORDER[here + (down ? 1 : -1)]].stain,
    at: (x, y) => {
      const k = 1 - Math.hypot(x - from.x, y - from.y) / STAIN_REACH;
      if (k <= 0) return 0;
      // patchy, not a gradient: some stones went first
      const h = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;
      return most * Math.min(1, k * (0.75 + h / 160));
    },
  };
}
