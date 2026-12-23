import { TileType, type DungeonFloor } from '../core/types';
import type { AccessibilityCueKind } from './types';

const CUE: Partial<Record<TileType, AccessibilityCueKind>> = {
  [TileType.DoorClosed]: 'door',
  [TileType.DoorLocked]: 'door',
  [TileType.StairsUp]: 'stairs_up',
  [TileType.StairsDown]: 'stairs_down',
  [TileType.TrapRevealed]: 'trap',
  [TileType.Lava]: 'lava',
};

/** #79: what the audio guide should sound: the nearest visible thing of each kind within `range` tiles, never a hidden trap. */
export function nearbyAudioCues(
  floor: Pick<DungeonFloor, 'width' | 'height' | 'tiles'>,
  hero: { x: number; y: number },
  pan: (x: number, y: number) => number,
  range = 4
): { kind: AccessibilityCueKind; pan: number; distance: number }[] {
  const near = new Map<AccessibilityCueKind, { kind: AccessibilityCueKind; pan: number; distance: number }>();
  for (let y = Math.max(0, hero.y - range); y <= Math.min(floor.height - 1, hero.y + range); y++) {
    for (let x = Math.max(0, hero.x - range); x <= Math.min(floor.width - 1, hero.x + range); x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t.visible || (x === hero.x && y === hero.y)) continue;
      const kind = CUE[t.type] ?? (t.fire > 0 ? 'hazard' : undefined);
      if (!kind) continue;
      const distance = Math.max(Math.abs(x - hero.x), Math.abs(y - hero.y));
      if (distance < (near.get(kind)?.distance ?? Infinity)) near.set(kind, { kind, pan: pan(x, y), distance });
    }
  }
  return [...near.values()];
}
