/**
 * The small key-value side of the save (localStorage), with writes that belong together landing together.
 *
 * `commit` collects every write made inside it, puts the whole set down as one entry first (`spd_txn`), and only then
 * writes the keys themselves. A page closed half way through leaves that entry behind, and the next page to touch storage
 * finishes the job (`recover`). The values are absolute, so finishing it twice is the same as once.
 *
 * Outside a commit this is localStorage, throws and all.
 */
const LOG_KEY = 'spd_txn';

let overlay: Map<string, string | null> | null = null;
/** The storage whose left-over log has been dealt with (tests swap storages). */
let recovered: unknown = null;

function apply(set: Iterable<[string, string | null]>): void {
  for (const [k, v] of set) v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
}

/** Finish a commit the last page did not live to finish. A log that can't be read was never complete: dropped. */
export function recover(): boolean {
  if (typeof localStorage === 'undefined' || recovered === localStorage) return false;
  recovered = localStorage;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(LOG_KEY);
    if (!raw) return false;
    const log = JSON.parse(raw) as { v?: number; set?: unknown };
    if (log.v === 1 && Array.isArray(log.set)) {
      apply(log.set.filter((p): p is [string, string | null] => Array.isArray(p) && typeof p[0] === 'string' && (p[1] === null || typeof p[1] === 'string')));
    }
  } catch {
    /* unreadable, or no room: what is there stays as it was */
  }
  try {
    if (raw) localStorage.removeItem(LOG_KEY);
  } catch {
    /* blocked */
  }
  return Boolean(raw);
}

export const kv = {
  getItem(key: string): string | null {
    recover();
    if (overlay?.has(key)) return overlay.get(key) ?? null;
    return localStorage.getItem(key);
  },
  setItem(key: string, value: string): void {
    recover();
    if (overlay) overlay.set(key, value);
    else localStorage.setItem(key, value);
  },
  removeItem(key: string): void {
    recover();
    if (overlay) overlay.set(key, null);
    else localStorage.removeItem(key);
  },
};

/** Run `fn`, then store everything it wrote as one step. False when storage would not take it; nothing throws. */
export function commit(fn: () => void): boolean {
  if (overlay) {
    fn(); // already inside one
    return true;
  }
  const mine = new Map<string, string | null>();
  overlay = mine;
  try {
    fn();
  } finally {
    overlay = null;
  }
  if (!mine.size) return true;
  if (typeof localStorage === 'undefined') return false;
  let logged = false;
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify({ v: 1, set: [...mine] }));
    logged = true;
  } catch {
    /* no room for the log: the plain writes may still fit */
  }
  let ok = true;
  try {
    apply(mine);
  } catch {
    ok = false;
  }
  if (logged) {
    try {
      localStorage.removeItem(LOG_KEY);
    } catch {
      /* blocked */
    }
    if (!ok) {
      // the log itself took the room: with it gone, try once more, key by key
      ok = true;
      for (const pair of mine) {
        try {
          apply([pair]);
        } catch {
          ok = false;
        }
      }
    }
  }
  return ok;
}
