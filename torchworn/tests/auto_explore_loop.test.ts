import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';

/**
 * Asking for a new target after every step must still get somewhere. Targets were once ranked by a walk count that cuts
 * corners and ignores traps, so on FIN-3 floor 9 two of them swapped places as "nearest" with each step, forever.
 */
function walk(seed: string, depth: number): { steps: number; stuck: boolean } {
  const e = new GameEngine({ seed, difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
  e.skipStartBoon();
  e.confirmDangers = false;
  e.debugJumpFloor(depth);
  const floor = e.getFloor();
  floor.enemies = [];
  const hero = e.state.hero;
  const seen = new Map<string, number>();
  let explored = 0;
  let steps = 0;
  for (; steps < 700 && e.getFloor() === floor; steps++) {
    floor.enemies = [];
    hero.hp = hero.maxHp = 999;
    const n = floor.tiles.filter((t) => t.explored).length;
    if (n > explored) {
      explored = n;
      seen.clear();
    }
    const target = e.findAutoExploreTarget();
    if (!target) break;
    const key = `${hero.x},${hero.y}>${target.x},${target.y}`;
    seen.set(key, (seen.get(key) ?? 0) + 1);
    if (seen.get(key)! > 6) return { steps, stuck: true };
    const [p] = e.planPathTo(target.x, target.y);
    e.moveOrAct(p.x - hero.x, p.y - hero.y);
  }
  return { steps, stuck: false };
}

describe('auto-explore, one step at a time', () => {
  it('never shuffles between two targets', () => {
    const stuck: string[] = [];
    for (const [seed, depth] of [['FIN-3', 9], ['FIN-3', 7], ['FIN-1', 9], ['AX-1', 4], ['AX-2', 8], ['AX-3', 12], ['AX-4', 14], ['AX-5', 18], ['AX-6', 22], ['AX-7', 9]] as const) {
      if (walk(seed, depth).stuck) stuck.push(`${seed} floor ${depth}`);
    }
    expect(stuck).toEqual([]);
  }, 60_000);
});
