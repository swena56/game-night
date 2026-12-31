// Lucky Letters in two real browsers: one with the 3D studio, one without WebGL (the flat wheel). Everything you play
// with fits a phone screen, a flick spins the wheel to the same wedge on both, and letters, vowels, ❓, solving on the
// board and 🔒 locking in all work by touch and by keyboard.
//   node tests/lucky_studio_browser.js          (own server and temporary data; SHOTS=/dir saves pictures)
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PHRASES = ['BETTER LATE THAN NEVER', 'PIECE OF CAKE', 'HIDE AND SEEK', 'MOUNTAIN VIEW'];

(async () => {
  const root = path.resolve(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lucky-browser-'));
  const probe = net.createServer(); await new Promise((ok) => probe.listen(0, '127.0.0.1', ok));
  const port = probe.address().port; await new Promise((ok) => probe.close(ok));
  const wedge = path.join(dir, 'wedge'), want = (w) => fs.writeFileSync(wedge, String(w));
  want(500);
  // the real server, with four known phrases and a wheel that stops where the test says
  const rig = `
import runpy, sys
sys.path.insert(0, ${JSON.stringify(root)})
from games import lucky as L
L.PUZZLES = {"Phrase": ${JSON.stringify(PHRASES)}}
spin = L.Lucky.do_spin
def rigged(self, p, power=0.5):
    spin(self, p, power)
    w = open(${JSON.stringify(wedge)}).read()
    self.spin["wedge"] = self.wedges.index(int(w) if w.isdigit() else w)
L.Lucky.do_spin = rigged
runpy.run_path(${JSON.stringify(path.join(root, 'server.py'))}, run_name="__main__")`;
  const env = { ...process.env, PORT: String(port), PYTHONDONTWRITEBYTECODE: '1', ROOMS_FILE: path.join(dir, 'rooms'), WORLD_FILE: path.join(dir, 'world'), FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles') };
  const server = spawn('python3', ['-u', '-c', rig], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; for (const s of [server.stdout, server.stderr]) s.on('data', (d) => { out += d; });
  const base = `http://127.0.0.1:${port}`; let browser;
  const ok = (name) => console.log('ok   ' + name);
  try {
    for (let i = 0; ; i++) { try { if ((await fetch(base)).ok) break; } catch {} assert(i < 100 && server.exitCode == null, out); await sleep(150); }
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
    const errors = [], pages = [];
    for (const flat of [false, true]) {
      const cx = await browser.newContext({ viewport: { width: 485, height: 900 }, bypassCSP: true }), p = await cx.newPage();
      if (flat) await p.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : get.call(this, k, ...a); }; });
      p.on('pageerror', (e) => errors.push(`${flat ? 'flat' : '3d'}: ${e.message}`)); p.setDefaultTimeout(9000); pages.push(p);
      await p.goto(base);
    }
    const [host, guest] = pages, shot = async (p, name) => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
    await host.fill('#name', 'Ann'); await host.click('#createBtn'); await host.waitForFunction(() => S?.phase === 'lobby');
    await guest.fill('#name', 'Bo'); await guest.fill('#code', await host.evaluate(() => S.code)); await guest.click('#joinBtn');
    await host.waitForFunction(() => S?.players.length === 2);
    await host.evaluate(() => act('settings', { settings: { game: 'lucky' } })); await host.waitForFunction(() => S.settings.game === 'lucky');
    const classic = process.env.CLASSIC === '1';
    if (classic) for (const p of pages) await p.emulateMedia({ reducedMotion: 'reduce' });
    await host.evaluate((classic) => act('settings', { settings: classic
      ? { mode: 'classic', rounds: 2, clock: 0 } : { rounds: 3, clock: 0 } }), classic);
    await host.evaluate(() => act('start'));
    for (const p of pages) { await p.waitForSelector('#lkSpin', { state: 'attached' }); await p.evaluate(() => document.querySelector('#tipCard button.primary')?.click()); }
    await host.waitForFunction(() => UI.lucky._test.gfx(), null, { timeout: 15000 });
    assert(await guest.evaluate(() => !UI.lucky._test.gfx() && document.querySelector('#lkSvgWheel')), 'no WebGL: the flat wheel');
    ok('3D for one, the flat wheel for the other');
    await sleep(500);

    const L = (p, f) => p.evaluate(f);
    const stage = (p, s) => p.waitForFunction((s) => S.lucky.stage === s, s, { timeout: 9000 });
    const turnOf = async () => ((await L(host, () => S.turn === S.me.id)) ? [host, guest] : [guest, host]);
    const answer = async () => { const m = await L(host, () => S.lucky.board.split(' ').map((w) => w.length).join()); return PHRASES.find((x) => x.split(' ').map((w) => w.length).join() === m); };
    const tap = (p, ch) => p.click(`.lk-key[data-ch="${ch}"]`);
    const fillIn = async (p, text, keys) => {   // the blanks only, by the keypad or a real keyboard
      const mask = await L(p, () => S.lucky.board);
      for (const [k, c] of [...mask].entries()) if (c === '_') { if (keys) await p.keyboard.press(text[k].toLowerCase()); else await tap(p, text[k]); }
    };
    // a flick at a real finger's speed (the software-drawn 3D here is too slow for the driver's own mouse to do one)
    const flick = (p, back) => p.evaluate((d) => {
      const st = document.querySelector('#lkStage'), b = st.getBoundingClientRect(), y = b.top + b.height * 0.35, x = b.left + b.width / 2;
      const send = (type, at) => st.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: type === 'pointermove' ? -1 : 0, clientX: at, clientY: y }));
      const wait = (ms) => { const t = performance.now(); while (performance.now() - t < ms); };
      send('pointerdown', x - d * 60);
      for (let i = 1; i <= 5; i++) { wait(12); send('pointermove', x - d * (60 - i * 26)); }
      send('pointerup', x + d * 70);
    }, back ? -1 : 1);

    // -- everything on one screen
    let [cur, other] = await turnOf();
    if (classic) {
      assert.equal(await L(cur, () => S.lucky.pick), null);
      await cur.click('#lkSpin'); await stage(cur, 'wheel');
      assert.equal(await L(cur, () => S.lucky.spin.secs), 4);
      const before = await L(cur, () => UI.lucky._test.angle());
      await sleep(600);
      assert.equal(await L(cur, () => UI.lucky._test.angle()), before);
      await stage(cur, 'letter');
      const ch = [...await answer()].find((c) => !'AEIOU '.includes(c));
      await tap(cur, ch); await stage(cur, 'spin');
      assert.equal(await L(cur, () => UI.lucky._test.flips()), 1); // Only the score tally timer.
      for (let n = 1; n <= 2; n++) {
        await host.waitForFunction((n) => S.lucky.round === n && S.lucky.stage === 'spin', n);
        const [active] = await turnOf();
        await active.waitForFunction(() => S.turn === S.me.id);
        await active.evaluate((guess) => act('solve', { guess }), await answer());
      }
      await guest.waitForFunction(() => S.phase === 'over');
      assert.equal(await L(guest, () => S.lucky.grand), null);
      assert.deepEqual(errors, []);
      ok('Classic and reduced motion');
      return;
    }
    for (const p of pages) {
      const low = await L(p, () => {
        const dock = document.querySelector('#dock'), end = dock && getComputedStyle(dock).display !== 'none' ? dock.getBoundingClientRect().top : innerHeight;
        return ['#lkStage', '#lkBoard', '#lkBtns', '#lkKeys', '#lkPods'].map((q) => [q, Math.round(document.querySelector(q).getBoundingClientRect().bottom), Math.round(end)]).filter(([, b, e]) => b > e);
      });
      assert.deepEqual(low, [], 'below the first screen at 485×900');
    }
    ok('stage, board, buttons, keypad and players all fit 485×900 without scrolling');
    await shot(cur, 'turn'); await shot(other, 'waiting');

    assert(await host.evaluate(() => LETTER_KEY_GAMES.includes('lucky')), 'typing P must not pause a game against bots');

    // -- idle drawing
    if (await L(host, () => UI.lucky._test.gfx().low === false)) {
      const d0 = await L(host, () => UI.lucky._test.gfx().draws()); await sleep(2000);
      const d = (await L(host, () => UI.lucky._test.gfx().draws())) - d0;
      assert(d <= 28, `idle: ${d} frames in 2 s`); ok(`an idle studio draws ${d} frames in 2 s`);
    }

    // -- a flick, seen on both; while it turns the other player starts filling in the answer
    const ans = await answer();
    const prediction = [...ans].find((c) => !'AEIOU '.includes(c));
    await tap(other, prediction);
    await other.waitForFunction((ch) => S.lucky.pick.mine === ch, prediction);
    assert.equal(await L(cur, () => S.lucky.pick.mine), null);
    await flick(cur); await stage(cur, 'wheel');
    await other.click('#lkLock');
    for (const ch of ans.replace(/ /g, '').slice(0, 6)) await tap(other, ch);
    await sleep(900); await shot(host, 'spinning');
    await Promise.all([stage(cur, 'letter'), stage(other, 'letter')]); await sleep(1300);
    const [a, b] = await Promise.all(pages.map((p) => L(p, () => { const n = S.lucky.wedges.length, t = Math.PI * 2, x = ((-UI.lucky._test.angle() % t) + t) % t; return S.lucky.wedges[Math.floor((x / t) * n)].value; })));
    assert.deepEqual([a, b], [500, 500]); ok('a flick lands on the server\'s wedge on both screens');
    await shot(cur, 'call'); await shot(other, 'solving');

    // -- a letter; the half-typed answer keeps its other letters
    const first = [...ans].find((c) => !'AEIOU '.includes(c)), n = [...ans].filter((c) => c === first).length;
    await tap(cur, first); await stage(cur, 'spin');
    assert.equal(await L(cur, () => S.lucky.bank[S.me.id]), 500 * n);
    await other.waitForFunction((c) => S.lucky.called.includes(c), first);
    assert.equal(await L(other, () => S.lucky.pick.won), 150);
    const typed = await L(other, () => { const v = UI.lucky._test.solving(); return Object.values(v.fill).join(''); });
    assert.equal(typed, [...ans.replace(/ /g, '').slice(0, 6)].filter((c) => c !== first).join('')); ok('typed letters stay when the board changes');
    // finish it and lock it in
    for (let i = 0; i < 6; i++) await other.keyboard.press('Backspace');
    await L(other, () => { document.querySelector('#lkCancel').click(); }); await other.click('#lkLock');
    await L(other, () => { const v = UI.lucky._test.solving(); v.fill = {}; v.cur = v.slots[0]; });
    await fillIn(other, ans, true); await other.keyboard.press('Enter');
    await other.waitForFunction(() => S.lucky.locks.mine);
    await cur.waitForFunction(() => S.lucky.locks.in.length === 1);
    assert(!(await L(cur, () => JSON.stringify(S))).includes(ans), 'the spinner\'s screen never holds the locked answer');
    ok('a locked answer shows only to its owner'); await shot(other, 'locked');

    // -- buy a vowel, then ❓ by holding the button
    const v = [...ans].find((c) => 'AEIOU'.includes(c));
    await cur.click('#lkBuy'); await stage(cur, 'vowel'); await tap(cur, v); await stage(cur, 'spin'); ok('buying a vowel');
    want('mystery');
    await cur.hover('#lkSpin'); await cur.mouse.down(); await sleep(700); await cur.mouse.up();
    await stage(cur, 'wheel');
    const secs = await L(cur, () => S.lucky.spin.secs); assert(secs > 2.85 && secs <= 3.5, `a held button spins longer (${secs})`);
    await stage(cur, 'letter'); await cur.waitForTimeout(400);
    const second = [...ans].find((c) => !'AEIOU '.includes(c) && c !== first);
    await cur.keyboard.press(second.toLowerCase()); await stage(cur, 'mystery'); await shot(cur, 'mystery');
    const bank = await L(cur, () => S.lucky.bank[S.me.id]); await cur.click('#lkTake'); await stage(cur, 'spin');
    assert.equal(await L(cur, () => S.lucky.bank[S.me.id]), bank + 500); ok('❓ take 500');

    // -- solve on the board
    await cur.click('#lkSolveBtn'); await fillIn(cur, ans); await shot(cur, 'filled'); await cur.click('#lkSubmit');
    await stage(cur, 'solved'); await sleep(700); await shot(cur, 'solved');
    assert(await L(other, () => S.lucky.total[S.me.id] >= 250), 'the lock paid'); ok('solving on the board, and the lock pays');

    // -- the second puzzle: higher stakes, and the other wheel flicked backwards
    await cur.waitForFunction(() => S.lucky.round === 2 && S.lucky.stage === 'spin', null, { timeout: 9000 });
    assert.equal(await L(cur, () => S.lucky.wedges[0].value), 750); want(500);
    [cur, other] = await turnOf(); await sleep(300);
    await flick(cur, true); await stage(cur, 'letter'); await sleep(300);
    const at = await L(cur, () => { const k = S.lucky.wedges.length, t = Math.PI * 2, x = ((-UI.lucky._test.angle() % t) + t) % t; return S.lucky.wedges[Math.floor((x / t) * k)].value; });
    assert.equal(at, 750); ok('the stakes rise, and a backwards flick lands right too');
    // A trailing player can get a second chance.
    await tap(cur, 'Q'); await cur.waitForFunction(() => S.lucky.stage === 'spin');
    if (await L(cur, () => S.turn === S.me.id)) {
      await cur.click('#lkSpin'); await stage(cur, 'letter'); await tap(cur, 'Z');
    }
    await cur.waitForFunction(() => S.turn !== S.me.id);
    want('bust'); [cur, other] = await turnOf(); await cur.keyboard.press('Space'); await stage(cur, 'wheel');
    await cur.waitForFunction(() => S.lucky.stage !== 'wheel', null, { timeout: 9000 }); await sleep(350); await shot(host, 'bust'); ok('Space spins');

    // -- the GPU context goes away: 3D comes back, or the flat wheel takes over
    await L(host, () => UI.lucky._test.gfx().renderer.forceContextLoss()); await sleep(1500);
    assert(await L(host, () => !!UI.lucky._test.gfx() || !document.querySelector('#lkSvg').hidden), 'a wheel is showing after a lost context'); ok('a lost GPU context leaves a working wheel');
    for (const [width, height] of [[360, 740], [390, 844], [844, 390], [1366, 850], [485, 900]]) {
      await guest.setViewportSize({ width, height }); await sleep(450);
      await shot(guest, 'layout-' + width);
      const bad = await guest.evaluate(() => {
        const boxes = ['lkBoard','lkBtns','lkKeys'].map((id) => document.getElementById(id).getBoundingClientRect());
        return boxes.some((b) => b.bottom > innerHeight || b.left < 0 || b.right > innerWidth || b.height < 1);
      });
      assert(!bad, 'controls on screen at ' + width);
    }
    for (let i = 2; i <= 3; i++) {
      await host.waitForFunction((n) => S.lucky.round === n && S.lucky.stage === 'spin', i);
      const [active] = await turnOf();
      await active.waitForFunction(() => S.turn === S.me.id);
      await active.evaluate((guess) => act('solve', { guess }), await answer());
    }
    await Promise.all(pages.map((p) => stage(p, 'grand')));
    const solution = await answer();
    await shot(guest, 'grand');
    await guest.click('#lkSolveBtn'); await fillIn(guest, solution, true); await guest.click('#lkSubmit');
    await host.waitForFunction(() => S.lucky.grand.in.length === 1);
    assert.equal(await L(host, () => S.lucky.grand.mine), null);
    await host.evaluate((guess) => act('grand', { guess }), solution);
    await guest.waitForSelector('.lk-finish');
    assert.equal(await guest.locator('.lk-finish').count(), 2);
    await shot(guest, 'results'); ok('private finale and score reveal');
    assert.deepEqual(errors, []); ok('no script errors');
  } catch (e) {
    console.log('FAIL ' + (e.stack || e)); process.exitCode = 1;
    console.log(out.split('\n').slice(-6).join('\n'));
    for (const [i, p] of (browser?.contexts() || []).flatMap((c) => c.pages()).entries()) { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, `fail${i}.png`) }).catch(() => {}); }
  } finally { await browser?.close(); server.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
})();
