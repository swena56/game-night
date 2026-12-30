// Torchworn: how runs begin and end, in a real browser.
//   SPD_URL=http://localhost:5193/ node tests/torchworn_endings_browser.js [outDir] [phone|desktop] [life|crown|endings|journal]
// The parts do not depend on each other; without one named, all four run in turn (about a minute each).
// Checks: the title (first visit and later), a death and its summary, one-press restart, a reload that cannot pay twice,
// every ending's scene, the Crown's choices, the journal's new pages, the archive, a saved run resuming past the title.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { lit } = require('./torchworn_title');

const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-endings');
const FORM = process.argv[3] || 'phone';
const ONLY = process.argv[4];
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5173/';

const run = async (part) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  try {
    const ctx = await browser.newContext(FORM === 'phone' ? { viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true } : { viewport: { width: 1024, height: 640 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.setDefaultTimeout(20000);
    // software rendering: low graphics keep clicks responsive (GFX=high for pictures)
    await page.addInitScript((q) => { if (!localStorage.getItem('spd_prefs')) localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: q })); }, process.env.GFX || 'low');
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${FORM}-${n}.png`) });
    const id = (t) => page.locator(`[data-testid="${t}"]`);
    const engine = (fn, arg) => page.evaluate(([src, a]) => (0, eval)(`(${src})`)(window.__spdDebug.engine(), a), [fn.toString(), arg]);
    const store = (k) => page.evaluate((key) => localStorage.getItem(key), k);
    // open the debug panel the way a developer does, then press one of its buttons
    const lab = async (label) => {
      await page.locator('[aria-label="Menu"]').first().dispatchEvent('click');
      await page.getByText('Debug Tools').dispatchEvent('click');
      await id('conclusion-lab').waitFor();
      await id('conclusion-lab').locator('summary').click();
      await id('conclusion-lab').getByRole('button', { name: label, exact: true }).click();
    };
    // Escape closes one thing at a time (a tip, then a window), so press until the menu is up
    const pause = async () => {
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(400);
        if (await id('pause-menu').count()) return;
      }
      throw new Error('the pause menu never opened');
    };
    const begin = async () => {
      if (await id('title-begin').count()) await id('title-begin').click();
      await page.getByText('Skip introduction', { exact: true }).click().catch(() => {});
      await page.getByText('Descend without an offering', { exact: true }).click();
      await lit(page);
      await page.waitForTimeout(300);
      const skip = page.locator('.descent-skip');
      if (await skip.count()) await skip.click().catch(() => {});
      await page.waitForTimeout(500);
    };
    const fits = async (sel) => {
      const over = await page.evaluate((s) => { const e = document.querySelector(s); return e ? e.scrollWidth - e.clientWidth : -1; }, sel);
      assert.ok(over <= 1, `${sel} is not wider than the screen (${over})`);
    };

    // a player who has finished runs, so nothing is held back
    const veteran = async () => {
      await page.addInitScript(() => {
        if (localStorage.getItem('spd_profile_v1')) return;
        const seen = { first: '2026-12-01', times: 1, heroClass: 'mage', name: 'Edda Pike' };
        localStorage.setItem('spd_profile_v1', JSON.stringify({ v: 1, flags: ['finished'], endings: { rekindled: seen, long_dark: seen, last_verse: seen, tenth_watch: seen, homecoming: seen, daylight: seen }, craft: ['singing_stone', 'hollow_met'] }));
      });
    };
    const open = async () => {
      await page.goto(BASE);
      await id('title-screen').waitFor({ timeout: 90000 });
      await begin();
    };
    const parts = {
      life: async () => {
      // --- a first visit: one button and a sentence
      await page.goto(BASE);
      await id('title-screen').waitFor({ timeout: 90000 });
      await page.waitForTimeout(600);
      await shot('01-title-first');
      assert.equal(await id('title-runs').count(), 0, 'a first-timer is not shown past runs');
      await fits('.spd-title');
      await begin();
      assert.equal(await id('title-screen').count(), 0);

      // --- a death: the scene, the summary, and it is settled
      await engine((e) => { for (let i = 0; i < 6; i++) e.waitTurn(); });
      await lab('Die: gnoll brute');
      await id('death-scene').waitFor();
      await page.waitForTimeout(1200);
      await shot('02-death');
      await page.locator('.spd-run-summary').waitFor({ timeout: 15000 });
      await page.waitForTimeout(800);
      await shot('03-death-summary');
      await fits('.spd-run-summary');
      const text = await page.locator('.spd-run-summary').innerText();
      assert.match(text, /Slain by gnoll brute/);
      const life = async () => JSON.parse(await store('spd_lifetime')).runs;
      assert.equal(await life(), 1);
      const embers = JSON.parse(await store('spd_hearth_v1')).embers;

      // --- the page closed right there: nothing is paid again, and the dead run is not picked up
      await page.reload();
      await id('title-screen').waitFor({ timeout: 90000 });
      await page.waitForTimeout(500);
      assert.equal(await life(), 1);
      assert.equal(JSON.parse(await store('spd_hearth_v1')).embers, embers);
      await shot('04-title-later');
      await id('title-runs').click();
      await id('archive').waitFor();
      await page.locator('.spd-run > summary').first().click();
      await shot('05-archive');
      await fits('.spd-modal');
      await page.keyboard.press('Escape');

      // --- one press starts another; it resumes past the title after a reload
      await id('title-begin').waitFor();
      await begin();
      await engine((e) => { for (let i = 0; i < 5; i++) e.waitTurn(); });
      await pause();
      await id('to-title').click();
      await id('title-screen').waitFor();
      assert.match(await id('title-begin').innerText(), /Continue/);
      await id('title-begin').click();
      await page.waitForTimeout(900);
      await page.reload();
      await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
      await page.waitForFunction(() => window.__spdDebug?.engine()?.state.turn > 0, null, { timeout: 30000 });
      await page.waitForTimeout(500);
      assert.equal(await id('title-screen').count(), 0, 'a run under way opens into itself');
      },
      crown: async () => {
        await open();
      // --- the Crown: what is offered depends on the run
      await lab('Crown, none');
      await id('crown-choice').waitFor();
      assert.equal(await id('crown-return').count(), 0, 'nothing to give back without having earned it');
      await shot('06-crown-none');
      await id('crown-leave').click();
      await id('ending-scene').waitFor();
      await page.waitForTimeout(700);
      await page.keyboard.press('Space');
      await id('ending-continue').click();
      await page.locator('.spd-run-summary').waitFor();
      await page.waitForTimeout(800);
      await shot('07-ending-summary');
      assert.match(await page.locator('.spd-run-summary').innerText(), /An ending you had not seen/);
      await id('play-again').click();
      await begin();
      },
      endings: async () => {
        await open();
      // --- each of the others, on its own run
      const others = { 'The Lamps Relit': 'rekindled', 'The Long Dark': 'long_dark', 'The Song Finished': 'last_verse', 'The Tenth Watch': 'tenth_watch', 'The Tenth Comes Home': 'homecoming' };
      let n = 8;
      for (const [title, which] of Object.entries(others)) {
        await lab(title);
        await id('ending-scene').waitFor();
        assert.equal(await id('ending-scene').getAttribute('data-ending'), which);
        await page.waitForTimeout(3300);
        await page.keyboard.press('Space');
        await page.waitForTimeout(900);
        await shot(`${String(n++).padStart(2, '0')}-${which}`);
        await id('ending-continue').click();
        await page.locator('.spd-run-summary').waitFor();
        await id('play-again').click();
        await begin();
      }
      },
      journal: async () => {
        await veteran();
        await open();
      // --- the journal and the new-run window, now there is something in them
      await pause();
      await id('pause-menu').getByRole('button', { name: /Journal/ }).click();
      await page.getByRole('button', { name: /^Endings/ }).click();
      await id('journal-endings').waitFor();
      assert.equal(await id('journal-endings').locator('.spd-inspect-box').count(), 6);
      await shot('13-journal-endings');
      await page.getByRole('button', { name: /^Fieldcraft/ }).click();
      await shot('14-journal-fieldcraft');
      await fits('.spd-modal');
      await page.keyboard.press('Escape');
      await pause();
      await id('to-title').click();
      await id('title-new').click();
      await id('origins').scrollIntoViewIfNeeded();
      await shot('15-new-run-origins');
      await fits('.spd-hero-select');
      await page.keyboard.press('Escape');
      await id('title-begin').click();

      // --- a trace of somebody
      await lab('Trace on this floor');
      await page.keyboard.press('Escape');
      const saw = await engine((e) => {
        const f = e.getFloor(), l = f.legacy;
        f.enemies.length = 0;
        const at = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => [l.x + x, l.y + y]).find(([x, y]) => f.tiles[y * f.width + x].type === 2) ?? [l.x, l.y];
        [e.state.hero.x, e.state.hero.y] = at;
        e.waitTurn();
        e.waitTurn();
        return l.met;
      });
      assert.ok(saw, 'walking up to the bones is enough');
      await page.waitForTimeout(1500);
      await shot('16-trace');
      },
    };
    await parts[part]();
    assert.deepEqual(errors, []);
    console.log(`${FORM} ${part}: ok`);
  } catch (e) {
    for (const p of browser.contexts().flatMap((c) => c.pages())) await p.screenshot({ path: path.join(OUT, `${FORM}-${part}-FAILED.png`) }).catch(() => {});
    console.error(FORM, part, e.stack || e, errors.slice(0, 5));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
};

(async () => {
  for (const part of ONLY ? [ONLY] : ['life', 'crown', 'endings', 'journal']) await run(part);
})();
