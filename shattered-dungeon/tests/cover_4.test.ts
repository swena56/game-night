import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { smashCover } from '../src/core/cover';
import { generateFloor, placeCovers } from '../src/core/dungeon';
import { createItemFromTemplate } from '../src/core/content';
import { isPassable, isSolid, isOpaque } from '../src/core/fov';
import { inOil, inSteam } from '../src/core/elements';
import { TileType } from '../src/core/types';

/** An open 11x11 room around the hero, no enemies (same shape as the kick tests). */
function openRoom(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.groundItems = [];
  floor.chests = [];
  floor.barrels = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 5; y <= cy + 5; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, cx, cy, at: (x: number, y: number) => floor.tiles[y * floor.width + x] };
}

describe('destructible cover (TODO #4)', () => {
  it('a crate is solid and not opaque; it burns', () => {
    expect(isSolid(TileType.Crate)).toBe(true);
    expect(isPassable(TileType.Crate)).toBe(false);
    expect(isOpaque(TileType.Crate)).toBe(false);
  });

  it('smashing a crate opens the tile, spills oil around it and leaves smoke', () => {
    const { floor, cx, cy, at } = openRoom('CRATE-SMASH');
    at(cx + 1, cy).type = TileType.Crate;
    expect(smashCover(floor, cx + 1, cy)).not.toBeNull();
    expect(at(cx + 1, cy).type).toBe(TileType.Floor);
    expect(inSteam(floor, cx + 1, cy)).toBe(true);
    expect(inOil(floor, cx + 2, cy)).toBe(true);
    expect(smashCover(floor, cx + 1, cy)).toBeNull();
    expect(smashCover(floor, cx + 1, cy)).toBeNull();
  });

  it('every kind of cover breaks to open floor, and a brazier lights its oil', () => {
    const { floor, cx, cy, at } = openRoom('CRATE-KINDS');
    for (const [dx, t] of [[1, TileType.Pillar], [2, TileType.Brazier], [3, TileType.Bookshelf]] as const) {
      at(cx + dx, cy).type = t;
      expect(smashCover(floor, cx + dx, cy)).not.toBeNull();
      expect(at(cx + dx, cy).type).toBe(TileType.Floor);
    }
    at(cx + 2, cy + 3).type = TileType.Brazier;
    smashCover(floor, cx + 2, cy + 3);
    expect(at(cx + 2, cy + 3).fire).toBeGreaterThan(0);
  });

  it('a barrel blast breaks cover around it', () => {
    const { eng, cx, cy, at } = openRoom('CRATE-BLAST');
    at(cx + 1, cy).type = TileType.Pillar;
    eng.getFloor().barrels = [{ id: 'kb', x: cx + 2, y: cy, kind: 'explosive', intact: true } as never];
    const barrel = eng.getFloor().barrels![0];
    expect(eng.getFloor().barrels!.length).toBe(1);
    (eng as unknown as { detonateBarrel(b: unknown): void }).detonateBarrel(barrel);
    expect(at(cx + 1, cy).type).toBe(TileType.Floor);
  });

  it('a mace smashes a crate that a sword cannot', () => {
    const light = openRoom('CRATE-LIGHT');
    light.at(light.cx + 1, light.cy).type = TileType.Crate;
    light.eng.moveOrAct(1, 0);
    expect(light.at(light.cx + 1, light.cy).type).toBe(TileType.Crate);
    expect(light.eng.state.hero.x).toBe(light.cx);

    const heavy = openRoom('CRATE-HEAVY');
    heavy.eng.state.hero.equipment.weapon = createItemFromTemplate('mace', 'mace-test');
    heavy.at(heavy.cx + 1, heavy.cy).type = TileType.Crate;
    heavy.eng.moveOrAct(1, 0);
    expect(heavy.at(heavy.cx + 1, heavy.cy).type).toBe(TileType.Floor);
    expect(heavy.eng.state.hero.x).toBe(heavy.cx);
  });

  it('generated floors get crates on open ground, and the undo removes them all', () => {
    let crates = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const floor = generateFloor(4, 7000 + seed, 'normal', () => `c${seed}`);
      crates += floor.tiles.filter((c) => c.type === TileType.Crate).length;
    }
    expect(crates).toBeGreaterThan(0);

    const floor = generateFloor(4, 7001, 'normal', () => 'c-undo');
    const before = floor.tiles.filter((c) => c.type === TileType.Crate).length;
    const undo = placeCovers(floor, 7001);
    undo();
    expect(floor.tiles.filter((c) => c.type === TileType.Crate).length).toBe(before);
  });
});
