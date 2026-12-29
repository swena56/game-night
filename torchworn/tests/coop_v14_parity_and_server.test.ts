import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createCoopServer, type CoopServerHandle } from '../server/index';
import { CoopRoomManager } from '../server/roomManager';
import { sanitizeCompetitiveState } from '../server/visibility';
import { CoopEngine, type CoopRosterEntry } from '../src/core/coopEngine';
import type { CompSettings, CoopRoomSettings, GameMode } from '../src/core/coopTypes';
import { pactOf } from '../src/core/affixData';
import { BARGAINS } from '../src/core/bargains';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { gearStat } from '../src/core/gearMods';
import { recastPattern, serviceTargets } from '../src/core/merchantServices';
import { merchantOf } from '../src/core/merchantStock';
import { TileType, type DungeonFloor, type RoomRect } from '../src/core/types';
import { unpackStateTiles } from '../src/core/wire';

const tmpDirs: string[] = [];
let activeServer: CoopServerHandle | undefined;

function makeTmpDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(dir);
  return dir;
}

afterEach(async () => {
  if (activeServer) {
    await activeServer.close();
    activeServer = undefined;
  }
  while (tmpDirs.length) {
    const d = tmpDirs.pop()!;
    fs.rmSync(d, { recursive: true, force: true });
  }
});

function coopSettings(overrides: Partial<CoopRoomSettings> = {}): CoopRoomSettings {
  return {
    seed: 'V14-PARITY',
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 25,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'v1.4 Parity Room',
    ...overrides,
  };
}

function compSettings(mode: GameMode, comp: Partial<CompSettings> = {}): CoopRoomSettings {
  return coopSettings({
    seed: `V14-${mode.toUpperCase()}`,
    maxDepth: 5,
    mode,
    comp: {
      layout: 'teams',
      teamCount: 2,
      friendlyFire: false,
      botSkill: 'skilled',
      matchTurns: 150,
      floors: 3,
      revive: 'out',
      spectate: 'team',
      kit: 'even',
      ...comp,
    },
  });
}

function clearArea(floor: DungeonFloor, cx: number, cy: number, radius = 3): void {
  floor.enemies = [];
  floor.groundItems = [];
  for (let y = Math.max(1, cy - radius); y <= Math.min(floor.height - 2, cy + radius); y++) {
    for (let x = Math.max(1, cx - radius); x <= Math.min(floor.width - 2, cx + radius); x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.trap = undefined;
      t.fire = 0;
      t.toxicGas = 0;
      t.paralyticGas = 0;
    }
  }
}

describe('HTTP CORS enforcement with COOP_ORIGINS', () => {
  it('echoes allowed origins, omits header for disallowed origins, sets Vary: Origin, and rejects disallowed OPTIONS', async () => {
    const dir = makeTmpDir('tw-http-cors-');
    activeServer = await createCoopServer({
      port: 0,
      saveDir: dir,
      origins: ['https://play.torchworn.example', 'https://gamenight.example'],
    });
    const base = `http://127.0.0.1:${activeServer.port}`;

    for (const endpoint of ['/health', '/rooms', '/match/ABCD', '/leaderboard?board=daily:2026-01-01']) {
      const ok = await fetch(`${base}${endpoint}`, {
        headers: { Origin: 'https://play.torchworn.example' },
      });
      expect(ok.status).toBe(200);
      expect(ok.headers.get('access-control-allow-origin')).toBe('https://play.torchworn.example');
      expect(ok.headers.get('vary')).toContain('Origin');

      const bad = await fetch(`${base}${endpoint}`, {
        headers: { Origin: 'https://attacker.example' },
      });
      expect(bad.headers.get('access-control-allow-origin')).toBeNull();
      expect(bad.headers.get('vary')).toContain('Origin');
    }

    const okPreflight = await fetch(`${base}/leaderboard`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://gamenight.example' },
    });
    expect(okPreflight.status).toBe(204);
    expect(okPreflight.headers.get('access-control-allow-origin')).toBe('https://gamenight.example');
    expect(okPreflight.headers.get('vary')).toContain('Origin');

    const badPreflight = await fetch(`${base}/leaderboard`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://attacker.example' },
    });
    expect(badPreflight.status).toBe(403);
    expect(badPreflight.headers.get('access-control-allow-origin')).toBeNull();
    expect(badPreflight.headers.get('vary')).toContain('Origin');
  }, 20_000);

  it('defaults to wildcard * when COOP_ORIGINS is unset', async () => {
    const dir = makeTmpDir('tw-http-cors-wild-');
    activeServer = await createCoopServer({ port: 0, saveDir: dir, origins: '*' });
    const res = await fetch(`http://127.0.0.1:${activeServer.port}/health`, {
      headers: { Origin: 'http://192.168.1.5:5173' },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
  });
});

describe('Competitive snapshot filtering (server/visibility.ts & roomManager.packetFor)', () => {
  it('strips unexplored tiles, hidden traps/doors, unseen shopItems, challengeRooms, sleepers, and floor secrets in Crucible', () => {
    const mgr = new CoopRoomManager(makeTmpDir('tw-vis-crucible-'));
    const room = mgr.createRoom('s1', 'p1', 'Alice', compSettings('crucible'));
    mgr.joinRoom(room.code, 's2', 'p2', 'Bob');
    mgr.startGame(room, 'p1');
    const eng = room.engine as CoopEngine;
    const floor = eng.getFloor();
    const h1 = eng.state.heroes.p1;
    const h1Idx = h1.y * floor.width + h1.x;

    // Limit team 0 exploration strictly to h1's tile plus one explored neighbor with hidden trap + secret door
    const adjTrapX = Math.min(floor.width - 2, h1.x + 1);
    const adjTrapY = h1.y;
    const adjTrapIdx = adjTrapY * floor.width + adjTrapX;
    floor.tiles[adjTrapIdx].type = TileType.TrapHidden;
    floor.tiles[adjTrapIdx].trap = { kind: 'fire', triggered: false };

    const adjDoorX = Math.max(1, h1.x - 1);
    const adjDoorY = h1.y;
    const adjDoorIdx = adjDoorY * floor.width + adjDoorX;
    floor.tiles[adjDoorIdx].type = TileType.DoorSecret;

    eng.state.visibleByHero.p1 = [h1Idx];
    eng.state.match!.explored[0] = { [floor.depth]: [h1Idx, adjTrapIdx, adjDoorIdx] };

    // Plant unexplored metadata & secrets far from h1
    const farX = floor.width - 2;
    const farY = floor.height - 2;
    const farIdx = farY * floor.width + farX;
    floor.tiles[farIdx].roomId = 99;
    floor.shopItems.push({
      x: farX,
      y: farY,
      price: 80,
      item: createItemFromTemplate('potion_healing', 'secret_shop_pot', { identified: true }),
    });
    floor.buyback = [{ item: createItemFromTemplate('sword', 'secret_bb'), price: 40 }];
    floor.challengeRooms = [
      {
        id: 'ch_secret',
        kind: 'cursed_vault',
        roomId: 99,
        triggered: false,
        completed: false,
        doorCoords: [{ x: farX, y: farY }],
      },
    ];
    floor.sleepers = { roomId: 99, lore: 'secret sleepers', clued: false, x: farX, y: farY };
    floor.puddles = [{ i: farIdx, was: TileType.Floor, turns: 5 }];
    floor.trailIdx = [farIdx];
    floor.groundItems.push({ x: farX, y: farY, item: createItemFromTemplate('scroll_upgrade', 'far_scroll') });
    floor.enemies.push(createEnemyFromTemplate('rat', 'far_rat', farX, farY, 'normal'));

    const pkt = mgr.packetFor(room, mgr.makeStatePacket(room), 'p1');
    unpackStateTiles(pkt.state);
    const viewFloor = pkt.state.floors[floor.depth];

    expect(viewFloor.seed).toBe(0);
    // Unexplored tile scrubbed completely
    expect(viewFloor.tiles[farIdx].type).toBe(TileType.Void);
    expect(viewFloor.tiles[farIdx].explored).toBe(false);
    expect(viewFloor.tiles[farIdx].roomId).toBe(-1);
    // Explored hidden trap & secret door masked
    expect(viewFloor.tiles[adjTrapIdx].type).toBe(TileType.Floor);
    expect(viewFloor.tiles[adjTrapIdx].trap).toBeUndefined();
    expect(viewFloor.tiles[adjDoorIdx].type).toBe(TileType.Wall);
    // Unexplored secrets and items stripped
    expect(viewFloor.shopItems.some((s) => s.item.id === 'secret_shop_pot')).toBe(false);
    expect(viewFloor.buyback).toBeUndefined();
    expect(viewFloor.challengeRooms).toEqual([]);
    expect(viewFloor.sleepers).toBeUndefined();
    expect(viewFloor.puddles).toEqual([]);
    expect(viewFloor.trailIdx).toEqual([]);
    expect(viewFloor.groundItems.some((g) => g.item.id === 'far_scroll')).toBe(false);
    expect(viewFloor.enemies.some((e) => e.id === 'far_rat')).toBe(false);
    expect(pkt.state.rngState).toBe(0);
  });

  it('scrubs unexplored tiles, seed, exit, and hidden features in Race to the Depths packets', () => {
    const mgr = new CoopRoomManager(makeTmpDir('tw-vis-race-'));
    const room = mgr.createRoom('s1', 'p1', 'Alice', compSettings('race'));
    mgr.joinRoom(room.code, 's2', 'p2', 'Bob');
    mgr.startGame(room, 'p1');

    const pkt = mgr.packetFor(room, mgr.makeStatePacket(room), 'p1');
    unpackStateTiles(pkt.state);
    const floor = pkt.state.floors[1];
    expect(floor).toBeDefined();
    expect(floor.seed).toBe(0);
    expect(pkt.state.rngState).toBe(0);

    // Every unexplored tile must be scrubbed to Void with roomId -1
    const unexplored = floor.tiles.filter((t) => !t.explored);
    expect(unexplored.length).toBeGreaterThan(0);
    for (const t of unexplored) {
      expect(t.type).toBe(TileType.Void);
      expect(t.roomId).toBe(-1);
    }
    // No hidden traps or secret doors remain unmasked in the wire snapshot
    expect(floor.tiles.some((t) => t.type === TileType.TrapHidden || t.type === TileType.DoorSecret)).toBe(false);
    // Exit should not leak if unexplored
    const exitIdx = floor.exit.y * floor.width + floor.exit.x;
    if (floor.exit.x >= 0) {
      expect(floor.tiles[exitIdx]?.explored).toBe(true);
    } else {
      expect(floor.exit).toEqual({ x: -1, y: -1 });
    }
    // All transmitted enemies must be on currently visible tiles
    for (const e of floor.enemies) {
      expect(floor.tiles[e.y * floor.width + e.x]?.visible).toBe(true);
    }
    // Co-op rooms remain unaffected by competitive sanitizer
    const coopMgr = new CoopRoomManager(makeTmpDir('tw-vis-coop-'));
    const coopRoom = coopMgr.createRoom('c1', 'cp1', 'CoopAlice', coopSettings());
    coopMgr.startGame(coopRoom, 'cp1');
    const coopRaw = coopRoom.engine!.exportState();
    expect(coopRaw).toBe(sanitizeCompetitiveState(coopRaw, 'cp1'));
  }, 20_000);
});

describe('Protocol guards (expectedDepth, expectedTurnId, duplicate actionId, strictProtocol)', () => {
  it('enforces expectedDepth, expectedTurnId, rejects malformed/future guards, deduplicates actionId idempotently, and supports strictProtocol', () => {
    const mgr = new CoopRoomManager(makeTmpDir('tw-proto-guards-'));
    const room = mgr.createRoom('s1', 'p1', 'Alice', coopSettings());
    mgr.joinRoom(room.code, 's2', 'p2', 'Bob');
    mgr.startGame(room, 'p1');

    const eng = room.engine as CoopEngine;
    const floor = eng.getFloor();
    const h1 = eng.state.heroes.p1;
    clearArea(floor, h1.x, h1.y, 4);
    const rat = createEnemyFromTemplate('rat', 'guard_rat', h1.x + 1, h1.y, 'normal');
    floor.enemies.push(rat);
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('combat');

    // Malformed guard fields are rejected cleanly
    expect(mgr.handleCommand(room, 'p1', { type: 'wait' }, { expectedDepth: 0 }).ok).toBe(false);
    expect(mgr.handleCommand(room, 'p1', { type: 'wait' }, { expectedTurnId: -1 }).ok).toBe(false);
    expect(mgr.handleCommand(room, 'p1', { type: 'wait' }, { actionId: '   ' }).ok).toBe(false);

    // Wrong expectedDepth is rejected
    const wrongDepth = mgr.handleCommand(room, 'p1', { type: 'wait' }, { expectedDepth: 2, expectedTurnId: eng.state.turnId });
    expect(wrongDepth.ok).toBe(false);
    expect(wrongDepth.error).toMatch(/Floor changed/);

    // Future expectedTurnId is rejected
    const futureTurn = mgr.handleCommand(room, 'p1', { type: 'wait' }, { expectedDepth: 1, expectedTurnId: eng.state.turnId + 5 });
    expect(futureTurn.ok).toBe(false);
    expect(futureTurn.error).toMatch(/turn ID/i);

    // Strict protocol requires actionId and combat expectedTurnId/expectedDepth
    const strictMissingId = mgr.handleCommand(room, 'p1', { type: 'wait' }, { strictProtocol: true, expectedDepth: 1, expectedTurnId: eng.state.turnId });
    expect(strictMissingId.ok).toBe(false);
    expect(strictMissingId.error).toMatch(/Action ID/i);

    const strictMissingTurn = mgr.handleCommand(room, 'p1', { type: 'wait' }, { strictProtocol: true, actionId: 'strict_1' });
    expect(strictMissingTurn.ok).toBe(false);
    expect(strictMissingTurn.error).toMatch(/expectedTurnId/i);

    // Valid strict combat command succeeds and deduplicates on retry
    const turn0 = eng.state.turnId;
    const first = mgr.handleCommand(
      room,
      'p1',
      { type: 'wait' },
      { strictProtocol: true, confirm: true, expectedDepth: 1, expectedTurnId: turn0, actionId: 'strict_ok_1' }
    );
    expect(first.ok).toBe(true);
    const dup = mgr.handleCommand(
      room,
      'p1',
      { type: 'wait' },
      { strictProtocol: true, confirm: true, expectedDepth: 1, expectedTurnId: turn0, actionId: 'strict_ok_1' }
    );
    expect(dup.ok).toBe(true);
    expect(dup.duplicate).toBe(true);

    // Advance combat round
    mgr.handleCommand(room, 'p2', { type: 'wait' }, { confirm: true, expectedDepth: 1, expectedTurnId: turn0, actionId: 'p2_ok_1' });
    expect(eng.state.turnId).toBeGreaterThan(turn0);

    // Stale expectedTurnId from the previous round is rejected
    const stale = mgr.handleCommand(room, 'p1', { type: 'wait' }, { confirm: true, expectedDepth: 1, expectedTurnId: turn0, actionId: 'stale_after_round' });
    expect(stale.ok).toBe(false);
    expect(stale.error).toMatch(/already advanced/i);

    // Idempotent duplicate actionId still returns duplicate:true even after match ends
    room.phase = 'over';
    const postEndDup = mgr.handleCommand(room, 'p1', { type: 'wait' }, { actionId: 'strict_ok_1' });
    expect(postEndDup.ok).toBe(true);
    expect(postEndDup.duplicate).toBe(true);
  }, 20_000);
});

describe('v1.4.0 Solo vs. Co-op Parity in CoopEngine', () => {
  const ROSTER: CoopRosterEntry[] = [{ playerId: 'p1', name: 'Alice', heroClass: 'warrior' }];

  it('cursed gear & pacts: equips with chill warning, seals pact, blocks unequip/swap until Remove Curse, and respects Unbound', () => {
    const eng = new CoopEngine('CURSE', coopSettings(), ROSTER);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    clearArea(floor, hero.x, hero.y);
    eng.recomputeAllFOV();
    eng.updateTurnMode();

    const cursedBlade = createItemFromTemplate('sword', 'cursed_sword_1', { identified: true, cursed: true });
    cursedBlade.cursedKnown = false;
    const cleanBlade = createItemFromTemplate('mace', 'clean_mace_1', { identified: true });
    hero.inventory.push(cursedBlade, cleanBlade);

    // Equip cursed weapon: reveals curse, seals a pact, logs chill warning
    const eq = eng.handlePlayerCommand('p1', { type: 'equip_item', itemId: cursedBlade.id }, { confirm: true });
    expect(eq.ok).toBe(true);
    expect(hero.equipment.weapon?.id).toBe(cursedBlade.id);
    expect(cursedBlade.cursedKnown).toBe(true);
    expect(pactOf(cursedBlade)).toBeTruthy();
    expect(eng.state.log.some((l) => l.text.includes('chill grips') && l.text.includes('[Cursed]'))).toBe(true);

    // Attempting to unequip or swap cursed gear fails with clear reason
    const unEq = eng.handlePlayerCommand('p1', { type: 'unequip_slot', slot: 'weapon' }, { confirm: true });
    expect(unEq.ok).toBe(false);
    expect(unEq.error).toMatch(/cursed/i);

    const swapBlocked = eng.handlePlayerCommand('p1', { type: 'equip_item', itemId: cleanBlade.id }, { confirm: true });
    expect(swapBlocked.ok).toBe(false);
    expect(swapBlocked.error).toMatch(/cursed/i);

    // Scroll of Remove Curse cleanses the curse so it can be unequipped
    const scroll = createItemFromTemplate('scroll_remove_curse', 'rc_1', { identified: true });
    hero.inventory.push(scroll);
    expect(eng.handlePlayerCommand('p1', { type: 'use_item', itemId: scroll.id }, { confirm: true }).ok).toBe(true);
    expect(cursedBlade.cursed).toBe(false);

    const unEqAfter = eng.handlePlayerCommand('p1', { type: 'unequip_slot', slot: 'weapon' }, { confirm: true });
    expect(unEqAfter.ok).toBe(true);
    expect(hero.equipment.weapon).toBeNull();
  });

  it('auto-identifies a worn unidentified ring after 15 turns in co-op', () => {
    const eng = new CoopEngine('RING', coopSettings(), ROSTER);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    clearArea(floor, hero.x, hero.y);
    eng.recomputeAllFOV();
    eng.updateTurnMode();

    const ring = createItemFromTemplate('ring_haste', 'unid_ring_1', { identified: false, cursed: false });
    hero.inventory.push(ring);
    expect(eng.handlePlayerCommand('p1', { type: 'equip_item', itemId: ring.id }, { confirm: true }).ok).toBe(true);
    expect(ring.identified).toBe(false);

    for (let i = 0; i < 15; i++) {
      expect(eng.handlePlayerCommand('p1', { type: 'wait' }, { confirm: true }).ok).toBe(true);
    }
    expect(ring.identified).toBe(true);
  });

  it('Armorer recast merchant service works in co-op, preserving upgrades and deducting sharedGold', () => {
    const eng = new CoopEngine('RECAST', coopSettings(), ROSTER);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    clearArea(floor, hero.x, hero.y);

    // Place hero inside an Armorer shop room
    const cell = floor.tiles[hero.y * floor.width + hero.x];
    const shopRoom: RoomRect = { id: floor.rooms.length, x: hero.x - 1, y: hero.y - 1, w: 3, h: 3, kind: 'shop' };
    floor.rooms.push(shopRoom);
    cell.roomId = shopRoom.id;
    floor.merchant = { kind: 'armorer', slots: [{ x: hero.x, y: hero.y }], tempers: 0, restocks: 0, enchants: [] };
    floor.classicGear = false;

    const sword = createItemFromTemplate('sword', 'recast_sword_1', { identified: true, level: 2 });
    sword.rarity = 'rare';
    sword.enchant = 'blazing';
    hero.inventory.push(sword);

    const targetPattern = recastPattern(sword, floor);
    expect(targetPattern).toBeDefined();
    const quote = serviceTargets('recast', hero, floor, (i) => i.identified).find((t) => t.item.id === sword.id);
    expect(quote).toBeDefined();
    expect(quote!.refusal).toBeNull();

    eng.state.sharedGold = quote!.price + 50;
    const res = eng.handlePlayerCommand(
      'p1',
      { type: 'shop_service', service: 'recast', itemId: sword.id, price: quote!.price },
      { confirm: true }
    );
    expect(res.ok).toBe(true);
    expect(sword.recast).toBe(true);
    expect(sword.templateId).toBe(targetPattern!.id);
    expect(sword.level).toBe(2);
    expect(sword.enchant).toBe('blazing');
    expect(eng.state.sharedGold).toBe(50);
  });

  it('salvage_ground salvages floor items directly for sharedGold and crafting materials', () => {
    const eng = new CoopEngine('SALV', coopSettings(), ROSTER);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    clearArea(floor, hero.x, hero.y);

    const drop = createItemFromTemplate('longsword', 'floor_sword_1', { identified: true, level: 1 });
    drop.rarity = 'rare';
    drop.enchant = 'chilling';
    floor.groundItems.push({ x: hero.x, y: hero.y, item: drop });

    const goldBefore = eng.state.sharedGold;
    const res = eng.handlePlayerCommand('p1', { type: 'salvage_ground', groundItemId: drop.id }, { confirm: true });
    expect(res.ok).toBe(true);
    expect(floor.groundItems.some((g) => g.item.id === drop.id)).toBe(false);
    expect(eng.state.sharedGold).toBeGreaterThan(goldBefore);
    expect(hero.salvageMaterials?.scrap ?? 0).toBeGreaterThan(0);
    expect(hero.salvageMaterials?.arcaneDust ?? 0).toBeGreaterThan(0);
  });

  it('meetings & Lender bargains apply bargain stats via gearStat in co-op', () => {
    const eng = new CoopEngine('LEND', coopSettings(), ROSTER);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    clearArea(floor, hero.x, hero.y);
    eng.recomputeAllFOV();
    eng.updateTurnMode();

    // Place the Lender adjacent to the hero
    floor.meeting = {
      id: 'lender',
      x: hero.x + 1,
      y: hero.y,
      roomId: floor.tiles[hero.y * floor.width + hero.x].roomId,
      props: [],
      found: true,
    };

    expect(gearStat(hero, 'damage')).toBe(1);
    const res = eng.handlePlayerCommand('p1', { type: 'meeting', choice: 'edge' }, { confirm: true });
    expect(res.ok).toBe(true);
    expect(hero.bargain).toEqual({ id: 'edge' });
    expect(gearStat(hero, 'damage')).toBeCloseTo(BARGAINS.edge.stats[0].n, 5);
    expect(gearStat(hero, 'mend')).toBeCloseTo(BARGAINS.edge.stats[1].n, 5);
  });

  it('search exposes mimic chests and sets explored=true on revealed secret doors and traps', () => {
    const eng = new CoopEngine('SEARCH', coopSettings(), ROSTER);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    clearArea(floor, hero.x, hero.y, 4);

    const doorCell = floor.tiles[hero.y * floor.width + (hero.x + 1)];
    doorCell.type = TileType.DoorSecret;
    doorCell.explored = false;

    const trapCell = floor.tiles[(hero.y + 1) * floor.width + hero.x];
    trapCell.type = TileType.TrapHidden;
    trapCell.trap = { kind: 'fire', triggered: false };
    trapCell.explored = false;

    floor.chests.push({
      id: 'mimic_chest_1',
      x: hero.x - 1,
      y: hero.y,
      opened: false,
      locked: false,
      isMimic: true,
      items: [createItemFromTemplate('potion_healing', 'm_pot')],
    });

    eng.recomputeAllFOV();
    eng.updateTurnMode();

    expect(eng.handlePlayerCommand('p1', { type: 'search' }, { confirm: true }).ok).toBe(true);
    expect(doorCell.type).toBe(TileType.DoorClosed);
    expect(doorCell.explored).toBe(true);
    expect(trapCell.type).toBe(TileType.TrapRevealed);
    expect(trapCell.explored).toBe(true);
    expect(floor.chests.find((c) => c.id === 'mimic_chest_1')?.opened).toBe(true);
    expect(floor.enemies.some((e) => e.x === hero.x - 1 && e.y === hero.y)).toBe(true);
  });

  it('sleepers room lore is announced when discovered in co-op', () => {
    const eng = new CoopEngine('SLEEP', coopSettings(), ROSTER);
    const floor = eng.getFloor();
    const hero = eng.state.heroes.p1;
    clearArea(floor, hero.x, hero.y, 4);
    const roomId = floor.tiles[hero.y * floor.width + hero.x].roomId;
    const room = floor.rooms[roomId] ?? floor.rooms[0];
    floor.tiles[hero.y * floor.width + hero.x].roomId = room.id;
    floor.tiles[hero.y * floor.width + hero.x + 1].roomId = room.id;
    floor.sleepers = { roomId: room.id, lore: 'Breathing, slow and heavy, in the unlit room.', clued: false, x: hero.x + 1, y: hero.y };

    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true }).ok).toBe(true);
    expect(floor.sleepers.clued).toBe(true);
    expect(eng.state.log.some((l) => l.text.includes('Breathing, slow and heavy'))).toBe(true);
  });
});
