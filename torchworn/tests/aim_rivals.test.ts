import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings, GameMode } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { TileType } from '../src/core/types';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { checkCoopFriendlyFire, getKickChoices } from '../src/ui/targeting';
import { visibleAimRivals } from '../src/ui/aimRivals';

function game(mode: GameMode): CoopEngine {
  const settings: CoopRoomSettings = { seed: 'AIM-RIVALS', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Aim', mode };
  const eng = new CoopEngine('AIM', settings, [
    { playerId: 'a', name: 'A', heroClass: 'warrior', team: 0 },
    { playerId: 'b', name: 'B', heroClass: 'mage', team: 0 },
    { playerId: 'c', name: 'C', heroClass: 'rogue', team: 1 },
  ]);
  eng.getFloor().tiles.forEach((tile) => { tile.visible = true; });
  return eng;
}

describe('PvP aiming', () => {
  it('includes visible standing rivals but excludes teammates and hidden or downed heroes', () => {
    const eng = game('crucible');
    expect(visibleAimRivals(eng.state, 'a').map((h) => h.id)).toEqual(['c']);
    const rival = eng.state.heroes.c;
    eng.getFloor().tiles[rival.y * eng.getFloor().width + rival.x].visible = false;
    expect(visibleAimRivals(eng.state, 'a')).toEqual([]);
    eng.getFloor().tiles[rival.y * eng.getFloor().width + rival.x].visible = true;
    rival.downed = true;
    expect(visibleAimRivals(eng.state, 'a')).toEqual([]);
  });

  it('never treats another player as a target in co-op or a non-PvP race', () => {
    expect(visibleAimRivals(game('coop').state, 'a')).toEqual([]);
    expect(visibleAimRivals(game('race').state, 'a')).toEqual([]);
  });
});

function mirror(mode: GameMode) {
  const state = game(mode).state;
  const eng = new GameEngine({ heroClass: 'warrior', seed: 'AIM', difficulty: 'normal', maxDepth: 5 });
  eng.state.hero = state.heroes.a;
  const f = eng.getFloor();
  state.floors[state.currentDepth] = f;
  f.enemies = [];
  for (const tile of f.tiles) Object.assign(tile, { visible: true, type: TileType.Floor });
  Object.assign(state.heroes.a, { x: 5, y: 5 });
  Object.assign(state.heroes.b, { x: 5, y: 6 });
  Object.assign(state.heroes.c, { x: 6, y: 5 });
  return { eng, state, f };
}

it('can kick a lone PvP rival with hero movement rules, or pick between a rival and a monster', () => {
  const { eng, state, f } = mirror('crucible');
  f.tiles[5 * f.width + 7].type = TileType.Ice;
  expect(getKickChoices(eng, state)).toMatchObject([{ name: 'C', outcome: { kind: 'open', x: 7 } }]);
  f.enemies.push(createEnemyFromTemplate('rat', 'rat', 4, 5));
  expect(getKickChoices(eng, state)).toHaveLength(2);
  Object.assign(state.heroes.b, { x: 3, y: 5 });
  state.heroes.c.downed = true;
  expect(getKickChoices(eng, state)).toMatchObject([{ x: 4, outcome: { kind: 'blocked' } }]);
});

it('warns before a visible chain reaction and confirms only the same shot this turn', () => {
  const { eng, state, f } = mirror('coop');
  Object.assign(state.heroes.b, { x: 10, y: 5 });
  f.barrels = [8, 9].map((x) => ({ x, y: 5, id: 'k' + x, kind: 'explosive', intact: true }));
  const stone = createItemFromTemplate('throwing_stone', 'stone');
  eng.state.hero.inventory.push(stone);
  const shot = (key: string | null) => checkCoopFriendlyFire(eng, state, 'a', { kind: 'throw', itemId: stone.id }, 8, 5, key);
  const turn = state.turnId;
  const first = shot(null);
  expect(first).toMatchObject({ warn: true, message: expect.stringContaining('B would be caught') });
  expect(state.turnId).toBe(turn);
  expect(shot(first.nextKey).warn).toBe(false);
  state.turnId++;
  expect(shot(first.nextKey).warn).toBe(true);
  f.tiles[5 * f.width + 9].visible = false;
  expect(shot(null).warn).toBe(false);
});
