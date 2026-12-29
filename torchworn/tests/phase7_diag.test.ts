import { COOP_PROTOCOL } from '../src/core/coopProtocol';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { io as ioClient } from 'socket.io-client';
import { createCoopServer } from '../server/index';
import { formatServerLine, formatClientLine } from '../src/ui/perfProbe';
import { CoopEngine } from '../src/core/coopEngine';
import { wireState } from '../server/roomManager';
import { unpackWire } from '../src/core/wire';
import { ServerMetrics } from '../server/metrics';

describe('phase 7 diagnostics: the server reports the game that is being played', () => {
  it('counts the UTF-8 bytes of sampled packets', () => {
    const metrics = new ServerMetrics();
    const packet = { text: '🕯️ Torch' };
    metrics.packet(packet, 2);
    expect(metrics.snapshot().packetBytesAvg).toBe(Buffer.byteLength(JSON.stringify(packet), 'utf8'));
    expect(metrics.snapshot().bytesOutEst).toBe(Buffer.byteLength(JSON.stringify(packet), 'utf8') * 2);
  });

  it('rejects promptly if its port is already in use', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-port-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    try {
      await expect(createCoopServer({ port: srv.port, saveDir: tmpDir })).rejects.toMatchObject({ code: 'EADDRINUSE' });
    } finally {
      await srv.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('/health and server_stats count a private match as playing and time its commands', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-diag-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    const url = `http://127.0.0.1:${srv.port}`;
    const c1 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    try {
      await new Promise<void>((res) => c1.on('connect', () => res()));
      // a private room (Game Night matches are never public): /health used to say 0 rooms here
      const created: any = await new Promise((res) =>
        c1.emit('create_room', { playerId: 'p1', name: 'Solo', settings: { maxDepth: 3, isPublic: false } }, res)
      );
      expect(created.ok).toBe(true);
      const started: any = await new Promise((res) => c1.emit('start_game', {}, res));
      expect(started.ok).toBe(true);
      for (let i = 0; i < 3; i++) {
        const r: any = await new Promise((res) => c1.emit('command', { command: { type: 'wait' }, confirm: true }, res));
        expect(r.ok).toBe(true);
      }
      const health = await (await fetch(`${url}/health`)).json();
      expect(health.ok).toBe(true);
      expect(health.publicRooms).toBe(0);
      expect(health.rooms).toBe(1);
      expect(health.playing).toBe(1);
      expect(health.activeGame).toBe(true);
      expect(health.players).toBe(1);
      expect(health.connected).toBe(1);
      expect(health.commands).toBeGreaterThanOrEqual(3);
      expect(health.commandMs.n).toBeGreaterThanOrEqual(3);
      expect(health.commandMs.p50).toBeGreaterThanOrEqual(0);
      expect(health.packets).toBeGreaterThan(0);
      expect(health.packetBytesAvg).toBeGreaterThan(100);
      expect(health.heapUsedMB).toBeGreaterThan(0);
      expect(health.heapTotalMB).toBeGreaterThanOrEqual(health.heapUsedMB);
      expect(health.externalMB).toBeGreaterThanOrEqual(0);
      expect(health.arrayBuffersMB).toBeGreaterThanOrEqual(0);

      const viaSocket: any = await new Promise((res) => c1.emit('server_stats', res));
      expect(viaSocket.playing).toBe(1);
      const line = formatServerLine(viaSocket, 'online');
      expect(line).toContain('1 playing/1 rooms');
      expect(line).not.toContain('no game');
    } finally {
      c1.disconnect();
      await srv.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('probe lines explain a solo run instead of claiming nothing is running', () => {
    expect(formatServerLine(null, 'solo')).toContain('solo run');
    expect(formatServerLine(null, 'online')).toBe('torchworn server …');
    expect(formatServerLine({ playing: 1, rooms: 2, commandMs: { p50: null, p95: null, max: null, n: 0 } }, 'online')).toContain('no actions yet');
    expect(
      formatClientLine({ fps: 60, cpuMs: 3.2, calls: 140, triangles: 52300, geometries: 80, textures: 20, quality: 'high' })
    ).toBe('torchworn 60 fps · 3.2 ms cpu · 140 calls · 52.3k tris · 80 geo/20 tex · high');
  });

  it("the shell probe no longer says 'no game running' for an idle frame loop", () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../../static/shell/probe.js'), 'utf-8');
    expect(src).not.toContain('(no game running)');
    expect(src).toContain('idle (no real-time game ticking)');
  });
});

describe('phase 7 wire size: only the floor being played, tiles packed', () => {
  it('drops visited floors and round-trips the tile grid exactly', () => {
    const eng = new CoopEngine('W1', { seed: 'WIRE', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'w' } as any, [
      { playerId: 'a', name: 'A', heroClass: 'rogue' },
    ]);
    const full = eng.exportState();
    // pretend a second floor was visited: it must not travel
    full.floors[2] = JSON.parse(JSON.stringify(full.floors[1]));
    const f = full.floors[1];
    f.tiles[5].fire = 3;
    f.tiles[6].trap = { kind: 'fire', revealed: true } as any;
    const wire = JSON.parse(JSON.stringify(wireState(full)));
    expect(Object.keys(wire.floors)).toEqual(['1']);
    expect(wire.floors[1].tiles).toBeUndefined();
    const before = JSON.stringify(full.floors[1]).length;
    const after = JSON.stringify(wire.floors[1]).length;
    expect(after).toBeLessThan(before / 3);
    unpackWire({ state: wire });
    expect(wire.floors[1].tiles).toEqual(f.tiles);
    expect(wire.floors[1].tilesPacked).toBeUndefined();
  });
});
