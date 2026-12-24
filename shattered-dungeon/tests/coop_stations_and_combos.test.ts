/** Co-op through real commands: forge stations, campfire traders, combos that fire in play, and the wire's command list. */
import { describe, expect, it } from 'vitest';
import { isValidCommand } from '../server/roomManager';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { detonateBarrel } from '../src/core/actions/barrels';
import { TileType } from '../src/core/types';

const settings: CoopRoomSettings = { seed: 'station-coop', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Stations' };

/** Two heroes side by side in an open, empty patch of floor. */
function party(depth = 1) {
  const eng = new CoopEngine('STATNS', { ...settings }, (['mage', 'warrior'] as const).map((heroClass, i) => ({ playerId: `p${i + 1}`, name: `Hero${i + 1}`, heroClass, color: '#fff' })));
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.barrels = [];
  floor.stations = [];
  floor.campfires = [];
  floor.groundItems = [];
  const [a, b] = [eng.state.heroes.p1, eng.state.heroes.p2];
  for (let y = a.y - 3; y <= a.y + 3; y++) for (let x = a.x - 3; x <= a.x + 3; x++) {
    if (x < 1 || y < 1 || x >= floor.width - 1 || y >= floor.height - 1) continue;
    Object.assign(floor.tiles[y * floor.width + x], { type: TileType.Floor, visible: true, explored: true, fire: 0 });
  }
  Object.assign(b, { x: a.x, y: a.y + 1 });
  eng.recomputeAllFOV();
  eng.updateTurnMode();
  void depth;
  return { eng, floor, a, b };
}

describe('co-op stations and campfires', () => {
  it('works a bench once, for the hero beside it, and never by walking', () => {
    const { eng, floor, a } = party();
    floor.stations = [{ id: 'bench', kind: 'distillation', x: a.x + 1, y: a.y, roomId: 0, used: false }];
    a.inventory = a.inventory.filter((i) => i.category !== 'potion');
    a.inventory.push(createItemFromTemplate('potion_frost', 'frost', { quantity: 2 }));
    expect(eng.handlePlayerCommand('p1', { type: 'use_station', stationId: 'nope' }).ok).toBe(false);
    expect(eng.handlePlayerCommand('p1', { type: 'use_station', stationId: 'bench' }).ok).toBe(true);
    expect(floor.stations[0].used).toBe(true);
    expect(a.inventory.some((i) => i.id === 'frost')).toBe(false);
    expect(eng.handlePlayerCommand('p2', { type: 'use_station', stationId: 'bench' }).ok).toBe(false);
  });

  it('trades at a campfire with the party purse, once, and only when it covers the price', () => {
    const { eng, floor, a } = party();
    const offerItem = createItemFromTemplate('potion_healing', 'offer', { identified: true });
    floor.campfires = [{ id: 'camp', x: a.x + 1, y: a.y, roomId: 0, npc: { name: 'Tallow', title: 'Wandering Delver', greeted: true, traded: false, offerItem, price: 30 } }];
    eng.state.sharedGold = 10;
    expect(eng.handlePlayerCommand('p1', { type: 'use_station', stationId: 'camp' }).ok).toBe(false);
    eng.state.sharedGold = 50;
    expect(eng.handlePlayerCommand('p1', { type: 'use_station', stationId: 'camp' }).ok).toBe(true);
    expect(eng.state.sharedGold).toBe(20);
    expect(eng.handlePlayerCommand('p2', { type: 'use_station', stationId: 'camp' }).ok).toBe(false);
    expect(eng.state.sharedGold).toBe(20);
  });

  it('warms whoever waits beside a campfire', () => {
    const { eng, floor, a } = party();
    floor.campfires = [{ id: 'camp', x: a.x + 1, y: a.y, roomId: 0 }];
    a.hp = 1;
    eng.handlePlayerCommand('p1', { type: 'wait' });
    expect(a.hp).toBeGreaterThan(3);
  });
});

describe('combos', () => {
  it('a wand sets one up and a teammate sets it off, once, with no hand-written credit', () => {
    const { eng, floor, a, b } = party();
    const foe = createEnemyFromTemplate('gnoll', 'g', a.x + 1, a.y, 'normal');
    Object.assign(foe, { hp: 400, maxHp: 400, defenseSkill: 0, attackSkill: 0 });
    floor.enemies.push(foe);
    const wand = createItemFromTemplate('wand_frost', 'w', { identified: true });
    wand.charges = 3;
    a.inventory.push(wand);
    b.attackSkill = 999;
    const combos: { attackerId: string; setterId: string }[] = [];
    eng.events.subscribe((e) => { if (e.type === 'combo_assist') combos.push(e); });
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    const round = (c1: Parameters<typeof eng.handlePlayerCommand>[1], c2: Parameters<typeof eng.handlePlayerCommand>[1]) => {
      eng.handlePlayerCommand('p1', c1, { confirm: true });
      eng.handlePlayerCommand('p2', c2, { confirm: true });
    };
    round({ type: 'zap_item', itemId: 'w', tx: foe.x, ty: foe.y }, { type: 'wait' });
    expect(foe.statuses.find((s) => s.kind === 'slow')?.appliedByHeroId).toBe('p1');
    expect(combos).toHaveLength(0);
    for (let i = 0; i < 4 && !combos.length; i++) round({ type: 'wait' }, { type: 'move', dx: Math.sign(foe.x - b.x), dy: Math.sign(foe.y - b.y) });
    expect(combos).toEqual([expect.objectContaining({ attackerId: 'p2', setterId: 'p1' })]);
    const after = foe.hp;
    round({ type: 'wait' }, { type: 'move', dx: Math.sign(foe.x - b.x), dy: Math.sign(foe.y - b.y) });
    expect(foe.hp).toBeLessThanOrEqual(after);
    expect(combos).toHaveLength(1);
  });

  it("a wand sets off what a teammate laid, once, and never the caster's own", () => {
    const { eng, floor, a, b } = party();
    const foe = createEnemyFromTemplate('gnoll', 'g', a.x + 1, a.y, 'normal');
    Object.assign(foe, { hp: 400, maxHp: 400, defenseSkill: 0, attackSkill: 0 });
    floor.enemies.push(foe);
    for (const [h, id, kind] of [[a, 'wa', 'wand_frost'], [b, 'wb', 'wand_magic_missile']] as const) {
      const wand = createItemFromTemplate(kind, id, { identified: true });
      wand.charges = 5;
      h.inventory.push(wand);
    }
    const combos: { attackerId: string; setterId: string; bonusDamage: number }[] = [];
    eng.events.subscribe((e) => { if (e.type === 'combo_assist') combos.push(e); });
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    const zap = (p: 'p1' | 'p2', id: string) => eng.handlePlayerCommand(p, { type: 'zap_item', itemId: id, tx: foe.x, ty: foe.y }, { confirm: true });
    const wait = (p: 'p1' | 'p2') => eng.handlePlayerCommand(p, { type: 'wait' }, { confirm: true });
    zap('p1', 'wa'); wait('p2');
    zap('p1', 'wa'); wait('p2');
    expect(combos).toHaveLength(0);
    wait('p1'); zap('p2', 'wb');
    expect(combos).toEqual([expect.objectContaining({ attackerId: 'p2', setterId: 'p1' })]);
    expect(combos[0].bonusDamage).toBeGreaterThan(0);
    wait('p1'); zap('p2', 'wb');
    expect(combos).toHaveLength(1);
  });
});

describe('the wire', () => {
  it('lets through what the backpack and the ground sheet send (three of these were refused)', () => {
    for (const cmd of [
      { type: 'pickup_ground', groundItemId: 'x' }, { type: 'use_ground_item', groundItemId: 'x' },
      { type: 'auto_pickup', rules: {} }, { type: 'use_station', stationId: 'x' },
    ]) expect(isValidCommand(cmd), cmd.type).toBe(true);
    expect(isValidCommand({ type: 'use_station' })).toBe(false);
    expect(isValidCommand({ type: 'constructor' })).toBe(false);
  });
});

describe('solo', () => {
  const solo = () => {
    const eng = new GameEngine({ seed: 'CAMP-ASK', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    eng.skipStartBoon();
    eng.debugClearEnemies();
    const floor = eng.getFloor();
    const h = eng.state.hero;
    for (let y = h.y - 2; y <= h.y + 2; y++) for (let x = h.x - 2; x <= h.x + 3; x++) Object.assign(floor.tiles[y * floor.width + x], { type: TileType.Floor, explored: true });
    return { eng, floor, h };
  };

  it('a campfire trader asks before taking gold', () => {
    const { eng, floor, h } = solo();
    const offerItem = createItemFromTemplate('ration', 'offer', { identified: true });
    floor.campfires = [{ id: 'camp', x: h.x + 1, y: h.y, roomId: 0, npc: { name: 'Tallow', title: 'Wandering Delver', greeted: true, traded: false, offerItem, price: 30 } }];
    h.gold = 100;
    const asked: string[] = [];
    eng.events.subscribe((e) => { if (e.type === 'station_prompt') asked.push(e.stationId); });
    expect(eng.moveOrAct(1, 0)).toBe(false);
    expect(asked).toEqual(['camp']);
    expect(h.gold).toBe(100);
    expect(eng.tradeAtCampfire('camp')).toBe(true);
    expect(h.gold).toBe(70);
  });

  it('a powder keg breaks a weak wall beside it', () => {
    const { eng, floor, h } = solo();
    const x = h.x + 3, y = h.y;
    floor.tiles[y * floor.width + x].type = TileType.Wall;
    floor.weakWalls = [{ x, y, seen: true }];
    const keg = { id: 'k', kind: 'explosive' as const, x: x - 1, y, intact: true };
    floor.barrels = [keg];
    detonateBarrel((eng as unknown as { barrelCtx(): Parameters<typeof detonateBarrel>[0] }).barrelCtx(), keg);
    expect(floor.weakWalls[0].breached).toBe(true);
    expect(floor.tiles[y * floor.width + x].type).not.toBe(TileType.Wall);
  });
});
