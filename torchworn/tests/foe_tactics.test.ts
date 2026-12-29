import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate } from '../src/core/content';
import { getEnemyIntent, runEnemyTurn } from '../src/core/ai';
import { isStalking, refugeFor, STALK_MIN, STALK_PATIENCE } from '../src/core/foeTactics';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { chebyshev } from '../src/core/fov';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from '../src/core/types';
import type { EnvDamageCallback } from '../src/core/environment';

/** Dungeon identity round: stalking predators and fleeing to a refuge. */

function arena(seed = 'TACTICS') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  floor.enemies = [];
  floor.sconces = [];
  for (let y = cy - 8; y <= cy + 8; y++) {
    for (let x = cx - 8; x <= cx + 8; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.hp = hero.maxHp = 100;
  hero.torchStance = 'bright';
  return { eng, floor, hero, cx, cy };
}

function foe(kind: EnemyKind, id: string, x: number, y: number, hero: Hero): Enemy {
  const e = createEnemyFromTemplate(kind, id, x, y, 'normal');
  e.aiState = 'hunting';
  e.alerted = true;
  e.targetX = hero.x;
  e.targetY = hero.y;
  return e;
}

const log: string[] = [];
const cb: EnvDamageCallback = { damageHero: () => {}, damageEnemy: () => {}, alertFloor: () => {}, addLog: (t) => log.push(t) };

function turn(e: Enemy, floor: DungeonFloor, hero: Hero, rng: SeededRNG) {
  return runEnemyTurn(e, floor, hero, rng, new EventBus(), cb);
}

describe('stalking predators', () => {
  it('a hound holds back from a strong, brightly lit hero and keeps its distance', () => {
    const { floor, hero, cx, cy } = arena();
    const h = foe('gnoll', 'h', cx + 4, cy, hero);
    floor.enemies.push(h);
    expect(isStalking(h, floor, hero, true, 4)).toBe(true);
    expect(getEnemyIntent(h, floor, hero).kind).toBe('stalk');
    const rng = new SeededRNG(3);
    log.length = 0;
    for (let i = 0; i < STALK_PATIENCE - 1; i++) {
      turn(h, floor, hero, rng);
      expect(chebyshev(h.x, h.y, hero.x, hero.y)).toBeGreaterThanOrEqual(STALK_MIN - 1);
      expect(h.windup).toBeUndefined();
    }
    expect(log.some((l) => /edge of your light/.test(l))).toBe(true);
  });

  it('commits when the torch is turned down, the hero is hurt, or patience runs out', () => {
    const { floor, hero, cx, cy } = arena();
    const h = foe('gnoll', 'h', cx + 4, cy, hero);
    floor.enemies.push(h);
    hero.torchStance = 'low';
    expect(isStalking(h, floor, hero, true, 4)).toBe(false);
    hero.torchStance = 'bright';
    hero.hp = 40;
    expect(isStalking(h, floor, hero, true, 4)).toBe(false);
    hero.hp = 100;
    const rng = new SeededRNG(4);
    for (let i = 0; i < STALK_PATIENCE; i++) turn(h, floor, hero, rng);
    expect(isStalking(h, floor, hero, true, chebyshev(h.x, h.y, hero.x, hero.y))).toBe(false);
  });

  it('pounces when another foe is already on the hero', () => {
    const { floor, hero, cx, cy } = arena();
    const h = foe('dwarf_ghoul', 'g', cx + 4, cy, hero);
    const rat = foe('rat', 'r', cx - 1, cy, hero);
    floor.enemies.push(h, rat);
    expect(isStalking(h, floor, hero, true, 4)).toBe(false);
  });

  it('non-predators never stalk', () => {
    const { floor, hero, cx, cy } = arena();
    const b = foe('brute', 'b', cx + 4, cy, hero);
    floor.enemies.push(b);
    expect(isStalking(b, floor, hero, true, 4)).toBe(false);
  });
});

describe('fleeing to a refuge', () => {
  it('runs toward an awake packmate farther from the hero, never closer to the hero, and rouses it', () => {
    const { floor, hero, cx, cy } = arena();
    const coward = foe('rat', 'c', cx + 2, cy, hero);
    coward.aiState = 'fleeing';
    coward.fleeTurns = 4;
    coward.hp = 1;
    const mate = foe('rat', 'm', cx + 6, cy + 2, hero);
    mate.aiState = 'wandering';
    floor.enemies.push(coward, mate);
    expect(refugeFor(coward, floor, hero)?.kind).toBe('ally');
    const rng = new SeededRNG(5);
    log.length = 0;
    let d = chebyshev(coward.x, coward.y, hero.x, hero.y);
    for (let i = 0; i < 4; i++) {
      coward.aiState = 'fleeing';
      coward.fleeTurns = 4;
      const res = runEnemyTurn(coward, floor, hero, rng, new EventBus(), cb, {});
      expect(res.timeSpent).toBeGreaterThan(0);
      if (coward.aiState !== 'fleeing') break; // far enough away: it regains its nerve (existing rule)
      const nd = chebyshev(coward.x, coward.y, hero.x, hero.y);
      expect(nd).toBeGreaterThanOrEqual(d);
      d = nd;
    }
    expect(chebyshev(coward.x, coward.y, mate.x, mate.y)).toBeLessThanOrEqual(2);
    expect(mate.aiState).toBe('investigating');
    expect(log.some((l) => /shrieks for help/.test(l))).toBe(true);
  });

  it('ignores packmates on the far side of the hero', () => {
    const { floor, hero, cx, cy } = arena();
    const coward = foe('rat', 'c', cx + 2, cy, hero);
    coward.aiState = 'fleeing';
    const mate = foe('rat', 'm', cx - 4, cy, hero);
    floor.enemies.push(coward, mate);
    expect(refugeFor(coward, floor, hero)).toBeNull();
  });

  it('competitive matches keep the old straight-away flight', () => {
    const { floor, hero, cx, cy } = arena();
    const coward = foe('rat', 'c', cx + 2, cy, hero);
    coward.aiState = 'fleeing';
    coward.fleeTurns = 4;
    coward.hp = 1;
    const mate = foe('rat', 'm', cx + 4, cy + 4, hero);
    mate.aiState = 'wandering';
    floor.enemies.push(coward, mate);
    runEnemyTurn(coward, floor, hero, new SeededRNG(1), new EventBus(), cb, { competitive: true });
    expect(mate.aiState).toBe('wandering');
  });
});
