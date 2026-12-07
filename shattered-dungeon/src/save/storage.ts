import type { GameState } from '../core/types';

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
}

const DB_NAME = 'shattered_dungeon_3d';
const DB_VERSION = 1;
const STORE_SAVES = 'saves';
const STORE_META = 'meta';

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_SAVES)) db.createObjectStore(STORE_SAVES);
        if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveGameSlot(slotKey: string, state: GameState): Promise<void> {
  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).put(state, slotKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    return;
  }
  try {
    localStorage.setItem(`spd_save_${slotKey}`, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export async function loadGameSlot(slotKey: string): Promise<GameState | null> {
  const db = await openDB();
  if (db) {
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const req = tx.objectStore(STORE_SAVES).get(slotKey);
      req.onsuccess = () => resolve((req.result as GameState) ?? null);
      req.onerror = () => resolve(null);
    });
  }
  try {
    const raw = localStorage.getItem(`spd_save_${slotKey}`);
    return raw ? (JSON.parse(raw) as GameState) : null;
  } catch {
    return null;
  }
}

export async function deleteGameSlot(slotKey: string): Promise<void> {
  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).delete(slotKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    return;
  }
  try {
    localStorage.removeItem(`spd_save_${slotKey}`);
  } catch {
    // ignore
  }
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
  gfxQuality: 'low' | 'medium' | 'high';
  animMode: 'normal' | 'fast' | 'instant';
  sfxVolume: number;
  musicVolume: number;
  ambienceVolume: number;
  uiVolume: number;
  showDpad: boolean;
  reduceMotion: boolean;
  uiScale: 90 | 100 | 115 | 130;
  largeText: boolean;
}

export const DEFAULT_PREFS: UserPreferences = {
  gfxQuality: 'high',
  animMode: 'normal',
  sfxVolume: 0.6,
  musicVolume: 0.25,
  ambienceVolume: 0.3,
  uiVolume: 0.5,
  showDpad: false,
  reduceMotion: false,
  uiScale: 100,
  largeText: false,
};

export function loadPrefs(): UserPreferences {
  const sysReduce =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    const raw = localStorage.getItem('spd_prefs');
    return raw
      ? { ...DEFAULT_PREFS, reduceMotion: sysReduce, ...(JSON.parse(raw) as Partial<UserPreferences>) }
      : { ...DEFAULT_PREFS, reduceMotion: sysReduce };
  } catch {
    return { ...DEFAULT_PREFS, reduceMotion: sysReduce };
  }
}

export function savePrefs(prefs: UserPreferences): void {
  try {
    localStorage.setItem('spd_prefs', JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export interface AchievementDef {
  id: string;
  icon: string;
  name: string;
  desc: string;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'first_blood', icon: '🩸', name: 'First Blood', desc: 'Defeat your first dungeon monster.' },
  { id: 'goo_slayer', icon: '🟢', name: 'Sewer Conqueror', desc: 'Defeat The Goo on Floor 5.' },
  { id: 'tengu_slayer', icon: '⛓️', name: 'Prison Breaker', desc: 'Defeat Tengu on Floor 10.' },
  { id: 'dm300_slayer', icon: '💎', name: 'Machine Breaker', desc: 'Defeat DM-300 on Floor 15.' },
  { id: 'king_slayer', icon: '👑', name: 'Regicide', desc: 'Defeat the King of Dwarves on Floor 20.' },
  { id: 'yog_slayer', icon: '👁️', name: 'God Slayer', desc: 'Defeat Yog-Dzewa and claim the Amulet of Yendor.' },
  { id: 'true_ascender', icon: '🌟', name: 'True Ascender', desc: 'Ascend back to Floor 1 with the Amulet of Yendor.' },
  { id: 'hoarder', icon: '💰', name: 'Dungeon Hoarder', desc: 'Carry 500 or more gold in a single run.' },
];

export function loadUnlockedAchievements(): string[] {
  try {
    const raw = localStorage.getItem('spd_achievements');
    return raw ? (JSON.parse(raw) as string[]) : [];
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
