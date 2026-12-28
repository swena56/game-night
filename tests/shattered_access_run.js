// Torchworn 1.8: a whole five-floor run in the real page with nothing but key presses, or with one thumb (roadmap TW-304).
//   npx tsx scripts/accessRuns.ts run.json 14 --class warrior     (in shattered-dungeon: records a run that is won)
//   node tests/shattered_access_run.js run.json [outDir]          (after `npm run build`; GRAPHICS_GPU=1 to draw on the graphics chip)
//   THUMB=1 plays it on a phone held upright instead: single taps, nothing held, no second finger. Lists small targets and those a
//   thumb has to stretch for.
//   READER=1 turns "Speak every turn" on from the title and also checks what a screen reader is told: every loss of health said,
//   and a name on every window and every control in it. It is not a screen reader: nobody has listened to it.
//   PROFILE=dir keeps the browser's compiled shaders between runs.
//   FLOORS=3 or FLOORS=3-4 plays only those floors by hand: the actions before them are given to the rules directly. For finding out
//   what is in the way, floor by floor. Only a run without it shows that the whole way down can be played. FROM=870 begins by hand at
//   that action instead.
//
// What to do comes from the recorded run; how to do it is found here the way a person would: a key of its own, or Tab to the
// button and Enter. The page is only read to know where the focus is. After each action the hero must stand where the
// recorded one stood, with the same health on the same turn, or the check stops and says which action a key could not do.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');

const ROOT = path.join(__dirname, '..');
const run = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = process.argv[3] || path.join(os.tmpdir(), 'torchworn-keyboard');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const PAGE = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css">
<style>html,body{margin:0;width:100%;height:100%;background:#111;overflow:hidden}#arena{width:100vw;height:100vh}</style><div id="arena"></div>
<script>window.UI={}</script><script type="module" src="/games/shattered.js"></script>`;
const serve = () => {
  const srv = http.createServer((req, res) => {
    const p = req.url.split('?')[0];
    if (p === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(PAGE); }
    const f = path.join(ROOT, 'static', p);
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, url: `http://127.0.0.1:${srv.address().port}/` })));
};

// no numpad: Home, End and the page keys are the diagonals
const STEP = { '0,-1': 'ArrowUp', '0,1': 'ArrowDown', '-1,0': 'ArrowLeft', '1,0': 'ArrowRight', '-1,-1': 'Home', '1,-1': 'PageUp', '-1,1': 'End', '1,1': 'PageDown' };
const READER = Boolean(process.env.READER), THUMB = Boolean(process.env.THUMB);
const PHONE = { width: 390, height: 844 }, FAR = 0.25; // a thumb holding the phone does not reach the top quarter without shifting
const CHOICES = { chooseStartBoon: 0, chooseLevelUpTalent: 0, chooseEdge: 1, choosePrep: 0, claimAmuletVictory: 0 };

(async () => {
  const { srv, url } = await serve();
  const args = ['--headless=new', '--no-sandbox', ...(process.env.GRAPHICS_GPU ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])];
  const profile = process.env.PROFILE || fs.mkdtempSync(path.join(os.tmpdir(), 'tw-keys-'));
  const browser = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args, ...(THUMB ? { viewport: PHONE, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } }) });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0).padStart(4), say = (what) => console.log(`${secs()} s  ${what}`);
  let presses = 0, byTab = 0; // byTab: items the arrows did not get to
  const used = {}, longest = {};
  const press = async (key) => { presses++; used[key] = (used[key] || 0) + 1; await page.keyboard.press(key); };
  const see = () => page.evaluate(() => {
    const s = window.__spdDebug?.engine?.()?.state;
    const backs = [...document.querySelectorAll('.spd-modal-backdrop')], win = backs[backs.length - 1]?.querySelector('.spd-modal');
    return { at: s && [s.turn, s.currentDepth, s.hero.x, s.hero.y, s.hero.hp], status: s?.status, win: win ? win.getAttribute('aria-label') || win.dataset.testid || win.className : null,
      toast: document.querySelector('.spd-toast')?.textContent ?? '', quick: s?.hero.quickslots, log: s?.log?.slice(-3).map((l) => l.text) };
  });
  const until = (fn, arg, ms = 4000) => page.waitForFunction(fn, arg, { timeout: ms, polling: 16 }).then(() => true, () => false);
  /** Tab until the focus is on what is wanted, as seen, then say how many presses it took. */
  const tabTo = async (what, name, limit = 90) => {
    for (let n = 0; n <= limit; n++) {
      if (await page.evaluate(({ sel, text }) => { const el = document.activeElement; return !!el && el.matches(sel) && (!text || (el.textContent || '').includes(text) || (el.getAttribute('aria-label') || '').includes(text)); }, what)) {
        longest[name] = Math.max(longest[name] || 0, n);
        return n;
      }
      await press('Tab');
    }
    throw new Error(`Tab never reaches ${name}`);
  };
  const pressOn = async (what, name) => { if (THUMB) return tapOn(what, name); await tabTo(what, name); await press((await page.evaluate(() => document.activeElement.type)) === 'checkbox' ? 'Space' : 'Enter'); };
  // --- one thumb ---
  const narrow = new Map(), small = new Map(), stretch = new Map(), scrolled = new Map();
  let taps = 0;
  const note = (map, name, v) => map.set(name, { n: (map.get(name)?.n ?? 0) + 1, v });
  const tapAt = async (x, y, name) => {
    taps++;
    if (y < PHONE.height * FAR) note(stretch, name, `${Math.round(y)} px from the top`);
    await page.touchscreen.tap(x, y);
  };
  /** Tap the first thing seen that fits. It has to be on the screen and not covered; a list is pulled along first if need be. */
  const tapOn = async (what, name) => {
    let why = 'is not there';
    for (let n = 0; n < 40; n++) {
      const at = await page.evaluate(({ sel, text }) => {
        const fits = (e) => !text || (e.textContent || '').includes(text) || (e.getAttribute('aria-label') || '').includes(text);
        const all = [...document.querySelectorAll(sel)].filter((e) => fits(e) && !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility === 'visible');
        let el = all[0];
        if (!el) return null;
        el = el.closest('button, label, summary, input') ?? el;
        let r = el.getBoundingClientRect(), moved = false;
        const covered = () => { const over = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return over && (el.contains(over) || over.contains(el)) ? '' : over ? `${over.tagName.toLowerCase()}.${over.getAttribute('class') ?? ''}` : 'the edge of the screen'; };
        if (r.top < 0 || r.bottom > innerHeight || covered()) { el.scrollIntoView({ block: 'center' }); moved = true; r = el.getBoundingClientRect(); }
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, moved, covered: covered() };
      }, what);
      if (at && !at.covered) {
        if (at.moved) note(scrolled, name, '');
        if (Math.min(at.w, at.h) < 43.5) note(small, name, `${Math.round(at.w)} by ${Math.round(at.h)} px`);
        await tapAt(at.x, at.y, name);
        return;
      }
      if (at) why = `is covered by ${at.covered}`;
      await page.waitForTimeout(50);
    }
    throw new Error(`${name} ${why}`);
  };
  /**
   * Where on the screen a tap means this tile. A thumb is not a needle: of the places that mean it, the one with the most room round
   * it, up to 12 px. Standing things (a door, a foe) are tapped on their body too, and a wall in front may leave only a part.
   */
  const where = (x, y, look) => page.evaluate(([x, y, look]) => {
    const r = window.__spdDebug.renderer(), c = r.rig.view, canvas = r.renderer.domElement, box = canvas.getBoundingClientRect(), v = c.position.clone();
    const spot = (h) => { v.set(x, h, y).project(c); return { x: box.left + ((v.x + 1) / 2) * box.width, y: box.top + ((1 - v.y) / 2) * box.height }; };
    const means = (px, py) => {
      const over = document.elementFromPoint(px, py);
      if (!over || !(over === canvas || over.contains(canvas))) return false;
      const t = r.pickTile(px, py);
      return !!t && t.x === x && t.y === y;
    };
    const mid = spot(0), top = spot(0.8);
    if (!look) return { mid, frame: r.elapsed };
    let best = null;
    const spots = [[mid.x, mid.y]]; // the middle first: most tiles need no search
    for (let py = top.y - 6; py <= mid.y + 18; py += 8) for (let px = mid.x - 24; px <= mid.x + 24; px += 8) spots.push([px, py]);
    for (const [px, py] of spots) {
      if (!means(px, py)) continue;
      let room = 0;
      while (room < 12 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => means(px + a * (room + 4), py + b * (room + 4)))) room += 4;
      if (!best || room > best.room) best = { x: px, y: py, room };
      if (room >= 12) break;
    }
    return { ...(best ?? mid), mid, free: !!best, frame: r.elapsed };
  }, [x, y, look]);
  let turned = 0;
  const tapTile = async (x, y, name) => {
    let at;
    if (await page.$('.spd-find-card')) await tapOn({ sel: '.spd-find-card button', text: 'Keep' }, 'Keep on the card of a find'); // it lies over the floor
    for (let turn = 0; turn < 4; turn++) {
      // The view follows the hero: tap once it has stood still for three drawn frames, since between two frames it always looks still.
      for (let still = 0, end = Date.now() + 6000; Date.now() < end; await page.waitForTimeout(20)) {
        let now = await where(x, y, false);
        if (at && now.frame === at.frame) continue;
        still = at && Math.hypot(now.mid.x - at.mid.x, now.mid.y - at.mid.y) < 1 ? still + 1 : 0;
        at = now;
        if (still < 3) continue;
        now = await where(x, y, true);
        if (!now.free || (now.room < 4 && turn < 3)) break; // hidden, or a sliver nobody would aim at
        if (now.room < 6) note(narrow, `${name}, ${now.room * 2} px wide`, '');
        await tapAt(now.x, now.y, name);
        return;
      }
      turned++; // look from another side
      await tapOn({ sel: '.tw-turn-view' }, 'turning the view');
      await page.waitForTimeout(350);
      at = undefined;
    }
    throw new Error(`the tile ${x},${y} can't be tapped from any side`);
  };
  const noWindow = async () => {
    if (THUMB) {
      for (let i = 0; i < 4 && (await see()).win; i++) { await tapOn({ sel: '.spd-modal-backdrop:last-of-type .spd-modal-head button, .spd-modal-head button, [data-choice-later]' }, 'closing a window'); await page.waitForTimeout(80); }
      return;
    }
    for (let i = 0; i < 4 && (await see()).win; i++) { await press('Escape'); await page.waitForTimeout(60); } };
  /** The bag: arrows from card to card until the wanted one is chosen. */
  const inBag = async (id) => {
    if (THUMB) {
      if (!(await page.$('.spd-inv-modal'))) await tapOn({ sel: '[data-spd-bag]' }, 'the bag');
      const shown = await until((id) => { const c = document.querySelector(`.spd-inv-modal [data-bag-id="${id}"]`); return !!c && c.getClientRects().length > 0; }, id, 700);
      if (!shown) await tapOn({ sel: '.spd-bag-tabs button:not(.active)' }, 'the other half of the bag');
      await tapOn({ sel: `.spd-inv-modal [data-bag-id="${id}"]` }, 'a card in the bag');
      await page.waitForTimeout(60);
      return;
    }
    if (!(await page.$('.spd-inv-modal'))) { await press('i'); assert.ok(await until(() => document.querySelector('.spd-inv-modal [data-bag-id]')), 'the bag opens'); }
    for (let n = 0; n < 48; n++) {
      const way = await page.evaluate(([want, sidewaysFirst]) => {
        const cards = [...document.querySelectorAll('.spd-inv-modal [data-bag-id]')], to = cards.find((c) => c.dataset.bagId === want), on = cards.find((c) => c === document.activeElement) ?? cards.find((c) => c.getAttribute('aria-pressed') === 'true');
        if (!to) return 'missing';
        if (on === to && to.getAttribute('aria-pressed') === 'true') return null;
        if (!on) return 'ArrowRight';
        const a = on.getBoundingClientRect(), b = to.getBoundingClientRect();
        const side = b.left > a.left + 8 ? 'ArrowRight' : b.left < a.left - 8 ? 'ArrowLeft' : null, updown = b.top > a.top + 8 ? 'ArrowDown' : b.top < a.top - 8 ? 'ArrowUp' : null;
        return sidewaysFirst ? side ?? updown : updown ?? side;
      }, [id, n % 24 < 12]);
      if (!way) return;
      assert.notEqual(way, 'missing', `${id} is in the bag`);
      await press(way);
      await page.waitForTimeout(20);
    }
    // no way there by arrows: Tab to the card, and Enter chooses it
    await pressOn({ sel: `[data-bag-id="${id}"]` }, 'a card in the bag');
    await page.waitForTimeout(40);
    byTab++;
  };
  /** What the chosen item is for: Enter, or the bright button. */
  const useIt = () => (THUMB ? tapOn({ sel: '.spd-inv-modal .spd-btn-primary-cta, .spd-mobile-sel-bar .spd-btn-accent' }, 'the button of an item') : press('Enter'));
  /** Move the marker from the hero to the tile, and confirm. */
  const aimAt = async (x, y) => {
    if (THUMB) return tapTile(x, y, 'a target');
    const { at } = await see();
    let dx = x - at[2], dy = y - at[3];
    while (dx || dy) { const s = [Math.sign(dx), Math.sign(dy)]; await press(STEP[s.join()]); dx -= s[0]; dy -= s[1]; }
    await press('Enter');
  };
  const inHand = async (id, toThrow) => {
    const slot = (await see()).quick?.indexOf(id) ?? -1;
    const kind = await page.evaluate((want) => { const h = window.__spdDebug.engine().state.hero; return h.inventory.find((i) => i.id === want)?.category; }, id);
    if (toThrow && kind !== 'thrown') { // a potion or a seed: its own key or Enter would drink or plant it
      await inBag(id);
      await pressOn({ sel: '.spd-inv-modal button.spd-btn', text: 'Throw' }, 'Throw in the bag');
    } else if (slot >= 0) { await noWindow(); if (THUMB) await tapOn({ sel: `.spd-quickslot[aria-label^="Quickslot ${slot + 1}:"]` }, 'a quickslot'); else await press(`Digit${slot + 1}`); } else { await inBag(id); await useIt(); }
    await page.waitForTimeout(40);
  };

  /** One of the buttons that come and go above the fixed ones. */
  const offer = (text) => tapOn({ sel: '.spd-ctx-row button', text }, `${text} above the buttons`);
  const inMenu = async (text, label) => { await tapOn({ sel: '.tw-dock-utility [aria-label="Menu"]' }, 'the menu'); await tapOn({ sel: label ? `.spd-menu-popover [aria-label="${label}"]` : '.spd-menu-popover button', text }, `${label ?? text} in the menu`); };
  const byThumb = {
    moveOrAct: async ([dx, dy], was) => tapTile(was.at[2] + dx, was.at[3] + dy, 'a step'),
    waitTurn: () => tapOn({ sel: '.tw-dock-actions button', text: 'Wait' }, 'Wait'),
    searchArea: () => tapOn({ sel: '.tw-dock-actions button', text: 'Search' }, 'Search'),
    brace: () => offer('Brace'),
    restUntilHealed: () => inMenu('Rest'),
    useStairs: () => tapOn({ sel: '.spd-act-stairs' }, 'the stairs button'),
    escapeHazard: () => tapOn({ sel: '.spd-act-danger' }, 'Escape hazard'),
    kickAt: async ([x, y], was) => { await offer('Kick'); if (String((await see()).at) === String(was.at)) await aimAt(x, y); },
    useWeaponArt: async ([x, y], was) => { await tapOn({ sel: '.spd-act-art:not(.spd-btn-danger)' }, 'the weapon art'); await page.waitForTimeout(40); if (String((await see()).at) === String(was.at)) await aimAt(x, y); },
    chooseSubclass: async ([id]) => {
      await tapOn({ sel: 'button[aria-label^="Character sheet"]' }, 'the character sheet');
      await tapOn({ sel: `[data-path="${id}"]` }, 'a path on the hero sheet');
      await page.waitForTimeout(700);
      await tapOn({ sel: `[data-path="${id}"]` }, 'a path on the hero sheet');
    },
    interactQuestNpc: async ([what]) => {
      if (!(await see()).win) await tapOn({ sel: '.spd-quest-talk' }, 'Talk to');
      const reward = what && (await page.$('.spd-modal .spd-item-tile')); // the first talk is about the quest, whatever is wanted for it
      await tapOn(reward ? { sel: `.spd-item-tile:nth-of-type(${what === 'weapon' ? 1 : 2})` } : { sel: '.spd-modal button', text: 'Accept Quest' }, reward ? 'a treasure for the quest' : 'accepting the quest');
    },
  };
  const DO = {
    moveOrAct: ([dx, dy]) => press(STEP[`${dx},${dy}`]),
    waitTurn: () => press('Space'),
    searchArea: () => press('f'),
    brace: () => press('y'),
    restUntilHealed: () => press('r'),
    useStairs: () => press('Enter'),
    escapeHazard: () => press('Enter'),
    useItem: async ([id, on]) => {
      await inBag(id);
      await useIt();
      if (!on) return;
      await page.waitForTimeout(60);
      await pressOn({ sel: `[data-bag-id="${on}"]:not(:disabled)` }, 'what a scroll is read over');
    },
    equipItem: async ([id]) => { await inBag(id); await useIt(); },
    zapItem: async ([id, x, y]) => { await inHand(id); await aimAt(x, y); },
    throwItem: async ([id, x, y]) => { await inHand(id, true); await aimAt(x, y); },
    kickAt: async ([x, y], was) => { await press('k'); if (String((await see()).at) === String(was.at)) await aimAt(x, y); },
    useWeaponArt: async ([x, y], was) => { await press('g'); await page.waitForTimeout(40); if (String((await see()).at) === String(was.at)) await aimAt(x, y); },
    chooseSubclass: async ([id]) => {
      await press('h');
      await pressOn({ sel: `[data-path="${id}"]` }, 'a path on the hero sheet');
      await page.waitForTimeout(700); // the second press is refused while it could still be the first
      await press('Enter');
    },
    interactQuestNpc: async ([what]) => {
      if (!(await see()).win) await press('Enter');
      assert.ok(await until(() => document.querySelector('.spd-modal-backdrop .spd-modal')), 'the talk opens');
      const reward = what && (await page.$('.spd-modal .spd-item-tile')); // the first talk is about the quest, whatever is wanted for it
      await pressOn(reward ? { sel: `.spd-item-tile:nth-of-type(${what === 'weapon' ? 1 : 2})` } : { sel: '.spd-modal button', text: 'Accept Quest' }, reward ? 'a treasure for the quest' : 'accepting the quest');
    },
  };

  const cdp = await browser.newCDPSession(page);
  const ears = { turns: 0, spoken: 0, words: 0, hurt: 0, lost: 0, lostAt: [], unsaid: [], sample: [], seen: new Set(), nameless: new Set() };
  /** What Chromium would hand a screen reader: controls and windows without a name. */
  const names = async (where) => {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    for (const n of nodes) {
      if (n.ignored || !['button', 'checkbox', 'radio', 'slider', 'textbox', 'combobox', 'link', 'tab', 'dialog', 'alertdialog', 'switch', 'searchbox'].includes(n.role?.value)) continue;
      if (!n.name?.value?.trim()) ears.nameless.add(`${n.role.value} in ${where}`);
    }
  };

  if (THUMB) Object.assign(DO, byThumb);

  const from = async () => {
    await page.goto(url);
    await page.evaluate(async () => {
      localStorage.clear();
      for (const d of await indexedDB.databases()) indexedDB.deleteDatabase(d.name);
      localStorage.setItem('spd_tips_seen', '1');
    });
    await page.goto(url);
    await page.waitForFunction(() => window.UI?.shattered);
    await page.evaluate(() => { window.UI.shattered.mount(document.getElementById('arena')); window.UI.shattered.render({ code: 'KEYS', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'h1', name: 'Alice' }, players: [{ id: 'h1', name: 'Alice', bot: false }], shattered: { seed: 'KEYS-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5, progress: {} } }, { act: async () => ({}), quiet: () => {} }); });
    assert.ok(await until(() => document.querySelector('[data-testid="title-begin"]'), null, 60000), 'the title shows');
  };

  const thumbs = () => {
    const rows = (map) => [...map].sort((a, b) => b[1].n - a[1].n).map(([k, { n, v }]) => `  ${String(n).padStart(4)}  ${k}${v ? `, ${v}` : ''}`).join('\n') || '  none';
    return `the view was turned ${turned} times to reach a tile\ntiles with under 12 px to hit:\n${rows(narrow)}\nsmaller than 44 px:\n${rows(small)}\nin the top quarter:\n${rows(stretch)}\na list pulled along:\n${rows(scrolled)}`;
  };
  // the floors to play by hand, as places in the list of actions; the offering at the start is always taken by hand
  const [first, last] = (process.env.FLOORS || '').split('-').map(Number), depthAt = (i) => (i ? run.actions[i - 1].after[1] : 1);
  const skipTo = Number(process.env.FROM) > 1 ? Number(process.env.FROM) - 1 : first > 1 ? run.actions.findIndex((_, i) => depthAt(i) === first) : 0;
  const endAt = first ? run.actions.reduce((n, _, i) => (depthAt(i) <= (last || first) ? i + 1 : n), 0) : run.actions.length;
  assert.ok(skipTo >= 0, `the run has no floor ${first}`);

  try {
    await from();
    say('title');
    if (READER) {
      await pressOn({ sel: '[data-testid="easy-toggle"]' }, 'the offer on the title');
      await pressOn({ sel: '[data-testid="easy-speak"], [data-testid="easy-speak"] *' }, 'Speak every turn');
      await names('title');
    }
    await pressOn({ sel: '[data-testid="title-new"]' }, 'New run on the title');
    assert.ok(await until(() => document.querySelector('[data-testid="run-code"]'), null, 15000), 'the window for a new run opens');
    await pressOn({ sel: '[data-testid="run-code"] summary' }, 'Run code');
    await (THUMB ? tapOn : tabTo)({ sel: '[aria-label="Run code"]' }, 'the field for the code');
    await page.keyboard.type(run.code);
    await pressOn({ sel: '[data-testid="start-run"]' }, 'Start run');
    assert.ok(await until((seed) => window.__spdDebug?.engine()?.state.seed === seed || window.__spdDebug?.engine()?.state.config.seed === seed, run.code.match(/seed=([^|]+)/)[1], 15000), 'the run starts');
    say(`the run is on after ${THUMB ? `${taps} taps` : `${presses} presses`}`);
    if (THUMB) await page.evaluate(() => {
      const c = window.__spdDebug.renderer().callbacks, was = c.onTileClick;
      window.__tiles = [];
      c.onTileClick = (x, y) => { window.__tiles.push(`${x},${y}`); was(x, y); };
    });
    if (READER) await page.evaluate(() => {
      window.__said = [];
      let last = '';
      const look = () => { const t = document.querySelector('[data-testid="announcer"]')?.textContent ?? ''; if (t && t !== last) window.__said.push(t.trim()); last = t; };
      new MutationObserver(look).observe(document.body, { childList: true, subtree: true, characterData: true });
    });

    for (let i = 0; i < Math.min(endAt, Number(process.env.STOP) || Infinity); i++) {
      if (i === 1 && skipTo > 1) {
        const strayed = await page.evaluate((list) => {
          const e = window.__spdDebug.engine(), s = () => String([e.state.turn, e.state.currentDepth, e.state.hero.x, e.state.hero.y, e.state.hero.hp]);
          const asks = e.confirmDangers;
          e.confirmDangers = false; // a dangerous step asks a person first; the recorder was never asked
          for (const [n, { m, a, after }] of list.entries()) { e[m](...a); if (s() !== String(after)) return `action ${n + 2}, ${m} ${JSON.stringify(a)}: stands at ${s()}, should be ${after}`; }
          e.confirmDangers = asks;
          return null;
        }, run.actions.slice(1, skipTo));
        assert.equal(strayed, null, 'the skipped floors went as recorded');
        i = skipTo;
        await page.waitForTimeout(1500);
        say(`action ${i + 1}, floor ${depthAt(i)}, reached without hands`);
      }
      const was = await see();
      let { m, a, after, refused } = run.actions[i];
      // A tap on an alchemy pot or an unused altar always opens it, so nobody walks over one by thumb: they tap the tile beyond.
      const next = run.actions[i + 1];
      if (THUMB && m === 'moveOrAct' && next?.m === m && (await page.evaluate(([x, y]) => { const f = window.__spdDebug.engine().getFloor(); return f.tiles[y * f.width + x].type === 15 || !!f.shrines?.some((s) => !s.used && s.x === x && s.y === y); }, [was.at[2] + a[0], was.at[3] + a[1]]))) {
        a = [a[0] + next.a[0], a[1] + next.a[1]];
        after = next.after;
        i++;
      }
      const want = String(after);
      const there = () => until((w) => { const s = window.__spdDebug.engine().state; return String([s.turn, s.currentDepth, s.hero.x, s.hero.y, s.hero.hp]) === w; }, want, 5000);
      try {
        if (m in CHOICES) {
          const id = a[CHOICES[m]];
          const shown = await until(() => document.querySelector('.spd-modal-backdrop .spd-modal, .sanctuary'), null, m === 'chooseLevelUpTalent' ? 400 : 15000);
          assert.ok(shown || m === 'chooseLevelUpTalent', `a window for ${m}`);
          await choose(m, id);
        } else if (DO[m]) {
          if (m !== 'interactQuestNpc') await noWindow();
          await DO[m](a, was);
        } else if (refused) continue; // the rules said no to the bot, and the page offers no button for it
        else if (m === 'buyShopItem' || m === 'sellItems') await shop(m, a);
        else throw new Error(`no key is known for ${m}`);
        if (!(await there()) && m === 'moveOrAct' && String((await see()).at) === String(was.at)) { // a window opened, or the game asks before a dangerous step: again means yes
          await noWindow();
          await DO.moveOrAct(a, await see());
        }
        const now = await see();
        if (!(await there())) throw new Error(`stands at ${now.at}, should be ${want}; window ${now.win}; says "${now.toast}"; ${JSON.stringify(now.log)}`);
      } catch (e) {
        await page.screenshot({ path: path.join(OUT, 'stopped.png') });
        if (THUMB) console.log(`${thumbs()}\nlast tiles tapped: ${await page.evaluate(() => window.__tiles.slice(-5).join('  '))}`);
        throw new Error(`action ${i + 1} of ${run.actions.length}, ${m} ${JSON.stringify(a)} from ${was.at}: ${e.message}`);
      }
      if (READER) {
        await page.waitForTimeout(30);
        const heard = await page.evaluate(() => window.__said.splice(0)), now = await see();
        ears.turns++;
        ears.spoken += heard.length ? 1 : 0;
        ears.words += heard.join(' ').split(' ').length;
        if (now.at[4] < was.at[4]) { ears.hurt++; if (!heard.some((t) => t.includes(`Health ${now.at[4]} of`))) ears.unsaid.push(`${m} at ${was.at}: ${JSON.stringify(heard)}`); }
        if (i % 97 === 5) ears.sample.push(heard.join(' | '));
        if (now.win && !ears.seen.has(now.win)) { ears.seen.add(now.win); await names(now.win); }
        if (!now.win && !(await page.evaluate(() => !!document.activeElement.closest('[role="application"]')))) { ears.lost++; ears.lostAt.push(`${i + 1} ${m}: ${await page.evaluate(() => document.activeElement.outerHTML.slice(0, 120))}`); }
      }
      if (m === 'useStairs') { say(`floor ${after[1]} after ${i + 1} actions, ${THUMB ? `${taps} taps` : `${presses} presses`}`); await page.screenshot({ path: path.join(OUT, `floor-${after[1]}.png`) }); }
    }
    if (endAt < run.actions.length || skipTo) {
      console.log(`${THUMB ? `${thumbs()}\n` : ''}Torchworn, ${process.env.FROM ? `from action ${process.env.FROM}` : `floors ${process.env.FLOORS}`} ${THUMB ? 'with one thumb' : 'by keyboard'}: passed, ${endAt - skipTo} actions with ${THUMB ? `${taps} taps` : `${presses} key presses`}`);
      return;
    }
    assert.equal((await see()).status, 'victory');
    say(`won: ${run.actions.length} actions with ${THUMB ? `${taps} taps` : `${presses} key presses`}`);
    if (THUMB) {
      console.log(`${thumbs()}\nTorchworn, a whole run with one thumb: passed`);
      return;
    }
    assert.deepEqual(errors, []);
    if (READER) {
      console.log(`said something after ${ears.spoken} of ${ears.turns} actions, ${(ears.words / ears.turns).toFixed(1)} words each; health fell ${ears.hurt} times; focus outside the dungeon ${ears.lost} times ${ears.lostAt.join("; ")}\n${ears.sample.join('\n')}`);
      assert.deepEqual(ears.unsaid, [], 'every loss of health is said');
      assert.deepEqual([...ears.nameless], [], 'every control has a name');
      assert.equal(ears.lost, 0, 'the keys stay with the dungeon');
    }
    console.log(`items in the bag reached by Tab and not by arrows: ${byTab}; farthest by Tab: ${Object.entries(longest).map(([k, n]) => `${k} ${n}`).join(', ')}\nTorchworn, a whole run by keyboard: passed`);
  } finally {
    await browser.close();
    srv.close();
    if (!process.env.PROFILE) fs.rmSync(profile, { recursive: true, force: true });
  }

  async function choose(m, id) {
    if (m === 'chooseStartBoon') {
      await pressOn({ sel: 'button', text: 'Skip introduction' }, 'Skip introduction');
      await pressOn({ sel: `[data-boon="${id}"]` }, 'an offering');
      if (await until(() => document.querySelector('.descent-skip'), null, 1500)) await pressOn({ sel: '.descent-skip' }, 'Skip on the way down');
    } else if (m === 'chooseLevelUpTalent' && !(await page.$('.spd-levelup-modal'))) { // put off before: the hero sheet has it
      const name = await page.evaluate((t) => window.__spdDebug.engine().state.hero.pendingLevelUpChoices.find((c) => c.talentId === t)?.name, id);
      const open = await page.$('[aria-label^="Learn "]'); // the choice before this one may have left the sheet open
      if (!open && THUMB) await tapOn({ sel: 'button[aria-label^="Character sheet"]' }, 'the character sheet');
      else if (!open) await press('h');
      await pressOn({ sel: `[aria-label="Learn ${name}"]` }, 'a talent on the hero sheet');
    } else if (m === 'chooseLevelUpTalent') {
      const nth = await page.evaluate((t) => window.__spdDebug.engine().state.hero.pendingLevelUpChoices.findIndex((c) => c.talentId === t), id);
      if (THUMB) await tapOn({ sel: `.spd-levelup-card:nth-of-type(${nth + 1})` }, 'a talent');
      else await press(String(nth + 1)); // the window says 1, 2 and 3
    } else if (m === 'chooseEdge') {
      await page.waitForTimeout(500); // the window ignores what was meant for the fight behind it
      await pressOn({ sel: `[data-choice="${id}"]` }, 'an edge');
      await pressOn({ sel: '[data-choice-confirm]' }, 'taking the edge');
    } else if (m === 'choosePrep') await pressOn({ sel: `[data-prep="${id}"]` }, 'a preparation');
    else await pressOn({ sel: `[data-testid="crown-${id}"]` }, 'what to do with the Crown');
  }

  async function shop(m, a) {
    if (!(await page.$('.spd-shop-modal'))) {
      await noWindow();
      if (THUMB) await tapOn({ sel: '[data-spd-shop]' }, 'the shop button');
      else await press('Enter');
      assert.ok(await until(() => document.querySelector('.spd-shop-modal')), 'the shop opens');
    }
    const id = m === 'buyShopItem' ? a[1] : a[0][0];
    const name = await page.evaluate((want) => {
      const e = window.__spdDebug.engine(), it = e.getFloor().shopItems.map((s) => s.item).concat(e.state.hero.inventory).find((i) => i.id === want);
      return it && e.getDisplayName(it);
    }, id);
    assert.ok(name, `${id} is in the shop or the bag`);
    const word = m === 'buyShopItem' ? 'Buy' : 'Sell';
    await pressOn({ sel: `[data-tab="${word === 'Buy' ? 'wares' : 'sell'}"]` }, `the ${word} page of a shop`);
    await pressOn({ sel: `button[aria-label^="${word} ${name.replace(/["\\]/g, '\\$&')} for"]` }, `${word} in a shop`);
    await page.waitForTimeout(80);
    if (await page.$('.spd-mk-confirm')) await pressOn({ sel: '.spd-mk-confirm .spd-btn-accent, .spd-mk-confirm .spd-btn-danger' }, 'saying yes in a shop');
  }
})().catch((e) => { console.error(e.message || e); process.exit(1); });
