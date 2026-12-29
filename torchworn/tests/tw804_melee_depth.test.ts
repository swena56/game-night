import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { useWeaponArt } from '../src/core/actions/heroActions';
import { awardOpeningCharge, heroBracedCovers, WEAPON_ART_BASE_MULT, WEAPON_ART_MOMENT_MULT, weaponArtMoment } from '../src/core/combatTactics';
import { GameEngine } from '../src/core/engine';
import { resolveWindup, type MoveCtx } from '../src/core/enemyMoves';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { applyStatus } from '../src/core/status';
import { TileType, type DungeonFloor, type EnemyKind, type Hero } from '../src/core/types';

function flatSolo(heroClass: 'warrior' | 'mage' | 'rogue' | 'huntress' | 'duelist' = 'warrior') {
  const eng = new GameEngine({ seed: 'TW804-SOLO', difficulty: 'normal', heroClass, maxDepth: 10 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  for (let y = cy - 4; y <= cy + 4; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.trap = undefined;
      t.fire = 0;
      t.toxicGas = 0;
      t.visible = true;
      t.explored = true;
    }
  }
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.strength = 18;
  hero.weaponCharges = hero.maxWeaponCharges = 3;
  // Remove RNG variance during damage comparisons.
  ((eng as unknown) as { rng: { normalInt: (min: number) => number; chance: () => boolean; float: (a: number) => number } }).rng.normalInt = (min) => min;
  ((eng as unknown) as { rng: { chance: () => boolean } }).rng.chance = () => true;
  ((eng as unknown) as { rng: { float: (a: number) => number } }).rng.float = () => 999;
  return { eng, floor, hero, cx, cy };
}

function addFoe(floor: DungeonFloor, template: EnemyKind, id: string, x: number, y: number, alert = true) {
  const e = createEnemyFromTemplate(template, id, x, y, 'normal');
  e.hp = e.maxHp = 500;
  e.dr = 0;
  e.aiState = alert ? 'hunting' : 'wandering';
  e.alerted = alert;
  floor.enemies.push(e);
  return e;
}

describe('TW-804 weapon art moments across all families', () => {
  it('Sword Moment fires at 180% when 2+ adjacent foes can be cleaved vs 115% solo', () => {
    const solo = flatSolo('warrior');
    solo.hero.equipment.weapon = createItemFromTemplate('worn_shortsword', 'w_sword', { identified: true });
    const a = addFoe(solo.floor, 'rat', 'a', solo.cx + 1, solo.cy);
    expect(weaponArtMoment(solo.floor, solo.hero, a).active).toBe(false);
    expect(solo.eng.useWeaponArt(a.x, a.y)).toBe(true);
    const plainDmg = 500 - a.hp;

    const duo = flatSolo('warrior');
    duo.hero.equipment.weapon = createItemFromTemplate('worn_shortsword', 'w_sword2', { identified: true });
    const m1 = addFoe(duo.floor, 'rat', 'm1', duo.cx + 1, duo.cy);
    addFoe(duo.floor, 'rat', 'm2', duo.cx, duo.cy + 1);
    expect(weaponArtMoment(duo.floor, duo.hero, m1).active).toBe(true);
    expect(duo.eng.useWeaponArt(m1.x, m1.y)).toBe(true);
    const momentDmg = 500 - m1.hp;

    expect(momentDmg / plainDmg).toBeGreaterThanOrEqual(WEAPON_ART_MOMENT_MULT / WEAPON_ART_BASE_MULT - 0.1);
  });

  it('in a match an art is worth the same every time: a duel hardly ever offers a Moment', () => {
    const dealt = (pvp: boolean, alert: boolean) => {
      const { eng, floor, hero, cx, cy } = flatSolo('rogue');
      hero.equipment.weapon = createItemFromTemplate('dagger', 'w_dagger', { identified: true });
      const foe = addFoe(floor, 'rat', 'a', cx + 1, cy, alert);
      let dmg = 0;
      const rng = (eng as unknown as { rng: SeededRNG }).rng;
      expect(useWeaponArt({ floor, hero, rng, events: new EventBus(), log: () => {}, enemyAt: () => foe, hit: (_t, n) => { dmg = n; }, pvp }, foe.x, foe.y)).toBe(true);
      return dmg;
    };
    expect(dealt(true, true)).toBe(dealt(true, false));
    expect(dealt(false, true)).toBeLessThan(dealt(false, false));
    expect(dealt(true, true)).toBeGreaterThan(dealt(false, true) * 1.4);
  });

  it('an axe wants a guard at its post: the same guard alone is no Moment', () => {
    const { eng, floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('hand_axe', 'w_axe', { identified: true });
    const guard = addFoe(floor, 'prison_guard', 'g', cx + 1, cy);
    expect(weaponArtMoment(floor, hero, guard).active).toBe(false);
    addFoe(floor, 'rat', 'kept', cx + 2, cy);
    expect(weaponArtMoment(floor, hero, guard).active).toBe(true);
    expect(eng.useWeaponArt(guard.x, guard.y)).toBe(true);
  });

  it('the Mirror Shackle feeds a full torch, and never takes from it', () => {
    const { eng, floor, hero, cx, cy } = flatSolo('warrior');
    hero.runRelics = ['mirror_shackle'];
    const [m1] = [addFoe(floor, 'rat', 'm1', cx + 1, cy), addFoe(floor, 'rat', 'm2', cx, cy + 1)];
    hero.torchFuel = 440;
    expect(eng.useWeaponArt(m1.x, m1.y)).toBe(true);
    expect(hero.torchFuel).toBeGreaterThanOrEqual(440);
  });

  it('Spear Moment triggers on wind-ups or two lined-up foes', () => {
    const { eng, floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('spear', 'w_spear', { identified: true });
    const f1 = addFoe(floor, 'rat', 'f1', cx + 1, cy);
    expect(weaponArtMoment(floor, hero, f1).active).toBe(false);
    f1.windup = { moveId: 'gnoll', tiles: [{ x: cx, y: cy }], fromX: f1.x, fromY: f1.y, name: 'Charge', icon: '!', counter: 'step aside' };
    expect(weaponArtMoment(floor, hero, f1).active).toBe(true);

    f1.windup = undefined;
    const f2 = addFoe(floor, 'rat', 'f2', cx + 2, cy);
    expect(weaponArtMoment(floor, hero, f2).active).toBe(true);
    expect(eng.useWeaponArt(f2.x, f2.y)).toBe(true);
    expect(f1.hp).toBeLessThan(500);
    expect(f2.hp).toBeLessThan(500);
  });

  it('Axe Moment triggers against armored, shielded, or barkskin foes', () => {
    const { floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('hand_axe', 'w_axe', { identified: true });
    const e = addFoe(floor, 'rat', 'e', cx + 1, cy);
    expect(weaponArtMoment(floor, hero, e).active).toBe(false);
    applyStatus(e.statuses, 'barkskin', 3, 1, 'shell');
    expect(weaponArtMoment(floor, hero, e).active).toBe(true);
  });

  it('Dagger Moment triggers on unseen or flanked foes', () => {
    const { floor, hero, cx, cy } = flatSolo('rogue');
    hero.equipment.weapon = createItemFromTemplate('dagger', 'w_dag', { identified: true });
    const e = addFoe(floor, 'rat', 'e', cx + 1, cy, true);
    expect(weaponArtMoment(floor, hero, e, { surprise: false }).active).toBe(false);
    expect(weaponArtMoment(floor, hero, e, { surprise: true }).active).toBe(true);
    const ally: Hero = { ...hero, id: 'coop-mate', x: cx + 2, y: cy };
    expect(weaponArtMoment(floor, hero, e, { surprise: false, allies: [ally] }).active).toBe(true);
  });

  it('Mace Moment triggers on recovering, staggered, or riposte-ready foes', () => {
    const { floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('mace', 'w_mace', { identified: true });
    const e = addFoe(floor, 'rat', 'e', cx + 1, cy);
    expect(weaponArtMoment(floor, hero, e).active).toBe(false);
    e.recoveryTurns = 1;
    expect(weaponArtMoment(floor, hero, e).active).toBe(true);
    e.recoveryTurns = 0;
    e.riposteReady = true;
    expect(weaponArtMoment(floor, hero, e).active).toBe(true);
  });

  it('An axe wants a guard to split, not just any tough foe', () => {
    const { floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('hand_axe', 'w_axe', { identified: true });
    const thief = addFoe(floor, 'thief', 't', cx + 1, cy);
    thief.dr = 12;
    expect(weaponArtMoment(floor, hero, thief).active).toBe(false);
    for (const kind of ['prison_guard', 'crab', 'brute', 'golem'] as const) expect(weaponArtMoment(floor, hero, addFoe(floor, kind, kind, cx, cy + 1)).active, kind).toBe(true);
  });

  it('A mace wants a foe with nowhere to give ground', () => {
    const { floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('mace', 'w_mace', { identified: true });
    const e = addFoe(floor, 'rat', 'e', cx + 1, cy);
    expect(weaponArtMoment(floor, hero, e).active).toBe(false);
    floor.tiles[cy * floor.width + cx + 2].type = TileType.Wall;
    expect(weaponArtMoment(floor, hero, e).active).toBe(true);
    floor.tiles[cy * floor.width + cx + 2].type = TileType.Floor;
    addFoe(floor, 'rat', 'behind', cx + 2, cy);
    expect(weaponArtMoment(floor, hero, e).active).toBe(true);
  });

  it('A spear meets a foe two tiles off as it comes, not one that is held', () => {
    const { floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('spear', 'w_spear', { identified: true });
    const e = addFoe(floor, 'rat', 'e', cx + 2, cy);
    expect(weaponArtMoment(floor, hero, e).active).toBe(true);
    applyStatus(e.statuses, 'rooted', 3, 1, 'test');
    expect(weaponArtMoment(floor, hero, e).active).toBe(false);
  });

  it('A sword sweeps on into a foe beside its target', () => {
    const { eng, floor, hero, cx, cy } = flatSolo('warrior');
    hero.equipment.weapon = createItemFromTemplate('worn_shortsword', 'w_sword', { identified: true });
    const a = addFoe(floor, 'rat', 'a', cx + 1, cy);
    const b = addFoe(floor, 'rat', 'b', cx + 2, cy);
    expect(weaponArtMoment(floor, hero, a).active).toBe(true);
    expect(eng.useWeaponArt(a.x, a.y)).toBe(true);
    expect(b.hp).toBeLessThan(500);
  });

  it('A brace is set against whoever marked the hero, not the nearest foe, alone and in a party', () => {
    const { eng, floor, hero, cx, cy } = flatSolo('warrior');
    addFoe(floor, 'rat', 'near', cx - 1, cy);
    const far = addFoe(floor, 'gnoll', 'far', cx + 3, cy);
    const wind = { moveId: 'gnoll', tiles: [{ x: cx, y: cy }], fromX: far.x, fromY: far.y, name: 'Charge', icon: '!', counter: 'step aside' };
    far.windup = wind;
    expect(eng.brace()).toBe(true);
    expect([hero.facingX, hero.facingY]).toEqual([1, 0]);

    const settings: CoopRoomSettings = { seed: 'TW804-BR', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'T', mode: 'coop' } as CoopRoomSettings;
    const coop = new CoopEngine('TW804B', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]);
    const f = coop.getFloor();
    const h = coop.state.heroes.a;
    f.enemies = [];
    for (let dx = -2; dx <= 3; dx++) { const t = f.tiles[h.y * f.width + h.x + dx]; if (t) { t.type = TileType.Floor; t.visible = true; } }
    addFoe(f, 'rat', 'near', h.x - 1, h.y);
    const g = addFoe(f, 'gnoll', 'far', h.x + 3, h.y);
    g.windup = { ...wind, tiles: [{ x: h.x, y: h.y }], fromX: g.x, fromY: g.y };
    void coop.handlePlayerCommand('a', { type: 'brace' }, { confirm: true });
    expect([h.facingX, h.facingY]).toEqual([1, 0]);
  });
});

describe('TW-804 opening charge refund & universal Brace riposte (solo + co-op)', () => {
  it('two opening blows refund +1 weapon art charge cleanly in both solo and co-op', () => {
    const solo = flatSolo('warrior');
    solo.hero.weaponCharges = 0;
    solo.hero.maxWeaponCharges = 2;
    const f1 = addFoe(solo.floor, 'rat', 'r1', solo.cx + 1, solo.cy);
    applyStatus(f1.statuses, 'paralysis', 3, 1, 'test');
    solo.eng.moveOrAct(1, 0);
    expect(solo.hero.artHalfCharge).toBe(true);
    expect(solo.hero.weaponCharges).toBe(0);

    solo.eng.moveOrAct(1, 0);
    expect(solo.hero.artHalfCharge).toBe(false);
    expect(solo.hero.weaponCharges).toBe(1);

    // Helper directly caps at maxWeaponCharges
    expect(awardOpeningCharge({ ...solo.hero, weaponCharges: 2, maxWeaponCharges: 2 })).toBe(false);

    // Co-op parity
    const settings: CoopRoomSettings = { seed: 'TW804-COOP', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'T' };
    const coop = new CoopEngine('TW804', settings, [
      { playerId: 'a', name: 'A', heroClass: 'warrior' },
      { playerId: 'b', name: 'B', heroClass: 'mage' },
    ]);
    const cFloor = coop.getFloor();
    const ha = coop.state.heroes.a;
    const hb = coop.state.heroes.b;
    for (let dx = -2; dx <= 2; dx++) cFloor.tiles[ha.y * cFloor.width + ha.x + dx].type = TileType.Floor;
    ha.weaponCharges = 0;
    ha.maxWeaponCharges = 2;
    const target = addFoe(cFloor, 'rat', 'coop_rat', ha.x + 1, ha.y);
    target.hp = target.maxHp = 5000;
    target.defenseSkill = 0;
    cFloor.enemies = [target];
    applyStatus(target.statuses, 'paralysis', 5, 1, 'test');
    ((coop as unknown) as { rng: { float: () => number; chance: () => boolean } }).rng.float = () => 999;
    ((coop as unknown) as { rng: { chance: () => boolean } }).rng.chance = () => true;
    hb.x = ha.x + 2;
    hb.y = ha.y;
    coop.state.turnMode = 'exploration';
    expect(coop.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    coop.handlePlayerCommand('b', { type: 'wait' });
    expect(ha.artHalfCharge).toBe(true);
    expect(coop.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    coop.handlePlayerCommand('b', { type: 'wait' });
    expect(ha.artHalfCharge).toBe(false);
    expect(ha.weaponCharges).toBe(1);
    void target;
  });

  it('Bracing toward a winding-up foe leaves enemy.riposteReady = true even without a shield', () => {
    const { eng, floor, hero, cx, cy } = flatSolo('rogue');
    expect(hero.maxShield).toBe(0);
    const foe = addFoe(floor, 'gnoll', 'g1', cx + 1, cy);
    foe.attackSkill = 999;
    foe.minDmg = foe.maxDmg = 20;
    expect(eng.brace()).toBe(true);
    expect(heroBracedCovers(hero, foe.x, foe.y)).toBe(true);
    foe.windup = {
      moveId: 'gnoll',
      tiles: [{ x: cx, y: cy }],
      fromX: foe.x,
      fromY: foe.y,
      name: 'Gnoll Charge',
      icon: '🐗',
      counter: 'step aside',
    };
    const logs: string[] = [];
    const ctx: MoveCtx = {
      enemy: foe,
      floor,
      hero,
      canSeeHero: true,
      dist: 1,
      rng: new SeededRNG('TW804-BRACE'),
      dmgMult: 1,
      events: new EventBus(),
      cb: {
        addLog: (msg) => logs.push(msg),
        damageHero: (n) => { hero.hp -= n; },
        damageEnemy: () => {},
        alertFloor: () => {},
      },
    };
    resolveWindup(ctx);
    expect(foe.riposteReady).toBe(true);
    expect(logs.some((m) => m.includes('brace catches'))).toBe(true);
  });
});
