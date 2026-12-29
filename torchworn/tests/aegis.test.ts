import { describe, expect, it } from 'vitest';
import { radiantBlow, SIGIL_BEATS, SIGIL_MIGHT, sigilHolds, sigilKnits, sigilMight } from '../src/core/aegis';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { resolveHeroAttack } from '../src/core/combat';
import { SeededRNG } from '../src/core/rng';
import { GameEngine } from '../src/core/engine';
import { lowBarrier } from '../src/sim/balanceBot';

const warrior = () => new GameEngine({ seed: 'AEGIS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });

describe('the Aegis Sigil grows with its bearer', () => {
  it('holds more at every level, and what it always held in a match', () => {
    const h = warrior().state.hero;
    const first = sigilHolds(h);
    expect(first).toBe(sigilHolds(h, true));
    h.level = 16;
    expect(sigilHolds(h)).toBe(first + 15);
    expect(sigilHolds(h, true)).toBe(first);
  });

  it('is nothing without the seal, whoever wears the armor', () => {
    const h = warrior().state.hero;
    h.level = 16;
    h.equipment.armor = createItemFromTemplate('plate_armor', 'plain');
    expect(sigilHolds(h)).toBe(0);
  });

  it('is whole again after about as many beats whatever its size, and mends a point at a time in a match', () => {
    for (const maxShield of [5, 12, 24, 40]) {
      const beats = Math.ceil(maxShield / sigilKnits({ maxShield }));
      expect(beats).toBeGreaterThanOrEqual(SIGIL_BEATS - 1);
      expect(beats).toBeLessThanOrEqual(SIGIL_BEATS + 1);
      expect(sigilKnits({ maxShield }, true)).toBe(1);
    }
  });

  it('knits back as turns pass, and never past what it holds', () => {
    const eng = warrior();
    const h = eng.state.hero;
    eng.getFloor().enemies = [];
    h.level = 16;
    eng.debugResync();
    h.maxShield = sigilHolds(h);
    h.shield = 0;
    eng.debugPassTurns(13);
    expect(h.shield).toBe(sigilKnits(h));
    eng.debugPassTurns(12 * (SIGIL_BEATS + 2));
    expect(h.shield).toBe(h.maxShield);
  });
});

it('the simulated Lampbearer raises a barrier when it has none; no other hero is asked to', () => {
  expect(lowBarrier({ heroClass: 'cleric', shield: 0, level: 10 })).toBe(true);
  expect(lowBarrier({ heroClass: 'cleric', shield: 26, level: 10 })).toBe(false);
  expect(lowBarrier({ heroClass: 'warrior', shield: 0, level: 10 })).toBe(false);
});

describe('strength at arm\'s length', () => {
  it('a Vanguard hits harder only while the Sigil holds, and only with one', () => {
    const h = warrior().state.hero;
    h.shield = 1;
    expect(sigilMight(h)).toBe(SIGIL_MIGHT);
    h.shield = 0;
    expect(sigilMight(h)).toBe(1);
    h.shield = 9;
    h.equipment.armor = createItemFromTemplate('plate_armor', 'plain');
    expect(sigilMight(h)).toBe(1);
  });

  it('a Lampbearer\'s blows carry light only from a Bright torch, more at higher levels', () => {
    const h = new GameEngine({ seed: 'LAMP', difficulty: 'normal', heroClass: 'cleric', maxDepth: 25 }).state.hero;
    h.torchStance = 'bright';
    const first = radiantBlow(h);
    expect(first).toBeGreaterThan(0);
    h.level = 18;
    expect(radiantBlow(h)).toBeGreaterThan(first);
    h.torchStance = 'low';
    expect(radiantBlow(h)).toBe(0);
    expect(radiantBlow(warrior().state.hero)).toBe(0);
  });

  it('reaches real blows, and not those of a match', () => {
    const swing = (pvp: boolean, shield: number) => {
      const eng = warrior();
      const foe = createEnemyFromTemplate('golem', 'g', 1, 1);
      let sum = 0;
      for (let i = 0; i < 300; i++) {
        Object.assign(eng.state.hero, { shield });
        foe.touched = true;
        sum += resolveHeroAttack(eng.state.hero, { ...foe, dr: 0, statuses: [] }, new SeededRNG(i), { surprise: true, pvp }).damage;
      }
      return sum;
    };
    expect(swing(false, 5) / swing(false, 0)).toBeGreaterThan(1.12);
    expect(swing(true, 5)).toBe(swing(true, 0));
  });
});
