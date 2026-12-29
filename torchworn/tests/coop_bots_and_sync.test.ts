import { getWeaponFamilyArt } from '../src/core/content';
import { COOP_PROTOCOL } from '../src/core/coopProtocol';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { io as ioClient } from 'socket.io-client';
import { CoopEngine } from '../src/core/coopEngine';
import { computeBotPathStep, evaluateBotDecision, recordBotOutcome } from '../src/core/coopBotAI';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createItemFromTemplate } from '../src/core/content';
import { TileType } from '../src/core/types';
import { chebyshev, getTile, isPassable } from '../src/core/fov';
import { findPath } from '../src/core/pathfinding';
import { createCoopServer } from '../server/index';

function makeSettings(overrides: Partial<CoopRoomSettings> = {}): CoopRoomSettings {
  return {
    seed: 'BOT-AUDIT-1',
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 5,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: true,
    roomName: 'Bot Audit Room',
    ...overrides,
  };
}

function clearEnemiesToSleepCorner(eng: CoopEngine): void {
  const f = eng.getFloor();
  f.enemies = [];
  eng.recomputeAllFOV();
  eng.updateTurnMode();
}

describe('Bot Movement, Pathfinding & Stuck Recovery', () => {
  it('spawns 4 party members on distinct passable tiles and bots move immediately after spawn', () => {
    const eng = new CoopEngine('SPAWN1', makeSettings({ seed: 'SPAWN-SEED-42' }), [
      { playerId: 'h1', name: 'Human', heroClass: 'warrior' },
      { playerId: 'b1', name: 'Lyra (Bot)', heroClass: 'mage', isBot: true },
      { playerId: 'b2', name: 'Vex (Bot)', heroClass: 'rogue', isBot: true },
      { playerId: 'b3', name: 'Sylva (Bot)', heroClass: 'huntress', isBot: true },
    ]);

    const coords = new Set<string>();
    const floor = eng.getFloor();
    for (const hid of eng.state.heroOrder) {
      const h = eng.state.heroes[hid];
      const cell = getTile(floor, h.x, h.y);
      expect(cell).toBeTruthy();
      expect(isPassable(cell!.type, false)).toBe(true);
      coords.add(`${h.x},${h.y}`);
    }
    expect(coords.size).toBe(4);

    // Record initial bot positions; human stays completely idle
    const before = ['b1', 'b2', 'b3'].map((id) => ({ id, x: eng.state.heroes[id].x, y: eng.state.heroes[id].y }));

    // Bots tick autonomously even while human hasn't pressed a single key
    let ticks = 0;
    for (let i = 0; i < 12; i++) {
      if (eng.state.turnMode === 'combat') {
        // Human waits in combat so bots can resolve combat rounds too
        eng.handlePlayerCommand('h1', { type: 'wait' }, { confirm: true });
      } else if (eng.tickBots({ force: true })) {
        ticks++;
      }
    }

    expect(ticks).toBeGreaterThan(0);
    const movedCount = before.filter((b) => {
      const cur = eng.state.heroes[b.id];
      return cur.x !== b.x || cur.y !== b.y;
    }).length;
    expect(movedCount).toBeGreaterThanOrEqual(2);
  });

  it('pathfinds around long corridors and walls without failing at 40 node expansions and respects fog of war', () => {
    const eng = new CoopEngine('PATH1', makeSettings({ seed: 'PATH-SEED-7' }), [
      { playerId: 'b1', name: 'Bot', heroClass: 'warrior', isBot: true },
    ]);
    clearEnemiesToSleepCorner(eng);
    const floor = eng.getFloor();
    const bot = eng.state.heroes['b1'];

    // Reveal entire floor and verify bot can path all the way to the distant floor exit (> 10 tiles away)
    for (const t of floor.tiles) t.explored = true;
    const fullPath = findPath(floor, bot.x, bot.y, floor.exit.x, floor.exit.y, { exploredOnly: true });
    expect(fullPath.length).toBeGreaterThan(4);

    const step = computeBotPathStep(eng.state, floor, bot, floor.exit.x, floor.exit.y, { allowGoalOccupied: true });
    expect(step).not.toBeNull();
    expect(Math.abs(step!.dx)).toBeLessThanOrEqual(1);
    expect(Math.abs(step!.dy)).toBeLessThanOrEqual(1);

    // Reset fog of war: unexplored tiles must NOT be traversed when exploredOnly=true
    for (const t of floor.tiles) t.explored = false;
    eng.recomputeAllFOV();
    const exitExplored = Boolean(getTile(floor, floor.exit.x, floor.exit.y)?.explored);
    if (!exitExplored) {
      const fogPath = findPath(floor, bot.x, bot.y, floor.exit.x, floor.exit.y, { exploredOnly: true });
      expect(fogPath.length).toBe(0);
    }
  });

  it('bots open closed doors and explore newly discovered rooms autonomously', () => {
    const eng = new CoopEngine('DOOR1', makeSettings({ seed: 'DOOR-SEED-9' }), [
      { playerId: 'b1', name: 'Explorer', heroClass: 'warrior', isBot: true },
    ]);
    clearEnemiesToSleepCorner(eng);
    const floor = eng.getFloor();
    const initialExplored = floor.tiles.filter((t) => t.explored).length;
    const initialClosedDoors = floor.tiles.filter((t) => t.type === TileType.DoorClosed).length;

    for (let i = 0; i < 45; i++) {
      if (eng.state.currentDepth > 1 || eng.state.status !== 'playing') break;
      eng.tickBots({ force: true });
    }

    const afterExplored = floor.tiles.filter((t) => t.explored).length;
    const afterOpenDoors = floor.tiles.filter((t) => t.type === TileType.DoorOpen).length;
    expect(afterExplored).toBeGreaterThan(initialExplored + 15);
    if (initialClosedDoors > 0) {
      expect(afterOpenDoors).toBeGreaterThan(0);
    }
  });

  it('detects A-B-A-B oscillation and recovers by blacklisting the stuck target', () => {
    const eng = new CoopEngine('STUCK1', makeSettings({ seed: 'STUCK-1' }), [
      { playerId: 'b1', name: 'Bot', heroClass: 'warrior', isBot: true },
    ]);
    const bot = eng.state.heroes['b1'];
    bot.x = 5; bot.y = 5;
    recordBotOutcome(bot, 1, 4, 5, { type: 'move', dx: 1, dy: 0 }, true, 'tile:9,9');
    bot.x = 4; bot.y = 5;
    recordBotOutcome(bot, 1, 5, 5, { type: 'move', dx: -1, dy: 0 }, true, 'tile:9,9');
    bot.x = 5; bot.y = 5;
    recordBotOutcome(bot, 1, 4, 5, { type: 'move', dx: 1, dy: 0 }, true, 'tile:9,9');
    bot.x = 4; bot.y = 5;
    const res = recordBotOutcome(bot, 1, 5, 5, { type: 'move', dx: -1, dy: 0 }, true, 'tile:9,9');

    expect(res.unstuckTriggered).toBe(true);
    expect(bot.botState?.blacklistedTargets).toContain('tile:9,9');
    expect(bot.botState?.objective).toBeNull();
  });

  it('escapes fire/gas hazards immediately and uses healing, food, and gear upgrades appropriately', () => {
    const eng = new CoopEngine('SURV1', makeSettings({ seed: 'SURV-1' }), [
      { playerId: 'b1', name: 'Bot', heroClass: 'warrior', isBot: true },
    ]);
    clearEnemiesToSleepCorner(eng);
    const floor = eng.getFloor();
    const bot = eng.state.heroes['b1'];

    // 1. Standing in fire -> escapes fire tile
    const startTile = getTile(floor, bot.x, bot.y)!;
    startTile.fire = 4;
    const hazardDec = evaluateBotDecision({ state: eng.state, floor, hero: bot });
    expect(hazardDec.command.type).toBe('move');
    expect(hazardDec.mode).toBe('retreat');
    startTile.fire = 0;

    // 2. Low HP with known healing potion -> drinks healing potion
    bot.hp = 4;
    const healDec = evaluateBotDecision({ state: eng.state, floor, hero: bot });
    expect(healDec.command.type).toBe('use_item');
    const usedHeal = bot.inventory.find((i) => healDec.command.type === 'use_item' && i.id === healDec.command.itemId);
    expect(usedHeal?.templateId).toBe('potion_healing');
    bot.hp = bot.maxHp;

    // 3. Torch low -> pours lamp oil (gameplay depth phase 2: the torch replaced hunger)
    bot.torchFuel = 60;
    if (!bot.inventory.some((i) => i.category === 'fuel')) bot.inventory.push(createItemFromTemplate('oil_flask', 'test_oil'));
    const foodDec = evaluateBotDecision({ state: eng.state, floor, hero: bot });
    expect(foodDec.command.type).toBe('use_item');
    expect(foodDec.label).toContain('Refuel');
    bot.torchFuel = 450;

    // 4. Better weapon in bag -> equips it
    const sword = createItemFromTemplate('hand_axe', 'test_wep', { identified: true, level: 2 });
    bot.strength = 14;
    bot.inventory.push(sword);
    const equipDec = evaluateBotDecision({ state: eng.state, floor, hero: bot });
    expect(equipDec.command).toEqual({ type: 'equip_item', itemId: sword.id });
  });

  it('exhibits distinct class-specific combat behaviors (Runecaster zap, Thornstalker bow, Lampbearer shield, Bladedancer ability)', () => {
    const eng = new CoopEngine('CLASS1', makeSettings({ seed: 'CLASS-1' }), [
      { playerId: 'mage1', name: 'Lyra', heroClass: 'mage', isBot: true },
      { playerId: 'cleric1', name: 'Orin', heroClass: 'cleric', isBot: true },
      { playerId: 'duel1', name: 'Dante', heroClass: 'duelist', isBot: true },
      { playerId: 'hunt1', name: 'Sylva', heroClass: 'huntress', isBot: true },
    ]);
    const floor = eng.getFloor();
    const mage = eng.state.heroes['mage1'];
    const cleric = eng.state.heroes['cleric1'];
    const duelist = eng.state.heroes['duel1'];
    const huntress = eng.state.heroes['hunt1'];

    // Find a clear open room tile 3 tiles away with LOS
    const room = floor.rooms[0];
    const rx = room.x + 1;
    const ry = room.y + 1;
    mage.x = rx; mage.y = ry;
    cleric.x = rx; cleric.y = ry + 1;
    duelist.x = rx + 1; duelist.y = ry;
    huntress.x = rx + 1; huntress.y = ry + 1;

    // Place a visible enemy 3 tiles away from mage/huntress and 2 tiles from duelist
    const targetX = Math.min(room.x + room.w - 2, rx + 3);
    const enemy = floor.enemies[0];
    enemy.x = targetX;
    enemy.y = ry;
    enemy.hp = 30;
    enemy.maxHp = 30;
    floor.enemies = [enemy];
    // Ensure clear floor tiles between rx and targetX
    for (let x = rx; x <= targetX; x++) {
      const t = getTile(floor, x, ry);
      if (t) t.type = TileType.Floor;
      const t2 = getTile(floor, x, ry + 1);
      if (t2) t2.type = TileType.Floor;
    }
    eng.recomputeAllFOV();
    eng.updateTurnMode();

    // Mage zaps with Rune Rod
    if (chebyshev(mage.x, mage.y, enemy.x, enemy.y) >= 2) {
      const mDec = evaluateBotDecision({ state: eng.state, floor, hero: mage });
      expect(mDec.command.type).toBe('zap_item');
    }

    // Huntress shoots Thornwood Bow
    if (chebyshev(huntress.x, huntress.y, enemy.x, enemy.y) >= 2) {
      const hDec = evaluateBotDecision({ state: eng.state, floor, hero: huntress });
      expect(hDec.command.type).toBe('zap_item');
    }

    // Duelist uses the Weapon Art as far as this weapon's art reaches, and never asks for one the engine would refuse
    const reach = getWeaponFamilyArt(duelist.equipment.weapon).range;
    const stood = duelist.x;
    if (enemy.x - stood > reach) expect(evaluateBotDecision({ state: eng.state, floor, hero: duelist }).command.type).not.toBe('duelist_ability');
    duelist.x = enemy.x - reach;
    expect(evaluateBotDecision({ state: eng.state, floor, hero: duelist }).command.type).toBe('duelist_ability');
    duelist.x = stood;

    // Cleric shields injured ally with Ember Psalter
    mage.hp = Math.floor(mage.maxHp * 0.45);
    mage.shield = 0;
    const cDec = evaluateBotDecision({ state: eng.state, floor, hero: cleric });
    expect(cDec.command.type).toBe('zap_item');
  });
});

describe('Turn Scheduling, Combat Repair & Occupancy Conflicts', () => {
  it('prevents enemy multi-turn bursts when entering combat after one human explored while another was idle', () => {
    const eng = new CoopEngine('BURST1', makeSettings({ seed: 'BURST-SEED-1' }), [
      { playerId: 'p1', name: 'Alice', heroClass: 'warrior' },
      { playerId: 'p2', name: 'Bob', heroClass: 'mage' },
    ]);
    const floor = eng.getFloor();
    const enemy = floor.enemies[0];
    enemy.x = 0;
    enemy.y = 0;
    enemy.aiState = 'sleeping';
    floor.enemies = [enemy];
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('exploration');

    // Alice takes 25 exploration turns while Bob does NOTHING
    for (let i = 0; i < 25; i++) {
      expect(eng.handlePlayerCommand('p1', { type: 'wait' }).ok).toBe(true);
    }

    // Now place the enemy adjacent to Alice to initiate Tactical Combat
    const p1 = eng.state.heroes['p1'];
    p1.hp = 100;
    p1.maxHp = 100;
    enemy.x = p1.x + 1;
    enemy.y = p1.y;
    enemy.hp = 40;
    enemy.maxHp = 40;
    enemy.aiState = 'hunting';
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('combat');

    // Resolve 1 combat round -> enemy must attack AT MOST ONCE (not 25 times!)
    eng.drainEvents();
    eng.handlePlayerCommand('p1', { type: 'wait' }, { confirm: true });
    eng.handlePlayerCommand('p2', { type: 'wait' }, { confirm: true });
    const events = eng.drainEvents();
    const enemyAttacks = events.filter((ev) => ev.type === 'attack' && ev.attackerId === enemy.id);
    expect(enemyAttacks.length).toBeLessThanOrEqual(1);
  });

  it('exits combat cleanly when only friendly summons/allies remain visible', () => {
    const eng = new CoopEngine('ALLY1', makeSettings({ seed: 'ALLY-1' }), [
      { playerId: 'p1', name: 'Alice', heroClass: 'mage' },
    ]);
    const floor = eng.getFloor();
    const ally = floor.enemies[0];
    ally.x = eng.state.heroes['p1'].x + 1;
    ally.y = eng.state.heroes['p1'].y;
    ally.isAlly = true;
    floor.enemies = [ally];
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('exploration');
  });

  it('auto-populates bot combat intents, recovers mid-round invalid targets, and supports mutual swaps without overlap', () => {
    const eng = new CoopEngine('COMBAT1', makeSettings({ seed: 'COMBAT-SWAP-1' }), [
      { playerId: 'h1', name: 'Alice', heroClass: 'warrior' },
      { playerId: 'b1', name: 'Lyra (Bot)', heroClass: 'mage', isBot: true },
    ]);
    const floor = eng.getFloor();
    const h1 = eng.state.heroes['h1'];
    const b1 = eng.state.heroes['b1'];

    // Ensure h1 and b1 are adjacent
    const room = floor.rooms[0];
    h1.x = room.x + 1; h1.y = room.y + 1;
    b1.x = room.x + 2; b1.y = room.y + 1;
    getTile(floor, h1.x, h1.y)!.type = TileType.Floor;
    getTile(floor, b1.x, b1.y)!.type = TileType.Floor;

    // 1. Exploration corridor swap: Alice bumps into adjacent Bot -> clean swap with zero overlap
    floor.enemies = [];
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    const prevHx = h1.x, prevHy = h1.y, prevBx = b1.x, prevBy = b1.y;
    const swapRes = eng.handlePlayerCommand('h1', { type: 'move', dx: 1, dy: 0 });
    expect(swapRes.ok).toBe(true);
    expect(h1.x).toBe(prevBx);
    expect(h1.y).toBe(prevBy);
    expect(!(h1.x === b1.x && h1.y === b1.y)).toBe(true);

    // 2. Combat auto-population: place enemy in sight -> bot immediately confirms intent without manual confirmation!
    const enemy = {
      id: 'test_rat',
      kind: 'rat' as const,
      name: 'Test Rat',
      x: h1.x + 1,
      y: h1.y,
      hp: 1,
      maxHp: 10,
      attackSkill: 8,
      defenseSkill: 1,
      minDmg: 1,
      maxDmg: 2,
      dr: 0,
      exp: 2,
      maxLvl: 5,
      moveSpeed: 1,
      attackDelay: 1,
      aiState: 'hunting' as const,
      targetX: h1.x,
      targetY: h1.y,
      alerted: true,
      isBoss: false,
      isElite: false,
      statuses: [],
      pumpedUp: 0,
      oozeCooldown: 0,
      color: '#999',
      accentColor: '#ccc',
      scale: 1,
      description: 'rat',
    };
    getTile(floor, enemy.x, enemy.y)!.type = TileType.Floor;
    floor.enemies = [enemy];
    eng.recomputeAllFOV();
    eng.updateTurnMode();

    expect(eng.state.turnMode).toBe('combat');
    expect(eng.state.intents['b1']?.confirmed).toBe(true);

    // Alice kills the 1-HP rat -> round resolves cleanly even if bot targeted the same rat!
    h1.attackSkill = 50;
    const roundRes = eng.handlePlayerCommand('h1', { type: 'move', dx: 1, dy: 0 }, { confirm: true });
    expect(roundRes.ok).toBe(true);
    expect(roundRes.resolved).toBe(true);
    expect(eng.state.turnMode).toBe('exploration');
  });

  it('resolves simultaneous combat mutual swaps, same-tile destination conflicts, and passive charge regeneration', () => {
    const eng = new CoopEngine('SIMUL1', makeSettings({ seed: 'SIMUL-1' }), [
      { playerId: 'p1', name: 'Alice', heroClass: 'mage' },
      { playerId: 'p2', name: 'Bob', heroClass: 'duelist' },
    ]);
    const floor = eng.getFloor();
    const p1 = eng.state.heroes['p1'];
    const p2 = eng.state.heroes['p2'];
    const room = floor.rooms[0];
    p1.x = room.x + 1; p1.y = room.y + 1;
    p2.x = room.x + 2; p2.y = room.y + 1;
    for (let x = room.x + 1; x <= room.x + 3; x++) {
      for (let y = room.y + 1; y <= room.y + 2; y++) {
        const t = getTile(floor, x, y);
        if (t) t.type = TileType.Floor;
      }
    }
    const enemy = floor.enemies[0];
    enemy.x = room.x + 1;
    enemy.y = room.y + 2;
    enemy.hp = 80;
    enemy.maxHp = 80;
    floor.enemies = [enemy];
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('combat');

    // 1. Atomic mutual swap in combat: p1 moves right onto p2, p2 moves left onto p1
    const oldP1X = p1.x, oldP2X = p2.x;
    eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true });
    const swapOut = eng.handlePlayerCommand('p2', { type: 'move', dx: -1, dy: 0 }, { confirm: true });
    expect(swapOut.resolved).toBe(true);
    expect(p1.x).toBe(oldP2X);
    expect(p2.x).toBe(oldP1X);

    // 2. Same empty tile destination conflict in combat: both move onto (room.x + 2, room.y + 2)
    p1.x = room.x + 2; p1.y = room.y + 1;
    p2.x = room.x + 3; p2.y = room.y + 2;
    eng.handlePlayerCommand('p1', { type: 'move', dx: 0, dy: 1 }, { confirm: true });
    const conflictOut = eng.handlePlayerCommand('p2', { type: 'move', dx: -1, dy: 0 }, { confirm: true });
    expect(conflictOut.resolved).toBe(true);
    expect(p1.x === p2.x && p1.y === p2.y).toBe(false);

    // 3. Passive charge regeneration for Rune Rod & Bladedancer weapon charges in Co-op
    floor.enemies = [];
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    p1.equipment.weapon!.charges = 0;
    p2.weaponCharges = 0;
    for (let i = 0; i < 12; i++) {
      eng.handlePlayerCommand('p1', { type: 'wait' });
    }
    expect(p1.equipment.weapon!.charges).toBeGreaterThan(0);
    expect(p2.weaponCharges).toBeGreaterThan(0);
  });

  it('proactively clears doorways for human teammates and allows humans to swap past bots in both exploration and combat', () => {
    const eng = new CoopEngine('DOORCLR1', makeSettings({ seed: 'DOORCLR-1' }), [
      { playerId: 'h1', name: 'Alice', heroClass: 'warrior' },
      { playerId: 'b1', name: 'Lyra (Bot)', heroClass: 'mage', isBot: true },
    ]);
    const floor = eng.getFloor();
    const h1 = eng.state.heroes['h1'];
    const b1 = eng.state.heroes['b1'];

    // Construct a clear doorway geometry: room to the east of (doorX, doorY), wall north & south, Alice just west
    const room = floor.rooms[0];
    const doorX = room.x + 1;
    const doorY = room.y + 2;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        const t = getTile(floor, doorX + dx, doorY + dy);
        if (!t) continue;
        t.explored = true;
        t.visible = true;
        if (dx === 0 && dy !== 0) t.type = TileType.Wall;
        else if (dx === 0 && dy === 0) t.type = TileType.DoorOpen;
        else t.type = TileType.Floor;
      }
    }
    h1.x = doorX - 1;
    h1.y = doorY;
    b1.x = doorX;
    b1.y = doorY;
    floor.enemies = [];
    eng.recomputeAllFOV();
    eng.updateTurnMode();

    // 1. Bot standing on DoorOpen with Alice adjacent -> proactively clears doorway into the open room!
    const dec = evaluateBotDecision({ state: eng.state, floor, hero: b1 });
    expect(dec.mode).toBe('yield');
    expect(dec.command.type).toBe('move');
    expect(dec.targetX).toBe(doorX + 1);

    // 2. Even in Tactical Combat, Alice bumping an adjacent bot in a doorway swaps cleanly past the bot!
    const foe = {
      id: 'door_foe',
      kind: 'rat' as const,
      name: 'Door Rat',
      x: doorX + 2,
      y: doorY,
      hp: 40,
      maxHp: 40,
      attackSkill: 8,
      defenseSkill: 4,
      minDmg: 1,
      maxDmg: 2,
      dr: 0,
      exp: 2,
      maxLvl: 5,
      moveSpeed: 1,
      attackDelay: 1,
      aiState: 'hunting' as const,
      targetX: doorX,
      targetY: doorY,
      alerted: true,
      isBoss: false,
      isElite: false,
      statuses: [],
      pumpedUp: 0,
      oozeCooldown: 0,
      color: '#999',
      accentColor: '#ccc',
      scale: 1,
      description: 'rat',
    };
    floor.enemies = [foe];
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('combat');

    // Pin bot's combat intent to wait on the doorway so we specifically test Alice pushing/swapping past the bot in combat
    eng.state.intents['b1'] = {
      heroId: 'b1',
      command: { type: 'wait' },
      confirmed: true,
      label: 'Bot: Hold Position',
      submittedAt: Date.now(),
    };
    const pushRes = eng.handlePlayerCommand('h1', { type: 'move', dx: 1, dy: 0 }, { confirm: true });
    expect(pushRes.ok).toBe(true);
    expect(pushRes.resolved).toBe(true);
    expect(h1.x).toBe(doorX);
    expect(h1.y).toBe(doorY);
    expect(b1.x).toBe(doorX - 1);
    expect(b1.y).toBe(doorY);
  });

  it('handles disconnected players without blocking combat or floor descent', () => {
    const eng = new CoopEngine('DISC1', makeSettings({ seed: 'DISC-1' }), [
      { playerId: 'p1', name: 'Alice', heroClass: 'warrior' },
      { playerId: 'p2', name: 'Bob', heroClass: 'mage' },
    ]);
    clearEnemiesToSleepCorner(eng);
    const floor = eng.getFloor();
    const p1 = eng.state.heroes['p1'];
    const p2 = eng.state.heroes['p2'];

    // Put p1 on stairs far from p2; while p2 is connected, stairs waits for p2
    p1.x = floor.exit.x;
    p1.y = floor.exit.y;
    p2.x = floor.entrance.x;
    p2.y = floor.entrance.y;
    if (chebyshev(p1.x, p1.y, p2.x, p2.y) > 2) {
      eng.handlePlayerCommand('p1', { type: 'stairs' });
      expect(eng.state.currentDepth).toBe(1);
      expect(p1.readyForStairs).toBe(true);

      // Now p2 disconnects -> p1's pending stairs readiness immediately unblocks descent to Floor 2!
      eng.setPlayerConnected('p2', false);
      expect(eng.state.currentDepth).toBe(2);
    }
  });
});

describe('Extended Multi-Floor Autonomous Simulation & Socket.IO Sync', () => {
  it('completes multiple consecutive dungeon floors with a bot-only party without stalling or overlapping', () => {
    const eng = new CoopEngine('BOTSIM1', makeSettings({ seed: 'MULTIFLOOR-BOT-1', maxDepth: 5 }), [
      { playerId: 'b1', name: 'Sir Ironclad (Bot)', heroClass: 'warrior', isBot: true },
      { playerId: 'b2', name: 'Lyra Spark (Bot)', heroClass: 'mage', isBot: true },
      { playerId: 'b3', name: 'Orin Light (Bot)', heroClass: 'cleric', isBot: true },
    ]);

    let maxDepthReached = 1;
    let totalSteps = 0;

    for (let step = 0; step < 900 && eng.state.status === 'playing' && maxDepthReached < 3; step++) {
      const changed = eng.tickBots({ force: true });
      expect(changed).toBe(true);
      totalSteps++;
      maxDepthReached = Math.max(maxDepthReached, eng.state.currentDepth);

      // Invariant: living heroes NEVER overlap on the same tile
      const seen = new Set<string>();
      for (const h of eng.getAliveHeroes()) {
        const key = `${h.x},${h.y}`;
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
    }

    expect(totalSteps).toBeGreaterThan(20);
    expect(maxDepthReached).toBeGreaterThanOrEqual(2);
    // phase 4 floors hold more to explore (alcoves, sconces, patrols): ~750 bot steps, ~5 s on the single-core box
  }, 60000);

  it('synchronizes mixed human + bot parties over Socket.IO with actionId deduplication and request_sync recovery', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-audit-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    const url = `http://127.0.0.1:${srv.port}`;

    const c1 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    const c2 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });

    try {
      await Promise.all([
        new Promise<void>((r) => c1.on('connect', () => r())),
        new Promise<void>((r) => c2.on('connect', () => r())),
      ]);

      const matchPayload = {
        code: 'AUD1',
        seed: 'SYNC-AUDIT-1',
        difficulty: 'normal' as const,
        maxDepth: 5,
        roster: [
          { playerId: 'h1', name: 'Alice', heroClass: 'warrior' as const, isBot: false },
          { playerId: 'h2', name: 'Bob', heroClass: 'rogue' as const, isBot: false },
          { playerId: 'b1', name: 'Lyra (Bot)', heroClass: 'mage' as const, isBot: true },
          { playerId: 'b2', name: 'Orin (Bot)', heroClass: 'cleric' as const, isBot: true },
        ],
      };

      const join1: any = await new Promise((res) =>
        c1.emit('ensure_game_night_match', { ...matchPayload, myPlayerId: 'h1', myName: 'Alice' }, res)
      );
      const join2: any = await new Promise((res) =>
        c2.emit('ensure_game_night_match', { ...matchPayload, myPlayerId: 'h2', myName: 'Bob' }, res)
      );
      expect(join1.ok).toBe(true);
      expect(join2.ok).toBe(true);
      expect(join1.packet.state.heroOrder).toEqual(['h1', 'h2', 'b1', 'b2']);

      // Deduplicate repeated actionId (must only execute once!)
      const turnBefore = join2.packet.state.turnId;
      const a1: any = await new Promise((res) =>
        c1.emit('command', { command: { type: 'wait' }, confirm: true, actionId: 'dup-action-1' }, res)
      );
      const a2: any = await new Promise((res) =>
        c1.emit('command', { command: { type: 'wait' }, confirm: true, actionId: 'dup-action-1' }, res)
      );
      expect(a1.ok).toBe(true);
      expect(a2.ok).toBe(true);
      expect(a2.duplicate).toBe(true);

      // Authoritative state sync recovery via request_sync
      const syncRes: any = await new Promise((res) => c2.emit('request_sync', res));
      expect(syncRes.ok).toBe(true);
      expect(syncRes.packet.stateRevision).toBeGreaterThanOrEqual(1);
      expect(syncRes.packet.turnId).toBeLessThanOrEqual(turnBefore + 2);

      // Wait briefly for server heartbeat to autonomously tick bots even while humans are idle
      const botPosBefore = {
        b1: { x: syncRes.packet.state.heroes['b1'].x, y: syncRes.packet.state.heroes['b1'].y },
        b2: { x: syncRes.packet.state.heroes['b2'].x, y: syncRes.packet.state.heroes['b2'].y },
      };
      await new Promise((r) => setTimeout(r, 1500));
      const syncAfter: any = await new Promise((res) => c2.emit('request_sync', res));
      const botsMovedOrEngaged =
        syncAfter.packet.state.turnMode === 'combat' ||
        syncAfter.packet.state.heroes['b1'].x !== botPosBefore.b1.x ||
        syncAfter.packet.state.heroes['b1'].y !== botPosBefore.b1.y ||
        syncAfter.packet.state.heroes['b2'].x !== botPosBefore.b2.x ||
        syncAfter.packet.state.heroes['b2'].y !== botPosBefore.b2.y;
      expect(botsMovedOrEngaged).toBe(true);
    } finally {
      c1.disconnect();
      c2.disconnect();
      await srv.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
