import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { getTile } from '../src/core/fov';
import { TileType } from '../src/core/types';

/** Two rooms far apart: hero `a` fights in one, `b` stands in the other. */
function split(bot: boolean) {
  const eng = new CoopEngine('SPLIT', { maxPlayers: 4, difficulty: 'normal', seed: 'SPLIT', maxDepth: 25, isPublic: false, roomName: 's', hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0 }, [
    { playerId: 'a', name: 'A', heroClass: 'warrior' }, { playerId: 'b', name: 'B', heroClass: 'mage', isBot: bot },
  ]);
  const f = eng.getFloor();
  for (const t of f.tiles) if (t.type !== TileType.Void) t.type = TileType.Wall;
  const open = (x0: number, x1: number, y0: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) Object.assign(getTile(f, x, y)!, { type: TileType.Floor, trap: undefined, explored: true });
  };
  open(3, 8, 3, 8);
  open(26, 32, 3, 8);
  open(9, 25, 5, 5);
  Object.assign(eng.state.heroes.a, { x: 5, y: 5, hp: 500, maxHp: 500 });
  Object.assign(eng.state.heroes.b, { x: 30, y: 7, hp: 500, maxHp: 500 });
  f.groundItems = [];
  const foe = createEnemyFromTemplate('gnoll', 'foe', 6, 5, 'normal');
  Object.assign(foe, { hp: 400, maxHp: 400, aiState: 'hunting' });
  f.enemies = [foe];
  (eng as unknown as { scheduler: { add(id: string, at: number): void } }).scheduler.add('foe', eng.state.time + 1);
  eng.recomputeAllFOV();
  eng.updateTurnMode();
  return eng;
}

describe('a fight with half the party elsewhere', () => {
  it('keeps its own time: the foe acts even though the other hero never does', () => {
    const eng = split(false);
    expect(eng.state.turnMode).toBe('combat');
    expect(eng.getEligibleHeroIds()).toEqual(['a']);
    const t = eng.state.time;
    for (let i = 0; i < 8; i++) expect(eng.handlePlayerCommand('a', { type: 'wait' }, { confirm: true }).resolved).toBe(true);
    expect(eng.state.time).toBeGreaterThanOrEqual(t + 7);
    expect(eng.state.heroes.a.hp).toBeLessThan(500);
    // and the one who stayed out may still act straight away, with no burst of lost turns
    expect(eng.handlePlayerCommand('b', { type: 'move', dx: -1, dy: 0 }).ok).toBe(true);
  });

  it('a bot on the far side comes to help instead of standing still', () => {
    const eng = split(true);
    const from = eng.state.heroes.b.x;
    for (let i = 0; i < 14; i++) eng.handlePlayerCommand('a', { type: 'wait' }, { confirm: true });
    expect(eng.state.heroes.b.x).toBeLessThan(from - 5);
  });
});
