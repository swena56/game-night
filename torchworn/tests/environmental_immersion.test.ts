import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import * as THREE from 'three';
import { generateSewerFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { TileType, type RegionId } from '../src/core/types';
import { assignRoomThemes, buildRoomThemes, type RoomTheme } from '../src/render/roomThemes';
import { storyTiles } from '../src/core/worldPlaces';
import { DungeonAudio } from '../src/audio/sound';
import { playEventSound } from '../src/audio/eventSounds';

function wallsOf(floor: ReturnType<typeof generateSewerFloor>) {
  const walls: { x: number; y: number; h: number }[] = [];
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) {
      const t = floor.tiles[y * floor.width + x].type;
      if (t === TileType.Wall || t === TileType.DoorSecret) walls.push({ x, y, h: 1.1 });
    }
  }
  return walls;
}

const DOORS = new Set([TileType.DoorClosed, TileType.DoorOpen, TileType.DoorLocked, TileType.BossExitLocked, TileType.SealedDoor, TileType.VaultGate]);
const depths: Record<RegionId, number> = { sewers: 2, prison: 7, caves: 12, metropolis: 17, halls: 22 };

/**
 * Props that crowd a doorway. Wall props keep clear of a door on every side, diagonals included. Storytelling scenes may
 * stand beside a door (a barricade does so on purpose) but never on it or straight in front of it (worldPlaces.ts).
 * Landmarks place their own bodies under that same rule, and the rest of a landmark is walkable greenery.
 */
function crowdedDoors(floor: ReturnType<typeof generateSewerFloor>, build: ReturnType<typeof buildRoomThemes>): string[] {
  const W = floor.width;
  const story = new Set((floor.stories ?? []).flatMap((s) => [...storyTiles(s, W)]));
  // a strange room is laid out by the same rule
  for (const p of floor.strange?.props ?? []) story.add(Math.round(p.y) * W + Math.round(p.x));
  const bad = new Set<string>();
  for (const d of build.insts) {
    if (d.inst.name === 'theme:cracks') continue;
    for (const it of d.items) {
      const x = it.idx % W;
      const y = Math.floor(it.idx / W);
      const lm = floor.landmark;
      if (lm && x >= lm.x && x < lm.x + lm.w && y >= lm.y && y < lm.y + lm.h) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (story.has(it.idx) && dx !== 0 && dy !== 0) continue;
        const n = floor.tiles[(y + dy) * W + x + dx];
        if (n && DOORS.has(n.type)) bad.add(`${d.inst.name} at ${x},${y}`);
      }
    }
  }
  return [...bad];
}

describe('room purposes (storerooms, flooded chambers, shrines, guard posts, collapsed halls, burial chambers, cells)', () => {
  for (const [region, depth] of Object.entries(depths) as [RegionId, number][]) {
    it(`gives ${region} rooms a purpose, the same one for every player, and dresses them without touching play`, () => {
      let id = 0;
      const floor = generateSewerFloor(depth, hashSeed(`THEMES-${region}`), 'normal', () => `e${id++}`);
      const before = JSON.stringify(floor.tiles.map((t) => t.type));
      const walls = wallsOf(floor);
      const a = buildRoomThemes(floor, walls);
      const b = buildRoomThemes(floor, walls);
      // deterministic from the floor: co-op players see one dungeon
      expect([...a.themes]).toEqual([...b.themes]);
      expect(a.insts.map((d) => d.items.length)).toEqual(b.insts.map((d) => d.items.length));
      // cosmetic only: the map is unchanged
      expect(JSON.stringify(floor.tiles.map((t) => t.type))).toBe(before);

      const W = floor.width;
      for (const d of a.insts) {
        expect(d.inst.count).toBe(d.items.length);
        for (const it of d.items) {
          const t = floor.tiles[it.idx].type;
          expect(t === TileType.Wall || t === TileType.Void).toBe(false);
        }
      }
      expect(crowdedDoors(floor, a)).toEqual([]);
      // the stairs tiles carry no themed furniture
      for (const p of [floor.entrance, floor.exit]) {
        const idx = p.y * W + p.x;
        for (const d of a.insts) {
          if (d.inst.name === 'theme:cracks') continue;
          expect(d.items.some((it) => it.idx === idx)).toBe(false);
        }
      }
      // emitters and lights belong to tiles the renderer can gate on visibility
      for (const e of [...a.emitters, ...a.glows]) expect(floor.tiles[e.idx]).toBeTruthy();
    });
  }

  it('never crowds a doorway, over many floors', async () => {
    const bad: string[] = [];
    let scenes = 0;
    for (const [region, depth] of Object.entries(depths) as [RegionId, number][]) {
      for (let s = 0; s < 120; s++) {
        if (s % 10 === 0) await breathe();
        let id = 0;
        const floor = generateSewerFloor(depth, hashSeed(`SW-${region}-${s}`), 'normal', () => `e${id++}`);
        scenes += floor.stories?.length ?? 0;
        for (const b of crowdedDoors(floor, buildRoomThemes(floor, wallsOf(floor)))) bad.push(`${region} ${s}: ${b}`);
      }
    }
    console.log('scenes placed', scenes);
    expect(bad).toEqual([]);
  }, 60_000);

  it('leans each region toward its own kind of room', () => {
    const count = (region: RegionId): Record<string, number> => {
      const tally: Record<string, number> = {};
      for (let s = 0; s < 12; s++) {
        let id = 0;
        const floor = generateSewerFloor(depths[region], hashSeed(`LEAN-${region}-${s}`), 'normal', () => `e${id++}`);
        for (const t of assignRoomThemes(floor).values()) tally[t] = (tally[t] ?? 0) + 1;
      }
      return tally;
    };
    const share = (t: Record<string, number>, keys: RoomTheme[]) => keys.reduce((a, k) => a + (t[k] ?? 0), 0) / Object.values(t).reduce((a, b) => a + b, 0);
    const gaol = count('prison');
    const sanctum = count('halls');
    expect((gaol.cells ?? 0) + (gaol.guardpost ?? 0)).toBeGreaterThan(gaol.burial ?? 0);
    expect(share(sanctum, ['burial', 'shrine', 'collapsed'])).toBeGreaterThan(share(gaol, ['burial', 'shrine', 'collapsed']));
    expect(gaol.flooded ?? 0).toBeLessThan(count('sewers').flooded ?? 0);
  });

  it('builds every theme kit with lights and life where they belong', () => {
    let id = 0;
    const floor = generateSewerFloor(3, hashSeed('THEMES-kits'), 'normal', () => `e${id++}`);
    const themes: RoomTheme[] = ['storage', 'flooded', 'shrine', 'guardpost', 'collapsed', 'burial', 'cells'];
    const force = new Map(floor.rooms.map((r, i) => [r.id, themes[i % themes.length]] as [number, RoomTheme]));
    const built = buildRoomThemes(floor, wallsOf(floor), force);
    const shrineRooms = floor.rooms.filter((r) => force.get(r.id) === 'shrine' && r.kind !== 'entrance');
    if (shrineRooms.length) expect(built.emitters.some((e) => e.kind === 'magic')).toBe(true);
    if ([...force.values()].includes('collapsed')) expect(built.emitters.some((e) => e.kind === 'dust')).toBe(true);
    expect(built.glows.length).toBeGreaterThan(0);
    // one draw call per geometry + material class, not per prop
    expect(built.insts.length).toBeLessThan(30);
    for (const d of built.insts) expect(d.inst).toBeInstanceOf(THREE.InstancedMesh);
  });

  it('assigns non-plain themes to special rooms (shop, alchemy, library, garden, exit, puzzle_vault, boss)', () => {
    let id = 0;
    const floor = generateSewerFloor(5, hashSeed('THEMES-special'), 'normal', () => `e${id++}`);
    const specialKinds = ['shop', 'alchemy', 'library', 'garden', 'exit', 'puzzle_vault', 'boss'] as const;
    floor.rooms = specialKinds.map((kind, i) => ({
      id: i,
      x: 2 + i * 4,
      y: 2,
      w: 4,
      h: 4,
      kind,
    }));
    const themes = assignRoomThemes(floor);
    for (const r of floor.rooms) {
      expect(themes.get(r.id)).not.toBe('plain');
    }
  });
});

describe('environmental audio', () => {
  it('accepts surroundings, drips and panned steps without an audio context (tests, muted, before a tap)', () => {
    const aud = new DungeonAudio();
    expect(() => aud.setSurroundings({ torch: 0.8, torchPan: -0.4, water: 0.3, theme: 'flooded', space: 0.7 })).not.toThrow();
    expect(() => aud.playDripAt(0.5, 0.6)).not.toThrow();
    expect(() => aud.playFootstep('stone', 0.3, 0.6)).not.toThrow();
    expect(() => aud.playDoor(-0.5)).not.toThrow();
  });

  it("voices a teammate's steps from where they walk, softer than your own", () => {
    const calls: [string, number, number][] = [];
    const aud = { playFootstep: (s: string, pan = 0, level = 1) => calls.push([s, pan, level]) } as unknown as DungeonAudio;
    const ctx = {
      pan: (x: number) => (x > 5 ? 0.7 : -0.7),
      footSurface: () => 'stone' as const,
      isHero: () => true,
      heroMaxHp: 20,
      heroId: 'me',
    };
    playEventSound(aud, { type: 'actor_moved', actorId: 'me', fromX: 1, fromY: 1, toX: 2, toY: 1 } as never, ctx);
    playEventSound(aud, { type: 'actor_moved', actorId: 'friend', fromX: 8, fromY: 1, toX: 9, toY: 1 } as never, ctx);
    expect(calls[0]).toEqual(['stone', 0, 1]);
    expect(calls[1][1]).toBe(0.7);
    expect(calls[1][2]).toBeLessThan(1);
  });
});
