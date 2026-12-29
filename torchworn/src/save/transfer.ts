/**
 * Progress in a file, so a lost phone or a cleared browser is not the end of it (docs/ROADMAP.md, TW-103).
 *
 * The file holds a named list of what belongs to the player, never "everything in storage": the player id and co-op seats
 * identify this device and could take over a seat in someone else's hands. Scores stay out as well, so a file can't put a
 * number on a board. A file is taken whole or not at all, and nothing in it is ever run as code.
 */
import { GameEngine, SAVE_VERSION } from '../core/engine';
import { floorNumber } from '../core/runStats';
import type { GameState } from '../core/types';
import { commit, kv } from './kv';
import { asideSlot } from './aside';
import { isCorruptSaveMarker, isSplitSaveEnvelope } from './floorStore';
import { loadGameSlot, saveGameSlot } from './storage';

export const TRANSFER_VERSION = 1;
export const MAX_FILE = 12 * 1024 * 1024;

/** What goes in the file: everything a player has earned or set. */
export const TRANSFER_KEYS = [
  'spd_achievements', 'spd_archive_v1', 'spd_class_wins', 'spd_codex', 'spd_ctx_tips_seen', 'spd_expedition_journal_v1',
  'spd_hearth_v1', 'spd_inv_view_v1', 'spd_journal', 'spd_lifetime', 'spd_lore_pages', 'spd_prefs', 'spd_profile_v1',
  'spd_seed_bookmarks', 'spd_tips_seen', 'spd_unlocked_ascension',
] as const;

export interface TransferFile {
  app: 'torchworn';
  v: number;
  build: string;
  made: string;
  keys: Record<string, string>;
  run?: GameState;
  /** The run set aside, if there is one. */
  aside?: GameState;
}

function isCompletePlayableRun(run: GameState | null): run is GameState {
  if (!run || isSplitSaveEnvelope(run) || isCorruptSaveMarker(run)) return false;
  if (run.status !== 'playing') return false;
  const floors = run.floors;
  return Boolean(floors && typeof floors === 'object' && Object.keys(floors).length > 0 && floors[run.currentDepth]);
}

export async function exportProgress(slotKey: string, build: string): Promise<string> {
  const keys: Record<string, string> = {};
  for (const k of TRANSFER_KEYS) {
    const v = kv.getItem(k);
    if (v !== null) keys[k] = v;
  }
  const run = await loadGameSlot(slotKey);
  const aside = await loadGameSlot(asideSlot(slotKey));
  const file: TransferFile = {
    app: 'torchworn',
    v: TRANSFER_VERSION,
    build,
    made: new Date().toISOString(),
    keys,
    ...(isCompletePlayableRun(run) ? { run } : {}),
    ...(isCompletePlayableRun(aside) ? { aside } : {}),
  };
  return JSON.stringify(file);
}

export type Parsed = { ok: true; file: TransferFile; what: string } | { ok: false; why: string };

const NOT_OURS = 'This is not a Torchworn progress file.';
const DAMAGED = 'This file is damaged. Nothing was changed.';

/** Read a file and check every part of it. Nothing is stored here. */
export function parseProgress(text: string): Parsed {
  if (text.length > MAX_FILE) return { ok: false, why: NOT_OURS };
  let o: Partial<TransferFile>;
  try {
    o = JSON.parse(text) as Partial<TransferFile>;
  } catch {
    return { ok: false, why: NOT_OURS };
  }
  if (!o || typeof o !== 'object' || o.app !== 'torchworn' || typeof o.v !== 'number') return { ok: false, why: NOT_OURS };
  if (o.v > TRANSFER_VERSION) return { ok: false, why: 'This file is from a newer version of the game. Update first, then try again.' };
  if (!o.keys || typeof o.keys !== 'object' || Array.isArray(o.keys)) return { ok: false, why: DAMAGED };
  const known = new Set<string>(TRANSFER_KEYS);
  for (const [k, v] of Object.entries(o.keys)) {
    if (!known.has(k) || typeof v !== 'string') return { ok: false, why: DAMAGED };
    try {
      JSON.parse(v);
    } catch {
      return { ok: false, why: DAMAGED };
    }
  }
  let floor = 0;
  for (const part of ['aside', 'run'] as const) {
    if (o[part] === undefined) continue;
    const ver = Number((o[part] as { version?: number } | null)?.version ?? 0);
    if (ver > SAVE_VERSION) return { ok: false, why: 'The run in this file is from a newer version of the game. Update first, then try again.' };
    try {
      const eng = GameEngine.fromState(structuredClone(o[part]!));
      if (eng.state.status !== 'playing' || !eng.getFloor()?.tiles?.length || !(eng.state.hero.hp > 0)) throw new Error('not a run in progress');
      if (part === 'run') floor = floorNumber(eng.state);
    } catch {
      return { ok: false, why: DAMAGED };
    }
  }
  const when = typeof o.made === 'string' && !Number.isNaN(Date.parse(o.made)) ? ` from ${new Date(o.made).toLocaleDateString()}` : '';
  return { ok: true, file: o as TransferFile, what: `Progress${when}${floor ? `, with a run on floor ${floor}` : ', with no run under way'}${o.aside ? ' and one set aside' : ''}` };
}

/** Put a checked file in place of what is here. False when storage would not take it, with nothing changed. */
export async function importProgress(slotKey: string, file: TransferFile): Promise<boolean> {
  const before = new Map(TRANSFER_KEYS.map((k) => [k, kv.getItem(k)] as const));
  const put = (read: (k: (typeof TRANSFER_KEYS)[number]) => string | null | undefined) => commit(() => {
    for (const k of TRANSFER_KEYS) {
      const v = read(k);
      if (v === null || v === undefined) kv.removeItem(k);
      else kv.setItem(k, v);
    }
  });
  // the runs go in first: they are the large part, and the part that can fail
  if (file.aside && !(await saveGameSlot(asideSlot(slotKey), file.aside))) return false;
  if (file.run && !(await saveGameSlot(slotKey, file.run))) return false;
  if (put((k) => file.keys[k])) return true;
  put((k) => before.get(k));
  return false;
}
