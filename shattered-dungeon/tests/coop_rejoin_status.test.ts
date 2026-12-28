import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createCoopServer } from '../server/index';
import { CoopClient } from '../src/net/coopClient';
import type { ServerStatePacket } from '../src/core/coopTypes';
import { rejoinText } from '../src/ui/rejoinText';

const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) };
};

describe('#2693: coming back after the line drops', () => {
  it.each([true, false])('tells you whether the unanswered action counted (%s)', async (reached) => {
    vi.stubGlobal('localStorage', store());
    vi.stubGlobal('sessionStorage', store());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-rejoin-'));
    const server = await createCoopServer({ port: 0, saveDir: dir });
    const client = new CoopClient('dropper');
    try {
      const back: ({ label: string; counted: boolean } | null)[] = [];
      let packet: ServerStatePacket | undefined;
      let up = 0;
      client.connect(`http://127.0.0.1:${server.port}`, { onConnect: () => up++, onState: (p) => { packet = p; }, onRejoined: (last) => back.push(last) });
      await vi.waitFor(() => expect(up).toBe(1), { timeout: 5000 });
      expect((await client.createRoom('Ann', { seed: 'REJOIN', maxDepth: 5 }, 'REJOIN')).ok).toBe(true);
      expect((await client.startGame()).ok).toBe(true);
      const drop = () => (client as unknown as { socket: { io: { engine: { close(): void } } } }).socket.io.engine.close();
      const real = server.manager.handleCommand.bind(server.manager);
      const turn = server.manager.getRoom('REJOIN')!.engine!.state.time;
      server.manager.handleCommand = ((...args: Parameters<typeof real>) => {
        const res = reached ? real(...args) : { ok: false, error: 'lost on the way' };
        drop(); // the answer never gets back
        return res;
      }) as typeof real;
      void client.sendCommand({ type: 'wait' }, { confirm: true });
      await vi.waitFor(() => expect(back.length).toBe(1), { timeout: 10000 });
      expect(back[0]).toEqual({ label: 'wait', counted: reached });
      expect(server.manager.getRoom('REJOIN')!.engine!.state.time > turn).toBe(reached);
      expect(packet?.state.roomCode).toBe('REJOIN');
      expect(rejoinText(packet!.state, 'dropper', back[0])).toContain(reached ? 'Your last action (wait) counted.' : 'was not recorded');
      // a second drop with nothing outstanding says only that you are back
      server.manager.handleCommand = real;
      drop();
      await vi.waitFor(() => expect(back.length).toBe(2), { timeout: 10000 });
      expect(back[1]).toBeNull();
    } finally {
      client.disconnect();
      await server.close();
      fs.rmSync(dir, { recursive: true, force: true });
      vi.unstubAllGlobals();
    }
  }, 30000);

  it('what is pressed before the answer to the join waits for it, in order', async () => {
    vi.stubGlobal('localStorage', store());
    vi.stubGlobal('sessionStorage', store());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-early-'));
    const server = await createCoopServer({ port: 0, saveDir: dir });
    const client = new CoopClient('early');
    try {
      const url = `http://127.0.0.1:${server.port}`;
      expect((await client.sendCommand({ type: 'wait' })).error).toMatch(/Reconnecting/); // no line at all: said at once
      await new Promise<void>((ok) => client.connect(url, { onConnect: ok }));
      const roster = ['early', 'late'].map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const }));
      const join = client.ensureGameNightMatch({ code: 'EARLY', seed: 'EARLY', difficulty: 'normal', maxDepth: 5, roster, myPlayerId: 'early', myName: 'early' });
      const pressed = [client.sendCommand({ type: 'choose_aids', aids: ['long_wick'] }), client.sendCommand({ type: 'choose_boon', boonId: '' })];
      expect((await join).ok).toBe(true);
      expect((await Promise.all(pressed)).map((r) => r.ok)).toEqual([true, true]);
      expect(server.manager.getRoom('EARLY')!.engine!.state.heroes.early).toMatchObject({ aids: ['long_wick'], boonOffer: undefined });
    } finally {
      client.disconnect();
      await server.close();
      fs.rmSync(dir, { recursive: true, force: true });
      vi.unstubAllGlobals();
    }
  }, 30000);

  it('says whose turn it is in a fight', () => {
    const hero = (playerName: string) => ({ playerName, dead: false, downed: false });
    const state = { status: 'playing', turnMode: 'combat', heroOrder: ['a', 'b'], eligibleHeroIds: ['a', 'b'], heroes: { a: hero('Ann'), b: hero('Bo') }, intents: {} } as never;
    expect(rejoinText(state, 'a', null)).toBe('Back with the party. It is your turn.');
    expect(rejoinText({ ...(state as object), eligibleHeroIds: ['b'] } as never, 'a', null)).toBe('Back with the party. Waiting for Bo.');
  });
});
