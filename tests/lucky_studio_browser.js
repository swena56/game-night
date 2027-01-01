// Lucky Letters in real browsers, against the real server with a wheel that stops where the test says.
//   node tests/lucky_studio_browser.js            every part, two at a time (SHOTS=/dir saves pictures)
//   node tests/lucky_studio_browser.js play       one part: play, show, sizes, ending, boost, robust, wager, edit, bonus or classic
// play     two people, one with the 3D studio and one without WebGL: Toss-Up, a flick, letters, a vowel, a locked answer
// show     every other stage of a show, the sheet (rules, looks, sound, trophies) and the report at the end
// sizes    nothing is cut off, hidden or too small to press on fourteen screens in eight stages, and no key lies under another button
// ending   what your hand feels on your own spin, near-misses that are true, the winner's moment, and the end card on every screen
// boost    a Boost wedge: your own is played to the end, and somebody else's says whose it is
// robust   a reload while the wheel turns, a lost GPU context, double presses, low graphics, reduced motion, a watcher
// wager    two private wagers, a winning pair, a play-along solve and the finished report
// edit     tapping a blank, editing, live reveals and reviewing your own lock
// bonus    the Bonus Round's letters: full slots, taking one out, a Wild, the keyboard, a reload and a clock that runs out
// classic  the original format, with reduced motion
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), net = require('node:net'), os = require('node:os'), path = require('node:path');
const { chromium } = require('playwright-core');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const root = path.resolve(__dirname, '..');
const PHRASES = ['BETTER LATE THAN NEVER', 'PIECE OF CAKE', 'HIDE AND SEEK', 'MOUNTAIN VIEW', 'PRACTICE MAKES PERFECT', 'BREAKFAST IN BED', 'ROCK AND ROLL', 'THE EARLY BIRD CATCHES THE WORM'];

// the real server; <dir>/wedge says where the wheel stops, and code in <dir>/cmd.py runs next to the game, under its lock
const RIG = (dir) => `
import os, runpy, sys, threading, time, traceback
sys.path.insert(0, ${JSON.stringify(root)})
from games import lucky as L
d = ${JSON.stringify(dir)}
L.PUZZLES = {"Phrase": ${JSON.stringify(PHRASES)}}
L.LENGTHS = {}
L.running_order = lambda style, n, rng: ["classic"] * n   # (the kinds have a test of their own, lucky_rounds.py)
spin = L.Lucky.do_spin
def rigged(self, p, power=0.5):
    spin(self, p, power)
    w = open(os.path.join(d, "wedge")).read()
    w = int(w) if w.isdigit() else w
    if w in self.wedges:
        self.spin["wedge"] = self.wedges.index(w)
L.Lucky.do_spin = rigged
def listen():
    f, o = os.path.join(d, "cmd.py"), os.path.join(d, "cmd.out")
    while True:
        time.sleep(.02)
        if not os.path.exists(f):
            continue
        code = open(f).read(); os.remove(f); out = ""
        try:
            r = list(sys.modules["__main__"].ROOMS.values())[-1]
            with r.cond:
                env = {"r": r, "g": r.game, "p": [q for q in r.players.values() if not q.bot], "bots": [q for q in r.players.values() if q.bot], "time": time, "L": L}
                def land(w, who=None):
                    """a spin that has already stopped on wedge w"""
                    g, who = r.game, who or env["p"][0]
                    r.turn, g.stage = who.id, "spin"; g.do_spin(who, .5); g.spin["wedge"] = g.wedges.index(w); g.spin["end"] = time.time(); g.resolve_spin()
                def hold():
                    """nobody's clock runs out and no computer player moves while the test looks"""
                    r.deadline = r.bot_at = time.time() + 900
                env.update(land=land, hold=hold); exec(code, env); out = str(env.get("out", "ok")); r.bump()
        except Exception:
            out = traceback.format_exc()
        open(o + ".tmp", "w").write(out); os.rename(o + ".tmp", o)
threading.Thread(target=listen, daemon=True).start()
runpy.run_path(${JSON.stringify(path.join(root, 'server.py'))}, run_name="__main__")`;

const SPIN = `g.new_round() if g.round == 0 else None
g.kind, g.category, g.answer, g.called = "classic", "Everyday Sayings", "THE EARLY BIRD CATCHES THE WORM", set("TRH")
g.wedges = g.wheel("classic"); r.begin_turn(p[0].id); g.stage = "spin"; g.spin = g.wedge = g.last_answer = None
g.bank[p[0].id], g.total[p[0].id] = 1850, 2300; hold()\n`;
const STAGES = {
  spin: SPIN, letter: SPIN + 'land(900); hold()', free: SPIN + 'land("free"); hold()', mystery: SPIN + 'g.kind = "mystery"; g.wedges = g.wheel("mystery"); land("mystery"); g.call_letter(p[0], "S"); hold()',
  solved: SPIN + 'g.solve(p[0], g.answer); hold()', vote: 'g.open_vote(); hold()', wager: 'g.start_wager(); hold()',
  grand: 'g.start_grand(); g.grand_end = time.time() + 900; hold()',
  bonus_pick: 'g.bonus = {"p": p[0].id, "prize": 0, "picks": [], "won": None, "tries": 0, "looks": 0, "along": {}, "right": [], "wild": True}; g.open_bonus(); land(10000); hold()',
};

async function open() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lucky-browser-')), probe = net.createServer(); await new Promise((ok) => probe.listen(0, '127.0.0.1', ok));
  const port = probe.address().port; await new Promise((ok) => probe.close(ok));
  const want = (w) => fs.writeFileSync(path.join(dir, 'wedge'), String(w)); want(500);
  const env = { ...process.env, PORT: String(port), PYTHONDONTWRITEBYTECODE: '1', ROOMS_FILE: path.join(dir, 'rooms'), WORLD_FILE: path.join(dir, 'world'), FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles') };
  const server = spawn('python3', ['-u', '-c', RIG(dir)], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; for (const s of [server.stdout, server.stderr]) s.on('data', (d) => { out += d; });
  const base = `http://127.0.0.1:${port}`, errors = [];
  for (let i = 0; ; i++) { try { if ((await fetch(base)).ok) break; } catch {} assert(i < 100 && server.exitCode == null, out); await sleep(120); }
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const x = {
    want, errors, browser, log: () => out,
    /** run python next to the game; what it leaves in `out` comes back */
    async cmd(code) {
      const f = path.join(dir, 'cmd.py'), o = path.join(dir, 'cmd.out'); fs.rmSync(o, { force: true }); fs.writeFileSync(f + '.tmp', code); fs.renameSync(f + '.tmp', f);
      for (let i = 0; i < 300; i++) { await sleep(25); if (fs.existsSync(o)) { const t = fs.readFileSync(o, 'utf8'); assert(!/Traceback/.test(t), t); return t; } }
      throw new Error('the rig did not answer');
    },
    answer: () => x.cmd('out = g.final_answer if g.stage in ("wager", "final") else g.answer'),
    async page(name, { w = 485, h = 900, flat = false, calm = false, prefs = null, host = true } = {}) {
      const cx = await browser.newContext({ viewport: { width: w, height: h }, bypassCSP: true, reducedMotion: calm ? 'reduce' : 'no-preference' }), p = await cx.newPage();
      if (flat) await p.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : get.call(this, k, ...a); }; });
      await p.addInitScript((prefs) => { if (!localStorage.getItem('seen:lucky')) { localStorage.setItem('seen:lucky', '1'); if (prefs) localStorage.setItem('unmask.prefs', JSON.stringify(prefs)); } }, prefs);
      p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`)); p.setDefaultTimeout(12000); await p.goto(base); await p.fill('#name', name);
      if (host) { await p.click('#createBtn'); await p.waitForFunction(() => S?.phase === 'lobby'); await p.evaluate(() => act('settings', { settings: { game: 'lucky' } })); }
      return p;
    },
    async start(p, settings, bots = []) {
      await p.evaluate(async ([settings, bots]) => { await act('settings', { settings }); for (const level of bots) await act('add_bot', { level }); await act('start'); }, [settings, bots]);
      await p.waitForFunction(() => S.phase === 'playing' && document.querySelector('#lkRoot'));
      await p.evaluate(() => document.querySelector('#tipCard button.primary')?.click());
    },
    close: async () => { await browser.close().catch(() => {}); server.kill(); fs.rmSync(dir, { recursive: true, force: true }); },
  };
  return x;
}
const ok = (name) => console.log('ok   ' + name);
const shot = async (p, name) => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
const L = (p, f, a) => p.evaluate(f, a);
const stage = (p, s) => p.waitForFunction((s) => S.lucky.stage === s, s);
const tap = (p, ch) => p.click(`.lk-key[data-ch="${ch}"]`);
const wedgeNow = (p) => L(p, () => { const n = S.lucky.wedges.length, t = Math.PI * 2, x = ((-UI.lucky._test.angle() % t) + t) % t; return S.lucky.wedges[Math.floor((x / t) * n)].value; });
const mask = (p) => L(p, () => (S.lucky.final?.mask || S.lucky.board));
/** the blanks only, by the keypad or a real keyboard */
async function fillIn(p, text, keys) { const m = await mask(p); for (const [k, c] of [...m].entries()) if (c === '_') { if (keys) await p.keyboard.press(text[k].toLowerCase()); else await tap(p, text[k]); } }
// a flick at a real finger's speed (the software-drawn 3D here is too slow for the driver's own mouse to do one)
const flick = (p, back) => p.evaluate((d) => {
  const st = document.querySelector('#lkStage'), b = st.getBoundingClientRect(), y = b.top + b.height * 0.3, x = b.left + b.width / 2;
  const send = (type, at) => st.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: type === 'pointermove' ? -1 : 0, clientX: at, clientY: y }));
  const wait = (ms) => { const t = performance.now(); while (performance.now() - t < ms); };
  send('pointerdown', x - d * 60);
  for (let i = 1; i <= 5; i++) { wait(12); send('pointermove', x - d * (60 - i * 26)); }
  send('pointerup', x + d * 70);
}, back ? -1 : 1);

const SCREENS = [[320, 568], [360, 640], [360, 740], [390, 844], [412, 915], [485, 900], [768, 1024], [667, 375], [844, 390], [915, 412], [1024, 768], [1366, 650], [1366, 768], [1920, 1080]];

const PARTS = {
  async play(x) {
    const host = await x.page('Ann'), guest = await x.page('Bo', { flat: true, host: false }), pages = [host, guest];
    await guest.fill('#code', await L(host, () => S.code)); await guest.click('#joinBtn'); await host.waitForFunction(() => S?.players.length === 2);
    await x.start(host, { rounds: 2, clock: 0, bonus: false, final: 'none' });
    await guest.waitForSelector('#lkRoot'); await L(guest, () => document.querySelector('#tipCard button.primary')?.click());
    await host.waitForFunction(() => UI.lucky._test.gfx(), null, { timeout: 15000 });
    assert(await L(guest, () => !UI.lucky._test.gfx() && !document.querySelector('#lkSvg').hidden), 'no WebGL: the flat wheel'); ok('3D for one, the flat wheel for the other');

    // -- the Toss-Up: whoever buzzes answers, and starts
    await stage(guest, 'speed'); assert.equal(await L(guest, () => S.lucky.kind), 'tossup');
    await guest.keyboard.press('Space'); await host.waitForFunction(() => S.lucky.buzzer && S.lucky.buzzer !== S.me.id);
    assert(await L(host, () => document.querySelector('#lkBuzz').hidden), 'one buzzer at a time');
    let ans = await x.answer(); for (const p of pages) assert(!(await L(p, () => JSON.stringify(S))).includes(ans), 'the answer is never sent');
    await fillIn(guest, ans, true); await guest.keyboard.press('Enter'); await stage(host, 'solved');
    assert.equal(await L(guest, () => S.lucky.total[S.me.id]), 1000); await shot(guest, 'tossup');
    await host.waitForFunction(() => S.lucky.round === 1 && S.lucky.stage === 'spin', null, { timeout: 15000 });
    assert(await L(guest, () => S.turn === S.me.id)); ok('a Toss-Up by keyboard: buzz, answer, and the first spin');
    let cur = guest, other = host; ans = await x.answer();

    for (const p of pages) {
      const low = await L(p, () => { const dock = document.querySelector('#dock'), end = dock && getComputedStyle(dock).display !== 'none' ? dock.getBoundingClientRect().top : innerHeight;
        return ['#lkStage', '#lkBoard', '#lkBtns', '#lkKeys', '#lkPods'].map((q) => [q, Math.round(document.querySelector(q).getBoundingClientRect().bottom), Math.round(end)]).filter(([, b, e]) => b > e); });
      assert.deepEqual(low, [], 'below the first screen at 485×900');
    }
    ok('stage, board, buttons, keypad and podiums all fit 485×900 without scrolling');
    assert(await L(host, () => LETTER_KEY_GAMES.includes('lucky')), 'typing P must not pause a game against bots');
    await sleep(3200);   // the round's card and the host have gone
    const low = await L(host, () => UI.lucky._test.gfx().low), d0 = await L(host, () => UI.lucky._test.gfx().draws()); await sleep(2000);
    const d = (await L(host, () => UI.lucky._test.gfx().draws())) - d0; assert(low || d <= 28, `idle: ${d} frames in 2 s`); ok(`an idle studio draws ${d} frames in 2 s`);

    // -- a flick, seen on both; while it turns the other player predicts and starts filling in the answer
    const cons = [...new Set(ans)].filter((c) => !'AEIOU '.includes(c)), first = cons[0], many = [...ans].filter((c) => c === first).length;
    await tap(other, first); await other.waitForFunction((ch) => S.lucky.pick.mine === ch, first); assert.equal(await L(cur, () => S.lucky.pick.mine), null);
    await flick(cur); await stage(cur, 'wheel'); await other.click('#lkLock');
    for (const ch of ans.replace(/ /g, '').slice(0, 6)) await tap(other, ch);
    await Promise.all([stage(cur, 'letter'), stage(other, 'letter')]); await sleep(1500);
    assert.deepEqual(await Promise.all(pages.map(wedgeNow)), [500, 500]); ok('a flick lands on the server\'s wedge on both screens'); await shot(host, 'landed');
    await cur.evaluate((ch) => { for (let i = 0; i < 3; i++) document.querySelector(`.lk-key[data-ch="${ch}"]`).click(); }, first); await stage(cur, 'spin');
    assert.deepEqual(await L(cur, () => [S.lucky.bank[S.me.id], S.lucky.called.length]), [500 * many, 1], 'three quick presses call one letter'); ok('three quick presses call one letter');
    await other.waitForFunction((c) => S.lucky.called.includes(c), first); assert.equal(await L(other, () => S.lucky.pick.won), 150);
    assert.equal(await L(other, () => Object.values(UI.lucky._test.solving().fill).join('')), [...ans.replace(/ /g, '').slice(0, 6)].filter((c) => c !== first).join('')); ok('typed letters stay when the board changes');
    for (let i = 0; i < 6; i++) await other.keyboard.press('Backspace');
    await L(other, () => { const v = UI.lucky._test.solving(); v.fill = {}; v.cur = v.slots[0]; }); await fillIn(other, ans, true); await other.keyboard.press('Enter');
    await other.waitForFunction(() => S.lucky.locks.mine); await cur.waitForFunction(() => S.lucky.locks.in.length === 1);
    assert(!(await L(cur, () => JSON.stringify(S))).includes(ans), 'the spinner\'s screen never holds the locked answer'); ok('a locked answer shows only to its owner');

    // -- a vowel, then a spin by holding the button
    const v = [...ans].find((c) => 'AEIOU'.includes(c)); await cur.click('#lkBuy'); await stage(cur, 'vowel'); await tap(cur, v); await stage(cur, 'spin'); ok('buying a vowel');
    x.want('wild'); await cur.hover('#lkSpin'); await cur.mouse.down(); await sleep(700); await cur.mouse.up(); await stage(cur, 'wheel');
    const secs = await L(cur, () => S.lucky.spin.secs); assert(secs > 2.7 && secs <= 3.6, `a held button spins longer (${secs})`); await stage(cur, 'spin'); ok('a held button spins longer, and WILD keeps the turn');
    await sleep(900); await cur.click('#lkSolveBtn'); await fillIn(cur, ans); await cur.click('#lkSubmit'); await stage(cur, 'solved'); await sleep(900); await shot(host, 'solved');
    assert(await L(other, () => S.lucky.total[S.me.id] >= 250), 'the lock paid'); ok('solving on the board, and the lock pays');

    // -- the second puzzle: higher stakes, and the wheel flicked backwards
    await cur.waitForFunction(() => S.lucky.round === 2 && S.lucky.stage === 'spin', null, { timeout: 15000 }); x.want(500);
    [cur, other] = (await L(host, () => S.turn === S.me.id)) ? [host, guest] : [guest, host]; await sleep(300);
    const rate = await L(cur, () => S.lucky.wedges[0].value); assert.equal(rate, 1000); await flick(cur, true); await stage(cur, 'letter'); await sleep(500); assert.equal(await wedgeNow(cur), 1000); ok('the stakes rise, and a backwards flick lands right too');
    ans = await x.answer(); await x.cmd('r.turn = g.seats[0]; g.stage = "spin"'); await host.evaluate((guess) => act('solve', { guess }), ans); await guest.waitForFunction(() => S.phase === 'over'); ok('no finale: the last puzzle ends the show');
  },

  async show(x) {
    const p = await x.page('Ann', { flat: true, w: 1366, h: 768 }); await x.start(p, { rounds: 1, clock: 0 }, ['normal', 'hard']);
    const see = async (...ids) => { await p.waitForFunction((ids) => ids.every((i) => { const b = document.getElementById(i); return b && b.offsetParent && !b.disabled; }), ids); };
    await x.cmd(SPIN); await see('lkSpin', 'lkBuy', 'lkSolveBtn'); await shot(p, 'show-spin');
    // the sheet: four tabs, looks that open by playing, volumes, Esc
    await p.click('#lkInfo'); assert((await p.textContent('.lk-sheet-b')).includes('Tonight')); await p.click('[data-tab="look"]');
    await p.click('[data-id="wheel:neon"]'); assert.equal(await L(p, () => LuckyMore.look().wheel), 'classic', 'a locked look stays locked');
    await L(p, () => { for (let i = 0; i < 3; i++) LuckyMore.count('solves'); LuckyMore.count('right', 40); LuckyMore.close(); LuckyMore.open('look'); });
    await p.click('[data-id="wheel:neon"]'); await p.click('[data-id="podium:chrome"]'); await p.waitForFunction(() => S.lucky.styles[S.me.id]?.podium === 'chrome' && document.querySelector('.lk-pod.me').dataset.podium === 'chrome');
    assert.equal(await L(p, () => LuckyMore.look().wheel), 'neon'); await p.click('[data-tab="sound"]'); await p.fill('.lk-vol input >> nth=0', '20'); assert.equal(await L(p, () => JSON.parse(localStorage.getItem('lk.mix')).music), 0.2);
    await p.click('.lk-switch >> nth=0'); assert.equal(await L(p, () => LuckyHost.opts.on), false); await p.click('.lk-switch >> nth=0');
    await p.click('[data-tab="trophies"]'); assert(await p.locator('.lk-badges div').count() >= 15); await p.keyboard.press('Escape'); assert(await L(p, () => document.querySelector('#lkSheet').hidden)); ok('the sheet: rules, looks, volumes, host, trophies');
    // a flicked spin whose first frame is stamped before its start: the wheel has to stay a wheel
    assert.deepEqual(await L(p, () => [UI.lucky._test.curve(-0.001, 0), UI.lucky._test.curve(0, 0), UI.lucky._test.curve(1, 0)]), [0, 0, 1]);
    await x.cmd(SPIN); await see('lkSpin'); await L(p, () => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => raf.call(window, (t) => f(t - 40)); window.__bad = 0; window.__n = 0;
      const look = () => { window.__n++; const c = document.querySelector('#lkSvgWheel'); if (!Number.isFinite(UI.lucky._test.angle()) || /NaN/.test(c?.style.transform || '') || (c && !/rotate/.test(c.style.transform))) window.__bad++; if (window.__n < 90) raf.call(window, look); else window.requestAnimationFrame = raf; }; raf.call(window, look); });
    await flick(p); await stage(p, 'wheel'); await p.waitForFunction(() => window.__n >= 90); assert.equal(await L(p, () => window.__bad), 0); ok('a flicked wheel never vanishes, even when a frame is late');
    // the keyboard on your own turn, and what a vacation looks like once it's won
    await x.cmd(SPIN); await see('lkBuy', 'lkSolveBtn'); await L(p, () => document.activeElement?.blur()); await p.keyboard.press('s'); await p.waitForFunction(() => UI.lucky._test.solving()?.open); await p.keyboard.press('Escape');
    await p.waitForFunction(() => !UI.lucky._test.solving()?.open); await p.keyboard.press('b'); await stage(p, 'vowel'); ok('S solves and B buys a vowel');
    await L(p, () => { const d = JSON.parse(JSON.stringify(gameInfo('lucky').trips)); if (d.maui[1] !== 'Maui Beach Resort' || d.maui[2] !== 1600) throw new Error('trips'); });
    // while your own wheel turns the row says what's at stake; a Bankrupt is said once; the answer button counts what's missing
    await x.cmd(SPIN); await see('lkSpin'); x.want('bust'); await L(p, () => { window.__twice = 0; window.__word = 0; const look = () => { const w = document.querySelector('.lk-word.bad'), r = document.querySelector('#lkResult'); if (w) { window.__word++; if (!r.hidden && getComputedStyle(r).visibility !== 'hidden') window.__twice++; } window.__look = requestAnimationFrame(look); }; look(); });
    await p.click('#lkSpin'); await stage(p, 'wheel'); await p.waitForFunction(() => /rides on this spin/.test(document.querySelector('#lkCardT').textContent) && document.querySelector('#lkCard').offsetParent); assert.equal(await p.textContent('#lkCardW'), '1,850');
    await p.waitForFunction(() => window.__word > 5); await sleep(500); assert.equal(await L(p, () => { cancelAnimationFrame(window.__look); return window.__twice; }), 0); x.want(500); ok('what rides on a spin, and BANKRUPT said once');
    await x.cmd(SPIN); await see('lkSolveBtn'); await p.click('#lkSolveBtn'); const todo = (await mask(p)).split('_').length - 1; assert.equal(await p.textContent('#lkSubmit'), `${todo} letters to go`); await tap(p, 'E'); assert.equal(await p.textContent('#lkSubmit'), `${todo - 1} letters to go`); await p.keyboard.press('Escape'); ok('the answer button counts what is missing');
    // a Free Spin: a letter first, then the wheel again; and a called letter is blacked out, with no mark on it
    await x.cmd(SPIN + 'g.tickets = {}; land("free"); hold()'); await stage(p, 'letter'); assert.match(await p.textContent('#lkCardT'), /spin again/);
    await tap(p, 'Z'); await stage(p, 'spin'); assert(await L(p, () => S.turn === S.me.id && !S.lucky.tickets.length), 'a wrong letter on a Free Spin keeps the turn');
    await sleep(600);   // (the key fades from white)
    assert.deepEqual(await L(p, () => ['T', 'Z'].map((c) => { const k = document.querySelector(`.lk-key[data-ch="${c}"]`), s = getComputedStyle(k); return [s.backgroundColor, s.textDecorationLine, getComputedStyle(k, '::after').content]; })), Array(2).fill(['rgb(5, 3, 15)', 'none', 'none'])); ok('a Free Spin, and called letters are blacked out');
    // the wedges that ask for a choice
    await x.cmd(STAGES.mystery); await see('lkTake', 'lkFlip'); const bank = await L(p, () => S.lucky.bank[S.me.id]); await p.click('#lkTake'); await stage(p, 'spin'); assert.equal(await L(p, () => S.lucky.bank[S.me.id]), bank + 750); ok('a mystery: take the sure thing');
    await x.cmd(SPIN + 'g.tickets = {}; g.total = {i: 5000 for i in g.total}; g.total[p[0].id] = 300; land("bust")'); await p.waitForFunction(() => S.turn !== S.me.id || S.lucky.stage === 'risk');
    assert.equal(await L(p, () => S.lucky.bank[S.me.id]), 0); ok('a Bust empties the round bank and keeps the total');
    await x.cmd('g.buzzer = g.attempt = None\n' + STAGES.vote); await p.click('.lk-vbtn >> nth=0'); await p.waitForFunction(() => S.lucky.votes?.length || S.lucky.vote?.votes[S.me.id] || S.lucky.stage !== 'vote'); ok('the category vote');
    // the wager, then the finale, the Bonus Round and the report
    await x.cmd(STAGES.wager); await p.waitForSelector('#lkFinal input[type=range]'); await p.click('#lkFinal .lk-btn.gold'); await p.waitForFunction(() => S.lucky.final?.mine != null); ok('the final wager');
    await x.cmd('g.final_stage = None; g.final_answer = ""; g.wagers = {}\n' + STAGES.grand); await p.waitForFunction(() => UI.lucky._test.solving()?.open);
    // on a phone the host never stands in front of the prize, upright or sideways, and an app message never covers the buttons
    for (const [width, height] of [[390, 844], [360, 640], [320, 568], [844, 390], [1366, 768]]) {
      await p.setViewportSize({ width, height }); await sleep(500); await L(p, () => { LuckyHost.clearCard(); LuckyHost.say('Everybody plays this one. The category is Everyday Sayings.', { weight: 3, ms: 5000 }); toast('You earned a badge with a rather long name!'); document.querySelectorAll('.lk-bubble')[2].classList.add('in'); }); await sleep(450);
      const hit = await L(p, () => { const box = (q) => document.querySelector(q).getBoundingClientRect(), over = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom - 1 && b.top < a.bottom - 1; return [innerWidth > 320 && over(box('.lk-host p'), box('#lkPot')), over(box('#toast'), box('#lkDesk')), box('.lk-host').top < box('#lkStage').top - 2]; });
      assert.deepEqual(hit, [false, false, false], `host and messages at ${width}×${height}`);
    }
    await L(p, () => document.querySelectorAll('.lk-bubble')[2].classList.remove('in')); ok('the host and the app\'s messages keep clear of the prize and the buttons');
    await fillIn(p, await x.answer(), true); await p.keyboard.press('Enter'); await p.waitForFunction(() => S.lucky.grand?.mine);
    await x.cmd('g.final_guess.update({b.id: ("WRONG", 9000) for b in bots}); g.check_grand(True); hold()'); await stage(p, 'results'); assert.equal(await p.locator('#lkSum .lk-sum-r').count(), 3); await shot(p, 'show-results'); ok('the Grand Finale shows every answer');
    await x.cmd('g.open_bonus(); hold()'); x.want(10000); await see('lkSpin'); await p.click('#lkSpin'); await stage(p, 'bonus_pick'); await x.cmd('hold()'); const word = await x.answer();
    const free = [...'DCMGPHBFWK'].filter((c) => !'RSTLNE'.includes(c)); for (const c of free.slice(0, 3)) await tap(p, c); await tap(p, 'A'); await p.click('#lkChoose'); await stage(p, 'bonus'); await shot(p, 'show-bonus');
    await p.waitForFunction(() => UI.lucky._test.solving()?.open || !S.lucky.board.includes('_')); await fillIn(p, word.replace(/[A-Z]/g, (c) => c), true); await p.keyboard.press('Enter'); await p.waitForFunction(() => S.phase === 'over', null, { timeout: 15000 });
    assert.equal(await L(p, () => S.lucky.bonus.prize), 10000); await p.waitForSelector('.lk-report'); assert.equal(await p.locator('.lk-finish').count(), 3); await sleep(400); await shot(p, 'show-over');
    const kept = await L(p, () => { const d = Profile.gameData('lucky'); return [d.counts.shows, d.counts.wins, d.counts.bonus, d.best.show > 10000]; }); assert.deepEqual(kept, [1, 1, 1, true]);
    await p.reload(); await p.waitForFunction(() => S?.phase === 'over'); await sleep(1200); assert.equal(await L(p, () => Profile.gameData('lucky').counts.shows), 1); ok('the Bonus Round, the report, and a show counts once');
  },

  async sizes(x) {
    const p = await x.page('Ann', { flat: true }); await x.start(p, { rounds: 3, clock: 0, teams: true }, ['normal', 'hard', 'easy', 'normal', 'hard']);   // a full table, in teams
    await L(p, () => { LuckyHost.set('on', false); });
    const SIZES = SCREENS;
    for (const name of Object.keys(STAGES)) {
      await x.cmd('g.final_stage = None; g.final_answer = ""; g.bonus = None; g.buzzer = None\n' + STAGES[name]); await stage(p, name === 'free' ? 'letter' : name);
      for (const [width, height] of SIZES) {
        await p.setViewportSize({ width, height }); await sleep(170);
        const look = () => L(p, () => {
          const out = [], dock = document.querySelector('#dock')?.getBoundingClientRect(), W = innerWidth, end = dock?.height && dock.top > innerHeight / 2 ? dock.top : innerHeight, tiny = W < 360 ? 25 : 27;
          for (const n of document.querySelectorAll('#lkRoot button, #lkRoot .lk-pn, #lkRoot .lk-pb, #lkRoot .lk-pt, #lkCat, #lkStatus, #lkLeft, #lkBoard .lk-tile, #lkFinal > *, #lkSum > *, #lkCardW, #lkPicks i')) {
            if (!n.offsetParent || getComputedStyle(n).visibility === 'hidden' || n.closest('.lk-title, .lk-rcard')) continue;
            const r = n.getBoundingClientRect(), id = n.id || `${n.className} "${n.textContent.trim().slice(0, 24)}"`;
            if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > end + 1) out.push(`${id} off screen`);
            if (n.tagName === 'BUTTON' && !n.matches('.lk-pod, .lk-tag') && (r.height < tiny || r.width < tiny)) out.push(`${id} only ${Math.round(r.width)}×${Math.round(r.height)}`);
            if (n.matches('#lkCat, #lkStatus, .lk-btn, .lk-pb, #lkCardW') && n.scrollWidth > n.clientWidth + 1 && W >= 360) out.push(`${id} cut off`);
          }
          for (const k of document.querySelectorAll('.lk-key:not(:disabled)')) { const r = k.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (e && !k.contains(e)) out.push(`key ${k.dataset.ch} under ${e.id || e.className || e.tagName}`); }
          const tile = document.querySelector('.lk-tile'); if (tile && tile.getBoundingClientRect().width < 15) out.push(`panels ${tile.getBoundingClientRect().width} wide`);
          return [...new Set(out)].slice(0, 6);
        });
        let bad = await look(); for (let i = 0; bad.length && i < 5; i++) { await sleep(400); bad = await look(); }   // (a busy machine is still resizing)
        if (['spin', 'grand'].includes(name) && [360, 390, 844, 1366].includes(width)) await shot(p, `six-${name}-${width}x${height}`);
        assert.deepEqual(bad, [], `${name} at ${width}×${height}`);
      }
      ok(`${name}: ${SIZES.length} sizes`);
    }
  },

  async ending(x) {
    const p = await x.page('Ann', { w: 390, h: 844 });
    await p.evaluate(() => { window.buzzed = []; navigator.vibrate = (v) => { window.buzzed.push(v); return true; }; });
    await x.start(p, { rounds: 2, clock: 0 }, ['normal', 'hard']); await p.waitForFunction(() => UI.lucky._test.gfx(), null, { timeout: 15000 });

    // -- a near-miss is what the wheel really shows: the peg the pointer rests by belongs to the wedge that is named
    const near = await L(p, () => {
      const T = UI.lucky._test, W = S.lucky.wedges, N = W.length, sl = T.slice(), bad = [], seen = {}; let all = 0;
      const top = Math.max(...W.map((w) => (typeof w.value === 'number' ? w.value : 0)));
      for (let id = 1; id <= 300; id++) for (let i = 0; i < N; i++) {
        const a = T.targetAngle({ id, wedge: i, turns: 2 }, 0), n = T.nearMiss(i, a); all++; if (!n) continue; seen[n.kind] = (seen[n.kind] || 0) + 1;
        const beside = T.wedgeAt(a + sl * 0.35) !== i ? T.wedgeAt(a + sl * 0.35) : T.wedgeAt(a - sl * 0.35), v = W[beside].value;
        if (T.wedgeAt(a) !== i || beside === i || (n.kind === 'top' ? v !== top : v !== n.kind)) bad.push([id, i, n.kind, v]);
      }
      return { bad: bad.slice(0, 5), seen, share: Object.values(seen).reduce((a, b) => a + b, 0) / all };
    });
    assert.deepEqual(near.bad, []); assert(near.seen.bust && near.seen.jackpot && near.share < 0.25, JSON.stringify(near)); ok(`a near-miss is always true (${Math.round(near.share * 100)}% of wedges: ${Object.keys(near.seen)})`);

    // -- your own spin ticks in your hand and lands with a tap; nobody else's does
    const landed = () => p.waitForFunction(() => !UI.lucky._test.spinning() && !document.querySelector('#lkResult').hidden);
    await x.cmd(SPIN); await p.waitForFunction(() => S.turn === S.me.id && !document.querySelector('#lkSpin').hidden); x.want(700); await L(p, () => { buzzed.length = 0; }); await p.click('#lkSpin'); await stage(p, 'letter'); await landed(); await sleep(400);
    const mine = await L(p, () => buzzed.slice()); assert(mine.length >= 2 && mine.length <= 9 && mine.at(-1) === 28 && mine.slice(0, -1).every((v) => v === 8), JSON.stringify(mine));
    await L(p, () => { buzzed.length = 0; }); const ch = [...await x.answer()].find((c) => !'AEIOU '.includes(c) && !'TRHNS'.includes(c)) || 'T'; await x.cmd(`g.called.discard("${ch}")`); await tap(p, ch); await stage(p, 'spin'); await sleep(900);
    assert((await L(p, () => buzzed.length)) >= 1, 'a letter of yours is felt');
    await x.cmd('b = bots[0]; r.turn = b.id; g.stage = "spin"; hold()'); await sleep(700); await L(p, () => { buzzed.length = 0; }); await x.cmd('g.act(bots[0], {"type": "spin"})'); await stage(p, 'wheel'); await p.waitForFunction(() => S.lucky.stage !== 'wheel'); await sleep(900);
    assert.deepEqual(await L(p, () => buzzed.slice()), [], 'somebody else\'s spin'); ok('your own spin is felt, nobody else\'s is');

    // -- the winner's moment: the host says goodbye in full, then the card
    await x.cmd(STAGES.grand); await sleep(200); await x.cmd('g.final_guess.update({b.id: ("WRONG", 9000) for b in bots}); g.final_guess[p[0].id] = (g.answer, 8000); g.check_grand(True); hold()'); await sleep(400);
    await x.cmd('g.open_bonus(); land(10000); g.stage = "bonus"; hold()'); await sleep(700);
    await L(p, () => { window.line = []; let was = ''; (function look() { const host = document.querySelector('.lk-host'), s = [document.querySelector('#lkWin').hidden ? '' : 'win', document.querySelector('#overBanner').hidden ? '' : 'card', /Congratulations|Good night|takes the crown/.test(host.textContent) && !host.hidden && !document.querySelector('#lkWin').hidden ? 'host' : ''].join(); if (s !== was) line.push([performance.now(), was = s]); requestAnimationFrame(look); })(); });
    await p.evaluate((guess) => act('solve', { guess }), await x.answer()); await p.waitForFunction(() => !document.querySelector('#overBanner').hidden, null, { timeout: 15000 }); await sleep(300);
    const line = await L(p, () => line), from = line.find(([, s]) => s.startsWith('win')), goodbye = line.find(([, s]) => s.endsWith('host')), card = line.find(([, s]) => s.includes('card'));
    assert(from && goodbye && card && card[0] - from[0] > 3500 && card[0] - from[0] < 7000 && line.every(([, s]) => !/card.*host/.test(s)), JSON.stringify(line)); assert(await L(p, () => document.querySelector('#lkWin').hidden)); ok('the winner has the stage until the host has said goodbye, then the card');

    // -- the card: Rematch in sight and nothing cut off, on every screen
    await p.waitForSelector('#overBanner .lk-newlooks .lk-look');
    const wrong = [];
    for (const [width, height] of SCREENS) {
      await p.setViewportSize({ width, height }); await sleep(350); await L(p, () => { document.querySelector('#overBanner').scrollTop = 0; });
      const cut = await L(p, () => {
        const box = document.querySelector('#overBanner'), dock = document.querySelector('#dock'), b = box.getBoundingClientRect(), end = Math.min(innerHeight, b.bottom, dock && getComputedStyle(dock).display !== 'none' ? dock.getBoundingClientRect().top : 1e4), out = [];
        for (const q of ['#rematchBtn', '#lobbyBtn', '#replayBtn']) { const e = document.querySelector(q), r = e.getBoundingClientRect(); if (e.hidden) continue; if (r.top < b.top || r.bottom > end + 1 || r.left < b.left || r.right > b.right || e.scrollWidth > e.clientWidth + 1) out.push([q, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), Math.round(end)]); }
        const parts = [...box.children].filter((e) => e.offsetHeight && e.textContent.trim() && !e.matches('.over-actions')).map((e) => [e.id || e.className, e.getBoundingClientRect()]);   // (the buttons may lie over the report while it scrolls)
        for (const [i, [a, p1]] of parts.entries()) for (const [c, p2] of parts.slice(i + 1)) if (Math.min(p1.right, p2.right) - Math.max(p1.left, p2.left) > 2 && Math.min(p1.bottom, p2.bottom) - Math.max(p1.top, p2.top) > 2) out.push([a, 'over', c]);
        if (innerWidth > 860 && box.scrollHeight > box.clientHeight + 1) out.push(['the card itself scrolls', box.scrollHeight - box.clientHeight]);
        for (const e of box.querySelectorAll('.over-table b, .lk-summary, .lk-finish b, .lk-report *, .xp-card')) { const r = e.getBoundingClientRect(), s = e.closest('.over-scores').getBoundingClientRect(); if (r.width && r.right > s.right + 1) { out.push([e.className || e.tagName, Math.round(r.right), Math.round(s.right)]); break; } }
        return out;
      });
      if ([320, 360, 667, 844, 1366].includes(width)) await shot(p, `card-${width}x${height}`); if (cut.length) wrong.push([`${width}×${height}`, ...cut]);
    }
    assert.deepEqual(wrong, [], 'the end card'); ok(`the end card: ${SCREENS.length} sizes`);
    await p.setViewportSize({ width: 390, height: 844 }); await p.click('.lk-newlooks .lk-look'); await p.waitForFunction(() => document.querySelector('#overBanner').classList.contains('folded') && !document.querySelector('.lk-sheet').hidden); ok('a new look opens the Style tab');

    // -- a tap, or a key, goes straight to the card; a rematch leaves nothing of it behind
    const again = async (how) => {
      await p.evaluate(() => act('rematch')); await p.waitForFunction(() => S.phase === 'playing'); assert(await L(p, () => document.querySelector('#lkWin').hidden)); await x.cmd(SPIN + 'g.total[p[0].id] = 9000; g.finish()');
      await p.waitForFunction(() => !document.querySelector('#lkWin').hidden); await sleep(200);
      // timed in the page, from the press itself: a busy machine is slow to press
      await L(p, () => { window.skipPress = null; for (const k of ['click', 'keydown']) addEventListener(k, () => { skipPress ??= { card: !document.querySelector('#overBanner').hidden }; setTimeout(() => { skipPress.after ??= [!document.querySelector('#overBanner').hidden, document.querySelector('#lkWin').hidden]; }); }, { capture: true, once: true }); });
      await how(); await p.waitForFunction(() => window.skipPress?.after); assert.deepEqual(await L(p, () => skipPress), { card: false, after: [true, true] });
    };
    await again(() => p.click('#lkWin')); await again(() => p.keyboard.press('Enter')); assert.equal(await L(p, () => S.phase), 'over', 'Enter must not press Rematch as well'); ok('a tap or Enter goes straight to the card');

    const q = await x.page('Dee', { calm: true, flat: true }); await x.start(q, { rounds: 1, clock: 0, lineup: 'classic', bonus: false, final: 'none' }, ['normal']);
    await x.cmd(SPIN + 'g.total[p[0].id] = 9000; g.finish()'); await q.waitForFunction(() => S.phase === 'over'); await sleep(250); assert(await L(q, () => document.querySelector('#lkWin').hidden && !document.querySelector('#overBanner').hidden)); ok('with reduced motion the card is there at once');
  },

  async boost(x) {
    const p = await x.page('Ann', { w: 412, h: 915 }); await x.start(p, { rounds: 3 }, ['easy', 'easy']);
    const SET = 'g.new_round() if g.round == 0 else None\ng.kind, g.answer, g.called, g.pot = "jackpot", "THE EARLY BIRD CATCHES THE WORM", set("TRH"), 1000\ng.wedges = g.wheel("jackpot"); r.begin_turn(p[0].id); g.stage = "spin"; g.spin = g.wedge = None; g.tickets = {}; g.pick_won = {}; r.deadline = None\n';
    const card = () => p.textContent('#lkCardT'), live = () => L(p, () => document.querySelectorAll('.lk-key:not(:disabled)').length);
    await x.cmd(SET); await p.waitForFunction(() => S.turn === S.me.id && !document.querySelector('#lkSpin').hidden); x.want('boost'); await p.click('#lkSpin'); await stage(p, 'letter');
    await p.waitForFunction(() => !document.querySelector('.lk-key[data-ch="S"]').disabled); assert.equal(await card(), '300 a letter, and 750 more in the pot'); const pot = await L(p, () => S.lucky.pot);
    await p.click('.lk-key[data-ch="S"]'); await stage(p, 'spin'); assert(await L(p, (was) => S.lucky.pot === was + 750 && S.turn === S.me.id, pot)); ok('Boost: call a letter, the pot grows, spin again');
    // somebody else's wedge doesn't look like yours
    await x.cmd(SET + 'land("boost", bots[0]); hold()'); await p.waitForFunction(() => S.turn !== S.me.id && /Predict/.test(document.querySelector('#lkCardT').textContent)); assert(await live() > 10);
    await x.cmd('g.pick_won = {p[0].id: 450}; r.touch() if hasattr(r, "touch") else None; hold()'); await p.waitForFunction(() => /Robo's spin. No predictions left/.test(document.querySelector('#lkCardT').textContent)); assert.equal(await live(), 0); ok('another player\'s Boost says whose it is');
  },

  async robust(x) {
    const p = await x.page('Ann', { w: 844, h: 480 }); await x.start(p, { rounds: 2, clock: 0, lineup: 'classic', bonus: false, final: 'none' }, ['normal']);
    await p.waitForFunction(() => UI.lucky._test.gfx(), null, { timeout: 15000 });
    // a reload while the wheel turns: it's back in time to land
    await x.cmd(SPIN); await p.waitForFunction(() => !document.querySelector('#lkSpin').hidden); x.want(700); await p.evaluate(() => { document.querySelector('#lkSpin').click(); act('spin', { power: 1 }).catch(() => {}); }); await stage(p, 'wheel'); const id = await L(p, () => S.lucky.spin.id);
    await p.reload(); await p.waitForFunction(() => S?.lucky && document.querySelector('#lkRoot')); await stage(p, 'letter'); assert.equal(await L(p, () => S.lucky.spin.id), id, 'two presses are one spin');
    await p.waitForFunction(() => UI.lucky._test.angle && !UI.lucky._test.spinning()); assert.equal(await wedgeNow(p), 700); ok('a reload while the wheel turns, and two presses that make one spin');
    // what isn't allowed says so at once, and costs nothing
    await L(p, () => document.querySelector('.lk-key[data-ch="A"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForFunction(() => !document.querySelector('#lkNudge').hidden); assert(/vowel/i.test(await p.textContent('#lkNudge'))); assert.equal(await L(p, () => S.lucky.stage), 'letter'); ok('a press that isn\'t allowed explains itself');
    await L(p, () => UI.lucky._test.gfx().renderer.forceContextLoss()); await sleep(1200); assert(await L(p, () => !!UI.lucky._test.gfx() || !document.querySelector('#lkSvg').hidden)); await tap(p, 'L'); await p.waitForFunction(() => S.lucky.called.includes('L')); ok('a lost GPU context leaves a working wheel');
    // somebody who only watches sees the same show and can't press anything
    const w = await x.page('Cleo', { flat: true, host: false }); await w.fill('#code', await L(p, () => S.code)); await w.click('#joinBtn'); await w.waitForSelector('#lkRoot'); await sleep(400);
    assert(await L(w, () => !document.querySelector('#lkSpin') || document.querySelector('#lkSpin').hidden)); assert(!(await L(w, () => JSON.stringify(S))).includes(await x.answer())); ok('a watcher sees the show, not the answer');
    // low graphics and reduced motion: the wheel is simply there, and the turn goes on
    const q = await x.page('Dee', { calm: true, prefs: { gfx: 'low', sound: false, moves: true, motion: true } }); await x.start(q, { rounds: 1, clock: 0, lineup: 'classic', bonus: false, final: 'none' }, ['normal']); await q.waitForFunction(() => UI.lucky._test.gfx() || !document.querySelector('#lkSvg').hidden);
    await x.cmd(SPIN); await q.waitForFunction(() => S.turn === S.me.id && !document.querySelector('#lkSpin').hidden); assert(await L(q, () => !UI.lucky._test.gfx() || UI.lucky._test.gfx().low)); x.want(700); await q.click('#lkSpin'); await stage(q, 'wheel'); const a = await L(q, () => UI.lucky._test.angle()); await sleep(350); assert.equal(await L(q, () => UI.lucky._test.angle()), a, 'no turning wheel');
    await stage(q, 'letter'); assert.equal(await wedgeNow(q), 700); await tap(q, 'L'); await q.waitForFunction(() => S.lucky.called.includes('L')); assert.equal(await q.locator('.lk-tile.flip').count(), 0); ok('low graphics and reduced motion');
  },

  async edit(x) {
    const p = await x.page('Ann', { w: 390, h: 844, flat: true });
    await x.start(p, { rounds: 2, lineup: 'classic', bonus: false, final: 'none' }, ['normal']);
    const setup = SPIN + `g.answer, g.called = "MOUNTAIN VIEW", set("NT")
g.category = "Place"
r.turn = bots[0].id
g.locks = {}
hold()`;
    await x.cmd(setup);
    await p.waitForFunction(() => S.lucky.category === 'Place' && S.lucky.locks.can);
    await L(p, () => LuckyHost.clearCard());
    const tile = (k) => p.locator(`.lk-tile[data-k="${k}"]`);
    await tile(9).click();
    assert.equal(await p.textContent('#lkWho'), 'Lock it in');
    assert.equal(await p.locator('.lk-tile.focus-word').count(), 4);
    await tap(p, 'V'); await p.keyboard.press('i');
    assert.equal(await p.textContent('#lkLeft'), '2 of 9 filled');
    await p.keyboard.press('Home'); await p.keyboard.press('m');
    await p.keyboard.press('End'); await p.keyboard.press('w');
    await p.keyboard.press('End'); await p.keyboard.press('Delete');
    assert.equal(await tile(12).textContent(), '');
    assert.equal(await tile(0).textContent(), 'M');
    await p.click('#lkInfo'); await p.keyboard.press('q');
    assert.equal(await tile(12).textContent(), '', 'the sheet owns the keyboard');
    await p.keyboard.press('Escape');
    await shot(p, 'editing');
    await x.cmd('g.called.add("V"); hold()');
    await p.waitForFunction(() => S.lucky.called.includes('V'));
    assert.equal(await p.textContent('#lkLeft'), '2 of 8 filled');
    await x.cmd('r.turn = p[0].id; hold()');
    await p.waitForSelector('#lkSolveBtn');
    assert(await p.isHidden('#lkSubmit'), 'a lock draft cannot silently become a public solve');
    await tile(1).click(); assert.equal(await tile(0).textContent(), 'M');
    await p.keyboard.press('Escape');
    ok('a tap starts at the selected blank, a reveal updates progress, a turn change keeps the draft private');

    await x.cmd(setup + '\ng.lock(p[0], "MOUNTAIN VIEZ"); g.called.add("Z"); r.turn = p[0].id; hold()');
    await p.reload(); await p.waitForSelector('#lkSolveBtn');
    await p.click('#lkSolveBtn');
    assert.equal(await p.textContent('#lkLeft'), '8 of 9 filled');
    assert.equal(await tile(12).textContent(), '', 'a letter ruled out by the board stays blank');
    await p.keyboard.press('w');
    assert.equal(await p.textContent('#lkLeft'), 'Ready to send');
    assert.equal(await p.locator('.lk-board.ready').count(), 1);
    assert.equal(await L(p, () => S.lucky.locks.mine.guess), 'MOUNTAIN VIEZ');
    await shot(p, 'review');
    await p.click('#lkSubmit'); await stage(p, 'solved');
    assert.equal(await L(p, () => S.lucky.last.by), 'Ann');
    ok('after a reload your lock opens for review and editing without changing the original');
    await x.cmd(setup);
    await stage(p, 'spin');
    await x.cmd('g.lock(p[0], g.answer); g.solve(bots[0], g.answer); hold()');
    await p.waitForSelector('.lk-lock-awards .mine');
    assert.match(await p.textContent('.lk-lock-awards .mine'), /Your lock\+\d+/);
    await sleep(1800); await shot(p, 'paid-lock');
    ok('your lock award is separate from the solver’s payout');
  },

  async bonus(x) {
    const p = await x.page('Ann', { w: 390, h: 844, calm: true, flat: true }); await x.start(p, { rounds: 2, clock: 0, final: 'none' }, ['normal', 'easy']);
    const slots = () => L(p, () => [...document.querySelectorAll('#lkPicks button')].map((b) => b.textContent || '_').join('')), say = () => p.textContent('#lkStatus');
    const open = async (wild) => { await x.cmd(STAGES.bonus_pick.replace('"wild": True', `"wild": ${wild ? 'True' : 'False'}`) + '\ng.answer = "MOUNTAIN VIEW"'); await p.waitForFunction((n) => S.lucky.stage === 'bonus_pick' && !S.lucky.bonus.draft && document.querySelectorAll('#lkPicks button').length === n, wild ? 5 : 4); };
    const kept = (t) => p.waitForFunction((t) => S.lucky.bonus.draft === t, t), nudged = () => p.textContent('#lkNudge');
    const poke = (ch) => p.click(`.lk-key[data-ch="${ch}"]`, { force: true });   // (a key that is switched off still answers)

    await open(false); assert.equal(await slots(), '____'); assert.equal(await say(), 'Choose 3 consonants and a vowel.');
    for (const c of 'CDM') await tap(p, c);
    assert.equal(await slots(), 'CDM_'); assert.equal(await say(), 'Choose a vowel.'); assert(await p.isDisabled('#lkChoose'));
    await poke('G'); assert.equal(await slots(), 'CDM_', 'a fourth consonant takes nobody\'s place'); assert.match(await nudged(), /No room for another consonant/);
    await tap(p, 'A'); await tap(p, 'O'); assert.equal(await slots(), 'CDMO', 'one vowel, so another simply replaces it'); assert.equal(await say(), 'Ready? Press Reveal.');
    await p.click('#lkPicks button:nth-child(2)'); assert.equal(await slots(), 'C_MO', 'the others stay where they are'); await tap(p, 'G'); assert.equal(await slots(), 'CGMO');
    await tap(p, 'C'); assert.equal(await slots(), '_GMO'); await tap(p, 'H'); assert.equal(await slots(), 'HGMO'); await shot(p, 'bonus-letters');
    ok('full slots stay full, and a tap on a slot or its key takes that letter out');

    await kept('MOGH'); await p.reload(); await p.waitForSelector('#lkPicks button.on'); assert.deepEqual([...await slots()].sort(), [...'GHMO']); assert(await p.isEnabled('#lkChoose'));
    await p.click('#lkChoose'); await stage(p, 'bonus'); assert.equal(await L(p, () => S.lucky.board), 'MO_NT__N __E_'); ok('a reload keeps them');

    await open(true); assert.equal(await say(), '3 consonants, a vowel, +1 for Wild');
    await p.keyboard.type('cdgau'); assert.equal(await slots(), 'CDGAU'); await poke('H'); await poke('I'); assert.equal(await slots(), 'CDGAU');
    await p.click('#lkPicks button:nth-child(4)'); assert.equal(await slots(), 'CDGU_', 'the Wild\'s slot is the one that opens'); await p.keyboard.press('h'); assert.equal(await slots(), 'CDGUH');
    await p.keyboard.press('Backspace'); assert.equal(await slots(), 'CDGU_'); await p.click('#lkBack'); assert.equal(await slots(), 'CDG__');
    await p.keyboard.press('Enter'); assert.match(await nudged(), /^A vowel, \+1 for Wild$/); assert.equal(await L(p, () => S.lucky.stage), 'bonus_pick');
    await tap(p, 'I'); await tap(p, 'W'); await p.keyboard.press('Enter'); await stage(p, 'bonus'); assert.equal(await L(p, () => S.lucky.board), '___NT_IN _IEW'); ok('a Wild, and the keyboard: Backspace takes the last one out, Enter reveals');

    await open(false); await tap(p, 'V'); await tap(p, 'U'); await kept('VU'); await x.cmd('r.deadline = time.time()'); await stage(p, 'bonus');
    assert.deepEqual(await L(p, () => [...S.lucky.bonus.picks]), ['V', 'H', 'D', 'U']); ok('time up: your letters are played, and common ones fill the rest');
    await x.cmd('hold()'); await p.waitForFunction(() => UI.lucky._test.solving()?.open); await fillIn(p, 'MOUNTAIN VIEW', true); await p.keyboard.press('Enter'); await p.waitForFunction(() => S.phase === 'over' && S.lucky.bonus.won);
  },

  async wager(x) {
    const host = await x.page('Ann', { calm: true, flat: true }), guest = await x.page('Bo', { calm: true, flat: true, host: false });
    await guest.fill('#code', await L(host, () => S.code)); await guest.click('#joinBtn'); await host.waitForFunction(() => S?.players.length === 2);
    await x.start(host, { rounds: 1, lineup: 'classic', teams: true, final: true, bonus: true }, ['normal', 'easy']);
    await x.cmd(SPIN + `g.category, g.answer, g.called = "📝 Room puzzle", "CATS", set("CTS")
r.lucky_custom = [{"by": p[0].id, "phrase": g.answer, "used": True}]`);
    await host.waitForFunction(() => S.lucky.author && !document.querySelector('#lkRiskNo').hidden);
    assert(await host.isHidden('#lkSolveBtn'));
    await host.click('#lkRiskNo'); await guest.waitForFunction(() => S.turn === S.me.id);
    ok('a puzzle writer can pass with enough money to buy the last vowel');
    await x.cmd(`g.total = dict(zip(g.seats, [2030, 1000, 500, 600]))
g.start_wager()
g.final_answer = "HIDE AND SEEK"
g.wagers = {q.id: 0 for q in bots}
hold()`);
    const slider = '#lkFinal input', lock = '#lkFinal .lk-btn.gold';
    await host.fill(slider, '2030');
    await guest.fill(slider, '300'); await guest.click(lock);
    await host.waitForFunction(() => S.lucky.final.wagered.length === 3);
    assert.equal(await host.inputValue(slider), '2030');
    await guest.waitForFunction(() => document.querySelector('.lk-pod.me .lk-state').textContent === 'Wager in');
    await host.click(lock); await stage(host, 'final'); await stage(guest, 'final');
    assert.equal(await guest.textContent('.lk-pod.me .lk-state'), '');
    await x.cmd('g.final_guess = {bots[0].id: g.answer, bots[1].id: "HIDE AND SEEP"}; hold()');
    await fillIn(host, 'HIDE AND SEEK', true); await host.click('#lkSubmit');
    await guest.waitForFunction(() => S.lucky.final.guessed.length === 3);
    await host.waitForFunction(() => document.querySelector('.lk-pod.me .lk-state').textContent === 'Answer in');
    assert(!(await L(guest, () => JSON.stringify(S))).includes('HIDE AND SEEK'));
    await fillIn(guest, 'HIDE AND SEEP', true); await guest.click('#lkSubmit'); await stage(host, 'results');
    await x.cmd('hold()');
    assert.equal(await host.textContent('#lkMqT'), 'WINNING TEAM');
    assert.equal(await host.textContent('#lkPot'), 'Ann & Robo');
    assert.equal(await host.textContent('#lkProgress'), '4,560');
    assert.equal(await host.locator('#lkSum .lk-sum-r.ok').count(), 2);
    ok('a wager stays put while someone else locks in, and the winning pair gets the stage');
    await x.cmd(`g.open_bonus()
g.answer = "MOUNTAIN VIEW"
land(10000)
g.choose(p[0], "DCMA")
hold()`);
    await stage(guest, 'bonus'); await guest.click('#lkSolveBtn');
    await fillIn(guest, 'MOUNTAIN VIEW', true); await guest.click('#lkSubmit');
    await host.waitForFunction(() => S.lucky.bonus.along.length === 1);
    await fillIn(host, 'MOUNTAIN VIEW', true); await host.click('#lkSubmit');
    await host.waitForSelector('.lk-summary');
    const summary = await host.textContent('.lk-summary');
    assert.match(summary, /FINAL WAGERHIDE AND SEEK/);
    assert.match(summary, /BONUS ROUND.*MOUNTAIN VIEW/);
    assert.match(summary, /Solved from the sidelines · Bo/);
    assert.match(await host.locator('.lk-finish').filter({ hasText: /^Bo/ }).textContent(), /HIDE AND SEEP−300/);
    assert.equal(await host.locator('.lk-finish.ok').count(), 2);
    assert.equal(await host.textContent('#lkMqT'), 'WINNING TEAM');
    assert.equal(await host.textContent('#lkProgress'), '14,560');
    assert.equal(await host.locator('#overPodium .pod-crown').count(), 2);
    assert.deepEqual(await host.locator('#overScores .over-table b').allTextContents(), ['14,560', '1,300']);
    await L(host, () => toast('You earned the Grand prize badge!'));
    await sleep(350);
    assert(await L(host, () => document.querySelector('#toast').getBoundingClientRect().bottom <= document.querySelector('#overText').getBoundingClientRect().top));
    await shot(host, 'team-wager'); ok('separate wager and bonus answers, a loss and a play-along solve');
  },

  async classic(x) {
    const host = await x.page('Ann', { calm: true, flat: true }), guest = await x.page('Bo', { calm: true, flat: true, host: false });
    await guest.fill('#code', await L(host, () => S.code)); await guest.click('#joinBtn'); await host.waitForFunction(() => S?.players.length === 2);
    await x.start(host, { mode: 'classic', rounds: 2, clock: 0 }); await guest.waitForSelector('#lkRoot'); await stage(host, 'spin');
    const turnOf = async () => ((await L(host, () => S.turn === S.me.id)) ? host : guest), cur = await turnOf(); assert.equal(await L(cur, () => S.lucky.pick), null);
    await cur.click('#lkSpin'); await stage(cur, 'wheel'); assert.equal(await L(cur, () => S.lucky.spin.secs), 4); const before = await L(cur, () => UI.lucky._test.angle()); await sleep(500); assert.equal(await L(cur, () => UI.lucky._test.angle()), before);
    await stage(cur, 'letter'); await tap(cur, [...await x.answer()].find((c) => !'AEIOU '.includes(c))); await stage(cur, 'spin');
    for (let n = 1; n <= 2; n++) { await host.waitForFunction((n) => S.lucky.round === n && S.lucky.stage === 'spin', n, { timeout: 15000 }); await (await turnOf()).evaluate((guess) => act('solve', { guess }), await x.answer()); }
    await guest.waitForFunction(() => S.phase === 'over'); assert.equal(await L(guest, () => S.lucky.grand), null);
    await guest.waitForSelector('.lk-played'); assert.equal(await guest.locator('.lk-played > div').count(), 2); ok('Classic, reduced motion and both puzzles in the report');
  },
};

(async () => {
  const part = process.argv[2];
  if (!part) {   // every part in a process of its own, two at a time
    const queue = Object.keys(PARTS); let bad = 0;
    const work = async () => { for (let name; (name = queue.shift());) { const t = Date.now(), kid = spawn(process.execPath, [__filename, name], { stdio: ['ignore', 'pipe', 'inherit'] }); let text = ''; kid.stdout.on('data', (d) => { text += d; }); const code = await new Promise((r) => kid.on('close', r)); if (code) bad++; console.log(`-- ${name} (${((Date.now() - t) / 1000).toFixed(0)} s)\n${text.trim()}`); } };
    await Promise.all([work(), work()]); process.exitCode = bad ? 1 : 0; return;
  }
  const x = await open();
  try { await PARTS[part](x); assert.deepEqual(x.errors, []); assert(!/bug in|Traceback/.test(x.log()), x.log().slice(-1500)); ok('no script or server errors'); } catch (e) {
    console.log('FAIL ' + (e.stack || e)); process.exitCode = 1; console.log(x.log().split('\n').slice(-8).join('\n')); console.log(JSON.stringify(x.errors));
    for (const [i, p] of x.browser.contexts().flatMap((c) => c.pages()).entries()) if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, `fail-${part}${i}.png`) }).catch(() => {});
  } finally { await x.close(); }
})();
