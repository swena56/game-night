// E2E browser & WebGL tests for Lawn Croquet 3D (static/games/croquet3d.js + croquet.js).
// Run from repository root: node tests/croquet_browser.js
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const http = require('node:http');
const { extname, join } = require('node:path');
const { chromium } = require('playwright-core');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startStaticServer() {
  const staticDir = join(__dirname, '../static');
  const html = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="stylesheet" href="/games/croquet.css">
    <style>
      html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#0f1612; color:#eef2ea; font-family:system-ui,sans-serif; }
      .shell { display:flex; width:100vw; height:100vh; padding:0; margin:0; box-sizing:border-box; }
      main { flex:1; min-width:0; height:100%; display:flex; }
      aside { display:none; }
      .panel { background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:12px; padding:12px; }
      .panel h3 { margin:0 0 8px; font-size:0.98rem; }
      .hint { font-size:0.78rem; opacity:0.75; line-height:1.4; }
    </style>
    <div class="shell"><main id="arena"></main><aside id="sideGame"></aside></div>
    <script>
      window.UI = {};
      window.gfxLevel = () => 'low';
      window.sfxMuted = () => true;
    </script>
    <script src="/gl3.js"></script>
    <script src="/games/croquet3d.js"></script>
    <script src="/games/croquet.js"></script>`;
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = new URL(req.url, 'http://127.0.0.1').pathname;
      if (p === '/') {
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        return res.end(html);
      }
      if (p === '/favicon.ico') { res.writeHead(204); return res.end(); }
      const fp = join(staticDir, p);
      if (!existsSync(fp)) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': MIME[extname(fp)] || 'application/octet-stream' });
      res.end(readFileSync(fp));
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

function makeMockState(seq = 0, lastShot = null) {
  return {
    phase: 'playing',
    paused: false,
    croquet: {
      mode: 'backyard',
      surface: 'backyard',
      rules: 'classic',
      poisonEnabled: true,
      course: {
        id: 'backyard',
        name: 'Backyard 9-Wicket',
        width: 14,
        length: 26,
        wickets: [
          { id: 'W1', x: 0, z: 9.2, nx: 0, nz: -1, label: 'Wicket 1' },
          { id: 'W2', x: 0, z: 6.6, nx: 0, nz: -1, label: 'Wicket 2' },
          { id: 'W3', x: 3.6, z: 3.6, nx: 0, nz: -1, label: 'East-South Wing' },
          { id: 'W4', x: 0, z: 0, nx: 0, nz: -1, label: 'Center Wicket' },
          { id: 'W5', x: -3.6, z: -3.6, nx: 0, nz: -1, label: 'West-North Wing' },
          { id: 'W6', x: 0, z: -6.6, nx: 0, nz: -1, label: 'North Inner' },
          { id: 'W7', x: 0, z: -9.2, nx: 0, nz: -1, label: 'North Outer' },
          { id: 'W8', x: 3.6, z: -3.6, nx: 0, nz: 1, label: 'East-North Wing' },
          { id: 'W9', x: -3.6, z: 3.6, nx: 0, nz: 1, label: 'West-South Wing' },
        ],
        stakes: [
          { id: 'stake_s', x: 0, z: 11.2, label: 'Finishing Stake' },
          { id: 'stake_n', x: 0, z: -11.2, label: 'Turning Stake' },
        ],
      },
      balls: [
        { id: 0, owner: 'p1', label: 'Alice', color: 'blue', hex: '#2255a4', side: 0, x: 0, z: 10.35, progress: 0, total: 16, hoops: 0, dead: [], rover: false, poison: false, eliminated: false, elimReason: '', elimOrder: 0, staked: false, inPlay: true, strokes: 0, roquets: 0, eliminations: 0 },
        { id: 1, owner: 'p2', label: 'Bob', color: 'red', hex: '#c4302b', side: 1, x: 0.3, z: 10.6, progress: 0, total: 16, hoops: 0, dead: [], rover: false, poison: false, eliminated: false, elimReason: '', elimOrder: 0, staked: false, inPlay: true, strokes: 0, roquets: 0, eliminations: 0 },
      ],
      turnBall: 0,
      phase: 'aiming',
      strokesLeft: 1,
      activeHoop: 0,
      golfScores: { 0: 0, 1: 0 },
      nextTarget: { kind: 'wicket', id: 'W1', dir: [0, -1], name: 'Wicket 1 (North)' },
      roquetedId: null,
      croquetPending: false,
      shotSeq: seq,
      lastShot,
      notice: seq ? '✨ Cleared Wicket 1 (North) (+1 bonus stroke)' : '',
      noticeTone: seq ? 'gold' : 'info',
      winnerSide: null,
      isDraw: false,
      canAct: true,
    },
  };
}

(async () => {
  const { srv, url } = await startStaticServer();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'],
  });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const initialState = makeMockState();

    // Mount & render Croquet UI
    await page.evaluate((st) => {
      window.__sent = [];
      const create = Croquet3D.create;
      Croquet3D.create = (...args) => {
        const view = create(...args);
        if (!view) return view;
        const { ensureBalls, triggerElimination } = view;
        view.ensureBalls = (balls) => {
          const list = [...balls];
          window.__visible = list.filter((b) => b.visible).map((b) => b.id);
          ensureBalls(list);
        };
        view.triggerElimination = (id, x, z) => {
          window.__ko = { id, x, z };
          triggerElimination(id, x, z);
        };
        return view;
      };
      const ctx = { act: (type, extra) => window.__sent.push({ type, ...(extra || {}) }) };
      UI.croquet.mount(document.getElementById('arena'));
      UI.croquet.render(st, ctx);
    }, initialState);

    // Wait for Three.js 3D canvas to initialize
    await page.waitForFunction(() => window.__croquetState?.().has3d === true, { timeout: 10000 });
    const st0 = await page.evaluate(() => window.__croquetState());
    assert.equal(st0.has3d, true, 'WebGL 3D scene should initialize');
    assert.equal(st0.state, 'AIMING');
    assert.equal(st0.balls, 2);

    // Test all 5 camera modes
    for (const m of ['overview', 'tactical', 'follow', 'free', 'shot']) {
      await page.click(`#cqCam_${m}`, { noWaitAfter: true });
      const curCam = await page.evaluate(() => window.__croquetState().camMode);
      assert.equal(curCam, m, `Camera mode should switch to ${m}`);
    }

    // Test keyboard aim + Spacebar charge-and-release strike
    const aimBefore = await page.evaluate(() => window.__croquetState().aimAngle);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(160);
    await page.keyboard.up('ArrowRight');
    const aimAfter = await page.evaluate(() => window.__croquetState().aimAngle);
    assert.notEqual(aimBefore, aimAfter, 'ArrowRight should adjust aim angle');

    await page.keyboard.down('Space');
    await page.waitForTimeout(550);
    const chargingState = await page.evaluate(() => window.__croquetState());
    assert.equal(chargingState.state, 'CHARGING', 'Holding Space should enter CHARGING state');
    assert.ok(chargingState.power > 0.1, 'Power gauge should increase while charging');
    await page.keyboard.up('Space');

    const sent = await page.evaluate(() => window.__sent);
    assert.equal(sent.length, 1, 'Releasing Space should send exactly one shoot action');
    assert.equal(sent[0].type, 'shoot');
    assert.ok(sent[0].power >= 0.05 && sent[0].power <= 1.0);

    // Feed back a server shot trajectory and verify smooth playback
    const afterShot = makeMockState(1, {
      seq: 1,
      striker: 0,
      strikerLabel: 'Alice',
      strikerHex: '#2255a4',
      angle: -Math.PI / 2,
      power: 0.4,
      duration: 0.8,
      frames: [
        { t: 0.0, b: [[0, 0, 10.35, 0, -3.2], [1, 0.3, 10.6, 0, 0]] },
        { t: 0.4, b: [[0, 0, 9.5, 0, -2.0], [1, 0.3, 10.6, 0, 0]] },
        { t: 0.8, b: [[0, 0, 8.7, 0, 0], [1, 0.3, 10.6, 0, 0]] },
      ],
      events: [{ t: 0.25, kind: 'wicket', ball: 0, target: 'W1', speed: 1.2, x: 0, z: 9.2 }],
      notices: ['Cleared Wicket 1'],
    });
    afterShot.croquet.balls[0].z = 8.7;
    afterShot.croquet.balls[0].progress = 1;
    afterShot.croquet.turnBall = 1;

    const simSt = await page.evaluate((st) => {
      UI.croquet.render(st, { act: (type, extra) => window.__sent.push({ type, ...(extra || {}) }) });
      return {
        ...window.__croquetState(),
        name: cqCurName.textContent,
        noticeHidden: cqNotice.classList.contains('hidden'),
        sideName: document.querySelector('.cq-side-row.active .cq-side-name').textContent.trim(),
        shell: UI.croquet.turnText(st),
      };
    }, afterShot);

    assert.equal(simSt.state, 'SIMULATING', 'Client should enter SIMULATING on new server shot');
    assert.equal(simSt.name, 'Alice');
    assert.equal(simSt.sideName, 'Alice');
    assert.equal(simSt.noticeHidden, true);
    assert.match(simSt.shell, /Alice/);

    // Wait for playback to settle
    await page.waitForFunction(() => window.__croquetState?.().state === 'AIMING', { timeout: 5000 });
    assert.equal(await page.textContent('#cqCurName'), 'Bob');
    const resetAngle = await page.evaluate(() => window.__croquetState().aimAngle);
    assert.ok(Math.abs(resetAngle - Math.atan2(-1.4, -0.3)) > 0.02, 'Off-axis shot needs fine aiming');

    // Verify full-viewport canvas fill & non-overlapping HUD across 4 viewports & orientations
    const viewports = [
      { name: 'Desktop Landscape', width: 1440, height: 900 },
      { name: 'Tablet Portrait', width: 768, height: 1024 },
      { name: 'Mobile Portrait', width: 390, height: 844 },
      { name: 'Reported phone', width: 485, height: 916 },
      { name: 'Mobile Short Landscape', width: 844, height: 390 },
    ];
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(180);
      const geom = await page.evaluate(() => {
        const c = document.querySelector('.cq-canvas');
        const top = document.querySelector('.cq-top-hud');
        const ctrl = document.querySelector('.cq-controls');
        const strike = document.querySelector('#cqStrikeBtn');
        const cr = c.getBoundingClientRect();
        const tr = top.getBoundingClientRect();
        const br = ctrl.getBoundingClientRect();
        const sr = strike.getBoundingClientRect();
        return {
          vw: window.innerWidth,
          vh: window.innerHeight,
          cw: cr.width,
          ch: cr.height,
          topBottom: tr.bottom,
          ctrlTop: br.top,
          ctrlBottom: br.bottom,
          strikeRight: sr.right,
          strikeBottom: sr.bottom,
        };
      });
      assert.ok(geom.cw >= vp.width * 0.96, `${vp.name}: canvas width (${geom.cw}) must fill viewport (${vp.width})`);
      assert.ok(geom.ch >= vp.height * 0.96, `${vp.name}: canvas height (${geom.ch}) must fill viewport (${vp.height})`);
      assert.ok(geom.topBottom < geom.ctrlTop, `${vp.name}: top HUD (${geom.topBottom}) must not overlap bottom controls (${geom.ctrlTop})`);
      assert.ok(geom.strikeRight <= vp.width + 2, `${vp.name}: strike button must stay inside viewport width`);
      assert.ok(geom.strikeBottom <= vp.height + 2, `${vp.name}: strike button must stay inside viewport height`);
      console.log(`✓ ${vp.name} (${vp.width}x${vp.height}): canvas ${Math.round(geom.cw)}x${Math.round(geom.ch)} fills viewport cleanly`);
    }

    // The server already knows the final result. Playback must still show
    // both balls before impact, then the KO at the recorded location.
    const finish = makeMockState(2, {
      seq: 2, striker: 1, strikerLabel: 'Bob', strikerHex: '#c4302b',
      duration: 0.9, power: 0.2, poisonBalls: [1],
      frames: [
        { t: 0, b: [[0, 0, 8.7, 0, 0], [1, 0.3, 10.6, -0.5, -3.2]] },
        { t: 0.6, b: [[0, 0, 8.7, 0, -1], [1, 0, 8.8, 0, -0.2]] },
        { t: 0.9, b: [[0, 0, 8.4, 0, 0], [1, 0, 8.75, 0, 0]] },
      ],
      poisonEvents: [{ t: 0.6, kind: 'eliminate', ball: 0, x: 0, z: 8.7 }],
    });
    finish.phase = 'over';
    Object.assign(finish.croquet, { phase: 'finished', canAct: false, winnerSide: 1, turnBall: 1 });
    Object.assign(finish.croquet.balls[0], { inPlay: false, eliminated: true, elimReason: 'Hit by Bob' });
    Object.assign(finish.croquet.balls[1], { poison: true, eliminations: 1 });
    await page.setViewportSize({ width: 485, height: 916 });
    const before = await page.evaluate((st) => {
      UI.croquet.render(st, {});
      return {
        visible: window.__visible,
        victoryHidden: cqVictory.classList.contains('hidden'),
        shellDelay: UI.croquet.overDelay(),
        out: !!document.querySelector('.cq-badge-elim'),
      };
    }, finish);
    assert.deepEqual(before.visible, [0, 1]);
    assert.equal(before.victoryHidden, true);
    assert.equal(before.out, false);
    assert.ok(before.shellDelay > 1250, 'Shell must wait for knockout and roll');
    await page.waitForFunction(() => window.__croquetState().state === 'FINISHED');
    assert.deepEqual(await page.evaluate(() => window.__visible), [1]);
    assert.deepEqual(await page.evaluate(() => window.__ko), { id: 0, x: 0, z: 8.7 });
    assert.match(await page.innerText('#cqVictory'), /Bob Wins!/);
    assert.match(await page.innerText('#cqVictory'), /Hit by Bob/);

    // Exercise fallback drawing at the reported phone size.
    await page.evaluate((st) => {
      UI.croquet.unmount();
      GL3.renderer = () => null;
      UI.croquet.mount(document.getElementById('arena'));
      UI.croquet.render(st, {});
    }, initialState);
    await page.waitForFunction(() => document.querySelector('.cq-flat')?.width === 485);
    await page.evaluate((st) => UI.croquet.render(st, {}), finish);
    await page.waitForFunction(() => window.__croquetState().state === 'FINISHED');
    assert.match(await page.innerText('#cqVictory'), /Bob Wins!/);
    await page.evaluate(() => UI.croquet.unmount());
    assert.equal(errors.length, 0, `Expected zero console/page errors, got: ${errors.join('; ')}`);
    console.log('✓ Croquet 3D WebGL browser E2E & multi-viewport test passed (zero errors)');
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
