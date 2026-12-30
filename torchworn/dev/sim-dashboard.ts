// Development only: reads report files written by scripts/simulate.ts and recomputes every number from their rows with
// the same code the command line uses (src/sim/report.ts). Nothing here is made up: a figure with no rows says so.
import { buildReport, compareRuns, groupRow, runsCsv, type Report, type ReportFile, type RunRow } from '../src/sim/report';
import { getRegionForDepth } from '../src/core/content';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const pct = (x: number) => `${Math.round(x * 100)}%`;
const num = (x: number) => (Number.isInteger(x) ? x.toLocaleString('en') : x.toLocaleString('en', { maximumFractionDigits: 2 }));
/** Fewer runs than this and a rate is only a hint. */
const SMALL = 30;

const files = new Map<string, ReportFile>();
/** Written by `npm run validate:floors -- --out` and `npm run perf -- --json`: shown beside the runs, not mixed with them. */
interface FloorsFile { generator: number | string; date: string; floors: number; seconds: number; fallbacks: number; byRule: Record<string, number>; byWarning: Record<string, number>; failing: { [k: string]: unknown }[] }
interface PerfFile { made: string; yardstickMs: number; busy?: boolean; heapMb: number; rows: Record<string, { ms: { p50: number; p95: number; p99: number }; n: number }> }
const floorFiles = new Map<string, FloorsFile>();
const perfFiles = new Map<string, PerfFile>();
const found = import.meta.glob('./reports/*.json', { query: '?url', import: 'default' }) as Record<string, () => Promise<string>>;
const FILTERS = ['agent', 'class', 'difficulty', 'omen', 'region', 'weapon', 'length', 'start', 'version', 'result'] as const;
type Filter = (typeof FILTERS)[number];
const LABEL: Record<Filter, string> = { agent: 'Agent', class: 'Hero', difficulty: 'Difficulty', omen: 'Omen', region: 'Region reached', weapon: 'Weapon at the end', length: 'Length of the run', start: 'Start', version: 'Rules version + revision', result: 'Result' };
const chosen: Partial<Record<Filter, string>> = {};
let seed = '';
let search = '';

const resultOf = (r: RunRow) => (r.problem ? 'broke a rule' : r.won ? 'won' : r.capped ? 'hit the turn limit' : 'died');
function values(r: RunRow, f: Filter): string[] {
  switch (f) {
    case 'agent': return [r.agent];
    case 'class': return [r.heroClass];
    case 'difficulty': return [`${r.difficulty}${r.ascension ? `+${r.ascension}` : ''}`];
    case 'omen': return r.challenges?.length ? r.challenges : ['none'];
    case 'length': return [`${r.maxDepth ?? 25} floors`];
    case 'start': return [r.setup ? JSON.stringify(r.setup) : r.unlocks && r.unlocks !== 'none' ? `unlocks: ${r.unlocks}` : 'as a new player'];
    case 'region': return [...new Set(r.metrics.floors.map((x) => x.region))];
    case 'weapon': return [r.metrics.gear.weapon ?? 'none'];
    case 'version': return [r.game ?? 'not recorded'];
    case 'result': return [resultOf(r)];
  }
}
const pass = (r: RunRow) => (!seed || r.seed.toLowerCase().includes(seed.toLowerCase())) && FILTERS.every((f) => !chosen[f] || values(r, f).includes(chosen[f]!));

function isReport(x: unknown): x is ReportFile {
  const r = x as ReportFile;
  return !!r && Array.isArray(r.rows) && !!r.head && r.rows.every((y) => !!y.metrics && Array.isArray(y.metrics.floors));
}
async function load(name: string): Promise<ReportFile | null> {
  if (!name) return null;
  if (!files.has(name)) {
    const get = found[name];
    if (!get) return null;
    const res = await fetch(await get());
    const body: unknown = await res.json();
    if (!keep(name, body)) throw new Error(`${name} is not a simulation report`);
  }
  return files.get(name) ?? null;
}

const isFloors = (x: unknown): x is FloorsFile => !!x && Array.isArray((x as FloorsFile).failing) && typeof (x as FloorsFile).floors === 'number';
const isPerf = (x: unknown): x is PerfFile => !!x && typeof (x as PerfFile).yardstickMs === 'number' && !!(x as PerfFile).rows;
/** Any file these pages know; false when it is none of them. */
function keep(name: string, body: unknown): 'runs' | 'other' | false {
  if (isReport(body)) { files.set(name, body); return 'runs'; }
  if (isFloors(body)) { floorFiles.set(name, body); return 'other'; }
  if (isPerf(body)) { perfFiles.set(name, body); return 'other'; }
  return false;
}
function download(name: string, type: string, text: string): void {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const shareRow = (what: string, x: { taken: number; offered: number; share: number; ci: [number, number] }): (string | number)[] => [what, `${x.taken} of ${x.offered}`, x.offered ? pct(x.share) : 'none offered', x.offered ? `${pct(x.ci[0])} to ${pct(x.ci[1])}` : ''];

function table(head: string[], rows: (string | number)[][], none = 'Not measured in these runs.'): string {
  if (!rows.length) return `<p>${none}</p>`;
  return `<div class="scroll" tabindex="0"><table><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${typeof c === 'number' ? num(c) : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const card = (title: string, what: string, body: string) => `<section class="card"><h2>${esc(title)}</h2><p>${esc(what)}</p>${body}</section>`;

interface Line { name: string; color: string; points: { x: number; y: number; tip: string }[] }
const niceTop = (v: number) => { const m = 10 ** Math.floor(Math.log10(Math.max(v, 1e-9))); return [1, 2, 2.5, 5, 10].map((k) => k * m).find((k) => k >= v)!; };
/** Values by floor. One y axis; the second line is the report being compared with. */
function lines(series: Line[], fmt: (y: number) => string, top?: number): string {
  const pts = series.flatMap((s) => s.points);
  if (!pts.length) return '<p>Not measured in these runs.</p>';
  const W = 520, H = 200, L = 44, B = 24, T = 10, R = 8;
  const max = top ?? niceTop(Math.max(...pts.map((p) => p.y), 1e-6));
  const x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x), x0 + 1);
  const X = (x: number) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y: number) => H - B - (Math.min(y, max) / max) * (H - B - T);
  const grid = [0, 0.5, 1].map((k) => `<line x1="${L}" x2="${W - R}" y1="${Y(k * max)}" y2="${Y(k * max)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(k * max) + 4}" text-anchor="end">${esc(fmt(k * max))}</text>`).join('');
  const ticks = [...new Set(pts.map((p) => p.x))].filter((x) => x === x0 || x % 5 === 0).map((x) => `<text x="${X(x)}" y="${H - 6}" text-anchor="middle">${x}</text>`).join('');
  const marks = series.map((s) => `<polyline fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" points="${s.points.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')}"/>`
    + s.points.map((p) => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="${s.color}" stroke="var(--card)" stroke-width="2"/>`).join('')).join('');
  // one hover strip per floor, taller and wider than the marks
  const xs = [...new Set(pts.map((p) => p.x))];
  const w = (W - L - R) / Math.max(1, xs.length);
  const strips = xs.map((x) => `<rect x="${X(x) - w / 2}" y="${T}" width="${w}" height="${H - B - T}" fill="transparent" data-tip="${esc(`Floor ${x}\n${series.flatMap((s) => s.points.filter((p) => p.x === x).map((p) => (series.length > 1 ? `${s.name}: ${p.tip}` : p.tip))).join('\n')}`)}"/>`).join('');
  const key = series.length > 1 ? `<div class="key">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
  return `${key}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="By floor; the same numbers are in the floor table">${grid}${ticks}${marks}${strips}</svg>`;
}
/** A rate with its 95% range, one row per group. */
function ranges(groups: Record<string, { won: number; runs: number; winRate: number; ci: [number, number] }>): string {
  const rows = Object.entries(groups);
  if (!rows.length) return '<p>Not measured in these runs.</p>';
  const W = 520, L = 110, R = 46, h = 24, H = rows.length * h + 22;
  const X = (v: number) => L + v * (W - L - R);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Win rate with its 95% range by group">${[0, 0.5, 1].map((v) => `<line x1="${X(v)}" x2="${X(v)}" y1="0" y2="${H - 18}" stroke="var(--line)"/><text x="${X(v)}" y="${H - 4}" text-anchor="middle">${pct(v)}</text>`).join('')}${rows.map(([k, g], i) => {
    const y = i * h + h / 2;
    return `<text x="${L - 8}" y="${y + 4}" text-anchor="end">${esc(k)}</text><line x1="${X(g.ci[0])}" x2="${X(g.ci[1])}" y1="${y}" y2="${y}" stroke="var(--a)" stroke-width="2" stroke-linecap="round" opacity=".55"/><circle cx="${X(g.winRate)}" cy="${y}" r="4.5" fill="var(--a)" stroke="var(--card)" stroke-width="2"/><rect x="0" y="${i * h}" width="${W}" height="${h}" fill="transparent" data-tip="${esc(`${k}\nwon ${g.won} of ${g.runs} (${pct(g.winRate)})\n95% range ${pct(g.ci[0])} to ${pct(g.ci[1])}`)}"/>`;
  }).join('')}</svg>`;
}

const sameRun = (r: RunRow) => `npm run simulate -- --seed ${r.seed} --agent ${r.agent} --classes ${r.heroClass}${r.difficulty !== 'normal' ? ` --difficulty ${r.difficulty}` : ''}${r.ascension ? ` --ascension ${r.ascension}` : ''}${r.challenges?.length ? ` --challenges ${r.challenges.join(',')}` : ''}${(r.maxDepth ?? 25) !== 25 ? ` --depth ${r.maxDepth}` : ''}${r.unlocks && r.unlocks !== 'none' ? ` --unlocks ${r.unlocks}` : ''}${r.tuning ? ` --tune ${Object.entries(r.tuning).map(([k, v]) => `${k}=${v}`).join(',')}` : ''} --trace`;

function draw(file: ReportFile | null, other: ReportFile | null, name: string, otherName: string): void {
  if (!file) { $('out').innerHTML = `<p class="note">No report is open. Write one with <code>npm run simulate -- --runs 100 --agent all --dashboard</code>, or open a file above.</p>${others()}`; return; }
  const rows = file.rows.filter(pass);
  const back = other?.rows.filter(pass) ?? [];
  const h = file.head;
  const notes: string[] = [];
  if (!h.complete || file.rows.length < h.planned) notes.push(`<div class="note bad">Incomplete: ${file.rows.length} of ${h.planned} planned runs finished. Slow runs are the ones most likely missing, so rates here lean towards short runs.</div>`);
  if (!rows.length) { $('out').innerHTML = `${notes.join('')}<div class="note">No run matches these filters.</div>${others()}`; return; }
  const r: Report = buildReport(rows);
  const o = back.length ? buildReport(back) : null;
  if (rows.length < SMALL) notes.push(`<div class="note">Small sample: ${rows.length} runs. Read the ranges, not the rates.</div>`);
  if (r.total.capped) notes.push(`<div class="note">${r.total.capped} of ${rows.length} runs stopped at the turn limit with the hero alive. They count as not won, so the win rate is a lower bound.</div>`);
  if (rows.some((x) => x.tuning)) notes.push('<div class="note">Some of these runs used changed tuning. They do not describe the shipped game.</div>');
  if (new Set(rows.map((x) => x.game)).size > 1) notes.push('<div class="note">These runs come from more than one version of the game.</div>');
  const by = (f: (x: Report['floors'][number]) => number, tip: (x: Report['floors'][number]) => string): Line[] => [
    { name, color: 'var(--a)', points: r.floors.filter((x) => x.depth <= 25).map((x) => ({ x: x.depth, y: f(x), tip: tip(x) })) },
    ...(o ? [{ name: otherName, color: 'var(--b)', points: o.floors.filter((x) => x.depth <= 25).map((x) => ({ x: x.depth, y: f(x), tip: tip(x) })) }] : []),
  ];
  const t = r.total;
  const cmp = other ? compareRuns(back, rows) : null;
  const broken = rows.filter((x) => x.problem);
  $('out').innerHTML = `
  <p>Made ${esc(h.made.slice(0, 16).replace('T', ' '))} from game ${esc(h.game)}, tuning ${esc(h.tuningVersion)}, harness ${h.harness}. Command: <code>${esc(h.command)}</code></p>${notes.join('')}
  <div class="row"><button type="button" id="csv">Save these ${num(rows.length)} runs as CSV</button><button type="button" id="json">Save as a report (JSON)</button><button type="button" id="history">Compare every report</button></div><div id="past"></div>
  <div class="tiles">${([['Runs', num(t.runs), `${num(rows.reduce((a, x) => a + x.turns, 0))} turns`], ['Won', pct(t.winRate), `95% range ${pct(t.ci[0])} to ${pct(t.ci[1])}`], ['Median deepest floor', num(t.medianDeepest), `${num(t.medianTurns)} turns, median run`], ['Runs that broke a rule', num(t.problems), Object.entries(r.problems).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'], ['Turn time, 99th percentile', `${num(r.speed.turnP99)} ms`, `median ${num(r.speed.turnP50)}, worst ${num(r.speed.worstTurn)}`]] as const).map(([a, b, c]) => `<div class="card tile"><span>${a}</span><b>${b}</b><span>${esc(c)}</span></div>`).join('')}</div>
  ${cmp ? card(`Against ${otherName}`, `${cmp.pairs} runs share a seed, agent and hero${cmp.unpaired ? `; ${cmp.unpaired} have no partner and are left out` : ''}. ${cmp.verdict}.`, table(['Measure', 'Before', 'After', 'Change', '95% range of the change'], [['Runs won', cmp.wins.before, cmp.wins.after, cmp.wins.after - cmp.wins.before, `sign test p = ${cmp.wins.p}`], ...Object.entries(cmp.means).map(([k, m]) => [k.replace(/([A-Z])/g, ' $1').toLowerCase(), m.before, m.after, m.change, `± ${m.plusMinus}`])])) : ''}
  ${broken.length ? card('Broken rules', 'Each can be replayed from its bundle.', `<label>Search<input id="search" type="search" value="${esc(search)}" placeholder="seed, agent, kind or words"></label><div id="broken"></div><p><a href="./replay.html">Open the replay page</a> to watch one.</p>`) : ''}
  <div class="grid">
  ${card('Runs that reach each floor', 'Share of all runs.', lines(by((x) => x.reach, (x) => `${pct(x.reach)} (${x.arrived} runs)`), pct, 1))}
  ${card('Deaths on each floor', 'Share of the runs that got there.', lines(by((x) => x.deathRate, (x) => `${pct(x.deathRate)}: ${x.died} of ${x.arrived}, 95% range ${pct(x.ci[0])} to ${pct(x.ci[1])}`), pct))}
  ${card('Damage taken on each floor', 'Median run.', lines(by((x) => x.medianDamage, (x) => `${num(x.medianDamage)} (one run in ten takes ${num(x.p90Damage)})`), num))}
  ${card('Sanity on each floor', 'Mean while there, out of 100.', lines(by((x) => x.meanSanity, (x) => num(x.meanSanity)), num, 100))}
  ${card('Wins by agent', 'Dot: share won. Line: 95% range.', ranges(r.byAgent))}
  ${card('Wins by hero', 'Dot: share won. Line: 95% range.', ranges(r.byClass))}
  </div><div class="grid">
  ${card('What ended runs', 'Deaths by cause.', table(['Cause', 'Runs'], Object.entries(r.causes), 'No run died.'))}
  ${card('Guardians', 'Fights, by guardian. "Dark" is a torch that was out, "frayed" a mind under 40.', table(['Guardian', 'Fights', 'Lost', '95% range', 'Turns', 'Turns, slow tenth', 'Healing', 'Its blows that land', 'Dark (lost)', 'Frayed (lost)'], Object.entries(r.bosses).map(([k, b]) => [k, b.bouts, b.lost, `${pct(b.ci[0])} to ${pct(b.ci[1])}`, b.medianTurns, b.p90Turns, b.medianHealing, pct(b.marksHitRate), `${b.dark} (${b.darkLost})`, `${b.lowSanity} (${b.lowSanityLost})`]), 'No run met a guardian.'))}
  ${card('Foes', 'Most damage first. Deadliness: heroes killed per meeting.', table(['Foe', 'Met', 'Killed', 'Damage per meeting', 'Hit rate', 'Heroes killed', 'Deadliness'], Object.entries(r.foes).map(([k, f]) => { const x = f as unknown as Record<string, number>; return [k, x.met, pct(x.killShare), x.damagePerMeeting, pct(x.hitRate), x.kills, pct(x.deadliness)]; })))}
  ${card('Weapons', 'Different on purpose. Look for one nobody can use, or one that beats the rest everywhere.', table(['Weapon', 'Runs', 'Swings', 'Hit rate', 'Crits', 'Damage per turn'], Object.entries(r.weapons).map(([k, w]) => { const x = w as unknown as Record<string, number>; return [k, x.runs, x.swings, pct(x.hitRate), pct(x.critRate), x.damagePerTurn]; })))}
  ${card('Light and mind', `Share of turns. Put out on purpose ${pct(r.dark.dousedShare ?? 0)}. No oil left ${pct(r.dark.torchOutShare)}, relit ${r.dark.recoveries} of ${r.dark.torchOuts} times. Median lowest sanity ${r.dark.medianLowest}; ${r.dark.runsBelow40} runs went under 40.`, table(['State', 'Share of turns'], [...Object.entries(r.dark.bands).map(([k, v]) => [`light: ${k}`, pct(v)]), ...Object.entries(r.dark.states).map(([k, v]) => [`mind: ${k}`, pct(v)]), ['hungry', pct(r.dark.hungryShare)], ['starving', pct(r.dark.starvingShare)]]) + table(['The Hollow', 'Times'], Object.entries(r.dark.hollow)))}
  ${r.fights?.room ? card('What the place offered', `Share of fights, by region. A set-up is a keg or a drop. ${r.fights.ownFireDeaths} heroes died of their own keg, fire or gas.`, table(['Region', 'Fights', 'Set-up near', 'Ready', 'Used', 'Door ready', 'Used'], Object.entries(r.fights.room).map(([k, a]) => [k, a.fights, pct(a.near.setup), pct(a.ready.setup), pct(a.used.setup), pct(a.ready.door), pct(a.used.door)]))) : ''}
  ${card('Gold and trade', 'Mean per run unless it says otherwise.', table(['Measure', 'Value'], [['Gold found', r.economy.foundPerRun], ['Gold spent', r.economy.spentPerRun], ['From sales', r.economy.soldPerRun], ['Left at the end, median', r.economy.leftMedian], ['Left at the end, top tenth', r.economy.leftP90], ['Merchants met', r.economy.merchantsPerRun], ['Things bought', r.economy.buysPerRun], ['Services', r.economy.servicesPerRun], ['Turns with a full pack', pct(r.economy.packFullShare)], ...Object.entries(r.economy.merchants).map(([k, v]) => [`met: ${k} (all runs)`, v] as [string, number])]))}
  ${r.choices ? card('Choices taken', `Out of what each run came across, over ${r.choices.runs} runs.`, table(['Choice', 'Taken', 'Share', '95% range'], [shareRow('Champions’ rooms entered', r.choices.sealsOpened), shareRow('Won, of those entered', r.choices.sealsWon), shareRow('Altars used', r.choices.altarsUsed), shareRow('Quests paid', r.choices.questsPaid), shareRow('Hidden doors found', r.choices.hiddenDoorsFound), shareRow('Locked doors opened', r.choices.lockedDoorsOpened), shareRow('Runs that wore cursed gear', r.choices.runsWithCursedGear)])) : ''}
  ${r.atDeath ? card('What dead heroes had left', `${r.atDeath.runs} deaths. Median gold in hand ${num(r.atDeath.medianGold)}.`, table(['At death', 'Deaths', 'Share', '95% range'], [shareRow('Torch out', r.atDeath.torchOut), shareRow('Sanity under 40', r.atDeath.sanityUnder40), shareRow('Healing still in the pack', r.atDeath.healingLeft), shareRow('No food', r.atDeath.noFood), shareRow('No oil', r.atDeath.noOil), shareRow('Three or more foes hunting', r.atDeath.outnumbered)])) : ''}
  ${card('Runs by last weapon', 'An association, not a cause: heroes who live longer find better gear.', table(['Weapon', 'Runs', 'Won', '95% range', 'Median floor'], (Object.entries(r.finalGear) as [string, Report['total']][]).map(([k, g]) => [k, g.runs, g.won, `${pct(g.ci[0])} to ${pct(g.ci[1])}`, g.medianDeepest])))}
  ${card('Gear worn', 'Turns with each piece on, over all runs.', table(['Piece', 'Turns'], Object.entries(r.worn), 'Not measured in this report.'))}
  ${card('Speed of these runs', `${num(r.speed.turnsPerSecond)} turns a second in each worker. Only compare figures from the same machine.`, table(['Measure', 'Value'], [['Median turn, ms', r.speed.turnP50], ['95th percentile turn, ms', r.speed.turnP95], ['99th percentile turn, ms', r.speed.turnP99], ['Worst turn, ms', r.speed.worstTurn], ['Median run, s', r.speed.medianRunMs / 1000], ...(r.size.maxSaveKb ? [['Median save at the end, kB', r.size.medianSaveKb], ['Largest save, kB', r.size.maxSaveKb]] as [string, number][] : [])]))}
  ${card('Endings', 'Runs that finished.', table(['Ending', 'Runs'], Object.entries(r.endings), 'No run finished.'))}
  ${card('What deeds add up to', 'Finished runs, by test player: the end that giving the Crown back would have had.', table(['Player', 'Runs', 'Flame', 'Dark', 'Rest', 'Leans to'], Object.entries(r.leanings ?? {}).map(([k, l]) => [k, l.wins, l.flame, l.dark, l.rest, Object.entries(l.to).map(([a, n]) => `${a} ${n}`).join(', ')]), 'Not measured.'))}
  ${card('Floors in numbers', 'The charts above, as a table.', table(['Floor', 'Region', 'Runs', 'Died', 'Median turns', 'Median damage', 'Mean healing', 'Gold', 'Kills', 'In the dark', 'Sanity', 'Pack full'], r.floors.map((f) => [`${f.depth}`, f.region, f.arrived, f.died, f.medianTurns, f.medianDamage, f.meanHeal, f.meanGold, f.meanKills, pct(f.darkShare), f.meanSanity, pct(f.packFullShare)])))}
  </div>
  ${card('Runs', `${rows.length > 200 ? `The first 200 of ${rows.length}.` : `${rows.length} runs.`} Choose one for its floors and the command that repeats it.`, `<div class="scroll" tabindex="0"><table id="runs"><thead><tr><th>Seed</th><th class="l">Agent</th><th class="l">Hero</th><th class="l">Result</th><th>Deepest</th><th>Turns</th><th class="l">Cause</th></tr></thead><tbody>${rows.slice(0, 200).map((x, i) => `<tr class="pick" tabindex="0" data-i="${i}"><td>${esc(x.seed)}</td><td class="l">${esc(x.agent)}</td><td class="l">${esc(x.heroClass)}</td><td class="l">${resultOf(x)}</td><td>${x.deepest}</td><td>${num(x.turns)}</td><td class="l">${esc(x.cause ?? '')}</td></tr>`).join('')}</tbody></table></div><div id="run"></div>`)}${others()}`;
  const drawBroken = () => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = broken.filter((x) => { const text = [x.seed, x.agent, x.heroClass, x.problem!.kind, x.problem!.detail, `floor ${x.problem!.depth}`, ...(x.challenges ?? [])].join(' ').toLowerCase(); return words.every((w) => text.includes(w)); });
    $('broken').innerHTML = `<p>${hit.length} of ${broken.length}</p><div class="scroll" tabindex="0"><table><thead><tr><th>Seed</th><th class="l">Agent</th><th class="l">Kind</th><th>Floor</th><th>Turn</th><th class="l">What happened</th><th class="l">Bundle</th></tr></thead><tbody>${hit.map((x) => `<tr><td>${esc(x.seed)}</td><td class="l">${esc(x.agent)}</td><td class="l">${esc(x.problem!.kind)}</td><td>${x.problem!.depth}</td><td>${x.problem!.turn}</td><td class="wrap">${esc(x.problem!.detail)}</td><td class="wrap">${x.problem!.bundle ? `<code>${esc(x.problem!.bundle)}</code> ${x.problem!.reproduces === true ? '(replays the same)' : x.problem!.reproduces === false ? '(replay differs)' : ''}` : 'not kept'}</td></tr>`).join('')}</tbody></table></div>`;
  };
  if (broken.length) { drawBroken(); $('search').addEventListener('input', (e) => { search = (e.target as HTMLInputElement).value; drawBroken(); }); }
  $('csv').addEventListener('click', () => download(`${name}-filtered.csv`, 'text/csv', runsCsv(rows)));
  $('json').addEventListener('click', () => download(`${name}-filtered.json`, 'application/json', JSON.stringify({ head: { ...h, planned: rows.length, command: `${h.command} (filtered in the dashboard)` }, report: r, rows } satisfies ReportFile)));
  $('history').addEventListener('click', () => void drawHistory());
  const show = (el: Element | null) => {
    const x = rows[Number((el?.closest('[data-i]') as HTMLElement | null)?.dataset.i ?? NaN)];
    if (!x) return;
    $('run').innerHTML = `<p>Repeat it on the same version: <code>${esc(sameRun(x))}</code></p>${table(['Floor', 'Region', 'Turns', 'Kills', 'Damage', 'Healing', 'Gold', 'In the dark', 'Sanity', 'Health left'], x.metrics.floors.map((f) => [`${f.depth}`, f.region, f.turns, f.kills, f.damage, f.healing, f.gold, f.dark, Math.round(f.sanity), f.died ? 'died' : pct(f.hpPct)]))}`;
  };
  $('runs').addEventListener('click', (e) => show(e.target as Element));
  $('runs').addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') show(e.target as Element); });
}

/** Floor checks and speed measurements that are open, or in the reports folder. */
function others(): string {
  const floors = [...floorFiles].map(([n, f]) => card(`Floors checked: ${short(n)}`, `${num(f.floors)} floors from generator ${f.generator}, ${esc(String(f.date).slice(0, 10))}. ${f.failing.length} broke a rule; ${f.fallbacks} used the fallback layout.`,
    table(['Rule or warning', 'Floors'], [...Object.entries(f.byRule).map(([k, v]) => [k, v]), ...Object.entries(f.byWarning).map(([k, v]) => [`warning: ${k}`, v])] as [string, number][], 'No rule broken and no warning.')
    + (f.failing.length ? `<div class="scroll" tabindex="0">${f.failing.slice(0, 50).map((x) => `<p><code>${esc(JSON.stringify(x))}</code></p>`).join('')}</div>` : '')));
  const perf = [...perfFiles].map(([n, f]) => card(`Speed of the rules: ${short(n)}`, `Made ${esc(f.made)}, yardstick ${f.yardstickMs} ms${f.busy ? '. The machine was busy: only the medians mean anything' : ''}.`,
    table(['Work', 'Median, ms', '95th percentile', '99th percentile', 'Samples'], Object.entries(f.rows).map(([k, x]) => [k, x.ms.p50, x.ms.p95, x.ms.p99, x.n]))));
  return floors.length + perf.length ? `<div class="grid">${floors.join('')}${perf.join('')}</div>` : '';
}

/** Every report there is, oldest first, under the filters now chosen. */
async function drawHistory(): Promise<void> {
  $('past').innerHTML = '<p>Reading the reports…</p>';
  const all: [string, ReportFile][] = [];
  for (const n of new Set([...files.keys(), ...Object.keys(found)])) { const f = await load(n).catch(() => null); if (f) all.push([n, f]); }
  all.sort(([, a], [, b]) => a.head.made.localeCompare(b.head.made));
  const seen = all.flatMap(([n, f]) => { const rows = f.rows.filter(pass); return rows.length ? [{ n: short(n), f, g: groupRow(rows), r: buildReport(rows) }] : []; });
  $('past').innerHTML = card('Every report, oldest first', 'Under the filters chosen above. Batches differ in agents, seeds and length: a line that moves may be the batch and not the game. "Compare with" pairs the same seeds and is the sound comparison.',
    `<div style="max-width:640px">${ranges(Object.fromEntries(seen.map((x, i) => [`${i + 1}. ${x.f.head.made.slice(5, 16).replace('T', ' ')}`, x.g])))}</div>`
    + table(['Report', 'Rules + revision', 'Tuning', 'Runs', 'Won', '95% range', 'Median floor', 'Broke a rule', 'At turn limit', 'Median turn, ms'], seen.map((x, i) => [`${i + 1}. ${x.n}`, x.f.head.game, x.f.head.tuningVersion, x.g.runs, pct(x.g.winRate), `${pct(x.g.ci[0])} to ${pct(x.g.ci[1])}`, x.g.medianDeepest, x.g.problems, x.g.capped, x.r.speed.turnP50])));
}

function drawFilters(rows: readonly RunRow[]): void {
  const box = $('filters');
  box.innerHTML = `<label>Seed<input id="seed" type="search" value="${esc(seed)}" placeholder="part of a seed"></label>${FILTERS.map((f) => {
    let all = [...new Set(rows.flatMap((r) => values(r, f)))].sort();
    if (f === 'region') all = [...new Set([1, 6, 11, 16, 21].map((d) => getRegionForDepth(d) as string))].filter((x) => all.includes(x));
    if (chosen[f] && !all.includes(chosen[f]!)) delete chosen[f];
    return `<label>${LABEL[f]}<select data-f="${f}"><option value="">All</option>${all.map((v) => `<option${chosen[f] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
  }).join('')}<button type="button" id="clear">Clear filters</button>`;
  $('seed').addEventListener('input', (e) => { seed = (e.target as HTMLInputElement).value; void refresh(false); });
  box.querySelectorAll('select').forEach((s) => s.addEventListener('change', () => { chosen[s.dataset.f as Filter] = s.value || undefined; void refresh(false); }));
  $('clear').addEventListener('click', () => { seed = ''; for (const f of FILTERS) delete chosen[f]; void refresh(true); });
}
/** In the reports folder, files named floors-… and perf-… are not reports of runs. */
const aside = (n: string) => /(^|\/)(floors|perf)-[^/]*$/.test(n);
const short = (n: string) => n.replace(/^.*\//, '').replace(/\.json$/, '');
async function refresh(filters = true): Promise<void> {
  try {
    const a = $<HTMLSelectElement>('report').value, b = $<HTMLSelectElement>('against').value;
    const [file, other] = await Promise.all([load(a), load(b === a ? '' : b)]);
    if (filters) drawFilters(file?.rows ?? []);
    draw(file, other, short(a), short(b));
  } catch (e) {
    $('out').innerHTML = `<div class="note bad">${esc((e as Error).message)}</div>`;
  }
}
function drawPickers(pick?: string): void {
  const names = [...new Set([...files.keys(), ...Object.keys(found)])].filter((n) => !aside(n)).sort().reverse();
  for (const [id, none] of [['report', 'No reports yet'], ['against', 'Nothing']] as const) {
    const s = $<HTMLSelectElement>(id), was = id === 'report' && pick ? pick : s.value;
    s.innerHTML = `${id === 'against' || !names.length ? `<option value="">${none}</option>` : ''}${names.map((n) => `<option value="${esc(n)}"${n === was ? ' selected' : ''}>${esc(short(n))}</option>`).join('')}`;
  }
}
$('report').addEventListener('change', () => void refresh());
$('against').addEventListener('change', () => void refresh(false));
$<HTMLInputElement>('file').addEventListener('change', async (e) => {
  let last: string | undefined;
  for (const f of (e.target as HTMLInputElement).files ?? []) {
    try {
      const body: unknown = JSON.parse(await f.text());
      const kind = keep(f.name, body);
      if (!kind) throw new Error('not a report of runs, floors or speed');
      if (kind === 'runs') last = f.name;
    } catch (err) {
      $('out').innerHTML = `<div class="note bad">${esc(f.name)}: ${esc((err as Error).message)}</div>`;
      return;
    }
  }
  drawPickers(last);
  void refresh();
});
const tip = $('tip');
document.addEventListener('pointermove', (e) => {
  const t = (e.target as Element).closest?.('[data-tip]') as HTMLElement | SVGElement | null;
  tip.hidden = !t;
  if (!t) return;
  tip.textContent = t.dataset.tip!;
  tip.style.left = `${Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)}px`;
  tip.style.top = `${Math.min(e.clientY + 14, innerHeight - tip.offsetHeight - 8)}px`;
});
drawPickers();
void Promise.all(Object.keys(found).filter(aside).map((n) => load(n).catch(() => null))).then(() => refresh());
