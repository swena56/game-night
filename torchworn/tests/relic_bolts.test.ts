import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { spendExcessShield, tickRelics } from '../src/core/relics';
import { TileType, type Hero, type HeroClass, type Item } from '../src/core/types';

/** Relics that speak of wands, spells and shields, played through both engines (their rules used to be unit-tested only). */
const settings: CoopRoomSettings = { seed: 'RELIC-BOLTS', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Relics' };

function arena(mode: 'solo' | 'coop', heroClass: HeroClass) {
  const coop = mode === 'coop' ? new CoopEngine('RELIC', settings, [{ playerId: 'a', name: 'A', heroClass }]) : null;
  const solo = coop ? null : new GameEngine({ seed: 'RELIC-BOLTS', difficulty: 'normal', heroClass, maxDepth: 5 });
  const floor = (coop ?? solo!).getFloor();
  const hero = (coop ? coop.state.heroes.a : solo!.state.hero) as Hero;
  floor.tiles[hero.y * floor.width + hero.x + 1].type = TileType.Floor;
  const foe = createEnemyFromTemplate('rat', 'target', hero.x + 1, hero.y, 'normal');
  foe.hp = foe.maxHp = 5000;
  foe.dr = foe.attackSkill = 0;
  foe.minDmg = foe.maxDmg = 0;
  floor.enemies = [foe];
  if (coop) coop.state.turnMode = 'exploration';
  ((coop ?? solo) as unknown as { rng: { normalInt: (min: number) => number } }).rng.normalInt = (min) => min;
  const wand = createItemFromTemplate('wand_magic_missile', 'test_wand', { identified: true, level: 4 });
  wand.charges = wand.maxCharges = 9;
  hero.inventory.push(wand);
  hero.runRelics = [];
  const zap = (item: Item = wand) => {
    const before = foe.hp;
    const ok = coop ? coop.handlePlayerCommand('a', { type: 'zap_item', itemId: item.id, tx: foe.x, ty: foe.y }).ok : solo!.zapItem(item.id, foe.x, foe.y);
    expect(ok).toBe(true);
    return before - foe.hp;
  };
  const art = () => (coop ? coop.handlePlayerCommand('a', { type: 'weapon_art', tx: foe.x, ty: foe.y }).ok : solo!.useWeaponArt(foe.x, foe.y));
  const wait = () => (coop ? coop.handlePlayerCommand('a', { type: 'wait' }) : solo!.waitTurn());
  return { hero, foe, wand, zap, art, wait };
}

describe.each(['solo', 'coop'] as const)('relics and bolts (%s)', (mode) => {
  it('Aegis Conduit: shield over the maximum powers one zap', () => {
    const { hero, zap } = arena(mode, 'mage');
    const plain = zap();
    hero.runRelics = ['aegis_conduit'];
    hero.shield = hero.maxShield + 9;
    expect(zap()).toBe(plain + 3);
    expect(hero.shield).toBeLessThanOrEqual(hero.maxShield);
    expect(zap()).toBe(plain);
  });

  it('Aegis Conduit: wands recharge 20% slower', () => {
    const gain = (relics: string[]) => {
      const { hero, wand, wait } = arena(mode, 'mage');
      hero.runRelics = relics;
      wand.charges = 0;
      wand.chargeAccum = 0;
      for (let i = 0; i < 5; i++) wait();
      return wand.chargeAccum ?? 0;
    };
    const plain = gain([]);
    expect(plain).toBeGreaterThan(0);
    expect(gain(['aegis_conduit'])).toBeCloseTo(plain * 0.8);
  });

  it('Runed Rapier-Knot: an art powers four turns of zaps, and a zap gives back a charge', () => {
    const { hero, zap, art } = arena(mode, 'duelist');
    hero.weaponCharges = hero.maxWeaponCharges;
    const plain = zap();
    hero.runRelics = ['arcane_duel'];
    expect(art()).toBe(true);
    const spent = hero.weaponCharges;
    const hits = [zap(), zap(), zap(), zap(), zap()];
    expect(hits).toEqual([...Array(4).fill(Math.round(plain * 1.25)), plain]);
    expect(hero.weaponCharges).toBeGreaterThan(spent);
  });

  it('Vigilant Shroud: a radiant bolt from the dark hits harder and leaves the foe Vulnerable', () => {
    const { hero, foe, zap } = arena(mode, 'cleric');
    const tome = hero.inventory.find((i) => i.templateId === 'holy_tome')!;
    tome.charges = 5;
    hero.torchStance = 'doused';
    const plain = zap(tome);
    foe.statuses = [];
    hero.runRelics = ['shadow_warden'];
    expect(zap(tome)).toBe(Math.round(plain * 1.2));
    expect(foe.statuses.some((s) => s.kind === 'vulnerable')).toBe(true);
  });

});

describe('relic helpers', () => {
  it('do nothing without the relic', () => {
    const hero = { shield: 20, maxShield: 4, arcaneDuelTurns: 0 };
    expect(spendExcessShield(hero)).toBe(0);
    expect(hero.shield).toBe(20);
    tickRelics(hero);
    expect(hero.arcaneDuelTurns).toBe(0);
  });
});
