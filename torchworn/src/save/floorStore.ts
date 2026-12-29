/**
 * Per-floor IndexedDB record storage (REL-6).
 *
 * A late-game solo run holds up to 25+ visited floors (~4.5 MB total), yet an autosave only mutates the
 * current floor (or the handful of floors touched since the previous save). Splitting each floor into its
 * own record in the `floors` object store turns routine autosaves from a ~4.5 MB write into a compact
 * envelope (~20–50 KB) plus 1 dirty floor record (~150–200 KB), while keeping backup slots fully isolated
 * under their own namespace.
 *
 * Backward compatibility:
 * - Legacy monolithic saves in `saves` (without `_splitFloors`) remain 100% readable as-is.
 * - Split saves store an envelope in `saves` with `_splitFloors: 1`, `floorDepths`, and `floorHashes`,
 *   and individual `FloorRecord`s in `floors` keyed by `f:${encodeURIComponent(slotNamespace)}:${depth}`.
 * - On load, every floor in `floorDepths` (and `currentDepth`) is reassembled and validated; internal
 *   envelope markers are stripped so callers receive an identical `GameState`.
 */
import type { DungeonFloor, GameState } from '../core/types';

export const STORE_FLOORS = 'floors';
export const SPLIT_FLOORS_VERSION = 1;
export const FLOOR_RECORD_VERSION = 1;

export interface FloorRecord {
  v: typeof FLOOR_RECORD_VERSION;
  slot: string;
  depth: number;
  seed?: string;
  runId?: string;
  hash: string;
  floor: DungeonFloor;
}

export interface SplitSaveEnvelope extends Omit<GameState, 'floors'> {
  _splitFloors: typeof SPLIT_FLOORS_VERSION;
  floorDepths: number[];
  floorHashes: Record<number, string>;
  floors: Record<number, DungeonFloor>;
}

export interface CorruptSplitSave {
  corruptSplitSave: {
    slotKey: string;
    reason: string;
    missingDepths?: number[];
    badDepths?: number[];
    turn?: number;
    currentDepth?: number;
    seed?: string;
  };
}

export interface SlotFloorCache {
  runKey: string;
  hashes: Map<number, string>;
}

/** In-memory mirror of what each slot namespace (primary or backup) currently has committed in `floors`. */
const slotFloorCache = new Map<string, SlotFloorCache>();

/** Per-slot write serializer so overlapping saves/deletes on one slot never race on IDB or cache state. */
const slotQueues = new Map<string, Promise<unknown>>();

export function withSlotLock<T>(slotKey: string, task: () => Promise<T>): Promise<T> {
  const prev = slotQueues.get(slotKey) ?? Promise.resolve();
  const next = prev.then(task, task);
  const cleanup = () => {
    if (slotQueues.get(slotKey) === next) slotQueues.delete(slotKey);
  };
  next.then(cleanup, cleanup);
  slotQueues.set(slotKey, next);
  return next;
}

export function clearFloorCache(slotKey?: string): void {
  if (slotKey === undefined) slotFloorCache.clear();
  else slotFloorCache.delete(slotKey);
}

/** Collision-free key for a floor record inside `STORE_FLOORS`. */
export function floorRecordKey(slotNamespace: string, depth: number): string {
  return `f:${encodeURIComponent(slotNamespace)}:${depth}`;
}

export function floorKeyPrefix(slotNamespace: string): string {
  return `f:${encodeURIComponent(slotNamespace)}:`;
}

/** Stable run identity so starting a new run on the same slot never reuses stale floor records. */
export function runIdentity(state: { config?: { seed?: string; runId?: string; heroClass?: string } } | null | undefined): string {
  return `${state?.config?.seed ?? ''}\0${state?.config?.runId ?? ''}\0${state?.config?.heroClass ?? ''}`;
}

/** True when `state` has a non-empty `floors` map with canonical integer depth keys that can be stored per-floor. */
export function canSplitFloors(state: unknown): state is GameState {
  if (!state || typeof state !== 'object') return false;
  const floors = (state as { floors?: unknown }).floors;
  if (!floors || typeof floors !== 'object' || Array.isArray(floors)) return false;
  const keys = Object.keys(floors);
  if (keys.length === 0) return false;
  for (const k of keys) {
    const d = Number(k);
    if (!Number.isInteger(d) || String(d) !== k) return false;
    const f = (floors as Record<string, unknown>)[k];
    if (!f || typeof f !== 'object' || Array.isArray(f)) return false;
  }
  return true;
}

export function isSplitSaveEnvelope(raw: unknown): raw is SplitSaveEnvelope {
  return (
    Boolean(raw) &&
    typeof raw === 'object' &&
    (raw as { _splitFloors?: unknown })._splitFloors === SPLIT_FLOORS_VERSION &&
    Array.isArray((raw as { floorDepths?: unknown }).floorDepths)
  );
}

export function isCorruptSaveMarker(raw: unknown): boolean {
  return raw !== null && typeof raw === 'object' && ('corruptText' in raw || 'corruptSplitSave' in raw);
}

// ---------------- Fast 64-bit content fingerprint ----------------

/** Floors explicitly registered as immutable snapshots (never mutated in place), eligible for fingerprint caching. */
const immutableFloorSnapshots = new WeakSet<DungeonFloor>();
const immutableFloorHashes = new WeakMap<DungeonFloor, string>();

/** Mark an already-cloned, never-mutated non-current floor snapshot so repeated autosaves skip re-stringifying it. */
export function markImmutableFloorSnapshot(floor: DungeonFloor): void {
  immutableFloorSnapshots.add(floor);
}

/**
 * Compute a deterministic 64-bit content fingerprint for a `DungeonFloor`.
 * Uses V8's native C++ `JSON.stringify` serializer followed by an unrolled two-lane 32-bit FNV/Murmur
 * scan (~1–3 ms per floor, covering every current and future floor/tile property with JSON semantics).
 */
export function floorFingerprint(floor: DungeonFloor): string {
  if (immutableFloorSnapshots.has(floor)) {
    const cached = immutableFloorHashes.get(floor);
    if (cached !== undefined) return cached;
  }
  const s = JSON.stringify(floor);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const len = s.length;
  h1 = Math.imul(h1 ^ len, 0x01000193);
  h2 = Math.imul(h2 ^ len, 0x85ebca6b);
  let i = 0;
  for (; i + 3 < len; i += 4) {
    const a = s.charCodeAt(i) | (s.charCodeAt(i + 1) << 16);
    const b = s.charCodeAt(i + 2) | (s.charCodeAt(i + 3) << 16);
    h1 = Math.imul(h1 ^ a, 0x01000193);
    h2 = Math.imul(h2 ^ b, 0x85ebca6b);
  }
  for (; i < len; i++) {
    h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193);
  }
  // Final avalanche mix across both lanes
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1 ^ h2, 0x85ebca6b) >>> 0;
  h1 ^= h1 >>> 13;
  h2 ^= h2 >>> 16;
  h2 = Math.imul(h2 ^ h1, 0xc2b2ae35) >>> 0;
  h2 ^= h2 >>> 13;
  const hash = `${h1.toString(36)}-${h2.toString(36)}`;
  if (immutableFloorSnapshots.has(floor)) immutableFloorHashes.set(floor, hash);
  return hash;
}

// ---------------- Envelope & record construction / validation ----------------

export interface PreparedSplitSave {
  envelope: SplitSaveEnvelope;
  floorDepths: number[];
  floorHashes: Record<number, string>;
  floorMap: Record<number, DungeonFloor>;
}

export function prepareSplitSave(state: GameState): PreparedSplitSave {
  const { floors, ...rest } = state;
  const floorDepths = Object.keys(floors)
    .map((k) => Number(k))
    .sort((a, b) => a - b);
  const floorHashes: Record<number, string> = {};
  for (const d of floorDepths) {
    floorHashes[d] = floorFingerprint(floors[d]);
  }
  const envelope: SplitSaveEnvelope = {
    ...(rest as Omit<GameState, 'floors'>),
    _splitFloors: SPLIT_FLOORS_VERSION,
    floorDepths,
    floorHashes,
    floors: {},
  };
  return { envelope, floorDepths, floorHashes, floorMap: floors };
}

export function buildFloorRecord(
  slotNamespace: string,
  depth: number,
  floor: DungeonFloor,
  hash: string,
  state: Pick<GameState, 'config'>
): FloorRecord {
  const rec: FloorRecord = {
    v: FLOOR_RECORD_VERSION,
    slot: slotNamespace,
    depth,
    hash,
    floor,
  };
  if (state.config?.seed !== undefined) rec.seed = state.config.seed;
  if (state.config?.runId !== undefined) rec.runId = state.config.runId;
  return rec;
}

export function validateFloorRecord(rec: unknown, expectedDepth: number, envelope: SplitSaveEnvelope): rec is FloorRecord {
  if (!rec || typeof rec !== 'object') return false;
  const r = rec as Partial<FloorRecord>;
  if (r.v !== FLOOR_RECORD_VERSION) return false;
  if (r.depth !== expectedDepth) return false;
  if (!r.floor || typeof r.floor !== 'object' || Array.isArray(r.floor)) return false;
  if (!Array.isArray((r.floor as { tiles?: unknown }).tiles)) return false;
  if (envelope.config?.seed !== undefined && r.seed !== undefined && r.seed !== envelope.config.seed) return false;
  if (envelope.config?.runId !== undefined && r.runId !== undefined && r.runId !== envelope.config.runId) return false;
  const expectedHash = envelope.floorHashes?.[expectedDepth];
  if (expectedHash !== undefined && r.hash !== undefined && r.hash !== expectedHash) return false;
  return true;
}

export function reassembleSplitSave(
  slotKey: string,
  envelope: SplitSaveEnvelope,
  records: ReadonlyMap<number, unknown>
): { ok: true; state: GameState } | { ok: false; corrupt: CorruptSplitSave } {
  const depths = envelope.floorDepths;
  if (!Array.isArray(depths) || depths.length === 0 || depths.some((d) => !Number.isInteger(d))) {
    return {
      ok: false,
      corrupt: {
        corruptSplitSave: {
          slotKey,
          reason: 'invalid floor manifest',
          turn: envelope.turn,
          currentDepth: envelope.currentDepth,
          seed: envelope.config?.seed,
        },
      },
    };
  }

  const missingDepths: number[] = [];
  const badDepths: number[] = [];
  const floors: Record<number, DungeonFloor> = {};

  for (const d of depths) {
    const rec = records.get(d);
    if (rec == null) {
      missingDepths.push(d);
    } else if (!validateFloorRecord(rec, d, envelope)) {
      badDepths.push(d);
    } else {
      floors[d] = rec.floor;
    }
  }

  const currentMissing = Number.isInteger(envelope.currentDepth) && !(envelope.currentDepth in floors);
  if (missingDepths.length > 0 || badDepths.length > 0 || currentMissing) {
    return {
      ok: false,
      corrupt: {
        corruptSplitSave: {
          slotKey,
          reason: currentMissing ? 'missing currentDepth floor record' : missingDepths.length > 0 ? 'missing floor records' : 'corrupt floor records',
          ...(missingDepths.length > 0 ? { missingDepths } : {}),
          ...(badDepths.length > 0 ? { badDepths } : {}),
          turn: envelope.turn,
          currentDepth: envelope.currentDepth,
          seed: envelope.config?.seed,
        },
      },
    };
  }

  const { _splitFloors: _sf, floorDepths: _fd, floorHashes: _fh, floors: _empty, ...rest } = envelope;
  return {
    ok: true,
    state: {
      ...(rest as Omit<GameState, 'floors'>),
      floors,
    } as GameState,
  };
}

// ---------------- IndexedDB transactional helpers ----------------

function safeDelete(store: IDBObjectStore, key: IDBValidKey): void {
  if (typeof store.delete === 'function') store.delete(key);
}

/**
 * Queue floor records in one transaction, each once the one before it is in. Handing a floor over copies it at once, a few
 * milliseconds each, so a run with many new floors used to hold the page for all of them together. The transaction stays one:
 * a page closed halfway keeps the last whole save. A page being hidden may not live long enough for turns, so there they go together.
 */
function putInTurn(store: IDBObjectStore, rows: readonly { key: string; record: () => FloorRecord }[]): void {
  const together = rows.length < 3 || (typeof document !== 'undefined' && document.visibilityState === 'hidden');
  if (together) {
    for (const row of rows) store.put(row.record(), row.key);
    return;
  }
  const next = (i: number): void => {
    const request = store.put(rows[i].record(), rows[i].key);
    if (i + 1 < rows.length) request.onsuccess = () => next(i + 1);
  };
  next(0);
}

export interface SaveSplitResult<TMoment> {
  ok: boolean;
  backupUpdated: boolean;
  backup?: TMoment | null;
  cost?: number;
}

/**
 * Atomically save a split run into `saves` + `floors`, writing only dirty floors and maintaining an
 * isolated, incrementally synced backup under `prevKey` whenever `due` is true.
 */
export function saveSplitToIDB<TMoment>(
  db: IDBDatabase,
  savesStoreName: string,
  slotKey: string,
  prevKey: string,
  state: GameState,
  due: boolean,
  sameMomentFn: (a: GameState | null | undefined, b: GameState) => boolean,
  momentOfFn: (s: GameState) => TMoment
): Promise<SaveSplitResult<TMoment>> {
  const prepared = prepareSplitSave(state);
  const { envelope, floorDepths, floorHashes, floorMap } = prepared;
  const nextRunKey = runIdentity(state);
  const nextDepthSet = new Set(floorDepths);
  const primaryCache = slotFloorCache.get(slotKey);
  const backupCache = slotFloorCache.get(prevKey);

  // Fast path: backup is not due and we already know every floor hash persisted on disk for this run.
  if (!due && primaryCache && primaryCache.runKey === nextRunKey) {
    const dirtyDepths = floorDepths.filter((d) => primaryCache.hashes.get(d) !== floorHashes[d]);
    const staleDepths: number[] = [];
    for (const d of primaryCache.hashes.keys()) {
      if (!nextDepthSet.has(d)) staleDepths.push(d);
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction([savesStoreName, STORE_FLOORS], 'readwrite');
        const savesStore = tx.objectStore(savesStoreName);
        const floorsStore = tx.objectStore(STORE_FLOORS);
        putInTurn(floorsStore, dirtyDepths.map((d) => ({ key: floorRecordKey(slotKey, d), record: () => buildFloorRecord(slotKey, d, floorMap[d], floorHashes[d], state) })));
        for (const d of staleDepths) {
          safeDelete(floorsStore, floorRecordKey(slotKey, d));
        }
        savesStore.put(envelope, slotKey);
        tx.oncomplete = () => {
          slotFloorCache.set(slotKey, {
            runKey: nextRunKey,
            hashes: new Map(floorDepths.map((d) => [d, floorHashes[d]])),
          });
          resolve({ ok: true, backupUpdated: false });
        };
        const fail = () => {
          slotFloorCache.delete(slotKey);
          resolve({ ok: false, backupUpdated: false });
        };
        tx.onerror = fail;
        tx.onabort = fail;
      } catch {
        slotFloorCache.delete(slotKey);
        resolve({ ok: false, backupUpdated: false });
      }
    });
  }

  // Full path: backup is due, cache is cold (e.g. first save after load), or a new run started on this slot.
  return new Promise((resolve) => {
    let backupUpdated = false;
    let backupMoment: TMoment | null = null;
    let backupCost = 0;
    let nextBackupCache: SlotFloorCache | null | undefined = undefined; // undefined = unchanged, null = monolithic/cleared

    try {
      const tx = db.transaction([savesStoreName, STORE_FLOORS], 'readwrite');
      const savesStore = tx.objectStore(savesStoreName);
      const floorsStore = tx.objectStore(STORE_FLOORS);

      const oldReq = savesStore.get(slotKey);
      const oldBackupReq = due ? savesStore.get(prevKey) : null;
      let readsLeft = oldBackupReq ? 2 : 1;

      const writePrimary = (old: unknown, oldCorrupt: boolean) => {
        const oldIsSplit = isSplitSaveEnvelope(old);
        const sameRunAsOld = oldIsSplit && !oldCorrupt && runIdentity(old) === nextRunKey && Boolean(old.floorHashes);
        const dirtyDepths = sameRunAsOld
          ? floorDepths.filter((d) => old.floorHashes[d] !== floorHashes[d])
          : floorDepths;

        const staleSet = new Set<number>();
        if (oldIsSplit) {
          for (const d of old.floorDepths) if (!nextDepthSet.has(d)) staleSet.add(d);
        }
        if (primaryCache) {
          for (const d of primaryCache.hashes.keys()) if (!nextDepthSet.has(d)) staleSet.add(d);
        }

        putInTurn(floorsStore, dirtyDepths.map((d) => ({ key: floorRecordKey(slotKey, d), record: () => buildFloorRecord(slotKey, d, floorMap[d], floorHashes[d], state) })));
        for (const d of staleSet) {
          safeDelete(floorsStore, floorRecordKey(slotKey, d));
        }
        savesStore.put(envelope, slotKey);
      };

      const onInitialReadsDone = () => {
        const old = oldReq.result as GameState | SplitSaveEnvelope | undefined;
        const oldBackup = oldBackupReq ? (oldBackupReq.result as GameState | SplitSaveEnvelope | undefined) : undefined;

        if (!due || old == null || sameMomentFn(old as GameState, state)) {
          writePrimary(old, false);
          return;
        }

        const t = performance.now();
        // Legacy monolithic primary -> move directly into backup slot, clearing any prior split backup floors.
        if (!isSplitSaveEnvelope(old)) {
          const staleBackup = new Set<number>();
          if (isSplitSaveEnvelope(oldBackup)) {
            for (const d of oldBackup.floorDepths) staleBackup.add(d);
          }
          if (backupCache) {
            for (const d of backupCache.hashes.keys()) staleBackup.add(d);
          }
          for (const d of staleBackup) safeDelete(floorsStore, floorRecordKey(prevKey, d));
          savesStore.put(old, prevKey);
          backupUpdated = true;
          backupMoment = old.config ? momentOfFn(old) : null;
          backupCost = performance.now() - t;
          nextBackupCache = null;
          writePrimary(old, false);
          return;
        }

        // Split primary -> incrementally copy only changed floors into backup's isolated namespace.
        const oldRunKey = runIdentity(old);
        const oldDepthSet = new Set(old.floorDepths);
        const oldBackupIsSplit = isSplitSaveEnvelope(oldBackup);
        const canReuseBackupFloors = oldBackupIsSplit && runIdentity(oldBackup) === oldRunKey && Boolean(oldBackup.floorHashes);
        const existingBackupHashes = canReuseBackupFloors ? oldBackup.floorHashes : {};

        const depthsToCopy = old.floorDepths.filter((d) => {
          const oldHash = old.floorHashes?.[d];
          return !oldHash || existingBackupHashes[d] !== oldHash;
        });

        const staleBackup = new Set<number>();
        if (oldBackupIsSplit) {
          for (const d of oldBackup.floorDepths) if (!oldDepthSet.has(d)) staleBackup.add(d);
        }
        if (backupCache) {
          for (const d of backupCache.hashes.keys()) if (!oldDepthSet.has(d)) staleBackup.add(d);
        }

        const commitBackupAndPrimary = (copied: Map<number, FloorRecord>, corrupt: boolean) => {
          if (!corrupt) {
            putInTurn(floorsStore, [...copied].map(([d, rec]) => ({ key: floorRecordKey(prevKey, d), record: () => ({ ...rec, slot: prevKey }) })));
            for (const d of staleBackup) {
              safeDelete(floorsStore, floorRecordKey(prevKey, d));
            }
            savesStore.put(old, prevKey);
            backupUpdated = true;
            backupMoment = old.config ? momentOfFn(old as unknown as GameState) : null;
            backupCost = performance.now() - t;
            const bHashes = new Map<number, string>();
            for (const d of old.floorDepths) {
              const h = old.floorHashes?.[d] ?? copied.get(d)?.hash ?? '';
              bHashes.set(d, h);
            }
            nextBackupCache = { runKey: oldRunKey, hashes: bHashes };
          }
          writePrimary(old, corrupt);
        };

        if (depthsToCopy.length === 0) {
          commitBackupAndPrimary(new Map(), false);
          return;
        }

        const copied = new Map<number, FloorRecord>();
        let remaining = depthsToCopy.length;
        let oldCorrupt = false;
        for (const d of depthsToCopy) {
          const freq = floorsStore.get(floorRecordKey(slotKey, d));
          freq.onsuccess = () => {
            if (validateFloorRecord(freq.result, d, old)) {
              copied.set(d, freq.result);
            } else {
              oldCorrupt = true;
            }
            if (--remaining === 0) commitBackupAndPrimary(copied, oldCorrupt);
          };
          freq.onerror = () => {
            oldCorrupt = true;
            if (--remaining === 0) commitBackupAndPrimary(copied, oldCorrupt);
          };
        }
      };

      const checkReady = () => {
        if (--readsLeft === 0) onInitialReadsDone();
      };
      oldReq.onsuccess = checkReady;
      if (oldBackupReq) oldBackupReq.onsuccess = checkReady;

      tx.oncomplete = () => {
        slotFloorCache.set(slotKey, {
          runKey: nextRunKey,
          hashes: new Map(floorDepths.map((d) => [d, floorHashes[d]])),
        });
        if (nextBackupCache === null) slotFloorCache.delete(prevKey);
        else if (nextBackupCache !== undefined) slotFloorCache.set(prevKey, nextBackupCache);
        resolve({ ok: true, backupUpdated, backup: backupMoment, cost: backupCost });
      };
      const fail = () => {
        slotFloorCache.delete(slotKey);
        if (due) slotFloorCache.delete(prevKey);
        resolve({ ok: false, backupUpdated: false });
      };
      tx.onerror = fail;
      tx.onabort = fail;
    } catch {
      slotFloorCache.delete(slotKey);
      if (due) slotFloorCache.delete(prevKey);
      resolve({ ok: false, backupUpdated: false });
    }
  });
}

export type LoadSlotIDBResult =
  | { status: 'empty' }
  | { status: 'ok'; state: GameState }
  | { status: 'corrupt'; corrupt: CorruptSplitSave };

/** Load a slot (primary or backup) from IndexedDB, transparently handling both legacy monolithic and split records. */
export function loadSlotFromIDB(db: IDBDatabase, savesStoreName: string, targetKey: string): Promise<LoadSlotIDBResult> {
  const hasFloorsStore = db.objectStoreNames.contains(STORE_FLOORS);
  return new Promise((resolve) => {
    try {
      const storeNames = hasFloorsStore ? [savesStoreName, STORE_FLOORS] : [savesStoreName];
      const tx = db.transaction(storeNames, 'readonly');
      const savesStore = tx.objectStore(savesStoreName);
      const req = savesStore.get(targetKey);
      req.onsuccess = () => {
        const raw = req.result;
        if (raw == null) {
          resolve({ status: 'empty' });
          return;
        }
        if (!isSplitSaveEnvelope(raw)) {
          resolve({ status: 'ok', state: raw as GameState });
          return;
        }
        if (!hasFloorsStore) {
          resolve({
            status: 'corrupt',
            corrupt: {
              corruptSplitSave: {
                slotKey: targetKey,
                reason: 'floors object store unavailable',
                turn: raw.turn,
                currentDepth: raw.currentDepth,
                seed: raw.config?.seed,
              },
            },
          });
          return;
        }
        const depths = raw.floorDepths;
        if (!Array.isArray(depths) || depths.length === 0 || depths.some((d) => !Number.isInteger(d))) {
          const bad = reassembleSplitSave(targetKey, raw, new Map());
          resolve(bad.ok ? { status: 'ok', state: bad.state } : { status: 'corrupt', corrupt: bad.corrupt });
          return;
        }
        const floorsStore = tx.objectStore(STORE_FLOORS);
        const records = new Map<number, unknown>();
        let remaining = depths.length;
        const finish = () => {
          const out = reassembleSplitSave(targetKey, raw, records);
          if (out.ok) resolve({ status: 'ok', state: out.state });
          else resolve({ status: 'corrupt', corrupt: out.corrupt });
        };
        for (const d of depths) {
          const freq = floorsStore.get(floorRecordKey(targetKey, d));
          freq.onsuccess = () => {
            records.set(d, freq.result);
            if (--remaining === 0) finish();
          };
          freq.onerror = () => {
            records.set(d, undefined);
            if (--remaining === 0) finish();
          };
        }
      };
      req.onerror = () => resolve({ status: 'empty' });
    } catch {
      resolve({ status: 'empty' });
    }
  });
}

/** Delete all floor records belonging to one or more slot namespaces inside an active readwrite transaction. */
function purgeNamespacesInTx(
  savesStore: IDBObjectStore,
  floorsStore: IDBObjectStore | null,
  namespaces: readonly string[],
  afterPurge: () => void
): void {
  if (!floorsStore || typeof floorsStore.delete !== 'function') {
    afterPurge();
    return;
  }

  const keysToDelete = new Set<string>();
  const prefixes = namespaces.map((ns) => floorKeyPrefix(ns));
  for (const ns of namespaces) {
    const cached = slotFloorCache.get(ns);
    if (cached) {
      for (const d of cached.hashes.keys()) keysToDelete.add(floorRecordKey(ns, d));
    }
  }

  const canGetAllKeys = typeof floorsStore.getAllKeys === 'function';
  let pending = namespaces.length + (canGetAllKeys ? 1 : 0);
  const done = () => {
    if (--pending !== 0) return;
    for (const k of keysToDelete) safeDelete(floorsStore, k);
    afterPurge();
  };

  for (const ns of namespaces) {
    const req = savesStore.get(ns);
    req.onsuccess = () => {
      if (isSplitSaveEnvelope(req.result)) {
        for (const d of req.result.floorDepths) keysToDelete.add(floorRecordKey(ns, d));
      }
      done();
    };
    req.onerror = done;
  }

  if (canGetAllKeys) {
    try {
      const allReq = floorsStore.getAllKeys();
      allReq.onsuccess = () => {
        const all = allReq.result;
        if (Array.isArray(all)) {
          for (const k of all) {
            if (typeof k === 'string' && prefixes.some((p) => k.startsWith(p))) keysToDelete.add(k);
          }
        }
        done();
      };
      allReq.onerror = done;
    } catch {
      done();
    }
  }
}

/** Delete primary & backup envelopes and all associated floor records from IndexedDB. */
export function deleteSlotFromIDB(db: IDBDatabase, savesStoreName: string, slotKey: string, prevKey: string): Promise<void> {
  const hasFloorsStore = db.objectStoreNames.contains(STORE_FLOORS);
  return new Promise((resolve) => {
    try {
      const storeNames = hasFloorsStore ? [savesStoreName, STORE_FLOORS] : [savesStoreName];
      const tx = db.transaction(storeNames, 'readwrite');
      const savesStore = tx.objectStore(savesStoreName);
      const floorsStore = hasFloorsStore ? tx.objectStore(STORE_FLOORS) : null;
      purgeNamespacesInTx(savesStore, floorsStore, [slotKey, prevKey], () => {
        safeDelete(savesStore, slotKey);
        safeDelete(savesStore, prevKey);
      });
      tx.oncomplete = () => {
        slotFloorCache.delete(slotKey);
        slotFloorCache.delete(prevKey);
        resolve();
      };
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

/** Move a bad primary save into quarantine and remove its envelope + floor records, leaving backup untouched. */
export function quarantineSlotInIDB(
  db: IDBDatabase,
  savesStoreName: string,
  slotKey: string,
  quarantineKey: string,
  raw: unknown
): Promise<void> {
  const hasFloorsStore = db.objectStoreNames.contains(STORE_FLOORS);
  return new Promise((resolve) => {
    try {
      const storeNames = hasFloorsStore ? [savesStoreName, STORE_FLOORS] : [savesStoreName];
      const tx = db.transaction(storeNames, 'readwrite');
      const savesStore = tx.objectStore(savesStoreName);
      const floorsStore = hasFloorsStore ? tx.objectStore(STORE_FLOORS) : null;
      purgeNamespacesInTx(savesStore, floorsStore, [slotKey], () => {
        savesStore.put(raw, quarantineKey);
        safeDelete(savesStore, slotKey);
      });
      tx.oncomplete = () => {
        slotFloorCache.delete(slotKey);
        resolve();
      };
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}
