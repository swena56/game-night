// Torchworn on a phone, in the built bundle, against a real Game Night server of its own (own port, own inbox).
//   node tests/shattered_after_run_browser.js [outDir]
// Checks: no ring round the hero under a boon or a burn; Automatic's sharper step really draws more pixels; a lost view is
// remembered through a reload; the three questions after a run: what is shown is what arrives, a failed send keeps the
// answers, Skip and "off" stay quiet; the answers have a list of their own in the inbox.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-after-run');
const PORT = Number(process.env.PORT || 8137);
const BASE = `http://127.0.0.1:${PORT}`;
fs.mkdirSync(OUT, { recursive: true });
const INBOX = path.join(OUT, 'feedback.jsonl');
fs.rmSync(INBOX, { force: true });
const HTML = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css"><style>html,body{margin:0;width:100%;height:100%;background:#000}</style><input id="name" value="Sam" hidden><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/games/shattered.js"></script>';
const inbox = () => (fs.existsSync(INBOX) ? fs.readFileSync(INBOX, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);

(async () => {
  const server = spawn('python3', ['server.py'], {
    cwd: ROOT, stdio: 'ignore',
    env: { ...process.env, PORT: String(PORT), SSL: '0', FEEDBACK_FILE: INBOX, ROOMS_FILE: path.join(OUT, 'rooms.pickle'), WORLD_FILE: path.join(OUT, 'world.json'), PROFILE_DIR: path.join(OUT, 'profiles') },
  });
  let browser;
  try {
    for (let i = 0; ; i++) { try { if ((await fetch(`${BASE}/api/ping`)).ok) break; } catch { /* not up yet */ } if (i > 100) throw new Error('the server never answered'); await new Promise((r) => setTimeout(r, 150)); }
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
    const ctx = await browser.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2.6, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    await page.route(`${BASE}/harness`, (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML }));
    await page.addInitScript(() => { localStorage.setItem('spd_tips_seen', '1'); if (!localStorage.getItem('spd_prefs')) localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low' })); });
    const id = (t) => page.locator(`[data-testid="${t}"]`);
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
    const prefs = () => page.evaluate(() => JSON.parse(localStorage.getItem('spd_prefs')));
    let seed = 0;
    const open = async () => {
      await page.goto(`${BASE}/harness`);
      await page.waitForFunction(() => window.UI?.shattered);
      await page.evaluate((n) => {
        window.UI.shattered.mount(document.getElementById('arena'));
        window.UI.shattered.render({ code: 'RUN', gameNo: n, phase: 'playing', me: { id: 'p1' }, shattered: { seed: `AFTER-${n}`, difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
      }, ++seed);
      await page.waitForFunction(() => window.__spdDebug?.renderer() && document.querySelector('.spd-viewport canvas'), null, { timeout: 60000 });
      if (await id('title-begin').waitFor({ timeout: 6000 }).then(() => true, () => false)) await id('title-begin').click();
      await page.getByText('Skip introduction', { exact: true }).click({ timeout: 2500 }).catch(() => {});
      await page.evaluate(() => { const e = window.__spdDebug.engine(); if (e.state.boonOffer) e.skipStartBoon(); e.debugResync(); });
      await page.evaluate(() => { document.querySelector('.descent-skip')?.click(); });
      await page.waitForTimeout(500);
    };
    const die = async () => {
      await page.evaluate(() => { const e = window.__spdDebug.engine(); e.state.turn = 420; e.debugDie('Slain by Gnoll Scavenger on Floor 3'); e.debugResync(); });
      for (let i = 0; i < 12 && !(await page.locator('.spd-run-summary').count()); i++) { await page.keyboard.press('Space'); await page.waitForTimeout(400); }
      await page.locator('.spd-run-summary').waitFor();
    };

    // --- the ring, and the phone's steps
    await open();
    const rings = await page.evaluate(async () => {
      const e = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), h = e.state.hero, out = {};
      for (const kind of ['haste', 'burning']) {
        h.statuses.length = 0; h.statuses.push({ kind, duration: 9, power: 1 }); e.events.emit({ type: 'state_updated' });
        await new Promise((ok) => setTimeout(ok, 900));
        let n = 0;
        r.heroVisual.root.traverse((o) => { if (o.geometry?.type === 'RingGeometry' && o.visible && o.position.y > 0.3) n++; });
        out[kind] = [n, Boolean(r.heroVisual.root.userData.statusMarks?.visible)];
      }
      return out;
    });
    await page.waitForTimeout(700);
    await shot('1-burning-hero');
    assert.deepEqual([rings.haste[0], rings.burning[0]], [0, 0], 'no ring round the hero');
    assert.deepEqual([rings.haste[1], rings.burning[1]], [false, true], 'the small mark of a burn is there, and a boon has none');
    const drawn = await page.evaluate(() => {
      const r = window.__spdDebug.renderer(), c = document.querySelector('.spd-viewport canvas'), out = [];
      r.isSoftwareRenderer = false; // drawing without a graphics chip never sharpens; the sizes are what is checked here
      for (const [q, sharp] of [['low', false], ['low', true], ['medium', true]]) { r.setGraphicsQuality(q, {}, sharp); const d = r.diagSnapshot(); out.push([c.width / c.clientWidth, d.ratio, d.sharp, d.auto, typeof d.idle, typeof d.foes]); }
      r.setGraphicsQuality('low', {}, false);
      return out;
    });
    assert.deepEqual(drawn.map((d) => Math.round(d[0] * 10) / 10), [1, 1.5, 1.5], 'pixels a point at the three steps');
    assert.deepEqual(drawn[1].slice(1), [1.5, true, true, 'boolean', 'number']);

    // --- the view is lost at the second step: Automatic stays below it, also after a reload
    await page.evaluate(() => { const r = window.__spdDebug.renderer(); r.setGraphicsQuality('low', {}, true); r.elapsed = 600; r.renderer.forceContextLoss(); });
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('spd_prefs')).viewLost, null, { timeout: 15000 });
    assert.equal((await prefs()).viewLost.step, 1);
    await open();
    assert.equal((await prefs()).viewLost.step, 1, 'kept through a reload');
    assert.equal(await page.evaluate(() => window.__spdDebug.renderer().autoGov.ceiling), 0, 'and obeyed');

    // --- the questions
    await die();
    await id('run-questions').waitFor();
    assert.equal(await id('ask-send').isDisabled(), true, 'nothing to send yet');
    await id('ask-fights-easy').click();
    await id('ask-drag-yes').click();
    // typed key by key: these are the game's own keys too
    const before = await page.evaluate(() => window.__spdDebug.engine().state.turn);
    await id('ask-words').click();
    await page.keyboard.type('w a s d around floor 2');
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.turn), before);
    await id('run-questions').scrollIntoViewIfNeeded();
    await shot('2-questions');
    const over = await page.evaluate(() => { const e = document.querySelector('.spd-run-questions'); return e.scrollWidth - e.clientWidth; });
    assert.ok(over <= 1, `the card fits a phone (${over})`);
    const shown = await id('run-questions-text').locator('span').innerText();
    assert.match(await id('run-questions-text').innerText(), /from Sam/);
    assert.equal(inbox().length, 0, 'nothing has left yet');
    await page.route('**/api/feedback', (r) => r.abort());
    await id('ask-send').click();
    await page.getByText('Your answers are still here').waitFor();
    assert.equal(await id('ask-words').inputValue(), 'w a s d around floor 2');
    await shot('3-send-failed');
    await page.unroute('**/api/feedback');
    await id('ask-send').click();
    await id('run-questions-sent').waitFor();
    const [got, ...more] = inbox();
    assert.equal(more.length, 0);
    assert.equal(got.kind, 'play');
    assert.equal(got.name, 'Sam');
    assert.equal(got.text, shown, 'what was shown is what arrived');
    assert.equal(got.context.play.fights, 'easy');
    assert.ok(!JSON.stringify(got).includes('AFTER-'), 'no seed in it');

    // --- Skip sends nothing; turned off, it does not ask
    await open(); await die();
    await id('ask-skip').click();
    await id('run-questions').waitFor({ state: 'detached' });
    await page.evaluate(() => localStorage.setItem('spd_prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('spd_prefs')), askAfterRun: false })));
    await open(); await die();
    assert.equal(await id('run-questions').count(), 0);
    assert.equal(inbox().length, 1);

    // --- the inbox keeps them apart
    const desk = await browser.newPage();
    // the page itself is only served on port 8000: here it gets the same file, and this inbox
    await desk.route('**/admin.html', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(path.join(ROOT, 'static/admin.html'), 'utf8') }));
    await desk.route('**/api/admin/**', (r) => (r.request().url().endsWith('/feedback') ? r.fulfill({ json: { items: inbox().map((i) => ({ status: 'open', ...i })), remote: false } }) : r.fulfill({ status: 404, json: { error: 'Not found' } })));
    await desk.goto(`${BASE}/admin.html`);
    await desk.locator('#fKind').selectOption('play');
    await desk.getByText('Fights: too easy').first().waitFor();
    await desk.screenshot({ path: path.join(OUT, '4-inbox.png') });
    await desk.locator('#fKind').selectOption('');
    await desk.waitForTimeout(300);
    assert.equal(await desk.getByText('Fights: too easy').count(), 0, 'not among the work to do');
    assert.deepEqual(errors, []);
    console.log(`after a run: passed; pictures in ${OUT}`);
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
