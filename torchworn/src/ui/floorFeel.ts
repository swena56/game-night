import { TileType } from '../core/types';
import { GameEngine } from '../core/engine';
import type { FootSurface } from '../audio/sound';

/** The first line under the arrival caption, per region (only floor 1 shows it today; the rest are ready). */
export const ARRIVAL_LINES: Record<string, string> = {
  sewers: 'Water moves somewhere below. Your torch is the only warm thing down here.',
  prison: 'Old chains, old locks. Something still keeps the keys.',
  caves: 'The stone sweats and glitters. The walls are closer than they look.',
  metropolis: 'Gilded halls, long abandoned, still guarded.',
  halls: 'The heat rises from below. Even the dark smoulders here.',
};

/** Which footstep a tile makes (#2588 item 9): water, grass, metal in the Gilded Underhold, else stone. */
export function footSurface(eng: GameEngine, t: TileType | undefined): FootSurface {
  if (t === TileType.Water) return 'water';
  if (t === TileType.Grass || t === TileType.HighGrass) return 'grass';
  // planks: bridges and door sills; grit: embers and the caverns' loose floor
  if (t === TileType.CollapsingBridge || t === TileType.DoorOpen) return 'wood';
  if (t === TileType.Embers) return 'gravel';
  const region = eng.getFloor().region;
  if (region === 'metropolis') return 'metal';
  if (region === 'caves') return 'gravel';
  return 'stone';
}
