// 📅 Daily three in a real browser: the home card, Play starts the game on its daily seed with its bots, a finish
// counts and offers the next daily, Putt's daily starts alone.  node tests/daily_three_browser.js [shots-dir]
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net');
const { chromium } = require('playwright-core');
const shots = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  const root = path.resolve(__dirname, '..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gn-daily-'));
  const sock = net.createServer(); await new Promise((r) => sock.listen(0, '127.0.0.1', r)); const port = sock.address().port; await new Promise((r) => sock.close(r));
  const base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port), ROOMS_FILE: path.join(dir, 'rooms'), WORLD_FILE: path.join(dir, 'world'), FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles') };
  const server = spawn('python3', ['-u', 'server.py'], { cwd: root, env, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; ; i++) { try { if ((await fetch(base)).ok) break; } catch {} if (i > 100) throw new Error('no server'); await new Promise((r) => setTimeout(r, 200)); }
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync), args: ['--no-sandbox'] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, bypassCSP: true });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base);
    await page.waitForSelector('#dailyThree:not([hidden]) .daily-tile');
    const names = await page.$$eval('#dailyTiles .daily-tile b', (b) => b.map((x) => x.textContent));
    console.log('today:', names.join(', '));
    await page.locator('#dailyThree').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    if (shots) await page.screenshot({ path: `${shots}/daily-phone.png` });
    const [first, second] = await page.evaluate(() => Profile.daily().games);
    // Play the first: a room on its daily seed with the right bots
    await page.locator('#dailyTiles .daily-tile').first().click();
    await page.waitForFunction(() => S?.phase === 'playing', null, { timeout: 30000 });
    const st = await page.evaluate(() => ({ game: S.gameId, settings: S.settings, bots: S.players.filter((p) => p.bot).length, on: Profile.dailyOn(S) }));
    const cat = await page.evaluate((id) => GAME_CATALOG.games.find((g) => g.id === id), first);
    assert.equal(st.game, first);
    assert(st.on, 'daily seed is on');
    assert.equal(st.bots, cat.dailyBots ?? cat.soloBots ?? 1);
    console.log('started', first, 'settings', JSON.stringify(cat.daily), 'bots', st.bots);
    // the game finishes (a finished state through the client's own handler): 1/3, and the next one is offered
    await page.evaluate(() => {
      es.close();  // the live stream would put the running game straight back
      const me = S.me.id;
      onState({ ...S, phase: 'over', history: [...(S.history || []), { game: S.gameId, icon: '', name: S.gameId, at: Date.now(), secs: 30,
        players: S.players.map((p) => ({ id: p.id, name: p.name, bot: p.bot || null, score: p.id === me ? 5 : 1, won: p.id === me })) }] });
    });
    await page.waitForSelector('#dailyNextBtn:not([hidden])');
    console.log('over button:', await page.locator('#dailyNextBtn').textContent());
    assert.deepEqual(await page.evaluate(() => Profile.daily().done), [first]);
    await page.waitForTimeout(300);
    if (shots) await page.screenshot({ path: `${shots}/daily-over.png` });
    await page.locator('#dailyNextBtn').click();
    await page.waitForFunction((id) => S?.phase === 'playing' && S.gameId === id, second, { timeout: 30000 });
    assert(await page.evaluate(() => Profile.dailyOn(S)), 'next one is on its daily seed too');
    console.log('next started', second);
    // back home: one ticked
    await page.evaluate(() => { act('leave').catch(() => {}); leaveLocal(); });
    await page.waitForSelector('#dailyTiles .daily-tile.done');
    // Putt's daily is a solo round: no bots
    await page.evaluate(() => playDaily('putt'));
    await page.waitForFunction(() => S?.phase === 'playing' && S.gameId === 'putt', null, { timeout: 30000 });
    assert.equal(await page.evaluate(() => S.players.filter((p) => p.bot).length), 0);
    console.log('putt daily starts alone');
    await page.evaluate(() => { act('leave').catch(() => {}); leaveLocal(); });
    for (const [w, h] of [[1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate(() => fillSoloGames());
      await page.waitForTimeout(400);
      if (shots) await page.screenshot({ path: `${shots}/daily-home-${w}.png` });
    }
    assert.deepEqual(errors, []);
    console.log('daily browser check OK');
  } finally { await browser?.close(); server.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
