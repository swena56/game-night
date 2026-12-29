// Torchworn: what guardians remember, and playing a run again, in the real page.
//   NODE_PATH=tests/node_modules node tests/torchworn_replay_browser.js <out dir> [port=5199] [width=390] [height=844] [part=all|ties|code]
const { chromium } = require('playwright-core');
const [out, port = '5199', w = '390', h = '844', part = 'all'] = process.argv.slice(2);
const check = (ok, what) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) process.exitCode = 1; };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h } });
  // software rendering is slow; the looks checked here are the interface's
  await ctx.addInitScript(() => { try { const k = 'spd_prefs'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) ?? '{}'), gfxQuality: 'low', contextTips: false })); } catch { /* blocked storage */ } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errors.push(m.text().slice(0, 200)); });
  const shot = (n) => page.screenshot({ path: `${out}/${w}-${n}.png` });
  const ready = () => page.waitForFunction(() => window.__spdDebug?.engine(), null, { timeout: 60000 });
  const quiet = async () => {
    for (const label of ['No more tips', 'Got it', 'Skip']) {
      const b = page.getByRole('button', { name: label, exact: true });
      if (await b.count()) await b.first().click({ timeout: 800 }).catch(() => {});
    }
  };
  const errorsAt = () => errors.length;

  if (part !== 'code') {
  // 1. what a guardian knows
  await page.goto(`http://localhost:${port}/?testmap=1`);
  await ready();
  await page.waitForTimeout(1500);
  await page.evaluate(() => { let n = document.querySelector('[data-testid=dev-boss-lab]'); while (n && getComputedStyle(n).position === 'static') n = n.parentElement; if (n) n.style.display = 'none'; });
  for (const [depth, ties] of [[5, ['sluice_open', 'oil_on_you']], [10, ['relief', 'dark_told_him']], [25, ['lean_flame', 'stood_down']]]) {
    await page.evaluate(([d, t]) => {
      const e = window.__spdDebug.engine();
      e.debugGodMode = true;
      e.debugVisitBoss(d);
      e.debugBossTies(t);
      const b = e.getFloor().enemies.find((x) => x.isBoss);
      Object.assign(e.state.hero, { x: b.x, y: b.y + 3 });
      Object.assign(b, { aiState: 'hunting', alerted: true });
      e.debugResync();
      e.waitTurn();
    }, [depth, ties]);
    await page.waitForTimeout(450);
    await shot(`tie-${depth}-rising`);
    await page.waitForTimeout(3200);
    await quiet();
    // the bar gives its room to an attack while one is marked: look between two
    await page.evaluate(() => { const e = window.__spdDebug.engine(); const b = e.getFloor().enemies.find((x) => x.isBoss); b.windup = undefined; b.recoveryTurns = 2; e.debugResync(); e.events.emit({ type: 'state_updated' }); });
    await page.waitForTimeout(500);
    const chips = await page.evaluate(() => [...document.querySelectorAll('[data-testid^=boss-tie-]')].map((c) => c.innerText.trim()));
    check(chips.length === ties.length, `floor ${depth}: the boss bar names ${chips.join(' + ')}`);
    await shot(`tie-${depth}`);
  }
  }

  if (part !== 'ties') {
  // 2. a run code, from the new-run window to the dungeon
  await page.goto(`http://localhost:${port}/`);
  await ready();
  await page.waitForTimeout(1500);
  const code = await page.evaluate(async () => {
    const m = await import('/src/core/runCode.ts');
    const v = await import('/src/core/versions.ts');
    return m.writeRunCode({ ...v.madeNow(), seed: 'TW-4K9M2X', heroClass: 'mage', difficulty: 'hard', maxDepth: 10, challenges: ['cold_lamps', 'small_pack'], ascension: 0, heroic: false, bossRush: false, mystery: false });
  });
  await page.evaluate(() => { const b = document.querySelector('[data-testid=title-new],[data-testid=title-new-run]'); b?.click(); });
  await page.waitForTimeout(600);
  if (!(await page.locator('[data-testid=run-code]').count())) {
    console.log('buttons:', await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim().slice(0, 24)).join(' / ')));
    await page.getByRole('button', { name: /new (run|expedition|descent)|choose|set out/i }).first().click({ timeout: 4000 }).catch((e) => errors.push(`no new-run button: ${String(e).slice(0, 120)}`));
    await page.waitForTimeout(800);
  }
  await page.locator('[data-testid=run-code] summary').click();
  const box = page.getByLabel('Run code', { exact: true });
  await box.fill(code.slice(0, -9));
  check(await page.locator('[data-testid=run-code] [role=alert]').count() === 1, 'a code cut short is refused with a reason');
  await box.fill(code);
  await box.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await shot('code');
  check((await page.locator('[data-testid=run-code]').innerText()).includes('Runecaster'), 'the window says what the code holds');
  await page.locator('[data-testid=start-run]').click();
  await page.waitForTimeout(800);
  const go = page.getByRole('button', { name: /abandon|start anyway|yes|continue/i });
  if (await go.count()) await go.first().click().catch(() => {});
  await page.waitForTimeout(1500);
  const cfg = await page.evaluate(() => window.__spdDebug.engine().state.config);
  check(cfg.seed === 'TW-4K9M2X' && cfg.heroClass === 'mage' && cfg.maxDepth === 10 && cfg.difficulty === 'hard' && [...cfg.challenges].sort().join() === 'cold_lamps,small_pack' && cfg.gen >= 1, `it starts that run: ${JSON.stringify(cfg).slice(0, 220)}`);

  // 3. a defeat before a guardian offers the practice fight
  await quiet();
  await page.evaluate(() => {
    const e = window.__spdDebug.engine();
    e.state.boonOffer = undefined;
    e.debugVisitBoss(10);
    const b = e.getFloor().enemies.find((x) => x.isBoss);
    Object.assign(b, { aiState: 'hunting', alerted: true });
    e.state.hero.deepestFloor = 10;
    e.debugDie(b.name);
    e.debugResync();
    e.waitTurn();
  });
  await page.waitForTimeout(1200);
  await page.keyboard.press('Space');
  await page.waitForTimeout(3500);
  const btn = page.locator('[data-testid=practise-guardian]');
  check(await btn.count() === 1, 'the summary offers practice');
  if (await btn.count()) {
    await btn.scrollIntoViewIfNeeded();
    await shot('summary');
    await btn.click();
    await page.waitForTimeout(1500);
    check(await page.evaluate(() => window.__spdDebug.engine().state.config.practice === 1), 'and it starts against that guardian');
  } else await shot('summary');
  }
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing runs off the side');
  check(errorsAt() === 0, `no errors ${[...new Set(errors)].slice(0, 5).join(' || ')}`);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
