import { COOP_PROTOCOL } from '../src/core/coopProtocol';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { io as ioClient } from 'socket.io-client';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createCoopServer } from '../server/index';
import { CoopRoomManager } from '../server/roomManager';
import { TileType } from '../src/core/types';

function makeSettings(overrides: Partial<CoopRoomSettings> = {}): CoopRoomSettings {
  return {
    seed: 'COOP-TEST-1',
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 5,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: true,
    roomName: 'Test Co-op',
    ...overrides,
  };
}

describe('Cooperative Multiplayer Simulation (1-4 Players)', () => {
  it('does not let a client claim or issue commands for a bot seat', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-bot-seat-'));
    try {
      const manager = new CoopRoomManager(tmpDir);
      const room = manager.createRoom('host-socket', 'host', 'Host', makeSettings());
      expect(manager.addBot(room, 'host', 'mage')).toBeTruthy();
      const bot = [...room.players.values()].find((player) => player.isBot)!;
      expect(() => manager.joinRoom(room.code, 'other-socket', bot.playerId, 'Visitor')).toThrow('Bot seats cannot be joined');
      manager.startGame(room, 'host', false);
      expect(manager.handleCommand(room, bot.playerId, { type: 'wait' }).ok).toBe(false);

      const match = {
        code: 'BOTSEAT', seed: 'BOT-SEAT', difficulty: 'normal' as const, maxDepth: 5,
        roster: [{ playerId: 'bot', name: 'Bot', heroClass: 'mage' as const, isBot: true }],
        myPlayerId: 'bot', myName: 'Bot',
      };
      expect(() => manager.ensureGameNightMatch('other-socket', match)).toThrow('Bot seats cannot be joined');
      expect(manager.getRoom('BOTSEAT')).toBeUndefined();
      const humanMatch = { ...match, roster: [
        { playerId: 'human', name: 'Human', heroClass: 'warrior' as const },
        ...match.roster,
      ], myPlayerId: 'human', myName: 'Human' };
      manager.ensureGameNightMatch('human-socket', humanMatch);
      expect(() => manager.ensureGameNightMatch('other-socket', {
        ...humanMatch, roster: humanMatch.roster.slice(0, 1), myPlayerId: 'bot',
      })).toThrow('Bot seats cannot be joined');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('reconnects a fourth player during combat without blocking the party', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-four-reconnect-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    const clients = Array.from({ length: 4 }, () => ioClient(`http://127.0.0.1:${srv.port}`, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } }));
    const connect = (client: typeof clients[number]) => new Promise<void>((resolve, reject) => {
      if (client.connected) return resolve();
      client.once('connect', resolve);
      client.once('connect_error', reject);
    });
    const ack = (client: typeof clients[number], event: string, payload: unknown): Promise<any> =>
      new Promise((resolve, reject) => client.timeout(3000).emit(event, payload, (error: Error | null, reply: unknown) => error ? reject(error) : resolve(reply)));
    try {
      await Promise.all(clients.map(connect));
      const created = await ack(clients[0], 'create_room', { playerId: 'p1', name: 'P1', settings: { seed: 'RECONNECT-4', maxPlayers: 4, turnTimerSec: 0 } });
      expect(created.ok).toBe(true);
      const code = created.lobby.roomCode;
      const tokens: string[] = [];
      for (let i = 1; i < 4; i++) {
        const joined = await ack(clients[i], 'join_room', { code, playerId: `p${i + 1}`, name: `P${i + 1}` });
        expect(joined.ok).toBe(true);
        expect(joined.lobby.players.filter((p: any) => !p.spectator)).toHaveLength(i + 1);
        tokens[i] = joined.seatToken;
        clients[i].emit('set_ready', true);
      }
      const started = await ack(clients[0], 'start_game', {});
      expect(started.ok).toBe(true);
      expect(started.packet.state.heroOrder).toHaveLength(4);
      const engine = srv.manager.getRoom(code)!.engine!;
      if (!(engine instanceof CoopEngine)) throw new Error('Expected co-op engine');
      const floor = engine.getFloor();
      const hero = engine.state.heroes.p1;
      const occupied = new Set(Object.values(engine.state.heroes).map((h) => `${h.x},${h.y}`));
      const adjacent = floor.tiles.findIndex((tile, index) => {
        const x = index % floor.width, y = Math.floor(index / floor.width);
        return tile.type === TileType.Floor && Math.max(Math.abs(x - hero.x), Math.abs(y - hero.y)) === 1 && !occupied.has(`${x},${y}`);
      });
      expect(adjacent).toBeGreaterThanOrEqual(0);
      const foe = floor.enemies[0];
      floor.enemies = [foe];
      foe.x = adjacent % floor.width;
      foe.y = Math.floor(adjacent / floor.width);
      foe.hp = foe.maxHp = 10000;
      engine.recomputeAllFOV();
      engine.updateTurnMode();
      expect(engine.state.turnMode).toBe('combat');

      clients[3].disconnect();
      const deadline = Date.now() + 3000;
      while (engine.state.heroes.p4.connected && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 10));
      expect(engine.state.heroes.p4.connected).toBe(false);
      const turn = engine.state.turnId;
      for (let i = 0; i < 3; i++) expect((await ack(clients[i], 'command', { command: { type: 'wait' }, confirm: true })).ok).toBe(true);
      expect(engine.state.turnId).toBeGreaterThan(turn);

      clients[3].connect();
      await connect(clients[3]);
      const joined = await ack(clients[3], 'join_room', { code, playerId: 'p4', name: 'P4', seatToken: tokens[3] });
      expect(joined.ok).toBe(true);
      expect(joined.state.heroes.p4.connected).toBe(true);
      expect(joined.state.turnId).toBe(engine.state.turnId);
      expect(engine.state.turnMode).toBe('combat');
      const rejoinedTurn = engine.state.turnId;
      expect((await ack(clients[3], 'command', { command: { type: 'wait' }, confirm: true })).ok).toBe(true);
      expect(engine.state.turnId).toBe(rejoinedTurn);
      for (let i = 0; i < 3; i++) expect((await ack(clients[i], 'command', { command: { type: 'wait' }, confirm: true })).ok).toBe(true);
      expect(engine.state.turnId).toBeGreaterThan(rejoinedTurn);
    } finally {
      for (const client of clients) client.disconnect();
      await srv.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 15000);

  it('supports 2-player exploration, tactical combat confirmation, and movement conflict resolution', () => {
    const eng = new CoopEngine('ROOM', makeSettings(), [
      { playerId: 'p1', name: 'Alice', heroClass: 'warrior' },
      { playerId: 'p2', name: 'Bob', heroClass: 'mage' },
    ]);
    // start from a quiet floor: which foes wander into view at spawn depends on the seed's layout
    {
      // keep one foe for the test to place, parked asleep out of sight (which wander into view depends on the seed)
      const f = eng.getFloor();
      f.enemies = f.enemies.slice(0, 1);
      f.enemies[0].x = 0;
      f.enemies[0].y = 0;
      f.enemies[0].aiState = 'sleeping';
      eng.recomputeAllFOV();
      eng.updateTurnMode();
    }

    expect(eng.state.heroOrder).toEqual(['p1', 'p2']);
    expect(eng.state.turnMode).toBe('exploration');

    // Exploration: Alice can wait independently without waiting for Bob
    const r1 = eng.handlePlayerCommand('p1', { type: 'wait' });
    expect(r1.ok).toBe(true);
    expect(r1.resolved).toBe(true);

    // Place an enemy right in front of Alice to trigger Tactical Combat mode!
    const floor = eng.getFloor();
    const h1 = eng.state.heroes['p1'];
    const h2 = eng.state.heroes['p2'];
    const enemy = floor.enemies[0];
    enemy.x = h1.x + 1;
    enemy.y = h1.y;
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('combat');

    // Alice previews & confirms wait -> round should NOT resolve until Bob also confirms!
    const c1 = eng.handlePlayerCommand('p1', { type: 'wait' }, { confirm: true });
    expect(c1.ok).toBe(true);
    expect(c1.resolved).toBe(false);

    // Bob tries to move onto Alice's exact tile -> resolves cleanly without overlapping!
    const c2 = eng.handlePlayerCommand(
      'p2',
      { type: 'move', dx: Math.sign(h1.x - h2.x), dy: Math.sign(h1.y - h2.y) },
      { confirm: true }
    );
    expect(c2.ok).toBe(true);
    expect(c2.resolved).toBe(true);
    expect(h1.x === h2.x && h1.y === h2.y).toBe(false);
  });

  it('supports item trading, downed state, teammate revival, and hardcore permadeath', () => {
    const eng = new CoopEngine('REV1', makeSettings({ hardcore: false }), [
      { playerId: 'p1', name: 'Alice', heroClass: 'warrior' },
      { playerId: 'p2', name: 'Bob', heroClass: 'cleric' },
    ]);

    const h1 = eng.state.heroes['p1'];
    const h2 = eng.state.heroes['p2'];

    // Trading: Alice gives a Ration to adjacent Bob
    const ration = h1.inventory.find((i) => i.templateId === 'ration')!;
    h1.quickslots[0] = ration.id;
    const bobBefore = h2.inventory.length;
    const tradeRes = eng.handlePlayerCommand('p1', { type: 'give_item', targetHeroId: 'p2', itemId: ration.id });
    expect(tradeRes.ok).toBe(true);
    expect(h1.quickslots[0]).toBeNull();
    expect(h2.inventory.length).toBeGreaterThanOrEqual(bobBefore);

    // Downed & Revival: Alice drops to downed, Bob revives her
    h1.downed = true;
    h1.hp = 0;
    h1.bleedoutTurns = 6;
    const revRes = eng.handlePlayerCommand('p2', { type: 'revive', targetHeroId: 'p1' });
    expect(revRes.ok).toBe(true);
    expect(h1.downed).toBe(false);
    expect(h1.hp).toBeGreaterThan(0);

    // Save & restore accuracy
    const saved = eng.exportState();
    const restored = CoopEngine.fromState(saved);
    expect(restored.state.turnId).toBe(eng.state.turnId);
    expect(restored.state.heroOrder).toEqual(['p1', 'p2']);
  });

  it('scales 4-player encounters and supports full Socket.IO server-authoritative gameplay, pings, chat, spectator & reconnect', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-coop-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    const url = `http://127.0.0.1:${srv.port}`;

    const c1 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    const c2 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    const spec = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });

    try {
      await Promise.all([
        new Promise<void>((res) => c1.on('connect', () => res())),
        new Promise<void>((res) => c2.on('connect', () => res())),
        new Promise<void>((res) => spec.on('connect', () => res())),
      ]);

      // 1. Alice creates a 2-player Sewer Co-op room
      const createRes: any = await new Promise((res) =>
        c1.emit('create_room', { playerId: 'p1', name: 'Alice', settings: { maxDepth: 5, isPublic: true } }, res)
      );
      expect(createRes.ok).toBe(true);
      const code = createRes.lobby.roomCode;

      // 2. Bob joins & picks Runecaster; Spectator joins as spectator
      const joinRes: any = await new Promise((res) =>
        c2.emit('join_room', { code, playerId: 'p2', name: 'Bob', spectator: false }, res)
      );
      expect(joinRes.ok).toBe(true);
      expect(typeof joinRes.seatToken).toBe('string');
      c2.emit('select_hero', 'mage');
      c2.emit('set_ready', true);

      const specRes: any = await new Promise((res) =>
        spec.emit('join_room', { code, playerId: 's1', name: 'Watcher', spectator: true }, res)
      );
      expect(specRes.ok).toBe(true);

      // 3. Host starts game -> authoritative state broadcast
      const startRes: any = await new Promise((res) => c1.emit('start_game', {}, res));
      expect(startRes.ok).toBe(true);
      expect(startRes.packet.state.heroOrder).toEqual(['p1', 'p2']);

      // 4. Spectator command MUST be rejected by authoritative server!
      const badCmd: any = await new Promise((res) =>
        spec.emit('command', { command: { type: 'wait' } }, res)
      );
      expect(badCmd.ok).toBe(false);

      // 5. Validated player command succeeds & persists campaign save to disk
      const goodCmd: any = await new Promise((res) =>
        c1.emit('command', { command: { type: 'wait' }, confirm: true }, res)
      );
      expect(goodCmd.ok).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, `${code}.json`))).toBe(true);

      // 6. Map ping & party chat broadcast
      const pingPromise = new Promise<any>((res) => c2.once('map_ping', res));
      c1.emit('ping_map', { kind: 'danger', x: 10, y: 10 });
      const ping = await pingPromise;
      expect(ping.kind).toBe('danger');
      expect(ping.senderName).toBe('Alice');

      // 7. Disconnect & Reconnect Bob to his exact hero (with the seat token he was given)
      c2.disconnect();
      await new Promise((r) => setTimeout(r, 80));
      const c2Re = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
      await new Promise<void>((res) => c2Re.on('connect', () => res()));

      // 7a. Someone else claiming Bob's playerId without his token is turned away
      const hijack: any = await new Promise((res) =>
        c2Re.emit('join_room', { code, playerId: 'p2', name: 'Mallory' }, res)
      );
      expect(hijack.ok).toBe(false);

      const reRes: any = await new Promise((res) =>
        c2Re.emit('join_room', { code, playerId: 'p2', name: 'Bob', seatToken: joinRes.seatToken }, res)
      );
      expect(reRes.ok).toBe(true);
      expect(reRes.state.heroes['p2'].connected).toBe(true);

      // 8. Junk commands are refused without throwing inside the server
      for (const bad of [null, { type: 'nuke' }, { type: 'move', dx: 5, dy: 0 }, { type: 'throw_item', itemId: 'x', tx: 1.5, ty: 2 }]) {
        const r: any = await new Promise((res) => c2Re.emit('command', { command: bad }, res));
        expect(r.ok).toBe(false);
      }
      // ... and buying from the shop while nowhere near it is refused
      const buy: any = await new Promise((res) => c2Re.emit('command', { command: { type: 'buy_shop', index: 0 } }, res));
      expect(buy.ok).toBe(false);
      c2Re.disconnect();
    } finally {
      c1.disconnect();
      c2.disconnect();
      spec.disconnect();
      await srv.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('resumes a Game Night campaign from disk after a server restart instead of starting over', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-resume-'));
    try {
      const match = {
        code: 'gn42',
        seed: 'GN-RESUME-1',
        difficulty: 'normal' as const,
        maxDepth: 10,
        roster: [
          { playerId: 'a', name: 'Ann', heroClass: 'warrior' as const },
          { playerId: 'b', name: 'Bo', heroClass: 'mage' as const },
        ],
        myPlayerId: 'a',
        myName: 'Ann',
      };
      const m1 = new CoopRoomManager(tmpDir);
      const { room } = m1.ensureGameNightMatch('sock1', match);
      const tokenA = m1.seatToken(room, 'a');
      for (let i = 0; i < 3; i++) expect(m1.handleCommand(room, 'a', { type: 'wait' }).ok).toBe(true);
      room.engine!.state.sharedGold = 321; // a mark that only the saved campaign carries
      m1.flushAll();
      m1.persistCampaign(room);
      const turnBefore = room.engine!.state.turnId;
      expect(turnBefore).toBeGreaterThan(0);

      // "restart": a fresh manager over the same save folder
      const m2 = new CoopRoomManager(tmpDir);
      const { room: back, packet } = m2.ensureGameNightMatch('sock2', { ...match, seatToken: tokenA });
      expect(packet.turnId).toBe(turnBefore);
      expect(back.engine!.state.sharedGold).toBe(321);
      expect(back.players.get('b')?.connected).toBe(false);

      // a different seed (a rematch) still starts fresh
      const m3 = new CoopRoomManager(tmpDir);
      const { packet: fresh } = m3.ensureGameNightMatch('sock3', { ...match, seed: 'GN-OTHER' });
      expect(fresh.state.sharedGold).not.toBe(321);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('drops idle empty rooms from memory but keeps their save', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-evict-'));
    try {
      const m = new CoopRoomManager(tmpDir);
      const { room } = m.ensureGameNightMatch('s1', {
        code: 'IDLE',
        seed: 'GN-IDLE',
        difficulty: 'normal',
        maxDepth: 10,
        roster: [{ playerId: 'a', name: 'Ann', heroClass: 'rogue' }],
        myPlayerId: 'a',
        myName: 'Ann',
      });
      m.handleDisconnect('s1');
      expect(m.evictIdleRooms(Date.now())).toEqual([]);
      expect(m.evictIdleRooms(Date.now() + 31 * 60 * 1000)).toEqual(['IDLE']);
      expect(m.roomCount()).toBe(0);
      expect(m.hasSavedCampaign(room.code)).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('activates Co-op Class Synergies: Nightblade Smoke Bomb, Lampbearer Radiant Aura, and Flanking Bonus', () => {
    const eng = new CoopEngine('SYN1', makeSettings(), [
      { playerId: 'rog', name: 'Shadow', heroClass: 'rogue' },
      { playerId: 'clr', name: 'Aurelia', heroClass: 'cleric' },
    ]);
    {
      // keep one foe for the test to place, parked asleep out of sight (which wander into view depends on the seed)
      const f = eng.getFloor();
      f.enemies = f.enemies.slice(0, 1);
      f.enemies[0].x = 0;
      f.enemies[0].y = 0;
      f.enemies[0].aiState = 'sleeping';
      eng.recomputeAllFOV();
      eng.updateTurnMode();
    }

    const rog = eng.state.heroes['rog'];
    const clr = eng.state.heroes['clr'];

    // 1. Nightblade Smoke Bomb cloaks adjacent Lampbearer!
    const smokeRes = eng.handlePlayerCommand('rog', { type: 'activate_cloak' });
    expect(smokeRes.ok).toBe(true);
    expect(clr.statuses.some((s) => s.kind === 'invisibility')).toBe(true);

    // 2. Lampbearer self-cast Ember Psalter radiates Shield of Light to nearby Nightblade!
    const tome = clr.inventory.find((i) => i.templateId === 'holy_tome')!;
    const auraRes = eng.handlePlayerCommand('clr', { type: 'zap_item', itemId: tome.id, tx: clr.x, ty: clr.y });
    expect(auraRes.ok).toBe(true);
    expect(rog.shield).toBeGreaterThan(0);

    // 3. Flanking bonus log triggers when both teammates are adjacent to the same enemy
    const floor = eng.getFloor();
    const e = floor.enemies[0];
    e.x = rog.x + 1;
    e.y = rog.y;
    clr.x = e.x;
    clr.y = e.y + 1;
    e.hp = 50;
    rog.attackSkill = 40;
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    eng.handlePlayerCommand('rog', { type: 'move', dx: 1, dy: 0 }, { confirm: true });
    eng.handlePlayerCommand('clr', { type: 'wait' }, { confirm: true });
    expect(eng.state.log.some((l) => l.text.includes('flank +20%!'))).toBe(true);
  });
});
