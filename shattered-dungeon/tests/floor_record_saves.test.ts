import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { GameEngine, SaveLoadError } from '../src/core/engine';
import type { GameState } from '../src/core/types';
import { asideSlot, setAside } from '../src/save/aside';
import {
  floorFingerprint,
  floorKeyPrefix,
  floorRecordKey,
  isCorruptSaveMarker,
  isSplitSaveEnvelope,
  markImmutableFloorSnapshot,
  SPLIT_FLOORS_VERSION,
  STORE_FLOORS,
  type FloorRecord,
  type SplitSaveEnvelope,
} from '../src/save/floorStore';
import { emptyProfile, loadProfile, saveProfile } from '../src/save/profile';
import {
  _resetSaveDbForTests,
  deleteGameSlot,
  loadGameSlot,
  quarantineSave,
  readSlotMark,
  saveGameSlot,
} from '../src/save/storage';
import { exportProgress, importProgress, parseProgress } from '../src/save/transfer';

interface StoreOpLog {
  puts: { store: string; key: string; bytes: number }[];
  gets: { store: string; key: string }[];
  deletes: { store: string; key: string }[];
}

function memoryLocalStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    clear: () => m.clear(),
    all: m,
  };
}

/**
 * Faithful multi-store in-memory IndexedDB mock with version upgrade support, structured-clone
 * isolation, transaction ordering, and detailed per-store operation logging.
 */
function createMockIndexedDB(initialVersion = 0, initialStores?: Record<string, Record<string, unknown>>) {
  let version = initialVersion;
  const stores = new Map<string, Map<string, unknown>>();
  if (initialStores) {
    for (const [name, entries] of Object.entries(initialStores)) {
      const m = new Map<string, unknown>();
      for (const [k, v] of Object.entries(entries)) m.set(k, structuredClone(v));
      stores.set(name, m);
    }
  }

  let failTransactions = false;
  let upgrades = 0;
  let opens = 0;
  const log: StoreOpLog = { puts: [], gets: [], deletes: [] };

  const resetLog = () => {
    log.puts.length = 0;
    log.gets.length = 0;
    log.deletes.length = 0;
  };

  const db = {
    objectStoreNames: {
      contains: (name: string) => stores.has(name),
    },
    createObjectStore: (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
    },
    onclose: null as null | (() => void),
    onversionchange: null as null | (() => void),
    close: () => {
      db.onclose?.();
    },
    transaction: (storeNames: string | string[]) => {
      const names = Array.isArray(storeNames) ? storeNames : [storeNames];
      for (const n of names) {
        if (!stores.has(n)) throw new Error(`NotFoundError: store ${n} does not exist`);
      }
      const tx: Record<string, unknown> = {};
      let pending = 0;
      let finished = false;
      let scheduledCheck = false;

      const scheduleFinish = () => {
        if (scheduledCheck || finished) return;
        scheduledCheck = true;
        queueMicrotask(() => {
          scheduledCheck = false;
          if (pending === 0 && !finished) {
            finished = true;
            if (failTransactions) (tx.onerror as (() => void) | undefined)?.();
            else (tx.oncomplete as (() => void) | undefined)?.();
          }
        });
      };

      tx.objectStore = (name: string) => {
        const map = stores.get(name);
        if (!map) throw new Error(`NotFoundError: store ${name}`);
        return {
          get: (key: string) => {
            log.gets.push({ store: name, key });
            const req: Record<string, unknown> = {};
            pending++;
            queueMicrotask(() => {
              const raw = map.get(key);
              req.result = raw === undefined ? undefined : structuredClone(raw);
              (req.onsuccess as (() => void) | undefined)?.();
              pending--;
              scheduleFinish();
            });
            return req;
          },
          put: (value: unknown, key: string) => {
            const cloned = structuredClone(value);
            const bytes = JSON.stringify(cloned).length;
            log.puts.push({ store: name, key, bytes });
            if (!failTransactions) map.set(key, cloned);
            const req: Record<string, unknown> = {};
            pending++;
            queueMicrotask(() => {
              (req.onsuccess as (() => void) | undefined)?.();
              pending--;
              scheduleFinish();
            });
            return req;
          },
          delete: (key: string) => {
            log.deletes.push({ store: name, key });
            if (!failTransactions) map.delete(key);
            scheduleFinish();
            return {};
          },
          getAllKeys: () => {
            const req: Record<string, unknown> = {};
            pending++;
            queueMicrotask(() => {
              req.result = [...map.keys()];
              (req.onsuccess as (() => void) | undefined)?.();
              pending--;
              scheduleFinish();
            });
            return req;
          },
        };
      };

      scheduleFinish();
      return tx;
    },
  };

  const idb = {
    open: (_name: string, requestedVersion?: number) => {
      opens++;
      const req: Record<string, unknown> = { result: db };
      queueMicrotask(() => {
        const target = requestedVersion ?? 1;
        if (target > version) {
          upgrades++;
          version = target;
          (req.onupgradeneeded as (() => void) | undefined)?.();
        }
        (req.onsuccess as (() => void) | undefined)?.();
      });
      return req;
    },
  };

  return {
    idb,
    stores,
    log,
    resetLog,
    getVersion: () => version,
    getUpgrades: () => upgrades,
    getOpens: () => opens,
    setFailTransactions: (v: boolean) => {
      failTransactions = v;
    },
    getStore: (name: string) => stores.get(name)!,
  };
}

/** Build a real multi-floor GameEngine that has visited floors 1..targetDepth. */
function makeMultiFloorRun(seed: string, targetDepth: number, heroClass: GameState['config']['heroClass'] = 'warrior'): GameEngine {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass, maxDepth: 25, runId: `run-${seed}` });
  eng.confirmDangers = false;
  for (let d = 2; d <= targetDepth; d++) {
    eng.debugJumpFloor(d);
    eng.waitTurn();
  }
  return eng;
}

let mockDb: ReturnType<typeof createMockIndexedDB>;

beforeEach(() => {
  mockDb = createMockIndexedDB();
  vi.stubGlobal('localStorage', memoryLocalStorage());
  vi.stubGlobal('indexedDB', mockDb.idb);
  _resetSaveDbForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
  _resetSaveDbForTests();
});

describe('REL-6: per-floor IndexedDB records', { timeout: 30000 }, () => {
  it('splits a multi-floor run into a compact envelope + individual floor records and reassembles identically', async () => {
    const eng = makeMultiFloorRun('SPLIT-12', 12);
    const original = eng.exportState() as GameState & { visualTerrainMemory?: { depth: number }; visualCamera?: { yaw: number } };
    original.visualTerrainMemory = { depth: 12 };
    original.visualCamera = { yaw: 1.25 };

    expect(Object.keys(original.floors)).toHaveLength(12);
    expect(await saveGameSlot('solo', original)).toBe(true);

    // Raw storage check: envelope in `saves` is compact & marked `_splitFloors: 1`, floors live in `floors`.
    const savesStore = mockDb.getStore('saves');
    const floorsStore = mockDb.getStore(STORE_FLOORS);
    const rawEnvelope = savesStore.get('solo') as SplitSaveEnvelope;
    expect(isSplitSaveEnvelope(rawEnvelope)).toBe(true);
    expect(rawEnvelope._splitFloors).toBe(SPLIT_FLOORS_VERSION);
    expect(rawEnvelope.floorDepths).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(Object.keys(rawEnvelope.floors)).toHaveLength(0);

    const fullBytes = JSON.stringify(original).length;
    const envelopeBytes = JSON.stringify(rawEnvelope).length;
    expect(envelopeBytes).toBeLessThan(fullBytes * 0.15);

    expect(floorsStore.size).toBe(12);
    for (let d = 1; d <= 12; d++) {
      const rec = floorsStore.get(floorRecordKey('solo', d)) as FloorRecord;
      expect(rec).toBeDefined();
      expect(rec.depth).toBe(d);
      expect(rec.seed).toBe('SPLIT-12');
      expect(rec.hash).toBe(rawEnvelope.floorHashes[d]);
    }

    // Reassembly check: exact state restored, zero internal markers leaked, engine plays on cleanly.
    const loaded = (await loadGameSlot('solo')) as GameState & { visualTerrainMemory?: unknown; visualCamera?: unknown };
    expect(loaded).not.toBeNull();
    expect(isSplitSaveEnvelope(loaded)).toBe(false);
    expect('_splitFloors' in loaded).toBe(false);
    expect('floorDepths' in loaded).toBe(false);
    expect('floorHashes' in loaded).toBe(false);
    expect(loaded.visualTerrainMemory).toEqual({ depth: 12 });
    expect(loaded.visualCamera).toEqual({ yaw: 1.25 });
    expect(loaded).toEqual(original);

    const { visualTerrainMemory: _m, visualCamera: _c, ...gameState } = loaded;
    const resumed = GameEngine.fromState(gameState);
    expect(resumed.state.currentDepth).toBe(12);
    expect(Object.keys(resumed.state.floors)).toHaveLength(12);
    resumed.waitTurn();
    expect(resumed.state.turn).toBe(eng.state.turn + 1);
  });

  it('skips unchanged floors on autosave: acting on floor 10 writes ONLY floor 10, never floors 1–9', async () => {
    const eng = makeMultiFloorRun('DIRTY-10', 10);

    // Save 1: initial write of all 10 floors to primary.
    expect(await saveGameSlot('solo', eng.exportState())).toBe(true);
    // Save 2: advance 1 turn so backup gets seeded with all 10 floors too.
    eng.waitTurn();
    expect(await saveGameSlot('solo', eng.exportState())).toBe(true);

    // Now clear operation logs and take a turn on floor 10!
    mockDb.resetLog();
    eng.waitTurn();
    const turnState = eng.exportState();
    const fullMonolithicBytes = JSON.stringify(turnState).length;
    expect(await saveGameSlot('solo', turnState)).toBe(true);

    const floorPuts = mockDb.log.puts.filter((p) => p.store === STORE_FLOORS);
    const primaryFloorPuts = floorPuts.filter((p) => p.key.startsWith(floorKeyPrefix('solo')));
    const backupFloorPuts = floorPuts.filter((p) => p.key.startsWith(floorKeyPrefix('previous:solo')));

    // ONLY floor 10 is written to primary (1 floor instead of 10!)
    expect(primaryFloorPuts.map((p) => p.key)).toEqual([floorRecordKey('solo', 10)]);
    // Backup either skipped (if previous backup exceeded CHEAP_MS) or copied ONLY floor 10 — NEVER floors 1–9!
    expect(backupFloorPuts.every((p) => p.key === floorRecordKey('previous:solo', 10))).toBe(true);
    expect(backupFloorPuts.length).toBeLessThanOrEqual(1);

    // Total bytes written (envelope + dirty primary floor) is a tiny fraction of a monolithic save
    const primaryBytesWritten = mockDb.log.puts
      .filter((p) => p.key === 'solo' || p.key.startsWith(floorKeyPrefix('solo')))
      .reduce((sum, p) => sum + p.bytes, 0);
    expect(primaryBytesWritten).toBeLessThan(fullMonolithicBytes * 0.25);

    // Even after a cold reload (in-memory cache cleared, forcing backupDue = true), moving on floor 10 STILL skips floors 1–9!
    _resetSaveDbForTests();
    mockDb.resetLog();
    eng.waitTurn();
    expect(await saveGameSlot('solo', eng.exportState())).toBe(true);

    const coldPrimaryPuts = mockDb.log.puts.filter((p) => p.store === STORE_FLOORS && p.key.startsWith(floorKeyPrefix('solo')));
    const coldBackupPuts = mockDb.log.puts.filter((p) => p.store === STORE_FLOORS && p.key.startsWith(floorKeyPrefix('previous:solo')));
    expect(coldPrimaryPuts.map((p) => p.key)).toEqual([floorRecordKey('solo', 10)]);
    expect(coldBackupPuts.map((p) => p.key)).toEqual([floorRecordKey('previous:solo', 10)]);

    // And if floor 3 IS mutated (e.g. a map note added), floor 3 IS detected and written!
    mockDb.resetLog();
    const mutated = eng.exportState();
    mutated.turn += 1;
    mutated.floors[3].mapNotes = [{ x: 4, y: 4, label: 'shrine' }];
    expect(await saveGameSlot('solo', mutated)).toBe(true);
    const mutatedPrimaryPuts = mockDb.log.puts.filter((p) => p.store === STORE_FLOORS && p.key.startsWith(floorKeyPrefix('solo')));
    expect(mutatedPrimaryPuts.map((p) => p.key)).toEqual([floorRecordKey('solo', 3)]);
    const reloaded = await loadGameSlot('solo');
    expect(reloaded?.floors[3].mapNotes).toEqual([{ x: 4, y: 4, label: 'shrine' }]);
  });

  it('hands many new floors over one at a time in one transaction, and can prepare them beforehand', async () => {
    const eng = makeMultiFloorRun('IN-TURN', 6);
    const prepared: number[] = [];
    for (let f = eng.sealNextFloor(); f; f = eng.sealNextFloor()) prepared.push(f.depth);
    expect(prepared).toEqual([1, 2, 3, 4, 5]); // never the floor the hero is on
    const state = eng.exportSaveState();
    expect(eng.sealNextFloor()).toBeNull();
    let open = 0, most = 0;
    const real = mockDb.idb.open('x').result as { transaction: (n: string[]) => { objectStore: (n: string) => { put: (v: unknown, k: string) => { onsuccess?: () => void } } } };
    const transaction = real.transaction;
    real.transaction = (names) => {
      const tx = transaction(names), store = tx.objectStore;
      tx.objectStore = (name) => {
        const got = store(name);
        if (name !== STORE_FLOORS) return got;
        const put = got.put;
        got.put = (v, k) => { most = Math.max(most, ++open); queueMicrotask(() => { open--; }); return put(v, k); };
        return got;
      };
      return tx;
    };
    expect(await saveGameSlot('in-turn', state)).toBe(true);
    real.transaction = transaction;
    expect(most).toBe(1);
    const back = (await loadGameSlot('in-turn')) as GameState;
    expect(JSON.stringify(back.floors)).toBe(JSON.stringify(state.floors));
  });

  it('saves changes to a revisited floor when the hero leaves before the next autosave', async () => {
    const eng = makeMultiFloorRun('PERF-REVISIT', 3);
    eng.skipStartBoon();
    const save = async () => {
      const checkpoint = eng.exportSaveState();
      for (const [depth, floor] of Object.entries(checkpoint.floors)) {
        if (Number(depth) !== checkpoint.currentDepth) markImmutableFloorSnapshot(floor);
      }
      expect(await saveGameSlot('solo', checkpoint)).toBe(true);
      return checkpoint;
    };
    const before = await save();

    const useStairs = (direction: 'entrance' | 'exit') => {
      const { x, y } = eng.getFloor()[direction];
      Object.assign(eng.state.hero, { x, y });
      expect(eng.useStairs()).toBe(true);
    };
    useStairs('entrance');
    expect(eng.state.currentDepth).toBe(2);
    const item = eng.state.hero.inventory[0];
    expect(eng.dropItem(item.id)).toBe(true);
    useStairs('exit');
    expect(eng.state.currentDepth).toBe(3);

    const after = await save();
    expect(after.floors[1]).toBe(before.floors[1]);
    const hasDrop = (checkpoint: GameState | null) =>
      checkpoint?.floors[2].groundItems.some((ground) => ground.item.id === item.id);
    expect(hasDrop(before)).toBe(false);
    expect(hasDrop(await loadGameSlot('solo'))).toBe(true);
  });

  it('keeps backup completely isolated and falls back cleanly when any primary floor record is missing or corrupt', async () => {
    const eng = makeMultiFloorRun('BACKUP-ISO', 8);
    const turnA = eng.exportState();
    expect(await saveGameSlot('solo', turnA)).toBe(true);

    eng.waitTurn();
    eng.waitTurn();
    const turnB = eng.exportState();
    expect(turnB.turn).toBeGreaterThan(turnA.turn);
    expect(await saveGameSlot('solo', turnB)).toBe(true);

    const floorsStore = mockDb.getStore(STORE_FLOORS);

    // 1. Delete a non-current primary floor (floor 4): loadGameSlot('solo') falls back to intact backup (turnA).
    const savedFloor4 = structuredClone(floorsStore.get(floorRecordKey('solo', 4)));
    floorsStore.delete(floorRecordKey('solo', 4));
    const fallbackNonCurrent = await loadGameSlot('solo');
    expect(fallbackNonCurrent?.turn).toBe(turnA.turn);
    expect(Object.keys(fallbackNonCurrent!.floors)).toHaveLength(8);
    expect(fallbackNonCurrent).toEqual(turnA);

    // 2. Restore floor 4, then delete currentDepth primary floor (floor 8): falls back to backup (turnA).
    floorsStore.set(floorRecordKey('solo', 4), savedFloor4);
    const savedFloor8 = structuredClone(floorsStore.get(floorRecordKey('solo', 8)));
    floorsStore.delete(floorRecordKey('solo', 8));
    const fallbackCurrent = await loadGameSlot('solo');
    expect(fallbackCurrent?.turn).toBe(turnA.turn);
    expect(fallbackCurrent?.floors[8]).toBeDefined();

    // 3. Corrupt primary floor 8 (tamper with hash/payload): falls back to backup (turnA).
    floorsStore.set(floorRecordKey('solo', 8), { ...(savedFloor8 as FloorRecord), hash: 'tampered-hash' });
    const fallbackTampered = await loadGameSlot('solo');
    expect(fallbackTampered?.turn).toBe(turnA.turn);

    // 4. Corrupt primary MUST NOT overwrite healthy backup when a subsequent save occurs, and must heal primary.
    eng.waitTurn();
    const turnC = eng.exportState();
    expect(await saveGameSlot('solo', turnC)).toBe(true);
    const backupAfterHeal = await loadGameSlot('solo', true);
    expect(backupAfterHeal?.turn).toBe(turnA.turn); // healthy backup preserved!
    const primaryAfterHeal = await loadGameSlot('solo');
    expect(primaryAfterHeal?.turn).toBe(turnC.turn); // primary healed!

    // 5. If BOTH primary and backup are missing a floor, loadGameSlot returns a corrupt sentinel (not null, not half-assembled).
    floorsStore.delete(floorRecordKey('solo', 3));
    floorsStore.delete(floorRecordKey('previous:solo', 3));
    const doubleCorrupt = await loadGameSlot('solo');
    expect(doubleCorrupt).not.toBeNull();
    expect(isCorruptSaveMarker(doubleCorrupt)).toBe(true);
    expect(() => GameEngine.fromState(doubleCorrupt!)).toThrow(SaveLoadError);
  });

  it('upgrades v1 IndexedDB non-destructively and loads legacy monolithic saves & fixtures untouched', async () => {
    // Load a real historical save fixture from disk.
    const fixturePath = join(__dirname, 'fixtures/saves/1.1.0-duelist-f8.json.gz');
    const legacyState = JSON.parse(gunzipSync(readFileSync(fixturePath)).toString()) as GameState;

    // Simulate an existing v1 IndexedDB with ONLY `saves` and `meta` (no `floors` store yet!).
    mockDb = createMockIndexedDB(1, {
      saves: { solo: legacyState },
      meta: { history: [{ id: 'old-run-1' }] },
    });
    vi.stubGlobal('indexedDB', mockDb.idb);
    _resetSaveDbForTests();

    const loaded = await loadGameSlot('solo');
    expect(mockDb.getVersion()).toBe(2);
    expect(mockDb.getUpgrades()).toBe(1);
    expect(mockDb.stores.has(STORE_FLOORS)).toBe(true);
    expect(mockDb.getStore('meta').get('history')).toEqual([{ id: 'old-run-1' }]);
    expect(loaded).not.toBeNull();
    expect(JSON.stringify(loaded)).toBe(JSON.stringify(legacyState));

    // Resume the legacy run, take a turn, and save: primary upgrades to split while backup keeps legacy monolithic intact.
    const resumed = GameEngine.fromState(loaded!);
    const oldTurn = resumed.state.turn;
    resumed.waitTurn();
    expect(await saveGameSlot('solo', resumed.exportState())).toBe(true);

    expect(isSplitSaveEnvelope(mockDb.getStore('saves').get('solo'))).toBe(true);
    expect(isSplitSaveEnvelope(mockDb.getStore('saves').get('previous:solo'))).toBe(false);
    expect((await loadGameSlot('solo'))?.turn).toBe(oldTurn + 1);
    expect((await loadGameSlot('solo', true))?.turn).toBe(oldTurn);
  });

  it('cleans up stale deeper floors when a new run starts on the same slot, on quarantine, and on deleteGameSlot', async () => {
    // Old run visits 10 floors.
    const oldRun = makeMultiFloorRun('OLD-DEEP', 10);
    expect(await saveGameSlot('solo', oldRun.exportState())).toBe(true);
    oldRun.waitTurn();
    expect(await saveGameSlot('solo', oldRun.exportState())).toBe(true);

    const floorsStore = mockDb.getStore(STORE_FLOORS);
    const keysWith = (prefix: string) => [...floorsStore.keys()].filter((k) => k.startsWith(prefix)).sort();
    expect(keysWith(floorKeyPrefix('solo'))).toHaveLength(10);
    expect(keysWith(floorKeyPrefix('previous:solo'))).toHaveLength(10);

    // New run starts on floor 1 with a different seed.
    const freshRun = makeMultiFloorRun('FRESH-NEW', 1, 'mage');
    expect(await saveGameSlot('solo', freshRun.exportState())).toBe(true);

    // Primary immediately purged stale floors 2..10!
    expect(keysWith(floorKeyPrefix('solo'))).toEqual([floorRecordKey('solo', 1)]);
    // Backup still safely holds the old 10-floor run.
    expect(keysWith(floorKeyPrefix('previous:solo'))).toHaveLength(10);
    expect((await loadGameSlot('solo', true))?.config.seed).toBe('OLD-DEEP');

    // Advance the new run 1 turn so backup rotates to the new run -> stale backup floors 2..10 are purged too!
    freshRun.waitTurn();
    expect(await saveGameSlot('solo', freshRun.exportState())).toBe(true);
    expect(keysWith(floorKeyPrefix('previous:solo'))).toEqual([floorRecordKey('previous:solo', 1)]);
    expect((await loadGameSlot('solo', true))?.config.seed).toBe('FRESH-NEW');

    // quarantineSave removes primary envelope & primary floors, while preserving backup intact.
    await quarantineSave('solo', { broken: true });
    expect(keysWith(floorKeyPrefix('solo'))).toHaveLength(0);
    expect(keysWith(floorKeyPrefix('previous:solo'))).toEqual([floorRecordKey('previous:solo', 1)]);
    expect((await loadGameSlot('solo', true))?.config.seed).toBe('FRESH-NEW');

    // Re-save and verify deleteGameSlot removes EVERYTHING (primary + backup envelopes & floors + mark).
    expect(await saveGameSlot('solo', freshRun.exportState())).toBe(true);
    expect(readSlotMark('solo')).not.toBeNull();
    await deleteGameSlot('solo');
    expect(mockDb.getStore('saves').has('solo')).toBe(false);
    expect(mockDb.getStore('saves').has('previous:solo')).toBe(false);
    expect(floorsStore.size).toBe(0);
    expect(readSlotMark('solo')).toBeNull();
    expect(await loadGameSlot('solo')).toBeNull();
    expect(await loadGameSlot('solo', true)).toBeNull();
  });

  it('does not overwrite backup when the exact same moment is saved twice in IndexedDB', async () => {
    const eng = makeMultiFloorRun('SAME-MOMENT', 5);
    const turn5 = { ...eng.exportState(), turn: 5 };
    const turn6 = { ...eng.exportState(), turn: 6 };
    await saveGameSlot('solo', turn5);
    await saveGameSlot('solo', turn6);
    await saveGameSlot('solo', turn6); // visibilitychange + pagehide duplicate save
    expect((await loadGameSlot('solo', true))?.turn).toBe(5);
  });

  it('falls back cleanly to localStorage when IndexedDB transactions fail', async () => {
    const eng = makeMultiFloorRun('FALLBACK-LS', 4);
    mockDb.setFailTransactions(true);
    expect(await saveGameSlot('solo', eng.exportState())).toBe(true);

    // Stored in localStorage fallback; loadGameSlot restores all 4 floors cleanly.
    const loaded = await loadGameSlot('solo');
    expect(loaded).not.toBeNull();
    expect(loaded?.config.seed).toBe('FALLBACK-LS');
    expect(Object.keys(loaded!.floors)).toHaveLength(4);
  });

  it('exportProgress / importProgress round-trip preserves all floors & profile, and never exports broken envelopes', async () => {
    const mainRun = makeMultiFloorRun('EXPORT-MAIN', 6, 'rogue');
    const asideRun = makeMultiFloorRun('EXPORT-ASIDE', 3, 'mage');
    const profile = emptyProfile();
    profile.flags.push('finished');
    profile.foes.rat = { killed: 7, dodged: true };
    saveProfile(profile);

    expect(await saveGameSlot('solo', mainRun.exportState())).toBe(true);
    expect(await setAside('solo', asideRun.exportState())).toBe(true);

    const exportedText = await exportProgress('solo', 'test-rel6');
    const exportedJson = JSON.parse(exportedText);
    expect(exportedJson.run._splitFloors).toBeUndefined();
    expect(Object.keys(exportedJson.run.floors)).toHaveLength(6);
    expect(Object.keys(exportedJson.aside.floors)).toHaveLength(3);

    // Import into a completely fresh IndexedDB + localStorage instance.
    mockDb = createMockIndexedDB();
    vi.stubGlobal('localStorage', memoryLocalStorage());
    vi.stubGlobal('indexedDB', mockDb.idb);
    _resetSaveDbForTests();

    const parsed = parseProgress(exportedText);
    if (!parsed.ok) throw new Error(parsed.why);
    expect(await importProgress('solo', parsed.file)).toBe(true);

    // Verify imported runs were stored in the split per-floor IndexedDB layout!
    expect(isSplitSaveEnvelope(mockDb.getStore('saves').get('solo'))).toBe(true);
    expect(isSplitSaveEnvelope(mockDb.getStore('saves').get(asideSlot('solo')))).toBe(true);
    expect(mockDb.getStore(STORE_FLOORS).size).toBe(9); // 6 main + 3 aside

    const loadedMain = await loadGameSlot('solo');
    const loadedAside = await loadGameSlot(asideSlot('solo'));
    expect(Object.keys(loadedMain!.floors)).toHaveLength(6);
    expect(Object.keys(loadedAside!.floors)).toHaveLength(3);
    expect(loadedMain!.config.seed).toBe('EXPORT-MAIN');
    expect(loadedAside!.config.seed).toBe('EXPORT-ASIDE');
    expect(loadProfile().foes.rat).toEqual({ killed: 7, dodged: true });

    // If a primary split save is corrupt with no backup, exportProgress never exports a half-envelope without floors.
    mockDb.getStore(STORE_FLOORS).delete(floorRecordKey('solo', 2));
    const degradedExport = JSON.parse(await exportProgress('solo', 'test-rel6'));
    expect(degradedExport.run).toBeUndefined();
    expect(degradedExport.aside?.config.seed).toBe('EXPORT-ASIDE');
  });

  it('floorFingerprint detects subtle single-tile and entity changes reliably and hashes quickly', () => {
    const eng = makeMultiFloorRun('HASH-CHECK', 10);
    const st = eng.exportState();
    const before = floorFingerprint(st.floors[5]);
    const sameClone = floorFingerprint(structuredClone(st.floors[5]));
    expect(sameClone).toBe(before);

    const tileMutated = structuredClone(st.floors[5]);
    tileMutated.tiles[0].fire = (tileMutated.tiles[0].fire ?? 0) + 1;
    expect(floorFingerprint(tileMutated)).not.toBe(before);

    const enemyMutated = structuredClone(st.floors[5]);
    if (enemyMutated.enemies.length > 0) {
      enemyMutated.enemies[0].hp = Math.max(0, enemyMutated.enemies[0].hp - 1);
      expect(floorFingerprint(enemyMutated)).not.toBe(before);
    }

    const noteMutated = structuredClone(st.floors[5]);
    noteMutated.mapNotes = [{ x: 1, y: 1, label: 'check' }];
    expect(floorFingerprint(noteMutated)).not.toBe(before);
  });
});
