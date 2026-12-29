import { afterEach, describe, expect, it } from 'vitest';
import { _resetSaveDbForTests, loadGameSlot, saveGameSlot } from '../src/save/storage';
import { GameEngine, migrateSaveState, SAVE_VERSION, SaveLoadError } from '../src/core/engine';
import type { GameState } from '../src/core/types';

/** Minimal IndexedDB stand-in: counts opens, applies puts in transaction order, opens resolve in reverse order. */
function fakeIndexedDB() {
  const data = new Map<string, unknown>();
  let opens = 0;
  const pendingOpens: (() => void)[] = [];
  const db = {
    objectStoreNames: { contains: () => true },
    createObjectStore: () => {},
    onclose: null as null | (() => void),
    onversionchange: null as null | (() => void),
    close: () => {},
    transaction: () => {
      const tx: Record<string, unknown> = {};
      let pending = 0;
      const done = () => queueMicrotask(() => pending === 0 && (tx.oncomplete as () => void)?.());
      tx.objectStore = () => ({
        get: (k: string) => {
          const req: Record<string, unknown> = {};
          pending++;
          queueMicrotask(() => {
            req.result = data.get(k);
            (req.onsuccess as () => void)?.();
            pending--;
            done();
          });
          return req;
        },
        put: (v: unknown, k: string) => data.set(k, JSON.parse(JSON.stringify(v))),
      });
      return tx;
    },
  };
  const idb = {
    open: () => {
      opens++;
      const req: Record<string, unknown> = { result: db };
      // the first open resolves last: a per-call connection would let the older save commit after the newer one
      pendingOpens.push(() => (req.onsuccess as () => void)?.());
      setTimeout(() => {
        const next = pendingOpens.pop();
        next?.();
      }, 5);
      return req;
    },
  };
  return { idb, data, opens: () => opens };
}

afterEach(() => {
  delete (globalThis as { indexedDB?: unknown }).indexedDB;
  _resetSaveDbForTests();
});

describe('production readiness §10: save integrity', () => {
  it('one IndexedDB connection serves every save, and back-to-back saves land in call order', async () => {
    const fake = fakeIndexedDB();
    (globalThis as { indexedDB?: unknown }).indexedDB = fake.idb;
    _resetSaveDbForTests();
    const a = saveGameSlot('solo', { turn: 1 } as unknown as GameState);
    const b = saveGameSlot('solo', { turn: 2 } as unknown as GameState);
    expect(await Promise.all([a, b])).toEqual([true, true]);
    for (let i = 0; i < 5; i++) await saveGameSlot('solo', { turn: 3 + i } as unknown as GameState);
    expect(fake.opens()).toBe(1);
    expect((fake.data.get('solo') as { turn: number }).turn).toBe(7);
    expect((fake.data.get('previous:solo') as { turn: number }).turn).toBe(6);
    expect(((await loadGameSlot('solo')) as unknown as { turn: number }).turn).toBe(7);
  });

  it('saves carry the schema version; newer or damaged saves are refused with a clear error', () => {
    const eng = new GameEngine({ seed: 'SAVE-1', difficulty: 'normal', heroClass: 'cleric', maxDepth: 25 });
    const st = JSON.parse(JSON.stringify(eng.exportState()));
    expect(migrateSaveState(st).version).toBe(SAVE_VERSION);
    expect(() => migrateSaveState({ ...st, version: SAVE_VERSION + 1 })).toThrow(SaveLoadError);
    expect(() => migrateSaveState({ ...st, hero: undefined })).toThrow(SaveLoadError);
    expect(() => migrateSaveState({ corruptText: '{"tur' })).toThrow(SaveLoadError);
  });

  it('a round trip mid-run (after combat turns and a floor change) restores the identical state', () => {
    const eng = new GameEngine({ seed: 'SAVE-2', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.confirmDangers = false;
    for (let i = 0; i < 40; i++) eng.waitTurn();
    eng.debugJumpFloor(2);
    for (let i = 0; i < 10; i++) eng.waitTurn();
    const st = eng.exportState();
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(st))).exportState();
    expect(JSON.stringify(back)).toBe(JSON.stringify(st));
  });
});
