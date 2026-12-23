import { runKind, type RunRecord } from '../core/runRecord';

export interface FloorPacingSample {
  depth: number;
  turn: number;
  hp: number;
  maxHp: number;
}

export interface RunBuildSnapshot {
  runId: string;
  talents: string[];
  gear: string[];
  floorPacing: FloorPacingSample[];
  mode?: 'solo' | 'coop';
}

const BUILD_STORAGE_KEY = 'torchworn.runBuilds.v1';

export function loadRunBuildSnapshots(): Record<string, RunBuildSnapshot> {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(BUILD_STORAGE_KEY) : null;
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, RunBuildSnapshot>;
  } catch {
    return {};
  }
}

export function saveRunBuildSnapshot(snapshot: RunBuildSnapshot): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const all = loadRunBuildSnapshots();
    all[snapshot.runId] = snapshot;
    // Keep at most 60 recent build snapshots locally
    const keys = Object.keys(all);
    if (keys.length > 60) {
      for (const k of keys.slice(0, keys.length - 60)) delete all[k];
    }
    localStorage.setItem(BUILD_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export interface RunFilterOptions {
  outcome?: 'all' | 'victory' | 'dead';
  heroClass?: string;
  sortBy?: 'date' | 'score' | 'depth' | 'turns' | 'kills';
  query?: string;
  /** runKind, or 'all'. */
  kind?: string;
}

/** #99: Filter and sort local run history records. */
export function filterAndSortRuns(runs: readonly RunRecord[], opts: RunFilterOptions = {}): RunRecord[] {
  const outcome = opts.outcome ?? 'all';
  const heroClass = opts.heroClass && opts.heroClass !== 'all' ? opts.heroClass : null;
  const q = opts.query?.trim().toLowerCase() ?? '';
  const sortBy = opts.sortBy ?? 'date';

  const filtered = runs.filter((r) => {
    if (outcome !== 'all' && r.outcome !== outcome) return false;
    if (heroClass && r.heroClass !== heroClass) return false;
    if (opts.kind && opts.kind !== 'all' && runKind(r) !== opts.kind) return false;
    if (q) {
      const hay = `${r.name ?? ''} ${r.seed} ${r.heroClass ?? ''} ${r.subclass ?? ''} ${r.cause} ${[...(r.finalGear ?? []), ...(r.rareFinds ?? []), ...(r.relics ?? [])].join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'score') return b.score - a.score;
    if (sortBy === 'depth') return b.depth - a.depth || b.score - a.score;
    if (sortBy === 'turns') return (b.turns ?? 0) - (a.turns ?? 0);
    if (sortBy === 'kills') return b.kills - a.kills;
    return (b.date || '').localeCompare(a.date || '');
  });
}

export interface RunComparison {
  runA: RunRecord;
  runB: RunRecord;
  scoreDelta: number;
  depthDelta: number;
  turnsDelta: number;
  killsDelta: number;
  damageDealtDelta: number;
  damageTakenDelta: number;
  sharedGear: string[];
  onlyAGear: string[];
  onlyBGear: string[];
  sharedTalents: string[];
  onlyATalents: string[];
  onlyBTalents: string[];
  pacingRows: { depth: number; turnA: number | null; turnB: number | null }[];
}

/** #99: Side-by-side comparison of two runs (stats, gear, talents, and floor-by-floor pacing). */
export function compareRuns(
  runA: RunRecord,
  runB: RunRecord,
  snapshots: Record<string, RunBuildSnapshot> = {},
): RunComparison {
  const snapA = snapshots[runA.id];
  const snapB = snapshots[runB.id];

  const gearA = new Set(snapA?.gear ?? runA.finalGear ?? []);
  const gearB = new Set(snapB?.gear ?? runB.finalGear ?? []);
  const sharedGear = [...gearA].filter((g) => gearB.has(g));
  const onlyAGear = [...gearA].filter((g) => !gearB.has(g));
  const onlyBGear = [...gearB].filter((g) => !gearA.has(g));

  const talA = new Set(snapA?.talents ?? runA.talents ?? []);
  const talB = new Set(snapB?.talents ?? runB.talents ?? []);
  const sharedTalents = [...talA].filter((t) => talB.has(t));
  const onlyATalents = [...talA].filter((t) => !talB.has(t));
  const onlyBTalents = [...talB].filter((t) => !talA.has(t));

  const mapA = new Map<number, number>((snapA?.floorPacing ?? []).map((p) => [p.depth, p.turn]));
  const mapB = new Map<number, number>((snapB?.floorPacing ?? []).map((p) => [p.depth, p.turn]));
  const depths = [...new Set([...mapA.keys(), ...mapB.keys()])].sort((x, y) => x - y);
  const pacingRows = depths.map((depth) => ({
    depth,
    turnA: mapA.get(depth) ?? null,
    turnB: mapB.get(depth) ?? null,
  }));

  return {
    runA,
    runB,
    scoreDelta: runA.score - runB.score,
    depthDelta: runA.depth - runB.depth,
    turnsDelta: (runA.turns ?? 0) - (runB.turns ?? 0),
    killsDelta: runA.kills - runB.kills,
    damageDealtDelta: (runA.damageDealt ?? 0) - (runB.damageDealt ?? 0),
    damageTakenDelta: (runA.damageTaken ?? 0) - (runB.damageTaken ?? 0),
    sharedGear,
    onlyAGear,
    onlyBGear,
    sharedTalents,
    onlyATalents,
    onlyBTalents,
    pacingRows,
  };
}
