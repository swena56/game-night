/** 1.0.2: joining a co-op fight after exploring, and telling an ally from a foe (#2790). */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createEnemyFromTemplate } from '../src/core/content';
import { chebyshev, getTile, isPassable } from '../src/core/fov';
import { TileType } from '../src/core/types';
import { ALLY_COLOR, enemyBarLook } from '../src/render/models';

/** Ann beside a harmless foe, Bo out of sight at the far end of the floor. */
function apart(seed: string) {
  const eng = new CoopEngine(
    'J102',
    { seed, difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Join' },
    [{ playerId: 'h1', name: 'Ann', heroClass: 'warrior' }, { playerId: 'h2', name: 'Bo', heroClass: 'warrior' }]
  );
  const f = eng.getFloor();
  f.enemies = [];
  const [ann, bo] = eng.state.heroOrder.map((id) => eng.state.heroes[id]);
  for (const h of [ann, bo]) h.hp = h.maxHp = 9999;
  const home = { x: bo.x, y: bo.y };
  const plain = (x: number, y: number) => getTile(f, x, y)?.type === TileType.Floor;
  let far = { x: 0, y: 0, d: -1 };
  for (let y = 1; y < f.height - 1; y++) {
    for (let x = 1; x < f.width - 1; x++) {
      const d = chebyshev(x, y, ann.x, ann.y);
      if (plain(x, y) && plain(x + 1, y) && d > far.d) far = { x, y, d };
    }
  }
  Object.assign(bo, { x: far.x, y: far.y });
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]
    .map(([dx, dy]) => ({ x: ann.x + dx, y: ann.y + dy }))
    .find((p) => isPassable(getTile(f, p.x, p.y)!.type) && !(p.x === home.x && p.y === home.y))!;
  const foe = createEnemyFromTemplate('golem', 'foe', spot.x, spot.y, 'normal');
  Object.assign(foe, { hp: 99999, maxHp: 99999, minDmg: 0, maxDmg: 0, aiState: 'hunting' });
  f.enemies.push(foe);
  eng.recomputeAllFOV();
  eng.updateTurnMode();
  const join = () => {
    Object.assign(bo, home);
    eng.recomputeAllFOV();
    eng.updateTurnMode();
  };
  /** Rounds Ann plays before Bo may act. */
  const lockedOut = () => {
    let n = 0;
    while (n < 60 && !eng.getEligibleHeroIds().includes(bo.id)) {
      expect(eng.handlePlayerCommand(ann.id, { type: 'wait' }).ok).toBe(true);
      n++;
    }
    return n;
  };
  const roam = (steps: number) => {
    for (let k = 0; k < steps; k++) expect(eng.handlePlayerCommand(bo.id, { type: 'move', dx: k % 2 ? -1 : 1, dy: 0 }).ok).toBe(true);
  };
  return { eng, ann, bo, join, roam, lockedOut };
}

describe('joining a fight after exploring (co-op)', () => {
  it.each(['LOCKA', 'LOCKB', 'LOCKC'])('a hero 20 steps ahead acts within a round of joining (%s)', (seed) => {
    const t = apart(seed);
    expect(t.eng.isHeroInLocalEncounter(t.bo)).toBe(false);
    t.roam(20);
    t.join();
    expect(t.eng.isHeroInLocalEncounter(t.bo)).toBe(true);
    expect(t.lockedOut()).toBeLessThanOrEqual(1);
  });

  it('still waits out that round, so stepping in and out earns no extra blow', () => {
    const t = apart('LOCKA');
    t.roam(2);
    t.join();
    expect(t.lockedOut()).toBe(1);
  });

  it('leaves the price of a slow action inside the fight alone', () => {
    const t = apart('LOCKA');
    t.join();
    const clock = (t.eng as unknown as { scheduler: { spend(id: string, n: number): void } }).scheduler;
    clock.spend(t.bo.id, 3);
    t.eng.updateTurnMode();
    expect(t.lockedOut()).toBe(3);
  });

  it('remembers who was roaming in the saved state, and forgets it once the fight is over', () => {
    const t = apart('LOCKA');
    t.roam(3);
    expect(JSON.parse(JSON.stringify(t.eng.state)).roamingIds).toEqual([t.bo.id]);
    t.eng.getFloor().enemies = [];
    t.eng.recomputeAllFOV();
    t.eng.updateTurnMode();
    expect(t.eng.state.roamingIds).toBeUndefined();
  });
});

describe('ally or foe (#2790)', () => {
  it('an ally has its own bar colour, shown even at full health', () => {
    const foe = { hp: 10, maxHp: 10 };
    expect(enemyBarLook(foe).visible).toBe(false);
    expect(enemyBarLook({ ...foe, isAlly: true })).toEqual({ color: ALLY_COLOR, visible: true });
    expect(enemyBarLook({ hp: 5, maxHp: 10 }).color).not.toBe(ALLY_COLOR);
    expect(enemyBarLook({ ...foe, isBoss: true }).color).not.toBe(ALLY_COLOR);
  });
});
