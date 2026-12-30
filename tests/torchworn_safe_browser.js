// Clear and safe (docs/ROADMAP.md, stage 1) in a real browser. Run against the Vite dev server:
//   SPD_URL=http://localhost:5173/ node tests/torchworn_safe_browser.js [outDir] [part,part]
// Parts: choice (20 fast taps choose no relic), explore (keeps going, a tap only stops it), slow (storage answers after 10 s),
// tabs (one tab at a time), back (the return card), file (progress out and in again), salvage (asking moves nothing),
// legible (contrast and button sizes on the first screens),
// fault (a broken rule says so and the game goes on), aside (a run waits while another is played), aim (a throw shows what it covers; look at aim.png),
// size (Settings, Interface size, from the menu to the buttons), keg (a kicked keg rolls to where it stops).
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle, lit } = require('./torchworn_title');

const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-safe');
const ONLY = process.argv[3]?.split(',');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5173/';
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const DESK = { viewport: { width: 1280, height: 800 } };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  const watch = (page) => {
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    return page;
  };
  const open = async (ctx, seed) => {
    const page = watch(await ctx.newPage());
    await page.goto(`${BASE}?seed=${seed}`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    return page;
  };
  const begin = async (page) => {
    await passTitle(page);
    await page.getByText('Skip introduction', { exact: true }).click();
    await page.getByText('Descend without an offering', { exact: true }).click();
    await lit(page);
    await page.waitForTimeout(300);
    const skip = page.locator('.descent-skip');
    if (await skip.count()) await skip.click().catch(() => {});
    await page.evaluate(() => { localStorage.setItem('spd_tips_seen', '1'); });
  };
  const ready = (page, ms = 20000) => page.waitForFunction(() => document.querySelector('.spd-root')?.getAttribute('data-session-ready') === 'true', null, { timeout: ms });
  const turn = (page) => page.evaluate(() => window.__spdDebug.engine().state.turn);
  const quiet = (page) => page.evaluate(async () => {
    // no tips, no foes: only the thing under test
    const { contextTips } = { contextTips: false };
    const p = JSON.parse(localStorage.getItem('spd_prefs') ?? '{}');
    localStorage.setItem('spd_prefs', JSON.stringify({ ...p, contextTips, reduceMotion: true, gfxQuality: 'low', gfxAuto: false }));
    window.__spdDebug.engine().debugClearEnemies();
  });
  const save = async (page) => { await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await page.waitForTimeout(500); };
  const shot = (page, n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });

  const parts = {
    // every screen a phone shows first: text that can be read, buttons that can be hit
    async legible() {
      const ctx = await browser.newContext(PHONE);
      const page = await open(ctx, 'SAFE-READ');
      const found = [];
      const sweep = async (where) => {
        await page.waitForTimeout(700);
        await shot(page, `read-${where}`);
        found.push(...(await page.evaluate(() => {
          const rgba = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return [m[0], m[1], m[2], m[3] ?? 1]; };
          const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3]));
          const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
          const name = (el) => `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(' ').slice(0, 2).join('.')} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 28)}"`;
          const onTop = (el, r) => { const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const t = document.elementFromPoint(x, y); return t && (el.contains(t) || t.contains(el)); };
          const out = [];
          for (const el of document.querySelectorAll('.spd-root *')) {
            const own = [...el.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent));
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height || !onTop(el, r)) continue;
            const cs = getComputedStyle(el);
            if (own && cs.visibility === 'visible' && !el.closest('[aria-disabled="true"], :disabled')) {
              // everything behind the text, down to the first solid colour; a picture can't be judged from here
              const layers = []; let picture = false, solid = false, fade = 1;
              for (let n = el; n && !solid; n = n.parentElement) {
                const s = getComputedStyle(n);
                fade *= Number(s.opacity);
                if (/url|gradient/.test(s.backgroundImage)) { picture = true; break; }
                const b = rgba(s.backgroundColor);
                if (b[3] > 0) layers.push(b);
                solid = b[3] === 1;
              }
              if (!picture) {
                const back = layers.reverse().reduce((b, l) => over(l, b), [60, 50, 40]);
                const c = rgba(cs.color); c[3] *= fade;
                const [hi, lo] = [lum(over(c, back)), lum(back)].sort((x, y) => y - x);
                const ratio = (hi + 0.05) / (lo + 0.05), size = parseFloat(cs.fontSize);
                const need = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5;
                if (ratio < need) out.push(`contrast ${ratio.toFixed(1)}: ${name(el)}`);
              }
            }
            if (el.matches('button, summary, select, [role="button"], [role="tab"]')) {
              // the area that answers a finger, found by asking the page: a button may reach past its picture
              const hits = (x, y) => { const t = document.elementFromPoint(x, y); return Boolean(t) && el.contains(t); };
              const mx = r.left + r.width / 2, my = r.top + r.height / 2;
              const reach = (dx, dy) => { let n = 0; while (n < 400 && hits(mx + dx * (n + 1), my + dy * (n + 1))) n++; return n; };
              // part of it may be scrolled out of sight or under something else, so its own size counts too
              const w = Math.max(r.width, reach(-1, 0) + reach(1, 0) + 1), h = Math.max(r.height, reach(0, -1) + reach(0, 1) + 1);
              if (Math.min(w, h) < 40) out.push(`small ${Math.round(w)}x${Math.round(h)}: ${name(el)}`);
            }
          }
          return [...new Set(out)];
        })).map((f) => `${where}: ${f}`));
      };
      await sweep('threshold');
      await begin(page);
      await quiet(page);
      await sweep('game');
      await page.locator('[data-spd-bag]').click();
      await sweep('bag');
      await page.keyboard.press('Escape');
      const setting = page.locator('[data-testid="settings"]');
      for (let i = 0; i < 5 && !(await page.getByText('Settings', { exact: true }).first().isVisible()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
      await sweep('menu');
      await page.getByText('Settings', { exact: true }).first().click();
      await setting.waitFor();
      for (const t of ['display', 'sound', 'gameplay', 'controls', 'access']) { await page.locator(`[data-testid="settings-tab-${t}"]`).click(); await sweep(`settings-${t}`); }
      for (const t of ['about-privacy', 'about-credits']) await page.locator(`[data-testid="${t}"] summary`).click();
      await page.locator('[data-testid="about-privacy"]').scrollIntoViewIfNeeded();
      await sweep('credits');
      await setting.getByText('Close', { exact: true }).click();
      for (let i = 0; i < 5 && !(await page.getByText('Main menu', { exact: true }).isVisible()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
      await page.getByText('Main menu', { exact: true }).click();
      await page.locator('[data-testid="title-screen"]').waitFor();
      await sweep('title');
      console.log(found.join('\n'));
      assert.deepEqual(found, [], 'text too faint or buttons too small');
      await ctx.close();
    },
    async choice() {
      const ctx = await browser.newContext(PHONE);
      const page = await open(ctx, 'SAFE-CHOICE');
      await begin(page);
      await quiet(page);
      // a guardian dies while the player taps: the window appears under the finger
      await page.evaluate(async () => {
        const { RELIC_DEFS: RELICS } = await import('/src/core/relics.ts');
        const e = window.__spdDebug.engine();
        window.__choices = [];
        const was = e.chooseRelic.bind(e);
        e.chooseRelic = (id, rep) => { window.__choices.push(id); return was(id, rep); };
        setTimeout(() => { e.state.hero.relicOffer = RELICS.slice(0, 3).map((r) => r.id); e.events.emit({ type: 'state_updated' }); }, 150);
      });
      // fired inside the page, 60 ms apart: a slow test browser must not stretch the burst into calm, separate taps
      await page.evaluate(async () => {
        for (let i = 0; i < 20; i++) {
          const at = document.elementFromPoint(195, 330 + (i % 5) * 60);
          for (const t of ['pointerdown', 'pointerup', 'click']) at?.dispatchEvent(new (t === 'click' ? MouseEvent : PointerEvent)(t, { bubbles: true, cancelable: true, clientX: 195, clientY: 330 + (i % 5) * 60, detail: t === 'click' ? 1 : 0 }));
          await new Promise((r) => setTimeout(r, 60));
        }
      });
      assert.deepEqual(await page.evaluate(() => window.__choices), [], 'a stray tap chose a relic');
      assert.equal(await page.locator('[data-testid="relic-draft"]').count(), 1, 'the window was closed by tapping');
      await page.waitForTimeout(500);
      await shot(page, 'relic');
      // put off, brought back, and chosen in two steps
      await page.locator('[data-choice-later]').tap();
      await page.locator('[data-testid="relic-later"]').tap();
      await page.waitForTimeout(500);
      await page.locator('[data-choice]').first().tap();
      assert.deepEqual(await page.evaluate(() => window.__choices), [], 'the first tap already chose');
      await page.locator('[data-choice-confirm]').tap();
      await page.waitForTimeout(200);
      assert.equal((await page.evaluate(() => window.__choices)).length, 1);
      assert.equal(await page.locator('[data-testid="relic-draft"]').count(), 0);
      // the keyboard starts on the harmless button
      await page.evaluate(async () => {
        const { RELIC_DEFS: RELICS } = await import('/src/core/relics.ts');
        const e = window.__spdDebug.engine();
        e.state.hero.relicOffer = RELICS.slice(4, 7).map((r) => r.id);
        e.events.emit({ type: 'state_updated' });
      });
      await page.waitForTimeout(600);
      assert.equal(await page.evaluate(() => document.activeElement?.hasAttribute('data-choice-later')), true, 'focus is not on Decide later');
      await ctx.close();
    },

    async explore() {
      const ctx = await browser.newContext(PHONE);
      const page = await open(ctx, 'SAFE-EXPLORE');
      await begin(page);
      await quiet(page);
      const hero = () => page.evaluate(() => { const e = window.__spdDebug.engine(); return { x: e.state.hero.x, y: e.state.hero.y, turn: e.state.turn, seen: e.getFloor().tiles.filter((t) => t.explored).length }; });
      const start = await hero();
      let presses = 0;
      let longest = 0;
      for (; presses < 25; presses++) {
        await page.evaluate(() => window.__spdDebug.engine().debugClearEnemies());
        const from = await turn(page);
        await page.keyboard.press('x');
        // wait until the walk ends: a second and a half without a turn, since one drawn frame can take most of a second here, and a press too early stops the walk
        let last = -1;
        for (let still = 0; still < 10;) { const t = await turn(page); still = t === last ? still + 1 : 0; last = t; await page.waitForTimeout(150); }
        longest = Math.max(longest, last - from);
        const said = await page.locator('.spd-toast').allTextContents();
        if (said.some((t) => /Floor explored|Nothing more without a risk/.test(t))) break;
        if (await page.locator('.spd-modal-backdrop').count()) await page.keyboard.press('Escape');
      }
      const end = await hero();
      console.log('explore: presses', presses + 1, 'longest walk', longest, 'tiles known', start.seen, '->', end.seen);
      assert.ok(presses + 1 <= 15, 'too many presses');
      assert.ok(longest > 15, 'Explore stops after one leg');
      await shot(page, 'explore-done');
      // a tap in mid-walk stops it, and does nothing else
      await page.evaluate(() => window.__spdDebug.engine().debugJumpFloor(2));
      await page.waitForTimeout(800);
      await page.evaluate(() => window.__spdDebug.engine().debugClearEnemies());
      if (await page.locator('.spd-modal-backdrop').count()) await page.keyboard.press('Escape');
      await page.keyboard.press('x');
      await page.waitForTimeout(450);
      const a = await turn(page);
      await page.touchscreen.tap(195, 420);
      const b = await turn(page);
      await page.waitForTimeout(700);
      const c = await turn(page);
      assert.ok(a > 0 && c - b <= 1, `kept walking after the tap: ${a} ${b} ${c}`);
      await ctx.close();
    },

    async slow() {
      const ctx = await browser.newContext(DESK);
      let page = await open(ctx, 'SAFE-SLOW');
      await begin(page);
      await quiet(page);
      const old = await page.evaluate(() => { const e = window.__spdDebug.engine(); for (let i = 0; i < 9; i++) e.waitTurn(); return e.state.turn; });
      await save(page);
      await page.close();
      await ctx.addInitScript(() => {
        // the store takes 14 seconds to open. Not a late answer to one read: a real transaction stays open until its answer has
        // been heard, and a pretended delay inside one lets it lapse, so the floors after the first read could not be fetched
        const open = IDBFactory.prototype.open;
        IDBFactory.prototype.open = function (...args) {
          const req = open.apply(this, args);
          let heard = null;
          Object.defineProperty(req, 'onsuccess', { get: () => heard, set: (f) => { heard = f; req.addEventListener('success', (e) => setTimeout(() => f.call(req, e), 14000), { once: true }); } });
          return req;
        };
      });
      page = await open(ctx, 'SAFE-SLOW');
      await page.locator('[data-testid="hold-slow"]').waitFor({ timeout: 20000 });
      await shot(page, 'slow');
      // go on without it, play, and then the old run turns up
      await page.getByText('Start a new run meanwhile').click();
      await passTitle(page).catch(() => {});
      await page.evaluate(() => { const e = window.__spdDebug.engine(); if (e.state.boonOffer) e.skipStartBoon(); e.waitTurn(); e.waitTurn(); });
      await save(page);
      await page.locator('[data-testid="late-run"]').waitFor({ timeout: 30000 });
      await shot(page, 'late');
      await page.getByText('Go back to it').click();
      await page.waitForTimeout(800);
      assert.equal(await turn(page), old, 'the old run did not come back');
      await ctx.close();
    },

    async tabs() {
      const ctx = await browser.newContext(DESK);
      const one = await open(ctx, 'SAFE-TABS');
      await begin(one);
      await quiet(one);
      const at = await one.evaluate(() => { const e = window.__spdDebug.engine(); for (let i = 0; i < 5; i++) e.waitTurn(); return e.state.turn; });
      const two = await open(ctx, 'SAFE-TABS');
      await two.locator('[data-testid="hold-other"]').waitFor({ timeout: 20000 });
      await shot(two, 'other-tab');
      await two.getByText('Play here instead').click();
      await ready(two);
      assert.equal(await turn(two), at, 'the run was not saved before it moved');
      await one.locator('[data-testid="hold-lost"]').waitFor({ timeout: 5000 });
      await two.evaluate(() => { const e = window.__spdDebug.engine(); for (let i = 0; i < 4; i++) e.waitTurn(); });
      // and back
      await one.bringToFront();
      await one.getByText('Play here instead').click();
      await ready(one, 30000);
      assert.equal(await turn(one), at + 4, 'the first tab did not get the later run');
      await two.locator('[data-testid="hold-lost"]').waitFor({ timeout: 5000 });
      await ctx.close();
    },

    async back() {
      const ctx = await browser.newContext(PHONE);
      let page = await open(ctx, 'SAFE-BACK');
      await begin(page);
      await quiet(page);
      const at = await page.evaluate(() => { const e = window.__spdDebug.engine(); e.waitTurn(); return e.state.turn; });
      await save(page);
      await page.reload();
      await ready(page);
      await page.waitForTimeout(400);
      assert.equal(await page.locator('[data-testid="return-card"]').count(), 0, 'the card came after a short break');
      await page.close();
      await ctx.addInitScript(() => {
        for (const k of Object.keys(localStorage)) if (k.startsWith('spd_mark_')) localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), at: Date.now() - 26 * 3600e3 }));
      });
      page = await open(ctx, 'SAFE-BACK');
      await page.locator('[data-testid="return-card"]').waitFor({ timeout: 20000 });
      await page.waitForTimeout(500);
      await shot(page, 'return');
      assert.match(await page.locator('[data-testid="return-card"]').innerText(), /1 day ago/);
      await page.touchscreen.tap(195, 60);
      await page.waitForTimeout(400);
      assert.equal(await page.locator('[data-testid="return-card"]').count(), 0);
      assert.equal(await turn(page), at, 'closing the card took a turn');
      await ctx.close();
    },

    async file() {
      const ctx = await browser.newContext({ ...DESK, acceptDownloads: true });
      const page = await open(ctx, 'SAFE-FILE');
      await begin(page);
      await quiet(page);
      const at = await page.evaluate(() => { localStorage.setItem('spd_class_wins', '["mage"]'); const e = window.__spdDebug.engine(); for (let i = 0; i < 6; i++) e.waitTurn(); return e.state.turn; });
      await page.locator('[aria-label^="Settings"], [title^="Settings"]').first().click();
      await page.locator('[data-testid="settings-tab-gameplay"]').click();
      const [down] = await Promise.all([page.waitForEvent('download'), page.locator('[data-testid="progress-save"]').click()]);
      const file = path.join(OUT, 'progress.json');
      await down.saveAs(file);
      await shot(page, 'progress');
      await ctx.close();
      // another device
      const other = await browser.newContext(DESK);
      const p2 = await open(other, 'SAFE-FILE-2');
      await begin(p2);
      await quiet(p2);
      await p2.locator('[aria-label^="Settings"], [title^="Settings"]').first().click();
      await p2.locator('[data-testid="settings-tab-gameplay"]').click();
      fs.writeFileSync(path.join(OUT, 'bad.json'), fs.readFileSync(file, 'utf8').slice(0, 5000));
      await p2.locator('[data-testid="progress-input"]').setInputFiles(path.join(OUT, 'bad.json'));
      await p2.getByText('not a Torchworn progress file').waitFor({ timeout: 5000 });
      await p2.locator('[data-testid="progress-input"]').setInputFiles(file);
      await p2.locator('[data-testid="progress-ask"]').waitFor({ timeout: 10000 });
      await shot(p2, 'progress-ask');
      await Promise.all([p2.waitForNavigation({ timeout: 60000 }), p2.locator('[data-testid="progress-replace"]').click()]);
      await p2.waitForSelector('[data-spd-bag]', { timeout: 90000 });
      await ready(p2);
      assert.equal(await turn(p2), at, 'the run did not arrive');
      assert.equal(await p2.evaluate(() => localStorage.getItem('spd_class_wins')), '["mage"]');
      await other.close();
    },

    async salvage() {
      const ctx = await browser.newContext({ viewport: { width: 1423, height: 800 } });
      const page = await open(ctx, 'SAFE-SALVAGE');
      await begin(page);
      await quiet(page);
      await page.evaluate(async () => {
        const { createItemFromTemplate } = await import('/src/core/content.ts');
        const e = window.__spdDebug.engine();
        e.state.hero.inventory.push(createItemFromTemplate('greatsword', 'sv1', { identified: true, level: 2 }));
        e.events.emit({ type: 'state_updated' });
      });
      await page.locator('[data-spd-bag]').first().click();
      await page.getByText(/greatsword/i).first().click().catch(() => {});
      const name = await page.evaluate(() => window.__spdDebug.engine().getDisplayName(window.__spdDebug.engine().state.hero.inventory.find((i) => i.id === 'sv1')));
      await page.locator(`[aria-label*="${name}"], [title*="${name}"]`).first().click().catch(() => {});
      const btn = page.locator('.has-ask > .spd-btn', { hasText: 'Salvage' });
      await btn.waitFor({ timeout: 5000 });
      const boxes = () => page.evaluate(() => [...document.querySelectorAll('.spd-modal button')].filter((b) => !b.closest('.tw-ask-pop')).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(); }));
      const before = await boxes();
      await btn.click();
      await page.locator('[data-testid="salvage-ask"]').waitFor();
      await shot(page, 'salvage');
      assert.deepEqual(await boxes(), before, 'asking moved the layout');
      const pop = await page.locator('[data-testid="salvage-ask"]').boundingBox();
      assert.ok(pop.y >= 0 && pop.height > 40, 'the question is off the screen');
      await page.locator('[data-testid="salvage-ask"] .spd-btn-ghost-danger').click();
      await page.waitForTimeout(200);
      assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.hero.inventory.some((i) => i.id === 'sv1')), false);
      await ctx.close();
    },

    async fault() {
      const ctx = await browser.newContext(PHONE);
      const page = await open(ctx, 'SAFE-FAULT');
      await begin(page);
      await quiet(page);
      await save(page);
      // a rule that throws, from inside our own code, as a tap would set it off
      await page.evaluate(() => {
        const e = window.__spdDebug.engine();
        const was = e.waitTurn.bind(e);
        let n = 0;
        e.waitTurn = () => { if (n++ === 0) { e.state.hero.statuses = null; try { return was(); } finally { e.state.hero.statuses = []; } } return was(); };
      });
      await page.locator('[title^="Wait"], [aria-label^="Wait"]').first().click();
      const bar = page.locator('[data-testid="fault-bar"]');
      await bar.waitFor({ timeout: 5000 });
      assert.match(await bar.innerText(), /Your run is saved: floor 1, turn \d+/);
      await shot(page, 'fault');
      assert.ok(errors.length, 'the planted fault never happened');
      errors.length = 0;
      await bar.getByText('Carry on', { exact: true }).click();
      const t = await turn(page);
      await page.locator('[title^="Wait"], [aria-label^="Wait"]').first().click();
      await page.waitForTimeout(400);
      assert.ok(await turn(page) > t, 'the game did not go on after the fault');
      await ctx.close();
    },

    async aside() {
      const ctx = await browser.newContext(PHONE);
      const page = await open(ctx, 'SAFE-ASIDE');
      await begin(page);
      await quiet(page);
      const at = () => page.evaluate(() => { const e = window.__spdDebug.engine(); return [e.state.config.seed, e.state.turn]; });
      const menu = async (what) => {
        const item = page.getByText(what, { exact: true });
        // the first Escape may only close a tip
        for (let i = 0; i < 4 && !(await item.isVisible()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); }
        await item.click();
      };
      await page.evaluate(() => { const e = window.__spdDebug.engine(); for (let i = 0; i < 40; i++) e.waitTurn(); e.events.emit({ type: 'state_updated' }); });
      const long = await at();
      // a new run asks; the long one is put away, not lost
      await menu('Abandon run');
      await shot(page, 'aside-ask');
      await page.locator('[data-testid="set-aside"]').click();
      await page.waitForFunction((seed) => window.__spdDebug.engine().state.config.seed !== seed, long[0]);
      await page.evaluate(() => { const e = window.__spdDebug.engine(); if (e.state.boonOffer) e.skipStartBoon(); e.debugClearEnemies(); for (let i = 0; i < 5; i++) e.waitTurn(); e.events.emit({ type: 'state_updated' }); });
      const short = await at();
      await save(page);
      // back to the long one, over a reload, and the short one waits in its place
      await page.reload();
      await ready(page, 60000);
      await menu('Main menu'); // a run under way opens straight into the game, without the title
      await page.locator('[data-testid="title-aside"]').waitFor();
      await shot(page, 'aside-title');
      await page.locator('[data-testid="title-aside"]').click();
      // seed and turn: until the slot is read, the page holds a fresh run that may have the same seed
      await page.waitForFunction(([seed, turn]) => { const st = window.__spdDebug.engine().state; return st.config.seed === seed && st.turn === turn; }, long, { timeout: 40000 });
      assert.deepEqual(await at(), long);
      await ready(page);
      await menu('Main menu');
      await page.locator('[data-testid="title-aside"]').click();
      // seed and turn: until the slot is read, the page holds a fresh run that may have the same seed
      await page.waitForFunction(([seed, turn]) => { const st = window.__spdDebug.engine().state; return st.config.seed === seed && st.turn === turn; }, short, { timeout: 40000 });
      assert.deepEqual(await at(), short);
      await ctx.close();
    },

    // Settings, Interface size: what lies over the dungeon grows with it, and still fits
    async size() {
      for (const [where, view] of [['desk', DESK], ['phone', PHONE]]) {
        const ctx = await browser.newContext(view);
        const page = await open(ctx, 'SAFE-SIZE');
        await begin(page);
        await quiet(page);
        const seen = {};
        for (const size of ['100%', '130%', '90%']) {
          const settings = page.getByText('Settings', { exact: true }).first();
          for (let i = 0; i < 5 && !(await settings.isVisible()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
          await settings.click();
          await page.locator('[data-testid="settings-tab-display"]').click();
          await page.getByRole('group', { name: 'Interface size' }).getByRole('button', { name: size, exact: true }).click();
          for (let i = 0; i < 5 && (await page.locator('.spd-modal').count()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
          await page.waitForTimeout(500);
          seen[size] = await page.evaluate(() => {
            const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { h: r.height, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
            const out = [...document.querySelectorAll('.spd-hud-top button, .spd-hud-bottom button')].filter((el) => {
              const r = el.getBoundingClientRect(), row = el.closest('.tw-dock-actions, .spd-ctx-row');
              if (row && row.scrollWidth > row.clientWidth) return false; // a row that scrolls sideways when it is too long
              return r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1);
            }).map((el) => el.getAttribute('aria-label') || el.textContent);
            return { panel: box('.spd-hero-panel'), bag: box('[data-spd-bag]'), bottom: box('.spd-hud-bottom'), out };
          });
          await shot(page, `size-${where}-${parseInt(size, 10)}`);
          assert.deepEqual(seen[size].out, [], `${where} ${size}: buttons off the screen`);
        }
        const grew = (k, a, b) => seen[a][k].h / seen[b][k].h;
        assert.ok(grew('bag', '130%', '100%') > 1.2, `${where}: the bag button grows (${grew('bag', '130%', '100%')})`);
        assert.ok(grew('panel', '130%', '100%') > 1.15, `${where}: the hero panel grows (${grew('panel', '130%', '100%')})`);
        assert.ok(grew('bag', '90%', '100%') < 0.95, `${where}: the bag button shrinks (${grew('bag', '90%', '100%')})`);
        await ctx.close();
      }
    },
    // a kicked keg rolls to where it stops; the bang waits for it
    async keg() {
      const ctx = await browser.newContext(DESK);
      const page = await open(ctx, 'SAFE-KEG');
      await begin(page);
      await quiet(page);
      const went = await page.evaluate(async () => {
        const e = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), h = e.state.hero, f = e.getFloor();
        r.setReduceMotion?.(false);
        r.reduceMotion = false;
        const { TileType } = await import('/src/core/types.ts');
        // a clear lane of five tiles towards the middle of the map
        const dir = [h.x < f.width / 2 ? 1 : -1, 0];
        for (let n = 1; n <= 5; n++) Object.assign(f.tiles[h.y * f.width + h.x + dir[0] * n], { type: TileType.Floor, visible: true, explored: true });
        f.groundItems = [];
        e.debugClearEnemies();
        e.events.emit({ type: 'state_updated' });
        r.syncTiles?.();
        await new Promise((ok) => setTimeout(ok, 500));
        const keg = { id: 'try', x: h.x + dir[0], y: h.y + dir[1], kind: 'explosive', intact: true };
        f.barrels = [keg];
        const from = [keg.x, keg.y];
        e.moveOrAct(dir[0], dir[1]);
        const path = [];
        const t0 = performance.now();
        while (performance.now() - t0 < 25000) {
          await new Promise((ok) => requestAnimationFrame(ok));
          const k = r.kegRolls[0];
          if (!k) break;
          path.push(+Math.hypot(k.mesh.position.x - from[0], k.mesh.position.z - from[1]).toFixed(2));
        }
        const at = r.propMap.get(`barrel:${keg.x},${keg.y}`);
        return { path, moved: Math.hypot(keg.x - from[0], keg.y - from[1]), intact: keg.intact, shown: at?.obj.visible };
      });
      console.log('   ', JSON.stringify(went));
      assert.ok(went.moved >= 1, 'it moved');
      assert.ok(went.path.some((d) => d > 0.05 && d < went.moved - 0.05), 'it was seen on the way');
      if (went.intact) assert.equal(went.shown, true, 'it stands where it stopped');
      await shot(page, 'keg');
      await ctx.close();
    },
    async aim() {
      const ctx = await browser.newContext(DESK);
      const page = await open(ctx, 'SAFE-AIM');
      await begin(page);
      await quiet(page);
      await page.evaluate(async () => {
        const { createItemFromTemplate } = await import('/src/core/content.ts');
        const e = window.__spdDebug.engine();
        e.state.hero.inventory = [createItemFromTemplate('potion_frost', 'fr1', { identified: true })];
        e.events.emit({ type: 'state_updated' });
      });
      await page.locator('[data-spd-bag]').first().click();
      { await page.waitForSelector('.spd-inv-modal'); const t = page.locator('[data-testid=bag-tab-supplies]'); if (await t.isVisible()) await t.click(); } // a phone shows gear or supplies
      await page.locator('.spd-inv-modal [aria-label*="Frost"], .spd-inv-modal [title*="Frost"]').first().click();
      await page.locator('.spd-inv-modal button', { hasText: 'Throw' }).first().click();
      const at = await page.evaluate(() => { const c = document.querySelector('canvas').getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2]; });
      await page.mouse.move(at[0] + 50, at[1] - 10);
      await page.waitForTimeout(600);
      await shot(page, 'aim');
      await ctx.close();
    },
  };

  let failed = 0;
  for (const [name, go] of Object.entries(parts)) {
    if (ONLY && !ONLY.includes(name)) continue;
    const from = errors.length;
    try {
      await go();
      if (errors.length > from) throw new Error(`page errors: ${errors.slice(from).join('\n').slice(0, 1500)}`);
      console.log('ok', name);
    } catch (e) {
      failed++;
      console.log('FAILED', name, String(e.stack || e).slice(0, 1800));
      for (const c of browser.contexts()) {
        const pages = c.pages();
        if (pages.length) await shot(pages[pages.length - 1], `failed-${name}`).catch(() => {});
        await c.close().catch(() => {});
      }
    }
  }
  await browser.close();
  console.log(failed ? `torchworn_safe_browser.js: ${failed} FAILED` : 'torchworn_safe_browser.js: ALL PASSED');
  process.exit(failed ? 1 : 0);
})();
