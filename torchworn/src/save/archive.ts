/**
 * The archive: every recent run in full, and the ones worth keeping after that (wins, and personal records), a little
 * slimmer. Bounded, so years of runs take no more room than the first sixty.
 */
import { migrateRecord, personalRecords, type RunRecord } from '../core/runRecord';
import { kv } from './kv';
import { loadOldRunHistory } from './storage';

const KEY = 'spd_archive_v1';
const BROKEN = 'spd_archive_broken';
export const ARCHIVE_VERSION = 1;
export const RECENT_RUNS = 40;
export const KEPT_RUNS = 20;

interface Archive {
  v: number;
  /** The old list (IndexedDB 'history') has been brought across. */
  imported?: boolean;
  runs: RunRecord[];
}

let frozen = false;

function readArchive(): Archive {
  let raw: string | null = null;
  try {
    raw = kv.getItem(KEY);
    if (!raw) return { v: ARCHIVE_VERSION, runs: [] };
    const a = JSON.parse(raw) as Partial<Archive>;
    frozen = Number(a.v) > ARCHIVE_VERSION;
    // one bad record costs that record
    return { v: ARCHIVE_VERSION, imported: Boolean(a.imported), runs: (Array.isArray(a.runs) ? a.runs : []).map(migrateRecord).filter((r): r is RunRecord => Boolean(r)) };
  } catch {
    try {
      if (raw) kv.setItem(BROKEN, raw.slice(0, 200000));
    } catch {
      /* no room to keep it */
    }
    return { v: ARCHIVE_VERSION, runs: [] };
  }
}

function writeArchive(a: Archive): boolean {
  if (frozen) return false;
  for (const room of [KEPT_RUNS, 5, 0]) {
    try {
      kv.setItem(KEY, JSON.stringify({ ...a, runs: pruneRuns(a.runs, room === 0 ? 15 : RECENT_RUNS, room) }));
      return true;
    } catch {
      /* full: try again with less */
    }
  }
  return false;
}

/** Newest first, one record per run. Past `recent`, only wins and personal records stay, without their floor detail. */
export function pruneRuns(runs: readonly RunRecord[], recent = RECENT_RUNS, kept = KEPT_RUNS): RunRecord[] {
  const seen = new Set<string>();
  const list = [...runs].sort((a, b) => b.date.localeCompare(a.date)).filter((r) => !seen.has(r.id) && seen.add(r.id));
  const best = new Set(personalRecords(list).map((p) => p.run.id));
  const older = list.slice(recent).filter((r) => r.outcome === 'victory' || best.has(r.id));
  older.sort((a, b) => Number(best.has(b.id)) - Number(best.has(a.id)) || b.date.localeCompare(a.date));
  const slim = older.slice(0, kept).map(({ routes: _r, sanityByFloor: _s, firsts: _f, milestones: _m, conditions: _c, ...r }) => r as RunRecord);
  return [...list.slice(0, recent), ...slim].sort((a, b) => b.date.localeCompare(a.date));
}

export const loadArchive = (): RunRecord[] => readArchive().runs;

/** File a run. Filing the same run again replaces its record. */
export function fileRun(record: RunRecord): RunRecord[] {
  const a = readArchive();
  a.runs = pruneRuns([record, ...a.runs.filter((r) => r.id !== record.id)]);
  writeArchive(a);
  return a.runs;
}

/** Bring the old run list across, once. A list that can't be read right now is left for next time. */
export async function importOldRuns(): Promise<RunRecord[]> {
  if (readArchive().imported) return loadArchive();
  const old = await loadOldRunHistory();
  const a = readArchive();
  if (!old || a.imported) return a.runs;
  const have = new Set(a.runs.map((r) => r.id));
  a.runs = pruneRuns([...a.runs, ...old.map(migrateRecord).filter((r): r is RunRecord => r !== null && !have.has(r.id))]);
  a.imported = true;
  writeArchive(a);
  return a.runs;
}
