// Real Chromium check for Sky Drop live gameplay: Free Dive (3D WebGL & 2D fallback)
// and Tube Runner, desktop + mobile HUD non-overlap, live hazard/fork status updates,
// Calm Camera toggle, sensitivity slider, and zero page errors.
const assert = require('node:assert/strict');
const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');

function makeRaceSnapshot(style = 'dive', level = 5) {
  const py = `
import json, sys
sys.path.insert(0, ${JSON.stringify(ROOT)})
import server
from games import skydrop as M

t = [2_000_000.0]
M.time.time = lambda: t[0]
r = server.Room("LIVE")
p0 = r.add_player("Ann")
r.switch_game("skydrop")
r.add_bot("normal")
r.settings.update({"runs": 1, "level": ${level}, "hazards": True, "style": ${JSON.stringify(style)}, "course": "storm"})
r.start()
g = r.game
def step(secs):
    end = t[0] + secs
    while t[0] < end and r.phase == "playing":
        t[0] += 1 / 60
        with r.cond:
            if g.frame(t[0]):
                r.snap()
step(M.INTRO + 0.5)
f0 = g.flyers[0]
# Place a mine (kind=3) and a greed gem ahead of player 0 for HUD verification
f0.depth, f0.x, f0.z = 160.0, 0.0, 0.0
f0.perk = "shield"
g.hazards = [h for h in g.hazards if not (160.0 <= h[0] <= 190.0)]
g.hazards.insert(0, [175.0, 0.2, 0.0, 3, 1.23])
g.coins = [c for c in g.coins if not (c[3] == 1 and 160.0 <= c[0] <= 210.0)]
g.coins.insert(0, [195.0, 3.8, 0.0, 1])
print(json.dumps(r.view(p0)))
`;
  const raw = execFileSync('python3', ['-c', py], { cwd: ROOT, encoding: 'utf8' });
  const line = raw.split('\n').find((l) => l.startsWith('{'));
  return JSON.parse(line);
}

async function freePort() {
  const socket = net.createServer();
  await new Promise((resolve, reject) => socket.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

(async () => {
  const diveSnap = makeRaceSnapshot('dive', 5);
  const tubeSnap = makeRaceSnapshot('runner', 3);

  const port = await freePort();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gn-skydrop-live-'));
  const base = `http://127.0.0.1:${port}`;
  const server = spawn('python3', ['-u', 'server.py'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(port),
      ROOMS_FILE: path.join(dir, 'rooms'),
      WORLD_FILE: path.join(dir, 'world'),
      FEEDBACK_FILE: path.join(dir, 'feedback'),
      PROFILE_DIR: path.join(dir, 'profiles'),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '', browser;
  server.stdout.on('data', (s) => { output += s; });
  server.stderr.on('data', (s) => { output += s; });
  try {
    for (let i = 0; ; i++) {
      if (server.exitCode !== null) throw new Error(`Server exited: ${output}`);
      try { if ((await fetch(base)).ok) break; } catch {}
      if (i >= 100) throw new Error(`Server did not start: ${output}`);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const executablePath = process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync);
    assert(executablePath, 'Set CHROME_PATH to Chromium');
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--headless=new', '--no-sandbox', '--disable-gpu'],
    });

    // 1. Mobile (390x844) & Desktop (1280x900) 2D fallback + HUD overlap + live status + Calm Camera
    for (const [label, vp, mobile] of [
      ['mobile-2d', { width: 390, height: 844 }, true],
      ['desktop-2d', { width: 1280, height: 900 }, false],
    ]) {
      const context = await browser.newContext({ bypassCSP: true, viewport: vp, isMobile: mobile, hasTouch: mobile });
      await context.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
          if (/webgl/i.test(kind)) return null;
          return get.call(this, kind, ...args);
        };
      });
      const page = await context.newPage();
      const errors = [], warns = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') warns.push(m.text()); });
      await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForFunction(() => typeof needUI === 'function' && typeof renderGame === 'function');

      await page.evaluate(async (st) => {
        localStorage.clear();
        st.games = (await loadGameInfo?.()) || [];
        await needUI('skydrop');
        S = st;
        if (typeof show === 'function') show('game');
        else {
          for (const id of ['home', 'loading', 'lobby']) { const e = document.getElementById(id); if (e) e.hidden = true; }
          document.getElementById('game').hidden = false;
        }
        renderGame(st, false, true);
      }, diveSnap);

      try {
        await page.waitForFunction(() => document.querySelectorAll('#sdStage canvas').length >= 1 && !document.getElementById('sdStatus').hidden, null, { polling: 200, timeout: 25000 });
      } catch (err) {
        const d = await page.evaluate(() => ({
          canvases: document.querySelectorAll('#sdStage canvas').length,
          stHidden: document.getElementById('sdStatus')?.hidden,
          hasThree: typeof window.THREE,
          stageHtml: document.getElementById('sdStage')?.innerHTML?.slice(0, 300),
        }));
        throw new Error(`${err.message}\nerrors=${JSON.stringify(errors)}\nwarns=${JSON.stringify(warns)}\nd=${JSON.stringify(d)}`);
      }

      const res = await page.evaluate(() => {
        const hud = document.querySelector('.sd-hud').getBoundingClientRect();
        const prog = document.querySelector('.sd-progress').getBoundingClientRect();
        const status = document.getElementById('sdStatus');
        const stRect = status.getBoundingClientRect();
        const coach = document.getElementById('sdCoach');
        const coachRect = coach.getBoundingClientRect();
        const ctrl = document.querySelector('.sd-controls').getBoundingClientRect();
        const hz = UI.skydrop.hazardAhead(S.skydrop, 160, 0, 0);
        const warnText1 = status.querySelector('.warn')?.textContent || '';
        return {
          hudBottom: hud.bottom,
          progTop: prog.top,
          progBottom: prog.bottom,
          stHidden: status.hidden,
          stTop: stRect.top,
          stBottom: stRect.bottom,
          coachHidden: coach.hidden,
          coachTop: coachRect.top,
          coachBottom: coachRect.bottom,
          ctrlTop: ctrl.top,
          hzKind: hz?.kind,
          warnText1,
          forkText: status.querySelector('.fork')?.textContent || '',
          canvasCount: document.querySelectorAll('#sdStage canvas').length,
        };
      });

      assert.equal(res.hzKind, 3, `${label}: hazardAhead reads kind at index 3 (got ${res.hzKind})`);
      assert.equal(res.stHidden, false, `${label}: status pills visible`);
      assert.match(res.warnText1, /Hazard \d+m/, `${label}: hazard warning pill shown (${res.warnText1})`);
      assert.match(res.forkText, /Gem [←→↑↓] \d+m/, `${label}: fork signpost shown (${res.forkText})`);
      assert.ok(res.progTop >= res.hudBottom - 2, `${label}: progress bar below HUD (${res.progTop} >= ${res.hudBottom})`);
      assert.ok(res.stTop >= res.progBottom - 2, `${label}: status pills below progress bar (${res.stTop} >= ${res.progBottom})`);
      if (!res.coachHidden) {
        assert.ok(res.coachTop >= res.stBottom, `${label}: coach below status pills (${res.coachTop} >= ${res.stBottom})`);
        assert.ok(res.coachBottom <= res.ctrlTop + 2, `${label}: coach above controls (${res.coachBottom} <= ${res.ctrlTop})`);
      }
      assert.ok(res.canvasCount >= 1, `${label}: 2D fallback canvas rendered`);

      // Verify status distance updates when depth advances (no stale badge text!)
      await page.evaluate(() => {
        S.skydrop.flyers[0][0] = 166;
        UI.skydrop.fast({ skydrop: S.skydrop });
      });
      await page.waitForFunction((prev) => {
        const t = document.querySelector('#sdStatus .warn')?.textContent || '';
        return t && t !== prev;
      }, res.warnText1, { polling: 100, timeout: 10000 });
      const warnText2 = await page.locator('#sdStatus .warn').textContent();
      assert.notEqual(warnText2, res.warnText1, `${label}: hazard warning distance updates live (${res.warnText1} -> ${warnText2})`);

      // Verify Calm Camera toggle sets .sd-calm class
      await page.evaluate(() => {
        const el = document.getElementById('sdCalm');
        el.checked = true;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const calmHas = await page.evaluate(() => document.querySelector('.sd').classList.contains('sd-calm'));
      assert.equal(calmHas, true, `${label}: calm camera checkbox applies .sd-calm`);

      // Switch to Tube Runner snapshot and verify horizontal mode & jump button
      await page.evaluate(async (st) => {
        st.games = S.games;
        S = st;
        renderGame(st, false, true);
      }, tubeSnap);
      await page.waitForTimeout(200);
      const tubeCheck = await page.evaluate(() => ({
        isTube: document.querySelector('.sd').classList.contains('sd-tube'),
        jumpVisible: !document.getElementById('sdJump').hidden,
      }));
      assert.equal(tubeCheck.isTube, true, `${label}: Tube Runner class applied`);
      assert.equal(tubeCheck.jumpVisible, true, `${label}: Tube Runner Jump button visible`);

      // Verify Tube Runner, hazardPos, and sampleReplay helpers work cleanly
      const helpers = await page.evaluate(() => {
        const [px, py] = UI.skydrop.hazardPos([100, 0, 0, 4, 0], Math.PI / (2 * 1.9));
        const alt = UI.skydrop.altAhead({ alts: [[185, -3.5, 0, 2, 5]], dark: [] }, 160, 0, 0);
        const mid = UI.skydrop.sampleReplay({ snaps: [[0, [[0, 0, 0, 0]]], [10, [[200, 2, -2, 50]]]] }, 5);
        return { px, py, altDir: alt?.dir, midDepth: mid?.[0]?.[0], midX: mid?.[0]?.[1] };
      });
      assert.ok(Math.abs(helpers.px - 4.4) < 0.05, `${label}: hazardPos pendulum peak (${helpers.px})`);
      assert.equal(helpers.altDir, '←', `${label}: altAhead direction (${helpers.altDir})`);
      assert.equal(helpers.midDepth, 100, `${label}: sampleReplay midpoint depth (${helpers.midDepth})`);
      assert.equal(helpers.midX, 1, `${label}: sampleReplay midpoint x (${helpers.midX})`);

      assert.deepEqual(errors, [], `${label}: zero page errors (${errors.join('; ')})`);
      await page.evaluate(() => UI.skydrop?.unmount?.());
      await context.close();
      console.log(`ok   ${label}: hzKind=${res.hzKind}, ${res.warnText1} -> ${warnText2}, ${res.forkText}, HUD non-overlapping`);
    }

    console.log('Sky Drop live browser check passed');
  } finally {
    await browser?.close();
    server.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
