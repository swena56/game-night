/**
 * Three questions after a run (RunQuestions.tsx): what is asked, what is sent with the answers, and where it goes.
 * Nothing leaves the device before Send is pressed, and `sentText` is what the player is shown beforehand.
 */
import type { GameState } from '../core/types';
import type { UserPreferences } from '../save/storage';
import { notesText, runNote, type PlayNotes } from './playNotes';

export type Fights = 'easy' | 'right' | 'hard';
export interface Answers { fights: Fights | null; drag: 'no' | 'yes' | null; words: string }
export const NO_ANSWERS: Answers = { fights: null, drag: null, words: '' };

export const FIGHTS: readonly (readonly [Fights, string])[] = [['easy', 'Too easy'], ['right', 'Right'], ['hard', 'Too hard']];
export const DRAG: readonly (readonly ['no' | 'yes', string])[] = [['no', 'No'], ['yes', 'Yes']];

/** Too short to say anything: a fall on the first steps, a run started by mistake. */
const MIN_TURNS = 100;

/** Practice, scenarios and the test map are no runs to be judged by. */
export function worthAsking(state: GameState, prefs: Pick<UserPreferences, 'askAfterRun'>): boolean {
  const c = state.config;
  return prefs.askAfterRun !== false && state.status !== 'playing' && state.turn >= MIN_TURNS && c.practice === undefined && !c.scenario && c.seed !== 'TESTMAP';
}

export const answered = (a: Answers): boolean => a.fights !== null || a.drag !== null || a.words.trim().length > 0;

export interface RunFacts {
  build: string; hero: string; path?: string; hard?: boolean; won: boolean; floor: number; minutes: number; turns: number; killer?: string; party?: number; graphics: string;
}

export function runFacts(state: GameState, sec: number, build: string, prefs: Pick<UserPreferences, 'gfxQuality' | 'gfxAuto' | 'gfxSharp' | 'sharperPhone'>, party = 1): RunFacts {
  const n = runNote(state, sec, state.status === 'victory');
  const auto = prefs.gfxAuto !== false;
  const sharp = auto && prefs.gfxSharp && prefs.sharperPhone !== false;
  return {
    build, hero: n.hero ?? state.hero.heroClass, path: n.path, hard: n.hard, won: n.won, floor: n.floor, minutes: Math.round(sec / 6) / 10, turns: state.turn, killer: n.killer,
    party: party > 1 ? party : undefined, graphics: `${prefs.gfxQuality}${sharp ? ' sharp' : ''}${auto ? ', automatic' : ''}`,
  };
}

/** The facts that go along, in words. */
export function factsText(f: RunFacts): string {
  return [
    `Torchworn ${f.build}`,
    `${f.hero}${f.path ? ` (${f.path})` : ''}${f.hard ? ' on Hard' : ''}${f.party ? `, party of ${f.party}` : ''}`,
    `${f.won ? 'won' : 'died'} on floor ${f.floor}${f.killer ? ` to ${f.killer}` : ''}`,
    `${f.minutes ? `${f.minutes} min, ` : ''}${f.turns} turns`,
    `graphics ${f.graphics}`,
  ].join(' · ');
}

/** Exactly what is sent as the text of the report. */
export function sentText(a: Answers, f: RunFacts): string {
  const said = [
    a.fights && `Fights: ${FIGHTS.find(([id]) => id === a.fights)![1].toLowerCase()}`,
    a.drag && `Dragged: ${a.drag}`,
    a.words.trim() && `"${a.words.trim()}"`,
  ].filter(Boolean).join(' · ');
  return `${said}\n${factsText(f)}`;
}

/** The name this player goes by on Game Night, which every report carries. Empty outside it. */
export function playerName(): string {
  const box = typeof document === 'undefined' ? null : document.querySelector<HTMLInputElement>('#name');
  return (box?.value ?? '').trim().slice(0, 16);
}

/** The server keeps this much of a report. */
export const REPORT_MAX = 2000;

/** Play notes that fit into one report: the oldest finished runs are left out, and it says so. */
export function notesToSend(n: PlayNotes, build: string): string {
  for (let k = n.runs.length; k > 0; k--) {
    const text = notesText({ ...n, runs: n.runs.slice(-k) }, build) + (k < n.runs.length ? `\n(${n.runs.length - k} older runs left out)` : '');
    if (text.length <= REPORT_MAX) return text;
  }
  return notesText({ ...n, runs: [] }, build).slice(0, REPORT_MAX);
}

export interface PlayReport { text: string; name: string; context: Record<string, unknown> }
let last: { key: string; id: string } | null = null;

/** Send to whoever runs this Game Night. Rejects with words to show. Sending the same again after a lost answer is not counted twice. */
export async function sendPlay(report: PlayReport, post: typeof fetch = fetch): Promise<void> {
  const body = { kind: 'play', text: report.text.slice(0, REPORT_MAX), name: report.name, context: { game: 'torchworn', ...report.context } };
  const key = JSON.stringify(body);
  if (last?.key !== key) last = { key, id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('') };
  let res: Response;
  try {
    res = await post('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, request_id: last.id }) });
  } catch {
    throw new Error("Can't reach the server. Your answers are still here.");
  }
  if (res.ok) return;
  if (res.status === 429) throw new Error('Too many reports in a short time. Try again in a few minutes.');
  const said = (await res.json().catch(() => null)) as { error?: string } | null;
  throw new Error(said?.error ?? "This server doesn't take reports.");
}
