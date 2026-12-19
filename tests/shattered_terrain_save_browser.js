// Real solo checkpoint round-trip; run after the production bundle is built.
const { chromium } = require('playwright-core');
const { readFileSync } = require('node:fs');
const http = require('node:http');
const path = require('node:path');

(async () => {
  const assets = {
    '/games/shattered.js': ['text/javascript', 'static/games/shattered.js'],
    '/games/shattered-three.js': ['text/javascript', 'static/games/shattered-three.js'],
    '/games/shattered.css': ['text/css', 'static/games/shattered.css'],
  };
  const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css"><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script src="/games/shattered-three.js"></script><script src="/games/shattered.js"></script>';
  const server = http.createServer((req, res) => {
    if (req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html); return; }
    const asset = assets[req.url];
    if (!asset) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': asset[0] }); res.end(readFileSync(path.resolve(asset[1])));
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
    const page = await browser.newPage({ viewport: { width: 960, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const mount = () => {
      window.UI.shattered.mount(document.getElementById('arena'));
      window.UI.shattered.render({ code: 'TERRAIN', gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'TERRAIN-SAVE', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    };
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await page.evaluate(mount);
    await page.waitForFunction(() => window.__spdDebug?.renderer() && window.__spdDebug?.engine());
    const target = await page.evaluate(() => {
      const engine = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), floor = engine.getFloor(), hero = engine.state.hero;
      const idx = floor.tiles.findIndex((tile, i) => tile.type === 2 && !tile.visible && Math.max(Math.abs(i % floor.width - hero.x), Math.abs(Math.floor(i / floor.width) - hero.y)) > 12);
      if (idx < 0) throw new Error('Fixture needs a distant unseen floor tile');
      const tile = floor.tiles[idx];
      tile.explored = true; tile.visible = true; tile.type = 4; r.updateTileVisibility();
      tile.visible = false; tile.type = 6; r.updateTileVisibility();
      const waterIndex = floor.tiles.findIndex((t, i) => i !== idx && t.type === 2 && !t.visible && i % floor.width < floor.width - 1 &&
        floor.tiles[i + 1]?.type === 2 && Math.max(Math.abs(i % floor.width - hero.x), Math.abs(Math.floor(i / floor.width) - hero.y)) > 12);
      if (waterIndex < 0) throw new Error('Fixture needs a distant pool and bank');
      const water = floor.tiles[waterIndex], bank = floor.tiles[waterIndex + 1];
      water.explored = water.visible = true; water.type = 3; water.waterDepth = 2;
      bank.explored = bank.visible = true; bank.type = 2; r.updateTileVisibility();
      if (!r.shoreCoords.some((edge) => edge.idx === waterIndex && edge.neighbour === waterIndex + 1 && edge.remembered)) throw new Error('Visible bank was not observed');
      water.visible = false; bank.visible = false; water.type = 2; water.waterDepth = 1; bank.type = 3; r.updateTileVisibility();
      engine.state.turn = 1;
      window.dispatchEvent(new Event('pagehide'));
      return { idx, depth: floor.depth, waterIndex, bankIndex: waterIndex + 1 };
    });
    const key = 'room_TERRAIN_1_TERRAIN-SAVE_warrior_25';
    const readSave = (key) => new Promise((resolve, reject) => {
      const open = indexedDB.open('shattered_dungeon_3d', 1);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result, req = db.transaction('saves', 'readonly').objectStore('saves').get(key);
        req.onsuccess = () => { db.close(); resolve(req.result || null); };
        req.onerror = () => { db.close(); reject(req.error); };
      };
    });
    await page.waitForFunction(async ({ key, target }) => {
      const state = await new Promise((resolve) => {
        const open = indexedDB.open('shattered_dungeon_3d', 1);
        open.onerror = () => resolve(null);
        open.onsuccess = () => { const db = open.result, req = db.transaction('saves', 'readonly').objectStore('saves').get(key); req.onsuccess = () => { db.close(); resolve(req.result); }; req.onerror = () => { db.close(); resolve(null); }; };
      });
      return state?.turn === 1 && state.visualTerrainMemory?.floors.some((f) => f.depth === target.depth && f.types[target.idx] === 5 &&
        f.depths?.some(([idx, depth]) => idx === target.waterIndex && depth === 1) &&
        f.shores?.some(([idx, neighbour]) => idx === target.waterIndex && neighbour === target.bankIndex));
    }, { key, target }, { timeout: 30000 });
    const checkpoint = await page.evaluate(readSave, key);
    // A second save must carry the preceding snapshot into the normal rollback copy.
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.state.turn = 2; window.dispatchEvent(new Event('pagehide')); });
    await page.waitForFunction(async (key) => {
      const state = await new Promise((resolve) => { const o = indexedDB.open('shattered_dungeon_3d', 1); o.onsuccess = () => { const db = o.result, q = db.transaction('saves', 'readonly').objectStore('saves').get(key); q.onsuccess = () => { db.close(); resolve(q.result); }; }; });
      return state?.turn === 2;
    }, key, { timeout: 30000 });
    const previous = await page.evaluate(readSave, `previous:${key}`);
    if (previous?.turn !== 1 || previous.visualTerrainMemory?.floors.find((f) => f.depth === target.depth)?.types[target.idx] !== 5) throw new Error('Checkpoint backup lost its terrain memory');
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(mount);
    await page.waitForFunction(({ idx }) => {
      const e = window.__spdDebug?.engine(), r = window.__spdDebug?.renderer();
      return e?.state.turn === 2 && r?.visualTileTypes[idx] === 5;
    }, target, { timeout: 30000 });
    const restored = await page.evaluate(({ idx, waterIndex, bankIndex }) => {
      const e = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), wi = r.waterCoords.findIndex((w) => w.idx === waterIndex);
      return { turn: e.state.turn, visible: e.getFloor().tiles[idx].visible, liveType: e.getFloor().tiles[idx].type,
        rememberedType: r.visualTileTypes[idx], leakedIntoSimulation: Object.hasOwn(e.state, 'visualTerrainMemory'),
        liveWaterType: e.getFloor().tiles[waterIndex].type, waterY: wi < 0 ? null : r.waterInst.instanceMatrix.array[wi * 16 + 13],
        waterDepth: wi < 0 ? null : r.waterDepthSeen[wi], shore: r.shoreCoords.some((s) => s.idx === waterIndex && s.neighbour === bankIndex && s.remembered) };
    }, target);
    if (restored.visible || restored.liveType !== 6 || restored.rememberedType !== 5 || restored.leakedIntoSimulation ||
        restored.liveWaterType !== 2 || restored.waterY === null || restored.waterY < -1 || restored.waterDepth !== 1 || !restored.shore || errors.length) throw new Error(`Restore failed: ${JSON.stringify({ restored, errors })}`);
    const reobserved = await page.evaluate(({ waterIndex, bankIndex }) => {
      const e = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), tile = e.getFloor().tiles[waterIndex];
      tile.visible = true; r.updateTileVisibility();
      const wi = r.waterCoords.findIndex((w) => w.idx === waterIndex);
      let floorY = null;
      for (const inst of r.floorInsts) {
        const bucket = r.floorBuckets[inst.userData.variantIdx] || [], i = bucket.findIndex((p) => p.idx === waterIndex);
        if (i >= 0) floorY = inst.instanceMatrix.array[i * 16 + 13];
      }
      return { waterY: r.waterInst.instanceMatrix.array[wi * 16 + 13], floorY,
        shore: r.shoreCoords.some((s) => s.idx === waterIndex && s.neighbour === bankIndex && s.remembered) };
    }, target);
    if (reobserved.waterY > -9 || reobserved.floorY === null || reobserved.floorY < -1 || reobserved.shore) throw new Error(`Reobserved terrain failed: ${JSON.stringify(reobserved)}`);
    console.log(JSON.stringify({ savedTurn: checkpoint.turn, backupTurn: previous.turn, restored, reobserved }, null, 2));
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
