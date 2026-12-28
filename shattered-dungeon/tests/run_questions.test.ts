import { beforeEach, describe, expect, it, vi } from 'vitest';
import { stage } from '../src/sim/ecoScenarios';
import { DEFAULT_PREFS } from '../src/save/storage';
import type { PlayNotes } from '../src/ui/playNotes';
import { RunClock } from '../src/ui/runClock';
import { answered, NO_ANSWERS, notesToSend, REPORT_MAX, runFacts, sendPlay, sentText, worthAsking } from '../src/ui/runQuestions';
import { parseLines, playReport, readBeats } from '../scripts/playReport';

const data = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k) });
const over = () => {
  const { eng } = stage(['######', '#@...#', '######'], []);
  Object.assign(eng.state, { status: 'dead', turn: 400, causeOfDeath: 'Slain by Gnoll Scavenger on Floor 4' });
  return eng.state;
};

describe('questions after a run', () => {
  beforeEach(() => data.clear());

  it('asks after a real run only, and not when turned off', () => {
    const s = over();
    expect(worthAsking(s, {})).toBe(true);
    expect(worthAsking(s, { askAfterRun: false })).toBe(false);
    expect(worthAsking({ ...s, turn: 20 }, {})).toBe(false);
    expect(worthAsking({ ...s, status: 'playing' }, {})).toBe(false);
    expect(worthAsking({ ...s, config: { ...s.config, practice: 2 } }, {})).toBe(false);
    expect(answered(NO_ANSWERS)).toBe(false);
    expect(answered({ ...NO_ANSWERS, words: '  ' })).toBe(false);
  });

  it('shows what is sent, with no seed in it', () => {
    const s = over();
    const f = runFacts(s, 754, '1.9.1+abc', { ...DEFAULT_PREFS, gfxQuality: 'low', gfxSharp: true });
    const text = sentText({ fights: 'easy', drag: 'yes', words: ' floor 3 ' }, f);
    expect(text).toContain('Fights: too easy · Dragged: yes · "floor 3"');
    expect(text).toContain('to Gnoll Scavenger');
    expect(text).toContain('12.6 min, 400 turns');
    expect(text).toContain('graphics low sharp, automatic');
    expect(text + JSON.stringify(f)).not.toContain(s.config.seed);
  });

  it('sends the same words under one number, says why it failed, and new words under another', async () => {
    const bodies: { kind: string; request_id: string; context: { game: string } }[] = [];
    let status = 0;
    const post = (async (_url: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      if (!status) throw new TypeError('offline');
      return new Response(JSON.stringify(status === 200 ? { ok: true } : { error: 'Pick bug or suggestion.' }), { status });
    }) as unknown as typeof fetch;
    const r = { text: 'Fights: right', name: 'Sam', context: {} };
    await expect(sendPlay(r, post)).rejects.toThrow(/still here/);
    status = 429; await expect(sendPlay(r, post)).rejects.toThrow(/few minutes/);
    status = 400; await expect(sendPlay(r, post)).rejects.toThrow('Pick bug or suggestion.');
    status = 200; await sendPlay(r, post);
    await sendPlay({ ...r, text: 'Fights: too hard' }, post);
    expect(bodies.map((b) => b.kind)).toEqual(Array(5).fill('play'));
    expect(bodies[0].context.game).toBe('shattered');
    expect(bodies[0].request_id).toMatch(/^[0-9a-f]{32}$/);
    expect(new Set(bodies.slice(0, 4).map((b) => b.request_id)).size).toBe(1);
    expect(bodies[4].request_id).not.toBe(bodies[0].request_id);
  });

  it('sends play notes that fit, and says which runs were left out', () => {
    const run = { hero: 'Vanguard', path: 'Bulwark', won: false, floor: 14, sec: 2000, killer: 'Ember Stinger (heavy spine)' };
    const n = {
      started: Date.now(), counts: { taps: 999 }, heals: [9, 9, 9, 9], guardians: Object.fromEntries([5, 10, 15, 20, 25].map((d) => [d, { won: 3, lost: 4, left: 1, turns: 400, hpLost: 900 }])),
      floors: Object.fromEntries(Array.from({ length: 26 }, (_, i) => [i + 1, { sec: 754, runs: 3 }])), runs: Array.from({ length: 10 }, () => run), run: { sec: 0, turn: 0, floors: [] },
    } as unknown as PlayNotes;
    const text = notesToSend(n, '1.9.1+abc');
    expect(text.length).toBeLessThanOrEqual(REPORT_MAX);
    expect(text).toMatch(/older runs left out\)$/);
    expect(notesToSend({ ...n, runs: [run] }, '1.9.1+abc')).not.toContain('left out');
  });

  it('keeps the time of a run through a reload, and starts again with another', () => {
    const s = over();
    const a = new RunClock();
    a.add(s, 5); a.add({ ...s, turn: 410 }, 5);
    const b = new RunClock();
    expect(b.seconds({ ...s, turn: 410 })).toBe(10);
    expect(b.seconds({ ...s, turn: 3 })).toBe(0);
    expect(b.seconds({ ...s, turn: 406 })).toBe(10); // a crash lost the last few turns
    a.add({ ...s, turn: 12 }, 5);
    expect(a.seconds({ ...s, turn: 0 })).toBe(0); // the same dungeon again
    a.add({ ...s, turn: 410 }, 5);
    expect(b.seconds({ ...s, turn: 500, config: { ...s.config, seed: 'OTHER' } })).toBe(0);
  });
});

describe('the play report', () => {
  const gpu = (over: object) => ({ floor: 2, quality: 'low', res: '857×1540', sharp: true, ratio: 1.5, fps: 50, p95Ms: 33, idle: false, foes: 1, ...over });
  const beat = (at: number, over = {}, build = '1.9.1+a') => ({ at, type: 'heartbeat', visibility: 'visible', session: 's', build, gpu: gpu(over) });
  it('puts one device together at any sharpness, counts rough moments in play only, and dates a lost view', () => {
    const rows = [
      ...Array.from({ length: 8 }, (_, i) => beat(1000 + i * 15)),
      beat(1200, { p95Ms: 80 }), beat(1215, { p95Ms: 80, idle: true }), beat(1230, { res: '571×1028', ratio: 1, sharp: false }), beat(1245, {}, 'dev'),
      { at: 1300, type: 'webgl_lost', session: 's' },
    ];
    const { beats, losses } = readBeats(rows);
    expect(new Set(beats.map((b) => b.device))).toEqual(new Set(['571 px wide']));
    expect(beats).toHaveLength(11);
    expect(losses).toEqual([{ at: 1300, device: '571 px wide', build: '1.9.1+a', level: 'low', minute: 5 }]);
    const text = playReport(rows, [{ id: 7, at: 1100, kind: 'play', name: 'Sam', text: 'Fights: too easy', context: { play: { fights: 'easy', drag: null } } }, { id: 8, at: 1100, kind: 'bug', text: 'x' }], 0);
    expect(text).toContain('1 from 1 people');
    expect(text).toContain('fights: easy 1, right 0, hard 0');
    expect(text).toContain('rough 11% of 9');
    expect(text).toContain('view lost 1 times');
    expect(parseLines('{"a":1}\n{"b":')).toEqual([{ a: 1 }]);
  });
});
