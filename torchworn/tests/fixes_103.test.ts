/** 1.0.3: a shooter that backs away is winded after two steps, so it can be caught. */
import { describe, expect, it } from 'vitest';
import { BACK_STEPS, getEnemyIntent } from '../src/core/ai';
import { GameEngine } from '../src/core/engine';
import { chebyshev } from '../src/core/fov';
import type { EnemyKind } from '../src/core/types';

/** A hero walking straight at one foe across the open test room. Returns the gap, and whether it was winded, each turn. */
function chase(kind: EnemyKind, seed: string, turns = 25) {
  const eng = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 } as ConstructorParameters<typeof GameEngine>[0]);
  eng.debugLoadTestMap(22);
  eng.debugClearEnemies();
  const hero = eng.state.hero;
  // the near end of the room, so there are a dozen tiles behind the foe
  eng.debugSpawnEnemyAt(kind, hero.x, hero.y - 2);
  const foe = eng.getFloor().enemies[0];
  foe.hp = foe.maxHp = 1e6;
  foe.oozeCooldown = 99;
  const log: { gap: number; winded: boolean; steps: number }[] = [];
  let run = 0;
  let longest = 0;
  for (let i = 0; i < turns; i++) {
    hero.hp = hero.maxHp = 1e6;
    hero.statuses = [];
    const at = { x: foe.x, y: foe.y };
    const gap = chebyshev(hero.x, hero.y, foe.x, foe.y);
    if (gap <= 1) eng.waitTurn();
    else eng.moveOrAct(Math.sign(foe.x - hero.x), Math.sign(foe.y - hero.y));
    const backed = chebyshev(hero.x, hero.y, foe.x, foe.y) > chebyshev(hero.x, hero.y, at.x, at.y);
    run = backed ? run + 1 : 0;
    longest = Math.max(longest, run);
    log.push({ gap: chebyshev(hero.x, hero.y, foe.x, foe.y), winded: getEnemyIntent(foe, eng.getFloor(), hero).kind === 'recover', steps: foe.backSteps ?? 0 });
  }
  return { log, longest };
}

describe('chasing a shooter', () => {
  it.each(['scorpio', 'dwarf_warlock'] as const)('%s gives two steps at most, shows that it is winded, and is caught in the open', (kind) => {
    for (const seed of ['CH1', 'CH2', 'CH3']) {
      const { log, longest } = chase(kind, seed);
      expect(longest).toBeLessThanOrEqual(BACK_STEPS);
      expect(log.some((t) => t.winded)).toBe(true);
      const caught = log.findIndex((t) => t.gap <= 1);
      expect(caught).toBeGreaterThanOrEqual(0);
      expect(caught).toBeLessThan(8);
      expect(Math.max(...log.map((t) => t.steps))).toBeLessThanOrEqual(BACK_STEPS);
    }
  });

  it('gets its breath back once the hero has fallen behind', () => {
    const eng = new GameEngine({ seed: 'CH4', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 } as ConstructorParameters<typeof GameEngine>[0]);
    eng.debugLoadTestMap(22);
    eng.debugClearEnemies();
    const hero = eng.state.hero;
    eng.debugSpawnEnemyAt('scorpio', hero.x, hero.y - 5);
    const foe = eng.getFloor().enemies[0];
    foe.backSteps = BACK_STEPS;
    for (let i = 0; i < 6 && foe.backSteps; i++) {
      hero.hp = hero.maxHp = 1e6;
      eng.waitTurn();
    }
    expect(foe.backSteps).toBe(0);
  });
});
