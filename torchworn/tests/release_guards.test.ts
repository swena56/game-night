import { afterEach, describe, expect, it } from 'vitest';
import { io as connect } from 'socket.io-client';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { allowedOrigins, createCoopServer, type CoopServerHandle } from '../server/index';
import { COOP_PROTOCOL, OUTDATED, protocolFits } from '../src/core/coopProtocol';
import { BACKUP_TURNS, CHEAP_MS, backupDue, saveDelay } from '../src/save/storage';
import type { GameState } from '../src/core/types';

let server: CoopServerHandle | undefined;
let dir = '';
afterEach(async () => { await server?.close(); server = undefined; if (dir) fs.rmSync(dir, { recursive: true, force: true }); dir = ''; });

describe('a page and a co-op server of different versions', () => {
  it('a page from another protocol is refused with a reason, and one that fits gets in', async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-proto-'));
    server = await createCoopServer({ port: 0, saveDir: dir });
    const port = (server.httpServer.address() as { port: number }).port;
    const knock = (auth: object) => new Promise<string>((done) => {
      const s = connect(`http://127.0.0.1:${port}`, { transports: ['websocket'], auth, reconnection: false });
      s.on('connect', () => { s.close(); done('in'); });
      s.on('connect_error', (e) => { s.close(); done(e.message); });
    });
    expect(await knock({ protocol: COOP_PROTOCOL })).toBe('in');
    expect(await knock({ protocol: COOP_PROTOCOL + 1 })).toBe(OUTDATED);
    expect(await knock({})).toBe(protocolFits(undefined) ? 'in' : OUTDATED);
  }, 20000);

  it('origins can be narrowed in production', () => {
    expect(allowedOrigins('')).toBe('*');
    expect(allowedOrigins('https://a.example, https://b.example')).toEqual(['https://a.example', 'https://b.example']);
  });

  it('HTTP endpoints enforce COOP_ORIGINS instead of returning wildcard *', async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-cors-'));
    server = await createCoopServer({
      port: 0,
      saveDir: dir,
      origins: ['https://allowed.example'],
    });
    const base = `http://127.0.0.1:${server.port}`;

    const allowedRes = await fetch(`${base}/health`, {
      headers: { Origin: 'https://allowed.example' },
    });
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers.get('access-control-allow-origin')).toBe('https://allowed.example');
    expect(allowedRes.headers.get('vary')).toContain('Origin');

    const deniedRes = await fetch(`${base}/rooms`, {
      headers: { Origin: 'https://evil.example' },
    });
    expect(deniedRes.headers.get('access-control-allow-origin')).toBeNull();
    expect(deniedRes.headers.get('vary')).toContain('Origin');

    const deniedPreflight = await fetch(`${base}/leaderboard`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example' },
    });
    expect(deniedPreflight.status).toBe(403);
    expect(deniedPreflight.headers.get('access-control-allow-origin')).toBeNull();
  }, 20000);
});

describe('saving a long run', () => {
  const at = (turn: number, currentDepth = 3, seed = 'S') => ({ turn, currentDepth, config: { seed, heroClass: 'warrior' } }) as unknown as GameState;
  it('renews the backup on a new floor, a new run, going back in time, and every so many turns', () => {
    const known = { last: at(30), backup: at(25), cost: CHEAP_MS + 1 };
    expect(backupDue(undefined, at(1))).toBe(true);
    expect(backupDue({ ...known, backup: null }, at(2))).toBe(true);
    expect(backupDue(known, at(31))).toBe(false);
    expect(backupDue(known, at(25 + BACKUP_TURNS))).toBe(true);
    expect(backupDue(known, at(31, 4))).toBe(true);
    expect(backupDue(known, at(31, 3, 'T'))).toBe(true);
    expect(backupDue(known, at(12))).toBe(true);
    expect(backupDue({ ...known, cost: 3 }, at(31))).toBe(true); // while it is quick, the backup follows every turn
  });
  it('waits longer when a save costs more, and never past four seconds', () => {
    expect([0, 10, 60, 1000].map(saveDelay)).toEqual([400, 400, 1800, 4000]);
  });
});
