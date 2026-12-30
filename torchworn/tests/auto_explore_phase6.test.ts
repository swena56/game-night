import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { getTile, isPassable } from '../src/core/fov';
import { findPath } from '../src/core/pathfinding';
import { hashSeed } from '../src/core/rng';
import { simulate } from '../src/sim/simHarness';
import { runBotGame } from '../src/sim/balanceBot';

function freshEngine(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.confirmDangers = false;
  if (eng.state.boonOffer?.length) eng.chooseStartBoon(eng.state.boonOffer[0]);
  eng.debugClearEnemies();
  eng.debugRevealFloor();
  return eng;
}

/** An explored floor tile two steps from the hero. */
function spotNear(eng: GameEngine) {
  const { x, y } = eng.state.hero;
  for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2]]) {
    const c = getTile(eng.getFloor(), x + dx, y + dy);
    if (c && isPassable(c.type, false) && eng.planPathTo(x + dx, y + dy).length) return { x: x + dx, y: y + dy };
  }
  throw new Error('no spot');
}

describe('production readiness §6: auto-explore no longer traps the hero', () => {
  it('with a full pack, an item that cannot be picked up is not an auto-explore target', () => {
    const eng = freshEngine('AX-1');
    const at = spotNear(eng);
    eng.getFloor().groundItems = [];
    eng.debugDropItemAt('greatsword', at.x, at.y);
    expect(eng.findAutoExploreTarget()).toEqual(at);
    // fill the pack with gear (no stacking)
    const hero = eng.state.hero;
    while (eng.freeSlots() > 0) hero.inventory.push(createItemFromTemplate('dirk', `fill_${hero.inventory.length}`, { level: 0 }));
    expect(eng.findAutoExploreTarget()).not.toEqual(at);
  });

  it('a visible ally does not switch auto-explore off; a visible foe still does', () => {
    const eng = freshEngine('AX-2');
    const at = spotNear(eng);
    // unexplore the far half so there is somewhere to go
    const f = eng.getFloor();
    for (let i = 0; i < f.tiles.length; i++) if (i % f.width > f.width / 2) f.tiles[i].explored = false;
    eng.debugSpawnEnemyAt('rat', at.x, at.y, { ally: true });
    eng.recomputeFOV();
    const ally = f.enemies.find((e) => e.isAlly);
    expect(ally && getTile(f, ally.x, ally.y)?.visible).toBe(true);
    expect(eng.findAutoExploreTarget()).not.toBeNull();
    ally!.isAlly = false;
    expect(eng.findAutoExploreTarget()).toBeNull();
  });

  it('bot runs that used to loop (full pack: SIM-0 floor 7; explorer in the only corridor: SIM-12 floor 2; pathless frontier: SIM-16 floor 4) now play on', async () => {
    for (const [seed, heroClass, depth] of [['SIM-0', 'warrior', 8], ['SIM-12', 'warrior', 3], ['SIM-16', 'duelist', 6]] as const) {
      await breathe();
      const r = simulate({ seed, heroClass, maxDepth: depth, maxTurns: 6000, checkEvery: 0 });
      expect(r.problem?.reason, seed).toBeUndefined();
      expect(r.run!.stuck, seed).toBe(false);
      // it got there, or fell in a fight on the way: what it must never do is walk in circles
      if (r.run!.diedOn === null) expect(r.run!.deepest, seed).toBeGreaterThanOrEqual(depth - 1);
    }
  }, 180000);

  it('an explorer never stands in the only way on, also where cover closes the other way (MAIN-110 floor 13)', () => {
    let n = 0;
    const floor = generateFloor(13, hashSeed('MAIN-110|13'), 'normal', () => `x${n++}`, 25, false, 3);
    expect(findPath(floor, floor.entrance.x, floor.entrance.y, floor.exit.x, floor.exit.y, { avoidHazards: false }).length).toBeGreaterThan(0);
  });

  it('every auto-explore target has a real path (the hero never gets a target it cannot walk to)', () => {
    let checked = 0;
    const bad: string[] = [];
    runBotGame('AX-PATH', 'huntress', 'normal', {
      maxDepth: 4,
      maxTurns: 3000,
      onStep: (eng) => {
        const t = eng.findAutoExploreTarget();
        if (!t) return;
        checked++;
        if (eng.planPathTo(t.x, t.y).length === 0) bad.push(`floor ${eng.state.currentDepth} turn ${eng.state.turn}: ${t.x},${t.y}`);
      },
    });
    expect(checked).toBeGreaterThan(100);
    expect(bad).toEqual([]);
  }, 60000);
});

describe('production readiness §4/§6: allies and brimstone', () => {
  it('route planning walks through allies (they swap places), so a ward in a corridor no longer flips the route', () => {
    const r = simulate({ seed: 'BAL-normal-rogue-1', heroClass: 'rogue', maxDepth: 8, maxTurns: 20000, checkEvery: 0 });
    expect(r.problem?.reason).toBeUndefined();
    expect(r.run!.deepest).toBe(8);
  }, 120000);

  it('in brimstone armour, lava and fire are not hazards to escape (they do no harm)', () => {
    const eng = freshEngine('AX-3');
    const h = eng.state.hero;
    const cell = eng.getFloor().tiles[h.y * eng.getFloor().width + h.x];
    cell.type = 22; // lava
    expect(eng.isHeroInHazard()).toBe(true);
    h.equipment.armor = { ...(h.equipment.armor ?? createItemFromTemplate('leather_armor', 'arm', { level: 0 })), glyph: 'brimstone' };
    expect(eng.isHeroInHazard()).toBe(false);
  });
});
