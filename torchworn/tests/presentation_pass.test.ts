import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { collapsedRows, foldRepeats, offerRows } from '../src/ui/logView';
import { composeLean } from '../src/render/cameraComposition';
import { moodFor, moodPose } from '../src/render/combatAnim';
import { assignRoomThemes, buildRoomThemes, type RoomTheme } from '../src/render/roomThemes';
import { animateProjectile, createProjectileMesh, decorateProjectile, trailRecipe } from '../src/render/projectileFx';
import { generateSewerFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { TileType, type LogEntry } from '../src/core/types';

const line = (id: number, text: string, tone: LogEntry['tone'] = 'info'): LogEntry => ({ id, turn: id, text, tone });

describe('event feed (ui/logView.ts)', () => {
  it('folds repeated lines into one row with a count', () => {
    const rows = foldRepeats([line(1, 'You hit the rat.', 'combat'), line(2, 'You hit the rat.', 'combat'), line(3, 'The rat dies.', 'positive')]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ text: 'You hit the rat.', count: 2, id: 2 });
  });
  it('collapsed feed keeps the newest line and the important ones, in time order, never more than the slots', () => {
    const log = [
      line(1, 'You are poisoned!', 'danger'),
      line(2, 'You hit the rat for 3.', 'combat'),
      line(3, '[DEBUG] Spawned a rat.', 'system'),
      line(4, 'You hit the rat for 2.', 'combat'),
      line(5, 'You search the walls.', 'info'),
      line(6, 'The rat bites you for 1.', 'combat'),
    ];
    const rows = collapsedRows(log, 3);
    expect(rows).toHaveLength(3);
    expect(rows[rows.length - 1].id).toBe(6);
    expect(rows.map((r) => r.id)).toContain(1);
    expect(rows.map((r) => r.text)).not.toContain('[DEBUG] Spawned a rat.');
    const ids = rows.map((r) => r.id);
    expect([...ids].sort((a, b) => a - b)).toEqual(ids);
  });
  it('a short log comes back whole', () => {
    expect(collapsedRows([line(1, 'a'), line(2, 'b')], 3).map((r) => r.text)).toEqual(['a', 'b']);
  });
  it('a bargain stays readable with whatever follows it, and only while it is news', () => {
    const offer = line(5, 'Black Hearth: 90 oil. Feed it? (Bump again to accept, or walk away.)');
    expect(offerRows([line(4, 'a'), offer])!.map((r) => r.id)).toEqual([5]);
    expect(offerRows([line(4, 'a'), offer, line(6, 'Loose bars stand in the wall here.')])!.map((r) => r.id)).toEqual([5, 6]);
    expect(offerRows([offer, line(7, 'A rat bites you.', 'combat')])).toBeUndefined();
    expect(offerRows([])).toBeUndefined();
  });
});

function openFloor(w: number, h: number) {
  return { width: w, height: h, tiles: Array.from({ length: w * h }, () => ({ visible: true, type: TileType.Floor as number })) };
}
const SOLID = new Set<number>([TileType.Wall, TileType.DoorSecret, TileType.Chasm]);

describe('camera composition (render/cameraComposition.ts)', () => {
  it('leans halfway toward nearby awake foes', () => {
    const lean = composeLean({ hero: { x: 10, y: 10 }, floor: openFloor(30, 30), foes: [{ x: 14, y: 10, hp: 5, aiState: 'hunting' }], maxLean: 5, solid: SOLID });
    expect(lean).toEqual({ x: 2, z: 0 });
  });
  it('ignores sleeping foes, allies, the dead and foes out of sight', () => {
    const floor = openFloor(30, 30);
    floor.tiles[15 * 30 + 18].visible = false; // the hunting foe below, shifted by (5,5)
    const foes = [
      { x: 14, y: 10, hp: 5, aiState: 'sleeping' },
      { x: 10, y: 14, hp: 5, isAlly: true },
      { x: 6, y: 10, hp: 0 },
      { x: 13, y: 10, hp: 5, aiState: 'hunting' },
    ];
    // room centre = hero in an open square floor: no lean at all
    const lean = composeLean({ hero: { x: 15, y: 15 }, floor, foes: foes.map((f) => ({ ...f, x: f.x + 5, y: f.y + 5 })), maxLean: 5, solid: SOLID });
    expect(Math.hypot(lean.x, lean.z)).toBeLessThan(0.6);
  });
  it('at a room edge it leans toward the room, and never past the cap', () => {
    const floor = openFloor(30, 30);
    for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) if (y > 12) floor.tiles[y * 30 + x].type = TileType.Wall;
    const lean = composeLean({ hero: { x: 10, y: 12 }, floor, foes: [], maxLean: 1, solid: SOLID });
    expect(lean.z).toBeLessThan(0);
    expect(Math.hypot(lean.x, lean.z)).toBeLessThanOrEqual(1.0001);
  });
});

describe('foe moods (render/combatAnim.ts)', () => {
  it('reads the mood from authoritative state', () => {
    expect(moodFor({ hp: 10, maxHp: 10, aiState: 'sleeping' })).toBe('sleeping');
    expect(moodFor({ hp: 10, maxHp: 10, aiState: 'fleeing' })).toBe('fleeing');
    expect(moodFor({ hp: 2, maxHp: 10, aiState: 'hunting' })).toBe('hurt');
    expect(moodFor({ hp: 10, maxHp: 10, aiState: 'hunting' })).toBe('hunting');
    expect(moodFor({ hp: 2, maxHp: 10, aiState: 'hunting', isAlly: true })).toBe('calm');
  });
  it('fleeing leans away, hunting and hurt lean in, calm stands still', () => {
    expect(moodPose('fleeing').lean).toBeLessThan(0);
    expect(moodPose('hunting').lean).toBeGreaterThan(0);
    expect(moodPose('hurt').breathRate).toBeGreaterThan(moodPose('calm').breathRate);
    expect(moodPose(undefined)).toEqual({ lean: 0, crouch: 0, breathRate: 1, breathAmp: 1 });
  });
});

describe('room purposes: abandoned camps and ritual chambers (render/roomThemes.ts)', () => {
  const wallsOf = (floor: ReturnType<typeof generateSewerFloor>) => {
    const walls: { x: number; y: number; h: number }[] = [];
    for (let y = 0; y < floor.height; y++) for (let x = 0; x < floor.width; x++) {
      const t = floor.tiles[y * floor.width + x].type;
      if (t === TileType.Wall || t === TileType.DoorSecret) walls.push({ x, y, h: 1.1 });
    }
    return walls;
  };
  it('both new themes turn up across seeds and regions, deterministically', () => {
    const seen = new Set<RoomTheme>();
    for (let s = 0; s < 30; s++) {
      for (const depth of [2, 8, 13, 18, 23]) {
        let id = 0;
        const f = generateSewerFloor(depth, hashSeed(`PRES-${s}`), 'normal', () => `e${id++}`);
        const a = assignRoomThemes(f);
        const b = assignRoomThemes(f);
        expect([...a.entries()]).toEqual([...b.entries()]);
        for (const t of a.values()) seen.add(t);
      }
    }
    expect(seen.has('camp')).toBe(true);
    expect(seen.has('ritual')).toBe(true);
  }, 60000);
  it('dresses a forced camp and ritual room with props', () => {
    let id = 0;
    const f = generateSewerFloor(3, hashSeed('PRES-FORCE'), 'normal', () => `e${id++}`);
    const room = f.rooms.find((r) => r.kind === 'standard' && r.w >= 5 && r.h >= 5) ?? f.rooms.find((r) => r.kind === 'standard')!;
    for (const theme of ['camp', 'ritual'] as RoomTheme[]) {
      const built = buildRoomThemes(f, wallsOf(f), new Map([[room.id, theme]]));
      const n = built.insts.reduce((s, i) => s + i.items.length, 0);
      expect(n).toBeGreaterThan(0);
    }
  });
});

describe('spell projectiles (render/projectileFx.ts)', () => {
  it('each school gets a halo (and its own shape) without a canvas, and animates without throwing', () => {
    for (const style of ['fire', 'frost', 'magic', 'lightning', 'corruption'] as const) {
      const m = createProjectileMesh(0x88aaff, style);
      decorateProjectile(m, 0x88aaff, style, null);
      expect(m.getObjectByName('halo')).toBeTruthy();
      expect(() => animateProjectile(m, style, 1.2, false)).not.toThrow();
      const r = trailRecipe(style, 0x88aaff);
      expect(r.every).toBeGreaterThan(0);
    }
    const magic = createProjectileMesh(0x88aaff, 'magic');
    decorateProjectile(magic, 0x88aaff, 'magic', null);
    expect(magic.children.filter((c) => c.name === 'mote')).toHaveLength(3);
  });
  it('arrows and bolts stay plain', () => {
    const m = createProjectileMesh(0xffffff, 'arrow');
    decorateProjectile(m, 0xffffff, 'arrow', null);
    expect(m.children).toHaveLength(0);
    expect(m).toBeInstanceOf(THREE.Mesh);
  });
});
