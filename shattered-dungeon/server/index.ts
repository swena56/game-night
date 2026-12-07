import http from 'node:http';
import path from 'node:path';
import { Server } from 'socket.io';
import type { HeroClass } from '../src/core/types';
import type { CoopRoomSettings, PingKind, PlayerCommand } from '../src/core/coopTypes';
import { CoopRoomManager } from './roomManager';

export interface CoopServerHandle {
  port: number;
  io: Server;
  httpServer: http.Server;
  manager: CoopRoomManager;
  close: () => Promise<void>;
}

export async function createCoopServer(opts: { port?: number; saveDir?: string } = {}): Promise<CoopServerHandle> {
  const saveDir = opts.saveDir ?? path.resolve(process.cwd(), 'data/coop-saves');
  const manager = new CoopRoomManager(saveDir);

  const httpServer = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, rooms: manager.listPublicRooms().length }));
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
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });

  const socketRoom = new Map<string, { code: string; playerId: string }>();

  io.on('connection', (socket) => {
    socket.on(
      'ensure_game_night_match',
      (
        payload: {
          code: string;
          seed: string;
          difficulty: 'normal' | 'hard';
          maxDepth: number;
          bossRush?: boolean;
          roster: { playerId: string; name: string; heroClass: HeroClass; isBot?: boolean }[];
          myPlayerId: string;
          myName: string;
          spectator?: boolean;
        },
        cb?: (res: unknown) => void
      ) => {
        try {
          const { room, packet } = manager.ensureGameNightMatch(socket.id, payload);
          socket.join(room.code);
          socketRoom.set(socket.id, { code: room.code, playerId: payload.myPlayerId });
          io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
          io.to(room.code).emit('state_update', packet);
          cb?.({ ok: true, lobby: manager.getLobbyState(room), packet });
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
        payload: { playerId: string; name: string; settings?: Partial<CoopRoomSettings>; code?: string },
        cb?: (res: unknown) => void
      ) => {
        try {
          const room = manager.createRoom(socket.id, payload.playerId, payload.name, payload.settings, payload.code);
          socket.join(room.code);
          socketRoom.set(socket.id, { code: room.code, playerId: payload.playerId });
          io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
          cb?.({ ok: true, lobby: manager.getLobbyState(room), state: room.engine?.exportState() ?? null });
        } catch (err) {
          cb?.({ ok: false, error: (err as Error).message });
        }
      }
    );

    socket.on(
      'join_room',
      (
        payload: { code: string; playerId: string; name: string; spectator?: boolean },
        cb?: (res: unknown) => void
      ) => {
        try {
          const room = manager.joinRoom(payload.code, socket.id, payload.playerId, payload.name, Boolean(payload.spectator));
          socket.join(room.code);
          socketRoom.set(socket.id, { code: room.code, playerId: payload.playerId });
          io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
          cb?.({
            ok: true,
            lobby: manager.getLobbyState(room),
            state: room.engine?.exportState() ?? null,
            chat: room.chat,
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

    socket.on('start_game', (payload: { resumeSaved?: boolean } = {}, cb?: (res: unknown) => void) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return cb?.({ ok: false, error: 'Not in a room.' });
      const room = manager.getRoom(meta.code);
      if (!room) return cb?.({ ok: false, error: 'Room not found.' });
      try {
        const packet = manager.startGame(room, meta.playerId, Boolean(payload.resumeSaved));
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
        io.to(room.code).emit('state_update', packet);
        cb?.({ ok: true, packet });
      } catch (err) {
        cb?.({ ok: false, error: (err as Error).message });
      }
    });

    socket.on(
      'command',
      (
        payload: { command: PlayerCommand; confirm?: boolean; expectedTurnId?: number },
        cb?: (res: unknown) => void
      ) => {
        const meta = socketRoom.get(socket.id);
        if (!meta) return cb?.({ ok: false, error: 'Not in a room.' });
        const room = manager.getRoom(meta.code);
        if (!room) return cb?.({ ok: false, error: 'Room not found.' });
        const res = manager.handleCommand(room, meta.playerId, payload.command, {
          confirm: payload.confirm,
          expectedTurnId: payload.expectedTurnId,
        });
        if (res.ok && res.packet) {
          io.to(room.code).emit('state_update', res.packet);
          if (room.phase === 'over') {
            io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
          }
        }
        cb?.({ ok: res.ok, error: res.error });
      }
    );

    socket.on('ping_map', (payload: { kind: PingKind; x: number; y: number }) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      const ping = manager.addPing(room, meta.playerId, payload.kind, payload.x, payload.y);
      if (ping) io.to(room.code).emit('map_ping', ping);
    });

    socket.on('chat', (text: string) => {
      const meta = socketRoom.get(socket.id);
      if (!meta) return;
      const room = manager.getRoom(meta.code);
      if (!room) return;
      const msg = manager.addChat(room, meta.playerId, text);
      if (msg) io.to(room.code).emit('chat_message', msg);
    });

    socket.on('disconnect', () => {
      socketRoom.delete(socket.id);
      const room = manager.handleDisconnect(socket.id);
      if (room) {
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
        if (room.engine) {
          io.to(room.code).emit('state_update', {
            turnId: room.engine.state.turnId,
            state: room.engine.exportState(),
            events: room.engine.drainEvents(),
          });
        }
      }
    });
  });

  // Authoritative combat turn timer tick (every 500ms)
  const timer = setInterval(() => {
    const resolved = manager.tickTurnTimers();
    for (const { room, packet } of resolved) {
      io.to(room.code).emit('state_update', packet);
      if (room.phase === 'over') {
        io.to(room.code).emit('lobby_update', manager.getLobbyState(room));
      }
    }
  }, 500);

  const requestedPort = opts.port ?? Number(process.env.COOP_PORT || 8001);
  await new Promise<void>((resolve) => {
    httpServer.listen(requestedPort, '0.0.0.0', () => resolve());
  });
  const addr = httpServer.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : requestedPort;

  return {
    port: actualPort,
    io,
    httpServer,
    manager,
    async close() {
      clearInterval(timer);
      await new Promise<void>((resolve) => io.close(() => resolve()));
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    },
  };
}

// Direct CLI execution: `npx tsx server/index.ts`
const isDirect =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  (process.argv[1].endsWith('server/index.ts') || process.argv[1].endsWith('server\\index.ts'));

if (isDirect) {
  createCoopServer().then((srv) => {
    console.log(`Shattered Dungeon Co-op Server running on port ${srv.port}`);
  });
}
