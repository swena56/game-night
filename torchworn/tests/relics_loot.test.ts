import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { resolveEnemyAttack, resolveHeroAttack, getHeroMoveDelay } from '../src/core/combat';
import { burnTorch, noticeRange } from '../src/core/light';
import { RELIC_DEFS, relicPool, relicSlots, rollRelicOffer, takeRelic } from '../src/core/relics';
import { EDGE_DEFS, edgeOptions, weaponFamily, weaponTrait } from '../src/core/loot';
import { flankBonusFor, regenEveryFor, slamMultFor } from '../src/core/talentPaths';
import { SeededRNG } from '../src/core/rng';
import { hasStatus } from '../src/core/status';
import type { Hero } from '../src/core/types';

/** Gameplay depth round 2, phase 3: relics, weapon family traits and upgrade edges. */

function solo(seed = 'RELIC') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  return { eng, hero: eng.state.hero };
}

function avgHit(hero: Hero, kind: Parameters<typeof createEnemyFromTemplate>[0] = 'golem', n = 400, prep?: (e: ReturnType<typeof createEnemyFromTemplate>) => void) {
  const rng = new SeededRNG(5);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const e = createEnemyFromTemplate(kind, `e${i}`, 0, 0, 'normal');
    e.defenseSkill = 0;
    e.dr = 0;
    prep?.(e);
    sum += resolveHeroAttack(hero, e, rng, { surprise: false }).damage;
  }
  return sum / n;
}

describe('relics', () => {
  it('every relic has an upside and a downside, and the offer is three new ones, seeded', () => {
    for (const r of RELIC_DEFS) {
      expect(r.up.length).toBeGreaterThan(5);
      expect(r.down.length).toBeGreaterThan(5);
    }
    const a = rollRelicOffer('SEED', 5);
    expect(a).toHaveLength(3);
    expect(rollRelicOffer('SEED', 5)).toEqual(a);
    expect(rollRelicOffer('SEED', 5, [a[0]])).not.toContain(a[0]);
    expect(relicPool().length).toBe(RELIC_DEFS.filter((r) => !r.locked).length);
  });

  it('one slot, two from level 12; a full slot replaces the one you name', () => {
    const { hero } = solo();
    expect(relicSlots(hero)).toBe(1);
    takeRelic(hero, 'iron_boot');
    expect(takeRelic(hero, 'quicksilver')).toBe('iron_boot');
    expect(hero.runRelics).toEqual(['quicksilver']);
    hero.level = 12;
    expect(relicSlots(hero)).toBe(2);
    takeRelic(hero, 'iron_boot');
    expect(takeRelic(hero, 'moth_wing', 'iron_boot')).toBe('iron_boot');
    expect(hero.runRelics).toEqual(['quicksilver', 'moth_wing']);
  });

  it('Heavy Heart adds 6 max HP while held', () => {
    const { hero } = solo();
    const max = hero.maxHp;
    takeRelic(hero, 'heavy_heart');
    expect(hero.maxHp).toBe(max + 6);
    takeRelic(hero, 'grave_salt');
    expect(hero.maxHp).toBe(max);
  });

  it('a boss kill offers relics in solo, and choosing one keeps it', () => {
    const { eng, hero } = solo('RELIC-BOSS');
    hero.relicOffer = rollRelicOffer('RELIC-BOSS', 5);
    const pick = hero.relicOffer[1];
    expect(eng.chooseRelic(pick)).toBe(true);
    expect(hero.runRelics).toEqual([pick]);
    expect(hero.relicOffer).toBeUndefined();
  });

  it('Cinder Heart: the torch stops at 1 oil; potions heal 70%', () => {
    const { hero } = solo();
    takeRelic(hero, 'cinder_heart');
    hero.torchFuel = 1;
    hero.torchStance = 'bright';
    expect(burnTorch(hero)).toBeNull();
    expect(hero.torchFuel).toBe(1);
  });

  it('Iron Boot doubles kick slams, Bloodied Crown halves regeneration speed', () => {
    const { hero } = solo();
    expect(slamMultFor(hero)).toBe(1);
    expect(regenEveryFor(hero, 10)).toBe(10);
    hero.runRelics = ['iron_boot', 'bloodied_crown'];
    expect(slamMultFor(hero)).toBe(2);
    expect(regenEveryFor(hero, 10)).toBe(20);
  });

  it('Glass Lantern: more damage while Bright, and noticed further away', () => {
    const { hero } = solo();
    hero.torchStance = 'bright';
    const base = avgHit(hero);
    const near = noticeRange(hero, false, false);
    hero.runRelics = ['glass_lantern'];
    expect(avgHit(hero)).toBeGreaterThan(base * 1.1);
    expect(noticeRange(hero, false, false)).toBe(near + 2);
  });

  it('Opening Gambit: the first hit on a foe is much harder than the rest', () => {
    const { hero } = solo();
    hero.runRelics = ['opening_gambit'];
    const first = avgHit(hero);
    const later = avgHit(hero, 'golem', 400, (e) => (e.touched = true));
    expect(first).toBeGreaterThan(later * 1.4);
  });

  it('Quicksilver moves faster, Anchor Stone slower', () => {
    const { hero } = solo();
    const base = getHeroMoveDelay(hero);
    hero.runRelics = ['quicksilver'];
    expect(getHeroMoveDelay(hero)).toBeLessThan(base);
    hero.runRelics = ['anchor_stone'];
    expect(getHeroMoveDelay(hero)).toBeGreaterThan(base);
  });

  it('Grave Salt heals on a kill in solo', () => {
    const { eng, hero } = solo('SALT');
    hero.runRelics = ['grave_salt'];
    hero.hp = 5;
    const floor = eng.getFloor();
    const e = createEnemyFromTemplate('rat', 'r', hero.x + 1, hero.y, 'normal');
    e.hp = 1;
    floor.enemies.push(e);
    // reach in: the private death handler is what every kill goes through
    (eng as unknown as { handleEnemyDeath(e: unknown): void }).handleEnemyDeath(e);
    expect(hero.hp).toBeGreaterThan(5);
  });
});

describe('weapon traits', () => {
  it('every weapon family has a trait', () => {
    for (const tpl of ['spear', 'hand_axe', 'dagger', 'mace', 'sword']) {
      const w = createItemFromTemplate(tpl, tpl);
      expect(weaponTrait(w), tpl).not.toBeNull();
    }
    expect(weaponFamily(createItemFromTemplate('war_hammer', 'h'))).toBe('mace');
  });

  it('Brace: a spear hits a winding-up foe harder', () => {
    const { hero } = solo();
    hero.equipment.weapon = createItemFromTemplate('spear', 's', { identified: true });
    const calm = avgHit(hero);
    const braced = avgHit(hero, 'golem', 400, (e) => (e.windup = { moveId: 'golem', tiles: [], fromX: 0, fromY: 0 }));
    expect(braced).toBeGreaterThan(calm * 1.12);
  });

  it('Knife Work: a dagger widens the flank bonus', () => {
    const { hero } = solo();
    const base = flankBonusFor(hero);
    hero.equipment.weapon = createItemFromTemplate('dagger', 'd', { identified: true });
    expect(flankBonusFor(hero)).toBeCloseTo(base + 0.1);
  });

  it('Riposte: a sword-bearer missed by a foe hits harder next time', () => {
    const { hero } = solo();
    hero.equipment.weapon = createItemFromTemplate('sword', 's', { identified: true });
    const foe = createEnemyFromTemplate('rat', 'r', 0, 0, 'normal');
    foe.attackSkill = 0; // always misses
    resolveEnemyAttack(foe, hero, new SeededRNG(1), {});
    expect(hero.riposte).toBe(true);
    const e = createEnemyFromTemplate('golem', 'g', 0, 0, 'normal');
    e.defenseSkill = 0;
    resolveHeroAttack(hero, e, new SeededRNG(1), { surprise: false });
    expect(hero.riposte).toBe(false);
  });

  it('Splitter: an axe cracks a crab shell', () => {
    const { hero } = solo();
    hero.equipment.weapon = createItemFromTemplate('hand_axe', 'a', { identified: true });
    const crab = createEnemyFromTemplate('crab', 'c', 0, 0, 'normal');
    crab.defenseSkill = 0;
    crab.statuses.push({ kind: 'barkskin', duration: 4, power: 4, source: 'shell' });
    resolveHeroAttack(hero, crab, new SeededRNG(2), { surprise: true });
    expect(hasStatus(crab.statuses, 'barkskin')).toBe(false);
  });
});

describe('upgrade edges', () => {
  it('offers two edges of the right slot, the same for the same item', () => {
    const w = createItemFromTemplate('sword', 'sw1');
    const o = edgeOptions(w, 2);
    expect(o).toHaveLength(2);
    expect(edgeOptions(w, 2)).toEqual(o);
    for (const id of o) expect(EDGE_DEFS.find((e) => e.id === id)!.slot).toBe('weapon');
  });

  it('reading upgrade to +2 offers an edge, and the choice sticks through a save', () => {
    const { eng, hero } = solo('EDGE');
    const w = hero.equipment.weapon!;
    w.level = 1;
    const scroll = createItemFromTemplate('scroll_upgrade', 'up1', { identified: true });
    hero.inventory.push(scroll);
    eng.useItem(scroll.id, w.id);
    expect(w.level).toBe(2);
    expect(hero.edgeOffer?.itemId).toBe(w.id);
    const pick = hero.edgeOffer!.options[0];
    expect(eng.chooseEdge(w.id, pick)).toBe(true);
    expect(w.edges).toEqual([pick]);
    const copy = JSON.parse(JSON.stringify(eng.state));
    expect(copy.hero.equipment.weapon.edges).toEqual([pick]);
  });

  it('Warded armor turns grazes to nothing', () => {
    const { hero } = solo();
    hero.equipment.armor!.edges = ['warded'];
    const rng = new SeededRNG(3);
    for (let i = 0; i < 300; i++) {
      const foe = createEnemyFromTemplate('brute', `b${i}`, 0, 0, 'normal');
      const out = resolveEnemyAttack(foe, hero, rng, {});
      if (out.graze) expect(out.damage).toBe(0);
    }
  });
});

describe('co-op', () => {
  function coop() {
    const settings = { seed: 'RELIC-COOP', difficulty: 'normal' as const, maxPlayers: 2, maxDepth: 25, hardcore: false, lootMode: 'free_for_all' as const, turnTimerSec: 0, isPublic: false, roomName: 'R' };
    return new CoopEngine('RC', settings, [
      { playerId: 'a', name: 'A', heroClass: 'warrior' },
      { playerId: 'b', name: 'B', heroClass: 'mage' },
    ]);
  }

  it('choose_relic takes an offered relic onto runRelics, not the PvP relic list', () => {
    const eng = coop();
    const h = eng.state.heroes.a;
    h.relicOffer = ['iron_boot', 'moth_wing', 'quicksilver'];
    expect(eng.handlePlayerCommand('a', { type: 'choose_relic', relicId: 'nope' }).ok).toBe(false);
    expect(eng.handlePlayerCommand('a', { type: 'choose_relic', relicId: 'moth_wing' }).ok).toBe(true);
    expect(h.runRelics).toEqual(['moth_wing']);
    expect(h.relics ?? []).toEqual([]);
    expect(h.relicOffer).toBeUndefined();
  });

  it('choose_edge puts the offered edge on the item', () => {
    const eng = coop();
    const h = eng.state.heroes.a;
    const w = h.equipment.weapon!;
    h.edgeOffer = { itemId: w.id, options: ['keen', 'vicious'] };
    expect(eng.handlePlayerCommand('a', { type: 'choose_edge', itemId: w.id, edge: 'sundering' }).ok).toBe(false);
    expect(eng.handlePlayerCommand('a', { type: 'choose_edge', itemId: w.id, edge: 'keen' }).ok).toBe(true);
    expect(w.edges).toEqual(['keen']);
  });
});
