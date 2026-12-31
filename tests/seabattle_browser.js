// Sea Battle in a real browser: placing, aiming by touch, volleys, powers, the 3D sea and its flat fallback.
// Usage: start a server (e.g. PORT=8767 python3 server.py), then in tests/: BASE=http://localhost:8767 node seabattle_browser.js [part ...]
//   parts: phone flat wide side calm lost rejoin watch (all of them by default, one browser at a time); SHOTS=/some/dir saves pictures
const { chromium } = require('playwright-core');
const BASE = process.env.BASE || 'http://localhost:8767', SHOTS = process.env.SHOTS;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || detail == null ? '' : `  (${JSON.stringify(detail)})`}`); if (!ok) failed++; };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  async function open({ w = 485, h = 900, touch = false, gfx = 'low', motion = true, ls = {} } = {}) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
    p.errors = []; p.setDefaultTimeout(9000);
    p.on('pageerror', (e) => p.errors.push(e.message));
    p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|WebGL-|Automatic fallback|navigator.vibrate|AudioContext/.test(m.text())) p.errors.push(m.text().slice(0, 200)); });
    await p.addInitScript(([prefs, l]) => {
      if (!localStorage.getItem('unmask.prefs')) localStorage.setItem('unmask.prefs', JSON.stringify(prefs));
      localStorage.setItem('seen:seabattle', '1');
      for (const k in l) if (localStorage.getItem(k) == null) localStorage.setItem(k, l[k]);
    }, [{ gfx, motion, tips: false }, ls]);
    await p.goto(BASE);
    return p;
  }
  // (the page's security policy refuses the eval that waitForFunction polls with)
  const until = async (p, fn, arg, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await p.evaluate(fn, arg)) return; await sleep(80); } throw new Error(`timed out: ${String(fn).slice(0, 90)}`); };
  const solo = async (p) => { await p.fill('#name', 'Tester'); await p.selectOption('#soloGame', 'seabattle', { force: true }); await p.click('#soloBtn'); await p.waitForSelector('#sbReady', { state: 'visible', timeout: 25000 }); };   // the first 3D view takes several seconds without a GPU
  const in3d = (p) => until(p, () => UI.seabattle?.debug.gl && !document.querySelector('#sb3d').hidden && UI.seabattle.debug.point('mine', 0)?.x > 0);
  const state = (p) => p.evaluate(() => ({ my: S.turn === S.me.id, busy: UI.seabattle.debug.busy(), over: S.phase === 'over', shots: S.sea.myShots.length, taken: S.sea.theirShots.length, opening: S.sea.opening, left: S.sea.shotsLeft }));
  const myTurn = async (p, secs = 45) => { for (let k = 0; k < secs * 8; k++) { const s = await state(p); if (s.over) return null; if (s.my && !s.busy) return s; await sleep(125); } throw new Error('my turn never came'); };
  const spotOf = (p, side, i) => p.evaluate(([s, k]) => UI.seabattle.debug.point(s, k), [side, i]);
  const tap3d = async (p, side, i, touch) => { const { x, y } = await spotOf(p, side, i); if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  const settle = async (p) => { await sleep(200); await until(p, () => UI.seabattle.debug.gl.info().settled); };
  const free = (p) => p.evaluate(() => [...document.querySelectorAll('#sbEnemy .sea-cell')].map((c, i) => (c.dataset.result === 'untried' ? i : -1)).filter((i) => i >= 0));
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png` }); };
  const done = async (p, name) => {
    check(`${name}: no sideways scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    check(`${name}: no errors`, !p.errors.length, p.errors.slice(0, 3));
    await p.context().close();
  };

  const parts = {
    async phone() {   // an upright phone, fingers only, in 3D
      const p = await open({ touch: true });
      await solo(p); await in3d(p); await settle(p);
      const layoutNow = () => p.evaluate(() => [...document.querySelectorAll('#sbMine .sea-cell')].map((c, i) => (c.classList.contains('ship') ? i : -1)).filter((i) => i >= 0));
      const start = await layoutNow();
      check('phone: a full fleet is set out to start from', start.length === 17, start.length);
      check('phone: Ready is on the first screen', await p.evaluate(() => { const b = document.querySelector('#sbReady').getBoundingClientRect(), d = document.querySelector('#dock').getBoundingClientRect(); return b.bottom <= d.top; }));
      const squares = await p.evaluate(() => { const a = UI.seabattle.debug.point('mine', 0), b = UI.seabattle.debug.point('mine', 9), c = UI.seabattle.debug.point('mine', 90); return [(b.x - a.x) / 9, (c.y - a.y) / 9]; });
      check('phone: squares are a fair size to tap', squares[0] >= 34 && squares[1] >= 32, squares);
      await shot(p, 'phone-place');
      await tap3d(p, 'mine', start[0], true);
      check('phone: a tap picks a ship', (await p.locator('.ship-btn.on').count()) === 1);
      await tap3d(p, 'mine', start[0], true);
      check('phone: a second tap turns it', JSON.stringify(await layoutNow()) !== JSON.stringify(start) && (await layoutNow()).length === 17);
      await p.click('#sbReady');
      const s = await myTurn(p);
      check('phone: the battle starts', !!s);
      await settle(p); await shot(p, 'phone-turn');
      let [i] = await free(p);
      i = (await free(p)).find((k) => k > 40);
      await tap3d(p, 'enemy', i, true);
      check('phone: the first tap only aims', (await state(p)).shots === s.shots && (await p.textContent('#sbShoot')).includes(await p.evaluate((k) => 'ABCDEFGHIJ'[Math.floor(k / 10)] + (k % 10 + 1), i)), await p.textContent('#sbShoot'));
      await shot(p, 'phone-aim');
      await p.click('#sbShoot');
      await until(p, (n) => S.sea.myShots.length > n, s.shots);
      check('phone: the result is held until the shell lands', await p.evaluate((k) => UI.seabattle.debug.busy() && document.querySelectorAll('#sbEnemy .sea-cell')[k].dataset.result === 'untried', i));
      check('phone: the launch is shown in a corner, clear of the square aimed at', await p.evaluate((k) => { const f = document.querySelector('.sb-cam'), b = f.getBoundingClientRect(), t = UI.seabattle.debug.point('enemy', k); return !f.hidden && UI.seabattle.debug.gl.info().launching && !(t.x > b.left && t.x < b.right && t.y > b.top && t.y < b.bottom); }, i));
      await shot(p, 'phone-launch');
      await until(p, (k) => document.querySelectorAll('#sbEnemy .sea-cell')[k].dataset.result !== 'untried', i);
      check('phone: then it shows', true);
      await shot(p, 'phone-landed');
      await until(p, () => document.querySelector('.sb-cam').hidden);
      check('phone: and the launch picture goes', true);
      // incoming fire swings the camera to my sea, and the last-shot outline stays on the right one
      if (!(await state(p)).over) {
        await myTurn(p);
        const wrong = await p.evaluate(() => { const mine = S.sea.player, last = [...S.sea.volleys].reverse().find((v) => v.by === mine && v.cells.length); const want = new Set((last?.cells || []).map(([r, c]) => r * S.sea.n + c)); return [...document.querySelectorAll('#sbEnemy .sea-cell')].filter((c, k) => c.classList.contains('last') !== want.has(k)).length; });
        check("phone: the target board outlines my last shot, not the rival's", wrong === 0, wrong);
      }
      // powers: each once
      const use = async (key, second) => {
        const t = await myTurn(p); if (!t) return;
        const b = p.locator(`.sb-power[data-power="${key}"].ready`);
        if (!(await b.count())) return console.log(`     (${key}: lost with its ship)`);
        await settle(p); await b.first().click();
        if (key === 'rapid') { await until(p, (n) => S.sea.shotsLeft === n + 2, t.left); check('phone: rapid fire adds two shots', true); return; }
        if (second) await b.first().click();
        const f = await free(p), at = f[Math.floor(f.length / 2)];
        await tap3d(p, 'enemy', at, true);
        const lit = await p.locator('#sbEnemy .sea-cell.aim').count();
        await shot(p, `phone-${key}`);
        await p.click('#sbShoot');
        await until(p, (k) => S.sea.minePowers.some((x) => x.key === k && x.state === 'used'), key);
        check(`phone: ${key} previews its squares and is spent`, lit >= (key === 'scout' ? 10 : 2), lit);
      };
      for (const [k, two] of [['scout', true], ['broadside'], ['rapid'], ['torpedo'], ['sonar']]) await use(k, two);
      await done(p, 'phone');
    },
    async flat() {   // the flat boards by choice, mouse, to the end of a game
      const p = await open({ w: 1100, h: 760, ls: { 'sb.3d': '0' } });
      await solo(p);
      check('flat: stays flat', await p.evaluate(() => document.querySelector('#sb3d').hidden && !UI.seabattle.debug.gl));
      const grab = await p.evaluate(() => { const c = [...document.querySelectorAll('#sbMine .sea-cell')], i = c.findIndex((x) => x.classList.contains('ship')); return i; });
      const box = (i) => p.locator('#sbMine .sea-cell').nth(i).boundingBox();
      const before = await p.evaluate(() => [...document.querySelectorAll('#sbMine .ship')].length), a = await box(grab);
      await p.mouse.move(a.x + 9, a.y + 9); await p.mouse.down();
      for (const k of [55, 44, 33, 88]) { const b = await box(k); await p.mouse.move(b.x + 9, b.y + 9, { steps: 3 }); }
      await p.mouse.up();
      check('flat: dragging keeps a whole fleet', before === 17 && (await p.locator('#sbMine .ship').count()) === 17);
      await p.keyboard.press('r');
      check('flat: R turns it, still whole', (await p.locator('#sbMine .ship').count()) === 17);
      await shot(p, 'flat-place');
      await p.click('#sbReady');
      const s = await myTurn(p), [i] = await free(p);
      await p.locator('#sbEnemy .sea-cell').nth(i).click();
      await until(p, (n) => S.sea.myShots.length > n, s.shots);
      check('flat: a mouse click fires at once', true);
      await sleep(1300); await shot(p, 'flat-fight');
          const t0 = Date.now();
      while (Date.now() - t0 < 40000) {
        const st = await state(p); if (st.over) break;
        if (st.my) await p.evaluate(() => { const c = [...document.querySelectorAll('#sbEnemy .sea-cell')].map((x, k) => k).filter((k) => !S.sea.myShots.some(([r, q]) => r * 10 + q === k)); const k = c[Math.floor(Math.random() * c.length)]; return act('fire', { r: Math.floor(k / 10), c: k % 10 }).catch(() => {}); });
        await sleep(60);
      }
      if ((await state(p)).over) {
        await p.waitForSelector('#sbReview table', { state: 'visible' });
        check('flat: the report compares both hunts', (await p.locator('#sbReview tr').count()) === 6, await p.locator('#sbReview tr').count());
        await sleep(3500); await shot(p, 'flat-over');
      } else console.log('     (the game outlasted the test)');
      await done(p, 'flat');
    },
    async wide() {   // a desktop window: both seas at once, in 3D, with full graphics
      const p = await open({ w: 1280, h: 720, gfx: 'high' });
      await solo(p); await in3d(p); await p.click('#sbReady'); await myTurn(p); await settle(p);
      const info = await p.evaluate(() => UI.seabattle.debug.gl.info());
      check('wide: both seas in view', info.both, info);
      check('wide: a light scene', info.calls < 90 && info.tris < 80000, info);
      const n = (await state(p)).shots, i = (await free(p))[37];
      await tap3d(p, 'enemy', i);
      await until(p, (k) => S.sea.myShots.length > k, n);
      check('wide: a click on the 3D sea fires there', await p.evaluate((k) => S.sea.myShots.some(([r, c]) => r * 10 + c === k), i));
      await shot(p, 'wide-shot');
      await p.locator('#sbEnemy .sea-cell').first().focus();
      check('wide: the flat board is still there for the keyboard', await p.evaluate(() => document.activeElement?.classList.contains('sea-cell')));
      await p.click('#sbView');
      check('wide: switches to flat', await p.evaluate(() => !document.querySelector('.sb-canvas') && !document.querySelector('#sbSeas').classList.contains('sr-only')));
      await shot(p, 'wide-flat');
      await p.click('#sbView'); await in3d(p);
      check('wide: and back to 3D', true);
      await done(p, 'wide');
    },
    async side() {   // a phone on its side
      const p = await open({ w: 844, h: 390, touch: true });
      await solo(p); await in3d(p); await settle(p); await shot(p, 'side-place');
      await p.locator('#sbReady').scrollIntoViewIfNeeded(); await p.click('#sbReady'); await myTurn(p); await settle(p); await shot(p, 'side-turn');
      check('side: one sea in 3D, the other small beside the controls', await p.evaluate(() => !UI.seabattle.debug.gl.info().both && document.querySelector('#sbPanel #sbMini #sbMine')?.getBoundingClientRect().width > 80));
      check('side: the sea fits the window', await p.evaluate(() => document.querySelector('#sb3d').getBoundingClientRect().height <= innerHeight));
      await done(p, 'side');
    },
    async calm() {   // no animations: results at once, and nothing left in the air
      const p = await open({ motion: false });
      await solo(p); await in3d(p); await p.click('#sbReady'); await myTurn(p);
      const [i] = await free(p);
      await p.evaluate((k) => document.querySelectorAll('#sbEnemy .sea-cell')[k].click(), i);
      await until(p, (k) => document.querySelectorAll('#sbEnemy .sea-cell')[k].dataset.result !== 'untried', i);
      check('calm: no volley is played', !(await state(p)).busy);
      await done(p, 'calm');
    },
    async lost() {   // the GPU drops the context in mid-game
      const p = await open();
      await solo(p); await in3d(p); await p.click('#sbReady'); await myTurn(p);
      await p.evaluate(() => { const c = document.querySelector('.sb-canvas'); (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext(); });
      await until(p, () => document.querySelector('#sb3d').hidden);
      check('lost: the flat boards take over', await p.locator('#sbEnemy').isVisible());
      await in3d(p);
      check('lost: 3D comes back by itself', await p.evaluate(() => !document.querySelector('#sb3d').hidden));
      p.errors = p.errors.filter((e) => !/context/i.test(e));
      await done(p, 'lost');
    },
    async rejoin() {   // a reload in mid-game, then the replay
      const p = await open();
      await solo(p); await in3d(p); await p.click('#sbReady'); await myTurn(p);
      await p.evaluate(() => act('fire', { r: 4, c: 4 }));
      await until(p, () => S.sea.myShots.length > 0);
      for (const when of ['with a missile in the air', 'on my turn']) {
        if (when === 'on my turn') await myTurn(p);
        const top = await p.evaluate(() => S.sea.volleys.at(-1).n);
        if (when !== 'on my turn') p.on('dialog', (d) => d.accept().catch(() => {}));
        await p.reload(); await in3d(p);
        const after = await p.evaluate(() => ({ shot: document.querySelectorAll('#sbEnemy .sea-cell')[44].dataset.result, coming: UI.seabattle.debug.coming(), all: S.sea.volleys.map((v) => v.n) }));
        check(`rejoin ${when}: earlier shots are there, and only new ones play`, after.shot !== 'untried' && after.coming.every((n) => n > top), { top, ...after });
        if (process.env.VERBOSE) console.log('     ', top, JSON.stringify(after));
      }
      await done(p, 'rejoin');
    },
    async watch() {   // two people and a spectator, on the big sea
      const [a, b, c] = [await open({ ls: { 'sb.3d': '0' } }), await open({ touch: true }), await open({ w: 1100, h: 700 })];
      await a.fill('#name', 'Ann'); await a.click('#createBtn'); await until(a, () => S?.phase === 'lobby');
      const code = await a.evaluate(() => S.code), join = (p, name) => p.evaluate(async ([cd, nm]) => enter(await api('/api/join', { code: cd, name: nm })), [code, name]);
      await join(b, 'Bo'); await until(b, () => S?.phase === 'lobby');
      await a.evaluate(async () => { await act('settings', { settings: { game: 'seabattle' } }); await act('settings', { settings: { size: 12 } }); await act('start'); });
      await until(a, () => S.phase === 'playing'); await join(c, 'Cat');
      for (const p of [a, b]) { await p.waitForSelector('#sbReady', { state: 'visible' }); await p.click('#sbReady'); }
      for (const p of [a, b, c]) await until(p, () => S?.sea?.stage === 'firing');
      check('watch: neither player is sent the other fleet', !(await a.evaluate(() => S.sea.enemy.some((s) => s.cells))) && !(await b.evaluate(() => S.sea.enemy.some((s) => s.cells))));
      check('watch: the spectator sees both and has no buttons', await c.evaluate(() => S.sea.enemy.every((s) => s.cells) && document.querySelector('#sbPowers').hidden));
      check('watch: six ships on the big sea, two sonars', await a.evaluate(() => S.sea.mine.length === 6 && document.querySelectorAll('.sb-power[data-power="sonar"]').length === 2));
      // Bo lets Ann win: with "hit = fire again", Ann fires at squares read off Bo's own page
      const fleet = await b.evaluate(() => S.sea.mine.flatMap((s) => s.cells));
      if (await b.evaluate(() => S.turn === S.me.id)) await b.evaluate(async () => { const own = new Set(); for (let c = 0; c < 12 && S.turn === S.me.id; c++) { own.add(c); await act('fire', { r: 0, c }); await new Promise((r) => setTimeout(r, 150)); } });
      for (const [r, q] of fleet) { await a.evaluate(([y, x]) => act('fire', { r: y, c: x }), [r, q]); if (r === fleet[4][0] && q === fleet[4][1]) { await sleep(2500); await shot(c, 'watch-sunk'); } }
      await until(a, () => S.phase === 'over');
      check('watch: the result card waits for the last ship to go down', await b.evaluate(() => document.querySelector('#overBanner').hidden));
      await until(b, () => !document.querySelector('#overBanner').hidden, null, 30000);
      await shot(b, 'over-card');
      check('watch: then it comes', true);
      await a.waitForSelector('#sbReview table', { state: 'attached' });
      const report = await a.locator('#sbReview').textContent();
      check('watch: the report compares both hunts', /You.*Bo.*Shots20/.test(report) && report.includes('20 (100%)'), report);
      await b.evaluate(() => startReplay()); await until(b, () => document.body.classList.contains('replaying')); await sleep(4000); await shot(b, 'replay');
      check('watch: the replay plays', await b.evaluate(() => +document.querySelector('#rpSlider').value > 0));
      await b.evaluate(() => stopReplay());
      await a.evaluate(() => document.querySelector('#rematchBtn').click());
      for (const p of [a, b]) await until(p, () => S?.phase === 'playing' && S.sea.stage === 'placing' && !document.querySelector('#sbPlace').hidden);
      check('watch: a rematch starts clean', await b.evaluate(() => [...document.querySelectorAll('.sea-cell')].every((c) => c.dataset.result === 'untried') && !UI.seabattle.debug.busy() && UI.seabattle.debug.gl.fleet.size === 6));
      for (const p of [a, b]) await p.evaluate(() => document.querySelector('#sbReady').click());
      for (const p of [a, b]) await until(p, () => S.sea.stage === 'firing');
      const first = (await a.evaluate(() => S.turn === S.me.id)) ? a : b;
      await first.evaluate(() => act('fire', { r: 3, c: 3 }));
      await until(first, () => document.querySelectorAll('#sbEnemy .sea-cell')[39].dataset.result !== 'untried');
      check('watch: and its first shot lands', true);
      for (const [p, nm] of [[a, 'Ann'], [b, 'Bo'], [c, 'the spectator']]) await done(p, `watch, ${nm}`);
    },
  };
  const want = process.argv.slice(2).length ? process.argv.slice(2) : ['phone', 'flat', 'wide', 'side', 'calm', 'lost', 'rejoin', 'watch'];
  for (const name of want) { try { await parts[name](); } catch (e) {
      check(`${name} ran through`, false, String(e.message).split('\n').slice(0, 4).join(' | '));
      for (const c of browser.contexts()) { for (const p of c.pages()) { console.log('     errors on the page:', p.errors?.slice(0, 3)); await shot(p, `failed-${name}`).catch(() => {}); } await c.close().catch(() => {}); }
    } }
  await browser.close();
  console.log(failed ? `\n${failed} failed` : '\nall passed');
  process.exit(failed ? 1 : 0);
})();
