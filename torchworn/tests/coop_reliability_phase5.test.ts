import { describe, expect, it, vi } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { CoopClient } from '../src/net/coopClient';
import { CoopRoomManager, isValidCommand, wireState } from '../server/roomManager';
import { createCoopServer } from '../server/index';
import { createItemFromTemplate } from '../src/core/content';
import { TileType } from '../src/core/types';
import { getTile } from '../src/core/fov';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const settings: CoopRoomSettings = {
  seed: 'RELIABLE-PARTY', difficulty: 'normal', maxPlayers: 4, maxDepth: 5,
  hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Party',
};
const roster = [
  { playerId: 'a', name: 'A', heroClass: 'warrior' as const },
  { playerId: 'b', name: 'B', heroClass: 'mage' as const },
];

describe('co-op action reliability', () => {
  it('accepts well-formed map notes and rejects incomplete movement and notes', () => {
    expect(isValidCommand({ type: 'map_note', x: 1, y: 2, label: 'Meet here' })).toBe(true);
    expect(isValidCommand({ type: 'map_note', x: 1, label: 'Meet here' })).toBe(false);
    expect(isValidCommand({ type: 'move', dx: 1 })).toBe(false);
  });
  it('retains accepted action IDs across a saved state without exposing them in wire snapshots', () => {
    const engine = new CoopEngine('TEST', settings, roster);
    engine.getFloor().enemies = [];
    engine.recomputeAllFOV();
    engine.updateTurnMode();
    expect(engine.handlePlayerCommand('a', { type: 'wait' }, { actionId: 'one' }).ok).toBe(true);
    const saved = engine.exportState();
    expect(saved.recentActionIds?.a).toContain('one');
    expect(wireState(saved).recentActionIds).toBeUndefined();
    const restored = CoopEngine.fromState(saved);
    const turn = restored.state.turnId;
    expect(restored.handlePlayerCommand('a', { type: 'wait' }, { actionId: 'one' })).toMatchObject({ ok: true, duplicate: true });
    expect(restored.state.turnId).toBe(turn);
  });

  it('allows changes to a preview but does not replace a committed combat action', () => {
    const engine = new CoopEngine('TEST', settings, roster);
    engine.state.turnMode = 'combat';
    engine.state.intents = {};
    expect(engine.handlePlayerCommand('a', { type: 'search' }, { confirm: false }).ok).toBe(true);
    expect(engine.handlePlayerCommand('a', { type: 'wait' }, { confirm: true, actionId: 'commit' }).ok).toBe(true);
    const repeated = engine.handlePlayerCommand('a', { type: 'search' }, { confirm: true, actionId: 'other' });
    expect(repeated.ok).toBe(false);
    expect(engine.state.intents.a.command).toEqual({ type: 'wait' });
    expect(engine.handlePlayerCommand('a', { type: 'wait' }, { actionId: 'commit' }).duplicate).toBe(true);
    expect(engine.handlePlayerCommand('b', { type: 'wait' }, { confirm: true }).resolved).toBe(true);
  });

  it('rejects an action planned before an exploration/combat transition', () => {
    const engine = new CoopEngine('TEST', settings, roster);
    engine.state.turnMode = 'combat';
    engine.state.intents = {};
    const res = engine.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }, { expectedTurnMode: 'exploration' });
    expect(res.ok).toBe(false);
    expect(engine.state.intents.a).toBeUndefined();
  });

  it('waits at the deadline instead of executing an unconfirmed preview', () => {
    const engine = new CoopEngine('PLAN', settings, roster);
    engine.getFloor().enemies = [];
    engine.state.turnMode = 'combat';
    engine.state.intents = {};
    const hero = engine.state.heroes.a;
    const position = [hero.x, hero.y];
    expect(engine.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }, { confirm: false }).ok).toBe(true);
    expect(engine.forceResolveTimeout()).toBe(true);
    expect([hero.x, hero.y]).toEqual(position);
    expect(engine.state.log.some((entry) => entry.text.includes('did not confirm'))).toBe(true);
  });

  it('resolves conflicting moves identically when delivery order varies and a message is duplicated', () => {
    const play = (order: ('a' | 'b')[]) => {
      const engine = new CoopEngine('ORDER', settings, roster);
      const floor = engine.getFloor();
      floor.enemies = [];
      const centerIndex = floor.tiles.findIndex((tile, index) => {
        const x = index % floor.width, y = Math.floor(index / floor.width);
        return tile.type === TileType.Floor && getTile(floor, x - 1, y)?.type === TileType.Floor && getTile(floor, x + 1, y)?.type === TileType.Floor;
      });
      expect(centerIndex).toBeGreaterThanOrEqual(0);
      const x = centerIndex % floor.width, y = Math.floor(centerIndex / floor.width);
      Object.assign(engine.state.heroes.a, { x: x - 1, y });
      Object.assign(engine.state.heroes.b, { x: x + 1, y });
      engine.state.turnMode = 'combat'; engine.state.intents = {};
      const turn = engine.state.turnId;
      const send = (id: 'a' | 'b') => engine.handlePlayerCommand(id, { type: 'move', dx: id === 'a' ? 1 : -1, dy: 0 }, { actionId: `move-${id}`, expectedTurnId: turn, confirm: true });
      expect(send(order[0]).ok).toBe(true);
      expect(send(order[0]).duplicate).toBe(true);
      expect(send(order[1]).resolved).toBe(true);
      expect(send(order[1]).duplicate).toBe(true);
      return { a: [engine.state.heroes.a.x, engine.state.heroes.a.y], b: [engine.state.heroes.b.x, engine.state.heroes.b.y], turn: engine.state.turnId };
    };
    expect(play(['a', 'b'])).toEqual(play(['b', 'a']));
  });

  it('advances round-robin ownership only when an item is actually collected', () => {
    const engine = new CoopEngine('LOOT', { ...settings, lootMode: 'round_robin' }, roster);
    const floor = engine.getFloor();
    const a = engine.state.heroes.a, b = engine.state.heroes.b;
    for (const hero of [a, b]) {
      hero.packSlots = 16;
      hero.inventory = Array.from({ length: 16 }, (_, i) => createItemFromTemplate('longsword', `${hero.id}-${i}`));
    }
    const item = createItemFromTemplate('longsword', 'loot');
    floor.groundItems = [{ x: a.x, y: a.y, item }];
    engine.state.lootRoundRobinIdx = 1;
    (engine as any).pickupItemsAt(a, a.x, a.y);
    expect(floor.groundItems.map((entry) => entry.item.id)).toEqual(['loot']);
    expect(engine.state.lootRoundRobinIdx).toBe(1);
    b.inventory.pop();
    (engine as any).pickupItemsAt(a, a.x, a.y);
    expect(floor.groundItems).toHaveLength(0);
    expect(b.inventory.filter((entry) => entry.id === 'loot')).toHaveLength(1);
    expect(engine.state.lootRoundRobinIdx).toBe(2);
    (engine as any).pickupItemsAt(a, a.x, a.y);
    expect(b.inventory.filter((entry) => entry.id === 'loot')).toHaveLength(1);
  });

  it('shares a chosen stack quantity atomically and ignores duplicate submissions', () => {
    const engine = new CoopEngine('TRADE', settings, roster);
    engine.getFloor().enemies = [];
    engine.recomputeAllFOV();
    engine.updateTurnMode();
    const a = engine.state.heroes.a, b = engine.state.heroes.b;
    b.x = a.x + 1; b.y = a.y;
    const stack = createItemFromTemplate('potion_healing', 'potions', { identified: true });
    stack.stackable = true; stack.quantity = 5;
    a.inventory = [stack]; a.quickslots[0] = stack.id;
    b.inventory = [];
    expect(engine.handlePlayerCommand('a', { type: 'give_item', targetHeroId: 'b', itemId: stack.id, quantity: 6 }).ok).toBe(false);
    expect(a.inventory[0].quantity).toBe(5);
    expect(b.inventory).toHaveLength(0);
    const command = { type: 'give_item' as const, targetHeroId: 'b', itemId: stack.id, quantity: 2 };
    expect(engine.handlePlayerCommand('a', command, { actionId: 'gift-1' }).ok).toBe(true);
    expect(a.inventory[0].quantity).toBe(3);
    expect(a.quickslots[0]).toBe(stack.id);
    expect(b.inventory[0].quantity).toBe(2);
    expect(b.inventory[0].id).not.toBe(stack.id);
    expect(engine.handlePlayerCommand('a', command, { actionId: 'gift-1' }).duplicate).toBe(true);
    expect(a.inventory[0].quantity + b.inventory[0].quantity).toBe(5);
  });

  it('hands host controls to a connected teammate only after the host loses all connections', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-host-'));
    try {
      const manager = new CoopRoomManager(dir);
      const room = manager.createRoom('a1', 'a', 'A', settings);
      manager.joinRoom(room.code, 'a2', 'a', 'A', false, manager.seatToken(room, 'a'));
      manager.joinRoom(room.code, 'b1', 'b', 'B');
      manager.handleDisconnect('a1');
      expect(room.hostId).toBe('a');
      manager.handleDisconnect('a2');
      expect(room.hostId).toBe('b');
      expect(room.players.get('a')!.isHost).toBe(false);
      expect(room.players.get('b')!.isHost).toBe(true);
      expect(manager.addBot(room, 'b', 'mage')).toBeTruthy();
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('does not restart an active dungeon when the start request is repeated', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-start-once-'));
    try {
      const manager = new CoopRoomManager(dir);
      const room = manager.createRoom('socket', 'a', 'A', settings);
      manager.startGame(room, 'a');
      const engine = room.engine!;
      engine.state.sharedGold = 37;
      expect(() => manager.startGame(room, 'a')).toThrow('already running');
      expect(room.engine).toBe(engine);
      expect(room.engine!.state.sharedGold).toBe(37);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('starts with absent human seats disconnected in both the lobby and engine', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-absent-seat-'));
    try {
      const manager = new CoopRoomManager(dir);
      const rosterWithSeats = [
        { playerId: 'a', name: 'A', heroClass: 'warrior' as const },
        { playerId: 'b', name: 'B', heroClass: 'mage' as const },
      ];
      const { room } = manager.ensureGameNightMatch('a-socket', {
        code: 'ABSENT', seed: 'ABSENT', difficulty: 'normal', maxDepth: 5,
        roster: rosterWithSeats, myPlayerId: 'a', myName: 'A',
      });
      expect(room.players.get('b')?.connected).toBe(false);
      expect(room.engine!.state.heroes.b.connected).toBe(false);
      const engine = room.engine as CoopEngine;
      engine.getFloor().enemies = [];
      engine.state.turnMode = 'combat'; engine.state.intents = {};
      expect(engine.handlePlayerCommand('a', { type: 'wait' }, { confirm: true }).resolved).toBe(true);

      const lobby = manager.createRoom('host', 'h', 'Host', settings);
      manager.joinRoom(lobby.code, 'guest', 'g', 'Guest');
      manager.handleDisconnect('guest');
      manager.startGame(lobby, 'h');
      expect(lobby.players.get('g')?.connected).toBe(false);
      expect(lobby.engine!.state.heroes.g.connected).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('restores a manual room and its seats after a server restart without exposing seat tokens', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-manual-restore-'));
    try {
      const first = new CoopRoomManager(dir);
      const original = first.createRoom('a-socket', 'a', 'A', settings, 'SAVED');
      first.joinRoom(original.code, 'b-socket', 'b', 'B');
      const tokenA = first.seatToken(original, 'a')!, tokenB = first.seatToken(original, 'b')!;
      first.startGame(original, 'a');
      original.engine!.state.sharedGold = 83;
      first.persistCampaign(original);

      const second = new CoopRoomManager(dir);
      expect(() => second.joinRoom('SAVED', 'wrong', 'b', 'B', false, 'wrong')).toThrow(/original party seat/);
      expect(second.getRoom('SAVED')).toBeUndefined();
      const restored = second.joinRoom('SAVED', 'b-new', 'b', 'B', false, tokenB);
      expect(restored.phase).toBe('playing');
      expect(restored.engine!.state.sharedGold).toBe(83);
      expect(restored.players.get('a')?.connected).toBe(false);
      expect(restored.engine!.state.heroes.a.connected).toBe(false);
      expect(restored.engine!.state.heroes.b.connected).toBe(true);
      expect(restored.hostId).toBe('b');
      expect(JSON.stringify(second.makeStatePacket(restored))).not.toContain(tokenB);
      expect(second.joinRoom('SAVED', 'a-new', 'a', 'A', false, tokenA)).toBe(restored);
      expect(restored.engine!.state.heroes.a.connected).toBe(true);
      expect(restored.players.get('a')?.spectator).toBe(false);
      second.persistCampaign(restored);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('resumes a saved lobby using the saved roster and connected seats', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-resume-lobby-'));
    try {
      const first = new CoopRoomManager(dir);
      const original = first.createRoom('a', 'a', 'A', settings, 'LOBBY');
      first.joinRoom('LOBBY', 'b', 'b', 'B');
      const tokenA = first.seatToken(original, 'a')!, tokenB = first.seatToken(original, 'b')!;
      first.startGame(original, 'a');
      original.engine!.state.sharedGold = 44;
      first.persistCampaign(original);
      const second = new CoopRoomManager(dir);
      const room = second.createRoom('a-new', 'a', 'A', settings, 'LOBBY', tokenA);
      second.startGame(room, 'a', true);
      expect(room.engine!.state.sharedGold).toBe(44);
      expect(room.players.get('b')?.connected).toBe(false);
      expect(room.engine!.state.heroes.b.connected).toBe(false);
      expect(second.joinRoom('LOBBY', 'b-new', 'b', 'B', false, tokenB).players.get('b')?.spectator).toBe(false);
      expect(room.engine!.state.heroes.b.connected).toBe(true);
      second.persistCampaign(room);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('does not leave a distant downed ally behind, and carries one near the stairs', () => {
    const engine = new CoopEngine('STAIRS', settings, roster);
    const floor = engine.getFloor();
    floor.enemies = [];
    const a = engine.state.heroes.a, b = engine.state.heroes.b;
    a.x = floor.exit.x; a.y = floor.exit.y;
    b.x = a.x > 6 ? a.x - 5 : a.x + 5; b.y = a.y;
    b.downed = true; b.hp = 0; b.bleedoutTurns = 20;
    engine.recomputeAllFOV(); engine.updateTurnMode();
    expect(engine.handlePlayerCommand('a', { type: 'stairs' }).ok).toBe(true);
    expect(engine.state.currentDepth).toBe(1);
    expect(engine.state.log.some((entry) => entry.text.includes('Revive B before leaving'))).toBe(true);
    b.x = a.x + 1; b.y = a.y;
    expect(engine.handlePlayerCommand('a', { type: 'stairs' }).ok).toBe(true);
    expect(engine.state.currentDepth).toBe(2);
    expect(b.downed).toBe(true);
    expect(engine.state.log.some((entry) => entry.text.includes('carries B'))).toBe(true);
  });

  it('finishes a pending descent when the distant downed ally can no longer be rescued', () => {
    const engine = new CoopEngine('STAIRS2', settings, roster);
    const floor = engine.getFloor();
    floor.enemies = [];
    const a = engine.state.heroes.a, b = engine.state.heroes.b;
    a.x = floor.exit.x; a.y = floor.exit.y;
    b.x = a.x > 6 ? a.x - 5 : a.x + 5; b.y = a.y;
    b.downed = true; b.hp = 0; b.bleedoutTurns = 1;
    engine.recomputeAllFOV(); engine.updateTurnMode();
    expect(engine.handlePlayerCommand('a', { type: 'stairs' }).ok).toBe(true);
    expect(b.dead).toBe(true);
    expect(engine.state.currentDepth).toBe(2);
  });

  it('does not buffer gameplay actions while disconnected or before the room is restored', async () => {
    const client = new CoopClient('a');
    const emit = vi.fn();
    (client as any).socket = { connected: false, emit };
    expect((await client.sendCommand({ type: 'wait' })).ok).toBe(false);
    (client as any).socket.connected = true;
    expect((await client.sendCommand({ type: 'wait' })).ok).toBe(false);
    expect(emit).not.toHaveBeenCalled();
  });

  it('reclaims a manual lobby seat after an interrupted connection and receives a fresh snapshot', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-client-rejoin-'));
    const server = await createCoopServer({ port: 0, saveDir: dir });
    const client = new CoopClient('human');
    const states: number[] = [];
    let connections = 0;
    try {
      client.connect(`http://127.0.0.1:${server.port}`, {
        onConnect: () => { connections++; },
        onState: (packet) => { states.push(packet.state.turnId); },
      });
      await vi.waitFor(() => expect(connections).toBe(1), { timeout: 5000 });
      const created = await client.createRoom('Human', settings);
      expect(created.ok).toBe(true);
      const code = created.lobby!.roomCode;
      expect((await client.startGame()).ok).toBe(true);
      const engine = server.manager.getRoom(code)!.engine!;
      const socket = (client as any).socket;
      socket.io.engine.close();
      await vi.waitFor(() => expect(engine.state.heroes.human.connected).toBe(false), { timeout: 5000 });
      expect((await client.sendCommand({ type: 'wait' })).ok).toBe(false);
      await vi.waitFor(() => {
        expect(connections).toBeGreaterThanOrEqual(2);
        expect(engine.state.heroes.human.connected).toBe(true);
        expect((client as any).roomReady).toBe(true);
      }, { timeout: 10000 });
      expect(states.length).toBeGreaterThan(0);
      expect((await client.sendCommand({ type: 'wait' })).ok).toBe(true);
    } finally {
      client.disconnect();
      await server.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 20000);

  it('detaches a socket from its former room when it joins another', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-switch-room-'));
    const server = await createCoopServer({ port: 0, saveDir: dir });
    const client = new CoopClient('human');
    let connected = false;
    try {
      client.connect(`http://127.0.0.1:${server.port}`, { onConnect: () => { connected = true; } });
      await vi.waitFor(() => expect(connected).toBe(true), { timeout: 5000 });
      const first = await client.createRoom('Human', settings);
      expect(first.ok).toBe(true);
      expect((await client.startGame()).ok).toBe(true);
      const oldRoom = server.manager.getRoom(first.lobby!.roomCode)!;
      const second = await client.createRoom('Human', settings);
      expect(second.ok).toBe(true);
      expect(second.lobby!.roomCode).not.toBe(first.lobby!.roomCode);
      expect(oldRoom.sockets.size).toBe(0);
      expect(oldRoom.engine!.state.heroes.human.connected).toBe(false);
      const socket = (client as any).socket;
      const attempt: any = await new Promise((resolve) => socket.emit('join_room', {
        code: second.lobby!.roomCode, playerId: 'other', name: 'Other',
      }, resolve));
      expect(attempt.ok).toBe(false);
      expect(server.manager.getRoom(second.lobby!.roomCode)!.sockets.size).toBe(1);
    } finally {
      client.disconnect();
      await server.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 15000);
});
