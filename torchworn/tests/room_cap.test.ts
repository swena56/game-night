import { afterEach, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

it('refuses one room too many, and still lets people into the rooms there are', async () => {
  vi.stubEnv('COOP_MAX_ROOMS', '2');
  vi.resetModules();
  const { CoopRoomManager } = await import('../server/roomManager');
  const dir = mkdtempSync(join(tmpdir(), 'tw-cap-'));
  try {
    const m = new CoopRoomManager(dir);
    m.createRoom('s1', 'p1', 'A', {}, 'AAAA');
    m.createRoom('s2', 'p2', 'B', {}, 'BBBB');
    expect(() => m.createRoom('s3', 'p3', 'C', {}, 'CCCC')).toThrow(/full/);
    expect(m.createRoom('s4', 'p4', 'D', {}, 'AAAA').players.size).toBe(2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);
