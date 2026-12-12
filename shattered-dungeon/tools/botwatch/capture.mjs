#!/usr/bin/env node
/**
 * Bot watch: spectate an all-bot Torchworn co-op match in headless Chromium and screenshot it.
 *
 * The co-op server (port 8001) plays the bots; this script joins the room as a spectator through the Vite dev
 * page (port 5173, a debug host), so the frames show the real client: 3D view, HUD, log, minimap.
 *
 *   node tools/botwatch/capture.mjs                      # 3 s interval, 10 minutes, 2 bots
 *   node tools/botwatch/capture.mjs --interval 2 --minutes 30 --roster warrior,mage,rogue --runs 3
 *   node tools/botwatch/capture.mjs --frames 50 --seed DEMO-7 --events      # + extra frames on floor/death/combat
 *
 * Writes frames, session.json (frame metadata), and events.jsonl (client diagnostics and match snapshots).
 * Review them with: python3 tools/botwatch/review.py   → http://localhost:5180
 *
 * Needs: vite dev server on 5173 (started here when it is down), co-op server on 8001, playwright-core in ../tests/node_modules.
 * The host has one CPU core: SwiftShader WebGL is heavy, so keep the interval ≥ 2 s and stop it when done.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const require = createRequire(path.join(REPO, 'tests/package.json'));
const { chromium } = require('playwright-core');

const HELP = `Usage: node tools/botwatch/capture.mjs [options]
  --url <base>        dev page (default http://localhost:5173)
  --interval <s>      seconds between frames (default 3)
  --minutes <m>       stop after this long (default 10)
  --frames <n>        stop after this many frames (default: no limit)
  --runs <n>          start a new match when one ends, up to n matches (default 1)
  --roster <classes>  bot hero classes, comma separated (default warrior,cleric)
                      classes: warrior, mage, rogue, huntress, duelist, cleric
  --seed <seed>       dungeon seed (default random per run)
  --mode <mode>       competitive mode (crucible, race, hunt, relic, flame…), default co-op
  --size <WxH>        viewport (default 960x600)
  --format jpg|png    image format (default jpg, quality 85)
  --events            also grab a frame on floor change, hero death, combat start, match end
  --hide-hud          hide the HUD overlays (scene only)
  --out <dir>         captures root (default tools/botwatch/captures)
  --name <label>      session folder label (default timestamp)
  --id <id>           exact session folder name (used by the review page's ▶ New bot run)`;

function parseArgs(argv) {
  const o = {
    url: 'http://localhost:5173', interval: 3, minutes: 10, frames: Infinity, runs: 1, roster: 'warrior,cleric',
    seed: '', mode: '', size: '960x600', format: 'jpg', events: false, hideHud: false,
    out: path.join(HERE, 'captures'), name: '', id: '',
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => { const v = argv[++i]; if (v === undefined) throw new Error(`${a} needs a value`); return v; };
    switch (a) {
      case '--url': o.url = next().replace(/\/$/, ''); break;
      case '--interval': o.interval = Math.max(0.5, Number(next())); break;
      case '--minutes': o.minutes = Number(next()); break;
      case '--frames': o.frames = Number(next()); break;
      case '--runs': o.runs = Math.max(1, Number(next())); break;
      case '--roster': o.roster = next(); break;
      case '--seed': o.seed = next(); break;
      case '--mode': o.mode = next(); break;
      case '--size': o.size = next(); break;
      case '--format': o.format = next() === 'png' ? 'png' : 'jpg'; break;
      case '--events': o.events = true; break;
      case '--hide-hud': o.hideHud = true; break;
      case '--out': o.out = path.resolve(next()); break;
      case '--name': o.name = next().replace(/[^\w.-]/g, '_'); break;
      case '--id': o.id = next().replace(/[^\w.-]/g, '_'); break;
      case '-h': case '--help': console.log(HELP); process.exit(0);
      default: throw new Error(`unknown option ${a}\n\n${HELP}`);
    }
  }
  const [w, h] = o.size.split('x').map(Number);
  if (!w || !h) throw new Error('--size must look like 960x600');
  o.width = w; o.height = h;
  return o;
}

const opts = parseArgs(process.argv.slice(2));
const pad = (n) => String(n).padStart(2, '0');
const d0 = new Date();
const stamp = `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}_${pad(d0.getHours())}${pad(d0.getMinutes())}${pad(d0.getSeconds())}`;
const sessionId = opts.id || (opts.name ? `${stamp}_${opts.name}` : stamp);
console.log(`session ${sessionId}`);
const dir = path.join(opts.out, sessionId);
fs.mkdirSync(dir, { recursive: true });
const logEvent = (type, details = {}) => {
  fs.appendFileSync(path.join(dir, 'events.jsonl'), JSON.stringify({ at: new Date().toISOString(), type, ...details }) + '\n');
};
logEvent('session_start', { sessionId, options: opts });

const session = {
  id: sessionId,
  startedAt: new Date().toISOString(),
  options: { ...opts, frames: Number.isFinite(opts.frames) ? opts.frames : null, out: undefined },
  runs: [],
  frames: [],
};
const saveSession = () => {
  const tmp = path.join(dir, 'session.json.tmp');
  fs.writeFileSync(tmp, JSON.stringify(session, null, 1));
  fs.renameSync(tmp, path.join(dir, 'session.json'));
};
saveSession();

const roomCode = () => 'BW' + Math.random().toString(36).slice(2, 8).toUpperCase();
function matchUrl(run) {
  const roster = opts.roster.split(',').map((c, i) => `bot:b${i + 1}:${c.trim()}`).join(',');
  const q = new URLSearchParams({ room: run.room, me: 'watcher', roster, seed: run.seed });
  if (opts.mode) q.set('mode', opts.mode);
  return `${opts.url}/?${q}`;
}

/** Snapshot of the spectator's copy of the match, for the review page. */
function readState() {
  const c = window.__spdCoop;
  if (!c?.state) return null;
  const st = c.state;
  const heroes = (st.heroOrder ?? Object.keys(st.heroes)).map((id) => st.heroes[id]).filter(Boolean).map((h) => ({
    id: h.playerId, name: h.playerName, cls: h.heroClass, hp: h.hp, maxHp: h.maxHp, level: h.level,
    alive: !h.dead && !h.downed && !h.eliminated, x: h.x, y: h.y,
  }));
  return {
    depth: st.currentDepth,
    turn: st.time ?? st.turnId,
    turnMode: st.turnMode,
    status: st.status,
    cause: st.causeOfDeath ?? null,
    heroes,
    log: (st.log ?? []).slice(-6).map((l) => ({ text: l.text, tone: l.tone })),
  };
}

/**
 * The dev page must answer before a run can join. When it is a local Vite port and nothing listens there, start
 * Vite (niced, detached, left running so the next run is quick) and wait for it; a cold start on this one-core host
 * can take a minute or two. Log: data/botwatch-vite.log.
 */
async function pageUp(url) {
  try {
    await fetch(url, { signal: AbortSignal.timeout(5000) });
    return true;
  } catch {
    return false;
  }
}
async function ensureDevPage() {
  if (await pageUp(opts.url)) return;
  const u = new URL(opts.url);
  if (!/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) return;
  const port = u.port || '80';
  const { spawn } = await import('node:child_process');
  fs.mkdirSync(path.join(REPO, 'data'), { recursive: true });
  const logFd = fs.openSync(path.join(REPO, 'data/botwatch-vite.log'), 'a');
  console.log(`dev page ${opts.url} is down: starting Vite on ${port} (log data/botwatch-vite.log)…`);
  const vite = spawn('nice', ['-n', '5', path.join(REPO, 'shattered-dungeon/node_modules/.bin/vite'), '--port', port,
    '--strictPort', '--host', '127.0.0.1'], {
    cwd: path.join(REPO, 'shattered-dungeon'), detached: true, stdio: ['ignore', logFd, logFd],
  });
  vite.unref();
  let exited = null;
  vite.on('exit', (code) => { exited = code; });
  const until = Date.now() + 240_000;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 2000));
    if (exited !== null) throw new Error(`Vite exited (code ${exited}): see data/botwatch-vite.log`);
    if (await pageUp(opts.url)) {
      console.log('Vite is up.');
      return;
    }
  }
  throw new Error(`Vite did not answer on ${opts.url} within 4 minutes: see data/botwatch-vite.log`);
}
try {
  await ensureDevPage();
} catch (e) {
  logEvent('startup_error', { error: e.stack ?? String(e) });
  session.error = String(e.message ?? e);
  session.endedAt = new Date().toISOString();
  saveSession();
  console.log(session.error);
  process.exit(1);
}

let browser;
try {
browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium',
  handleSIGINT: false, handleSIGTERM: false,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'],
});
} catch (e) {
  logEvent('startup_error', { error: e.stack ?? String(e) });
  session.error = String(e.message ?? e);
  session.endedAt = new Date().toISOString();
  saveSession();
  throw e;
}
browser.on('disconnected', () => logEvent('browser_disconnected'));

let stopping = false;
const stop = () => { if (!stopping) { stopping = true; console.log('\nstopping…'); } };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

const deadline = Date.now() + opts.minutes * 60_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = () => stopping || Date.now() >= deadline || session.frames.length >= opts.frames;

/**
 * Screenshot through CDP rather than page.screenshot: Playwright waits for a fresh stable frame, which under
 * SwiftShader on one core can pass its 30 s timeout. A frame that still can't be taken is skipped, not fatal.
 */
async function shoot(cdp, file) {
  const shot = cdp.send('Page.captureScreenshot', {
    format: opts.format === 'png' ? 'png' : 'jpeg',
    ...(opts.format === 'png' ? {} : { quality: 85 }),
    optimizeForSpeed: true,
  });
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('screenshot took over 90 s')), 90_000); });
  let res;
  try { res = await Promise.race([shot, timeout]); } finally { clearTimeout(timer); }
  fs.writeFileSync(path.join(dir, file), Buffer.from(res.data, 'base64'));
}

let skipped = 0;
async function grab(page, cdp, run, reason, errors) {
  const n = session.frames.length + 1;
  const file = `frame_${String(n).padStart(5, '0')}.${opts.format}`;
  const state = await page.evaluate(readState).catch(() => null);
  logEvent('snapshot', { run: run.n, reason, state });
  try {
    await shoot(cdp, file);
  } catch (e) {
    skipped++;
    session.skipped = skipped;
    console.log(`\nframe skipped (${e.message})`);
    logEvent('screenshot_error', { run: run.n, error: e.stack ?? String(e) });
    return state;
  }
  session.frames.push({ n, file, at: new Date().toISOString(), run: run.n, reason, state, errors: errors.splice(0) });
  saveSession();
  const s = state ? `F${state.depth} T${state.turn} ${state.turnMode} ${state.heroes.map((h) => `${h.id}:${h.hp}/${h.maxHp}`).join(' ')}` : 'no state yet';
  process.stdout.write(`\r#${n} [${reason}] ${s}            `);
  return state;
}

try {
  for (let r = 1; r <= opts.runs && !done(); r++) {
    const run = { n: r, room: roomCode(), seed: opts.seed || `BOT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`, startedAt: new Date().toISOString() };
    session.runs.push(run);
    logEvent('run_start', { run });
    saveSession();
    console.log(`\nrun ${r}: room ${run.room} seed ${run.seed}`);

    const page = await browser.newPage({ viewport: { width: opts.width, height: opts.height } });
    const cdp = await page.context().newCDPSession(page);
    const errors = [];
    let pageCrashed = false;
    // Observe every debug-state packet, not just the last few log lines at screenshot time.
    await page.exposeBinding('__botwatchLog', (_source, entries) => logEvent('game_log', { run: r, entries }));
    await page.addInitScript(() => {
      let current;
      let lastId = -1;
      Object.defineProperty(window, '__spdCoop', {
        configurable: true,
        get: () => current,
        set: (value) => {
          current = value;
          const entries = (value?.state?.log ?? []).filter((entry) => entry.id > lastId);
          if (entries.length) {
            lastId = Math.max(lastId, ...entries.map((entry) => entry.id));
            void window.__botwatchLog(entries);
          }
        },
      });
    });
    page.on('pageerror', (e) => {
      errors.push(`pageerror: ${e.message}`);
      logEvent('pageerror', { run: r, error: e.stack ?? String(e) });
    });
    page.on('crash', () => { pageCrashed = true; logEvent('page_crash', { run: r }); });
    page.on('websocket', (socket) => {
      logEvent('websocket_open', { run: r, url: socket.url() });
      socket.on('close', () => logEvent('websocket_close', { run: r, url: socket.url() }));
      socket.on('socketerror', (error) => logEvent('websocket_error', { run: r, url: socket.url(), error }));
    });
    page.on('console', (m) => {
      logEvent('console', { run: r, level: m.type(), text: m.text(), location: m.location() });
      if (m.type() !== 'error') return;
      const where = m.location()?.url ? ` (${m.location().url.replace(opts.url, '')})` : '';
      errors.push(`console: ${m.text().slice(0, 300)}${where}`);
    });
    try {
      await page.goto(matchUrl(run), { waitUntil: 'domcontentloaded', timeout: 120_000 });
      // first load compiles the game and shaders under software WebGL: slow on this host
      await page.waitForFunction(() => !!window.__spdCoop?.state, null, { timeout: 240_000, polling: 1000 });
    } catch (e) {
      logEvent('run_error', { run: r, error: e.stack ?? String(e) });
      run.error = `match never started: ${e.message.split('\n')[0]}`;
      saveSession();
      console.log(`\nrun ${r}: ${run.error} (is Vite on ${opts.url} and the co-op server on 8001 up?)`);
      await page.close();
      process.exitCode = 1;
      continue;
    }
    if (opts.hideHud) {
      await page.addStyleTag({ content: '#root > * > *:not(canvas):not(:has(canvas)) { visibility: hidden !important; }' });
    }

    let last = null;
    let nextAt = 0;
    while (!done()) {
      if (pageCrashed || !browser.isConnected()) throw new Error(`run ${r}: browser or page crashed`);
      // the onboarding tip card would cover every frame (a DOM click: a locator wait costs seconds on this host)
      await page.evaluate(() => {
        for (const b of document.querySelectorAll('button')) if (b.textContent?.trim() === 'Skip' && b.offsetParent) b.click();
      }).catch(() => {});
      const now = Date.now();
      let reason = null;
      if (now >= nextAt) { reason = 'interval'; nextAt = now + opts.interval * 1000; }
      const cur = await page.evaluate(readState).catch(() => null);
      if (opts.events && cur && last && !reason) {
        if (cur.depth !== last.depth) reason = `floor ${cur.depth}`;
        else if (cur.turnMode === 'combat' && last.turnMode !== 'combat') reason = 'combat';
        else if (cur.heroes.some((h, i) => !h.alive && last.heroes[i]?.alive)) reason = 'hero down';
      }
      if (cur && cur.status !== 'playing') reason = `match ${cur.status}`;
      if (reason) last = (await grab(page, cdp, run, reason, errors)) ?? cur;
      else if (cur) last = cur;
      if (cur && cur.status !== 'playing') {
        run.endedAt = new Date().toISOString();
        run.result = cur.status;
        run.cause = cur.cause;
        run.depth = cur.depth;
        logEvent('run_end', { run: r, result: cur.status, cause: cur.cause, depth: cur.depth });
        saveSession();
        console.log(`\nrun ${r} ended: ${cur.status} on floor ${cur.depth}${cur.cause ? ` (${cur.cause})` : ''}`);
        await sleep(2500);
        await grab(page, cdp, run, 'end screen', errors);
        break;
      }
      await sleep(opts.events ? 1000 : Math.max(200, nextAt - Date.now()));
    }
    await page.close();
  }
} catch (e) {
  session.error = String(e.message ?? e);
  logEvent('capture_error', { error: e.stack ?? String(e) });
  throw e;
} finally {
  session.endedAt = new Date().toISOString();
  saveSession();
  await browser.close();
  logEvent('session_end', { frames: session.frames.length, error: session.error ?? null });
  console.log(`\n${session.frames.length} frames → ${path.relative(process.cwd(), dir) || dir}`);
  console.log('review: python3 tools/botwatch/review.py  →  http://localhost:5180');
}
