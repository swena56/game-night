import http from 'node:http';
import path from 'node:path';
import { Server } from 'socket.io';
import type { HeroClass } from '../src/core/types';
import { OUTDATED, protocolFits } from '../src/core/coopProtocol';
import { VALID_PING_KINDS, type CoopRoomSettings, type PingKind, type PlayerCommand } from '../src/core/coopTypes';
import { CoopRoomManager, isValidCommand, type ManagedRoom } from './roomManager';
import type { ServerStatePacket } from '../src/core/coopTypes';
import { MODE_META } from '../src/core/competitive';
import { ServerMetrics, healthReport } from './metrics';
import { LeaderboardStore, handleLeaderboard } from './leaderboard';

export interface CoopServerHandle {
  port: number;
  io: Server;
  httpServer: http.Server;
  manager: CoopRoomManager;
  close: () => Promise<void>;
}

/** COOP_ORIGINS, comma-separated: which pages may talk to this server directly. Unset means any, for play on a home network. */
export function allowedOrigins(value = process.env.COOP_ORIGINS): '*' | string[] {
  const list = (value ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  return list.length ? list : '*';
}

/**
 * Apply HTTP CORS headers matching `allowedOrigins()`.
 * Returns false when a disallowed preflight request has already been rejected (403).
 */
export function applyHttpCors(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  origins: '*' | string[] = allowedOrigins()
): boolean {
  if (origins === '*') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    return true;
  }
  res.setHeader('Vary', 'Origin');
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  if (!origin) return true;
  if (origins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    return true;
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Origin not allowed.' }));
    return false;
  }
  return true;
}

export async function createCoopServer(
  opts: { port?: number; saveDir?: string; origins?: '*' | string[]; strictProtocol?: boolean } = {}
): Promise<CoopServerHandle> {
  const saveDir = opts.saveDir ?? (process.env.COOP_SAVE_DIR || path.resolve(process.cwd(), 'data/coop-saves'));
  const origins = opts.origins ?? allowedOrigins();
  const manager = new CoopRoomManager(saveDir, { strictProtocol: opts.strictProtocol });
  const metrics = new ServerMetrics();
  const boards = new LeaderboardStore(process.env.LEADERBOARD_DIR || path.resolve(saveDir, '..', 'leaderboards'));

  const httpServer = http.createServer((req, res) => {
    if (!applyHttpCors(req, res, origins)) return;
    if (handleLeaderboard(boards, req, res)) return;
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(healthReport(manager, metrics)));
      return;
    }
    // Phase 6: a finished competitive match's result, for Game Night to verify instead of trusting a client
    const matchUrl = /^\/match\/([A-Za-z0-9]{1,8})$/.exec(req.url ?? '');
    if (matchUrl) {
      const room = manager.getRoom(matchUrl[1]);
      const st = room?.engine?.state;
      const m = st?.match;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (!st || !m || m.winnerTeam === null) {
        res.end(JSON.stringify({ ended: false }));
        return;
      }
      res.end(
        JSON.stringify({
          ended: true,
          mode: m.mode,
          modeName: MODE_META[m.mode].name,
          winnerTeam: m.winnerTeam,
          endReason: m.endReason,
          endedTurn: m.endedTurn,
          teams: m.teams.map((t) => ({ id: t.id, score: t.score })),
          heroes: st.heroOrder.map((id) => ({
            id,
            team: st.heroes[id]?.team ?? 0,
            eliminated: Boolean(st.heroes[id]?.eliminated),
            score: m.teams.find((t) => t.id === (st.heroes[id]?.team ?? 0))?.score ?? 0,
            ...m.stats[id],
          })),
        })
      );
      return;
    }
    if (req.url === '/rooms') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(manager.listPublicRooms()));
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  const io = new Server(httpServer, {
    cors: { origin: origins, methods: ['GET', 'POST'] },
    // phase 7: state packets are large, repetitive JSON (tile grids); deflate cuts them ~10x on the wire
    perMessageDeflate: { threshold: 2048 },
  });

  const socketRoom = new Map<string, { code: string; playerId: string }>();

  /**
   * Send a state packet to a room. Co-op rooms get one broadcast; in a competitive match every socket gets its own
   * copy holding only what its team may know (phase 6: no hidden rivals, intents or tiles on the wire).
   */
  const sendState = (room: ManagedRoom, packet: ServerStatePacket) => {
    if (!room.engine?.state.match) {
      const p = manager.packetFor(room, packet, undefined);
      metrics.packet(p, room.sockets.size);
      io.to(room.code).emit('state_update', p);
      return;
    }
    for (const [sid, pid] of room.sockets) {
      const p = manager.packetFor(room, packet, pid);
      metrics.packet(p, 1);
      io.to(sid).emit('state_update', p);
    }
  };
  /** The packet for the socket that asked (callbacks). */
  const own = (room: ManagedRoom, packet: ServerStatePacket | null, playerId: string) =>
    packet ? manager.packetFor(room, packet, playerId) : null;

  /** Per-socket token buckets: commands allow auto-walk bursts, chat and pings are slower. */
  const RATE = {
    command: { cap: 40, perSec: 15 },
    chat: { cap: 5, perSec: 1 },
    ping: { cap: 6, perSec: 2 },
    join: { cap: 6, perSec: 0.5 },
  } as const;
  type RateKind = keyof typeof RATE;
  const buckets = new Map<string, Record<RateKind, { tokens: number; at: number }>>();
  const allow = (socketId: string, kind: RateKind): boolean => {
    let b = buckets.get(socketId);
    const now = Date.now();
    if (!b) {
      b = {
        command: { tokens: RATE.command.cap, at: now },
        chat: { tokens: RATE.chat.cap, at: now },
        ping: { tokens: RATE.ping.cap, at: now },
        join: { tokens: RATE.join.cap, at: now },
      };
      buckets.set(socketId, b);
    }
    const s = b[kind];
    s.tokens = Math.min(RATE[kind].cap, s.tokens + ((now - s.at) / 1000) * RATE[kind].perSec);
    s.at = now;
    if (s.tokens < 1) return false;
    s.tokens -= 1;
    return true;
  };

  io.use((socket, next) => (protocolFits(socket.handshake.auth?.protocol) ? next() : next(new Error(OUTDATED))));

  io.on('connection', (socket) => {
    const checkIdentity = (playerId: string) => {
      const previous = socketRoom.get(socket.id);
      if (previous && previous.playerId !== playerId) throw new Error('Reconnect before changing your party identity.');
    };
    const attach = (room: ManagedRoom, playerId: string) => {
      const previous = socketRoom.get(socket.id);
      if (previous && previous.code !== room.code) {
        const oldRoom = manager.getRoom(previous.code);
        socket.leave(previous.code);
        if (oldRoom && manager.detachSocket(oldRoom, socket.id)) {
          io.to(oldRoom.code).emit('lobby_update', manager.getLobbyState(oldRoom));
          if (oldRoom.engine) sendState(oldRoom, manager.makeStatePacket(oldRoom));
        }
      }
      socket.join(room.code);
      socketRoom.set(socket.id, { code: room.code, playerId });
    };
    socket.on(
      'ensure_game_night_match',
      (
        payload: {
          code: string;
          seed: string;
          difficulty: 'normal' | 'hard';
          maxDepth: number;
          bossRush?: boolean;
          unlocks?: unknown;
          roster: { playerId: string; name: string; heroClass: HeroClass; isBot?: boolean }[];
          myPlayerId: string;
          myName: string;
          spectator?: boolean;
          seatToken?: string;
          matchNo?: number;
        },
        cb?: (res: unknown) => void
      ) => {
        if (!allow(socket.id, 'join')) return cb?.({ ok: false, error: 'Too many requests, slow down.' });
        try {
          if (!payload || typeof payload.code !== 'string' || typeof payload.myPlayerId !== 'string' || !Array.isArray(payload.roster)) {
            throw new Error('Bad match request.');
          }
          checkIdentity(payload.myPlayerId);
          const { room, packet } = manager.ensureGameNightMatch(socket.id, payload);
          attach(room, payload.myPlayerId);
          io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
          sendState(room, packet);
          cb?.({ ok: true, lobby: manager.getLobbyState(room), packet: own(room, packet, payload.myPlayerId), seatToken: manager.seatToken(room, payload.myPlayerId) });
        } catch (err) {
          cb?.({ ok: false, error: (err as Error).message });
        }
      }
    );

    socket.on('list_rooms', (cb?: (rooms: unknown) => void) => {
      cb?.(manager.listPublicRooms());
    });

    socket.on(
      'create_room',
      (
        payload: { playerId: string; name: string; settings?: Partial<CoopRoomSettings>; code?: string; seatToken?: string },
        cb?: (res: unknown) => void
      ) => {
        if (!allow(socket.id, 'join')) return cb?.({ ok: false, error: 'Too many requests, slow down.' });
        try {
          if (!payload || typeof payload.playerId !== 'string' || typeof payload.name !== 'string') throw new Error('Bad room request.');
          checkIdentity(payload.playerId);
          const room = manager.createRoom(socket.id, payload.playerId, payload.name, payload.settings, payload.code, payload.seatToken);
          attach(room, payload.playerId);
          io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
          cb?.({
            ok: true,
            lobby: manager.getLobbyState(room),
            state: room.engine ? own(room, manager.makeStatePacket(room), payload.playerId)?.state ?? null : null,
            seatToken: manager.seatToken(room, payload.playerId),
          });
        } catch (err) {
          cb?.({ ok: false, error: (err as Error).message });
        }
      }
    );

    socket.on(
      'join_room',
      (
        payload: { code: string; playerId: string; name: string; spectator?: boolean; seatToken?: string },
        cb?: (res: unknown) => void
      ) => {
        if (!allow(socket.id, 'join')) return cb?.({ ok: false, error: 'Too many requests, slow down.' });
        try {
          if (!payload || typeof payload.code !== 'string' || typeof payload.playerId !== 'string') throw new Error('Bad join request.');
          checkIdentity(payload.playerId);
          const room = manager.joinRoom(
            payload.code,
            socket.id,
            payload.playerId,
            String(payload.name ?? ''),
            Boolean(payload.spectator),
            payload.seatToken
          );
          attach(room, payload.playerId);
          io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
          const statePacket = room.engine ? manager.makeStatePacket(room) : null;
          if (statePacket) sendState(room, statePacket);
          const mine = own(room, statePacket, payload.playerId);
          cb?.({
            ok: true,
            lobby: manager.getLobbyState(room),
            state: mine?.state ?? null,
            packet: mine,
            chat: room.chat,
            seatToken: manager.seatToken(room, payload.playerId),
          });
        } catch (err) {
          cb?.({ ok: false, error: (err as Error).message });
        }
      }
    );

    socket.on('update_settings', (partial: Partial<CoopRoomSettings>) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      manager.updateSettings(room, meta.playerId, partial);
      io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
    });

    socket.on('select_hero', (heroClass: HeroClass) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      manager.setPlayerHero(room, meta.playerId, heroClass);
      io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
    });

    socket.on('set_team', (payload: { playerId?: string; team: number | null }) => {
      const meta = socketRoom.get(socket.id);
      if (!meta || !payload) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      const target = typeof payload.playerId === 'string' ? payload.playerId : meta.playerId;
      if (manager.setPlayerTeam(room, meta.playerId, target, payload.team === null ? null : Number(payload.team))) {
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
      }
    });

    socket.on('set_ready', (ready: boolean) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      manager.setPlayerReady(room, meta.playerId, ready);
      io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
    });

    socket.on('add_bot', (heroClass?: HeroClass) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      if (manager.addBot(room, meta.playerId, heroClass)) {
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
      }
    });

    socket.on('remove_bot', (botId: string) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      if (manager.removeBot(room, meta.playerId, botId)) {
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
      }
    });

    socket.on('after_match', (payload: { choice?: string } = {}, cb?: (res: unknown) => void) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return cb?.({ ok: false, error: 'Not in a room.' });
      if (!allow(socket.id, 'join')) return cb?.({ ok: false, error: 'Too many requests, slow down.' });
      const room = manager.getRoom(meta.code);
      if (!room) return cb?.({ ok: false, error: 'Room not found.' });
      try {
        const packet = manager.afterMatch(room, meta.playerId, payload?.choice === 'lobby' ? 'lobby' : 'rematch');
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
        if (packet) sendState(room, packet);
        cb?.({ ok: true, lobby: manager.getLobbyState(room) });
      } catch (err) {
        cb?.({ ok: false, error: (err as Error).message });
      }
    });

    socket.on('start_game', (payload: { resumeSaved?: boolean } = {}, cb?: (res: unknown) => void) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return cb?.({ ok: false, error: 'Not in a room.' });
      const room = manager.getRoom(meta.code);
      if (!room) return cb?.({ ok: false, error: 'Room not found.' });
      try {
        const packet = manager.startGame(room, meta.playerId, Boolean(payload.resumeSaved));
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
        sendState(room, packet);
        cb?.({ ok: true, packet: own(room, packet, meta.playerId) });
      } catch (err) {
        cb?.({ ok: false, error: (err as Error).message });
      }
    });

    socket.on(
      'command',
      (
        payload: {
          command: PlayerCommand;
          confirm?: boolean;
          expectedTurnId?: number;
          expectedDepth?: number;
          expectedTurnMode?: 'combat' | 'exploration';
          actionId?: string;
          asHeroId?: string;
        },
        cb?: (res: unknown) => void
      ) => {
        const reply = typeof cb === 'function' ? cb : () => {};
        const meta = socketRoom.get(socket.id);
        if (!meta) return reply({ ok: false, error: 'Not in a room.' });
        if (!allow(socket.id, 'command')) return reply({ ok: false, error: 'Too many actions, slow down.' });
        const room = manager.getRoom(meta.code);
        if (!room) return reply({ ok: false, error: 'Room not found.' });
        if (!payload || !isValidCommand(payload.command)) return reply({ ok: false, error: 'Unknown action.' });
        if (payload.expectedTurnId !== undefined && (!Number.isInteger(payload.expectedTurnId) || payload.expectedTurnId < 0)) {
          return reply({ ok: false, error: 'Invalid expectedTurnId.' });
        }
        if (payload.expectedDepth !== undefined && (!Number.isInteger(payload.expectedDepth) || payload.expectedDepth < 1)) {
          return reply({ ok: false, error: 'Invalid expectedDepth.' });
        }
        if (
          payload.expectedTurnMode !== undefined &&
          payload.expectedTurnMode !== 'combat' &&
          payload.expectedTurnMode !== 'exploration'
        ) {
          return reply({ ok: false, error: 'Invalid expectedTurnMode.' });
        }
        if (
          payload.actionId !== undefined &&
          (typeof payload.actionId !== 'string' || payload.actionId.trim().length === 0 || payload.actionId.length > 64)
        ) {
          return reply({ ok: false, error: 'Invalid actionId.' });
        }
        const t0 = performance.now();
        const was = room.phase;
        try {
          const res = manager.handleCommand(room, meta.playerId, payload.command, {
            confirm: payload.confirm === undefined ? undefined : Boolean(payload.confirm),
            expectedTurnId: payload.expectedTurnId,
            expectedDepth: payload.expectedDepth,
            expectedTurnMode: payload.expectedTurnMode,
            actionId: payload.actionId?.trim(),
            asHeroId: typeof payload.asHeroId === 'string' && payload.asHeroId.length <= 64 ? payload.asHeroId : undefined,
          });
          if (res.ok && res.packet) {
            sendState(room, res.packet);
            if (room.phase === 'over' || room.phase !== was) {
              io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
            }
          }
          metrics.command(performance.now() - t0, res.ok);
          reply({
            ok: res.ok,
            error: res.error,
            duplicate: res.duplicate,
            stateRevision: room.engine?.state.stateRevision,
          });
        } catch (err) {
          console.error(`[coop] command ${payload.command.type} in ${room.code} failed:`, err);
          reply({ ok: false, error: 'That action failed on the server.' });
        }
      }
    );

    socket.on('action_status', (actionId: unknown, cb?: (res: unknown) => void) => {
      if (typeof cb !== 'function') return;
      const meta = socketRoom.get(socket.id);
      const engine = meta && manager.getRoom(meta.code)?.engine;
      if (!engine || typeof actionId !== 'string' || actionId.length > 64) return cb({ ok: false });
      cb({ ok: true, counted: engine.tookAction(actionId) });
    });

    socket.on('request_sync', (cb?: (res: unknown) => void) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return cb?.({ ok: false, error: 'Not in a room.' });
      const room = manager.getRoom(meta.code);
      if (!room) return cb?.({ ok: false, error: 'Room not found.' });
      const packet = room.engine
        ? {
            turnId: room.engine.state.turnId,
            stateRevision: room.engine.state.stateRevision,
            state: room.engine.exportState(),
            events: [],
          }
        : null;
      cb?.({ ok: true, lobby: manager.getLobbyState(room), packet: own(room, packet, meta.playerId) });
    });

    // Phase 7: the client's performance panel / 🔬 probe asks for the co-op server's own numbers
    socket.on('server_stats', (cb?: (res: unknown) => void) => {
      if (typeof cb === 'function') cb(healthReport(manager, metrics));
    });

    socket.on('takeover_hero', (payload: { targetHeroId?: string | null } = {}, cb?: (res: unknown) => void) => {
      const reply = typeof cb === 'function' ? cb : () => {};
      const meta = socketRoom.get(socket.id);
      if (!meta) return reply({ ok: false, error: 'Not in a room.' });
      const room = manager.getRoom(meta.code);
      if (!room) return reply({ ok: false, error: 'Room not found.' });
      const targetHeroId = typeof payload?.targetHeroId === 'string' ? payload.targetHeroId : null;
      const res = manager.takeoverDisconnectedHero(room, meta.playerId, targetHeroId);
      if (res.ok && res.packet) sendState(room, res.packet);
      reply({ ok: res.ok, error: res.error });
    });

    socket.on('ping_map', (payload: { kind: PingKind; x: number; y: number }) => {
      const meta = socketRoom.get(socket.id);
      if (!meta || !allow(socket.id, 'ping')) return;
      if (!payload || !VALID_PING_KINDS.includes(payload.kind) || !Number.isInteger(payload.x) || !Number.isInteger(payload.y)) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      const revBefore = room.engine?.state.stateRevision;
      const ping = manager.addPing(room, meta.playerId, payload.kind, payload.x, payload.y);
      if (ping) {
        // competitive matches: pings are team talk
        if (room.engine?.state.match) {
          for (const [sid, pid] of room.sockets) if (manager.samePingTeam(room, meta.playerId, pid)) io.to(sid).emit('map_ping', ping);
        } else io.to(room.code).emit('map_ping', ping);
      }
      // a ping that became a bot order changes the state: send it now rather than on the next turn
      if (room.engine && room.engine.state.stateRevision !== revBefore) {
        sendState(room, manager.makeStatePacket(room));
      }
    });

    socket.on('chat', (text: string) => {
      const meta = socketRoom.get(socket.id);
      if (!meta || typeof text !== 'string' || !allow(socket.id, 'chat')) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      const msg = manager.addChat(room, meta.playerId, text);
      if (msg) io.to(room.code).emit('chat_message', msg);
    });

    socket.on('disconnect', () => {
      socketRoom.delete(socket.id);
      buckets.delete(socket.id);
      const room = manager.handleDisconnect(socket.id);
      if (room) {
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
        if (room.engine) sendState(room, manager.makeStatePacket(room));
      }
    });
  });

  // Authoritative combat turn timer & autonomous bot heartbeat (every 400ms)
  let evictTick = 0;
  const timer = setInterval(() => {
    if (++evictTick % 150 === 0) manager.evictIdleRooms(); // about once a minute
    const t0 = performance.now();
    const resolved = manager.tickTurnTimers();
    metrics.tick(performance.now() - t0);
    for (const { room, packet } of resolved) {
      sendState(room, packet);
      if (room.phase === 'over') {
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
      }
    }
  }, 400);

  const requestedPort = opts.port ?? Number(process.env.COOP_PORT || 8001);
  try {
    await new Promise<void>((resolve, reject) => {
      httpServer.once('error', reject);
      httpServer.listen(requestedPort, '0.0.0.0', () => {
        httpServer.off('error', reject);
        resolve();
      });
    });
  } catch (error) {
    clearInterval(timer);
    io.close();
    throw error;
  }
  const addr = httpServer.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : requestedPort;

  return {
    port: actualPort,
    io,
    httpServer,
    manager,
    async close() {
      clearInterval(timer);
      manager.flushAll();
      await new Promise<void>((resolve) => io.close(() => resolve()));
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    },
  };
}

// Direct CLI execution: `npx tsx server/index.ts`, or the precompiled `node dist/server.mjs` (polish plan phase 7)
const isDirect =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  /(server[\\/]index\.ts|dist[\\/]server\.mjs)$/.test(process.argv[1]);

if (isDirect) {
  createCoopServer().then((srv) => {
    console.log(`Torchworn Co-op Server running on port ${srv.port}`);
    // Write pending campaign saves before a restart or container stop
    for (const sig of ['SIGTERM', 'SIGINT'] as const) {
      process.once(sig, () => {
        srv.manager.flushAll();
        process.exit(0);
      });
    }
  });
}
