/**
 * What the player keeps between runs that has no older home: endings reached, what is known of each creature, which
 * traces of earlier heroes have been met, and the ledger of runs already paid out. (Embers, badges, the codex, the lore
 * journal and Ascension keep the keys they have always had, in storage.ts.)
 *
 * Kept apart from the run in progress and from the archive (archive.ts), so losing one never costs the others. Every
 * write leaves the previous copy behind; a profile that will not read falls back to it, and the broken text is kept for
 * a bug report. One written by a newer build is read as far as it can be and never written over.
 */
import type { Chronicle } from '../core/chronicle';
import { isEndingId, type EndingId } from '../core/endings';
import { kv } from './kv';
import { loadCodex, loadLifetimeStats } from './storage';

export const PROFILE_VERSION = 1;
const KEY = 'spd_profile_v1';
const BACKUP = 'spd_profile_v1_prev';
const BROKEN = 'spd_profile_broken';
const LEDGER_MAX = 120;

export interface FoeLore {
  killed: number;
  /** Walked out of a marked attack of theirs. */
  dodged?: boolean;
}

export interface EndingLore {
  first: string;
  times: number;
  heroClass: string;
  name?: string;
}

export interface Profile {
  v: number;
  endings: Partial<Record<EndingId, EndingLore>>;
  foes: Record<string, FoeLore>;
  /** Traces of earlier heroes already met, by run id. */
  met: string[];
  /** Runs already paid out, newest last. */
  settled: string[];
  /** Gear properties seen at work, for the journal. */
  gear: string[];
  /** Things done at least once (chronicle.ts deeds), for the journal's fieldcraft. */
  craft: string[];
  /** Small facts that open things: 'finished', 'thin_mind', 'traced'. */
  flags: string[];
}

const words = (v: unknown, max: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(-max) : []);

export function emptyProfile(): Profile {
  return { v: PROFILE_VERSION, endings: {}, foes: {}, met: [], settled: [], gear: [], craft: [], flags: [] };
}

function read(raw: string | null): { profile: Profile; newer: boolean } | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Profile>;
    if (!p || typeof p !== 'object' || typeof p.v !== 'number') return null;
    const endings: Profile['endings'] = {};
    for (const [id, e] of Object.entries(p.endings ?? {})) if (isEndingId(id) && e) endings[id] = { first: String(e.first ?? ''), times: Math.max(1, Number(e.times) || 1), heroClass: String(e.heroClass ?? ''), name: e.name ? String(e.name) : undefined };
    const foes: Profile['foes'] = {};
    for (const [k, f] of Object.entries(p.foes ?? {})) if (f) foes[k] = { killed: Math.max(0, Math.floor(Number(f.killed) || 0)), ...(f.dodged ? { dodged: true } : {}) };
    return {
      newer: p.v > PROFILE_VERSION,
      profile: { v: PROFILE_VERSION, endings, foes, met: words(p.met, 200), settled: words(p.settled, LEDGER_MAX), gear: words(p.gear, 200), craft: words(p.craft, 60), flags: words(p.flags, 60) },
    };
  } catch {
    return null;
  }
}

/** The first profile on a device that has played before: nothing the bestiary used to show is taken back. */
function firstProfile(): Profile {
  const p = emptyProfile();
  if (loadLifetimeStats().runs > 0) {
    p.flags.push('finished');
    for (const k of loadCodex().enemies) p.foes[k] = { killed: 3 };
  }
  return p;
}

let frozen = false;
/** True when the stored profile belongs to a newer build: it is shown, and left alone. */
export const profileIsNewer = (): boolean => frozen;

export function loadProfile(): Profile {
  let raw: string | null = null;
  try {
    raw = kv.getItem(KEY);
    const got = read(raw);
    if (got) {
      frozen = got.newer;
      return got.profile;
    }
    frozen = false;
    if (raw) {
      kv.setItem(BROKEN, raw.slice(0, 20000));
      const prev = read(kv.getItem(BACKUP));
      if (prev) return prev.profile;
    }
  } catch {
    /* storage blocked: a profile for this page only */
  }
  return firstProfile();
}

export function saveProfile(p: Profile): boolean {
  if (frozen) return false;
  try {
    const old = kv.getItem(KEY);
    // only a copy that reads is worth keeping behind
    if (old && read(old)) kv.setItem(BACKUP, old);
    kv.setItem(KEY, JSON.stringify({ ...p, v: PROFILE_VERSION, settled: p.settled.slice(-LEDGER_MAX) }));
    return true;
  } catch {
    return false;
  }
}

export function updateProfile(change: (p: Profile) => void): Profile {
  const p = loadProfile();
  change(p);
  saveProfile(p);
  return p;
}

export const isSettled = (runId: string | undefined): boolean => Boolean(runId) && loadProfile().settled.includes(runId!);

/** Fold what a run learnt of its foes into what is known. */
export function learnFoes(p: Profile, ch: Chronicle | undefined, did: readonly string[] = []): void {
  if (!ch) return;
  for (const [k, n] of Object.entries(ch.kills)) p.foes[k] = { ...p.foes[k], killed: Math.min(99999, (p.foes[k]?.killed ?? 0) + n) };
  for (const k of ch.dodged) p.foes[k] = { killed: p.foes[k]?.killed ?? 0, dodged: true };
  p.gear = [...new Set([...p.gear, ...ch.gear])];
  p.craft = [...new Set([...p.craft, ...Object.keys(ch.deeds), ...did])];
}

/** How well a creature is known: 0 not met, 1 seen, 2 fought and beaten, 3 its ways learnt. */
export type FoeKnowledge = 0 | 1 | 2 | 3;
export const KNOWN_KILLS = 3;

export function foeKnowledge(kind: string, seen: boolean, p: Pick<Profile, 'foes'>, now?: Chronicle): FoeKnowledge {
  const killed = (p.foes[kind]?.killed ?? 0) + (now?.kills[kind] ?? 0);
  const dodged = p.foes[kind]?.dodged || now?.dodged.includes(kind);
  if (killed >= KNOWN_KILLS || (killed >= 1 && dodged)) return 3;
  if (killed >= 1) return 2;
  return seen || dodged ? 1 : 0;
}
