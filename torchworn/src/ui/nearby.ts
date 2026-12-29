/**
 * What walking into a tile, or pressing Enter beside one, does with the thing standing there. Things the rules already
 * answer when bumped (chests, sconces, shelves, carvings, locked doors…) are left to them; this adds the ones that open a
 * window, and finds the nearest thing worth reaching for.
 */
import { getTile } from '../core/fov';
import { diagonalBlocked } from '../core/pathfinding';
import { merchantSpot } from '../core/merchantSpot';
import { TileType, type DungeonFloor } from '../core/types';

export type NearWindow = 'alchemy' | 'quest' | 'shrine' | 'shop' | 'meeting';

type At = { x: number; y: number };

/** The window that belongs to whatever stands on a tile, or null. */
export function windowAt(floor: DungeonFloor, x: number, y: number, trading: boolean): NearWindow | null {
  if (floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)) return null;
  const here = (o: At | null | undefined) => !!o && o.x === x && o.y === y;
  if (getTile(floor, x, y)?.type === TileType.AlchemyPot) return 'alchemy';
  if (here(floor.questNpc) && !floor.questNpc?.rewardClaimed) return 'quest';
  if (floor.meeting && !floor.meeting.done && here(floor.meeting)) return 'meeting';
  if (floor.shrines?.some((s) => !s.used && here(s))) return 'shrine';
  if (trading && !floor.merchant?.closed && (floor.shopItems.some(here) || floor.rooms.some((r) => r.kind === 'shop' && here(merchantSpot(floor, r))))) return 'shop';
  return null;
}

/**
 * The window a tap on a tile asks for, or null when the tap is an ordinary step or blow. Shops keep their own way in, and
 * nothing the hero has not seen is given away. On the hero's own tile a tap still takes what lies there.
 */
export function tapWindow(floor: DungeonFloor, x: number, y: number, hero: At): Exclude<NearWindow, 'shop'> | null {
  if (!getTile(floor, x, y)?.explored) return null;
  if (hero.x === x && hero.y === y && floor.groundItems.some((g) => g.x === x && g.y === y)) return null;
  const kind = windowAt(floor, x, y, false);
  return kind === 'shop' ? null : kind;
}

/** The step toward the most useful thing beside the hero, or null. Only what the player can already see is offered. */
export function reachFor(floor: DungeonFloor, hero: At): { dx: number; dy: number } | null {
  const near = (o: At) => Math.max(Math.abs(o.x - hero.x), Math.abs(o.y - hero.y)) === 1;
  const open = (o: At) =>
    near(o) && !!getTile(floor, o.x, o.y)?.visible &&
    !floor.enemies.some((e) => e.hp > 0 && e.x === o.x && e.y === o.y) &&
    !diagonalBlocked(floor, hero.x, hero.y, o.x - hero.x, o.y - hero.y);
  // set into a wall: used from the one tile in front of it
  const faced = (o: At & { fx: number; fy: number }) => o.fx === hero.x && o.fy === hero.y;
  const tiles = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ x: hero.x + dx, y: hero.y + dy })));
  const tile = (...types: TileType[]) => tiles.filter((t) => types.includes(getTile(floor, t.x, t.y)?.type as TileType)).find(open);
  const m = floor.inscription;
  const v = floor.veiled;
  const st = floor.strange;
  const w = floor.wayside;
  const found: (At | null | undefined | false)[] = [
    floor.chests.find((c) => !c.opened && open(c)),
    floor.explorer?.state === 'waiting' && open(floor.explorer) && floor.explorer,
    floor.campfires?.find((c) => c.npc && !c.npc.traded && open(c)),
    floor.stations?.find((s) => !s.used && open(s)),
    m?.seen && !m.read && faced(m) && m,
    v?.seen && !v.used && faced(v) && v,
    floor.ways?.find((q) => q.seen && !q.open && faced(q)),
    w && !w.used && faced(w) && w,
    st?.found && !st.done && open(st) && st,
    floor.sconces?.find((s) => !s.lit && faced(s)),
    tile(TileType.DoorLocked, TileType.VaultGate),
    tile(TileType.LeverOff),
    floor.groundItems.find((g) => !g.cached && open(g)),
    tile(TileType.Bookshelf),
  ];
  const at = found.find(Boolean) as At | undefined;
  return at ? { dx: at.x - hero.x, dy: at.y - hero.y } : null;
}
