// Development only: plays a simulation bundle back through the real rules, drawn by the real renderer, one command at a time.
import { DungeonRenderer } from '../src/render/scene';
import { openReplay, stateHash, type SimBundle } from '../src/sim/simHarness';
import type { GameEngine } from '../src/core/engine';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const found = import.meta.glob('./reports/bundles/*.json', { query: '?url', import: 'default' }) as Record<string, () => Promise<string>>;
/** Going back or far ahead replays from the start; the drawing is only refreshed at the end of it. */
let bundle: SimBundle | null = null;
let run: ReturnType<typeof openReplay> | null = null;
let view: DungeonRenderer | null = null;
let last = '';
let timer = 0;

const speak = (a: { m: string; a: unknown[] }, r: unknown) => `${a.m}(${a.a.map((x) => JSON.stringify(x)).join(', ')})${r === false ? '  refused' : r instanceof Error ? `  threw: ${r.message}` : ''}`;

function mount(eng: GameEngine): void {
  view?.dispose();
  $('view').replaceChildren();
  view = new DungeonRenderer($('view'), eng, { onTileClick: () => {}, onTileHover: () => {} });
  view.setGraphicsQuality('low', {});
  view.rig.recenter(true);
}
function show(): void {
  if (!run || !bundle) return;
  const s = run.engine.state, h = s.hero;
  $<HTMLInputElement>('at').value = String(run.applied);
  const done = run.applied >= run.actions.length;
  $('state').textContent = `command ${run.applied} of ${run.actions.length}   turn ${s.turn}   floor ${s.currentDepth}\nhealth ${h.hp}/${h.maxHp}   oil ${Math.round(h.torchFuel ?? 0)}   sanity ${Math.round(h.sanity ?? 100)}   gold ${h.gold}   at ${h.x},${h.y}\n${last}`
    + (run.strayed ? `\nThis replay left the recording at step ${run.strayed.step}, turn ${run.strayed.turn}: it was made by a different version.` : '')
    + (done ? `\n${stateHash(run.engine) === bundle.hash ? 'The end matches the recording exactly.' : 'The end does not match the recording.'}` : '');
  $('log').textContent = s.log.slice(-10).map((l) => l.text).join('\n');
  for (const id of ['step', 'end', 'play']) $<HTMLButtonElement>(id).disabled = done;
  $<HTMLButtonElement>('back').disabled = run.applied === 0;
}
function step(): boolean {
  const r = run?.next();
  if (!r) return false;
  last = speak(r.action, r.result);
  view?.poke();
  show();
  return true;
}
/** Put the replay at a command, from the start when that is behind. */
function seek(to: number): void {
  if (!bundle) return;
  stop();
  if (!run || to < run.applied) { run?.close(); run = openReplay(bundle); }
  while (run.applied < to) { const r = run.next(); if (!r) break; last = speak(r.action, r.result); }
  mount(run.engine);
  show();
}
function stop(): void { clearInterval(timer); timer = 0; $('play').textContent = 'Play'; }
function open(b: SimBundle): void {
  if (!b?.engineConfig || !Array.isArray(b.actions)) throw new Error('This file is not a simulation bundle.');
  stop();
  run?.close();
  run = null;
  bundle = b;
  last = '';
  $('why').textContent = `${b.reason.kind} on floor ${b.reason.depth}, turn ${b.reason.turn}: ${b.reason.detail}`;
  $<HTMLInputElement>('at').max = String(b.actions.filter((a) => a.m !== 'confirmDangers').length);
  seek(0);
  (window as unknown as { __replay?: unknown }).__replay = { engine: () => run?.engine, renderer: () => view, seek, step };
}
const fail = (e: unknown) => { $('why').textContent = (e as Error).message; };
const names = Object.keys(found).sort();
$('pick').innerHTML = `<option value="">${names.length ? 'Choose one' : 'None kept'}</option>`;
for (const n of names) $('pick').append(new Option(n.replace(/^.*\//, '').replace('.json', ''), n));
$('pick').addEventListener('change', async (e) => { const n = (e.target as HTMLSelectElement).value; if (n) try { open(await (await fetch(await found[n]())).json()); } catch (err) { fail(err); } });
$('file').addEventListener('change', async (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) try { open(JSON.parse(await f.text())); } catch (err) { fail(err); } });
$('at').addEventListener('change', (e) => seek(Number((e.target as HTMLInputElement).value)));
$('step').addEventListener('click', () => { stop(); step(); });
$('back').addEventListener('click', () => run && seek(run.applied - 1));
$('end').addEventListener('click', () => run && seek(Math.max(0, run.actions.length - 1)));
$('play').addEventListener('click', () => {
  if (timer) { stop(); return; }
  $('play').textContent = 'Pause';
  timer = window.setInterval(() => { if (!step()) stop(); }, Number($<HTMLSelectElement>('speed').value));
});
$('lit').addEventListener('change', (e) => { if (!run) return; if ((e.target as HTMLInputElement).checked) { for (const t of run.engine.getFloor().tiles) t.explored = true; mount(run.engine); } else seek(run.applied); });
