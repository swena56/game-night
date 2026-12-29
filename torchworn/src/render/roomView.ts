/**
 * The whole room in one picture (roadmap TW-104): which points have to be in it, and where the camera stands to show
 * them. Nothing the hero can't see goes in, so the view gives no more away than walking the camera there would.
 */
import { MAX_ZOOM } from './cameraSnapshot';

interface Spot { x: number; y: number }
interface Cell { roomId?: number; explored: boolean; visible: boolean }
interface Foe extends Spot { hp: number; isAlly?: boolean; windup?: { tiles: readonly Spot[] } | null }
export interface RoomFloor { width: number; height: number; tiles: readonly Cell[]; enemies: readonly Foe[] }

export const roomAt = (floor: RoomFloor, at: Spot): number => floor.tiles[at.y * floor.width + at.x]?.roomId ?? -1;

/** What the picture must hold: the hero, the room as far as it is known (in a passage, what is in sight), foes and marked tiles. */
export function roomPoints(floor: RoomFloor, hero: Spot): Spot[] {
  const room = roomAt(floor, hero);
  const seen = (p: Spot) => Boolean(floor.tiles[p.y * floor.width + p.x]?.visible);
  const out: Spot[] = [{ x: hero.x, y: hero.y }];
  floor.tiles.forEach((t, i) => {
    if (room >= 0 ? t.explored && t.roomId === room : t.visible) out.push({ x: i % floor.width, y: Math.floor(i / floor.width) });
  });
  for (const e of floor.enemies) {
    if (e.hp <= 0 || !seen(e)) continue;
    out.push(e);
    if (!e.isAlly) for (const m of e.windup?.tiles ?? []) if (seen(m)) out.push(m);
  }
  return out;
}

export interface Framing { x: number; z: number; /** World units from the top of the picture to the bottom. */ size: number }

/**
 * Stand the camera so every point shows. `usable` is the share of the height that the bars above and below leave free.
 * Never closer than `least`. Too big a room for one picture is shown as wide as the camera goes, with the hero in it.
 */
export function frameAll(points: readonly Spot[], hero: Spot, cam: { yaw: number; pitch: number; aspect: number; usable?: number; least: number }): Framing {
  const cos = Math.cos(cam.yaw), sin = Math.sin(cam.yaw), rise = Math.max(0.2, Math.sin(cam.pitch));
  // across the picture, and up it: the ground is foreshortened by the tilt
  const across = (p: Spot) => p.x * cos - p.y * sin;
  const up = (p: Spot) => (-p.x * sin - p.y * cos) * rise;
  let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
  for (const p of points) {
    left = Math.min(left, across(p)); right = Math.max(right, across(p));
    low = Math.min(low, up(p)); high = Math.max(high, up(p));
  }
  const edge = 1.1; // a tile's own half, and a little air
  const head = 1.4 * Math.cos(cam.pitch); // whoever stands at the far side has a head
  left -= edge; right += edge; low -= edge * rise; high += edge * rise + head;
  const usable = Math.min(1, Math.max(0.4, cam.usable ?? 1));
  const size = Math.min(MAX_ZOOM, Math.max(cam.least, (high - low) / usable, (right - left) / Math.max(0.2, cam.aspect)));
  // the hero stays well inside a picture that can't hold everything
  const hold = (mid: number, at: number, half: number) => Math.min(at + half, Math.max(at - half, mid));
  const u = hold((left + right) / 2, across(hero), (size * cam.aspect) / 2 * 0.75);
  const v = hold((low + high) / 2, up(hero), (size * usable) / 2 * 0.75) / rise;
  return { x: u * cos - v * sin, z: -u * sin - v * cos, size };
}
