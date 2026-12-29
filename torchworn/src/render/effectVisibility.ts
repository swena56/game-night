import { bresenhamLine } from '../core/fov';
import type { DungeonFloor, SimEvent } from '../core/types';

type VisibleFloor = Pick<DungeonFloor, 'width' | 'height' | 'tiles'>;
/** Presentation must not infer hidden positions from authoritative events. */
export function visibleEffectTile(floor: VisibleFloor, x: number, y: number): boolean {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= floor.width || y >= floor.height) return false;
  return floor.tiles[y * floor.width + x]?.visible === true;
}
/** Require every tile touched by a circular effect footprint to be visible. Coordinates are tile-centered. */
export function visibleEffectFootprint(floor: VisibleFloor, x: number, y: number, radius: number): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius) || radius < 0 || radius > Math.max(floor.width, floor.height)) return false;
  const minX = Math.ceil(x - radius - 0.5), maxX = Math.floor(x + radius + 0.5);
  const minY = Math.ceil(y - radius - 0.5), maxY = Math.floor(y + radius + 0.5);
  for (let ty = minY; ty <= maxY; ty++) for (let tx = minX; tx <= maxX; tx++) {
    const dx = Math.max(0, Math.abs(x - tx) - 0.5), dy = Math.max(0, Math.abs(y - ty) - 0.5);
    if (dx * dx + dy * dy <= radius * radius && !visibleEffectTile(floor, tx, ty)) return false;
  }
  return true;
}
export function visibleEffectPath(floor: VisibleFloor, fromX: number, fromY: number, toX: number, toY: number): boolean {
  // a drawn shot starts at the shooter's hand, between tiles: unrounded, no tile matched and every shot vanished (#2780)
  const [x0, y0, x1, y1] = [fromX, fromY, toX, toY].map(Math.round);
  if (!visibleEffectTile(floor, x0, y0) || !visibleEffectTile(floor, x1, y1)) return false;
  return bresenhamLine(x0, y0, x1, y1).every(({ x, y }) => visibleEffectTile(floor, x, y));
}
/** Non-positional events still reach the renderer; paths are omitted if any traversed tile is hidden. */
export function visibleEffectEvent(floor: VisibleFloor, ev: SimEvent): boolean {
  switch (ev.type) {
    case 'projectile': case 'zap_fx': case 'barrel_rolled':
      return visibleEffectPath(floor, ev.fromX, ev.fromY, ev.toX, ev.toY);
    case 'lightning_arc':
      return ev.points.every((p, i) => visibleEffectTile(floor, p.x, p.y) && (i === 0 || visibleEffectPath(floor, ev.points[i - 1].x, ev.points[i - 1].y, p.x, p.y)));
    case 'attack': case 'kick': case 'damage': case 'heal': case 'death': case 'status_applied':
    case 'boss_telegraph': case 'boss_awake': case 'boss_phase': case 'boss_warded': case 'boss_ward_broken': case 'enemy_alert': case 'explosion':
    case 'door_toggled': case 'ice_changed': case 'chest_opened': case 'gesture': case 'brewed': case 'trap_triggered': case 'item_pickup':
    case 'item_upgraded': case 'gear_trigger': case 'combo_assist': case 'level_up': case 'search_pulse': case 'sconce_lit':
    case 'hollow_stir': case 'spectral_read': case 'sign_read': case 'strange_used': case 'way_sensed': case 'way_opened': case 'meeting_answered': case 'echo': case 'echo_replay':
      return visibleEffectTile(floor, ev.x, ev.y);
    case 'region_fx': // a falling gate and a bell are heard wherever they are
      return ev.kind === 'gate_down' || ev.kind === 'gate_broken' || ev.kind === 'watcher' || visibleEffectTile(floor, ev.x, ev.y);
    case 'psyche':
      return ev.cue === 'silhouette' || ev.cue === 'shadow' ? visibleEffectTile(floor, ev.x, ev.y) : true;
    default: return true;
  }
}
