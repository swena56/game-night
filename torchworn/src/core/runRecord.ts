/**
 * What is kept of a finished run: one record of a kilobyte or two, built from the run's own state and nothing else.
 * `buildRunRecord` is pure (the page passes the id and the date in), so the same run always files the same record, and a
 * record filed twice is the same record.
 *
 * Fields are only ever added. A record from before a field existed simply lacks it, and `migrateRecord` keeps whatever is
 * readable of an old or damaged one.
 */
import { wornItems } from './equipment';
import type { Chronicle, ChronicleNote, DeedId } from './chronicle';
import { runDeeds } from './chronicle';
import { CHALLENGE_DEFS, ENEMY_TEMPLATES, HERO_CLASS_DEFS } from './content';
import { runDiscoveries } from './codexDiscoveries';
import { deathReport } from './deathReport';
import { isEndingId, type EndingId } from './endings';
import { floorRoutes, isSideRun, type FloorRoute } from './runModes';
import { floorNumber } from './runStats';
import { roomsMet } from './recentRooms';
import { packRooms } from './roomCode';
import type { GameConfig, GameState, Item } from './types';

export const RECORD_VERSION = 2;

/** How a run was begun. Only `random` runs carry the whole of ordinary progress (see `paysProgress`). */
export type RunEntry = 'random' | 'daily' | 'weekly' | 'seeded';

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
  /** Version 2 (endings round). Absent on older records. */
  v?: number;
  name?: string;
  entry?: RunEntry;
  maxDepth?: number;
  ascension?: number;
  heroic?: boolean;
  /** Aids the run was played with (aids.ts). */
  aids?: string[];
  endless?: boolean;
  origin?: string;
  ending?: EndingId;
  slainBy?: string;
  conditions?: string[];
  goldFound?: number;
  goldSpent?: number;
  bosses?: string[];
  secrets?: number;
  /** What the build was made of: relics, talents with ranks, and the properties its gear used. */
  relics?: string[];
  talents?: string[];
  gearRules?: string[];
  rareFinds?: string[];
  sanityLow?: number;
  sanityByFloor?: [number, number][];
  darkTurns?: number;
  dousedTurns?: number;
  deeds?: Partial<Record<DeedId, number>>;
  firsts?: ChronicleNote[];
  /** Replay round: the version of the floors and rules it began on (versions.ts), and the rest of how it was set up. */
  gen?: number;
  rules?: number;
  bossRush?: boolean;
  mystery?: boolean;
  knowsGenre?: boolean;
  /** Set rooms it walked into, and those its floors were told to hold back (recentRooms.ts, packed by roomCode.ts). */
  rooms?: string[];
  recentRooms?: string;
  /** A co-op expedition, and who was in it. */
  party?: string[];
}

export function runEntryOf(config: Pick<GameConfig, 'seed' | 'entry'>): RunEntry {
  if (config.seed.startsWith('DAILY-')) return 'daily';
  if (config.seed.startsWith('WEEKLY-')) return 'weekly';
  return config.entry === 'seeded' ? 'seeded' : 'random';
}

/**
 * Whether a run earns what carries over (embers, Ascension, class badges). A seed the player typed in or is replaying can
 * be learnt by heart, so it earns discoveries, endings and a place in the archive but not these.
 */
export function paysProgress(config: GameConfig): boolean {
  return runEntryOf(config) !== 'seeded' && !config.bossRush && !isSideRun(config);
}

/** The label a run is filed under. A challenge run stands apart from an ordinary one whatever its seed. */
export function runKind(r: Pick<RunRecord, 'entry' | 'challenges' | 'party' | 'heroic' | 'ascension'>): 'party' | 'challenge' | RunEntry {
  if (r.party?.length) return 'party';
  // a week's own omens are part of the week, not the player's choice
  if (r.entry === 'daily' || r.entry === 'weekly') return r.entry;
  if (r.challenges?.length || r.heroic || (r.ascension ?? 0) > 0) return 'challenge';
  return r.entry ?? 'random';
}
export const RUN_KIND_LABEL: Record<ReturnType<typeof runKind>, string> = {
  random: 'Expedition', daily: 'Daily', weekly: 'Weekly', seeded: 'Seeded', challenge: 'Challenge', party: 'Party',
};

const nameOf = (i: Item): string => `${i.name}${i.level > 0 && !/[+]\d/.test(i.name) ? ` +${i.level}` : ''}`;

export function buildRunRecord(state: GameState, at: { id: string; date: string }, display: (i: Item) => string = nameOf): RunRecord {
  const h = state.hero;
  const cfg = state.config;
  const ch: Chronicle | undefined = state.chronicle;
  const found = runDiscoveries(state);
  const dead = state.status === 'dead';
  const report = dead ? deathReport(state) : null;
  const worn = wornItems(h);
  const deeds = runDeeds(state);
  const finds = Object.values(state.floorFinds ?? {}).flatMap((f) => f.notable);
  const rec: RunRecord = {
    v: RECORD_VERSION,
    id: at.id,
    date: at.date,
    seed: cfg.seed,
    entry: runEntryOf(cfg),
    aids: cfg.aids?.length ? [...cfg.aids] : undefined,
    outcome: dead ? 'dead' : 'victory',
    ending: isEndingId(state.ending) ? state.ending : undefined,
    name: ch?.name,
    heroClass: h.heroClass,
    subclass: h.subclass !== 'none' ? h.subclass : undefined,
    difficulty: cfg.difficulty,
    maxDepth: cfg.maxDepth,
    ascension: cfg.ascensionLevel || undefined,
    heroic: cfg.heroic || undefined,
    endless: cfg.endless || undefined,
    origin: cfg.origin,
    gen: cfg.gen,
    rules: cfg.rules,
    bossRush: cfg.bossRush || undefined,
    mystery: cfg.mysteryConsumables || undefined,
    knowsGenre: cfg.knowsGenre || undefined,
    rooms: roomsMet(state),
    recentRooms: packRooms(cfg.recentRooms),
    challenges: cfg.challenges?.length ? [...cfg.challenges] : undefined,
    depth: dead ? floorNumber(state) : Math.max(floorNumber(state), h.deepestFloor),
    level: h.level,
    turns: state.turn,
    kills: h.kills,
    score: state.score,
    cause: state.causeOfDeath,
    slainBy: report?.source,
    conditions: report?.conditions.length ? report.conditions : undefined,
    goldFound: state.goldFound ?? h.gold,
    goldSpent: ch?.goldSpent ?? 0,
    bosses: found.bossesSlain,
    secrets: (deeds.secret_chamber ?? 0) + (deeds.gloam_mark ?? 0) + (deeds.dark_reading ?? 0),
    notable: finds.slice(-4),
    rareFinds: ch?.finds.length ? ch.finds : undefined,
    bounties: state.bountiesDone ?? 0,
    boon: state.boon,
    damageDealt: h.damageDealt,
    damageTaken: h.damageTaken,
    healingConsumed: state.runStats?.healingConsumed ?? 0,
    torchOilUsed: Math.round(state.runStats?.torchOilUsed ?? 0),
    finalGear: worn.map(display),
    relics: h.runRelics?.length ? [...h.runRelics] : undefined,
    talents: Object.entries(h.talents).filter(([, n]) => n > 0).map(([id, n]) => `${id}:${n}`),
    gearRules: ch?.gear.length ? ch.gear.slice(0, 12) : undefined,
    sanityLow: ch?.sanityLow,
    sanityByFloor: ch?.sanityByFloor.length ? ch.sanityByFloor : undefined,
    darkTurns: ch?.dark,
    dousedTurns: ch?.doused,
    deeds,
    firsts: ch?.firsts.slice(0, 24),
    milestones: state.runStats?.milestones?.slice(-12),
    routes: floorRoutes(state),
  };
  for (const k of Object.keys(rec) as (keyof RunRecord)[]) if (rec[k] === undefined) delete rec[k];
  return rec;
}

const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);

/** A stored record as it can still be used, or null when there is nothing left of it. */
export function migrateRecord(raw: unknown): RunRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<RunRecord>;
  if ((typeof r.id !== 'string' && typeof r.id !== 'number') || typeof r.seed !== 'string') return null;
  const lists = ['notable', 'finalGear', 'challenges', 'aids', 'milestones', 'conditions', 'bosses', 'relics', 'talents', 'gearRules', 'rareFinds', 'party', 'routes', 'firsts', 'sanityByFloor', 'rooms'] as const;
  const out = { ...r } as RunRecord & Record<string, unknown>;
  for (const k of lists) if (out[k] !== undefined && !Array.isArray(out[k])) delete out[k];
  if (out.ending !== undefined && !isEndingId(out.ending)) delete out.ending;
  if (out.recentRooms !== undefined && typeof out.recentRooms !== 'string') delete out.recentRooms;
  if (out.deeds && typeof out.deeds !== 'object') delete out.deeds;
  return {
    ...out,
    id: String(r.id), seed: r.seed, date: typeof r.date === 'string' ? r.date : '',
    outcome: r.outcome === 'victory' ? 'victory' : 'dead',
    depth: num(r.depth, 1), level: num(r.level, 1), kills: num(r.kills), score: num(r.score),
    cause: typeof r.cause === 'string' ? r.cause : '',
  };
}

/** One phrase for what a character was: "Bloodrager Vanguard with a Glyph Blade +3". */
export function buildLine(r: RunRecord): string {
  const def = r.heroClass ? HERO_CLASS_DEFS[r.heroClass as keyof typeof HERO_CLASS_DEFS] : undefined;
  const sub = def?.subclasses.find((s) => s.id === r.subclass)?.name;
  const weapon = r.finalGear?.[0];
  return `${sub ? `${sub} ` : ''}${def?.name ?? r.heroClass ?? 'Delver'}${weapon ? ` with ${/^[aeiou]/i.test(weapon) ? 'an' : 'a'} ${weapon}` : ''}`;
}

export const bossName = (kind: string): string => ENEMY_TEMPLATES[kind as keyof typeof ENEMY_TEMPLATES]?.name ?? kind;
export const omenName = (id: string): string => CHALLENGE_DEFS.find((c) => c.id === id)?.name ?? id;

export interface PersonalRecord {
  label: string;
  value: string;
  run: RunRecord;
}

/** Personal bests, from ordinary runs only: challenge, seeded and party runs are kept out of these. */
export function personalRecords(all: readonly RunRecord[]): PersonalRecord[] {
  const runs = all.filter((r) => ['random', 'daily', 'weekly'].includes(runKind(r)) && !r.endless && !r.challenges?.length);
  const out: PersonalRecord[] = [];
  const best = (label: string, of: (r: RunRecord) => number | undefined, show: (n: number) => string, low = false, from = runs) => {
    let top: RunRecord | null = null;
    for (const r of from) {
      const v = of(r);
      if (v === undefined || !(v > 0)) continue;
      if (!top || (low ? v < of(top)! : v > of(top)!)) top = r;
    }
    if (top) out.push({ label, value: show(of(top)!), run: top });
  };
  best('Deepest', (r) => r.depth, (n) => `Floor ${n}`);
  best('Highest score', (r) => r.score, (n) => n.toLocaleString('en-US'));
  best('Longest survived', (r) => r.turns, (n) => `${n.toLocaleString('en-US')} turns`);
  best('Most foes', (r) => r.kills, (n) => `${n}`);
  best('Quickest full descent', (r) => r.turns, (n) => `${n.toLocaleString('en-US')} turns`, true, runs.filter((r) => r.outcome === 'victory' && (r.maxDepth ?? 0) >= 25));
  return out;
}
