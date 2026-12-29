import { kv } from './kv';
import {
  canSplitFloors,
  clearFloorCache,
  deleteSlotFromIDB,
  isCorruptSaveMarker,
  loadSlotFromIDB,
  quarantineSlotInIDB,
  saveSplitToIDB,
  STORE_FLOORS,
  withSlotLock,
} from './floorStore';
import { ACHIEVEMENT_DEFS, deathCauseKey } from '../core/meta';
import { ABYSSAL_CHARTERS, ABYSSAL_MILESTONE_DEFS, ALT_KITS, cleanUnlockList, emptyHearth, MAX_MEMORIALS, recordEndlessMilestones, recordMastery, recordMemorial, recordTrophy, TROPHY_DEFS, UNLOCK_BY_ID, type HearthSave, type RunMemorial } from '../core/hearth';
import { WEAPON_MASTERY_DEFS } from '../core/loot';
import { LEGACY_ACHIEVEMENT_IDS, migrateEnemyKind } from '../core/content';
import { floorNumber } from '../core/runStats';
import type { GameState, RegionId } from '../core/types';
import type { KeyBindings } from '../ui/keymap';
import type { GraphicsOverrides, GraphicsQuality } from '../render/graphicsQuality';
import { isMobileGpu } from '../render/mobileGpu';

/** #2640: a seed worth another visit, with the setup it was played with. */
export interface SeedBookmark {
  seed: string;
  heroClass: string;
  note: string;
  savedAt: string;
  difficulty: 'normal' | 'hard';
  maxDepth: number;
  challenges: string[];
  /** The whole setup and its version, as a run code (core/runCode.ts); older bookmarks have none. */
  code?: string;
}

/** The name it was first given: players' runs are stored under it, so changing it would lose them. */
const DB_NAME = 'shattered_dungeon_3d';
const DB_VERSION = 2;
const STORE_SAVES = 'saves';
const STORE_META = 'meta';

/**
 * One shared connection (phase 6 §10). Opening a new one per save leaked a connection every autosave and, since
 * opening is asynchronous, let two quick saves commit out of order (the older state landing last). Transactions on
 * one connection run in the order they are created. A closed or replaced connection is reopened on next use.
 */
let dbPromise: Promise<IDBDatabase | null> | null = null;
let persistRequested = false;

function requestPersistentStorage(): void {
  if (persistRequested || typeof navigator === 'undefined') return;
  persistRequested = true;
  void navigator.storage?.persist?.().catch(() => {});
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  requestPersistentStorage();
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_SAVES)) db.createObjectStore(STORE_SAVES);
        if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META);
        if (!db.objectStoreNames.contains(STORE_FLOORS)) db.createObjectStore(STORE_FLOORS);
      };
      req.onsuccess = () => {
        const db = req.result;
        const forget = () => {
          dbPromise = null;
          clearFloorCache();
        };
        db.onclose = forget;
        db.onversionchange = () => {
          db.close();
          forget();
        };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });
  return dbPromise;
}

/** Forget the shared connection (tests). */
export function _resetSaveDbForTests(): void {
  dbPromise = null;
  written.clear();
  clearFloorCache();
}

const previousSlot = (slotKey: string) => `previous:${slotKey}`;

/** What a slot holds, kept beside it in localStorage: read at once, even while the slow store is still answering. */
export interface SlotMark { at: number; floor: number; turn: number; heroClass: string }
const markKey = (slotKey: string) => `spd_mark_${slotKey}`;

export function readSlotMark(slotKey: string): SlotMark | null {
  try {
    const m = JSON.parse(kv.getItem(markKey(slotKey)) ?? 'null') as SlotMark | null;
    return m && [m.at, m.floor, m.turn].every((n) => Number.isFinite(n)) && typeof m.heroClass === 'string' ? m : null;
  } catch {
    return null;
  }
}

function writeSlotMark(slotKey: string, state: GameState | null): void {
  try {
    if (!state?.hero) kv.removeItem(markKey(slotKey));
    else kv.setItem(markKey(slotKey), JSON.stringify({ at: Date.now(), floor: floorNumber(state), turn: state.turn, heroClass: state.hero.heroClass } satisfies SlotMark));
  } catch {
    /* only a note about the save: the save itself went in */
  }
}

/**
 * Whether two saves are the same moment of the same run. Leaving the page can save twice at once (hidden, then gone), and the
 * second would push the first into the rollback slot: a backup equal to the save it is there to stand in for.
 */
function sameMoment(a: GameState | null | undefined, b: GameState): boolean {
  return Boolean(a?.config && b.config) && a!.turn === b.turn && a!.currentDepth === b.currentDepth &&
    a!.config.seed === b.config.seed && a!.config.heroClass === b.config.heroClass &&
    (a!.config.runId ?? '') === (b.config.runId ?? '');
}

/**
 * What this page last wrote to a slot, and how old the copy beside it is. A run at its deepest is over 4 MB, and moving the
 * old save aside means reading and writing all of it while the page stands still. While that is quick the copy follows every
 * turn. Once it takes longer than CHEAP_MS, the copy is renewed when the floor or the run changes and otherwise every
 * BACKUP_TURNS turns. The first save of a page always looks at what is there.
 */
export const BACKUP_TURNS = 40;
export const CHEAP_MS = 16;
interface Moment { config: { seed: string; heroClass: string; runId?: string }; turn: number; currentDepth: number }
interface Written { last: Moment; backup: Moment | null; /** how long moving the old save aside held the page last time */ cost: number }
const written = new Map<string, Written>();
const momentOf = (s: GameState): Moment => ({
  config: { seed: s.config.seed, heroClass: s.config.heroClass, ...(s.config.runId !== undefined ? { runId: s.config.runId } : {}) },
  turn: s.turn,
  currentDepth: s.currentDepth,
});

/** Whether this save has to move the one before it aside. */
export function backupDue(known: Written | undefined, state: GameState): boolean {
  if (!known?.backup || known.cost < CHEAP_MS) return true;
  const { last, backup } = known;
  if (
    last.config.seed !== state.config.seed ||
    last.config.heroClass !== state.config.heroClass ||
    (last.config.runId ?? '') !== (state.config.runId ?? '') ||
    backup.config.seed !== state.config.seed ||
    backup.config.heroClass !== state.config.heroClass ||
    (backup.config.runId ?? '') !== (state.config.runId ?? '') ||
    last.currentDepth !== state.currentDepth
  ) return true;
  // a run opened again from an earlier moment is behind its own copy
  return state.turn < last.turn || state.turn - backup.turn >= BACKUP_TURNS;
}

/** How long to wait before the next autosave, from what the last one cost: never more than about a thirtieth of the time. */
export const saveDelay = (lastCostMs: number): number => Math.round(Math.min(4000, Math.max(400, lastCostMs * 30)));

/** Store a run. Resolves false when neither IndexedDB nor localStorage took it (full disk, private mode…). */
export function saveGameSlot(slotKey: string, state: GameState): Promise<boolean> {
  return withSlotLock(slotKey, async () => {
    const db = await openDB();
    if (db) {
      const known = written.get(slotKey);
      const due = !state.config || backupDue(known, state);
      let backup = known?.backup ?? null;
      let cost = known?.cost ?? 0;

      if (db.objectStoreNames.contains(STORE_FLOORS) && canSplitFloors(state)) {
        const res = await saveSplitToIDB(db, STORE_SAVES, slotKey, previousSlot(slotKey), state, due, sameMoment, momentOf);
        if (res.ok) {
          if (res.backupUpdated) {
            backup = res.backup ?? null;
            cost = res.cost ?? cost;
          }
          if (state.config) written.set(slotKey, { last: momentOf(state), backup, cost });
          writeSlotMark(slotKey, state);
          return true;
        }
      } else {
        const ok = await new Promise<boolean>((resolve) => {
          try {
            const tx = db.transaction(STORE_SAVES, 'readwrite');
            const store = tx.objectStore(STORE_SAVES);
            if (due) {
              const current = store.get(slotKey);
              current.onsuccess = () => {
                const t = performance.now();
                const old = current.result as GameState | undefined;
                if (old != null && !sameMoment(old, state)) {
                  store.put(old, previousSlot(slotKey));
                  backup = old.config ? momentOf(old) : null;
                  cost = performance.now() - t;
                }
                store.put(state, slotKey);
              };
            } else store.put(state, slotKey);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
          } catch {
            resolve(false);
          }
        });
        if (ok) {
          if (state.config) written.set(slotKey, { last: momentOf(state), backup, cost });
          writeSlotMark(slotKey, state);
          return true;
        }
      }
    }
    try {
      const key = `spd_save_${slotKey}`;
      const previous = kv.getItem(key);
      let same = false;
      try {
        same = previous !== null && sameMoment(JSON.parse(previous) as GameState, state);
      } catch {
        /* unreadable: keep it as the backup, as ever */
      }
      if (previous !== null && !same) kv.setItem(`spd_save_${previousSlot(slotKey)}`, previous);
      kv.setItem(key, JSON.stringify(state));
      writeSlotMark(slotKey, state);
      return true;
    } catch {
      return false;
    }
  });
}

/**
 * Move a save that failed to load out of the way (kept under `corrupt-<time>-<slot>` for a bug report)
 * so the next launch starts clean instead of tripping over it again.
 */
export function quarantineSave(slotKey: string, raw: unknown): Promise<void> {
  return withSlotLock(slotKey, async () => {
    written.delete(slotKey);
    clearFloorCache(slotKey);
    writeSlotMark(slotKey, null);
    const key = `corrupt-${Date.now()}-${slotKey}`;
    const db = await openDB();
    if (db) {
      await quarantineSlotInIDB(db, STORE_SAVES, slotKey, key, raw);
      return;
    }
    try {
      kv.setItem(`spd_save_${key}`, JSON.stringify(raw));
    } catch {
      /* no room for the copy: still drop the bad save */
    }
    try {
      kv.removeItem(`spd_save_${slotKey}`);
    } catch {
      /* ignore */
    }
  });
}

function loadLocalStorageSlot(targetKey: string): GameState | null {
  const raw = (() => {
    try {
      return kv.getItem(`spd_save_${targetKey}`);
    } catch {
      return null;
    }
  })();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as GameState;
  } catch {
    // unreadable text: hand it back as-is so the caller's restore fails and quarantines it
    return { corruptText: raw.slice(0, 2000) } as unknown as GameState;
  }
}

function isUsableFallback(candidate: GameState | null): candidate is GameState {
  if (!candidate || typeof candidate !== 'object' || isCorruptSaveMarker(candidate)) return false;
  const floors = (candidate as { floors?: Record<number, unknown> }).floors;
  if (floors !== undefined) {
    if (!floors || typeof floors !== 'object' || Array.isArray(floors) || Object.keys(floors).length === 0) return false;
    if (Number.isInteger(candidate.currentDepth) && !(candidate.currentDepth in floors)) return false;
  }
  return true;
}

export async function loadGameSlot(slotKey: string, previous = false): Promise<GameState | null> {
  const targetKey = previous ? previousSlot(slotKey) : slotKey;
  const db = await openDB();
  if (db) {
    const res = await loadSlotFromIDB(db, STORE_SAVES, targetKey);
    if (res.status === 'ok') return res.state;
    if (res.status === 'corrupt') {
      if (!previous) {
        const backupKey = previousSlot(slotKey);
        const backupRes = await loadSlotFromIDB(db, STORE_SAVES, backupKey);
        if (backupRes.status === 'ok' && isUsableFallback(backupRes.state)) return backupRes.state;
        const lsBackup = loadLocalStorageSlot(backupKey);
        if (isUsableFallback(lsBackup)) return lsBackup;
      }
      return res.corrupt as unknown as GameState;
    }
  }
  // localStorage also holds runs saved while IndexedDB was unavailable or full
  return loadLocalStorageSlot(targetKey);
}

export function deleteGameSlot(slotKey: string): Promise<void> {
  return withSlotLock(slotKey, async () => {
    written.delete(slotKey);
    clearFloorCache(slotKey);
    clearFloorCache(previousSlot(slotKey));
    writeSlotMark(slotKey, null);
    const db = await openDB();
    if (db) {
      await deleteSlotFromIDB(db, STORE_SAVES, slotKey, previousSlot(slotKey));
    }
    // also clear a localStorage copy (written when IndexedDB was unavailable or full)
    try {
      kv.removeItem(`spd_save_${slotKey}`);
      kv.removeItem(`spd_save_${previousSlot(slotKey)}`);
    } catch {
      // ignore
    }
  });
}

const BOOKMARK_KEY = 'spd_seed_bookmarks';
const MAX_BOOKMARKS = 40;

export function loadBookmarks(): SeedBookmark[] {
  try {
    const list = JSON.parse(kv.getItem(BOOKMARK_KEY) ?? '[]') as unknown;
    if (!Array.isArray(list)) return [];
    return list
      .filter((b): b is SeedBookmark => Boolean(b) && typeof b.seed === 'string' && typeof b.heroClass === 'string')
      .map((b) => ({ ...b, note: String(b.note ?? ''), challenges: Array.isArray(b.challenges) ? b.challenges : [], maxDepth: Number(b.maxDepth) || 25 }));
  } catch {
    return [];
  }
}

function writeBookmarks(list: SeedBookmark[]): SeedBookmark[] {
  try {
    kv.setItem(BOOKMARK_KEY, JSON.stringify(list));
  } catch {
    // storage full or blocked: the list still works until the page closes
  }
  return list;
}

/** Save a seed; saving the same seed and class again updates its note. */
export function saveBookmark(b: SeedBookmark): SeedBookmark[] {
  const rest = loadBookmarks().filter((x) => x.seed !== b.seed || x.heroClass !== b.heroClass);
  return writeBookmarks([{ ...b, note: b.note.replace(/\s+/g, ' ').trim().slice(0, 120) }, ...rest].slice(0, MAX_BOOKMARKS));
}

export function removeBookmark(seed: string, heroClass: string): SeedBookmark[] {
  return writeBookmarks(loadBookmarks().filter((x) => x.seed !== seed || x.heroClass !== heroClass));
}

/** The run list as builds before the archive kept it (archive.ts brings it across once). Null when it can't be read. */
export async function loadOldRunHistory(): Promise<unknown[] | null> {
  const db = await openDB();
  if (db) {
    return new Promise((resolve) => {
      try {
        const req = db.transaction(STORE_META, 'readonly').objectStore(STORE_META).get('history');
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  try {
    const list = JSON.parse(kv.getItem('spd_history') ?? '[]') as unknown;
    return Array.isArray(list) ? list : [];
  } catch {
    return null;
  }
}

export interface UserPreferences {
  gfxQuality: GraphicsQuality;
  /** Auto graphics (phase 6 §3): the preset follows measured frame rate. Picking a preset or an advanced
   * override turns it off; missing (older prefs) counts as on, matching the old automatic step-down. */
  gfxAuto?: boolean;
  /** Automatic's step on a phone: the picture at 1.5 pixels a point. */
  gfxSharp?: boolean;
  /** May Automatic sharpen a phone's picture at all? On unless turned off. */
  sharperPhone?: boolean;
  /** `fast`: every picture as soon as it is ready. Otherwise they come at an even beat (render/frameRhythm.ts). */
  frameRate?: 'auto' | 'fast';
  /** The graphics step at which this device last lost its 3D view, and the version that ran: Automatic stays below it. */
  viewLost?: { version: string; step: number };
  graphicsOverrides?: GraphicsOverrides;
  animMode: 'normal' | 'fast' | 'instant';
  sfxVolume: number;
  musicVolume: number;
  ambienceVolume: number;
  uiVolume: number;
  /** Directional chimes for nearby doors, stairs and hazards (#79). */
  audioCues?: boolean;
  showDpad: boolean;
  reduceMotion: boolean;
  combatShake: boolean;
  combatHitStop: boolean;
  combatParticles: boolean;
  combatFlashes: boolean;
  combatParticleIntensity: number;
  uiScale: 90 | 100 | 115 | 130;
  largeText: boolean;
  heroTint: string;
  /** Skip the 'are you sure?' step before traps, lava and unknown potions next to a foe (#2585). */
  skipConfirms: boolean;
  /** Camera view (#2584): classic angled, top-down, or close low tilt. */
  cameraMode: 'classic' | 'topdown' | 'close';
  /** Per-region colour grade on the 3D view (#2584). */
  colorGrade: boolean;
  /** Directional captions for the sounds that matter (#2696). */
  soundCaptions?: boolean;
  /** Performance panel: frame time, draw calls, triangles, shader programs (#2588 item 10). */
  showPerf?: boolean;
  /** Scales every audio channel (0..1). */
  masterVolume: number;
  /** View brightness multiplier (0.7..1.4), applied as a CSS filter on the 3D view. */
  brightness: number;
  /** Player key rebinds; actions not listed use the defaults in ui/keymap.ts. */
  keyBindings: KeyBindings;
  /** One-shot tips the first time a system shows up (identify, hunger, shrines…). */
  contextTips: boolean;
  /** A card for each Rare or better piece of gear found (ui/FindCard.tsx). On unless turned off. */
  findCards?: boolean;
  /** Floors 1 to 3 without their teaching companies, from the next run on (GameConfig.knowsGenre). */
  knowsGenre?: boolean;
  /** Come across traces of your own earlier heroes (core/legacy.ts). On unless turned off. */
  legacyTraces?: boolean;
  /** Optional totals of the player's own play, kept on this device (ui/playNotes.ts). */
  playNotes?: boolean;
  /** Three questions on the summary of a run (ui/RunQuestions.tsx). On unless turned off; sent only when the player says so. */
  askAfterRun?: boolean;
  /** Daltonize filter on the 3D view for colour-vision deficiencies (polish plan phase 3). */
  colorVision?: 'off' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  /** Draw shapes on colour-coded cues: threat tiles get ✕ (melee) / ○ (ranged) / ◇ (area), boss bars get end caps. */
  shapeCues?: boolean;
  /** Board intent pips over foes (gameplay depth phase 1); default on. */
  intentPips?: boolean;
  /** Read important log lines (danger, boss, finds) to screen readers through a polite live region. */
  announceLog?: boolean;
  /** For playing by ear: every line of every turn, health, where foes stand and which ways are open (ui/spoken.ts). */
  speakTurns?: boolean;
  /** Dynamic darkness: how much of a frayed mind is shown (shapes, screen edge). Looks only; the rules are the same. */
  mindEffects?: 'full' | 'reduced' | 'off';
  /** The soft blur and drained colour at the screen's edge at low sanity. */
  mindDistortion?: boolean;
  /** Hold the hero's flame steady: no flicker, no sputter. */
  steadyFlame?: boolean;
  /** Whispers, footsteps and breathing that aren't there; 0 turns them off. */
  unsettlingVolume?: number;
  /** Aids for a gentler run (core/aids.ts), as last chosen: for the next run alone and for this player's hero in a party. */
  aids?: import('../core/aids').AidId[];
  /** The first-launch offer of text size, colours and aids (ui/EasySetup.tsx) has been seen. */
  easyOffered?: boolean;
  /** Experienced-player toggle (unlocked after completing the dungeon): show Floor X/25 & region counts. */
  showConventionalDepth?: boolean;
}

export const DEFAULT_PREFS: UserPreferences = {
  masterVolume: 1,
  brightness: 1,
  keyBindings: {},
  contextTips: true,
  gfxQuality: 'high',
  gfxAuto: true,
  animMode: 'normal',
  sfxVolume: 0.6,
  musicVolume: 0.25,
  ambienceVolume: 0.3,
  uiVolume: 0.5,
  showDpad: false,
  reduceMotion: false,
  combatShake: true,
  combatHitStop: true,
  combatParticles: true,
  combatFlashes: true,
  combatParticleIntensity: 1,
  uiScale: 100,
  largeText: false,
  heroTint: 'default',
  skipConfirms: false,
  cameraMode: 'classic',
  colorGrade: true,
  colorVision: 'off',
  shapeCues: false,
  announceLog: true,
  showConventionalDepth: false,
  mindEffects: 'full',
  mindDistortion: true,
  steadyFlame: false,
  unsettlingVolume: 0.7,
};

/** The defaults for this device: a phone's graphics preset, and the system's reduced-motion setting. */
export function defaultPrefs(): UserPreferences {
  const sysReduce =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { ...DEFAULT_PREFS, gfxQuality: isMobileGpu() ? 'medium' as const : DEFAULT_PREFS.gfxQuality, reduceMotion: sysReduce };
}

export function loadPrefs(): UserPreferences {
  const defaults = defaultPrefs();
  try {
    const raw = kv.getItem('spd_prefs');
    return raw ? { ...defaults, ...(JSON.parse(raw) as Partial<UserPreferences>) } : defaults;
  } catch {
    return defaults;
  }
}

export function savePrefs(prefs: UserPreferences): void {
  try {
    kv.setItem('spd_prefs', JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export type { AchievementDef } from '../core/meta';
/** Badge list lives with the rules that award it (core/meta.ts, polish plan phase 4). */
export const ACHIEVEMENTS = ACHIEVEMENT_DEFS;

/** Persistent Codex (phase 4): every enemy seen and item identified, across all runs. Content expansion §12 adds
 * legendaries held, secret chambers entered and boss records. */
export interface BossRecord {
  slain: number;
  /** Runs this boss ended. */
  fell: number;
}
export interface Codex {
  enemies: string[];
  items: string[];
  legendaries: string[];
  chambers: string[];
  bosses: Record<string, BossRecord>;
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

let codexCache: {
  raw: string | null;
  codex: Codex;
  enemies: Set<string>;
  items: Set<string>;
  legendaries: Set<string>;
  chambers: Set<string>;
} | null = null;

function readCodexCached() {
  const raw = (() => {
    try {
      return kv.getItem('spd_codex');
    } catch {
      return null;
    }
  })();
  if (codexCache && codexCache.raw === raw) return codexCache;
  let codex: Codex;
  try {
    const c = raw ? (JSON.parse(raw) as Partial<Codex>) : {};
    const enemies = Array.isArray(c.enemies) ? [...new Set(c.enemies.map((k) => migrateEnemyKind(k)))] : [];
    const bosses: Record<string, BossRecord> = {};
    if (c.bosses && typeof c.bosses === 'object') {
      for (const [k, r] of Object.entries(c.bosses)) bosses[k] = { slain: Math.max(0, Number(r?.slain) || 0), fell: Math.max(0, Number(r?.fell) || 0) };
    }
    codex = { enemies, items: strings(c.items), legendaries: strings(c.legendaries), chambers: strings(c.chambers), bosses };
  } catch {
    codex = { enemies: [], items: [], legendaries: [], chambers: [], bosses: {} };
  }
  codexCache = {
    raw,
    codex,
    enemies: new Set(codex.enemies),
    items: new Set(codex.items),
    legendaries: new Set(codex.legendaries),
    chambers: new Set(codex.chambers),
  };
  return codexCache;
}

export function loadCodex(): Codex {
  const c = readCodexCached().codex;
  return {
    enemies: [...c.enemies],
    items: [...c.items],
    legendaries: [...c.legendaries],
    chambers: [...c.chambers],
    bosses: Object.fromEntries(Object.entries(c.bosses).map(([k, v]) => [k, { ...v }])),
  };
}

function writeCodex(c: Codex): void {
  try {
    const raw = JSON.stringify(c);
    kv.setItem('spd_codex', raw);
    codexCache = {
      raw,
      codex: c,
      enemies: new Set(c.enemies),
      items: new Set(c.items),
      legendaries: new Set(c.legendaries),
      chambers: new Set(c.chambers),
    };
  } catch {
    codexCache = null;
  }
}

/** Add this run's discoveries; writes only when something is new. Returns the merged codex. */
export function mergeCodex(enemies: readonly string[], items: readonly string[], found: { legendaries?: readonly string[]; chambers?: readonly string[] } = {}): Codex {
  const cached = readCodexCached();
  let dirty = false;
  for (const x of enemies) if (!cached.enemies.has(x)) { dirty = true; break; }
  if (!dirty) for (const x of items) if (!cached.items.has(x)) { dirty = true; break; }
  if (!dirty && found.legendaries) for (const x of found.legendaries) if (!cached.legendaries.has(x)) { dirty = true; break; }
  if (!dirty && found.chambers) for (const x of found.chambers) if (!cached.chambers.has(x)) { dirty = true; break; }
  if (!dirty) return cached.codex;
  const sets = [new Set(cached.enemies), new Set(cached.items), new Set(cached.legendaries), new Set(cached.chambers)];
  enemies.forEach((x) => sets[0].add(x));
  items.forEach((x) => sets[1].add(x));
  found.legendaries?.forEach((x) => sets[2].add(x));
  found.chambers?.forEach((x) => sets[3].add(x));
  const next: Codex = { ...cached.codex, enemies: [...sets[0]], items: [...sets[1]], legendaries: [...sets[2]], chambers: [...sets[3]] };
  writeCodex(next);
  return next;
}

/** Once per finished run: count the bosses it felled and the one that felled it. */
export function recordBossResults(slain: readonly string[], slainBy?: string): Codex {
  const c = loadCodex();
  const bosses = { ...c.bosses };
  for (const k of slain) bosses[k] = { slain: (bosses[k]?.slain ?? 0) + 1, fell: bosses[k]?.fell ?? 0 };
  if (slainBy) bosses[slainBy] = { slain: bosses[slainBy]?.slain ?? 0, fell: (bosses[slainBy]?.fell ?? 0) + 1 };
  const next = { ...c, bosses };
  if (slain.length || slainBy) writeCodex(next);
  return next;
}

/** Lifetime stats screen (phase 4). */
export interface LifetimeStats {
  runs: number;
  wins: number;
  kills: number;
  turns: number;
  deathsByCause: Record<string, number>;
  bestDepthByClass: Record<string, number>;
  winsByClass: Record<string, number>;
}

const EMPTY_LIFETIME: LifetimeStats = { runs: 0, wins: 0, kills: 0, turns: 0, deathsByCause: {}, bestDepthByClass: {}, winsByClass: {} };

export function loadLifetimeStats(): LifetimeStats {
  try {
    const raw = kv.getItem('spd_lifetime');
    return raw ? { ...EMPTY_LIFETIME, ...(JSON.parse(raw) as Partial<LifetimeStats>) } : { ...EMPTY_LIFETIME };
  } catch {
    return { ...EMPTY_LIFETIME };
  }
}

/** Fold a finished run into the lifetime totals. */
export function recordLifetimeRun(run: {
  heroClass: string;
  outcome: 'victory' | 'dead';
  kills: number;
  turns: number;
  deepest: number;
  cause: string;
}): LifetimeStats {
  const s = loadLifetimeStats();
  s.runs += 1;
  s.kills += run.kills;
  s.turns += run.turns;
  s.bestDepthByClass = { ...s.bestDepthByClass, [run.heroClass]: Math.max(s.bestDepthByClass[run.heroClass] ?? 0, run.deepest) };
  if (run.outcome === 'victory') {
    s.wins += 1;
    s.winsByClass = { ...s.winsByClass, [run.heroClass]: (s.winsByClass[run.heroClass] ?? 0) + 1 };
  } else {
    const k = deathCauseKey(run.cause);
    s.deathsByCause = { ...s.deathsByCause, [k]: (s.deathsByCause[k] ?? 0) + 1 };
  }
  try {
    kv.setItem('spd_lifetime', JSON.stringify(s));
  } catch {
    // ignore
  }
  return s;
}

export function loadUnlockedAchievements(): string[] {
  try {
    const raw = kv.getItem('spd_achievements');
    // badge ids renamed in the originality pass (phase 4)
    return raw ? [...new Set((JSON.parse(raw) as string[]).map((a) => LEGACY_ACHIEVEMENT_IDS[a] ?? a))] : [];
  } catch {
    return [];
  }
}

export function unlockAchievementIds(ids: string[]): string[] {
  const cur = new Set(loadUnlockedAchievements());
  for (const id of ids) cur.add(id);
  const next = [...cur];
  try {
    kv.setItem('spd_achievements', JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

// ---------------- DAILY DUNGEON (#2551) ----------------

export function getDailyDateKey(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailySeed(): string {
  return `DAILY-${getDailyDateKey()}`;
}

export interface DailyScoreEntry {
  dateKey: string;
  heroClass: string;
  depth: number;
  turns: number;
  score: number;
  outcome: 'victory' | 'dead';
}

export function loadDailyScores(dateKey = getDailyDateKey()): DailyScoreEntry[] {
  try {
    const raw = kv.getItem(`spd_daily_${dateKey}`);
    const list: DailyScoreEntry[] = raw ? JSON.parse(raw) : [];
    return list.sort((a, b) => b.depth - a.depth || a.turns - b.turns || b.score - a.score);
  } catch {
    return [];
  }
}

export function saveDailyScore(entry: DailyScoreEntry): DailyScoreEntry[] {
  const cur = loadDailyScores(entry.dateKey);
  cur.push(entry);
  cur.sort((a, b) => b.depth - a.depth || a.turns - b.turns || b.score - a.score);
  const top = cur.slice(0, 10);
  try {
    kv.setItem(`spd_daily_${entry.dateKey}`, JSON.stringify(top));
  } catch {
    // ignore
  }
  return top;
}

// ---------------- LORE PAGES (#2569) ----------------

export function loadCollectedLore(): string[] {
  try {
    const raw = kv.getItem('spd_lore_pages');
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function collectLorePage(loreId: string): void {
  try {
    kv.setItem('spd_lore_pages', JSON.stringify([...new Set([...loadCollectedLore(), loreId])]));
  } catch {
    // ignore
  }
}

// ---------------- WORLD JOURNAL (world building) ----------------
// Entries from worldLore.ts uncovered on any run, kept on this device (never sent anywhere, never affects play).

export function loadJournal(): string[] {
  try {
    const raw = kv.getItem('spd_journal');
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordJournalEntry(id: string): { isNew: boolean } {
  const cur = loadJournal();
  if (cur.includes(id)) return { isNew: false };
  try {
    kv.setItem('spd_journal', JSON.stringify([...cur, id]));
  } catch {
    // ignore
  }
  return { isNew: true };
}

/** Everything found so far, as the mysteries count it: journal entries plus torn pages as `page:<id>`. */
export function journalFindings(): Set<string> {
  return new Set([...loadJournal(), ...loadCollectedLore().map((p) => `page:${p}`)]);
}

// ---------------- CLOAKS (#2570) ----------------
// Colours for the hero's cloak, opened by badges and endings. Looks only: what used to be free supplies here are the
// origins now (core/origins.ts), each with a price.

export interface CloakDef {
  id: string;
  requiresAchievement: string;
  name: string;
  icon: string;
  tintHex: string;
}

export const CLOAKS: readonly CloakDef[] = [
  { id: 'tint_crimson', requiresAchievement: 'first_blood', name: 'Crimson Cloak', icon: '🔴', tintHex: '#a32a2a' },
  { id: 'tint_emerald', requiresAchievement: 'mire_slayer', name: 'Emerald Cloak', icon: '🟢', tintHex: '#1f7a55' },
  { id: 'tint_gold', requiresAchievement: 'heart_slayer', name: 'Gilded Cloak', icon: '🟡', tintHex: '#c79a2e' },
  { id: 'tint_ember', requiresAchievement: 'ending_rekindled', name: "Lamplighter's Cloak", icon: '🔥', tintHex: '#d8682a' },
  { id: 'tint_dusk', requiresAchievement: 'ending_long_dark', name: 'Dusk Cloak', icon: '🌑', tintHex: '#3b4470' },
  { id: 'tint_ash', requiresAchievement: 'ending_last_verse', name: 'Ash Cloak', icon: '⭕', tintHex: '#9a968c' },
  { id: 'tint_watch', requiresAchievement: 'ending_tenth_watch', name: "Watchman's Cloak", icon: '🕯️', tintHex: '#7a5b34' },
];

/** The cloak colour to draw, if the one chosen is still one the player has. */
export function cloakTint(id: string | undefined, achievements: readonly string[]): string | null {
  const c = CLOAKS.find((x) => x.id === id);
  return c && achievements.includes(c.requiresAchievement) ? c.tintHex : null;
}

// ---------------- ASCENSION LADDER (#2580) ----------------

export function loadUnlockedAscension(): number {
  try {
    const raw = kv.getItem('spd_unlocked_ascension');
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) ? Math.max(0, Math.min(5, parsed)) : 0;
  } catch {
    return 0;
  }
}

export function unlockNextAscension(completedLevel: number): number {
  const cur = loadUnlockedAscension();
  const next = Math.min(5, Math.max(cur, completedLevel + 1));
  try {
    kv.setItem('spd_unlocked_ascension', String(next));
  } catch {
    // ignore
  }
  return next;
}

/* ---- Ending & replay (#2585 item 12) ---- */

/** Classes the player has won with: each earns a 🏅 badge on the class picker and unlocks its Heroic variant. */
export function loadClassWins(): string[] {
  try {
    const raw = kv.getItem('spd_class_wins');
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordClassWin(heroClass: string, heroic = false): string[] {
  const list = loadClassWins();
  const keys = heroic ? [heroClass, `${heroClass}:heroic`] : [heroClass];
  const next = [...list, ...keys.filter((k) => !list.includes(k))];
  try {
    kv.setItem('spd_class_wins', JSON.stringify(next));
  } catch {
    /* storage full or blocked */
  }
  return next;
}

/* ---- The Hearth (gameplay depth round 2, phase 4) ---- */

const HEARTH_KEY = 'spd_hearth_v1';

/** Embers and unlocks. Missing or broken storage reads as a fresh Hearth. */
export function loadHearth(): HearthSave {
  try {
    const raw = kv.getItem(HEARTH_KEY);
    const v = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== 'object') return emptyHearth();
    return {
      embers: Math.max(0, Math.floor(Number(v.embers) || 0)),
      earned: Math.max(0, Math.floor(Number(v.earned) || 0)),
      unlocked: cleanUnlockList(v.unlocked, (id) => UNLOCK_BY_ID.has(id)),
      altKits: cleanUnlockList(v.altKits, (id) => id in ALT_KITS),
      trophies: cleanUnlockList(v.trophies, (id) => TROPHY_DEFS.some((t) => t.id === id)),
      memorials: (Array.isArray(v.memorials) ? v.memorials : [])
        .filter((m: Partial<RunMemorial> | null) => m && typeof m.id === 'string' && typeof m.heroName === 'string' && Number.isFinite(m.score) && Number.isFinite(m.turns))
        .slice(0, MAX_MEMORIALS),
      weaponMastery: Object.fromEntries(
        Object.entries((v.weaponMastery ?? {}) as Record<string, unknown>)
          .filter(([family, n]) => family in WEAPON_MASTERY_DEFS && Number(n) > 0)
          .map(([family, n]) => [family, Math.floor(Number(n))])
      ),
      endlessMilestones: cleanUnlockList(v.endlessMilestones, (id) => ABYSSAL_MILESTONE_DEFS.some((m) => m.id === id)),
      charterCount: Math.max(0, Math.floor(Number(v.charterCount) || 0)),
      charters: cleanUnlockList(v.charters, (id) => ABYSSAL_CHARTERS.some((c) => c.id === id)),
    };
  } catch {
    return emptyHearth();
  }
}

export function saveHearth(save: HearthSave): void {
  try {
    kv.setItem(HEARTH_KEY, JSON.stringify(save));
  } catch {
    /* storage full or blocked */
  }
}

/** Add a finished run's embers; returns the new save. */
export function recordRunEmbers(embers: number): HearthSave {
  const cur = loadHearth();
  const next = { ...cur, embers: cur.embers + Math.max(0, embers), earned: cur.earned + Math.max(0, embers) };
  saveHearth(next);
  return next;
}

/** Hang up what a finished run earned besides embers: boss trophies, feat kills and, for a win, its plaque. */
export function recordRunHonours(run: { bosses: readonly string[]; mastery?: Record<string, number>; memorial?: RunMemorial; endlessMilestones?: readonly string[] }): HearthSave {
  let next = recordMastery(loadHearth(), run.mastery);
  for (const boss of run.bosses) next = recordTrophy(next, boss);
  if (run.endlessMilestones?.length) next = recordEndlessMilestones(next, run.endlessMilestones);
  if (run.memorial) next = recordMemorial(recordTrophy(next, 'trophy_ascender'), run.memorial);
  saveHearth(next);
  return next;
}

export interface EndlessScoreEntry {
  depth: number;
  score: number;
  heroClass: string;
  date: string;
}

/** Endless Depths leaderboard per seed: the five deepest runs, ties broken by score. */
export function loadEndlessScores(seed: string): EndlessScoreEntry[] {
  try {
    const raw = kv.getItem(`spd_endless_${seed}`);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveEndlessScore(seed: string, entry: EndlessScoreEntry): EndlessScoreEntry[] {
  const top = [...loadEndlessScores(seed), entry].sort((a, b) => b.depth - a.depth || b.score - a.score).slice(0, 5);
  try {
    kv.setItem(`spd_endless_${seed}`, JSON.stringify(top));
  } catch {
    /* storage full or blocked */
  }
  return top;
}

export interface EndlessHallEntry {
  seed: string;
  depth: number;
  score: number;
  heroClass: string;
  date: string;
  mode: 'carried' | 'standalone' | 'rush';
  echoesSlain?: number;
}

const ENDLESS_HALL_KEY = 'spd_endless_hall_v1';

/** Global personal Endless Hall of Fame: top 15 runs across all seeds. */
export function loadEndlessHallOfFame(): EndlessHallEntry[] {
  try {
    const raw = kv.getItem(ENDLESS_HALL_KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v)
      ? v.filter((e) => e && typeof e.seed === 'string' && Number.isFinite(e.depth) && Number.isFinite(e.score))
      : [];
  } catch {
    return [];
  }
}

export function saveEndlessHallOfFame(entry: EndlessHallEntry): EndlessHallEntry[] {
  const top = [...loadEndlessHallOfFame(), entry]
    .sort((a, b) => b.depth - a.depth || b.score - a.score)
    .slice(0, 15);
  try {
    kv.setItem(ENDLESS_HALL_KEY, JSON.stringify(top));
  } catch {
    /* storage full or blocked */
  }
  return top;
}

/* ---- Persistent Expedition Journal (concealed max depth & region discovery) ---- */

const EXPEDITION_JOURNAL_KEY = 'spd_expedition_journal_v1';
const VALID_REGIONS: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

export interface ExpeditionJournal {
  completedExpedition: boolean;
  discoveredMaxDepth: number | null;
  discoveredRegions: RegionId[];
  deepestReached: number;
}

function defaultExpeditionJournal(): ExpeditionJournal {
  // Preserve progress for existing veteran saves that already earned heart_slayer before this journal existed.
  const legacyCompleted = loadUnlockedAchievements().includes('heart_slayer');
  return {
    completedExpedition: legacyCompleted,
    discoveredMaxDepth: legacyCompleted ? 25 : null,
    discoveredRegions: legacyCompleted ? [...VALID_REGIONS] : ['sewers'],
    deepestReached: legacyCompleted ? 25 : 1,
  };
}

let journalCache: { raw: string | null; journal: ExpeditionJournal; regions: Set<RegionId> } | null = null;

export function loadExpeditionJournal(): ExpeditionJournal {
  try {
    const raw = kv.getItem(EXPEDITION_JOURNAL_KEY);
    if (raw && journalCache && journalCache.raw === raw) {
      const j = journalCache.journal;
      return { ...j, discoveredRegions: [...j.discoveredRegions] };
    }
    const fallback = defaultExpeditionJournal();
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ExpeditionJournal>;
    const regions = Array.isArray(parsed.discoveredRegions)
      ? parsed.discoveredRegions.filter((r): r is RegionId => VALID_REGIONS.includes(r as RegionId))
      : fallback.discoveredRegions;
    if (!regions.includes('sewers')) regions.unshift('sewers');
    const completed = Boolean(parsed.completedExpedition) || fallback.completedExpedition;
    const discoveredMaxDepth =
      typeof parsed.discoveredMaxDepth === 'number' && parsed.discoveredMaxDepth > 0
        ? parsed.discoveredMaxDepth
        : completed
          ? 25
          : null;
    const deepestReached = Math.max(
      fallback.deepestReached,
      typeof parsed.deepestReached === 'number' && parsed.deepestReached > 0 ? Math.floor(parsed.deepestReached) : 1
    );
    const journal: ExpeditionJournal = {
      completedExpedition: completed,
      discoveredMaxDepth,
      discoveredRegions: [...new Set(regions)],
      deepestReached,
    };
    journalCache = { raw, journal, regions: new Set(journal.discoveredRegions) };
    return { ...journal, discoveredRegions: [...journal.discoveredRegions] };
  } catch {
    return defaultExpeditionJournal();
  }
}

function saveExpeditionJournal(j: ExpeditionJournal): void {
  try {
    const raw = JSON.stringify(j);
    kv.setItem(EXPEDITION_JOURNAL_KEY, raw);
    journalCache = { raw, journal: j, regions: new Set(j.discoveredRegions) };
  } catch {
    journalCache = null;
  }
}

/** Record reached depth and visited regions in the persistent expedition journal. */
export function recordExpeditionProgress(deepest: number, regions: readonly RegionId[] = []): ExpeditionJournal {
  const raw = (() => {
    try {
      return kv.getItem(EXPEDITION_JOURNAL_KEY);
    } catch {
      return null;
    }
  })();
  const wantDepth = Math.floor(deepest || 1);
  if (raw && journalCache && journalCache.raw === raw && wantDepth <= journalCache.journal.deepestReached) {
    let allSeen = true;
    for (const r of regions) {
      if (VALID_REGIONS.includes(r) && !journalCache.regions.has(r)) {
        allSeen = false;
        break;
      }
    }
    if (allSeen) return journalCache.journal;
  }
  const cur = loadExpeditionJournal();
  const nextRegions = [...new Set([...cur.discoveredRegions, ...regions.filter((r) => VALID_REGIONS.includes(r))])];
  const nextDeepest = Math.max(cur.deepestReached, wantDepth);
  if (nextDeepest === cur.deepestReached && nextRegions.length === cur.discoveredRegions.length) return cur;
  const next: ExpeditionJournal = { ...cur, deepestReached: nextDeepest, discoveredRegions: nextRegions };
  saveExpeditionJournal(next);
  return next;
}

/** Record a full expedition victory and reveal the dungeon's true maximum depth in the journal. */
export function recordExpeditionCompletion(maxDepth: number): ExpeditionJournal {
  const cur = loadExpeditionJournal();
  if (maxDepth < 25) {
    return recordExpeditionProgress(maxDepth);
  }
  const next: ExpeditionJournal = {
    completedExpedition: true,
    discoveredMaxDepth: Math.max(cur.discoveredMaxDepth ?? 0, maxDepth),
    discoveredRegions: [...VALID_REGIONS],
    deepestReached: Math.max(cur.deepestReached, maxDepth),
  };
  saveExpeditionJournal(next);
  return next;
}

/** True once the player has completed a full expedition (or earned the legacy heart_slayer badge). */
export function hasCompletedFullExpedition(): boolean {
  const j = loadExpeditionJournal();
  return j.completedExpedition && j.discoveredMaxDepth != null;
}

/** How long a run is, in words. The full descent is not numbered until this player has been to the bottom of it. */
export function runLengthLabel(maxDepth: number): string {
  return maxDepth >= 25 && !hasCompletedFullExpedition() ? 'Full descent' : `${maxDepth} floors`;
}

/** Whether conventional depth indicators (e.g. Floor X/25) should be displayed for this player. */
export function shouldShowConventionalDepth(prefs?: Pick<UserPreferences, 'showConventionalDepth'>): boolean {
  return Boolean(prefs?.showConventionalDepth) && hasCompletedFullExpedition();
}
