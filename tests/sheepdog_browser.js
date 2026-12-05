// Sheepdog Scramble in headless Chromium: the 3D meadow builds (three.js over SwiftShader), draws without page
// errors, picks a ground point from a tap, plays pen / woof / golden events, and the flat view works without WebGL.
// Needs a running server for the static files: BASE=http://localhost:8767 node sheepdog_browser.js [shot.png]
const { chromium } = require('playwright-core');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8767';
const LEFT = +(process.env.LEFT || 40);  // seconds left: under 20 is dusk
const MEADOW = process.env.MEADOW || '';  // bales / pond (#2464); TEAMS=1 shows team headers (#2465)
const TEAMS = !!process.env.TEAMS;
const SEASON = process.env.SEASON || 'summer';   // the twists round (#2486–#2525): seasons, critters, patches, events

async function run(browser, three, shot) {
  const [VW, VH] = (process.env.VIEW || '420x860').split('x').map(Number);   // VIEW=900x420: a landscape phone
  const page = await browser.newPage({ viewport: { width: VW, height: VH } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${BASE}/fx2d.js`);
  await page.setContent(`<body class="${VW > VH ? 'land' : ''}" style="margin:0"><main id="main" style="width:${VW - 20}px;margin:0 10px"></main><aside id="side"></aside></body>`);
  await page.addStyleTag({ url: `${BASE}/style.css` });
  await page.addStyleTag({ url: `${BASE}/games/sheepdog.css` });
  if (process.env.TOP) await page.evaluate(() => localStorage.setItem('sheepdog.top', '1'));
  await page.evaluate(() => localStorage.setItem('gn.probe', '1'));   // 🔬 the probe (shell/probe.js) is on for this test
  await page.evaluate(() => { window.UI = {}; window.Kit = { callout() {} }; window.standingsCard = (box, rows) => { box.textContent = rows.map((r) => r.id + ' ' + r.total).join(' · '); }; window.motionOK = () => true; window.gfxLevel = () => 'high'; window.inputs = []; });
  await page.addScriptTag({ url: `${BASE}/fx2d.js` });
  await page.addScriptTag({ url: `${BASE}/shell/probe.js` });
  if (three) await page.addScriptTag({ url: `${BASE}/gl3.js` });
  else await page.evaluate(() => { window.GL3 = { load: () => Promise.reject(new Error('no webgl')) }; });
  await page.addScriptTag({ path: path.join(__dirname, '../static/games/sheepdog.js') });
  await page.evaluate(([LEFT, MEADOW, TEAMS, SEASON]) => {
    const W = 1, H = 1.3, pens = [[0.5, H, 0, -1], [0.5, 0, 0, 1], [0, H / 2, 1, 0]];
    const cols = ['#ef476f', '#06d6a0', '#118ab2'];
    const sh = []; for (let i = 0; i < 20; i++) sh.push([i + 1, 0.2 + (i % 5) * 0.15, 0.35 + Math.floor(i / 5) * 0.15, 0.05, -0.02, i === 7 ? 1 : 0, 0, i === 3 ? 1 : i === 12 ? 2 : i === 14 ? 3 : i === 15 ? 4 : i === 16 ? 5 : 0]);  // 🐏 ram, 🔔 bellwether, lamb, 🐐 goat, mega
    sh[10][6] = 2; sh[11][6] = 8;   // one sheep napping 💤, one lured by a whistle ♪
    const obs = MEADOW === 'pond' ? [[0.5, 0.65, 0.15, 'pond']] : MEADOW === 'bales' ? [[0.5, 0.65, 0.065, 'bale'], [0.24, 0.36, 0.05, 'bale'], [0.76, 0.94, 0.05, 'bale']] : [];
    window.st = { phase: 'playing', me: { id: 'a' }, sheepdog: { W, H, sr: 0.02, dr: 0.034, pen: 0.13, pens, seats: ['a', 'b', 'c'], me: 0, score: [3, 1, 0], pn: [3, 1, 0],
      secs: 90, dusk: 20, speed: 0.62, barkOn: true, dashOn: true, dashCd: 4, dashK: 1.75, ds: [0, 0, 0], obs, team: TEAMS ? [0, 1, 0] : null, barkR: 0.3, barkCd: 3.5, left: LEFT, sh, dg: [[0.5, 1.0], [0.5, 0.3], [0.2, 0.65]],
      season: SEASON, meadow: MEADOW || 'open', whistleOn: true, wh: [0, 0, 0], megaK: 1.5, events: 'spotlight', spot: 1, br: ['corgi', 'husky', 'shiba'],
      pt: [[0.3, 0.5, 0.07, 'mud', 1], [0.7, 0.8, 0.04, 'clover', 1]], bone: [0.6, 0.6], evt: ['wind', 6, [0.7, 0.7]], pw: [['turbo', 3], null, null], ud: [0, 0, 1] } };
    window.ctx = { el(tag, cls, text) { const e = document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; },
      sfx() {}, buzz() {}, toast() {}, input(d) { inputs.push(d); }, player(id) { const i = ['a', 'b', 'c'].indexOf(id); return { name: ['Ann', 'Bob', 'Cy'][i], color: cols[i] }; } };
    UI.sheepdog.mount(document.getElementById('main'), document.getElementById('side'));
    UI.sheepdog.render(st, ctx);
  }, [LEFT, MEADOW, TEAMS, SEASON]);
  await page.waitForTimeout(1500);
  const mode = await page.evaluate(() => (document.querySelector('.dg-gl') ? '3d' : document.querySelector('.dg-flat') ? 'flat' : 'none'));
  // a stream of positions, then a pen, a woof and a golden sheep
  for (let k = 0; k < 20; k++) {
    await page.evaluate(([k, LEFT]) => {
      const d = st.sheepdog;
      const ev = k > 5 ? [[1, 'pen', 0, 0.5, 1.22, 1, 0], [2, 'bark', 0, 0.5, 0.95, 4], [3, 'gold'], [4, 'dash', 0, 0.5, 1.0], [5, 'pen', 1, 0.5, 0.08, 2, 2],
        [6, 'bark', 1, 0.5, 0.3, 3, 1, 1, 0.45], [7, 'out', 1, 1, -1], [8, 'whistle', 0, 0.5, 1.0, 2], [9, 'stampede', 0.5, 0.6, 6], [10, 'treat', 0, 'turbo'],
        [11, 'emote', 2, 'bow'], [12, 'spot', 0], [13, 'pen', 2, 0.05, 0.65, 10, 6], [14, 'clover', 0, 0.7, 0.8], [15, 'mud', 0, 0.3, 0.5], [16, 'wake', 11]] : [];
      UI.sheepdog.fast({ sh: d.sh.map(([id, x, y, vx, vy, g, sc, kd]) => [id, x + vx * k * 0.05, y + vy * k * 0.05, vx, vy, g, sc, kd]), ds: [k > 5 ? 3 : 0, 0, 0], dx: [0, 0, 0],
        br: d.br, pt: d.pt, bone: d.bone, evt: d.evt, spot: d.spot, pw: d.pw, ud: d.ud, wh: [k > 8 ? 4 : 0, 0, 0], dg: d.dg, sc: [4, 1, 0], pn: [4, 1, 0], left: LEFT - k * 0.05, cd: 0, bk: [k > 5 ? 3 : 0, 0, 0], ev });
    }, [k, LEFT]);
    await page.waitForTimeout(50);
  }
  const box = await page.locator(mode === '3d' ? '.dg-gl' : '.dg-flat').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7);
  await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 10, box.y + box.height * 0.7); await page.mouse.up();
  await page.waitForTimeout(400);
  const picked = await page.evaluate(() => inputs.find((i) => i.x != null));
  // 🕹️ thumbstick mode (#2479): toggle via top-bar button, drag past reach, verify stick follows & steers, then hides on release
  await page.click('#dgCtrl');
  const padSynced = await page.evaluate(() => document.getElementById('dgPad').checked && document.getElementById('dgCtrl').getAttribute('aria-pressed') === 'true');
  const beforeStick = await page.evaluate(() => inputs.length);
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.6);
  await page.mouse.down();
  const startLeft = await page.evaluate(() => parseFloat(document.getElementById('dgStick').style.left));
  await page.mouse.move(box.x + box.width * 0.4 + 90, box.y + box.height * 0.6);
  await page.waitForTimeout(120);
  const stickDuring = await page.evaluate(() => {
    const stEl = document.getElementById('dgStick');
    return { visible: !stEl.hidden, active: stEl.classList.contains('active'), left: parseFloat(stEl.style.left) };
  });
  await page.mouse.up();
  await page.waitForTimeout(60);
  const stickAfter = await page.evaluate((n0) => ({ hidden: document.getElementById('dgStick').hidden, steered: inputs.slice(n0).some((i) => i.x != null) }), beforeStick);
  const stickOk = padSynced && stickDuring.visible && stickDuring.active && stickDuring.left > startLeft + 20 && stickAfter.hidden && stickAfter.steered;
  if (shot) await page.screenshot({ path: shot });
  // 🔬 the probe box shows numbers
  const pr = await page.evaluate(() => ({ box: document.getElementById('gnProbe')?.textContent || '', stats: window.__probe, dog: window.__dgProbe }));
  if (!pr.stats || !(pr.stats.fps > 0) || !(pr.stats.frameAvg > 0) || !/dog off server/.test(pr.box) || !pr.dog) errors.push('probe: ' + JSON.stringify(pr).slice(0, 200));
  // 🏆 a cup round ends: the round's show, then the standings card; then the next round's title over its countdown
  await page.evaluate(() => {
    const d = st.sheepdog; d.cup = true; d.rounds = 3; d.round = 1; d.cupBreak = 8; d.roundNames = { 1: '🌿 the open meadow', 2: '🌾 hay bales', 3: '🌙 the dusk frenzy' };
    d.standings = d.seats.map((id, i) => ({ id, total: 4 - i, gain: 4 - i, rank: i + 1, was: i + 1 }));
    UI.sheepdog.render(st, ctx);
    UI.sheepdog.fast({ sh: [], dg: d.dg, sc: [0, 0, 0], tot: [4, 1, 0], pn: [0, 0, 0], left: 0, cd: 0, bk: [0, 0, 0], between: 7.9, round: 1, ev: [[90, 'round', 1, [0]]] });
  });
  await page.waitForTimeout(700);
  const rs = await page.evaluate(() => ({ win: document.getElementById('dgWin').textContent, shown: !document.getElementById('dgWin').hidden, stand: !document.getElementById('dgStand').hidden }));
  if (!rs.shown || !/Round 1 is yours/.test(rs.win) || rs.stand) errors.push('round show: ' + JSON.stringify(rs));
  if (shot) await page.screenshot({ path: shot.replace(/\.png$/, '-round.png') });
  await page.evaluate(() => { const d = st.sheepdog; UI.sheepdog.fast({ sh: [], dg: d.dg, sc: [0, 0, 0], tot: [4, 1, 0], pn: [0, 0, 0], left: 0, cd: 0, bk: [0, 0, 0], between: 4.5, round: 1, ev: [] }); });
  await page.waitForTimeout(2600);
  const rs2 = await page.evaluate(() => ({ winHidden: document.getElementById('dgWin').hidden, stand: !document.getElementById('dgStand').hidden }));
  if (!rs2.winHidden || !rs2.stand) errors.push('after the round show: ' + JSON.stringify(rs2));
  await page.evaluate(() => { const d = st.sheepdog; d.round = 2; d.standings = null; UI.sheepdog.render(st, ctx); UI.sheepdog.fast({ sh: [], dg: d.dg, sc: [0, 0, 0], tot: [4, 1, 0], pn: [0, 0, 0], left: 45, cd: 2.5, bk: [0, 0, 0], between: null, round: 2, ev: [] }); });
  await page.waitForTimeout(1300);   // (SwiftShader 3D here draws only a few frames a second)
  const ti = await page.evaluate(() => ({ t: document.getElementById('dgTitle').textContent, shown: !document.getElementById('dgTitle').hidden }));
  if (!ti.shown || !/Round 2 of 3/.test(ti.t)) errors.push('title card: ' + JSON.stringify(ti));
  if (shot) await page.screenshot({ path: shot.replace(/\.png$/, '-title.png') });
  // 🏆 the win show: the game ends, a banner and fireworks, the card held back (overDelay)
  await page.evaluate(() => { st.phase = 'over'; st.sheepdog.stats = [{}, {}, {}].map(() => ({ penned: 1, golds: 0, rush: 1, barks: 1, scared: 0 })); UI.sheepdog.render(st, ctx); });
  await page.waitForTimeout(1600);
  const win = await page.evaluate(() => ({ text: document.getElementById('dgWin').textContent, shown: !document.getElementById('dgWin').hidden, delay: UI.sheepdog.overDelay }));
  if (!win.shown || !/You win/.test(win.text) || !(win.delay > 3000)) errors.push('win show: ' + JSON.stringify(win));
  if (shot) await page.screenshot({ path: shot.replace(/\.png$/, '-win.png') });
  await page.evaluate(() => UI.sheepdog.unmount());
  await page.close();
  return { mode, picked, stickOk, errors };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0;
  for (const three of [true, false]) {
    const r = await run(browser, three, process.argv[2] && three ? process.argv[2] : process.argv[3] && !three ? process.argv[3] : null);
    console.log(three ? '3D  ' : 'flat', r.mode, 'tap→', JSON.stringify(r.picked), 'stick→', r.stickOk, r.errors.length ? 'ERRORS ' + r.errors.join(' | ') : 'no errors');
    if (r.errors.length || !r.picked || !r.stickOk || (three && r.mode !== '3d') || (!three && r.mode !== 'flat')) bad++;
  }
  await browser.close();
  if (bad) process.exit(1);
  console.log('Sheepdog browser test passed');
})().catch((e) => { console.error(e); process.exit(1); });
