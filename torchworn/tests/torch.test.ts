import { describe, expect, it } from 'vitest';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import {
  burnTorch,
  effectiveStance,
  noticeRange,
  OIL_FLASK,
  SCONCE_KINDLE,
  STANCE_NOTICE,
  TORCH_MAX,
  torchFuel,
  torchViewRadius,
} from '../src/core/light';
import { TileType, type DungeonFloor, type Hero } from '../src/core/types';

/** Gameplay depth phase 2: the torch replaces hunger. */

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

function solo(seed = 'TORCH') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, hero: eng.state.hero, cx, cy };
}

describe('torch rules', () => {
  it('a new hero starts bright with a full torch, and the stance sets the burn', () => {
    const { hero } = solo();
    expect(torchFuel(hero)).toBe(TORCH_MAX);
    expect(effectiveStance(hero)).toBe('bright');
    burnTorch(hero);
    expect(torchFuel(hero)).toBe(TORCH_MAX - 1);
    hero.torchStance = 'low';
    burnTorch(hero);
    expect(torchFuel(hero)).toBe(TORCH_MAX - 1.5);
    hero.torchStance = 'doused';
    burnTorch(hero);
    expect(torchFuel(hero)).toBe(TORCH_MAX - 1.5);
  });

  it('sight and notice range shrink with the flame; firelight shows you anyway; guttering is dark', () => {
    const h = { torchFuel: 200, torchStance: 'bright', hunger: 0 } as Pick<Hero, 'torchFuel' | 'torchStance' | 'hunger'>;
    expect(torchViewRadius(h, 8)).toBe(8);
    expect(noticeRange(h, false, false)).toBe(STANCE_NOTICE.bright);
    expect(noticeRange(h, false, true)).toBeGreaterThan(STANCE_NOTICE.bright);
    h.torchStance = 'low';
    expect(torchViewRadius(h, 8)).toBe(5);
    h.torchStance = 'doused';
    expect(torchViewRadius(h, 8)).toBe(2);
    expect(noticeRange(h, false, false)).toBe(2);
    expect(noticeRange(h, true, false)).toBe(STANCE_NOTICE.bright);
    h.torchStance = 'bright';
    h.torchFuel = 0;
    expect(effectiveStance(h)).toBe('doused');
  });

  it('old saves read their fuel from hunger', () => {
    const { eng } = solo();
    const raw = JSON.parse(JSON.stringify(eng.state));
    delete raw.hero.torchFuel;
    delete raw.hero.torchStance;
    raw.hero.hunger = 300;
    const s = migrateSaveState(raw);
    expect(s.hero.torchFuel).toBe(TORCH_MAX - 300);
    expect(s.hero.torchStance).toBe('bright');
  });
});

describe('solo', () => {
  it('the torch burns each turn; lamp oil refills it; food heals but does not refuel', () => {
    const { eng, hero } = solo();
    const start = torchFuel(hero);
    for (let i = 0; i < 10; i++) eng.waitTurn();
    expect(torchFuel(hero)).toBeLessThan(start);
    hero.torchFuel = 50;
    const oil = createItemFromTemplate('oil_flask', 'oil1');
    hero.inventory.push(oil);
    expect(eng.useItem('oil1')).toBe(true);
    expect(torchFuel(hero)).toBeCloseTo(Math.min(TORCH_MAX, 50 + OIL_FLASK) - 1, 0);
    hero.torchFuel = 50;
    hero.hp = Math.floor(hero.maxHp / 2);
    const stew = createItemFromTemplate('honeyed_stew', 'st1');
    hero.inventory.push(stew);
    expect(eng.useItem('st1')).toBe(true);
    expect(hero.hp).toBeGreaterThan(Math.floor(hero.maxHp / 2));
    expect(torchFuel(hero)).toBeLessThan(50);
  });

  it('a guttered torch costs no health, but wounds stop mending', () => {
    const { eng, hero } = solo();
    hero.torchFuel = 0;
    hero.hunger = 0;
    hero.hp = hero.maxHp;
    for (let i = 0; i < 40; i++) eng.waitTurn();
    expect(hero.hp).toBe(hero.maxHp);
    hero.torchFuel = 0;
    hero.hp = hero.maxHp - 5;
    for (let i = 0; i < 40; i++) eng.waitTurn();
    expect(hero.hp).toBe(hero.maxHp - 5);
  });

  it('kindling a cold sconce tops up the torch, once', () => {
    const { eng, hero, floor, cx, cy } = solo();
    floor.tiles[cy * floor.width + cx + 1].type = TileType.Wall;
    floor.sconces = [{ id: 'sc1', x: cx + 1, y: cy, fx: cx, fy: cy, lit: false, roomId: 0 }];
    hero.torchFuel = 100;
    eng.moveOrAct(1, 0);
    expect(floor.sconces[0].lit).toBe(true);
    expect(torchFuel(hero)).toBeGreaterThan(100 + SCONCE_KINDLE - 5);
  });

  it('doused: sight 2, a sleeping foe 3 tiles off stays asleep, and the torch does not burn', () => {
    const { eng, hero, floor, cx, cy } = solo();
    expect(eng.setTorchStance('doused')).toBe(true);
    const far = cx + 4;
    expect(floor.tiles[cy * floor.width + far].visible).toBe(false);
    const g = createEnemyFromTemplate('gnoll', 'g', cx + 3, cy, 'normal');
    g.aiState = 'sleeping';
    floor.enemies.push(g);
    const fuel = torchFuel(hero);
    for (let i = 0; i < 6; i++) eng.waitTurn();
    expect(torchFuel(hero)).toBe(fuel);
    expect(g.aiState).toBe('sleeping');
  });

  it('a bright torch gets you spotted from further off than a doused one', () => {
    const a = solo('TORCH-SPOT');
    const ga = createEnemyFromTemplate('gnoll', 'ga', a.cx + 5, a.cy, 'normal');
    ga.aiState = 'wandering';
    a.floor.enemies.push(ga);
    (a.eng as unknown as { initSchedulerForFloor: (f: DungeonFloor) => void }).initSchedulerForFloor(a.floor);
    a.eng.waitTurn();
    a.eng.waitTurn();
    expect(ga.aiState).toBe('hunting');

    const b = solo('TORCH-SPOT');
    b.eng.setTorchStance('doused');
    const gb = createEnemyFromTemplate('gnoll', 'gb', b.cx + 5, b.cy, 'normal');
    gb.aiState = 'wandering';
    b.floor.enemies.push(gb);
    (b.eng as unknown as { initSchedulerForFloor: (f: DungeonFloor) => void }).initSchedulerForFloor(b.floor);
    b.eng.waitTurn();
    b.eng.waitTurn();
    expect(gb.aiState).not.toBe('hunting');
  });
});

describe('co-op', () => {
  const settings = (mode?: CoopRoomSettings['mode']): CoopRoomSettings => ({
    seed: 'TORCH', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Torch', mode,
  });

  it('the stance command, lamp oil and the burn work the same in a party', () => {
    const eng = new CoopEngine('TRC', settings(), [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const h = eng.state.heroes.p1;
    expect(torchFuel(h)).toBe(TORCH_MAX);
    expect(eng.handlePlayerCommand('p1', { type: 'torch_stance', stance: 'low' }).ok).toBe(true);
    expect(h.torchStance).toBe('low');
    for (let i = 0; i < 4; i++) eng.handlePlayerCommand('p1', { type: 'wait' });
    expect(torchFuel(h)).toBeLessThan(TORCH_MAX);
    h.torchFuel = 10;
    const oil = createItemFromTemplate('oil_flask', 'o2');
    h.inventory.push(oil);
    expect(eng.handlePlayerCommand('p1', { type: 'use_item', itemId: 'o2' }).ok).toBe(true);
    expect(torchFuel(h)).toBeGreaterThan(200);
  });

  it('competitive matches keep their lit/doused switch and burn no oil', () => {
    const eng = new CoopEngine('TRM', settings('crucible'), [
      { playerId: 'a', name: 'A', heroClass: 'warrior', isBot: true },
      { playerId: 'b', name: 'B', heroClass: 'rogue', isBot: true },
    ]);
    const h = eng.state.heroes.a;
    expect(eng.handlePlayerCommand('a', { type: 'torch_stance', stance: 'doused' }).ok).toBe(false);
    const fuel = torchFuel(h);
    for (let i = 0; i < 5; i++) eng.handlePlayerCommand('a', { type: 'wait' });
    expect(torchFuel(h)).toBe(fuel);
  });
});
