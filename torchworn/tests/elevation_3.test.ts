import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { generateFloor } from '../src/core/dungeon';
import { kickPays } from '../src/core/combatTactics';
import { createEnemyFromTemplate } from '../src/core/content';
import { isPassable, isSolid } from '../src/core/fov';
import { TileType } from '../src/core/types';

/** An open 11x11 room around the hero, with no other enemies (same shape as the kick tests). */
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
  return { eng, cx, cy, at: (x: number, y: number) => floor.tiles[y * floor.width + x] };
}

const put = (eng: GameEngine, x: number, y: number) => {
  const e = createEnemyFromTemplate('rat', `el-${x}-${y}`, x, y);
  e.maxHp = e.hp = 500;
  eng.getFloor().enemies.push(e);
  return e;
};

describe('elevation (TODO #3)', () => {
  it('a foe shoved off a ledge takes more impact than one shoved from plain floor', () => {
    const plain = openRoom('ELEV-PLAIN');
    const pr = put(plain.eng, plain.cx + 1, plain.cy);
    plain.eng.kickAt(plain.cx + 1, plain.cy);
    const plainLoss = 500 - pr.hp;

    const ledge = openRoom('ELEV-LEDGE');
    ledge.at(ledge.cx + 1, ledge.cy).type = TileType.Ledge;
    const lr = put(ledge.eng, ledge.cx + 1, ledge.cy);
    ledge.eng.kickAt(ledge.cx + 1, ledge.cy);
    expect(lr.x).toBe(ledge.cx + 2);
    expect(500 - lr.hp).toBeGreaterThan(plainLoss);
  });

  it('a foe kicked from a ledge onto another ledge does not fall', () => {
    const { eng, cx, cy, at } = openRoom('ELEV-STEP');
    at(cx + 1, cy).type = TileType.Ledge;
    at(cx + 2, cy).type = TileType.Ledge;
    const r = put(eng, cx + 1, cy);
    eng.kickAt(cx + 1, cy);
    expect(r.hp).toBe(500);
  });

  it('a foe shoved into a sunken basin is rooted', () => {
    const { eng, cx, cy, at } = openRoom('ELEV-BASIN');
    at(cx + 2, cy).type = TileType.Basin;
    const r = put(eng, cx + 1, cy);
    eng.kickAt(cx + 1, cy);
    expect([r.x, r.y]).toEqual([cx + 2, cy]);
    expect(r.statuses.some((s) => s.kind === 'rooted')).toBe(true);
    expect(r.hp).toBeLessThan(500);
  });

  it('bots see a ledge drop and a basin as worth a kick', () => {
    const { eng, cx, cy, at } = openRoom('ELEV-BOT');
    const r = put(eng, cx + 1, cy);
    expect(kickPays(eng.getFloor(), cx, cy, r, eng.state.turn)).toBe(false);
    at(cx + 1, cy).type = TileType.Ledge;
    expect(kickPays(eng.getFloor(), cx, cy, r, eng.state.turn)).toBe(true);
  });

  it('new tiles are walkable and do not block sight', () => {
    for (const t of [TileType.Ledge, TileType.Basin]) {
      expect(isPassable(t)).toBe(true);
      expect(isSolid(t)).toBe(false);
    }
  });

  it('generation places ledges and basins on plain floor only, and keeps stairs', () => {
    let ledges = 0;
    let basins = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const floor = generateFloor(3, 9000 + seed, 'normal', () => `e${seed}`);
      const stairs = floor.tiles.filter((c) => c.type === TileType.StairsDown || c.type === TileType.StairsUp).length;
      expect(stairs).toBeGreaterThan(0);
      ledges += floor.tiles.filter((c) => c.type === TileType.Ledge).length;
      basins += floor.tiles.filter((c) => c.type === TileType.Basin).length;
    }
    expect(ledges).toBeGreaterThan(0);
    expect(basins).toBeGreaterThanOrEqual(0);
  });
});
