import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CoopClient } from '../src/net/coopClient';
import { createCoopServer, type CoopServerHandle } from '../server/index';
import { CoopRoomManager } from '../server/roomManager';
import type { ServerStatePacket } from '../src/core/coopTypes';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

describe('manual co-op refresh and restoration', () => {
  it('reclaims the same live campaign after a browser refresh and server restart', async () => {
    vi.stubGlobal('localStorage', memoryStorage());
    vi.stubGlobal('sessionStorage', memoryStorage());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-refresh-'));
    let first: CoopServerHandle | null = null;
    let second: CoopServerHandle | null = null;
    let oldClient: CoopClient | null = null;
    let newClient: CoopClient | null = null;
    try {
      first = await createCoopServer({ port: 0, saveDir: dir });
      const port = first.port, url = `http://127.0.0.1:${port}`;
      let connected = false;
      oldClient = new CoopClient('refresh-player');
      oldClient.connect(url, { onConnect: () => { connected = true; } });
      await vi.waitFor(() => expect(connected).toBe(true), { timeout: 5000 });
      const created = await oldClient.createRoom('Alice', { seed: 'RELOAD', maxDepth: 5 }, 'RELOAD');
      expect(created.ok).toBe(true);
      expect((await oldClient.startGame()).ok).toBe(true);
      expect((await oldClient.sendCommand({ type: 'wait' })).ok).toBe(true);
      first.manager.getRoom('RELOAD')!.engine!.state.sharedGold = 91;
      first.manager.persistCampaign(first.manager.getRoom('RELOAD')!);
      oldClient.disconnect();
      await first.close(); first = null;
      const before = new CoopRoomManager(dir).loadSavedCampaign('RELOAD')!.turnId;

      second = await createCoopServer({ port, saveDir: dir });
      const received: ServerStatePacket[] = [];
      newClient = new CoopClient('refresh-player');
      expect(newClient.hasRestorableRoom(url)).toBe(true);
      expect(newClient.hasRestorableRoom(`${url}/other`)).toBe(false);
      newClient.connect(url, { onState: (packet) => received.push(packet) });
      await vi.waitFor(() => expect(received.length).toBeGreaterThan(0), { timeout: 10000 });
      await vi.waitFor(() => expect((newClient as any).roomReady).toBe(true), { timeout: 5000 });
      const restored = received.at(-1)!.state;
      expect(restored.roomCode).toBe('RELOAD');
      expect(restored.turnId).toBe(before);
      expect(restored.sharedGold).toBe(91);
      expect(restored.heroes['refresh-player'].connected).toBe(true);
      expect(second.manager.getRoom('RELOAD')!.players.get('refresh-player')?.spectator).toBe(false);
      expect((await newClient.sendCommand({ type: 'wait' })).ok).toBe(true);
    } finally {
      oldClient?.disconnect(); newClient?.disconnect();
      if (first) await first.close();
      if (second) await second.close();
      fs.rmSync(dir, { recursive: true, force: true });
      vi.unstubAllGlobals();
    }
  }, 20000);
});
