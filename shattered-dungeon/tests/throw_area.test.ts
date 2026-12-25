import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { throwArea } from '../src/core/throwArea';
import { TileType } from '../src/core/types';

/** An open room, one still foe on every tile near the landing spot, and gas and fire to clean or put out. */
function hall(): GameEngine {
  const eng = new GameEngine({ seed: 'THROW', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  Object.assign(floor, { enemies: [], barrels: [], groundItems: [], chests: [] });
  for (let y = 1; y < floor.height - 1; y++) for (let x = 1; x < floor.width - 1; x++) Object.assign(floor.tiles[y * floor.width + x], { type: TileType.Floor, fire: 0, toxicGas: 2, paralyticGas: 0, oil: 0, trap: undefined });
  eng.state.hero.x = 4;
  eng.state.hero.y = 12;
  return eng;
}

/** These shove the one foe they hit, here into its neighbour: a knock-back, not a burst. */
const SHOVES = ['throwing_stone', 'fishing_spear'];
const THROWN = Object.keys(ITEM_TEMPLATES).filter((t) => ['potion', 'seed', 'thrown', 'stone'].includes(ITEM_TEMPLATES[t].category) || /^(stone_|oil_flask|smoke_bomb)/.test(t)).filter((t) => !SHOVES.includes(t));

describe('the area an aim shows', () => {
  for (const tid of THROWN) {
    it(`${tid}: is as wide as the burst`, () => {
      const eng = hall();
      const floor = eng.getFloor();
      for (let y = 7; y <= 17; y++) for (let x = 7; x <= 17; x++) {
        // the flight path stays clear up to the landing tile
        if (y === 12 && x < 11) continue;
        const e = createEnemyFromTemplate(tid === 'grave_salt_pouch' ? 'skeleton' : 'rat', `e${x}_${y}`, x, y, 'normal');
        e.hp = e.maxHp = 9999;
        floor.enemies.push(e);
      }
      const item = createItemFromTemplate(tid, 'thrown', { identified: true });
      eng.state.hero.inventory = [item];
      (eng as unknown as { finishHeroAction: () => void }).finishHeroAction = () => {}; // the burst alone, before anyone moves
      const was = new Map(floor.enemies.map((e) => [e.id, JSON.stringify([e.hp, e.statuses])]));
      const tiles = floor.tiles.map((t) => JSON.stringify([t.fire, t.toxicGas, t.oil]));
      const sleeping = new Set<string>();
      for (const e of floor.enemies) { e.aiState = 'hunting'; e.alerted = true; }
      expect(eng.throwItem('thrown', 11, 12)).toBe(true);
      let reach = -1;
      for (const e of floor.enemies) {
        if (e.aiState === 'sleeping') sleeping.add(e.id);
        if (was.get(e.id) !== JSON.stringify([e.hp, e.statuses]) || sleeping.has(e.id)) reach = Math.max(reach, Math.abs(e.x - 11), Math.abs(e.y - 12));
      }
      floor.tiles.forEach((t, i) => {
        if (tiles[i] !== JSON.stringify([t.fire, t.toxicGas, t.oil])) reach = Math.max(reach, Math.abs((i % floor.width) - 11), Math.abs(Math.floor(i / floor.width) - 12));
      });
      expect(throwArea(item, true).radius).toBe(Math.max(0, reach));
    });
  }

  it('marks one tile for throws that only shove', () => {
    for (const t of SHOVES) expect(throwArea({ templateId: t, category: 'thrown' }, true).radius).toBe(0);
  });

  it('says the same of every potion nobody has named yet', () => {
    const said = THROWN.filter((t) => ITEM_TEMPLATES[t].category === 'potion').map((t) => JSON.stringify(throwArea({ templateId: t, category: 'potion' }, false)));
    expect(new Set(said).size).toBe(1);
  });
});
