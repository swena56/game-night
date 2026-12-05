// Landscape fill check in a real browser (headless Chromium): in a window wider than tall, the game's stage (its biggest
// canvas or stage box) should take the room the shell leaves it — the whole width of the arena and the height down to
// the bottom of the window, less the game's own controls below it. It also checks that the side panel is out of the
// grid (body.land) and that its button opens and closes it.
// Usage: start a server (e.g. PORT=8791 python3 server.py), then in tests/:
//   BASE=http://localhost:8791 node landscape_fill.js [game ...]
//   SIZES=844x390,1280x720 (the default)   SHOTS=/some/dir saves a screenshot per game and size
//   MIN=0.9  the share of the width (and of the room's height) the stage must take
const { chromium } = require('playwright-core');
const BASE = process.env.BASE || 'http://localhost:8791';
const SIZES = (process.env.SIZES || '844x390,1280x720').split(',');
const SHOTS = process.env.SHOTS;
const MIN = +(process.env.MIN || 0.9);
const CHROMIUM = process.env.CHROMIUM || '/usr/bin/chromium';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Runs in the page: how much of the room the stage takes.
function measure() {
  window.scrollTo(0, 0);
  const arena = document.querySelector('#arena');
  const ar = arena.getBoundingClientRect();
  const seen = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 40 && r.height > 40 && cs.visibility !== 'hidden' && !e.closest('[hidden]'); };
  let stage = null, area = 0;
  for (const e of arena.querySelectorAll('canvas, [class*="stage"], [id*="Stage"], [class*="board"]')) {
    if (!seen(e) || e.closest('.over')) continue;
    const r = e.getBoundingClientRect();
    if (r.width * r.height > area) { stage = e; area = r.width * r.height; }
  }
  // a canvas fills its stage box: measure the box
  if (stage?.tagName === 'CANVAS' && stage.parentElement && stage.parentElement !== arena) {
    const p = stage.parentElement.getBoundingClientRect(), r = stage.getBoundingClientRect();
    if (Math.abs(p.width - r.width) < 4 && Math.abs(p.height - r.height) < 4) stage = stage.parentElement;
  }
  const b = document.body;
  const out = { land: b.classList.contains('land'), side: b.dataset.land === 'side', scrollH: document.scrollingElement.scrollHeight - innerHeight,
    asideInGrid: false, arenaW: Math.round(ar.width), room: Math.round(innerHeight - ar.top) };
  const aside = document.querySelector('#game .layout > aside')?.getBoundingClientRect();
  out.asideInGrid = !!aside && aside.width > 0 && aside.left < innerWidth - 2 && getComputedStyle(document.querySelector('#game .layout > aside')).visibility !== 'hidden';
  if (stage) {
    const r = stage.getBoundingClientRect();
    out.stage = String(stage.id || stage.getAttribute('class') || stage.tagName).split(/\s+/)[0];
    out.w = Math.round(r.width); out.h = Math.round(r.height); out.bottom = Math.round(r.bottom);
    // controls in a column beside the stage (a phone on its side) are the game's own: measure against the rest
    let beside = 0;
    for (const e of arena.querySelectorAll('button')) {
      if (stage.contains(e) || !seen(e) && !(e.getBoundingClientRect().width > 20)) continue;
      const er = e.getBoundingClientRect();
      if (er.left >= r.right - 1 && er.top < r.bottom && er.bottom > r.top) beside = Math.max(beside, ar.right - r.right);
    }
    out.beside = Math.round(beside);
    out.wPct = r.width / Math.max(1, ar.width - beside);
    // the game's own controls below the stage, inside the arena
    let under = 0;
    for (const e of arena.querySelectorAll('*')) {
      if (stage.contains(e) || e.contains(stage) || e.closest('[hidden]') || getComputedStyle(e).visibility === 'hidden') continue;
      const er = e.getBoundingClientRect();
      if (er.width < 4 || er.height < 4) continue;
      if (er.top >= r.bottom - 1 && er.left < r.right && er.right > r.left) under = Math.max(under, er.bottom - r.bottom);
    }
    out.under = Math.round(under);
    // the stage and the controls under it, against the room from the stage's top to the window's bottom
    out.hPct = (r.height + under) / Math.max(1, innerHeight - r.top);
  }
  return out;
}

async function check(game, size) {
  const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const [w, h] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.setDefaultTimeout(90000);  // a single-core host with other work on it
    page.on('pageerror', (e) => errors.push(String(e.message || e)));
    await page.goto(BASE + '/');
    await page.waitForSelector('#soloBtn', { state: 'attached', timeout: 20000 });
    await page.evaluate((g) => {
      const n = document.querySelector('#name'); if (n) n.value = 'Landscape';
      const s = document.querySelector('#soloGame'); s.value = g; s.dispatchEvent(new Event('change'));
      document.querySelector('#soloBtn').click();
    }, game);
    for (let t = 0; t < 60; t++) {  // (waitForFunction evals a string, which the page's CSP refuses)
      if (await page.evaluate(() => document.body.dataset.screen === 'game' && !!document.querySelector('#arena')?.childElementCount)) break;
      await sleep(500);
    }
    await sleep(4000);  // the board draws, the bots move, the first animations finish (a slow host needs the time)
    const m = await page.evaluate(measure);
    const problems = [];
    if (!m.land) problems.push('body.land not set');
    if (m.asideInGrid) problems.push('side panel still on screen');
    if (!m.stage) problems.push('no stage found');
    else {
      if (m.wPct < MIN) problems.push(`stage ${Math.round(m.wPct * 100)}% of the width`);
      if (m.hPct < MIN) problems.push(`stage ${Math.round(m.hPct * 100)}% of the room's height`);
      if (m.bottom > h + 2) problems.push(`stage runs ${m.bottom - h}px off the bottom`);
      else if (m.hPct > 1.04) problems.push(`controls under the stage run ${Math.round((m.hPct - 1) * (h - m.bottom + m.h))}px off the bottom`);
    }
    // the panel button opens the side panel, and a tap on the arena closes it
    if (m.land) {
      const sb = await page.evaluate(() => { const r = document.querySelector('#sideBtn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      await page.mouse.click(sb[0], sb[1]);
      const isOpen = () => page.evaluate(() => document.body.classList.contains('side-open') && getComputedStyle(document.querySelector('#game .layout > aside')).visibility === 'visible');
      let open = false;
      for (let t = 0; t < 80 && !(open = await isOpen()); t++) await sleep(250);  // a busy page takes a moment
      if (!open) problems.push("side panel button doesn't open it");
      await page.mouse.click(20, h - 20);
      let shut = false;
      for (let t = 0; t < 80 && !(shut = await page.evaluate(() => !document.body.classList.contains('side-open'))); t++) await sleep(250);
      if (!shut) problems.push("a tap outside doesn't close the side panel");
    }
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${game}-${size}.png`, timeout: 60000 }).catch(() => {});
    problems.push(...errors.map((e) => 'JavaScript error: ' + e));
    await page.evaluate(() => typeof act === 'function' && act('leave').catch(() => {})).catch(() => {});  // free the room (the server caps them)
    await sleep(300);
    const line = m.stage ? `${m.stage} ${m.w}×${m.h} (${Math.round(m.wPct * 100)}% w, ${Math.round(m.hPct * 100)}% h, ${m.under}px controls below, ${m.beside}px beside, page scrolls ${m.scrollH}px)` : '';
    return { problems, line };
  } catch (e) {
    return { problems: ['could not run: ' + String(e.message || e).split('\n')[0]], line: '' };
  } finally {
    await browser.close().catch(() => {});
  }
}

(async () => {
  const games = process.argv.slice(2);
  if (!games.length) { console.log('name the games to check'); process.exit(2); }
  if (SHOTS) require('fs').mkdirSync(SHOTS, { recursive: true });
  let bad = 0;
  for (const game of games) {
    for (const size of SIZES) {
      const { problems, line } = await check(game, size);
      bad += problems.length ? 1 : 0;
      console.log(`${problems.length ? '✗' : '✓'} ${game.padEnd(12)} ${size.padStart(9)}  ${line}` + problems.map((p) => '\n    ' + p).join(''));
    }
  }
  console.log(`\n${games.length} games × ${SIZES.length} sizes: ${bad ? bad + ' with problems' : 'all fill'}`);
  process.exit(bad ? 1 : 0);
})();
