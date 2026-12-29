/** Four rooms of four socket clients against a separate server process. See docs/network-soak.md. */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { io, type Socket } from 'socket.io-client';
import { COOP_PROTOCOL } from '../src/core/coopProtocol';

const argument = (name: string, fallback: number) => {
  const index = process.argv.indexOf(`--${name}`);
  const value = index < 0 ? fallback : Number(process.argv[index + 1]);
  if (!Number.isFinite(value) || value <= 0) throw new Error(`Invalid --${name}`);
  return value;
};
const seconds = argument('seconds', 1860);
const intervalMs = argument('interval-ms', 1000);
const sampleMs = argument('sample-ms', 30000);
const reconnectMs = argument('reconnect-ms', 60000);
const saveDir = mkdtempSync(path.join(os.tmpdir(), 'torchworn-soak-'));
const server = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], {
  env: { ...process.env, COOP_PORT: '0', COOP_SAVE_DIR: saveDir },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const sockets: Socket[] = [];
const ack = (socket: Socket, event: string, payload: unknown): Promise<any> => new Promise((resolve, reject) => {
  socket.timeout(10000).emit(event, payload, (err: Error | null, reply: unknown) => err ? reject(err) : resolve(reply));
});
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
type Room = { index: number; code: string; sockets: Socket[]; seatTokens: string[]; phase: string; rematches: number; reconnects: number; accepted: number; rejected: number; rejectReasons: Record<string, number> };
const rooms: Room[] = [];
let failed: unknown;
try {
  const port = await new Promise<number>((resolve, reject) => {
    let buffer = '';
    const timeout = setTimeout(() => reject(new Error('Server startup timed out')), 15000);
    server.once('error', reject);
    server.once('exit', (code) => reject(new Error(`Server exited before startup: ${code}`)));
    server.stdout.on('data', (chunk: Buffer) => {
      buffer += chunk.toString();
      const match = /running on port (\d+)/.exec(buffer);
      if (match) { clearTimeout(timeout); resolve(Number(match[1])); }
    });
  });
  const url = `http://127.0.0.1:${port}`;
  for (let r = 0; r < 4; r++) {
    const group = Array.from({ length: 4 }, () => io(url, { transports: ['websocket'], reconnection: false, auth: { protocol: COOP_PROTOCOL } }));
    sockets.push(...group);
    await Promise.all(group.map((s) => new Promise<void>((resolve, reject) => {
      s.once('connect', resolve);
      s.once('connect_error', reject);
    })));
    const created = await ack(group[0], 'create_room', { playerId: `r${r}p0`, name: `Player ${r}-0`, settings: { maxPlayers: 4, seed: `SOAK-${r}`, turnTimerSec: 0 } });
    if (!created.ok) throw new Error(`Create room: ${created.error}`);
    const room: Room = { index: r, code: created.lobby.roomCode, sockets: group, seatTokens: [], phase: 'lobby', rematches: 0, reconnects: 0, accepted: 0, rejected: 0, rejectReasons: {} };
    group[0].on('lobby_update', (lobby) => { room.phase = lobby.phase; });
    for (let p = 1; p < 4; p++) {
      const joined = await ack(group[p], 'join_room', { code: room.code, playerId: `r${r}p${p}`, name: `Player ${r}-${p}` });
      if (!joined.ok || joined.lobby.players.filter((seat: any) => !seat.spectator).length !== p + 1) throw new Error(`Join room ${r} player ${p}: ${joined.error ?? 'wrong seat count'}`);
      if (typeof joined.seatToken !== 'string') throw new Error(`Missing seat token for room ${r} player ${p}`);
      room.seatTokens[p] = joined.seatToken;
      group[p].emit('set_ready', true);
    }
    const started = await ack(group[0], 'start_game', {});
    if (!started.ok || started.packet.state.heroOrder.length !== 4) throw new Error(`Start room ${r}: ${started.error ?? 'wrong roster'}`);
    room.phase = 'playing';
    rooms.push(room);
  }
  const start = Date.now();
  let nextSample = start;
  let nextReconnect = start + reconnectMs;
  let reconnectIndex = 0;
  let lastCycle = start;
  while (Date.now() - start < seconds * 1000) {
    const cycle = Date.now();
    // a computer that went to sleep would end the run early by the clock, and look like a pass
    if (cycle - lastCycle > 30000) throw new Error(`Nothing ran for ${Math.round((cycle - lastCycle) / 1000)} s: the computer slept, so this is no soak`);
    lastCycle = cycle;
    const reconnectRoom = cycle >= nextReconnect ? reconnectIndex++ % rooms.length : -1;
    if (reconnectRoom >= 0) nextReconnect = cycle + reconnectMs;
    await Promise.all(rooms.map(async (room, roomIndex) => {
      if (room.sockets.some((socket) => !socket.connected)) throw new Error(`Unexpected disconnect in ${room.code}`);
      if (room.phase === 'over') {
        const result = await ack(room.sockets[0], 'after_match', { choice: 'rematch' });
        if (!result.ok) throw new Error(`Rematch ${room.code}: ${result.error}`);
        room.rematches++;
        room.phase = 'playing';
      }
      if (roomIndex === reconnectRoom && room.phase === 'playing') {
        const player = 1 + (room.reconnects % 3);
        const socket = room.sockets[player];
        socket.disconnect();
        // Let the server process the departure while other rooms continue their workload.
        await sleep(100);
        const connected = new Promise<void>((resolve, reject) => {
          const cleanup = () => { clearTimeout(timeout); socket.off('connect', onConnect); socket.off('connect_error', onError); };
          const onConnect = () => { cleanup(); resolve(); };
          const onError = (error: Error) => { cleanup(); reject(error); };
          const timeout = setTimeout(() => { cleanup(); reject(new Error(`Reconnect timed out in ${room.code}`)); }, 10000);
          socket.once('connect', onConnect);
          socket.once('connect_error', onError);
        });
        socket.connect();
        await connected;
        const playerId = `r${room.index}p${player}`;
        const joined = await ack(socket, 'join_room', { code: room.code, playerId, name: `Player ${room.index}-${player}`, seatToken: room.seatTokens[player] });
        if (!joined.ok || !joined.state?.heroes?.[playerId]?.connected || joined.state.heroOrder?.length !== 4) {
          throw new Error(`Rejoin ${room.code} player ${player}: ${joined.error ?? 'missing connected hero or roster'}`);
        }
        room.reconnects++;
      }
      for (const socket of room.sockets) {
        const result = await ack(socket, 'command', { command: { type: 'wait' }, confirm: true });
        if (result.ok) room.accepted++;
        else {
          room.rejected++;
          const reason = typeof result.error === 'string' ? result.error : 'No reason returned';
          room.rejectReasons[reason] = (room.rejectReasons[reason] ?? 0) + 1;
        }
      }
    }));
    if (Date.now() >= nextSample) {
      const response = await fetch(`${url}/health`);
      if (!response.ok) throw new Error(`Health returned ${response.status}`);
      const health = await response.json();
      const memory = process.memoryUsage();
      console.log(JSON.stringify({ elapsedSec: Math.round((Date.now() - start) / 1000), health, clientRssMB: Math.round(memory.rss / 1048576), clientHeapMB: Math.round(memory.heapUsed / 1048576), rooms: rooms.map(({ code, phase, rematches, reconnects, accepted, rejected, rejectReasons }) => ({ code, phase, rematches, reconnects, accepted, rejected, rejectReasons })) }));
      nextSample = Date.now() + sampleMs;
    }
    await sleep(Math.max(0, intervalMs - (Date.now() - cycle)));
  }
  // a downed hero is refused now and then; a room that is mostly refused did no work, and that is no pass
  for (const { code, accepted, rejected, rejectReasons } of rooms) {
    if (accepted <= rejected) throw new Error(`Room ${code}: ${accepted} commands taken, ${rejected} refused: ${JSON.stringify(rejectReasons)}`);
  }
} catch (error) {
  failed = error;
} finally {
  for (const socket of sockets) socket.disconnect();
  if (server.exitCode === null && server.signalCode === null) {
    server.kill('SIGTERM');
    await new Promise<void>((resolve) => server.once('exit', () => resolve()));
  }
  rmSync(saveDir, { recursive: true, force: true });
}
if (failed) { console.error(failed); process.exitCode = 1; }
