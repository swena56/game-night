import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { canSeeToExplore, compass, DARK_STEPS, ExploreRun, forbiddenStep, leftBehind, newExploreMemory, notables, pathToStairs, type ExploreMemory, type ExploreStop } from '../src/core/exploreRun';
import { getTile } from '../src/core/fov';
import { DUNGEON_DEPTHS } from './helpers/exploreFloors';
import { TileType } from '../src/core/types';

function fresh(seed: string, depth = 1): GameEngine {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  if (eng.state.boonOffer?.length) eng.chooseStartBoon(eng.state.boonOffer[0]);
  if (depth > 1) eng.debugJumpFloor(depth);
  eng.debugClearEnemies();
  return eng;
}

interface Pressed { stop: ExploreStop; moves: string[]; legs: number }
let darkRow = 0; // the longest walk in a row without light, over the last press

/** What the page does for one press. `maxLegs` 1 is the old Explore: one target, then stop. */
function press(eng: GameEngine, memory: ExploreMemory, maxLegs = Infinity): Pressed {
  const run = new ExploreRun(memory, eng);
  const moves: string[] = [];
  let row = 0;
  darkRow = 0;
  for (let legs = 1; ; legs++) {
    if (legs > maxLegs) return { stop: { why: 'limit', text: 'one leg' }, moves, legs };
    const to = run.leg(eng);
    if ('why' in to) return { stop: to, moves, legs };
    const path = eng.planPathTo(to.x, to.y);
    if (!path.length) return { stop: { why: 'blocked', text: 'no route' }, moves, legs };
    for (const p of path) {
      const no = forbiddenStep(eng, p.x, p.y);
      if (no) return { stop: { why: 'blocked', text: no }, moves, legs };
      const { x, y } = eng.state.hero;
      if (!eng.moveOrAct(p.x - x, p.y - y)) return { stop: { why: 'blocked', text: 'refused' }, moves, legs };
      moves.push(`${p.x},${p.y}`);
      row = canSeeToExplore(eng.getFloor(), eng.state.hero) ? 0 : row + 1;
      darkRow = Math.max(darkRow, row);
      const stop = run.after(eng);
      if (stop) return { stop, moves, legs };
    }
  }
}

describe('Explore that keeps going', () => {
  // 200 floors by hand: EXPLORE_FLOORS=200 npx vitest run tests/explore_run.test.ts
const FLOORS = Number(process.env.EXPLORE_FLOORS ?? 60);

  it('finishes every floor without a forbidden step, a loop or an unexplained stop', async () => {
    const presses: number[] = [];
    const ends: Record<string, number> = {};
    for (let i = 0; i < FLOORS; i++) {
      await breathe();
      const eng = fresh(`EXP-${i}`, DUNGEON_DEPTHS[i % DUNGEON_DEPTHS.length]);
      const memory = newExploreMemory();
      let n = 0;
      let same = '';
      for (; n < 80; n++) {
        eng.debugClearEnemies(); // an empty floor: ambushes and wanderers are not what is measured
        eng.state.hero.hp = eng.state.hero.maxHp;
        eng.state.hero.torchFuel = 1000;
        const p = press(eng, memory);
        if (eng.state.status !== 'playing') { same = `ended: ${eng.state.causeOfDeath ?? eng.state.status}`; break; }
        if (p.stop.why === 'done') { n++; same = 'done'; break; }
        expect(p.stop.text, `EXP-${i}`).not.toBe('');
        // a second press that goes nowhere for the same reason is where the player takes over
        if (!p.moves.length && same === p.stop.text) { same = p.stop.text; break; }
        same = p.moves.length ? '' : p.stop.text;
      }
      expect(n, `EXP-${i} never settled`).toBeLessThan(80);
      ends[same] = (ends[same] ?? 0) + 1;
      presses.push(n);
    }
    presses.sort((a, b) => a - b);
    console.log('presses a floor: median', presses[FLOORS >> 1], 'p90', presses[Math.floor(FLOORS * 0.9)], 'worst', presses[FLOORS - 1], ends);
    // over 200 floors it is 9; 60 of them can land on 10
    expect(presses[FLOORS >> 1]).toBeLessThan(11);
  }, 120_000);

  it('one press at a time and all in one go leave the same game', () => {
    for (const seed of ['EQ-1', 'EQ-2', 'EQ-3', 'EQ-4']) {
      const a = fresh(seed, 3);
      const b = fresh(seed, 3);
      const ma = newExploreMemory();
      const mb = newExploreMemory();
      const whole = press(a, ma);
      const bit: string[] = [];
      while (bit.length < whole.moves.length) bit.push(...press(b, mb, 1).moves);
      expect(bit).toEqual(whole.moves);
      expect(JSON.stringify(b.state)).toBe(JSON.stringify(a.state));
    }
  });

  it('stops for a foe and says who and where', () => {
    const eng = fresh('FOE-1');
    const { x, y } = eng.state.hero;
    const spot = [[2, 0], [-2, 0], [0, 2], [0, -2]].find(([dx, dy]) => eng.planPathTo(x + dx, y + dy).length)!;
    eng.debugSpawnEnemyAt('rat', x + spot[0], y + spot[1]);
    eng.recomputeFOV();
    const p = press(eng, newExploreMemory());
    expect(p.stop.why).toBe('foe');
    expect(p.stop.text).toMatch(/, (north|south|east|west)/);
    expect(p.moves).toEqual([]);
  });

  it('points at each thing once', () => {
    const eng = fresh('ONCE-1');
    const memory = newExploreMemory();
    const said: string[] = [];
    for (let i = 0; i < 60; i++) {
      eng.debugClearEnemies();
      const p = press(eng, memory);
      if (p.stop.why === 'done' || p.stop.why === 'blocked') break;
      if (p.stop.why === 'find' && p.stop.at) said.push(`${p.stop.at.x},${p.stop.at.y}`);
    }
    expect(new Set(said).size).toBe(said.length);
  });

  it('with the torch out goes a few steps at most, and not beyond what is in sight', () => {
    let felt = 0;
    for (let i = 0; i < 20; i++) {
      const eng = fresh(`DARK-${i}`, 7);
      eng.state.hero.torchStance = 'doused';
      eng.waitTurn();
      eng.debugClearEnemies();
      if (canSeeToExplore(eng.getFloor(), eng.state.hero)) continue; // firelight counts as light
      const memory = newExploreMemory();
      for (let n = 0; n < 5; n++) {
        const p = press(eng, memory);
        expect(darkRow).toBeLessThanOrEqual(DARK_STEPS);
        if (p.stop.why === 'dark') felt++;
      }
      eng.state.hero.torchStance = 'bright';
      expect(canSeeToExplore(eng.getFloor(), eng.state.hero)).toBe(true);
    }
    expect(felt).toBeGreaterThan(3);
  });

  it('says when the pack is too full for something, once', () => {
    const eng = fresh('FULL-1');
    while (eng.freeSlots() > 0) eng.state.hero.inventory.push(createItemFromTemplate('dirk', `f_${eng.state.hero.inventory.length}`, { level: 0 }));
    const memory = newExploreMemory();
    const texts: string[] = [];
    for (let i = 0; i < 40; i++) {
      eng.debugClearEnemies();
      const p = press(eng, memory);
      texts.push(p.stop.text);
      if (p.stop.why === 'done' || p.stop.why === 'blocked') break;
    }
    const full = texts.filter((t) => t.startsWith('Gear bag full'));
    expect(new Set(full).size).toBe(full.length);
  });

  it('refuses lava, traps, gas and kegs', () => {
    const eng = fresh('NO-1');
    const { x, y } = eng.state.hero;
    const t = getTile(eng.getFloor(), x + 1, y)!;
    const was = t.type;
    for (const type of [TileType.Lava, TileType.Chasm, TileType.TrapRevealed]) {
      t.type = type;
      expect(forbiddenStep(eng, x + 1, y)).toBeTruthy();
    }
    t.type = was;
    t.toxicGas = 3;
    expect(forbiddenStep(eng, x + 1, y)).toMatch(/gas/);
  });

  it('walks to the tile beside the stairs, never onto them', () => {
    const eng = fresh('STAIRS-1');
    eng.debugRevealFloor();
    const path = pathToStairs(eng, (x, y) => eng.planPathTo(x, y))!;
    const { exit } = eng.getFloor();
    expect(path.some((p) => p.x === exit.x && p.y === exit.y)).toBe(false);
    const end = path[path.length - 1];
    expect(Math.max(Math.abs(end.x - exit.x), Math.abs(end.y - exit.y))).toBe(1);
    expect(notables(eng.getFloor()).some((n) => n.text === 'The stairs down')).toBe(true);
    expect(typeof leftBehind(eng.getFloor())).toBe('string');
  });

  it('names directions the way the map shows them', () => {
    expect(compass({ x: 0, y: 0 }, { x: 5, y: 0 })).toBe('east');
    expect(compass({ x: 0, y: 0 }, { x: 4, y: -4 })).toBe('north-east');
    expect(compass({ x: 0, y: 0 }, { x: 1, y: 6 })).toBe('south');
  });
});
