/**
 * Play notes: totals a willing player can read and paste into a report. Kept on this device only, off unless switched on,
 * dropped 30 days after the first one, and deleted when switched off. They are sent only when the player presses Send.
 *
 * They hold sums, never a list of what was done and when: no names, chat, seeds or room codes. Solo runs only.
 */
import { floorNumber } from '../core/runStats';
import { chebyshev } from '../core/fov';
import { HERO_CLASS_DEFS } from '../core/content';
import type { GameState, SimEvent } from '../core/types';

const KEY = 'torchworn_play_notes_v1';
/** The five plain counters this replaced. People agreed to less then, so they are asked again and the old ones go. */
const OLD_KEY = 'torchworn_local_playtest_counts_v1';
export const NOTES_MAX_AGE = 30 * 24 * 60 * 60 * 1000;
/** Nothing touched for this long: the player has put the phone down, and the clock stops. */
export const IDLE_MS = 2 * 60 * 1000;
const RUNS_KEPT = 10;
const HEAL_BANDS = ['under 25%', '25-50%', '50-75%', 'over 75%'] as const;

type Count = 'deaths' | 'pickups' | 'packFull' | 'levelUps' | 'taps' | 'deadTaps' | 'undoneTaps' | 'promptsOpened' | 'promptsClosed';
const COUNTS: Count[] = ['deaths', 'pickups', 'packFull', 'levelUps', 'taps', 'deadTaps', 'undoneTaps', 'promptsOpened', 'promptsClosed'];

export interface GuardianNote { won: number; lost: number; left: number; turns: number; hpLost: number }
/** One finished run. What it was, never when, and no seed. */
export interface RunNote { sec: number; floor: number; won: boolean; hero?: string; path?: string; hard?: boolean; killer?: string }
export interface PlayNotes {
  started: number;
  counts: Partial<Record<Count, number>>;
  /** by floor number: seconds of play, and the runs that spent them */
  floors: Record<number, { sec: number; runs: number }>;
  /** large heals, by the health left when they were used */
  heals: [number, number, number, number];
  guardians: Record<number, GuardianNote>;
  /** finished runs, newest last */
  runs: RunNote[];
  /** the run in hand, so that a reload doesn't lose its time */
  run: { sec: number; turn: number; floors: number[] };
}

const fresh = (): PlayNotes => ({ started: Date.now(), counts: {}, floors: {}, heals: [0, 0, 0, 0], guardians: {}, runs: [], run: { sec: 0, turn: 0, floors: [] } });
const whole = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Whatever storage holds, as notes: anything unexpected is left out, too old is nothing. */
export function parseNotes(raw: string | null, now = Date.now()): PlayNotes | null {
  let o: Record<string, unknown>;
  try { o = obj(JSON.parse(raw ?? 'null')); } catch { return null; }
  if (!whole(o.started) || o.started > now || now - o.started >= NOTES_MAX_AGE) return null;
  const n: PlayNotes = { ...fresh(), started: o.started };
  for (const k of COUNTS) { const v = obj(o.counts)[k]; if (whole(v)) n.counts[k] = v; }
  for (const [d, f] of Object.entries(obj(o.floors))) { const { sec, runs } = obj(f); if (whole(+d) && whole(sec) && whole(runs)) n.floors[+d] = { sec, runs }; }
  if (Array.isArray(o.heals) && o.heals.length === 4 && o.heals.every(whole)) n.heals = o.heals as PlayNotes['heals'];
  for (const [d, g] of Object.entries(obj(o.guardians))) {
    const { won, lost, left, turns, hpLost } = obj(g);
    if (whole(+d) && whole(won) && whole(lost) && whole(left) && whole(turns) && whole(hpLost)) n.guardians[+d] = { won, lost, left, turns, hpLost };
  }
  if (Array.isArray(o.runs)) {
    for (const r of o.runs.slice(-RUNS_KEPT)) { const { sec, floor, won, hero, path, hard, killer } = obj(r);
      const word = (v: unknown) => (typeof v === 'string' && v ? v.slice(0, 60) : undefined);
      if (whole(sec) && whole(floor)) n.runs.push({ sec, floor, won: won === true, hero: word(hero), path: word(path), hard: hard === true || undefined, killer: word(killer) }); }
  }
  const run = obj(o.run);
  if (whole(run.sec) && whole(run.turn) && Array.isArray(run.floors)) n.run = { sec: run.sec, turn: run.turn, floors: run.floors.filter(whole) };
  return n;
}

export interface TapMark { turn: number; from: { x: number; y: number }; to: { x: number; y: number }; calm: boolean; said: string | undefined }

export class PlayNotebook {
  private notes: PlayNotes | null = null;
  private dirty = false;
  private guardian: { id: string; floor: number; turn: number; taken: number } | null = null;
  private lastTap: TapMark | null = null;

  private open(): PlayNotes {
    if (this.notes && Date.now() - this.notes.started >= NOTES_MAX_AGE) this.notes = null;
    if (!this.notes) {
      let raw: string | null = null;
      try { raw = localStorage.getItem(KEY); } catch { /* storage is optional */ }
      this.notes = parseNotes(raw) ?? fresh();
    }
    return this.notes;
  }

  read(): PlayNotes { return this.open(); }

  /** True when there is something to show. */
  any(): boolean {
    const n = this.open();
    return Object.keys(n.counts).length > 0 || Object.keys(n.floors).length > 0;
  }

  flush(): void {
    if (!this.dirty || !this.notes) return;
    this.dirty = false;
    try { localStorage.setItem(KEY, JSON.stringify(this.notes)); } catch { /* notes never get in the way of play */ }
  }

  clear(): void {
    this.notes = null;
    this.dirty = false;
    this.guardian = null;
    this.lastTap = null;
    try { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY); } catch { /* storage is optional */ }
  }

  count(k: Count): void {
    const c = this.open().counts;
    c[k] = Math.min((c[k] ?? 0) + 1, 1e6);
    this.dirty = true;
  }

  /** `sec` more of play on the floor the hero is on. The caller leaves out hidden, idle and paused time. */
  time(state: GameState, sec: number): void {
    const n = this.open();
    this.sameRun(state);
    const d = floorNumber(state);
    const f = (n.floors[d] ??= { sec: 0, runs: 0 });
    f.sec += sec;
    n.run.sec += sec;
    if (!n.run.floors.includes(d)) { n.run.floors.push(d); f.runs++; }
    this.dirty = true;
  }

  /** A turn count that went back is another run: the time of one left unfinished is not carried into it. */
  private sameRun(state: GameState): void {
    const n = this.open();
    if (state.turn < n.run.turn) { n.run = { sec: 0, turn: 0, floors: [] }; this.guardian = null; this.lastTap = null; }
    n.run.turn = state.turn;
  }

  private endGuardian(state: GameState, how: 'won' | 'lost' | 'left'): void {
    const g = this.guardian;
    if (!g) return;
    this.guardian = null;
    const row = (this.open().guardians[g.floor] ??= { won: 0, lost: 0, left: 0, turns: 0, hpLost: 0 });
    row[how]++;
    row.turns += Math.max(0, state.turn - g.turn);
    row.hpLost += Math.max(0, Math.round(state.hero.damageTaken - g.taken));
    this.dirty = true;
  }

  event(ev: SimEvent, state: GameState): void {
    const { hero } = state;
    switch (ev.type) {
      case 'state_updated': {
        this.sameRun(state);
        const floor = state.floors[state.currentDepth];
        const boss = !this.guardian && state.status === 'playing' ? floor?.enemies.find((e) => e.isBoss && !e.isAlly && e.hp > 0 && floor.tiles[e.y * floor.width + e.x]?.visible) : undefined;
        if (boss) this.guardian = { id: boss.id, floor: floorNumber(state), turn: state.turn, taken: hero.damageTaken };
        break;
      }
      case 'floor_changed': this.endGuardian(state, 'left'); this.lastTap = null; break;
      case 'death':
        if (ev.isHero) { this.count('deaths'); this.endGuardian(state, 'lost'); } else if (ev.actorId === this.guardian?.id) this.endGuardian(state, 'won');
        break;
      case 'run_end': {
        const n = this.open();
        n.runs = [...n.runs, runNote(state, n.run.sec, ev.outcome === 'victory')].slice(-RUNS_KEPT);
        n.run = { sec: 0, turn: 0, floors: [] };
        this.dirty = true;
        this.flush();
        break;
      }
      case 'heal': {
        // only what a player would call healing: a draught or a meal, not a point at a time
        if (ev.targetId !== hero.id || ev.amount < hero.maxHp * 0.1) break;
        const before = Math.max(0, hero.hp - ev.amount) / Math.max(1, hero.maxHp);
        this.open().heals[Math.min(3, Math.floor(before * 4))]++;
        this.dirty = true;
        break;
      }
      case 'item_pickup': this.count('pickups'); break;
      case 'pack_full': this.count('packFull'); break;
      case 'level_up': this.count('levelUps'); break;
    }
  }

  /** Call as a tap on the board arrives, before the game acts on it. */
  tap(state: GameState, x: number, y: number): TapMark {
    const floor = state.floors[state.currentDepth];
    const { hero } = state;
    const mark: TapMark = {
      turn: state.turn, from: { x: hero.x, y: hero.y }, to: { x, y }, said: state.log[state.log.length - 1]?.text,
      calm: !floor?.enemies.some((e) => !e.isAlly && e.hp > 0 && floor.tiles[e.y * floor.width + e.x]?.visible),
    };
    this.count('taps');
    if (undoes(this.lastTap, mark)) this.count('undoneTaps');
    this.lastTap = mark;
    return mark;
  }

  /** A moment later: did it do anything at all? `busy` when a walk began or a window opened. */
  tapped(mark: TapMark, state: GameState, busy: boolean): void {
    if (busy || state.turn !== mark.turn || state.log[state.log.length - 1]?.text !== mark.said) return;
    this.count('deadTaps');
    if (this.lastTap === mark) this.lastTap = null;
  }
}

/** Within two turns, and with no foe in sight to run from, the hero is sent back the way they came. */
export function undoes(before: TapMark | null, now: TapMark): boolean {
  if (!before || !before.calm || !now.calm || now.turn - before.turn > 2 || now.turn < before.turn) return false;
  const went = { x: before.to.x - before.from.x, y: before.to.y - before.from.y };
  const back = { x: now.to.x - now.from.x, y: now.to.y - now.from.y };
  if ((!went.x && !went.y) || (!back.x && !back.y)) return false;
  return went.x * back.x + went.y * back.y < 0 && chebyshev(now.to.x, now.to.y, before.from.x, before.from.y) < chebyshev(now.to.x, now.to.y, before.to.x, before.to.y);
}

export function runNote(state: GameState, sec: number, won: boolean): RunNote {
  const def = HERO_CLASS_DEFS[state.hero.heroClass];
  return {
    sec: Math.round(sec),
    floor: floorNumber(state),
    won,
    hero: def?.name,
    path: def?.subclasses.find((x) => x.id === state.hero.subclass)?.name,
    hard: state.config.difficulty === 'hard' || undefined,
    killer: won ? undefined : state.causeOfDeath?.replace(/^Slain by /, '').replace(/ on Floor \d+.*$/, '').slice(0, 60) || undefined,
  };
}

const min = (sec: number) => (sec < 60 ? `${Math.round(sec)} s` : `${(sec / 60).toFixed(1)} min`);

/** The notes as plain text: exactly what "Copy my play notes" copies. */
export function notesText(n: PlayNotes, build: string): string {
  const c = (k: Count) => n.counts[k] ?? 0;
  const out = ['Torchworn play notes', `Build ${build}, since ${new Date(n.started).toLocaleDateString('en-CA')}`];
  const floors = Object.entries(n.floors).map(([d, f]) => [Number(d), f] as const).sort((a, b) => a[0] - b[0]);
  if (floors.length) {
    out.push(`Played ${min(floors.reduce((a, [, f]) => a + f.sec, 0))}, phone down or page hidden not counted`);
    out.push(`Time per floor: ${floors.map(([d, f]) => `F${d} ${min(f.sec / Math.max(1, f.runs))}${f.runs > 1 ? ` (${f.runs} runs)` : ''}`).join(', ')}`);
  }
  if (n.runs.length) out.push(`Finished runs: ${n.runs.map((r) => `${[r.hero, r.path && `(${r.path})`, r.hard && 'on Hard'].filter(Boolean).join(' ')}${r.hero ? ' ' : ''}${r.won ? 'won' : 'died'} on floor ${r.floor}${r.killer ? ` to ${r.killer}` : ''} after ${min(r.sec)}`).join('; ')}`);
  const heals = n.heals.reduce((a, b) => a + b, 0);
  if (heals) out.push(`Large heals: ${heals}, with health at ${HEAL_BANDS.map((b, i) => `${b} ×${n.heals[i]}`).filter((_, i) => n.heals[i]).join(', ')}`);
  for (const [d, g] of Object.entries(n.guardians)) {
    const fights = g.won + g.lost + g.left;
    out.push(`Guardian on floor ${d}: won ${g.won}, lost ${g.lost}, left ${g.left}; about ${Math.round(g.turns / fights)} turns and ${Math.round(g.hpLost / fights)} health lost a fight`);
  }
  if (c('taps')) out.push(`Taps on the dungeon: ${c('taps')}, did nothing ${c('deadTaps')}, turned back at once ${c('undoneTaps')}`);
  if (c('promptsOpened')) out.push(`Offers opened: ${c('promptsOpened')}, closed without taking them ${c('promptsClosed')}`);
  out.push(`Deaths ${c('deaths')}, level-ups ${c('levelUps')}, pickups ${c('pickups')}, pack full ${c('packFull')}`);
  return out.join('\n');
}

/** The one notebook of this page. */
export const playNotes = new PlayNotebook();
try { localStorage.removeItem(OLD_KEY); } catch { /* storage is optional */ }
