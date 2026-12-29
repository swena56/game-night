import { describe, expect, it } from 'vitest';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createItemFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import {
  FOOD_FILL,
  HUNGER_HUNGRY,
  HUNGER_MAX,
  HUNGER_PECKISH,
  HUNGER_RATE,
  HUNGER_STARVING,
  hungerOf,
  hungerStage,
  renderOilFor,
  tickHunger,
} from '../src/core/hunger';
import { TORCH_MAX, torchFuel } from '../src/core/light';
import { TileType, type DungeonFloor } from '../src/core/types';

/** Hunger alongside the torch: a slower second need that weakens but never kills. */

function clearRoom(floor: DungeonFloor, cx: number, cy: number) {
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.sconces = [];
  floor.questNpc = undefined;
  for (let y = cy - 7; y <= cy + 7; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
}

function solo(seed = 'HUNGER') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, hero: eng.state.hero };
}

describe('hunger rules', () => {
  it('fills by torch stance: lit is the baseline, doused slower, guttering faster', () => {
    const { hero } = solo();
    expect(hungerOf(hero)).toBe(0);
    tickHunger(hero);
    expect(hungerOf(hero)).toBe(HUNGER_RATE.lit);
    hero.hunger = 0;
    hero.torchStance = 'doused';
    tickHunger(hero);
    expect(hungerOf(hero)).toBe(HUNGER_RATE.doused);
    hero.hunger = 0;
    hero.torchStance = 'bright';
    hero.torchFuel = 0;
    tickHunger(hero);
    expect(hungerOf(hero)).toBe(HUNGER_RATE.guttering);
  });

  it('reports each stage line once and caps at the max', () => {
    const { hero } = solo();
    hero.hunger = HUNGER_PECKISH - 0.1;
    expect(tickHunger(hero)).toBe('peckish');
    hero.hunger = HUNGER_HUNGRY - 0.1;
    expect(tickHunger(hero)).toBe('hungry');
    expect(tickHunger(hero)).toBeNull();
    hero.hunger = HUNGER_STARVING - 0.1;
    expect(tickHunger(hero)).toBe('starving');
    hero.hunger = HUNGER_MAX;
    tickHunger(hero);
    expect(hungerOf(hero)).toBe(HUNGER_MAX);
    expect(hungerStage(hero)).toBe('starving');
  });
});

describe('solo', () => {
  it('hunger grows as turns pass, and eating takes it down', () => {
    const { eng, hero } = solo();
    for (let i = 0; i < 20; i++) eng.waitTurn();
    expect(hungerOf(hero)).toBeGreaterThan(0);
    hero.hunger = 400;
    hero.inventory.push(createItemFromTemplate('ration', 'r1'));
    expect(eng.useItem('r1')).toBe(true);
    expect(hungerOf(hero)).toBeLessThanOrEqual(400 - FOOD_FILL.ration + 2);
  });

  it('hungry stops natural regeneration; fed heroes still mend', () => {
    const fed = solo();
    fed.hero.hp = fed.hero.maxHp - 5;
    for (let i = 0; i < 30; i++) fed.eng.waitTurn();
    expect(fed.hero.hp).toBeGreaterThan(fed.hero.maxHp - 5);

    const hungry = solo();
    hungry.hero.hunger = HUNGER_HUNGRY + 10;
    hungry.hero.hp = hungry.hero.maxHp - 5;
    for (let i = 0; i < 30; i++) hungry.eng.waitTurn();
    expect(hungry.hero.hp).toBe(hungry.hero.maxHp - 5);
  });

  it('starving drains health but never below 1 HP', () => {
    const { eng, hero } = solo();
    hero.hunger = HUNGER_MAX;
    const hp = hero.hp;
    for (let i = 0; i < 45; i++) eng.waitTurn();
    expect(hero.hp).toBeLessThan(hp);
    hero.hp = 2;
    for (let i = 0; i < 60; i++) eng.waitTurn();
    expect(hero.hp).toBe(1);
    expect(eng.state.status).toBe('playing');
  });

  it('a fed hero loses no health', () => {
    const { eng, hero } = solo();
    hero.hunger = 0;
    hero.hp = hero.maxHp;
    for (let i = 0; i < 60; i++) eng.waitTurn();
    expect(hero.hp).toBe(hero.maxHp);
  });

  it('starving halves the weapon-charge recharge', () => {
    const a = solo();
    const b = solo();
    b.hero.hunger = HUNGER_MAX;
    for (const s of [a, b]) {
      s.hero.weaponCharges = 0;
      s.hero.weaponChargeAccum = 0;
    }
    for (let i = 0; i < 12; i++) {
      a.eng.waitTurn();
      b.eng.waitTurn();
    }
    expect(a.hero.weaponCharges).toBeGreaterThan(b.hero.weaponCharges);
  });

  it('food can be rendered into oil instead of eaten', () => {
    const { eng, hero } = solo();
    hero.torchFuel = 50;
    hero.hunger = 100;
    hero.inventory.push(createItemFromTemplate('ration', 'r2'));
    expect(eng.renderFood('r2')).toBe(true);
    expect(torchFuel(hero)).toBeGreaterThanOrEqual(50 + renderOilFor('ration') - 3);
    expect(hungerOf(hero)).toBeGreaterThanOrEqual(100);
    expect(hero.inventory.some((i) => i.id === 'r2')).toBe(false);
    hero.inventory.push(createItemFromTemplate('oil_flask', 'o1'));
    expect(eng.renderFood('o1')).toBe(false);
  });

  it('a pre-torch save turns its hunger into oil once and starts the new meter fed', () => {
    const { eng } = solo();
    const raw = JSON.parse(JSON.stringify(eng.state));
    delete raw.hero.torchFuel;
    raw.hero.hunger = 300;
    const s = migrateSaveState(raw);
    expect(s.hero.torchFuel).toBe(TORCH_MAX - 300);
    expect(s.hero.hunger).toBe(0);

    const raw2 = JSON.parse(JSON.stringify(eng.state));
    raw2.hero.hunger = 250;
    raw2.hero.torchFuel = 100;
    const s2 = migrateSaveState(raw2);
    expect(s2.hero.hunger).toBe(250);
    expect(s2.hero.torchFuel).toBe(100);
  });

  it('every other floor leaves a ration on the ground', () => {
    const f2 = generateFloor(2, 12345, 'normal', (() => { let n = 0; return () => `i${n++}`; })(), 25);
    expect(f2.groundItems.some((g) => g.item.templateId === 'ration')).toBe(true);
  });
});

describe('co-op', () => {
  const settings = (mode?: CoopRoomSettings['mode']): CoopRoomSettings => ({
    seed: 'HUNGER', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Hunger', mode,
  });

  it('hunger ticks in a party, food fills it and render_food feeds the torch', () => {
    const eng = new CoopEngine('HGC', settings(), [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const h = eng.state.heroes.p1;
    for (let i = 0; i < 6; i++) eng.handlePlayerCommand('p1', { type: 'wait' });
    expect(hungerOf(h)).toBeGreaterThan(0);
    h.torchFuel = 20;
    h.inventory.push(createItemFromTemplate('ration', 'r3'));
    expect(eng.handlePlayerCommand('p1', { type: 'render_food', itemId: 'r3' }).ok).toBe(true);
    expect(torchFuel(h)).toBeGreaterThan(100);
    h.hunger = 400;
    h.inventory.push(createItemFromTemplate('ration', 'r4'));
    expect(eng.handlePlayerCommand('p1', { type: 'use_item', itemId: 'r4' }).ok).toBe(true);
    expect(hungerOf(h)).toBeLessThan(200);
  });

  it('competitive matches have no hunger', () => {
    const eng = new CoopEngine('HGM', settings('crucible'), [
      { playerId: 'a', name: 'A', heroClass: 'warrior', isBot: true },
      { playerId: 'b', name: 'B', heroClass: 'rogue', isBot: true },
    ]);
    const h = eng.state.heroes.a;
    for (let i = 0; i < 10; i++) eng.handlePlayerCommand('a', { type: 'wait' });
    expect(hungerOf(h)).toBe(0);
  });
});
