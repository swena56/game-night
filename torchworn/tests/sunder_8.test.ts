import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { resolveHeroAttack } from '../src/core/combat';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { applyStatus } from '../src/core/status';
import { SeededRNG } from '../src/core/rng';
import { hasStatus } from '../src/core/status';

function fixture(seed: number, weapon: string, sunder: boolean) {
  const eng = new GameEngine({ seed: `SUND-${seed}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const hero = eng.state.hero;
  hero.equipment.weapon = createItemFromTemplate(weapon, `w-${seed}`);
  const enemy = createEnemyFromTemplate('brute', `b-${seed}`, hero.x + 1, hero.y);
  enemy.maxHp = enemy.hp = 500;
  enemy.dr = 4;
  if (sunder) applyStatus(enemy.statuses, 'sundered', 3, 1, 'test');
  return { hero, enemy };
}

describe('sundered armour (TODO #8)', () => {
  it('a landed mace blow sunders the foe; a sword blow does not', () => {
    let maceHits = 0;
    let swordSunders = 0;
    for (let s = 1; s <= 12; s++) {
      const m = fixture(s, 'mace', false);
      const r = resolveHeroAttack(m.hero, m.enemy, new SeededRNG(s), { surprise: false });
      if (r.hit) {
        maceHits++;
        expect(hasStatus(m.enemy.statuses, 'sundered')).toBe(true);
      }
      const w = fixture(s, 'worn_shortsword', false);
      resolveHeroAttack(w.hero, w.enemy, new SeededRNG(s), { surprise: false });
      if (hasStatus(w.enemy.statuses, 'sundered')) swordSunders++;
    }
    expect(maceHits).toBeGreaterThan(0);
    expect(swordSunders).toBe(0);
  });

  it('a sundered foe takes deeper blows: no armour, and 20% more damage', () => {
    let deeper = 0;
    let shallower = 0;
    for (let s = 1; s <= 12; s++) {
      const plain = fixture(s, 'worn_shortsword', false);
      const sund = fixture(s, 'worn_shortsword', true);
      const a = resolveHeroAttack(plain.hero, plain.enemy, new SeededRNG(s), { surprise: false });
      const b = resolveHeroAttack(sund.hero, sund.enemy, new SeededRNG(s), { surprise: false });
      if (a.hit && b.hit) {
        if (b.damage > a.damage) deeper++;
        if (b.damage < a.damage) shallower++;
      }
    }
    expect(deeper).toBeGreaterThan(0);
    expect(shallower).toBe(0);
  });
});
