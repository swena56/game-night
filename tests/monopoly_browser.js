// Run with: node tests/monopoly_browser.js
// Verifies the Three.js 3D Monopoly tabletop: 3D board, tokens, houses/hotels, dice roll,
// stepping glow effects, Chance/Community Chest 3D card draw, floating cash badges,
// camera controls (Focus, Follow, Overhead, Reset), and Top 2D fallback.
const { chromium } = require('playwright-core');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');

function loadInitialState() {
  const raw = execFileSync('python3', ['-c', `
import json, random
from types import SimpleNamespace
from games.monopoly import Monopoly
class P:
    def __init__(self, i): self.id=i; self.name=i; self.g=SimpleNamespace(); self.eliminated=False
class R:
    def __init__(self): self.settings={}; self.players={i:P(i) for i in ['p0','p1','p2','p3','p4','p5']}; self.phase='playing'; self.turn='p0'
    def begin_turn(self, i): self.turn=i
    def add_log(self, *a): pass
r = R(); g = Monopoly(r); g.start(list(r.players.values()), random.Random(7))
g.owners.update({1:'p0', 3:'p0', 6:'p1', 8:'p1', 9:'p1', 37:'p4', 39:'p4'})
g.buildings.update({1:2, 3:3, 6:1, 8:2, 9:4, 37:5, 39:5})
r.players['p0'].g.position = 1
r.players['p1'].g.position = 9
r.players['p2'].g.position = 10; r.players['p2'].g.jail = 1
g.dice = [5, 3]; g.roll_id = 1
print(json.dumps(g.view(r.players['p0'])))
`], { cwd: root, encoding: 'utf8' });
  return JSON.parse(raw);
}

(async () => {
  const initial = loadInitialState();
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: [
      '--no-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });

    await page.setContent(`<!doctype html><body style="margin:0;padding:16px;background:#0c1718;display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:16px;"><main></main><aside></aside></body>`);
    for (const file of ['static/style.css', 'static/games/monopoly.css']) {
      await page.addStyleTag({ path: path.join(root, file) });
    }
    await page.evaluate(() => {
      window.UI = {};
      window.gfxLevel = () => 'low'; // keep software SwiftShader crisp and fast in automated tests
    });
    for (const file of ['static/vendor/three.min.js', 'static/gl3.js', 'static/games/monopoly3d.js', 'static/games/monopoly.js']) {
      await page.addScriptTag({ path: path.join(root, file) });
    }

    await page.evaluate(() => {
      const create = Monopoly3D.create;
      Monopoly3D.create = (...args) => (window.testMonopolyCamera = create(...args));
    });
    await page.evaluate((data) => {
      window.state = { phase: 'playing', paused: false, turn: 'p0', me: { id: 'p0', spectator: false }, monopoly: data.monopoly };
      const names = { p0: 'Alice', p1: 'Ben', p2: 'Clara', p3: 'Devon', p4: 'Elena', p5: 'Finn' };
      window.sent = [];
      window.ctx = {
        myTurn: true, readOnly: false,
        act: (type, payload) => { window.sent.push([type, payload]); return Promise.resolve(); },
        quiet: () => {},
        sfx: () => {},
        player: (id) => ({ id, name: names[id] || id }),
      };
      UI.monopoly.mount(document.querySelector('main'), document.querySelector('aside'));
      UI.monopoly.render(window.state, window.ctx);
    }, initial);

    await page.waitForTimeout(250);

    // 0. Top 2D is active by default (#540), board is square, YOU badge is shown, and hold-click opens manage modal (#543)
    const default2d = await page.evaluate(() => {
      const b = document.getElementById('mpBoard')?.getBoundingClientRect() || { width: 0, height: 0 };
      return {
        hidden3d: document.getElementById('mp3d').hidden,
        hidden2d: document.getElementById('mpScene').hidden,
        bw: Math.round(b.width),
        bh: Math.round(b.height),
        youTag: document.querySelector('#mpToken0 .mp-tok-tag')?.textContent || '',
      };
    });
    assert(default2d.hidden3d && !default2d.hidden2d, `Top 2D board should be active by default: ${JSON.stringify(default2d)}`);
    assert(default2d.bw > 300 && Math.abs(default2d.bw - default2d.bh) <= 2, `2D board should be a large square: ${JSON.stringify(default2d)}`);
    assert.strictEqual(default2d.youTag, 'YOU', 'Player 0 token should show YOU tag');

    // Hold-click on owned Mediterranean Ave (tile 1, complete brown set) opens #mpHoldModal without errors
    await page.evaluate(() => {
      const btn = document.querySelector('#mpTiles button[data-index="1"]');
      const r = btn.getBoundingClientRect();
      btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
    });
    await page.waitForFunction(() => !document.getElementById('mpHoldModal').hidden, null, { timeout: 5000 });
    await page.evaluate(() => {
      const btn = document.querySelector('#mpTiles button[data-index="1"]');
      btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
      document.querySelector('#mpHoldModal button[data-act="build"]').click();
    });
    assert.deepStrictEqual((await page.evaluate(() => window.sent)).at(-1), ['build', { property: 1 }]);
    assert(await page.evaluate(() => document.getElementById('mpHoldModal').hidden), 'Hold modal should close after build');

    // Switch to 3D view and verify 3D canvas + controls
    await page.evaluate(() => document.getElementById('mpView').click());
    await page.waitForTimeout(450);

    // 1. 3D canvas mounted, visible, and 3D controls exposed
    const initCheck = await page.evaluate(() => {
      const c = document.querySelector('#mp3d canvas.mp3d-canvas');
      const r = c ? c.getBoundingClientRect() : { width: 0, height: 0 };
      return {
        hasCanvas: !!c,
        w: Math.round(r.width),
        h: Math.round(r.height),
        hidden3d: document.getElementById('mp3d').hidden,
        hidden2d: document.getElementById('mpScene').hidden,
        focusVisible: !document.getElementById('mpFocus').hidden,
        followVisible: !document.getElementById('mpFollow').hidden,
        projVisible: !document.getElementById('mpProjection').hidden,
        dockVisible: !document.getElementById('mpCamDock').hidden,
      };
    });
    assert(initCheck.hasCanvas && initCheck.w > 350 && initCheck.h > 300, `3D canvas missing or collapsed: ${JSON.stringify(initCheck)}`);
    assert(!initCheck.hidden3d && initCheck.hidden2d, '3D board should be active after clicking 3D view');
    assert(initCheck.focusVisible && initCheck.followVisible && initCheck.projVisible && initCheck.dockVisible, '3D camera controls and dock should be visible');

    // Shortcuts submit only the action appropriate to the current stage.
    await page.keyboard.press('Enter');
    assert.strictEqual((await page.evaluate(() => window.sent)).at(-1)[0], 'roll');
    await page.evaluate(() => { window.state = structuredClone(window.state); window.state.monopoly.stage = 'end'; UI.monopoly.render(window.state, window.ctx); });
    await page.keyboard.press('Enter');
    assert.strictEqual((await page.evaluate(() => window.sent)).at(-1)[0], 'end');
    await page.evaluate(() => { window.state = structuredClone(window.state); window.state.monopoly.stage = 'buy'; UI.monopoly.render(window.state, window.ctx); });
    // Verify Auction / Pass secondary button has readable dark-on-light contrast (#520)
    const auctionContrast = await page.evaluate(() => {
      const btn = document.querySelector('#mpActions button[data-action="decline"]');
      const cs = getComputedStyle(btn);
      const rgb = (s) => (s.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map(Number);
      const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
      return { text: btn.textContent, fgLum: lum(rgb(cs.color)), bgImg: cs.backgroundImage, color: cs.color };
    });
    assert(auctionContrast.fgLum < 80 && /255,\s*255,\s*255|#fff/i.test(auctionContrast.bgImg), `Auction / Pass button must have light surface + dark text: ${JSON.stringify(auctionContrast)}`);
    await page.keyboard.press('b');
    assert.strictEqual((await page.evaluate(() => window.sent)).at(-1)[0], 'buy');
    // Verify ArrowLeft / ArrowRight rotate the 3D board (#522)
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const yawBeforeArrow = await page.evaluate(() => testMonopolyCamera.getCameraState().yaw);
    await page.keyboard.press('ArrowRight');
    const yawAfterRight = await page.evaluate(() => testMonopolyCamera.getCameraState().yaw);
    assert(yawAfterRight > yawBeforeArrow + 0.2, `ArrowRight should rotate 3D board (${yawBeforeArrow} -> ${yawAfterRight})`);
    await page.keyboard.press('ArrowLeft');
    const yawAfterLeft = await page.evaluate(() => testMonopolyCamera.getCameraState().yaw);
    assert(Math.abs(yawAfterLeft - yawBeforeArrow) < 0.01, 'ArrowLeft should rotate back');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => { window.state = structuredClone(window.state); window.state.monopoly.stage = 'roll'; UI.monopoly.render(window.state, window.ctx); });
    await page.focus('#mpSpaceSelect');
    const sentBefore = await page.evaluate(() => window.sent.length);
    await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
    assert.strictEqual(await page.evaluate(() => window.sent.length), sentBefore, 'Focused controls must keep Enter');
    await page.click('.mp-stats summary');
    assert((await page.textContent('#mpStats')).includes('Game started'));

    // Inspection uses orthographic projection and holds the camera until following is resumed.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('#mpProjection');
    let camera = await page.evaluate(() => testMonopolyCamera.getCameraState());
    assert.equal(camera.projection, 'orthographic');
    assert.equal(camera.followCam, false);
    assert(Math.abs(camera.pitch - 1.49) < 0.001, 'Reduced-motion camera transition should finish immediately');
    await page.evaluate(() => document.querySelector('#mp3d canvas').dispatchEvent(new WheelEvent('wheel', {deltaY: 30, bubbles:true, cancelable:true})));
    camera = await page.evaluate(() => testMonopolyCamera.getCameraState());
    await page.evaluate(() => { window.state = structuredClone(window.state); window.state.monopoly.rollId++; UI.monopoly.render(window.state, window.ctx); });
    const held = await page.evaluate(() => testMonopolyCamera.getCameraState());
    assert.equal(held.dist, camera.dist, 'A new roll should preserve the inspection camera');
    await page.click('#mpFollow');
    assert.equal(await page.evaluate(() => testMonopolyCamera.getCameraState().projection), 'perspective');
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    // Keyboard and screen reader access remains available while the 3D board is shown.
    await page.selectOption('#mpSpaceSelect', '1');
    assert((await page.textContent('#mpProperty')).includes(initial.monopoly.spaces[1].name));
    await page.focus('#mpSpaceSelect');
    await page.evaluate(() => UI.monopoly.render(window.state, window.ctx));
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'mpSpaceSelect');
    assert((await page.getAttribute('#mpTiles [data-index="1"]', 'aria-label')).includes('Owned by Alice'));
    await page.focus('#mpActions button');
    await page.evaluate(() => UI.monopoly.render(window.state, window.ctx));
    assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.action), 'roll');

    // 2. Smart Cam is active by default; trigger a roll landing on Chance with cash gain & drawn card
    assert.strictEqual(await page.getAttribute('#mpFollow', 'aria-pressed'), 'false', 'Inspecting a space should pause Smart Cam');
    await page.click('#mpFollow');

    await page.evaluate(() => {
      const m = window.state.monopoly;
      m.dice = [4, 2];
      m.rollId = 3;
      m.players.p0.position = 7;
      m.players.p0.money = 1650;
      m.move = { player: 'p0', from: 1, to: 7, id: 3, path: [{ from: 1, to: 7, jump: false }] };
      m.lastCard = { id: 3, deck: 'chance', text: 'Your investment matures: collect $150.', player: 'p0' };
      m.message = 'Your investment matures: collect $150.';
      m.stage = 'end';
      UI.monopoly.render(window.state, window.ctx);
    });

    await page.waitForFunction(() => {
      const card = document.getElementById('mpCardPopup');
      const floats = document.querySelectorAll('#mpFloatLayer .mp-float');
      return card && !card.hidden && floats.length > 0;
    }, null, { polling: 100, timeout: 12000 });
    const eventCheck = await page.evaluate(() => ({
      cardVisible: !document.getElementById('mpCardPopup').hidden,
      cardText: document.getElementById('mpCardPopup').textContent,
      floats: [...document.querySelectorAll('#mpFloatLayer .mp-float')].map((el) => el.textContent),
      diceText: document.getElementById('mpDice').textContent,
    }));
    assert(eventCheck.cardVisible && /investment matures/i.test(eventCheck.cardText), `Card popup missing: ${JSON.stringify(eventCheck)}`);
    assert(eventCheck.floats.some((t) => t.includes('+$150')), `Floating cash gain missing: ${JSON.stringify(eventCheck)}`);
    assert(eventCheck.diceText.includes('6'), 'Dice sum should show 6');

    // 2b. Move around the corner onto the left side (tile 14) so Smart Cam rotates & frames upright
    await page.evaluate(() => {
      const m = window.state.monopoly;
      m.dice = [4, 3];
      m.rollId = 4;
      m.players.p0.position = 14;
      m.move = { player: 'p0', from: 7, to: 14, id: 4, path: [{ from: 7, to: 14, jump: false }] };
      m.message = 'Alice landed on Virginia Avenue.';
      m.stage = 'buy';
      UI.monopoly.render(window.state, window.ctx);
    });
    await page.waitForTimeout(400);

    // 3. Test building upgrade floating callout + 3D hotel/house sync
    await page.evaluate(() => {
      const m = window.state.monopoly;
      m.spaces[1].buildings = 3;
      m.players.p0.money = 1600;
      UI.monopoly.render(window.state, window.ctx);
    });
    await page.waitForFunction(() => [...document.querySelectorAll('#mpFloatLayer .mp-float')].some((el) => /BUILT/i.test(el.textContent)), null, { polling: 100, timeout: 8000 });
    const buildFloats = await page.evaluate(() => [...document.querySelectorAll('#mpFloatLayer .mp-float')].map((el) => el.textContent));
    assert(buildFloats.some((t) => /BUILT/i.test(t)), `Build floating badge missing: ${JSON.stringify(buildFloats)}`);

    // 4. Camera controls: player card focus, My Piece, on-stage 90° dock & zoom, Top-Down, Full Board (Reset/Esc), Auto Cam & Top 2D
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('#mpPlayers .mp-player[data-player="p1"]');
    await page.click('#mpFocus');
    assert((await page.evaluate(() => testMonopolyCamera.getCameraState().dist)) < 12.5, 'My Piece should zoom close onto token');
    const yawBeforeDock = await page.evaluate(() => testMonopolyCamera.getCameraState().yaw);
    await page.click('#mpTurnRight');
    const yawAfterDock = await page.evaluate(() => testMonopolyCamera.getCameraState().yaw);
    assert(Math.abs((yawAfterDock - yawBeforeDock) - Math.PI / 2) < 0.05 || Math.abs(yawAfterDock - yawBeforeDock) > 0.5, 'Dock ↷ should rotate board side');
    const distBeforeZoom = await page.evaluate(() => testMonopolyCamera.getCameraState().dist);
    await page.click('#mpZoomIn');
    assert((await page.evaluate(() => testMonopolyCamera.getCameraState().dist)) < distBeforeZoom, 'Dock ＋ should zoom in');
    await page.click('#mpProjection');
    assert.strictEqual(await page.evaluate(() => testMonopolyCamera.getCameraState().projection), 'orthographic');
    assert.strictEqual(await page.textContent('#mpProjection'), 'Angled 3D');
    await page.click('#mpResetCam');
    assert.strictEqual(await page.evaluate(() => testMonopolyCamera.getCameraState().projection), 'perspective', 'Full Board must exit orthographic Top-Down');
    assert.strictEqual(await page.textContent('#mpProjection'), '⬇ Top-Down');
    // Escape returns cleanly from Top-Down to Full Board
    await page.click('#mpProjection');
    await page.keyboard.press('Escape');
    assert.strictEqual(await page.evaluate(() => testMonopolyCamera.getCameraState().projection), 'perspective', 'Escape should return to Full Board perspective');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    if (await page.getAttribute('#mpFollow', 'aria-pressed') === 'false') await page.click('#mpFollow');
    await page.click('#mpFollow');
    assert.strictEqual(await page.getAttribute('#mpFollow', 'aria-pressed'), 'false', 'Auto Cam toggle should turn off');
    await page.click('#mpFollow');
    assert.strictEqual(await page.getAttribute('#mpFollow', 'aria-pressed'), 'true', 'Auto Cam toggle should turn back on');

    await page.click('#mpView');
    const in2d = await page.evaluate(() => {
      const stage = document.getElementById('mpScene').getBoundingClientRect();
      const board = document.getElementById('mpBoard').getBoundingClientRect();
      const tiles = [...document.querySelectorAll('#mpTiles .mp-tile')];
      const overflowing = tiles.filter((t) => {
        const r = t.getBoundingClientRect();
        return r.left < board.left - 1 || r.right > board.right + 1 || r.top < board.top - 1 || r.bottom > board.bottom + 1
          || t.scrollWidth > t.clientWidth + 2 || t.scrollHeight > t.clientHeight + 2;
      }).map((t) => t.dataset.index);
      return {
        hidden3d: document.getElementById('mp3d').hidden,
        visible2d: !document.getElementById('mpScene').hidden,
        tiles: tiles.length,
        boardW: Math.round(board.width),
        boardH: Math.round(board.height),
        stageH: Math.round(stage.height),
        overflowing,
      };
    });
    assert(in2d.hidden3d && in2d.visible2d && in2d.tiles === 40, `Top 2D toggle failed: ${JSON.stringify(in2d)}`);
    assert(in2d.boardW > 350 && Math.abs(in2d.boardW - in2d.boardH) <= 2, `Top 2D board should be large and square: ${JSON.stringify(in2d)}`);
    assert(in2d.boardH >= in2d.stageH * 0.78, `Top 2D board should fill stage cleanly: ${JSON.stringify(in2d)}`);
    assert.strictEqual(in2d.overflowing.length, 0, `Top 2D tiles must not overflow their bounds: ${JSON.stringify(in2d.overflowing)}`);

    await page.click('#mpView');
    assert.strictEqual(await page.evaluate(() => document.getElementById('mp3d').hidden), false, 'Should return cleanly to 3D');

    // 5. Game-over state renders winner banner & on-board victory celebration cleanly (#531), then unmount releases WebGL context
    await page.evaluate(() => {
      window.state = structuredClone(window.state);
      window.state.phase = 'over';
      window.state.winner = 'p0';
      UI.monopoly.render(window.state, window.ctx);
    });
    const overCheck = await page.evaluate(() => ({
      badge: document.getElementById('mpTurnBadge').textContent,
      msg: document.getElementById('mpMessage').textContent,
      vicVisible: !document.getElementById('mpVictoryBanner').hidden,
      vicText: document.getElementById('mpVictoryBanner').textContent,
      overDelay: UI.monopoly.overDelay,
      hasMeBadge: !!document.querySelector('#mpTokens .mp-token.is-me .mp-tok-tag'),
    }));
    assert(/Alice wins/i.test(overCheck.badge) && /Alice wins/i.test(overCheck.msg) && !/turn/i.test(overCheck.msg), `Game-over banner wrong: ${JSON.stringify(overCheck)}`);
    assert(overCheck.vicVisible && /Alice/i.test(overCheck.vicText) && overCheck.overDelay >= 2500, `On-board victory banner/delay missing: ${JSON.stringify(overCheck)}`);
    assert(overCheck.hasMeBadge, '2D tokens should mark player piece with YOU badge');
    await page.evaluate(() => UI.monopoly.unmount());
    assert.strictEqual(errors.length, 0, 'Browser errors encountered: ' + errors.join('; '));
    console.log('ok: Monopoly 3D board, tokens, houses, dice, card draw, cash callouts, camera controls & 2D fallback');
  } finally {
    if (errors.length) console.error('Browser errors:', errors);
    await browser.close();
  }
})();
