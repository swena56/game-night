import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { GameEngine } from '../src/core/engine';
import { asideSlot, bringBack, setAside } from '../src/save/aside';
import { claimSlot } from '../src/save/oneTab';
import { deleteGameSlot, loadGameSlot, readSlotMark, saveGameSlot } from '../src/save/storage';
import { exportProgress, importProgress, parseProgress, TRANSFER_KEYS } from '../src/save/transfer';

function memoryStorage(room = Infinity) {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if ([...m].reduce((n, [a, b]) => n + (a === k ? 0 : b.length), v.length) > room) throw new Error('QuotaExceededError');
      m.set(k, v);
    },
    removeItem: (k: string) => void m.delete(k),
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    clear: () => m.clear(),
    all: m,
  };
}

const run = (seed = 'SAFE') => new GameEngine({ seed, difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });

beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe('the mark beside a saved run', () => {
  it('is there as soon as the run is, and goes with it', async () => {
    const eng = run();
    expect(readSlotMark('s')).toBeNull();
    expect(await saveGameSlot('s', eng.exportState())).toBe(true);
    expect(readSlotMark('s')).toMatchObject({ floor: 1, heroClass: 'mage' });
    await deleteGameSlot('s');
    expect(readSlotMark('s')).toBeNull();
  });
});

describe('the backup of a saved run', () => {
  it('stays a turn behind when one moment is saved twice, and still follows the run', async () => {
    const at = (turn: number, seed = 'SAFE') => ({ ...run(seed).exportState(), turn });
    await saveGameSlot('s', at(5));
    await saveGameSlot('s', at(6));
    await saveGameSlot('s', at(6)); // the page is hidden, then gone
    expect((await loadGameSlot('s', true))?.turn).toBe(5);
    await saveGameSlot('s', at(7));
    expect((await loadGameSlot('s', true))?.turn).toBe(6);
    await saveGameSlot('s', at(7, 'OTHER')); // another run at the same turn is not the same moment
    expect((await loadGameSlot('s', true))?.config.seed).toBe('SAFE');
    expect((await loadGameSlot('s', true))?.turn).toBe(7);
  });
});

describe('one tab at a time', () => {
  it('the second tab is told, and taking over waits for the first to save', async () => {
    const order: string[] = [];
    const a = claimSlot('t1', async () => { await new Promise((r) => setTimeout(r, 40)); order.push('first saved'); });
    expect(await a.first).toBe(true);
    const b = claimSlot('t1', () => { order.push('second lost it'); });
    expect(await b.first).toBe(false);
    await b.take();
    order.push('second has it');
    expect(order).toEqual(['first saved', 'second has it']);
    await a.take(); // and back again
    expect(order[2]).toBe('second lost it');
    a.release();
    b.release();
  });

  it('other runs and closed tabs are in nobody’s way', async () => {
    const a = claimSlot('t2', () => {});
    const b = claimSlot('t3', () => {});
    expect(await a.first).toBe(true);
    expect(await b.first).toBe(true);
    a.release();
    const c = claimSlot('t2', () => {});
    expect(await c.first).toBe(true);
    b.release();
    c.release();
  });

  it('works without BroadcastChannel', async () => {
    const a = claimSlot('t4', () => {}, () => null);
    expect(await a.first).toBe(true);
    await a.take();
  });
});

describe('progress in a file', () => {
  it('makes the round trip, and leaves this device’s identity out', async () => {
    const eng = run('TRIP');
    localStorage.setItem('spd_player_id', 'DEVICE-7f3a');
    localStorage.setItem('spd_seat_ABCD_x', 'SEAT-91bc');
    localStorage.setItem('spd_daily_2026-12-24', '[{"score":9}]');
    localStorage.setItem('spd_class_wins', '["mage"]');
    await saveGameSlot('s', eng.exportState());
    const text = await exportProgress('s', 'test');
    expect(text).not.toMatch(/DEVICE-7f3a|SEAT-91bc|spd_daily/);
    vi.stubGlobal('localStorage', memoryStorage());
    localStorage.setItem('spd_journal', '["old"]');
    const got = parseProgress(text);
    if (!got.ok) throw new Error(got.why);
    expect(got.what).toMatch(/floor 1/);
    expect(await importProgress('s', got.file)).toBe(true);
    expect(localStorage.getItem('spd_class_wins')).toBe('["mage"]');
    expect(localStorage.getItem('spd_journal')).toBeNull(); // it replaces, and does not mix
    const back = GameEngine.fromState((await loadGameSlot('s'))!);
    expect(back.state.config.seed).toBe('TRIP');
  });

  it('every old save makes the trip', async () => {
    const dir = join(__dirname, 'fixtures/saves');
    const files = readdirSync(dir).filter((f) => f.endsWith('.json.gz') && !f.includes('coop'));
    expect(files.length).toBeGreaterThan(4);
    for (const f of files) {
      vi.stubGlobal('localStorage', memoryStorage());
      const state = JSON.parse(gunzipSync(readFileSync(join(dir, f))).toString());
      if (state.status !== 'playing') continue;
      const text = JSON.stringify({ app: 'torchworn', v: 1, build: 'x', made: new Date().toISOString(), keys: {}, run: state });
      const got = parseProgress(text);
      expect(got.ok, `${f}: ${got.ok ? '' : got.why}`).toBe(true);
      if (got.ok) expect(await importProgress('s', got.file)).toBe(true);
    }
  });

  it('refuses a file whole when any of it is wrong', async () => {
    await saveGameSlot('s', run().exportState());
    const good = JSON.parse(await exportProgress('s', 'test'));
    const bad = (change: (o: any) => void) => { const o = structuredClone(good); change(o); return parseProgress(JSON.stringify(o)); };
    expect(parseProgress('hello').ok).toBe(false);
    expect(parseProgress('null').ok).toBe(false);
    expect(parseProgress('{"app":"other"}').ok).toBe(false);
    expect(bad((o) => { o.v = 99; })).toMatchObject({ ok: false, why: expect.stringMatching(/newer/) });
    expect(bad((o) => { o.keys.spd_player_id = '"me"'; }).ok).toBe(false);
    expect(bad((o) => { o.keys.spd_codex = '{broken'; }).ok).toBe(false);
    expect(bad((o) => { o.keys.spd_codex = 5; }).ok).toBe(false);
    expect(bad((o) => { delete o.run.hero; }).ok).toBe(false);
    expect(bad((o) => { o.run.floors = {}; }).ok).toBe(false);
    expect(bad((o) => { o.run.version = 99; })).toMatchObject({ ok: false, why: expect.stringMatching(/newer/) });
    expect(bad(() => {}).ok).toBe(true);
  });

  it('puts everything back when storage has no room', async () => {
    vi.stubGlobal('localStorage', memoryStorage(400));
    localStorage.setItem('spd_class_wins', '["rogue"]');
    const big = { app: 'torchworn' as const, v: 1, build: '', made: '', keys: { spd_codex: JSON.stringify('x'.repeat(5000)) } };
    expect(await importProgress('s', big)).toBe(false);
    expect(localStorage.getItem('spd_class_wins')).toBe('["rogue"]');
  });

  it('names no key twice and no key that is a score or an identity', () => {
    expect(new Set(TRANSFER_KEYS).size).toBe(TRANSFER_KEYS.length);
    expect(TRANSFER_KEYS.some((k) => /player_id|seat|session|daily|endless|board/.test(k))).toBe(false);
  });
});

describe('a run set aside', () => {
  const seedOf = async (slot: string) => (await loadGameSlot(slot))?.config.seed;

  it('waits, swaps places, and is never in two places at once', async () => {
    const long = run('LONG').state;
    const short = run('SHORT').state;
    expect(await setAside('s', long)).toBe(true);
    await saveGameSlot('s', short);
    expect(await bringBack('s', short)).toBe(true);
    expect([await seedOf('s'), await seedOf(asideSlot('s'))]).toEqual(['LONG', 'SHORT']);
    expect(await bringBack('s', null)).toBe(true);
    expect([await seedOf('s'), await seedOf(asideSlot('s'))]).toEqual(['SHORT', undefined]);
    expect(readSlotMark(asideSlot('s'))).toBeNull();
    expect(await bringBack('s', short)).toBe(false);
  });

  it('goes along in a progress file', async () => {
    await saveGameSlot('s', run('NOW').state);
    await setAside('s', run('LATER').state);
    const got = parseProgress(await exportProgress('s', 'test'));
    expect(got.ok && got.what).toMatch(/one set aside/);
    vi.stubGlobal('localStorage', memoryStorage());
    if (got.ok) expect(await importProgress('s', got.file)).toBe(true);
    expect([await seedOf('s'), await seedOf(asideSlot('s'))]).toEqual(['NOW', 'LATER']);
  });
});
