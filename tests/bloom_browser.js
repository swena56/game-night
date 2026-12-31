// Planet Bloom in a real browser: the controls, the ground kept in step with the server, pausing, turning the phone,
// lost updates and a lost GPU context.
//   PORT=8893 python3 server.py &   then   BASE=http://localhost:8893 node tests/bloom_browser.js
const { chromium } = require('playwright-core');
const BASE = process.env.BASE || 'http://localhost:8767';
let failed = 0;
const check = (name, ok, detail = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, detail); if (!ok) failed++; };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await browser.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, bypassCSP: true });
  const page = await cx.newPage(), errors = [];
  page.setDefaultTimeout(45000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || /bloom event/.test(m.text())) errors.push(m.text()); });
  await page.addInitScript(() => localStorage.setItem('unmask.prefs', JSON.stringify({ gfx: 'low', sound: true, tips: false })));
  await page.goto(BASE);
  await page.waitForFunction(() => typeof startSolo === 'function' && !document.querySelector('#home').hidden);
  await page.evaluate(() => startSolo('bloom', { bots: 1, settings: { secs: 180, extras: 'none' } }));
  const until = (fn, arg, ms = 20000) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
  check('the 3D view starts', await until(() => S?.phase === 'playing' && !!UI.bloom?._test.gl()));
  await until(() => UI.bloom._test.net()?.st === 'play');

  // which way the server says we're heading, in screen terms: [right, up]
  const heading = () => page.evaluate(() => {
    const t = UI.bloom._test, k = t.net().k[0], c = t.cam(), h = [k[3], k[4], k[5]].map((x) => x / 1000), d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const r = [c.u[1] * c.p[2] - c.u[2] * c.p[1], c.u[2] * c.p[0] - c.u[0] * c.p[2], c.u[0] * c.p[1] - c.u[1] * c.p[0]];
    return [d(h, r), d(h, c.u)];
  });
  const goes = async (name, x, y) => {
    let h, ok = false;
    for (let k = 0; k < 14 && !ok; k++) { await page.waitForTimeout(250); h = await heading(); ok = h[0] * x + h[1] * y > 0.93; }
    check(name, ok, h.map((v) => v.toFixed(2)).join(', '));
  };
  const cdp = await cx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', 150, 450); await touch('touchMove', 170, 450); await touch('touchMove', 230, 450);
  await goes('drag right: the robot drives right', 1, 0);
  await touch('touchMove', 200, 380); await touch('touchMove', 178, 300);
  await goes('drag up: it drives up', 0, 1);
  check('the stick shows under the thumb', await page.evaluate(() => !document.querySelector('#bmStick').hidden));
  await touch('touchEnd');
  await page.waitForTimeout(900);
  await goes('let go: it keeps going', 0, 1);
  check('off its land it leaves a ribbon, or has closed one', await until(() => UI.bloom._test.ground().ribbons[0].length > 2 || UI.bloom._test.net().c[0] > 25));

  // (both halves of the tap are sent at once, so a slow frame can't come between them; and a robot that has just been
  // cut or bumped doesn't dash, so it gets a few tries)
  let dashed = false;
  for (let k = 0; k < 4 && !dashed; k++) {
    await page.waitForTimeout(k ? 2300 : 400);
    await Promise.all([touch('touchStart', 120, 420), touch('touchEnd')]);
    dashed = await until(() => UI.bloom._test.net().k[0][8] > 0, null, 2500);
  }
  check('a tap dashes', dashed, 'recharge ' + await page.evaluate(() => UI.bloom._test.net().k[0][8]));
  check('the dash button shows it recharging', await until(() => !document.querySelector('#bmDash').classList.contains('ready'), null, 4000));

  await page.keyboard.down('ArrowLeft'); await goes('arrow keys steer', -1, 0); await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('KeyS'); await page.keyboard.down('KeyD'); await goes('two keys make a diagonal', Math.SQRT1_2, -Math.SQRT1_2); await page.keyboard.up('KeyS'); await page.keyboard.up('KeyD');

  // the ground: ask for a full view and compare it with what the events built up
  const inStep = async () => { await page.evaluate(() => { window.__v = S.bloom; document.querySelector('#bmStage') && fetch; }); await page.evaluate(() => input({ sync: true }, true)); return until(() => S.bloom !== window.__v, null, 6000); };
  await inStep();
  check('the ground was only ever loaded once', await page.evaluate(() => UI.bloom._test.adopted()) === 1);
  await page.evaluate(() => { const f = UI.bloom.fast; window.__f = f; UI.bloom.fast = () => {}; setTimeout(() => { UI.bloom.fast = f; }, 2500); });
  check('after 2.5 s of lost updates it asks for the ground again', await until(() => UI.bloom._test.adopted() >= 2, null, 12000));
  await inStep();
  check('and is back in step', await page.evaluate(() => UI.bloom._test.adopted()) === 2);

  // pausing holds everything
  await page.evaluate(() => act('pause'));
  await until(() => S.paused);
  const still = () => page.evaluate(() => JSON.stringify([UI.bloom._test.mine()?.p.map((x) => +x.toFixed(4)), document.querySelector('#bmClock').textContent]));
  await page.waitForTimeout(500); const a = await still(); await page.waitForTimeout(900);
  check('pause stops the robot and the clock', a === await still(), a);
  await page.evaluate(() => act('resume'));
  await page.waitForTimeout(1500);
  check('and resume lets them go', a !== await still());

  // the mouse (its own page would be fairer; the module only looks at pointerType)
  await page.evaluate(() => { const s = document.querySelector('#bmStage'), b = s.getBoundingClientRect(); const go = () => s.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: b.left + 6, clientY: b.top + b.height / 2, bubbles: true })); window.__m = setInterval(go, 60); });
  await goes('the mouse steers toward the pointer', -1, 0);
  await page.evaluate(() => { clearInterval(window.__m); document.querySelector('#bmStage').dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })); });

  await page.setViewportSize({ width: 700, height: 390 });
  const fits = () => until(() => { const s = document.querySelector('#bmStage'), c = document.querySelector('.bm-canvas'); return s.clientWidth > s.clientHeight && Math.abs(c.width / c.height - s.clientWidth / s.clientHeight) < 0.03 && s.getBoundingClientRect().bottom <= innerHeight + 1; }, null, 6000);
  check('turned on its side the picture fits the new shape', await fits(), await page.evaluate(() => [document.querySelector('#bmStage').clientWidth, document.querySelector('#bmStage').clientHeight].join(' x ')));
  await page.setViewportSize({ width: 390, height: 700 });

  await page.evaluate(() => { window.__gl = UI.bloom._test.gl(); document.querySelector('.bm-canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); });
  check('a lost GPU context is rebuilt', await until(() => UI.bloom._test.gl() && UI.bloom._test.gl() !== window.__gl, null, 15000));
  await page.waitForTimeout(600);
  check('with one canvas on the stage', await page.evaluate(() => document.querySelectorAll('.bm-canvas').length) === 1);

  await page.evaluate(() => act('leave'));
  check('leaving goes home cleanly', await until(() => !document.querySelector('#home').hidden && !document.querySelector('.bm-canvas')));
  const noise = errors.filter((e) => !/WebGL context|CONTEXT_LOST/i.test(e));
  check('no errors in the console', !noise.length, noise.slice(0, 4).join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\nall good');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
