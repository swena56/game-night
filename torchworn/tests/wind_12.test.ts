import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { tickWind, GUST_ODDS, GUST_TURNS } from '../src/core/wind';
import { torchViewRadius } from '../src/core/light';
import { hashSeed } from '../src/core/rng';
import type { DungeonFloor, Hero, SconceData } from '../src/core/types';

function fixture(seed: string, region: 'caves' | 'metropolis') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.region = region;
  floor.enemies = [];
  const sconce: SconceData = { id: 'sc-w', x: floor.entrance.x, y: floor.entrance.y - 1, fx: floor.entrance.x, fy: floor.entrance.y, lit: true, roomId: 0 };
  floor.sconces = [sconce];
  return { hero: eng.state.hero, floor, sconce };
}

/** The first turn (from 1) whose seed starts a gust on this floor. */
function gustTurn(floor: DungeonFloor): number {
  for (let t = 1; t < 5000; t++) if (hashSeed(`${floor.seed}|gust|${t}`) % GUST_ODDS === 0) return t;
  throw new Error('no gust turn');
}

describe('wind gusts in subterranean halls (TODO #12)', () => {
  it('a gust snuffs unshielded sconces and dims the torch by a tile while it blows', () => {
    const { hero, floor, sconce } = fixture('WIND-GUST', 'caves');
    const base = torchViewRadius(hero, 7);
    const t = gustTurn(floor);
    tickWind(hero as Hero, floor, t, () => {});
    expect(floor.gustTurns).toBe(GUST_TURNS);
    expect(hero.gusting).toBe(true);
    expect(sconce.lit).toBe(false);
    expect(torchViewRadius(hero, 7)).toBe(base - 1);
  });

  it('the gust drops away after its turns', () => {
    const { hero, floor } = fixture('WIND-OVER', 'caves');
    tickWind(hero, floor, gustTurn(floor), () => {});
    for (let i = 0; i < GUST_TURNS; i++) tickWind(hero, floor, 999999, () => {});
    expect(hero.gusting).toBe(false);
  });

  it('the Glass Lantern shields the sconces from a gust', () => {
    const { hero, floor, sconce } = fixture('WIND-LANTERN', 'caves');
    hero.runRelics = ['glass_lantern'];
    tickWind(hero, floor, gustTurn(floor), () => {});
    expect(sconce.lit).toBe(true);
  });

  it('gusts never blow outside the subterranean regions', () => {
    const { hero, floor } = fixture('WIND-NONE', 'metropolis');
    for (let t = 1; t < 2000; t++) tickWind(hero, floor, t, () => {});
    expect(floor.gustTurns ?? 0).toBe(0);
    expect(hero.gusting).toBe(false);
  });
});
