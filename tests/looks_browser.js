// The improvement guide's additions in real Chromium at phone width (485 px): each one shows, does what it says, spills
// nothing sideways and raises no error. Screenshots go to tests/_shots (or SHOTS). One browser at a time.
//   CHROMIUM=/path/to/chrome node tests/looks_browser.js [name ...]      SPD_ANGLE=gl-egl draws on the graphics chip
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..'), SHOTS = process.env.SHOTS || path.join(__dirname, '_shots');
const GL = process.env.SPD_ANGLE ? [`--use-angle=${process.env.SPD_ANGLE}`, '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
// the real server, except that a player called Auto… is played by a bot once the game starts, so a check can watch a game through
const SERVER = `
import sys
sys.path.insert(0, '.')
from games import GAMES, GAME_INFO
for info in GAME_INFO:
    info['unlockLevel'] = 1          # the locks are not what is checked
for cls in set(GAMES.values()):
    def wrap(start):
        def run(self, seated, rng):
            out = start(self, seated, rng)
            if self.id == 'gin':
                me = next(k for k, p in enumerate(seated) if p.human())
                me = self.seats.index(seated[me].id)
                for k, c in enumerate(['AC', '2C', '3C', '7H', '7D', '7S', '9D', 'TD', 'JD', '2S']):
                    for pile in [*self.hands, self.stock, self.discard]:
                        if c in pile:
                            pile[pile.index(c)], self.hands[me][k] = self.hands[me][k], c
                            break
            for p in seated:
                if p.name.startswith('Auto'):
                    p.bot = 'hard'
                    cls_ = type(p)      # still a person to the room, which would close without one
                    if not hasattr(cls_, 'auto_ok'):
                        cls_.auto_ok, was = True, cls_.human
                        cls_.human = lambda self: self.name.startswith('Auto') or was(self)
            return out
        return run
    if 'start' in vars(cls):
        cls.start = wrap(cls.start)
sys.argv = ['server.py']
__file__ = 'server.py'
src = open(__file__, encoding='utf-8').read()
for was, now in (('"/api/create": (6, 60)', '"/api/create": (600, 60)'), ('MAX_ROOMS = 32', 'MAX_ROOMS = 500')):   # one room per check, and quick ones
    assert src.count(was) == 1, was
    src = src.replace(was, now)
exec(compile(src, __file__, 'exec'), globals())
`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const panel = (word, auto, ms = 100000) => ({ auto, async run(p) {
  await p.waitForFunction((w) => [...document.querySelectorAll('details summary')].some((s) => s.textContent.includes(w)), word, { timeout: ms });
  if (await p.evaluate((w) => { const s = [...document.querySelectorAll('summary')].find((x) => x.textContent.includes(w)); return !s.getClientRects().length; }, word) && await p.locator('#sideBtn').isVisible()) await p.locator('#sideBtn').click();
  const text = await p.evaluate((w) => { const d = [...document.querySelectorAll('details')].find((x) => x.querySelector('summary')?.textContent.includes(w)); d.open = true; d.scrollIntoView({ block: 'center' }); return d.innerText; }, word);
  assert(text.length > word.length + 15, `the ${word} panel is empty: ${text}`);
  return text.replace(/\s+/g, ' ').slice(0, 230);
} });

const CHECKS = {
  fantan: panel('Your roads out'), palace: { game: 'palace', ...panel('Face-down planner', true) }, pinochle: panel('Meld helper'), pitch: panel('What each suit could score'),
  sixtysix: panel('Close the stock'), fivehundred: panel('The bid at stake'), canasta: panel('Canastas'), euchre: panel('Trump recap'), skat: panel('Game values'),
  whist: panel('trick by trick', true), germanwhist: panel('Stock picks', true), bezique: panel('Melds this hand', true), truc: panel('Stake', true), cheat: panel('Calls so far', true),
  ratscrew: panel('Slap review', true), spoons: { settings: { mode: 'practice' }, ...panel('Practice') }, ecarte: { async run() { return 'starts'; } }, nertz: { async run() { return 'starts'; } },
  president: { settings: { hands: 2 }, ...panel('xchange', true, 300000) },
  bridge: panel('Auction review', true, 300000), mao: { async run(p) {   // break rules until it costs a card, then read why
    for (let k = 0; k < 12 && !(await p.evaluate(() => [...document.querySelectorAll('summary')].some((s) => s.textContent.includes('Your penalties')))); k++) {
      await p.waitForFunction(() => S?.turn === S?.me?.id, null, { timeout: 60000 });
      await p.evaluate((n) => { const h = Object.values(S).find((v) => v?.hand && v?.seats).hand; return act('play', { card: h[n % h.length] }).catch(() => 0); }, k); await wait(900);
    }
    return panel('Your penalties').run(p);
  } }, kowhist: panel('How to have stayed in', true, 300000), ranter: says(/Lowest card .*?\./, { auto: true, ms: 120000 }),
  holdem: { async run(p) {
    if (await p.locator('#sideBtn').isVisible()) await p.locator('#sideBtn').click();
    await p.evaluate(() => { for (let d = document.getElementById('hePractice'); d; d = d.parentElement?.closest('details')) d.open = true; });
    await p.locator('#hePracticeBody button').first().waitFor();
    const live = await p.evaluate(() => JSON.stringify([S.holdem.pot, S.holdem.hand]));
    await p.locator('#hePracticeBody button', { hasText: 'Call' }).click();
    await p.locator('.he-prac-verdict').waitFor();
    await p.locator('#hePractice').scrollIntoViewIfNeeded();
    assert.equal(await p.evaluate(() => JSON.stringify([S.holdem.pot, S.holdem.hand])), live, 'practice changed the live hand');
    return (await p.locator('#hePracticeBody').innerText()).replace(/\s+/g, ' ').slice(0, 230);
  } },
  speed: { async run(p) {
    const before = await p.locator('.sp-stock').count(), order = () => p.evaluate(() => [...document.querySelectorAll('.sp-pile, .sp [data-pile]')].map((x) => Math.round(x.getBoundingClientRect().x)));
    assert.equal(before, 2, 'both stocks have a bar');
    const was = await order();
    await p.locator('#spLayout').click();
    assert(await p.evaluate(() => document.querySelector('.sp').classList.contains('face')));
    return `${await p.locator('#spLayout').innerText()} ${JSON.stringify(was)} -> ${JSON.stringify(await order())}`;
  } },
  freecell: { async run(p) { const t = await p.evaluate(() => document.body.innerText); return t.includes('🛡️') ? t.match(/🛡️.*/)[0].slice(0, 160) : 'no card ready yet'; } },
  lastcard: { settings: { jumpin: true }, async run(p) { await p.locator('.lc-jump').waitFor(); return p.locator('.lc-jump').innerText(); } },
  rummy: { async run() { return 'starts'; } },
  lantern: { auto: true, async run(p) {
    await p.waitForFunction(() => [...document.querySelectorAll('summary')].some((s) => s.textContent.includes('How each bid did')), null, { timeout: 100000 });
    return p.evaluate(() => { const d = [...document.querySelectorAll('details')].find((x) => x.innerText.includes('How each bid did')); d.open = true; d.scrollIntoView({ block: 'center' }); return d.innerText.replace(/\s+/g, ' ').slice(0, 230); });
  } },
  sumo: { auto: true, settings: { mode: 'practice' }, async run(p) {
    await p.waitForFunction(() => { const b = document.getElementById('smBumpBtn'); return b && !b.hidden; }, null, { timeout: 60000 });
    for (let i = 0; i < 20 && !(await p.locator('#smBump').isVisible()); i++) { await wait(1500); await p.locator('#smBumpBtn').click(); await wait(500); }
    assert(await p.locator('#smBump').isVisible(), 'the bump overlay never opened');
    const text = await p.locator('#smBump p').innerText();
    await wait(1500); this_shot = await p.screenshot();
    const clear = await p.evaluate(() => { const b = document.getElementById('smBump'); if (b.hidden) return true; const c = b.querySelector('canvas').getBoundingClientRect(); return b.querySelector('p').getBoundingClientRect().top >= c.bottom - 1; });
    assert(clear, 'the drawing covers its caption');
    const skipped = await p.evaluate(() => { document.getElementById('smBumpBtn').click(); return new Promise((ok) => setTimeout(() => { const b = document.getElementById('smBump'), up = !b.hidden; b.querySelector('button').click(); ok(up && b.hidden); }, 700)); });
    assert(skipped, 'Skip leaves the overlay up');
    return text;
  } },
  hockey: { auto: true, async run(p) {
    await p.waitForFunction(() => S?.hockey?.lastGoal, null, { timeout: 90000 }); await wait(900);
    const t = await p.evaluate(() => S.hockey.lastGoal.touch); assert(t === null || t.length === 3, JSON.stringify(t));
    return `last touch ${JSON.stringify(t)}`;
  } },
  rally: { auto: true, settings: { laps: 3 }, async run(p) {
    await p.waitForFunction(() => document.querySelectorAll('.ra-trace-laps button').length >= 2, null, { timeout: 170000 });
    await p.locator('#raTrace').scrollIntoViewIfNeeded();
    const text = await p.locator('#raTrace').innerText(); assert(/(Faster|Slower) by/.test(text), text);
    return text.replace(/\s+/g, ' ');
  } },
  midway: { async run(p) {
    await p.locator('#mwDemo').waitFor({ timeout: 40000 }); const first = await p.locator('#mwDemoText').innerText();
    await p.waitForFunction((t) => { const x = document.getElementById('mwDemoText').textContent; return x && x !== t; }, first);
    const later = await p.locator('#mwDemoText').innerText(); assert.notEqual(first, later);
    await p.locator('#mwDemoSkip').click(); await wait(300);
    assert(!(await p.locator('#mwDemo').isVisible()), 'Skip leaves the demo up');
    const me = await p.evaluate(() => JSON.stringify(Object.values(S).find((v) => v?.booths)?.booths));
    assert(!/"shots":\[\{/.test(me.split('"shots"')[1] ? '"shots"' + me.split('"shots"')[1] : ''), 'the demo threw a ball');
    await p.locator('#mwShow').click(); assert(await p.locator('#mwDemo').isVisible(), 'the button does not show it again');
    await wait(1800); await p.locator('#mwDemo').scrollIntoViewIfNeeded(); this_shot = await p.screenshot();
    return `${first} … ${later}`;
  } },
  cannon: { settings: { guide: 'full' }, async run(p) {
    await p.waitForFunction(() => S?.turn === S?.me?.id, null, { timeout: 60000 }); await wait(2500); return 'my turn, full guide';
  } },
  stones: { auto: true, settings: { ends: 2 }, async run(p) {
    await p.waitForFunction(() => document.querySelector('#icDoneRep canvas') && !document.getElementById('icDone').hidden, null, { timeout: 170000 }); await wait(3900);
    this_shot = await p.screenshot();
    return (await p.locator('#icDoneRep .hint').textContent()).slice(0, 230);
  } },
  archery: { auto: true, settings: { course: 'archery' }, async run(p) {
    await p.waitForFunction(() => { const d = document.getElementById('arHist'); return d && !d.hidden && S.archery.history.length >= 3; }, null, { timeout: 90000 });
    await p.locator('#arHist summary').click(); await wait(300);
    const text = await p.locator('#arHistList').innerText(); assert(/Aimed .*wind .*landed/s.test(text), text);
    return text.replace(/\s+/g, ' ').slice(0, 230);
  } },
  meteorshot: { settings: { guide: 'full' }, async run(p) {
    await p.waitForFunction(() => S?.turn === S?.me?.id, null, { timeout: 60000 }); await wait(1500);
    const text = await p.locator('#msHud').innerText(); assert(/ring|asteroid/i.test(text), text); return text.replace(/\s+/g, ' ');
  } },
  // what the guide marked as built and never looked at
  putt: says(/par/i, { sel: '#ppCard' }), planes: says(/Launch [\d.]+ m\/s .*lift .*wind .*(ground|limit)/, { auto: true }), tops: says(/speed|mass|attack|stamina/i, { sel: '.tp-matchup' }),
  cribbage: says(/Pegging replay.*\d/s, { auto: true, sel: '#cbPegReplay' }), klondike: says(/K1-\d-/), eleusis: says(/My rule notebook.*Private to this screen/s),
  blitz: says(/Current: \d+.*Stock draw could reach \d+.*Knocking risks/s), cassino: says(/Build ledger.*\d/s, { auto: true, sel: '.cassino-builds' }), spite: says(/(can go on|no legal destination).*(Next in your pile|last pay-off)/s),
  ninetynine: says(/Plan your bid.*\d/s, { sel: '.nn-bid-plan' }), piquet: says(/Declaration comparison.*(Point|point)/s, { auto: true, sel: '.piquet-declarations' }),
  shipcrew: says(/Dock: \d+ cargo.*Reroll/s, { auto: true, ms: 100000 }), scopa: says(/Select a card to preview/), gin: { async run(p) {   // the server deals this player a hand that can knock
    await p.waitForFunction(() => S?.turn === S?.me?.id, null, { timeout: 60000 });
    await p.evaluate(() => act('draw', { from: 'stock' })); await wait(1200);
    const n = await p.locator('.ct-hand .card, .ct-hand button').count();
    for (let i = n - 1; i >= 0; i--) {
      await p.locator('.ct-hand .card, .ct-hand button').nth(i).click({ position: { x: 8, y: 14 }, force: true }); await wait(300);
      const t = await p.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.textContent).find((x) => /Knock \(\d+\).*Estimate/s.test(x)));
      if (t) return t;
    }
    throw new Error('no knock estimate on any card');
  } },
  hearts: { async run(p) {
    await p.locator('#hhHand button, #hhHand .card').first().waitFor();
    for (let i = 0; i < 3; i++) await p.locator('#hhHand button, #hhHand .card').nth(i).click();
    await p.locator('#hhPassPreview').waitFor(); return p.locator('#hhPassPreview').innerText();
  } },
  lander: says(/Flight replay.*(speed|tilt|fuel)/is, { sel: '#mlReplay', auto: true, ms: 120000 }), lanes: says(/How my score adds up.*F1:/s, { sel: '.ln-why', auto: true, ms: 90000 }),
  billiards: { settings: { mode: 'practice' }, async run(p) { await p.locator('#blPractice').waitFor(); return p.locator('#blPractice').innerText(); } },
  ohhell: says(/Dealer can't bid \d|the dealer is free/, { ms: 60000 }), belote: says(/Takers need more than the defenders/, { auto: true, ms: 300000 }),
  bigtwo: { async run(p) {
    await p.waitForFunction(() => S?.turn === S?.me?.id && Object.values(S).some((v) => v?.pick), null, { timeout: 60000 }); await wait(500);
    await p.locator('.ct-hand .card, .ct-hand button').first().click(); await wait(400);
    const t = await p.evaluate(() => document.body.innerText.match(/[✓✗].*/)?.[0]); assert(t, 'no verdict on the picked card'); return t;
  } },
};
// the text (folded parts included) that a game shows somewhere within `ms`
function says(re, { auto, sel = 'body', ms = 60000, settings } = {}) {
  return { auto, settings, async run(p) {
    const text = await p.waitForFunction(([src, flags, sel]) => { const t = [...document.querySelectorAll(sel)].filter((x) => !x.hidden).map((x) => x.textContent).join(' '), m = t.match(new RegExp(src, flags)); return m && m[0].slice(0, 230); }, [re.source, re.flags, sel], { timeout: ms });
    await p.evaluate((sel) => { if (sel === 'body') return; const x = document.querySelector(sel); for (let d = x; d; d = d.parentElement) if (d.tagName === 'DETAILS') d.open = true; x.scrollIntoView({ block: 'center' }); }, sel);
    return (await text.jsonValue()).replace(/\s+/g, ' ');
  } };
}
let this_shot = null;

async function freePort() {
  const s = net.createServer(); await new Promise((ok, no) => s.once('error', no).listen(0, '127.0.0.1', ok));
  const { port } = s.address(); await new Promise((ok) => s.close(ok)); return port;
}

(async () => {
  const port = await freePort(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gn-looks-')), base = `http://127.0.0.1:${port}`;
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = spawn('python3', ['-u', '-c', SERVER], { cwd: ROOT, env: { ...process.env, PORT: String(port), ROOMS_FILE: path.join(dir, 'rooms'), WORLD_FILE: path.join(dir, 'world'),
    FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles'), PYTHONDONTWRITEBYTECODE: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '', browser, failed = [];
  server.stdout.on('data', (s) => { output += s; }); server.stderr.on('data', (s) => { output += s; });
  try {
    for (let i = 0; ; i++) {
      if (server.exitCode !== null) throw new Error(`Server exited: ${output}`);
      try { if ((await fetch(base)).ok) break; } catch {}
      if (i >= 450) throw new Error(`Server did not start: ${output}`);
      await wait(200);
    }
    const executablePath = process.env.CHROMIUM || process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync);
    assert(executablePath, 'Set CHROMIUM to a Chromium');
    browser = await chromium.launch({ executablePath, timeout: 90000, args: ['--no-sandbox', ...GL] });
    const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CHECKS);
    for (const name of names) {
      const c = CHECKS[name], game = c.game || name, errors = [];
      const context = await browser.newContext({ bypassCSP: true, viewport: { width: 485, height: 900 } });
      const page = await context.newPage(); page.setDefaultTimeout(30000); page.setDefaultNavigationTimeout(90000);
      page.on('pageerror', (e) => errors.push(e.stack || e.message));
      this_shot = null;
      try {
        await page.goto(base);
        await page.locator('#name').fill(c.auto ? 'Auto Ann' : 'Ann');
        await page.waitForFunction((g) => [...document.getElementById('soloGame').options].some((o) => o.value === g) && document.readyState === 'complete', game);
        await wait(500);
        await page.locator('#soloGame').selectOption(game, { force: true });
        await page.locator('#soloSetupBtn').click();
        await page.waitForFunction((id) => S?.phase === 'lobby' && S.gameId === id, game).catch(async (e) => {
          throw new Error(`no room opened (${await page.locator('#toast').textContent({ timeout: 1000 }).catch(() => 'no message')}): ${e.message}`); });
        if (c.settings) await page.evaluate((s) => act('settings', { settings: s }), c.settings);
        await page.locator('#startBtn').click();
        await page.waitForFunction((id) => S?.phase === 'playing' && S.gameId === id, game);
        await wait(800);
        const said = await c.run(page);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth);
        fs.writeFileSync(path.join(SHOTS, `look-${name}.png`), this_shot || await page.screenshot());
        if (wide > 485) errors.push(`${wide}px wide: ` + await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > 486).map((e) => `${e.tagName}#${e.id}.${e.className?.baseVal ?? e.className}`).slice(0, 8).join(', '))); assert.deepEqual(errors, []);
        console.log(`ok   ${name}: ${said}`);
      } catch (e) {
        failed.push(name); console.log(`FAIL ${name}: ${e.message.split('\n').slice(0, 4).join(' | ')} ${errors.join(' | ').slice(0, 500)}`);
        try { fs.writeFileSync(path.join(SHOTS, `look-${name}-FAIL.png`), await page.screenshot()); } catch {}
      }
      await context.close();
    }
  } finally { await browser?.close(); server.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(failed.length ? `FAILED: ${failed.join(', ')}` : 'all looks fine'); process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
