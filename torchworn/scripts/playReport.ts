/**
 * What play has shown: the answers people sent after their runs, beside how the game ran on each device.
 *
 *   npx tsx scripts/playReport.ts [--data ../data] [--days 7]
 *
 * Answers come from the feedback inbox (kind `play`). Speed and lost views come from the heartbeats a page sends to a
 * Game Night on the local network (torchworn-dev.jsonl); the public site sends none. Reads only, writes nothing.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

type Row = Record<string, unknown>;
interface Beat { at: number; session: string; build: string; device: string; level: string; floor: number; fps: number; p95: number; active: boolean; foes: number | null; span: Span | null }
/** Counts over the whole time between two heartbeats, sent since 1.11.0 (PlaySpan in src/render/framePacer.ts). */
interface Span { gaps: number[]; late: number; beat: number; hold: number; updateMs: number; drawMs: number; drawn: number }
interface Loss { at: number; device: string; build: string; level: string; minute: number }

const ROUGH_MS = 50;
const seconds = (at: unknown): number => (typeof at === 'number' ? at : Date.parse(String(at)) / 1000);
const quantile = (v: number[], p: number): number => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? 0; };
const share = (n: number, of: number): string => (of ? `${Math.round((100 * n) / of)}%` : '-');

export function parseLines(text: string): Row[] {
  const out: Row[] = [];
  for (const line of text.split('\n')) { try { if (line) out.push(JSON.parse(line) as Row); } catch { /* a line cut short by a restart */ } }
  return out;
}

/** Heartbeats with a new picture on screen (behind an open window the same figures come again and again), and the views lost, each with the last heartbeat before it. Dev pages are left out. */
export function readBeats(rows: Row[]): { beats: Beat[]; losses: Loss[] } {
  const beats: Beat[] = [], losses: Loss[] = [];
  const first = new Map<string, number>(), frames = new Map<string, unknown>(), last = new Map<string, Beat>();
  for (const r of rows) {
    const at = seconds(r.at), session = String(r.session ?? '');
    if (!first.has(session)) first.set(session, at);
    if (r.type === 'heartbeat' && r.visibility === 'visible' && r.gpu && typeof r.gpu === 'object') {
      const g = r.gpu as Row;
      const build = String(r.build ?? 'not recorded');
      const [w] = String(g.res ?? '').split('×').map(Number);
      if (!w || build === 'dev') continue;
      if (g.frames !== undefined && frames.get(session) === g.frames) continue;
      frames.set(session, g.frames);
      const fps = Number(g.fps);
      const b: Beat = {
        at, session, build, device: `${Math.round(w / Number(g.ratio ?? 1))} px wide`, level: `${String(g.quality)}${g.sharp ? ' sharp' : ''}`, floor: Number(g.floor),
        fps, p95: Number(g.p95Ms), active: typeof g.idle === 'boolean' ? !g.idle : fps > 20, foes: typeof g.foes === 'number' ? g.foes : null,
        span: g.span && typeof g.span === 'object' ? (g.span as unknown as Span) : null,
      };
      beats.push(b);
      last.set(session, b);
    } else if (r.type === 'webgl_lost') {
      const b = last.get(session);
      if (b) losses.push({ at, device: b.device, build: b.build, level: b.level, minute: Math.round((at - first.get(session)!) / 60) });
    }
  }
  return { beats, losses };
}

function groups<T>(rows: T[], key: (r: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const r of rows) m.set(key(r), [...(m.get(key(r)) ?? []), r]);
  return [...m];
}

function speed(beats: Beat[]): string {
  const spans = beats.flatMap((b) => (b.span ? [b.span] : []));
  if (spans.length) {
    const sum = (f: (s: Span) => number) => spans.reduce((n, s) => n + f(s), 0);
    const pictures = sum((s) => s.gaps.reduce((a, b) => a + b, 0)), drawn = Math.max(1, sum((s) => s.drawn));
    const each = (f: (s: Span) => number) => (sum((s) => f(s) * s.drawn) / drawn).toFixed(1);
    const held = groups(spans, (s) => (s.beat ? `${Math.round(1000 / s.beat / s.hold)} of ${Math.round(1000 / s.beat)}` : '?')).sort((a, b) => b[1].length - a[1].length)[0][0];
    // the last two lots of GAP_EDGES are the gaps over 50 ms
    return `${String(Math.round(beats.length / 4)).padStart(4)} min  ${pictures} pictures in motion  rough ${share(sum((s) => s.gaps[5] + s.gaps[6]), pictures)}, off the beat ${share(sum((s) => s.late), pictures)}  aims at ${held} a second  processor ${each((s) => s.updateMs)} + ${each((s) => s.drawMs)} ms`;
  }
  const act = beats.filter((b) => b.active);
  const floors = beats.map((b) => b.floor);
  return `${String(Math.round(beats.length / 4)).padStart(4)} min  floors ${Math.min(...floors)}-${Math.max(...floors)}  ${quantile(act.map((b) => b.fps), 0.5)} fps in the middle, ${quantile(act.map((b) => b.fps), 0.1)} in the slowest tenth  rough ${share(act.filter((b) => b.p95 > ROUGH_MS).length, act.length)} of ${act.length} (before 1.11.0: half of it pauses at rest, not comparable)`;
}

export function playReport(diag: Row[], inbox: Row[], since: number): string {
  const out: string[] = [];
  const said = inbox.filter((r) => r.kind === 'play' && seconds(r.at) >= since);
  out.push(`ANSWERS AFTER A RUN: ${said.length} from ${new Set(said.map((r) => r.name ?? 'no name')).size} people`);
  const plays = said.map((r) => ((r.context as Row | undefined)?.play ?? {}) as Row);
  for (const [title, key, ids] of [['fights', 'fights', ['easy', 'right', 'hard']], ['dragged', 'drag', ['no', 'yes']]] as const) {
    const given = plays.filter((p) => p[key]);
    if (given.length) out.push(`  ${title}: ${ids.map((id) => `${id} ${given.filter((p) => p[key] === id).length}`).join(', ')}`);
  }
  for (const r of said) out.push(`  #${String(r.id)} ${String(r.name ?? 'no name')}: ${String(r.text).replace(/\n/g, ' | ')}`);

  const { beats: all, losses } = readBeats(diag);
  const beats = all.filter((b) => b.at >= since);
  out.push('', `ON DEVICES: ${Math.round(beats.length / 4)} minutes on screen. "Rough": the slowest frames of a moment in play took over ${ROUGH_MS} ms`);
  for (const [device, own] of groups(beats, (b) => b.device).sort((a, b) => b[1].length - a[1].length)) {
    if (own.length < 8) continue; // under two minutes says nothing
    out.push(`  ${device}`);
    for (const [k, v] of groups(own, (b) => `${b.build}, ${b.level}`)) out.push(`    ${k.padEnd(34)} ${speed(v)}`);
    const seen = own.filter((b) => b.foes !== null);
    if (seen.length) for (const [k, v] of groups(seen, (b) => (b.foes! >= 3 ? 'three foes or more' : b.foes ? 'one or two foes' : 'nobody about'))) out.push(`      ${k.padEnd(32)} ${speed(v)}`);
    const longest = Math.max(...groups(own, (b) => b.session).map(([, v]) => v.length)) / 4;
    const lost = losses.filter((l) => l.device === device && l.at >= since);
    out.push(`    longest sitting ${Math.round(longest)} min; view lost ${lost.length} times${lost.map((l) => `\n      ${new Date(l.at * 1000).toISOString().slice(0, 16)} after ${l.minute} min on ${l.level} (${l.build})`).join('')}`);
  }
  return out.join('\n');
}

if (process.argv[1]?.endsWith('playReport.ts')) {
  const args = process.argv.slice(2);
  const flag = (n: string, d: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
  const dir = flag('--data', '../data');
  const read = (name: string) => { const p = join(dir, name); return existsSync(p) ? parseLines(readFileSync(p, 'utf8')) : []; };
  console.log(playReport(read('torchworn-dev.jsonl'), read('feedback.jsonl'), Date.now() / 1000 - Number(flag('--days', '7')) * 86400));
}
