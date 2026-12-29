/** Reactive dungeon: a run saved in the middle of it plays on the same, co-op gets the same rules, a match gets none. */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { isLatched } from '../src/core/doors';
import { freezePool, ICE_SLIDE } from '../src/core/elements';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate } from '../src/core/content';
import { applyStatus } from '../src/core/status';
import { stage } from '../src/sim/ecoScenarios';
import { TileType } from '../src/core/types';

const world = (eng: GameEngine) => {
  const f = eng.getFloor();
  return JSON.stringify([f.tiles.map((t) => [t.type, t.fire, t.toxicGas, t.ice, t.latched, t.doorWear, t.steam, t.oil]), f.enemies.map((e) => [e.id, e.x, e.y, e.hp, e.aiState, e.held, e.brandCooldown, e.windup?.moveId]), f.seeps, eng.state.hero.hp]);
};

it('ice, a battered door, a held foe and a seep all survive a save', () => {
  const s = stage([
    '################',
    "#...@'.a..~~~..#",
    '#...##.....s...#',
    '#...##......b..#',
    '################',
  ], [{ mark: 'a', kind: 'gnoll', state: 'hunting' }, { mark: 'b', kind: 'monk_enemy', state: 'hunting' }]);
  Object.assign(s.foes.a, { alerted: true, targetX: s.at('@').x, targetY: s.at('@').y });
  s.floor.seeps = [{ ...s.at('s'), roomId: 0 }];
  const pool = s.floor.tiles.findIndex((t) => t.type === TileType.Water);
  freezePool(s.floor, pool % s.floor.width, Math.floor(pool / s.floor.width), 2);
  expect(s.eng.closeDoor()).toBe(true);
  for (let i = 0; i < 3; i++) s.eng.waitTurn();
  expect(s.floor.tiles.some((t) => (t.doorWear ?? 0) > 0)).toBe(true);
  expect(s.floor.tiles.some((t) => t.type === TileType.Ice)).toBe(true);
  const resumed = GameEngine.fromState(s.eng.exportState());
  expect(world(resumed)).toBe(world(s.eng));
  for (let i = 0; i < 20; i++) {
    s.eng.waitTurn();
    resumed.waitTurn();
    expect(world(resumed), `turn ${i}`).toBe(world(s.eng));
  }
});

function room(mode: CoopRoomSettings['mode']) {
  const settings: CoopRoomSettings = { seed: 'REACT-COOP', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'React', mode };
  const eng = new CoopEngine('REACT', settings, [
    { playerId: 'a', name: 'A', heroClass: 'warrior', team: 0 },
    { playerId: 'b', name: 'B', heroClass: 'mage', team: 1 },
  ]);
  const floor = eng.getFloor();
  floor.enemies = [];
  const h = eng.getAliveHeroes()[0];
  // a clear lane to the east of the first hero, walled off from the rest of the floor
  const W = floor.width;
  h.x = 4;
  h.y = 4;
  for (let y = 3; y <= 5; y++) for (let x = 3; x <= 12; x++) Object.assign(floor.tiles[y * W + x], { type: y === 4 && x > 3 && x < 12 ? TileType.Floor : TileType.Wall, oil: undefined, fire: 0, toxicGas: 0 });
  floor.barrels = [];
  return { eng, floor, h, cell: (x: number) => floor.tiles[4 * W + x] };
}

describe('reactive dungeon with others', () => {
  it('a kicked foe slides across ice in co-op too', () => {
    const { eng, floor, h, cell } = room('coop');
    for (let x = 6; x <= 11; x++) Object.assign(cell(x), { type: TileType.Ice, ice: 12 });
    const e = createEnemyFromTemplate('rat', 'k', 5, 4, 'normal');
    e.hp = e.maxHp = 60;
    applyStatus(e.statuses, 'paralysis', 5, 1, 'test');
    floor.enemies.push(e);
    eng.handlePlayerCommand(h.id, { type: 'kick', tx: 5, ty: 4 }, { confirm: true });
    expect(e.x).toBe(6 + ICE_SLIDE);
  });

  it('a hero shuts a door on the latch in co-op, and not in a match', () => {
    for (const [mode, latched] of [['coop', true], ['crucible', false]] as const) {
      const { eng, h, cell } = room(mode);
      cell(5).type = TileType.DoorOpen;
      eng.handlePlayerCommand(h.id, { type: 'close_door' }, { confirm: true });
      expect(cell(5).type, mode).toBe(TileType.DoorClosed);
      expect(isLatched(cell(5)), mode).toBe(latched);
    }
  });

  it('a match has no ice', () => {
    const { floor, cell } = room('crucible');
    cell(7).type = TileType.Water;
    expect(freezePool(floor, 7, 4, 1)).toBe(0);
    expect(cell(7).type).toBe(TileType.Water);
  });
});
