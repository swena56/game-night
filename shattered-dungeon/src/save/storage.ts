import type { FloorRoute } from '../core/runModes';
import { ACHIEVEMENT_DEFS, deathCauseKey } from '../core/meta';
import { ALT_KITS, cleanUnlockList, emptyHearth, MAX_MEMORIALS, recordMastery, recordMemorial, recordTrophy, TROPHY_DEFS, UNLOCK_BY_ID, type HearthSave, type RunMemorial } from '../core/hearth';
import { WEAPON_MASTERY_DEFS } from '../core/loot';
import { LEGACY_ACHIEVEMENT_IDS, migrateEnemyKind } from '../core/content';
import type { GameState, HeroClass, Item, RegionId } from '../core/types';
import type { KeyBindings } from '../ui/keymap';
import type { GraphicsOverrides, GraphicsQuality } from '../render/graphicsQuality';
import { isMobileGpu } from '../render/mobileGpu';

export interface RunRecord {
  id: string;
  date: string;
  seed: string;
  outcome: 'victory' | 'dead';
  depth: number;
  level: number;
  kills: number;
  score: number;
  cause: string;
  /** Added for the run journal (#2589 item 10); older records lack them. */
  heroClass?: string;
  subclass?: string;
  difficulty?: string;
  turns?: number;
  notable?: string[];
  bounties?: number;
  boon?: string;
  damageDealt?: number;
  damageTaken?: number;
  healingConsumed?: number;
  torchOilUsed?: number;
  finalGear?: string[];
  challenges?: string[];
  milestones?: string[];
  /** #2639: what was done on each floor. */
  routes?: FloorRoute[];
}

/** #2640: a seed worth another visit, with the setup it was played with. */
export interface SeedBookmark {
  seed: string;
  heroClass: string;
  note: string;
  savedAt: string;
  difficulty: 'normal' | 'hard';
  maxDepth: number;
  challenges: string[];
}

const DB_NAME = 'shattered_dungeon_3d';
const DB_VERSION = 1;
const STORE_SAVES = 'saves';
const STORE_META = 'meta';

/**
 * One shared connection (phase 6 §10). Opening a new one per save leaked a connection every autosave and, since
 * opening is asynchronous, let two quick saves commit out of order (the older state landing last). Transactions on
 * one connection run in the order they are created. A closed or replaced connection is reopened on next use.
 */
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_SAVES)) db.createObjectStore(STORE_SAVES);
        if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META);
      };
      req.onsuccess = () => {
        const db = req.result;
        const forget = () => {
          dbPromise = null;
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
}

const previousSlot = (slotKey: string) => `previous:${slotKey}`;

/** Store a run. Resolves false when neither IndexedDB nor localStorage took it (full disk, private mode…). */
export async function saveGameSlot(slotKey: string, state: GameState): Promise<boolean> {
  const db = await openDB();
  if (db) {
    const ok = await new Promise<boolean>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        const store = tx.objectStore(STORE_SAVES);
        const current = store.get(slotKey);
        current.onsuccess = () => {
          if (current.result != null) store.put(current.result, previousSlot(slotKey));
          store.put(state, slotKey);
        };
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
    if (ok) return true;
  }
  try {
    const key = `spd_save_${slotKey}`;
    const previous = localStorage.getItem(key);
    if (previous !== null) localStorage.setItem(`spd_save_${previousSlot(slotKey)}`, previous);
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Move a save that failed to load out of the way (kept under `corrupt-<time>-<slot>` for a bug report)
 * so the next launch starts clean instead of tripping over it again.
 */
export async function quarantineSave(slotKey: string, raw: unknown): Promise<void> {
  const key = `corrupt-${Date.now()}-${slotKey}`;
  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        const store = tx.objectStore(STORE_SAVES);
        store.put(raw, key);
        store.delete(slotKey);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    return;
  }
  try {
    localStorage.setItem(`spd_save_${key}`, JSON.stringify(raw));
  } catch {
    /* no room for the copy: still drop the bad save */
  }
  try {
    localStorage.removeItem(`spd_save_${slotKey}`);
  } catch {
    /* ignore */
  }
}

export async function loadGameSlot(slotKey: string, previous = false): Promise<GameState | null> {
  if (previous) slotKey = previousSlot(slotKey);
  const db = await openDB();
  if (db) {
    const found = await new Promise<GameState | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readonly');
        const req = tx.objectStore(STORE_SAVES).get(slotKey);
        req.onsuccess = () => resolve((req.result as GameState) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (found) return found;
  }
  // localStorage also holds runs saved while IndexedDB was unavailable or full
  const raw = (() => {
    try {
      return localStorage.getItem(`spd_save_${slotKey}`);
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

export async function deleteGameSlot(slotKey: string): Promise<void> {
  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      const store = tx.objectStore(STORE_SAVES);
      store.delete(slotKey);
      store.delete(previousSlot(slotKey));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
  // also clear a localStorage copy (written when IndexedDB was unavailable or full)
  try {
    localStorage.removeItem(`spd_save_${slotKey}`);
    localStorage.removeItem(`spd_save_${previousSlot(slotKey)}`);
  } catch {
    // ignore
  }
}

const BOOKMARK_KEY = 'spd_seed_bookmarks';
const MAX_BOOKMARKS = 40;

export function loadBookmarks(): SeedBookmark[] {
  try {
    const list = JSON.parse(localStorage.getItem(BOOKMARK_KEY) ?? '[]') as unknown;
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
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(list));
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

export async function appendRunHistory(record: RunRecord): Promise<RunRecord[]> {
  const list = await loadRunHistory();
  const next = [record, ...list].slice(0, 30);
  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put(next, 'history');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } else {
    try {
      localStorage.setItem('spd_history', JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export async function loadRunHistory(): Promise<RunRecord[]> {
  const db = await openDB();
  if (db) {
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('history');
      req.onsuccess = () => resolve(Array.isArray(req.result) ? (req.result as RunRecord[]) : []);
      req.onerror = () => resolve([]);
    });
  }
  try {
    const raw = localStorage.getItem('spd_history');
    return raw ? (JSON.parse(raw) as RunRecord[]) : [];
  } catch {
    return [];
  }
}

export interface UserPreferences {
  gfxQuality: GraphicsQuality;
  /** Auto graphics (phase 6 §3): the preset follows measured frame rate. Picking a preset or an advanced
   * override turns it off; missing (older prefs) counts as on, matching the old automatic step-down. */
  gfxAuto?: boolean;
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
  /** Optional local-only aggregate playtest counters. */
  localAnalytics?: boolean;
  /** Daltonize filter on the 3D view for colour-vision deficiencies (polish plan phase 3). */
  colorVision?: 'off' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  /** Draw shapes on colour-coded cues: threat tiles get ✕ (melee) / ○ (ranged) / ◇ (area), boss bars get end caps. */
  shapeCues?: boolean;
  /** Board intent pips over foes (gameplay depth phase 1); default on. */
  intentPips?: boolean;
  /** Read important log lines (danger, boss, finds) to screen readers through a polite live region. */
  announceLog?: boolean;
  /** Dynamic darkness: how much of a frayed mind is shown (shapes, screen edge). Looks only; the rules are the same. */
  mindEffects?: 'full' | 'reduced' | 'off';
  /** The soft blur and drained colour at the screen's edge at low sanity. */
  mindDistortion?: boolean;
  /** Hold the hero's flame steady: no flicker, no sputter. */
  steadyFlame?: boolean;
  /** Whispers, footsteps and breathing that aren't there; 0 turns them off. */
  unsettlingVolume?: number;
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

export function loadPrefs(): UserPreferences {
  const sysReduce =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defaults = { ...DEFAULT_PREFS, gfxQuality: isMobileGpu() ? 'medium' as const : DEFAULT_PREFS.gfxQuality, reduceMotion: sysReduce };
  try {
    const raw = localStorage.getItem('spd_prefs');
    return raw ? { ...defaults, ...(JSON.parse(raw) as Partial<UserPreferences>) } : defaults;
  } catch {
    return defaults;
  }
}

export function savePrefs(prefs: UserPreferences): void {
  try {
    localStorage.setItem('spd_prefs', JSON.stringify(prefs));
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

export function loadCodex(): Codex {
  try {
    const raw = localStorage.getItem('spd_codex');
    const c = raw ? (JSON.parse(raw) as Partial<Codex>) : {};
    const enemies = Array.isArray(c.enemies) ? [...new Set(c.enemies.map((k) => migrateEnemyKind(k)))] : [];
    const bosses: Record<string, BossRecord> = {};
    if (c.bosses && typeof c.bosses === 'object') {
      for (const [k, r] of Object.entries(c.bosses)) bosses[k] = { slain: Math.max(0, Number(r?.slain) || 0), fell: Math.max(0, Number(r?.fell) || 0) };
    }
    return { enemies, items: strings(c.items), legendaries: strings(c.legendaries), chambers: strings(c.chambers), bosses };
  } catch {
    return { enemies: [], items: [], legendaries: [], chambers: [], bosses: {} };
  }
}

function writeCodex(c: Codex): void {
  try {
    localStorage.setItem('spd_codex', JSON.stringify(c));
  } catch {
    // ignore
  }
}

/** Add this run's discoveries; writes only when something is new. Returns the merged codex. */
export function mergeCodex(enemies: readonly string[], items: readonly string[], found: { legendaries?: readonly string[]; chambers?: readonly string[] } = {}): Codex {
  const c = loadCodex();
  const sets = [new Set(c.enemies), new Set(c.items), new Set(c.legendaries), new Set(c.chambers)];
  const before = sets.reduce((n, s) => n + s.size, 0);
  enemies.forEach((x) => sets[0].add(x));
  items.forEach((x) => sets[1].add(x));
  found.legendaries?.forEach((x) => sets[2].add(x));
  found.chambers?.forEach((x) => sets[3].add(x));
  const next: Codex = { ...c, enemies: [...sets[0]], items: [...sets[1]], legendaries: [...sets[2]], chambers: [...sets[3]] };
  if (sets.reduce((n, s) => n + s.size, 0) !== before) writeCodex(next);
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
    const raw = localStorage.getItem('spd_lifetime');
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
    localStorage.setItem('spd_lifetime', JSON.stringify(s));
  } catch {
    // ignore
  }
  return s;
}

export function loadUnlockedAchievements(): string[] {
  try {
    const raw = localStorage.getItem('spd_achievements');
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
    localStorage.setItem('spd_achievements', JSON.stringify(next));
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
    const raw = localStorage.getItem(`spd_daily_${dateKey}`);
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
    localStorage.setItem(`spd_daily_${entry.dateKey}`, JSON.stringify(top));
  } catch {
    // ignore
  }
  return top;
}

// ---------------- LORE PAGES (#2569) ----------------

export function loadCollectedLore(): string[] {
  try {
    const raw = localStorage.getItem('spd_lore_pages');
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function collectLorePage(loreId: string): { list: string[]; isNew: boolean } {
  const cur = new Set(loadCollectedLore());
  const isNew = !cur.has(loreId);
  cur.add(loreId);
  const list = [...cur];
  try {
    localStorage.setItem('spd_lore_pages', JSON.stringify(list));
  } catch {
    // ignore
  }
  return { list, isNew };
}

// ---------------- WORLD JOURNAL (world building) ----------------
// Entries from worldLore.ts uncovered on any run, kept on this device (never sent anywhere, never affects play).

export function loadJournal(): string[] {
  try {
    const raw = localStorage.getItem('spd_journal');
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
    localStorage.setItem('spd_journal', JSON.stringify([...cur, id]));
  } catch {
    // ignore
  }
  return { isNew: true };
}

/** Everything found so far, as the mysteries count it: journal entries plus torn pages as `page:<id>`. */
export function journalFindings(): Set<string> {
  return new Set([...loadJournal(), ...loadCollectedLore().map((p) => `page:${p}`)]);
}

// ---------------- META UNLOCKS (#2570) ----------------

export interface MetaUnlockDef {
  id: string;
  requiresAchievement: string;
  name: string;
  icon: string;
  desc: string;
  kind: 'tint' | 'perk';
  tintHex?: string;
}

export const META_UNLOCKS: readonly MetaUnlockDef[] = [
  { id: 'tint_crimson', requiresAchievement: 'first_blood', name: 'Crimson Cloak', icon: '🔴', desc: 'Cosmetic crimson hero palette.', kind: 'tint', tintHex: '#dc2626' },
  { id: 'tint_emerald', requiresAchievement: 'mire_slayer', name: 'Emerald Cloak', icon: '🟢', desc: 'Cosmetic emerald hero palette.', kind: 'tint', tintHex: '#10b981' },
  { id: 'perk_provisions', requiresAchievement: 'mire_slayer', name: 'Veteran Provisions', icon: '🍖', desc: 'Start every run with +1 extra Ration of Food.', kind: 'perk' },
  { id: 'perk_gold', requiresAchievement: 'hoarder', name: 'Merchant Purse', icon: '💰', desc: 'Start every run with +50 Gold.', kind: 'perk' },
  { id: 'tint_gold', requiresAchievement: 'heart_slayer', name: 'Aurelia Crown Tint', icon: '🟡', desc: 'Cosmetic golden champion palette.', kind: 'tint', tintHex: '#facc15' },
  { id: 'perk_mapping', requiresAchievement: 'gaol_slayer', name: 'Cartographer Scroll', icon: '🗺️', desc: 'Start every run with +1 Scroll of Magic Mapping.', kind: 'perk' },
];

// ---------------- ASCENSION LADDER (#2580) ----------------

export function loadUnlockedAscension(): number {
  try {
    const raw = localStorage.getItem('spd_unlocked_ascension');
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
    localStorage.setItem('spd_unlocked_ascension', String(next));
  } catch {
    // ignore
  }
  return next;
}

// ---------------- HERO'S REMAINS / BONES CACHE (#2582 item 8) ----------------

export interface BonesCacheEntry {
  depth: number;
  heroClass: HeroClass;
  causeOfDeath: string;
  item: Item;
  gold: number;
  savedAt: string;
}

const BONES_KEY = 'spd_bones_cache_v1';

export function saveBonesCache(entry: BonesCacheEntry): void {
  try {
    localStorage.setItem(BONES_KEY, JSON.stringify(entry));
  } catch {
    // ignore quota errors
  }
}

export function loadBonesCache(): BonesCacheEntry | null {
  try {
    const raw = localStorage.getItem(BONES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BonesCacheEntry;
    if (!parsed || typeof parsed.depth !== 'number' || !parsed.item) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearBonesCache(): void {
  try {
    localStorage.removeItem(BONES_KEY);
  } catch {
    // ignore
  }
}

/* ---- Ending & replay (#2585 item 12) ---- */

/** Classes the player has won with: each earns a 🏅 badge on the class picker and unlocks its Heroic variant. */
export function loadClassWins(): string[] {
  try {
    const raw = localStorage.getItem('spd_class_wins');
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
    localStorage.setItem('spd_class_wins', JSON.stringify(next));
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
    const raw = localStorage.getItem(HEARTH_KEY);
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
    };
  } catch {
    return emptyHearth();
  }
}

export function saveHearth(save: HearthSave): void {
  try {
    localStorage.setItem(HEARTH_KEY, JSON.stringify(save));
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
export function recordRunHonours(run: { bosses: readonly string[]; mastery?: Record<string, number>; memorial?: RunMemorial }): HearthSave {
  let next = recordMastery(loadHearth(), run.mastery);
  for (const boss of run.bosses) next = recordTrophy(next, boss);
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
    const raw = localStorage.getItem(`spd_endless_${seed}`);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveEndlessScore(seed: string, entry: EndlessScoreEntry): EndlessScoreEntry[] {
  const top = [...loadEndlessScores(seed), entry].sort((a, b) => b.depth - a.depth || b.score - a.score).slice(0, 5);
  try {
    localStorage.setItem(`spd_endless_${seed}`, JSON.stringify(top));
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

export function loadExpeditionJournal(): ExpeditionJournal {
  const fallback = defaultExpeditionJournal();
  try {
    const raw = localStorage.getItem(EXPEDITION_JOURNAL_KEY);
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
    return {
      completedExpedition: completed,
      discoveredMaxDepth,
      discoveredRegions: [...new Set(regions)],
      deepestReached,
    };
  } catch {
    return fallback;
  }
}

function saveExpeditionJournal(j: ExpeditionJournal): void {
  try {
    localStorage.setItem(EXPEDITION_JOURNAL_KEY, JSON.stringify(j));
  } catch {
    /* storage full or blocked */
  }
}

/** Record reached depth and visited regions in the persistent expedition journal. */
export function recordExpeditionProgress(deepest: number, regions: readonly RegionId[] = []): ExpeditionJournal {
  const cur = loadExpeditionJournal();
  const nextRegions = [...new Set([...cur.discoveredRegions, ...regions.filter((r) => VALID_REGIONS.includes(r))])];
  const nextDeepest = Math.max(cur.deepestReached, Math.floor(deepest || 1));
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
