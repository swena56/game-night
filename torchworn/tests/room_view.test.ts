import { describe, expect, it } from 'vitest';
import { frameAll, roomPoints, type RoomFloor } from '../src/render/roomView';
import { MAX_ZOOM } from '../src/render/cameraSnapshot';

const PITCH = Math.atan2(21, 24);
/** Where a ground point lands in the picture: 0,0 is the middle and 1 an edge. */
function onScreen(p: { x: number; y: number }, at: { x: number; z: number; size: number }, yaw: number, aspect: number) {
  const dx = p.x - at.x, dz = p.y - at.z;
  const across = dx * Math.cos(yaw) - dz * Math.sin(yaw);
  const up = (-dx * Math.sin(yaw) - dz * Math.cos(yaw)) * Math.sin(PITCH);
  return { u: across / ((at.size * aspect) / 2), v: up / (at.size / 2) };
}

function room(w: number, h: number, over: Partial<RoomFloor> = {}): RoomFloor {
  const W = 60, H = 60;
  const tiles = Array.from({ length: W * H }, (_, i) => {
    const x = i % W, y = Math.floor(i / W), inside = x >= 10 && x < 10 + w && y >= 10 && y < 10 + h;
    return { roomId: inside ? 3 : -1, explored: inside, visible: inside };
  });
  return { width: W, height: H, tiles, enemies: [], ...over };
}

describe('the whole-room view', () => {
  it('holds every corner of the room, from any side and on any screen', () => {
    for (const [w, h] of [[7, 5], [14, 9], [5, 16]]) {
      const floor = room(w, h), hero = { x: 11, y: 11 };
      for (const aspect of [0.46, 1, 1.78]) {
        for (let yaw = 0; yaw < 6.3; yaw += Math.PI / 4) {
          const at = frameAll(roomPoints(floor, hero), hero, { yaw, pitch: PITCH, aspect, least: 6 });
          if (at.size >= MAX_ZOOM) continue; // too wide for one picture: the next test
          for (const p of [{ x: 10, y: 10 }, { x: 9 + w, y: 10 }, { x: 10, y: 9 + h }, { x: 9 + w, y: 9 + h }]) {
            const { u, v } = onScreen(p, at, yaw, aspect);
            expect(Math.max(Math.abs(u), Math.abs(v)), `${w}x${h} at ${aspect}, turned ${yaw.toFixed(2)}`).toBeLessThan(1);
          }
        }
      }
    }
  });

  it('keeps the hero in the picture when the room is too big for it', () => {
    const floor = room(45, 45), hero = { x: 11, y: 53 };
    const at = frameAll(roomPoints(floor, hero), hero, { yaw: 0.8, pitch: PITCH, aspect: 0.46, least: 6 });
    expect(at.size).toBe(MAX_ZOOM);
    const { u, v } = onScreen(hero, at, 0.8, 0.46);
    expect(Math.max(Math.abs(u), Math.abs(v))).toBeLessThan(0.8);
  });

  it('never comes closer than the player had it', () => {
    const floor = room(3, 3), hero = { x: 11, y: 11 };
    expect(frameAll(roomPoints(floor, hero), hero, { yaw: 0, pitch: PITCH, aspect: 1.6, least: 12 }).size).toBe(12);
  });

  it('shows only what the hero can see or has seen', () => {
    const floor = room(6, 6);
    const tiles = floor.tiles.map((t, i) => ({ ...t, visible: t.visible && i % 60 < 13, explored: t.explored && i % 60 < 14 }));
    const foe = { x: 15, y: 12, hp: 5 }, seen = { x: 12, y: 12, hp: 5, windup: { tiles: [{ x: 12, y: 13 }, { x: 20, y: 20 }] } }, dead = { x: 12, y: 11, hp: 0 };
    const pts = roomPoints({ ...floor, tiles, enemies: [foe, seen, dead] }, { x: 11, y: 11 });
    expect(Math.max(...pts.map((p) => p.x))).toBe(13);
    expect(pts).toContain(seen);
    expect(pts).not.toContain(foe);
    expect(pts).not.toContain(dead);
    // in a passage: what is in sight
    const hall = roomPoints({ ...floor, tiles: tiles.map((t) => ({ ...t, roomId: -1 })) }, { x: 11, y: 11 });
    expect(Math.max(...hall.map((p) => p.x))).toBe(12);
  });
});
