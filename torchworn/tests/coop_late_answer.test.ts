import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCoopServer } from '../server/index';
import { CoopClient } from '../src/net/coopClient';

/**
 * A phone that is still building the 3D view, or a slow line, reads the answer to its join late or never. The server
 * has given the seat by then. The player must get in all the same, and nobody else may.
 */
const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) };
};
const roster = ['ann', 'bob'].map((id) => ({ playerId: id, name: id, heroClass: 'warrior' as const }));
const match = (id: string) => ({ code: 'SLOW', seed: 'SLOW', difficulty: 'normal' as const, maxDepth: 5, roster, myPlayerId: id, myName: id });
type Ack = (packet: unknown) => void;

describe('the answer to a join that comes late, or never', () => {
  let dir: string, server: Awaited<ReturnType<typeof createCoopServer>>, open: CoopClient[];

  beforeEach(async () => {
    vi.stubGlobal('localStorage', store());
    vi.stubGlobal('sessionStorage', store());
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coop-late-'));
    server = await createCoopServer({ port: 0, saveDir: dir });
    open = [];
  });
  afterEach(async () => {
    for (const c of open) c.disconnect();
    await server.close();
    fs.rmSync(dir, { recursive: true, force: true });
    vi.unstubAllGlobals();
  });

  /** A page of `id`. With `hold`, answers from the server go through it (late, or not at all), and the page is impatient. */
  const page = async (id: string, hold?: (ack: () => void) => void) => {
    const client = new CoopClient(id);
    if (hold) client.answerMs = 150; // only then: on a busy machine a plain answer takes longer
    open.push(client);
    await new Promise<void>((ok) => client.connect(`http://127.0.0.1:${server.port}`, { onConnect: ok }));
    const socket = (client as unknown as { socket: { onack: Ack } }).socket;
    const real = socket.onack.bind(socket);
    let on = hold;
    socket.onack = (packet) => (on ? on(() => real(packet)) : real(packet));
    return { client, letThrough: () => { on = undefined; client.answerMs = 8000; } };
  };

  it('a late yes still lets the player in', async () => {
    const { client } = await page('ann', (ack) => setTimeout(ack, 500));
    expect(await client.ensureGameNightMatch(match('ann'))).toMatchObject({ ok: false, error: expect.stringMatching(/try again/i) });
    const pressed = client.sendCommand({ type: 'choose_boon', boonId: '' }); // waits for the answer, then goes out
    await vi.waitFor(() => expect(server.manager.getRoom('SLOW')!.engine!.state.heroes.ann.boonOffer).toBeUndefined(), { timeout: 15000 });
    expect((await pressed).ok).toBe(true);
  }, 40000);

  it('an answer that never came does not cost the seat: the next try has it', async () => {
    const { client, letThrough } = await page('ann', () => {});
    expect((await client.ensureGameNightMatch(match('ann'))).ok).toBe(false);
    letThrough();
    expect(await client.ensureGameNightMatch(match('ann'))).toMatchObject({ ok: true });
    expect((await client.sendCommand({ type: 'choose_boon', boonId: '' })).ok).toBe(true);
  }, 40000);

  it('nor does a reload before the answer', async () => {
    const before = await page('ann', () => {});
    expect((await before.client.ensureGameNightMatch(match('ann'))).ok).toBe(false);
    before.client.disconnect();
    const after = await page('ann'); // the same browser: its storage is still there
    expect(await after.client.ensureGameNightMatch(match('ann'))).toMatchObject({ ok: true });
  }, 40000);

  it('another device is still refused, and a room entered by its code keeps its seats the same way', async () => {
    const { client } = await page('ann', () => {});
    expect((await client.ensureGameNightMatch(match('ann'))).ok).toBe(false);
    vi.stubGlobal('localStorage', store()); // somebody else's browser
    const other = await page('ann');
    expect(await other.client.ensureGameNightMatch(match('ann'))).toMatchObject({ ok: false, error: 'That hero is already taken by another device.' });
    expect(await other.client.joinRoom('SLOW', 'ann')).toMatchObject({ ok: false, error: 'That hero is already taken by another device.' });
    const bob = await page('bob', () => {});
    expect((await bob.client.joinRoom('SLOW', 'bob')).ok).toBe(false);
    bob.letThrough();
    expect(await bob.client.joinRoom('SLOW', 'bob')).toMatchObject({ ok: true });
  }, 40000);

  it('a server from before 2.0.1 makes the secret itself, and the page keeps that one', async () => {
    const claim = server.manager.claimSeat.bind(server.manager);
    server.manager.claimSeat = (room, id, token) => claim(room, id, room.seatTokens?.has(id) ? token : undefined);
    const before = await page('ann');
    expect(await before.client.ensureGameNightMatch(match('ann'))).toMatchObject({ ok: true });
    before.client.disconnect();
    const after = await page('ann');
    expect(await after.client.ensureGameNightMatch(match('ann'))).toMatchObject({ ok: true });
  }, 40000);

  it('the server takes only a proper secret from the device, and makes one itself for an older page', () => {
    const room = server.manager.createRoom('s1', 'host', 'Host', { seed: 'SEATS' }, 'SEATS');
    expect(server.manager.seatToken(room, 'host')).toMatch(/^[a-z0-9]{20,}$/);
    for (const [id, sent] of [['none', undefined], ['short', 'abc'], ['odd', 'x'.repeat(30) + '<'], ['long', 'x'.repeat(500)], ['shape', { a: 1 }]] as const) {
      const given = server.manager.claimSeat(room, id, sent as string | undefined);
      expect(given).toMatch(/^[a-z0-9]{20,}$/);
      expect(given).not.toBe(sent);
      expect(() => server.manager.claimSeat(room, id, sent as string | undefined)).toThrow(/already taken/);
    }
    const mine = 'k'.repeat(32);
    expect(server.manager.claimSeat(room, 'mine', mine)).toBe(mine);
    expect(server.manager.claimSeat(room, 'mine', mine)).toBe(mine);
  });
});
