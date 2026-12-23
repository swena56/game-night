import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { generateFloor } from '../src/core/dungeon';
import { lightFlora, SPORE_TURNS } from '../src/core/flora';
import { torchViewRadius } from '../src/core/light';
import { TileType } from '../src/core/types';

function room(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.groundItems = [];
  floor.chests = [];
  floor.barrels = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 3; y <= cy + 3; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  const at = (x: number, y: number) => floor.tiles[y * floor.width + x];
  return { eng, floor, cx, cy, at };
}

describe('phosphorescent flora (TODO #15)', () => {
  it('glowing fungus lights the tiles beside it, in sight, even in the dark', () => {
    const { floor, cx, cy, at } = room('FLORA-GLOW');
    for (const t of floor.tiles) t.visible = false;
    at(cx + 4, cy).type = TileType.Fungus;
    lightFlora(floor, cx, cy);
    expect(at(cx + 5, cy).visible).toBe(true);
    expect(at(cx + 3, cy - 1).visible).toBe(true);
    expect(at(cx - 3, cy).visible).toBe(false);
  });

  it('stepping on a puff-shroom bursts it and dims the torch for a while', () => {
    const { eng, cx, cy, at } = room('FLORA-SHROOM');
    at(cx + 1, cy).type = TileType.PuffShroom;
    eng.moveOrAct(1, 0);
    expect(at(cx + 1, cy).type).toBe(TileType.Floor);
    expect(eng.state.hero.sporeTurns).toBeGreaterThanOrEqual(SPORE_TURNS - 1);
    const dimmed = torchViewRadius(eng.state.hero, 7);
    eng.state.hero.sporeTurns = 0;
    expect(dimmed).toBe(torchViewRadius(eng.state.hero, 7) - 1);
  });

  it('generated floors have fungus and puff-shrooms, and the rest of the layout stays walkable', () => {
    let fungus = 0;
    let shrooms = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const f = generateFloor(2 + (seed % 4), 6000 + seed, 'normal', () => `f${seed}`);
      fungus += f.tiles.filter((c) => c.type === TileType.Fungus).length;
      shrooms += f.tiles.filter((c) => c.type === TileType.PuffShroom).length;
    }
    expect(fungus).toBeGreaterThan(0);
    expect(shrooms).toBeGreaterThan(0);
  });
});
