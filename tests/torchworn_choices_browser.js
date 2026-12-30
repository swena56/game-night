// Torchworn 1.4 on a phone, from the shipped bundle: aids chosen before a run, a finished talent path closing the others,
// salvaging the find when the pack is full, and the co-op warning before fire lands on a teammate.
// Run from the repo root: NODE_PATH=tests/node_modules node tests/torchworn_choices_browser.js   (SPD_SHOTS=<dir> for pictures)
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { lit } = require('./torchworn_title');

const STATIC = path.join(__dirname, '../static');
const MIME = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function shot(page, name) {
  if (!process.env.SPD_SHOTS) return;
  fs.mkdirSync(process.env.SPD_SHOTS, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(process.env.SPD_SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
  await cdp.detach();
}

function serve(coopPort) {
  const page = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/torchworn.css">
    <style>html,body{margin:0;height:100%;background:#111;overflow:hidden}</style><div id="arena" style="width:100vw;height:100vh"></div>
    <script>window.UI={};window.__SPD_COOP_URL__=location.origin</script><script type="module" src="/games/torchworn.js"></script>`;
  const srv = http.createServer((req, res) => {
    if (req.url.startsWith('/coop-io')) {
      const up = http.request({ hostname: '127.0.0.1', port: coopPort, path: '/socket.io' + (req.url.slice(8) || '/'), method: req.method, headers: { ...req.headers, host: `127.0.0.1:${coopPort}` } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
      up.on('error', () => { res.writeHead(502); res.end(); });
      return req.pipe(up);
    }
    const p = new URL(req.url, 'http://x').pathname;
    if (p === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(page); }
    const file = path.join(STATIC, path.normalize(p));
    if (p === '/favicon.ico' || !file.startsWith(STATIC) || !fs.existsSync(file)) { res.writeHead(p === '/favicon.ico' ? 204 : 404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function mount(page, url, room) {
  await page.goto(url);
  await page.evaluate((r) => {
    window.UI.torchworn.mount(document.getElementById('arena'));
    window.UI.torchworn.render(r, { act: async () => ({}), quiet: () => {} });
  }, room);
}

(async () => {
  const coopPort = 19001 + Math.floor(Math.random() * 900);
  const saves = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-choices-'));
  const coop = spawn('node', ['--import', 'tsx', '../tests/torchworn_gift_server.ts'], { cwd: path.join(__dirname, '../torchworn'), env: { ...process.env, COOP_PORT: String(coopPort), COOP_SAVE_DIR: saves }, stdio: ['ignore', 'pipe', 'inherit'] });
  const srv = await serve(coopPort);
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const errors = [];
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
    const open = async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      return page;
    };

    // --- 1. solo: aids are offered before a first run and fixed in it
    const solo = await open();
    await mount(solo, url, { code: 'CHC', gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: 'CHOICES', difficulty: 'normal', progress: {} } });
    await solo.locator('[data-testid="title-new"]').click({ timeout: 60000 });
    const aids = solo.locator('[data-testid="run-aids"]');
    await aids.locator('summary').click();
    await aids.getByText('Thick Skin').click();
    await aids.getByText('Calm Mind').click();
    await aids.scrollIntoViewIfNeeded();
    assert.equal(await solo.evaluate(() => document.documentElement.scrollWidth), 390, 'the setup window spills sideways');
    await shot(solo, '1-aids');
    await solo.locator('[data-testid="start-run"]').click();
    const yes = solo.locator('.spd-mk-confirm .spd-btn-accent, [data-testid="abandon-yes"]');
    await wait(500);
    if (await yes.count()) await yes.first().click();
    await solo.waitForFunction(() => window.__spdDebug?.engine()?.state.config.aids?.length === 2, undefined, { timeout: 30000, polling: 200 });
    assert.deepEqual(await solo.evaluate(() => { const s = window.__spdDebug.engine().state; return [s.config.aids, s.hero.aid.hurt, s.hero.aid.drain, 'burn' in s.hero.aid && s.hero.aid.burn !== undefined]; }), [['thick_skin', 'calm_mind'], 0.75, 0.5, false]);

    // --- 2. a finished path closes the others
    await solo.evaluate(() => {
      const e = window.__spdDebug.engine();
      e.state.boonOffer = [];
      const h = e.state.hero;
      h.level = 10; h.talentPoints = 6;
      e.events.emit({ type: 'state_updated' });
    });
    await wait(500);
    await solo.keyboard.press('h');
    const cards = solo.locator('.spd-path-card:not(.spd-path-keystones)');
    await cards.first().waitFor({ timeout: 10000 });
    const learn = async (card, node) => { await cards.nth(card).locator('.spd-path-node').nth(node).getByRole('button', { name: /^Learn/ }).click(); await wait(150); };
    for (const [card, node] of [[1, 0], [1, 1], [0, 0], [0, 1], [0, 2]]) await learn(card, node);
    const top = cards.nth(1).locator('.spd-path-node').nth(2);
    assert.match(await top.textContent(), /Closed: you finished/);
    assert.equal(await top.getByRole('button').count(), 0, 'the closed tier still offers Learn');
    assert.ok(await cards.nth(1).locator('.spd-path-node').nth(0).getByRole('button', { name: /^Learn/ }).count(), 'the last point can still go lower down');
    await top.scrollIntoViewIfNeeded();
    await shot(solo, '2-paths');
    await solo.keyboard.press('Escape');

    // --- 3. a full pack: the find itself can be salvaged, on the second tap, and the pack is untouched
    const before = await solo.evaluate(() => {
      const e = window.__spdDebug.engine();
      const h = e.state.hero;
      const f = e.getFloor();
      for (const en of f.enemies) en.aiState = 'sleeping';
      for (let i = 0; i < 60 && e.debugSpawnItem; i++) e.debugSpawnItem('dagger', i % 5);
      const axe = JSON.parse(JSON.stringify(h.inventory.find((i) => i.templateId === 'dagger')));
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const tx = h.x + dx, ty = h.y + dy;
        f.groundItems.push({ x: tx, y: ty, item: { ...axe, id: 'find' } });
        e.moveOrAct(dx, dy);
        if (h.x === tx && h.y === ty) break;
        f.groundItems = f.groundItems.filter((g) => g.item.id !== 'find');
      }
      e.events.emit({ type: 'state_updated' });
      return { pack: h.inventory.length, gold: h.gold, lies: f.groundItems.some((g) => g.item.id === 'find' && g.x === h.x && g.y === h.y) };
    });
    assert.ok(before.lies, `the find did not stay on the floor ${JSON.stringify(before)}`);
    const salvage = solo.locator('[data-testid="swap-salvage-ground"]');
    await salvage.waitFor({ timeout: 10000 });
    const box = await salvage.boundingBox();
    assert.ok(box.height >= 40 && box.x >= 0 && box.x + box.width <= 390, `the button is cut off or too small ${JSON.stringify(box)}`);
    await salvage.click();
    assert.match(await salvage.textContent(), /Sure\?/);
    await shot(solo, '3-salvage-sure');
    await salvage.click();
    await wait(400);
    const after = await solo.evaluate(() => { const e = window.__spdDebug.engine(); return { pack: e.state.hero.inventory.length, gold: e.state.hero.gold, lies: e.getFloor().groundItems.some((g) => g.item.id === 'find') }; });
    assert.equal(after.pack, before.pack);
    assert.ok(after.gold > before.gold && !after.lies, JSON.stringify({ before, after }));
    assert.equal(await solo.locator('[data-testid="swap-modal"]').count(), 0, 'nothing is left to swap, so the window closes');
    // Two adjacent foes. Touch and keyboard should both open the same choices without spending a turn.
    const turn = await solo.evaluate(() => {
      const e = window.__spdDebug.engine();
      const f = e.getFloor(), h = e.state.hero;
      const foe = f.enemies.find((m) => !m.isBoss && !m.isAlly && m.scale < 1.2);
      f.enemies = [-1, 1].map((dx) => {
        Object.assign(f.tiles[h.y * f.width + h.x + dx], { type: 2, visible: true });
        Object.assign(f.tiles[h.y * f.width + h.x + dx * 2], { type: dx < 0 ? 1 : 22, visible: true });
        return { ...structuredClone(foe), id: 'kick' + dx, x: h.x + dx, y: h.y, hp: 99, maxHp: 99 };
      });
      e.events.emit({ type: 'state_updated' });
      return e.state.turn;
    });
    const kick = solo.locator('button.spd-act').filter({ hasText: 'Kick' });
    await kick.tap({ timeout: 10000 });
    const choices = solo.locator('.tw-kick-choices button');
    await choices.nth(1).waitFor({ timeout: 5000 });
    assert.equal(await solo.locator('.spd-tip-card').count(), 0, 'tips stay out of the way while aiming');
    assert.match(await choices.first().textContent(), /into the wall/);
    assert.match(await choices.nth(1).textContent(), /into lava/);
    assert.ok(await choices.evaluateAll((buttons) => buttons.every((b) => {
      const rect = b.getBoundingClientRect();
      return rect.left >= 0 && rect.right <= innerWidth && rect.height >= 44;
    })));
    await shot(solo, 'kick-phone');
    await solo.locator('.spd-target-banner').getByText('Cancel').tap();
    await solo.setViewportSize({ width: 1280, height: 800 });
    await solo.keyboard.press('k');
    await choices.nth(1).waitFor({ timeout: 5000 });
    assert.equal(await solo.evaluate(() => window.__spdDebug.engine().state.turn), turn);
    await shot(solo, 'kick-desktop');
    await choices.nth(1).click();
    await solo.waitForFunction((before) => window.__spdDebug.engine().state.turn > before, turn, { timeout: 5000 });
    assert.equal(await solo.evaluate(() => {
      const e = window.__spdDebug.engine();
      return e.getFloor().enemies.find((m) => m.id === 'kick1').x - e.state.hero.x;
    }), 2);
    await solo.context().close();
    console.log('solo: aids, paths and salvage ok');

    // --- 4. co-op: fire aimed at a teammate asks first, by name
    for (let i = 0; ; i++) {
      const ok = await new Promise((r) => http.get(`http://127.0.0.1:${coopPort}/health`, (res) => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
      if (ok) break;
      assert.ok(i < 150, 'the co-op server did not start');
      await wait(200);
    }
    const pg = await open();
    await mount(pg, url, { code: 'CHCO', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'h1', name: 'Alice' }, players: [{ id: 'h1', name: 'Alice', bot: false }, { id: 'b1', name: 'Lyra', bot: true }], torchworn: { seed: 'CHOICES-CO', difficulty: 'normal', heroClass: 'warrior', maxDepth: 10, progress: {} } });
    await pg.waitForSelector('.spd-party-card[data-ally-id="b1"]', { timeout: 90000 });
    // the offering comes a moment after the party does: looked for at once, it opened later and took every key
    if (await pg.locator('[data-testid="boon-draft"]').waitFor({ timeout: 8000 }).then(() => true, () => false)) {
      const intro = pg.getByText('Skip introduction', { exact: true });
      if (await intro.count()) await intro.click();
      await pg.getByText('Descend without an offering', { exact: true }).click();
      await lit(pg);
      await wait(500);
    }
    { const tip = pg.locator('.spd-tip-card').getByRole('button', { name: 'Got it' }); if (await tip.count()) await tip.click({ timeout: 3000 }).catch(() => {}); } // not Escape: with the tip just gone, that pauses
    await pg.keyboard.press('Space'); // the first command hands out the potions
    await pg.waitForFunction(() => window.__spdCoop?.state.heroes.h1.inventory.some((i) => i.id === 'gift-h1'), undefined, { timeout: 20000, polling: 200 });
    const has = () => pg.evaluate(() => window.__spdCoop.state.heroes.h1.inventory.some((i) => i.id === 'gift-h1'));
    let warned = '';
    for (let go = 0; go < 6 && !warned; go++) {
      await pg.keyboard.press('i');
      { await pg.waitForSelector('.spd-inv-modal'); const t = pg.locator('[data-testid=bag-tab-supplies]'); if (await t.isVisible()) await t.click(); } // a phone shows gear or supplies
      await pg.locator('.spd-inv-modal button').filter({ hasText: 'Liquid Flame' }).first().click({ timeout: 10000 });
      await pg.locator('.spd-inv-modal').getByRole('button', { name: 'Throw', exact: true }).click({ timeout: 10000 });
      await pg.waitForSelector('.spd-target-banner');
      const [dx, dy] = await pg.evaluate(() => { const h = window.__spdCoop.state.heroes; return [h.b1.x - h.h1.x, h.b1.y - h.h1.y]; });
      for (let i = 0; i < Math.abs(dx); i++) await pg.keyboard.press(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      for (let i = 0; i < Math.abs(dy); i++) await pg.keyboard.press(dy > 0 ? 'ArrowDown' : 'ArrowUp');
      await pg.keyboard.press('Enter');
      await wait(250);
      const toast = await pg.locator('.spd-toast').allTextContents();
      warned = toast.find((t) => /Lyra would be caught/.test(t)) || '';
      if (!warned) { console.log('  try', go, { dx, dy, toast }); await pg.keyboard.press('Escape'); await wait(600); }
    }
    assert.ok(warned, 'no warning before burning a teammate');
    assert.ok(await has(), 'the first tap must not throw');
    await shot(pg, '4-warning');
    await pg.keyboard.press('Enter');
    await wait(300);
    for (let i = 0; i < 5 && await has(); i++) { await pg.keyboard.press('Enter'); await wait(1000); } // the bot moved in between: it asks again
    await pg.waitForFunction(() => !window.__spdCoop.state.heroes.h1.inventory.some((i) => i.id === 'gift-h1'), undefined, { timeout: 15000, polling: 200 });
    console.log('co-op:', warned);
    assert.deepEqual(errors, [], 'the page logged errors');
    console.log('torchworn_choices_browser.js: PASS');
  } catch (e) {
    for (const c of browser?.contexts() ?? []) for (const p of c.pages()) { await shot(p, 'failed').catch(() => {}); console.error((await p.evaluate(() => document.body.innerText).catch(() => '')).slice(0, 800)); }
    throw e;
  } finally {
    if (browser) await browser.close();
    srv.close();
    coop.kill('SIGTERM');
    fs.rmSync(saves, { recursive: true, force: true });
  }
})().catch((e) => { console.error(e); process.exit(1); });
