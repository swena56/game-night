// Torchworn: does it still look the same? Fixed scenes drawn by the shipped bundle, held against kept pictures.
//   node tests/shattered_visual.js                     compare every scene; report and pictures in /tmp/torchworn-visual (or OUT=dir)
//   node tests/shattered_visual.js boss-5 shop         only scenes whose name begins so
//   node tests/shattered_visual.js --update boss-5     keep today's picture as the new baseline, after looking at it
//   node tests/shattered_visual.js --twice             draw every scene twice, once in a page of its own, and compare the two (is it repeatable?)
//   node tests/shattered_visual.js --fights            draw the eight fights of docs/fight-pictures and its page (TW-104: can people read a fight?)
// Build the bundle first. Exit 1: a scene looks different. Look at report.html; keep a new picture only when the change was meant.
//
// Nothing moves by itself here: once the game is up, the page's clock, its animation frames and Math.random belong to this
// script, so each scene is drawn at the same moment every time. Pictures are compared as blocks of 16 by 16 pixels by mean
// colour, not pixel by pixel: another graphics driver moves edges and grain, and a changed light, model or panel moves blocks.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');

const args = process.argv.slice(2);
const UPDATE = args.includes('--update') || args.includes('--fights');
const TWICE = args.includes('--twice');
const FIGHTS = args.includes('--fights');
const ONLY = args.filter((a) => !a.startsWith('--'));
const ROOT = path.resolve(__dirname, '..');
const KEPT = FIGHTS ? path.join(ROOT, 'shattered-dungeon', 'docs', 'fight-pictures') : path.join(__dirname, 'visual-baselines', 'torchworn');
const OUT = process.env.OUT || path.join(process.env.TMPDIR || '/tmp', 'torchworn-visual');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(KEPT, { recursive: true });
if (UPDATE && !FIGHTS && !ONLY.length && !args.includes('--all')) { console.error('--update needs the scenes to keep (or --all, after looking at each)'); process.exit(2); }

/** `blocks`: share of blocks that may differ. `step`: how far a block's mean colour may move, of 255, before it counts. */
const TOLERANCE = { blocks: 0.02, step: 12 };
// The lava's noise rounds differently from one processor to the next, so its pattern is another one there (21% of this scene).
const LAVA = { blocks: 0.3 };
const WIDE = { width: 640, height: 400 };
const PHONE = { width: 390, height: 844 };

// `shows` has to hold when the picture is taken: a stage that failed to build must not become a baseline.
// Each scene sets the stage inside the page. `e` is the engine, `r` the view, `h` the helpers below. `shot`: 'view' is the
// drawn world alone, 'page' everything on screen.
const LOOKS = {
  // the five regions, torch lit
  'region-1-cisterns': { set: (e, r, h) => h.floor(2) }, 'region-2-gaol': { set: (e, r, h) => h.floor(7) }, 'region-3-warren': { set: (e, r, h) => h.floor(12) },
  'region-4-underhold': { set: (e, r, h) => h.floor(17) }, 'region-5-sanctum': { set: (e, r, h) => h.floor(22) },
  // light and mind
  'light-low': { set: (e, r, h) => { h.floor(7); e.setTorchStance('low'); h.settle(); } },
  'light-out': { set: (e, r, h) => { h.floor(7); e.debugSetTorch(0); h.settle(); } },
  'mind-frayed': { shot: 'page', set: (e, r, h) => { h.floor(7); e.debugSetSanity(12); } },
  // ground that moves
  'water': { set: (e, r, h) => { h.beside('water', [1, 2, 3, 4]); }, shows: (e) => e.getFloor().tiles.filter((t) => t.visible && t.type === window.__tiles.Water).length > 5 }, 'lava': { tolerance: LAVA, set: (e, r, h) => { h.beside('lava', [21, 22, 23, 24]); }, shows: (e) => e.getFloor().tiles.filter((t) => t.visible && t.type === window.__tiles.Lava).length > 5 },
  // flames are drawn from the same kind of noise: 1.5% on one of the nightly's processors, 2.4% on another, with the same code
  'fire': { tolerance: { blocks: 0.04 }, set: (e, r, h) => { h.arena(7); const f = e.getFloor(), at = e.state.hero; for (const [x, y] of [[-2, -2], [-1, -2], [0, -2], [2, -1], [2, 0]]) f.tiles[(at.y + y) * f.width + at.x + x].fire = 6; h.settle(); }, shows: (e) => e.getFloor().tiles.some((t) => t.visible && t.fire > 0) },
  // foes at rest, a marked blow, and a swing stopped half way
  'foes': { set: (e, r, h) => { h.arena(7); h.foes(['skeleton', 'gnoll', 'prison_guard', 'shaman', 'rat', 'dwarf_ghoul']); }, shows: (e) => e.getVisibleEnemies().length === 6 },
  'marked-blow': { set: (e, r, h) => { h.arena(12); h.foes(['prison_guard']); const f = e.getFloor().enemies.find((x) => x.kind === 'prison_guard'), at = e.state.hero; f.aiState = 'hunting'; f.windup = { moveId: 'slam', fromX: f.x, fromY: f.y, name: 'Slam', icon: '💥', tiles: [[0, 0], [1, 0], [-1, 0], [0, -1]].map(([x, y]) => ({ x: at.x + x, y: at.y + y })) }; h.settle(); }, shows: (e) => e.getVisibleEnemies().some((f) => f.windup) },
  'swing': { alone: true, frames: 5, set: (e, r, h) => { h.arena(7); h.foes(['skeleton'], true); }, then: (e) => { const f = e.getFloor().enemies.find((x) => x.hp > 0 && !x.isAlly), at = e.state.hero; e.moveOrAct(Math.sign(f.x - at.x), Math.sign(f.y - at.y)); }, shows: (e) => e.getVisibleEnemies().length > 0 },
  // the five halls
  ...Object.fromEntries([5, 10, 15, 20, 25].map((d) => [`boss-${d}`, { ...(d === 25 ? { tolerance: { blocks: 0.06 } } : {}), set: `(e, r, h) => h.boss(${d})`, shows: (e) => e.getVisibleEnemies().some((f) => f.isBoss) }])),
  // screens
  'screen-title': { shot: 'page', title: true, set: () => {} },
  'screen-play': { shot: 'page', size: { width: 1280, height: 800 }, set: (e, r, h) => h.floor(2) },
  'screen-pack': { shot: 'page', size: { width: 1280, height: 800 }, set: (e, r, h) => { h.floor(2); h.pack(); }, press: '[data-spd-bag]', wait: '.spd-inventory, [data-testid="inventory"], .spd-modal' },
  'screen-shop': { shot: 'page', size: { width: 1280, height: 800 }, set: (e, r, h) => h.shop(), press: '[data-spd-shop]', wait: '.spd-mk' },
  'screen-death': { shot: 'page', size: { width: 1280, height: 800 }, set: (e, r, h) => { h.floor(7); e.debugDie('Gaol Bulwark'); }, wait: '.spd-run-summary' },
  'screen-victory': { shot: 'page', size: { width: 1280, height: 800 }, set: (e, r, h) => { h.floor(25); e.debugClearEnemies(); e.debugLean('none'); e.claimAmuletVictory('leave'); }, ending: true, wait: '.spd-run-summary' },
  'phone-play': { shot: 'page', size: PHONE, set: (e, r, h) => h.floor(2) },
  'phone-pack': { shot: 'page', size: PHONE, set: (e, r, h) => { h.floor(2); h.pack(); }, press: '[data-spd-bag]', wait: '.spd-inventory, [data-testid="inventory"], .spd-modal' },
  'phone-shop': { shot: 'page', size: PHONE, set: (e, r, h) => h.shop(), press: '[data-spd-shop]', wait: '.spd-mk' },
};

/**
 * Eight fights for five people to read (docs/ROADMAP.md, TW-104): what is about to happen, and what would you do? Every mark
 * is made by the rules themselves: a foe is put near the hero and takes its turns until it raises its blow.
 */
const FIGHT_SCENES = {
  '1-arc': { set: (e, r, h) => { h.arena(12); h.raise('brute', 0, -1); }, shows: (e) => e.getFloor().enemies.some((f) => f.windup?.tiles.length) },
  '2-line': { set: (e, r, h) => { h.arena(22); h.raise('scorpio', 0, -4); }, shows: (e) => e.getFloor().enemies.some((f) => f.windup?.tiles.length) },
  '3-ring': { set: (e, r, h) => { h.arena(7); h.raise('spark_automaton', 1, -1); }, shows: (e) => e.getFloor().enemies.some((f) => f.windup?.tiles.length) },
  '4-keg': { set: (e, r, h) => { h.arena(7); const f = e.getFloor(), at = e.state.hero; f.chests.length = 0; f.barrels.push({ id: 'pic_keg', x: at.x, y: at.y - 1, kind: 'explosive', intact: true }); h.foes(['skeleton', 'skeleton', 'prison_guard'], false, [[0, -4], [-1, -5], [1, -5]], true); }, shows: (e) => e.getFloor().barrels.length === 1 && e.getVisibleEnemies().length === 3 },
  '5-lava': { set: (e, r, h) => { h.arena(22); const f = e.getFloor(), at = e.state.hero; for (const [x, y] of [[-1, -2], [0, -2], [1, -2], [-1, -3], [0, -3], [1, -3], [2, -2]]) f.tiles[(at.y + y) * f.width + at.x + x].type = window.__tiles.Lava; f.chests.length = 0; h.foes(['shade_duelist'], false, [[0, -1]], true); }, shows: (e) => e.getVisibleEnemies().length === 1 },
  '6-mender': { set: (e, r, h) => { h.arena(17); e.getFloor().chests.length = 0; h.foes(['golem', 'gilded_chaplain'], false, [[0, -2], [2, -4]], true); const g = e.getFloor().enemies.find((f) => f.kind === 'golem'); g.hp = Math.ceil(g.maxHp / 3); h.settle(); }, shows: (e) => e.getVisibleEnemies().length === 2 },
  '7-swarmed': { set: (e, r, h) => { h.arena(2); const f = e.getFloor(), at = e.state.hero; for (let x = -4; x <= 4; x++) if (x) f.tiles[(at.y + 1) * f.width + at.x + x].type = window.__tiles.Wall; f.chests.length = 0; e.state.hero.hp = Math.ceil(e.state.hero.maxHp * 0.4); h.foes(['rat', 'rat', 'rat', 'gnoll'], false, [[-1, -2], [1, -2], [0, -3], [2, -3]], true); }, shows: (e) => e.getVisibleEnemies().length === 4 },
  '8-guardian': { set: (e, r, h) => { h.boss(15); const why = e.debugBossAttack('piston_line') ?? null; if (why) throw new Error(why); h.settle(); }, shows: (e) => e.getFloor().enemies.some((f) => f.isBoss && f.windup?.tiles.length) },
};
for (const scene of Object.values(FIGHT_SCENES)) Object.assign(scene, { shot: 'page', size: PHONE });
const SCENES = FIGHTS ? FIGHT_SCENES : LOOKS;

/** Runs before the page's own code. Live until `__still()`; from then on time passes only in `__frames(n)`. */
function hold() {
  const real = { raf: window.requestAnimationFrame.bind(window), now: performance.now.bind(performance), date: Date.now };
  let still = false, now = 0, seed = 1, queue = new Map(), id = 0;
  Math.random = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  performance.now = () => (still ? now : real.now());
  Date.now = () => (still ? 1766620800000 + now : real.date());
  const cancel = window.cancelAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => { const k = --id; queue.set(k, f); if (!still) real.raf((t) => { if (!still && queue.delete(k)) f(t); }); return k; };
  window.cancelAnimationFrame = (k) => { if (!queue.delete(k)) cancel(k); };
  window.__blind = (on) => {
    const gl = window.__spdDebug?.renderer()?.renderer;
    if (!gl) return;
    gl.__draw ??= gl.render;
    gl.render = on ? () => {} : gl.__draw;
  };
  window.__still = () => { if (!still) { still = true; now = Math.max(100000, real.now() + 1000); } seed = 1; }; // never back: the view measures time between frames
  window.__reseed = () => { seed = 1; };
  // everything moves on in each frame, but only the last two are drawn: drawing is what takes the time here
  window.__frames = (n, ms = 33) => { for (let i = 0; i < n; i++) { window.__blind(i < n - 2); now += ms; const q = [...queue.values()]; queue.clear(); for (const f of q) f(now); } };
}

/** The stage hands. Lives in the page. */
function helpers(e, r) {
  const T = {};
  const f = () => e.getFloor();
  // the view learns of a stage set by hand from the event that says the floor is another one
  const settle = () => { e.debugResync(); e.events.emit({ type: 'floor_changed', depth: e.state.currentDepth }); e.events.emit({ type: 'state_updated' }); r.rig.recenter(true); };
  T.settle = settle;
  const quiet = () => { e.debugClearEnemies(); };
  T.floor = (d) => { e.debugJumpFloor(d); quiet(); settle(); };
  T.arena = (d) => { e.debugLoadTestMap(d); quiet(); settle(); };
  T.boss = (d) => {
    e.debugVisitBoss(d);
    const fl = f(), b = fl.enemies.find((x) => x.isBoss), hero = e.state.hero;
    // three steps from the guardian, on the nearest dry floor
    const near = fl.tiles.flatMap((t, i) => { const x = i % fl.width, y = Math.floor(i / fl.width), far = Math.max(Math.abs(x - b.x), Math.abs(y - b.y)); return t.type === window.__tiles.Floor && far >= 3 && !fl.enemies.some((o) => o.x === x && o.y === y) ? [{ x, y, far }] : []; }).sort((a, z) => a.far - z.far || z.y - a.y || a.x - z.x)[0];
    Object.assign(hero, { x: near.x, y: near.y });
    settle();
  };
  /** One foe awake at this distance, taking its turns until it marks the ground. The hero only stands and heals. */
  T.raise = (kind, x, y) => {
    const h = e.state.hero;
    e.getFloor().chests.length = 0;
    e.debugSpawnEnemyAt(kind, h.x + x, h.y + y);
    const foe = f().enemies.find((q) => q.kind === kind);
    const own = h.maxHp;
    h.maxHp = 9999; // its ordinary blows come first, and must not end the run
    for (let n = 0; n < 60 && !foe.windup?.tiles.length; n++) { h.hp = h.maxHp; h.statuses.length = 0; foe.hp = foe.maxHp; foe.aiState = 'hunting'; e.waitTurn(); }
    h.maxHp = own;
    h.hp = Math.ceil(own * 0.7);
    settle();
  };
  T.foes = (kinds, beside, spots, awake) => {
    const h = e.state.hero;
    const at = spots ?? (beside ? [[0, -1]] : [[-3, -2], [-1, -3], [1, -3], [3, -2], [-3, 1], [3, 1]]);
    kinds.forEach((k, i) => e.debugSpawnEnemyAt(k, h.x + at[i][0], h.y + at[i][1], { asleep: !beside && !awake }));
    if (awake) for (const q of f().enemies) { q.aiState = 'hunting'; q.alerted = true; }
    settle();
  };
  /** Stand where most water or lava is near, on dry ground, on whichever of these floors has most. */
  T.beside = (what, depths) => {
    const kind = { water: window.__tiles.Water, lava: window.__tiles.Lava }[what];
    let best = null, most = 0;
    for (const d of depths) {
      e.debugJumpFloor(d);
      const fl = f(), w = fl.width;
      fl.tiles.forEach((t, i) => {
        if (t.type !== window.__tiles.Floor) return;
        let n = 0;
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (fl.tiles[i + y * w + x]?.type === kind) n++;
        if (n > most) { most = n; best = { d, x: i % w, y: Math.floor(i / w) }; }
      });
    }
    if (!best) throw new Error(`no ${what} on those floors`);
    e.debugJumpFloor(best.d);
    quiet();
    Object.assign(e.state.hero, { x: best.x, y: best.y });
    settle();
  };
  T.pack = () => { for (const id of ['potion_healing', 'scroll_upgrade', 'mail_armor', 'spear', 'wand_frost', 'ring_wealth']) e.debugSpawnItem(id); e.state.hero.gold = 250; settle(); };
  T.shop = () => {
    for (let d = 2; d <= 24; d++) {
      if (d % 5 === 0) continue;
      e.debugJumpFloor(d);
      const fl = f(), room = fl.shopItems.length && fl.rooms.find((x) => x.kind === 'shop');
      if (!room) continue;
      quiet();
      for (let y = room.y + 1; y < room.y + room.h - 1; y++) for (let x = room.x + 1; x < room.x + room.w - 1; x++) {
        if (fl.shopItems.some((s) => s.x === x && s.y === y) || fl.tiles[y * fl.width + x].type !== window.__tiles.Floor) continue;
        Object.assign(e.state.hero, { x, y, gold: 900 });
        settle();
        if (e.isInShop()) return;
      }
    }
    throw new Error('no merchant found');
  };
  return T;
}

const FILES = { '/games/shattered.js': 'text/javascript', '/games/shattered-three.js': 'text/javascript', '/games/shattered.css': 'text/css' };
const HTML = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css"><style>html,body{margin:0;width:100%;height:100%;background:#000}.still *,.still *::before,.still *::after{animation:none!important;transition:none!important;caret-color:transparent!important}</style><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/games/shattered.js"></script>';
/** TileType is a const enum in the bundle, so its numbers are read from the source, where they are written. */
function tileNumbers() {
  const src = fs.readFileSync(path.join(ROOT, 'shattered-dungeon/src/core/types.ts'), 'utf8').match(/enum TileType \{([\s\S]*?)\n\}/)[1];
  const out = {};
  let n = 0;
  for (const m of src.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '').matchAll(/(\w+)\s*(?:=\s*(\d+))?\s*,?/g)) { if (m[2] !== undefined) n = Number(m[2]); out[m[1]] = n++; }
  return out;
}

/** A page with a run open and its clock stopped. */
async function openRun(browser, base, scene) {
  const phone = scene.size === PHONE;
  const ctx = await browser.newContext({ viewport: scene.size || WIDE, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, reducedMotion: 'no-preference', locale: 'en-GB', timezoneId: 'UTC' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.addInitScript(hold);
  await page.addInitScript(() => { try { localStorage.setItem('spd_tips_seen', '1'); } catch { /* no storage: the tips show, and the pictures say so */ } });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate((tiles) => {
    window.__tiles = tiles;
    window.UI.shattered.mount(document.getElementById('arena'));
    window.UI.shattered.render({ code: 'VIS', gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'VISUAL-1', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
  }, tileNumbers());
  await page.waitForFunction(() => window.__spdDebug?.renderer() && document.querySelector('.spd-viewport canvas'), null, { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  if (scene.title) await page.locator('[data-testid="title-begin"]').waitFor({ timeout: 15000 });
  else {
    await passTitle(page);
    await page.evaluate(() => { const e = window.__spdDebug.engine(); if (e.state.boonOffer) e.skipStartBoon(); e.debugResync(); });
    await page.locator('[data-testid="boon-draft"]').waitFor({ state: 'detached', timeout: 15000 });
    await page.evaluate(() => { document.querySelector('.descent-skip')?.click(); });
    await page.locator('.descent').waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
    for (const label of ['No more tips', 'Got it']) { const b = page.getByText(label, { exact: true }); if (await b.count()) await b.first().click({ timeout: 1000 }).catch(() => {}); }
  }
  await page.evaluate(() => {
    const e = window.__spdDebug.engine(), r = window.__spdDebug.renderer();
    document.documentElement.classList.add('still');
    r.setAutoQuality(false); // under a clock of our own it would judge the frame rate, and say so on the screen
    r.setGraphicsQuality('medium', { resolutionScale: 1 });
    window.__still();
    window.__fresh = JSON.stringify(e.exportState());
  });
  return { ctx, page, errors };
}

async function draw(open, scene) {
  const { ctx, page, errors } = open;
  await page.evaluate(({ set, help, title, index }) => {
    const e = window.__spdDebug.engine(), r = window.__spdDebug.renderer();
    window.__still();
    window.__calm = () => { r.elapsed = 100; r.rig.settle(); r.torchPoolTimer = 0; r.pool.clear(); };
    window.__calm();
    if (title) return;
    // the run as it was when it opened: a scene must not see the one before it
    e.loadMirrorState(JSON.parse(window.__fresh));
    // ids of its own: the view knows a creature by its id, and would show the last scene's in this one's place
    e.state.nextEntityId += 100000 * (1 + index);
    new Function('e', 'r', 'h', `return (${set})(e, r, h)`)(e, r, new Function(`return (${help})`)()(e, r));
    window.__reseed();
  }, { set: scene.set.toString(), help: helpers.toString(), title: Boolean(scene.title), index: Object.values(SCENES).indexOf(scene) });
  // React draws the panels between frames of the view, so a little real time goes by while the scene's own stands still
  for (let i = 0; i < 4; i++) { await page.evaluate(() => window.__frames(18)); await page.waitForTimeout(40); }
  if (FIGHTS) {
    const tips = page.getByText('No more tips', { exact: true });
    for (let i = 0; i < 6; i++) { if (await tips.count()) await tips.first().click({ timeout: 2000 }).catch(() => {}); await page.evaluate(() => window.__frames(18)); await page.waitForTimeout(150); }
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.state.log = e.state.log.filter((l) => !/DEBUG|bounty/i.test(l.text)); e.events.emit({ type: 'state_updated' }); });
  }
  if (scene.press) { await page.locator(scene.press).first().click({ timeout: 15000 }); }
  if (scene.ending) {
    await page.locator('[data-testid="ending-scene"]').waitFor({ timeout: 20000 });
    for (let i = 0; i < 4; i++) { await page.evaluate(() => window.__frames(18)); await page.waitForTimeout(200); }
    await page.keyboard.press('Space');
    await page.locator('[data-testid="ending-continue"]').click({ timeout: 15000 });
  }
  if (scene.wait) await page.locator(scene.wait).first().waitFor({ timeout: 20000 });
  await page.evaluate(({ then, frames }) => {
    const e = window.__spdDebug.engine(), r = window.__spdDebug.renderer();
    window.__calm();
    r.rig.recenter(true);
    window.__reseed();
    window.__frames(30);
    if (then) new Function('e', `return (${then})(e)`)(e);
    window.__frames(frames);
  }, { then: scene.then?.toString() ?? null, frames: scene.frames ?? 10 });
  await page.waitForTimeout(120);
  let png;
  if (scene.shot === 'page') {
    const cdp = await ctx.newCDPSession(page);
    png = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
  } else {
    png = Buffer.from((await page.evaluate(() => window.__spdDebug.renderer().capturePng(''))).split(',')[1], 'base64');
  }
  if (scene.shows && !(await page.evaluate((f) => new Function('e', `return (${f})(e)`)(window.__spdDebug.engine()), scene.shows.toString()))) throw new Error('the scene does not show what it is meant to');
  if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join('; ')}`);
  return png;
}

/** Compare two pictures in the browser itself: no image library needed. Also turns `now` into the small file that is kept. */
async function compare(page, before, now, tol) {
  return page.evaluate(async ({ before, now, tol }) => {
    const open = async (b64, type) => createImageBitmap(await (await fetch(`data:${type};base64,${b64}`)).blob());
    const b = await open(now, 'image/png');
    const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const data = (img) => { const c = make(img.width, img.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height); };
    const keep = make(b.width, b.height);
    keep.getContext('2d').drawImage(b, 0, 0);
    const jpg = keep.toDataURL('image/jpeg', 0.86).split(',')[1];
    // a picture that is one flat colour is a view that was not drawn, whatever the baseline says
    const px = data(b).data;
    let lo = 255, hi = 0;
    for (let i = 0; i < px.length; i += 4 * 97) { const v = (px[i] + px[i + 1] + px[i + 2]) / 3; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const flat = hi - lo < 8;
    if (!before) return { jpg, flat, share: null };
    const a = await open(before.data, before.type);
    if (a.width !== b.width || a.height !== b.height) return { jpg, flat, share: 1, note: `size ${a.width}x${a.height} became ${b.width}x${b.height}` };
    const A = data(a).data, N = 16, w = b.width, cols = Math.ceil(w / N), rows = Math.ceil(b.height / N);
    const marks = make(w, b.height), g = marks.getContext('2d');
    g.globalAlpha = 0.45; g.drawImage(b, 0, 0); g.globalAlpha = 1; g.fillStyle = 'rgba(255,40,40,.55)';
    let changed = 0, sum = 0, worst = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = [0, 0, 0]; let n = 0;
      for (let y = r * N; y < Math.min(b.height, (r + 1) * N); y++) for (let x = c * N; x < Math.min(w, (c + 1) * N); x++) { const i = (y * w + x) * 4; for (let k = 0; k < 3; k++) d[k] += px[i + k] - A[i + k]; n++; }
      const far = Math.max(...d.map((v) => Math.abs(v / n)));
      sum += far; worst = Math.max(worst, far);
      if (far > tol.step) { changed++; g.fillRect(c * N, r * N, N, N); }
    }
    return { jpg, flat, share: changed / (cols * rows), mean: sum / (cols * rows), worst, marks: marks.toDataURL('image/png').split(',')[1] };
  }, { before, now: now.toString('base64'), tol });
}

(async () => {
  const names = Object.keys(SCENES).filter((n) => !ONLY.length || ONLY.some((o) => n.startsWith(o)));
  if (!names.length) { console.error(`no such scene; there are: ${Object.keys(SCENES).join(' ')}`); process.exit(2); }
  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (url === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(HTML); return; }
    if (FILES[url]) { res.writeHead(200, { 'Content-Type': `${FILES[url]}; charset=utf-8` }); res.end(fs.readFileSync(path.join(ROOT, 'static', url))); return; }
    const chunk = /^\/games\/(shattered-chunk-[\w.-]+\.js)$/.exec(url);
    if (chunk && fs.existsSync(path.join(ROOT, 'static/games', chunk[1]))) { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(ROOT, 'static/games', chunk[1]))); return; }
    const font = url.endsWith('.woff2') && path.join(ROOT, 'static/fonts', path.basename(url));
    if (font && fs.existsSync(font)) { res.writeHead(200, { 'Content-Type': 'font/woff2' }); res.end(fs.readFileSync(font)); return; }
    res.writeHead(404); res.end();
  });
  await new Promise((ok, no) => { server.once('error', no); server.listen(0, '127.0.0.1', ok); });
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'] });
  const rows = [];
  try {
    const bench = await (await browser.newContext()).newPage();
    await bench.goto(`${base}none`).catch(() => {});
    // scenes of the world alone share a page; a screen opens panels, so it gets a page to itself
    let shared = null;
    const picture = async (scene, alone = scene.alone || scene.shot === 'page') => {
      if (alone) { const own = await openRun(browser, base, scene); try { return await draw(own, scene); } finally { await own.ctx.close(); } }
      shared ??= await openRun(browser, base, scene);
      try { return await draw(shared, scene); } catch (err) { await shared.ctx.close().catch(() => {}); shared = null; throw err; }
    };
    for (const name of names) {
      const t0 = Date.now();
      const scene = SCENES[name];
      const tol = { ...TOLERANCE, ...scene.tolerance };
      const file = path.join(KEPT, `${name}.jpg`);
      for (const f of fs.readdirSync(OUT)) if (f.startsWith(`${name}.`)) fs.rmSync(path.join(OUT, f));
      let row;
      try {
        const now = await picture(scene);
        const before = TWICE ? { data: (await picture(scene, true)).toString('base64'), type: 'image/png' } : fs.existsSync(file) ? { data: fs.readFileSync(file).toString('base64'), type: 'image/jpeg' } : null;
        const c = await compare(bench, before, now, tol);
        fs.writeFileSync(path.join(OUT, `${name}.now.png`), now);
        if (before) fs.writeFileSync(path.join(OUT, `${name}.before.${before.type.split('/')[1]}`), Buffer.from(before.data, 'base64'));
        if (c.marks) fs.writeFileSync(path.join(OUT, `${name}.marks.png`), Buffer.from(c.marks, 'base64'));
        const state = c.flat ? 'blank' : UPDATE ? 'kept' : c.share === null ? 'new' : c.share > tol.blocks ? 'different' : 'same';
        if (UPDATE && !c.flat) fs.writeFileSync(file, Buffer.from(c.jpg, 'base64'));
        row = { name, state, share: c.share, mean: c.mean, worst: c.worst, note: c.note, allowed: tol.blocks };
      } catch (err) { row = { name, state: 'broken', note: String(err.message).split('\n')[0].slice(0, 300) }; }
      row.ms = Date.now() - t0;
      rows.push(row);
      console.log(`${row.state.padEnd(10)} ${name.padEnd(20)} ${row.share == null ? '' : `${(row.share * 100).toFixed(1)}% of blocks differ (up to ${row.allowed * 100}% allowed), furthest ${row.worst?.toFixed(0) ?? '-'}`} ${row.note ?? ''} ${(row.ms / 1000).toFixed(1)} s`);
    }
  } finally { await browser.close(); server.close(); }
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ made: new Date().toISOString(), browser: 'chromium / SwiftShader', tolerance: TOLERANCE, rows }, null, 1));
  const pic = (n, k) => { const f = fs.readdirSync(OUT).find((x) => x.startsWith(`${n}.${k}.`)); return f ? `<figure><img src="${f}" loading="lazy" alt="${n}, ${k}"><figcaption>${k}</figcaption></figure>` : ''; };
  const rank = { broken: 0, blank: 1, different: 2, new: 3, kept: 4, same: 5 };
  fs.writeFileSync(path.join(OUT, 'report.html'), `<!doctype html><meta charset="utf-8"><title>Torchworn pictures</title><style>body{font:14px system-ui;margin:16px;background:#161616;color:#eee}section{margin:0 0 20px}div{display:flex;flex-wrap:wrap;gap:8px}figure{margin:0}img{max-width:420px;max-height:420px;display:block}figcaption{color:#aaa}.different h2,.broken h2,.blank h2{color:#ff8d7d}</style><h1>Torchworn pictures</h1>${[...rows].sort((a, b) => rank[a.state] - rank[b.state]).map((r) => `<section class="${r.state}"><h2>${r.name}: ${r.state}${r.share == null ? '' : `, ${(r.share * 100).toFixed(1)}% of blocks`}</h2>${r.note ? `<p>${r.note.replace(/</g, '&lt;')}</p>` : ''}<div>${pic(r.name, 'before')}${pic(r.name, 'now')}${pic(r.name, 'marks')}</div></section>`).join('')}`);
  const bad = rows.filter((r) => ['broken', 'blank', 'different'].includes(r.state) || (r.state === 'new' && !UPDATE));
  console.log(`${rows.length - bad.length} of ${rows.length} as expected; ${path.join(OUT, 'report.html')}`);
  process.exitCode = bad.length ? 1 : 0;
})().catch((err) => { console.error(err); process.exit(1); });
