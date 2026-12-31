// Planet Bloom with several people in one room, in a real browser: two players (one in 3D, one on the flat view) and
// someone who comes in halfway to watch. Everybody must end up with the same planet, whatever they saw of the match.
//   PORT=8893 python3 server.py &   then   BASE=http://localhost:8893 node tests/bloom_multiplayer.js
const { chromium } = require('playwright-core');
const BASE = process.env.BASE || 'http://localhost:8767';
const PLAY = +(process.env.PLAY || 9);       // seconds of play to compare
let failed = 0;
const check = (name, ok, detail = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, detail); if (!ok) failed++; };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errors = [];
  async function open(name, flat) {
    const cx = await browser.newContext({ viewport: { width: 360, height: 560 }, bypassCSP: true }), page = await cx.newPage();
    page.setDefaultTimeout(45000);
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    page.on('console', (m) => { if (/bloom event/.test(m.text()) || (m.type() === 'error' && !/webgl/i.test(m.text()))) errors.push(`${name}: ${m.text()}`); });
    await page.addInitScript((noGl) => {
      localStorage.setItem('unmask.prefs', JSON.stringify({ gfx: 'low', sound: false, tips: false }));
      if (noGl) { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : get.call(this, k, ...a); }; }
    }, flat);
    await page.goto(BASE);
    await page.waitForFunction(() => typeof enter === 'function' && !document.querySelector('#home').hidden);
    return page;
  }
  const until = (page, fn, arg, ms = 20000) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
  const a = await open('Ada', false), b = await open('Ben', true);
  const code = await a.evaluate(async () => {
    enter(await api('/api/create', { name: 'Ada', game: 'bloom', categoryLevels: Profile.categoryLevels(), unlockedGames: Profile.unlockedGames() }));
    return session.code;
  });
  await until(a, () => S?.phase === 'lobby');
  await b.evaluate(async (c) => enter(await api('/api/join', { name: 'Ben', code: c })), code);
  await until(a, () => S.players.filter((p) => !p.bot).length === 2);
  await a.evaluate(() => act('start'));
  check('both are in the game', (await Promise.all([a, b].map((p) => until(p, () => S?.phase === 'playing' && UI.bloom?._test.net())))).every(Boolean));
  check('one in 3D, one on the flat view', await until(a, () => !!UI.bloom._test.gl()) && await until(b, () => !!UI.bloom._test.flat()));
  check('each drives their own robot', (await Promise.all([a, b].map((p) => p.evaluate(() => S.bloom.me)))).join() === '0,1');
  await until(a, () => UI.bloom._test.net().st === 'play');
  // each wanders about in loops, always onto new ground, so there are ribbons, blooms and cuts to keep track of
  await Promise.all([[a, 0.9], [b, 0.55]].map(([p, speed]) => p.evaluate((w) => { const t = performance.now(); window.__go = setInterval(() => { const s = (performance.now() - t) / 1000, k = 2.1 * Math.sin(s * w) + 0.3 * s; UI.bloom._test.steer(Math.cos(k), Math.sin(k)); }, 50); }, speed)));
  const c = await open('Cy', true);
  await c.evaluate(async (k) => enter(await api('/api/join', { name: 'Cy', code: k })), code);
  check('someone who joins halfway watches', await until(c, () => S?.phase === 'playing' && UI.bloom?._test.net() && S.bloom.me == null));
  check('with no buttons to press', await c.evaluate(() => [...document.querySelectorAll('.bm-btns button')].every((x) => x.offsetParent === null)));
  await until(c, () => /Watching/.test(document.querySelector('#bmSay')?.textContent || ''));
  const first = await c.evaluate(() => document.querySelector('#bmSay').textContent);
  await c.mouse.click(180, 330);
  check('and a tap looks over the other one\'s shoulder', await until(c, (was) => { const t = document.querySelector('#bmSay').textContent; return /Watching/.test(t) && t !== was; }, first, 5000), first);
  await a.waitForTimeout(PLAY * 1000);

  // the same event number must mean the same ground, ribbons and count on every screen: noted after each update
  const pages = [a, b, c];
  await Promise.all(pages.map((p) => p.evaluate(() => {
    const t = UI.bloom._test, fast = UI.bloom.fast;
    window.__seen = {};
    UI.bloom.fast = (d) => { fast(d); const g = t.ground(); window.__seen[t.seq()] = [[...g.land].join(''), g.ribbons.map((r) => r.join('.')).join('|'), g.count.join()].join('#'); };
    window.__stop = () => { UI.bloom.fast = fast; return window.__seen; };
  })));
  let seen, both = [];
  for (let k = 0; k < 12 && both.length < 10; k++) {      // (a slow machine draws, and so listens, only a few times a second)
    await a.waitForTimeout(1500);
    seen = await Promise.all(pages.map((p) => p.evaluate(() => window.__seen)));
    both = Object.keys(seen[0]).filter((x) => seen.every((s) => s[x]));
  }
  await Promise.all(pages.map((p) => p.evaluate(() => { window.__stop(); })));
  const same = both.filter((k) => seen.every((s) => s[k] === seen[0][k]));
  check('everyone has the same planet, event for event', both.length > 9 && same.length === both.length, `${same.length} of ${both.length} moments compared`);
  check('the players never had to ask for it again', (await Promise.all([a, b].map((p) => p.evaluate(() => UI.bloom._test.adopted())))).every((n) => n === 1));
  const land = await a.evaluate(() => UI.bloom._test.ground().count.join(' and '));
  check('and it is in bloom', land !== '19 and 19', land + ' tiles');

  // Ben walks out: the flowers wilt and Ada wins. Back to the lobby (which seats Cy) and into another match
  await b.evaluate(() => { clearInterval(window.__go); dispatchEvent(new Event('blur')); });      // (hands off the stick)
  await b.waitForTimeout(400);
  await b.evaluate(() => act('leave').catch(() => {}));
  check('when a player leaves, the one who stays wins', await until(a, () => S.phase === 'over', null, 15000), await a.evaluate(() => S.log.at(-1)?.text ?? ''));
  check('players and watchers get the same awards and stats', await until(c, () => !!document.querySelector('#overScores .bm-stat')) &&
    (await Promise.all([a, c].map((p) => p.evaluate(() => JSON.stringify(S.bloom.awards))))).every((awards, _, all) => awards === all[0]));
  check('only the host can rematch', await a.isVisible('#rematchBtn') && !await c.isVisible('#rematchBtn'));
  await a.evaluate(() => act('lobby'));
  await until(a, () => S.phase === 'lobby');
  // (watched on the flat view, from before the start: a slow machine can spend the whole countdown building the 3D one)
  const [clean] = await Promise.all([until(c, () => S.phase === 'playing' && UI.bloom?._test.net()?.st === 'count' && UI.bloom._test.ground().count.join() === '19,19', null, 15000),
    a.evaluate(() => act('start').catch((e) => { window.__why = e.message; }))]);
  check('the next match starts on a clean planet', clean, await a.evaluate(() => window.__why || ''));
  check('and whoever was watching now plays in it', await until(c, () => S.bloom?.me === 1, null, 8000));
  check('the other screen has it too', await until(a, () => UI.bloom._test.adopted() === 1 && UI.bloom._test.ground().count.every((n) => n >= 19)));
  check('new match clears awards and streaks', await c.evaluate(() => !S.bloom.awards && S.bloom.stats.every((row) => row[8] === 0)));
  check('in 3D again', await until(a, () => !!UI.bloom._test.gl() && document.querySelectorAll('.bm-canvas').length === 1));
  check('no errors in any console', !errors.length, errors.slice(0, 4).join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\nall good');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
