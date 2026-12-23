import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { pourOil } from '../src/core/actions/food';
import { tickColouredOils, COLOURED_OIL_TURNS } from '../src/core/oils';
import { torchViewRadius } from '../src/core/light';
import { hasStatus } from '../src/core/status';
import { TileType } from '../src/core/types';

function fixture(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  const hero = eng.state.hero;
  const at = (x: number, y: number) => floor.tiles[y * floor.width + x];
  return { eng, floor, hero, at, log: () => {} };
}

describe('coloured torch oils (TODO #11)', () => {
  it('pouring a coloured oil starts its timer and still adds fuel', () => {
    const { hero } = fixture('OIL-POUR');
    hero.torchFuel = 100;
    const before = hero.torchFuel;
    pourOil(hero, createItemFromTemplate('oil_brimstone', 'b1'), () => {});
    expect(hero.oilTurns?.brimstone).toBe(COLOURED_OIL_TURNS);
    expect(hero.torchFuel ?? 0).toBeGreaterThan(before);
  });

  it('Brimstone reveals hidden traps near the hero, not far ones', () => {
    const { hero, floor, at } = fixture('OIL-BRIM');
    hero.oilTurns = { brimstone: 3 };
    at(hero.x + 2, hero.y).type = TileType.TrapHidden;
    at(hero.x + 30 > floor.width - 1 ? hero.x - 2 : hero.x + 30, hero.y).type = TileType.TrapHidden;
    tickColouredOils(hero, floor, () => {});
    expect(at(hero.x + 2, hero.y).type).toBe(TileType.TrapRevealed);
    expect(hero.oilTurns?.brimstone).toBe(2);
  });

  it('Frost-Wick slows an adjacent skeleton, not a living rat beside you', () => {
    const { hero, floor } = fixture('OIL-FROST');
    hero.oilTurns = { frost: 3 };
    const skel = createEnemyFromTemplate('skeleton', 'sk', hero.x + 1, hero.y);
    const rat = createEnemyFromTemplate('rat', 'rt', hero.x, hero.y + 1);
    floor.enemies.push(skel, rat);
    tickColouredOils(hero, floor, () => {});
    expect(hasStatus(skel.statuses, 'slow')).toBe(true);
    expect(hasStatus(rat.statuses, 'slow')).toBe(false);
  });

  it('Lumen oil widens the torch view by two while it lasts', () => {
    const { hero } = fixture('OIL-LUMEN');
    const base = torchViewRadius(hero, 7);
    hero.oilTurns = { lumen: 5 };
    expect(torchViewRadius(hero, 7)).toBe(base + 2);
    hero.oilTurns = { lumen: 0 };
    expect(torchViewRadius(hero, 7)).toBe(base);
  });

  it('the three oils exist as fuel items', () => {
    for (const id of ['oil_brimstone', 'oil_frostwick', 'oil_lumen']) {
      expect(createItemFromTemplate(id, `x-${id}`).category).toBe('fuel');
    }
  });
});
