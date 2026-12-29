import { describe, expect, it } from 'vitest';
import { poiseBreaksWindup, weaponPoise, windupPoiseThreshold } from '../src/core/combat';

const mace = { templateId: 'mace' };
const greataxe = { templateId: 'greataxe' };
const axe = { templateId: 'hand_axe' };
const sword = { templateId: 'short_sword' };
const foe = (over: Record<string, unknown> = {}) => ({ maxHp: 12, isBoss: false, windup: { tiles: [] }, ...over }) as never;

describe('weapon poise (TODO #1)', () => {
  it('gives heavy weapons more poise than light ones', () => {
    expect(weaponPoise(greataxe)).toBeGreaterThan(weaponPoise(axe));
    expect(weaponPoise(mace)).toBeGreaterThan(0);
    expect(weaponPoise(sword)).toBe(0);
  });

  it('a mace breaks a small foe’s wind-up but not a bigger one', () => {
    expect(poiseBreaksWindup(mace, foe())).toBe(true);
    expect(poiseBreaksWindup(mace, foe({ maxHp: 40 }))).toBe(false);
    expect(windupPoiseThreshold({ maxHp: 40 })).toBe(4);
  });

  it('a greataxe breaks any ordinary foe’s wind-up', () => {
    expect(poiseBreaksWindup(greataxe, foe({ maxHp: 40 }))).toBe(true);
  });

  it('never breaks bosses, idle foes, or light weapons', () => {
    expect(poiseBreaksWindup(greataxe, foe({ isBoss: true }))).toBe(false);
    expect(poiseBreaksWindup(greataxe, foe({ windup: undefined }))).toBe(false);
    expect(poiseBreaksWindup(sword, foe())).toBe(false);
  });
});
