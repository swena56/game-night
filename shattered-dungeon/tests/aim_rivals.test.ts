import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings, GameMode } from '../src/core/coopTypes';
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
