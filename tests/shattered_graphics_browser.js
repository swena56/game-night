// Deterministic water/preset smoke test. Run after `npm run build` in shattered-dungeon:
// GRAPHICS_SHOT=/tmp/torchworn.png node tests/shattered_graphics_browser.js
// GRAPHICS_GPU=1 draws on the graphics chip, for a busy computer where software rendering is too slow for its waits.
// Set GRAPHICS_CLIENT_JS to an older built client to capture a comparable baseline.
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const { existsSync, readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const http = require('node:http');
const path = require('node:path');

(async () => {
  const files = {
    '/games/shattered.js': ['text/javascript', process.env.GRAPHICS_CLIENT_JS || 'static/games/shattered.js'],
    '/games/shattered-three.js': ['text/javascript', 'static/games/shattered-three.js'],
    '/games/shattered.css': ['text/css', 'static/games/shattered.css'],
  };
  const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css"><style>html,body{margin:0;width:100%;height:100%}</style><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/games/shattered.js"></script>';
  const server = http.createServer((req, res) => {
    const u = (req.url || '').split('?')[0];
    const asset = files[u];
    const chunk = /^\/games\/(shattered-chunk-[\w.-]+\.js)$/.exec(u);
    const font = /^\/fonts\/([\w.-]+\.woff2)$/.exec(u);
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); }
    else if (u === '/favicon.ico') { res.writeHead(204); res.end(); }
    else if (asset) { res.writeHead(200, { 'Content-Type': asset[0] }); res.end(readFileSync(path.resolve(asset[1]))); }
    else if (chunk && existsSync(path.resolve('static/games', chunk[1]))) { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(readFileSync(path.resolve('static/games', chunk[1]))); }
    else if (font && existsSync(path.resolve('static/fonts', font[1]))) { res.writeHead(200, { 'Content-Type': 'font/woff2' }); res.end(readFileSync(path.resolve('static/fonts', font[1]))); }
    else { res.writeHead(404); res.end(); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--no-proxy-server', ...(process.env.GRAPHICS_GPU ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      if (process.env.GRAPHICS_CONTEXT_TEST && msg.text().startsWith('[torchworn] WebGL context lost')) return;
      errors.push(msg.text());
    });
    await page.addInitScript(() => {
      let seed = 314159;
      Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'high', reduceMotion: true }));
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.UI.shattered.mount(document.getElementById('arena'));
      window.UI.shattered.render({ code: 'GRAPHICS', gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'PROFILE-1', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    });
    await page.waitForFunction(() => window.__spdDebug?.renderer() && document.querySelector('.spd-viewport canvas'), null, { timeout: 30000 });
    await passTitle(page, 60000); // software rendering can take a while to its first frame
    const draft = await page.waitForSelector('[data-testid="boon-draft"]', { timeout: 6000 }).catch(() => null);
    if (draft) {
      await page.click('[data-testid="boon-draft"] .sanctuary-link'); // Skip introduction
      await page.click('[data-testid="boon-draft"] button.sanctuary-link:has-text("Descend without an offering")');
      await page.waitForSelector('[data-testid="boon-draft"]', { state: 'detached', timeout: 8000 });
      await page.evaluate(() => document.querySelector('.descent-skip')?.click());
      await page.waitForSelector('.descent', { state: 'detached', timeout: 8000 });
    }
    const boon = page.getByRole('button', { name: 'No boon' });
    if (await boon.isVisible()) await boon.click();
    const skip = page.getByRole('button', { name: 'Skip', exact: true });
    if (await skip.isVisible()) await skip.click();
    const fixture = await page.evaluate(async ({ stoneScene, implicitDepth }) => {
      const engine = window.__spdDebug.engine(), renderer = window.__spdDebug.renderer();
      const floor = engine.getFloor(), hero = engine.state.hero;
      let count = 0;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = hero.x + dx, y = hero.y + dy;
        if (x < 0 || y < 0 || x >= floor.width || y >= floor.height || (!dx && !dy)) continue;
        const tile = floor.tiles[y * floor.width + x];
        if (tile.type === 2 && tile.visible) { if (!stoneScene) { tile.type = 3; if (!implicitDepth) tile.waterDepth = Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? 2 : 1; } count++; }
      }
      const hiddenIndex = floor.tiles.findIndex((tile) => tile.type === 2 && !tile.explored);
      if (hiddenIndex < 0) throw new Error("Fixture needs an unexplored floor tile");
      floor.tiles[hiddenIndex].type = 3;
      renderer.builtDepth = -1;
      renderer.rebuildFloor();
      renderer.rig.recenter(true);
      renderer.poke();
      await new Promise((resolve) => setTimeout(resolve, 2500));
      const hiddenInstance = renderer.waterCoords.findIndex((cell) => cell.idx === hiddenIndex);
      const hiddenY = renderer.waterInst.instanceMatrix.array[hiddenInstance * 16 + 13];
      return { visibleFloorTiles: count, hiddenY, stats: renderer.getPerfStats() };
    }, { stoneScene: Boolean(process.env.GRAPHICS_STONE_SCENE), implicitDepth: Boolean(process.env.GRAPHICS_IMPLICIT_DEPTH) });
    if (!fixture.visibleFloorTiles) throw new Error('No visible floor tiles were available for the fixture');
    if (fixture.hiddenY > -9) throw new Error('Unexplored water is visible');
    if (process.env.GRAPHICS_SHOT) await page.screenshot({ path: process.env.GRAPHICS_SHOT, animations: 'disabled', timeout: 60000 });
    if (!process.env.GRAPHICS_CLIENT_JS) {
      if (process.env.GRAPHICS_STONE_SCENE) {
        const ao = await page.evaluate(async () => {
          const r = window.__spdDebug.renderer();
          r.setGraphicsQuality('high', { ambientOcclusion: false });
          const off = r.capturePng('Wall contact shading');
          r.setGraphicsQuality('high', { ambientOcclusion: true });
          const on = r.capturePng('Wall contact shading');
          const pixels = async (source) => {
            const image = new Image(); image.src = source; await image.decode();
            const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
            const context = canvas.getContext('2d'); context.drawImage(image, 0, 0);
            return context.getImageData(0, 0, canvas.width, canvas.height).data;
          };
          const a = await pixels(off), b = await pixels(on);
          let changed = 0, sum = 0;
          for (let i = 0; i < a.length; i += 4) {
            const delta = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
            if (delta > 2) { changed++; sum += delta; }
          }
          return { changedPixels: changed, totalChannelDelta: sum, off, on };
        });
        if (ao.changedPixels < 10) throw new Error(`Wall contact shading did not affect the scene: ${ao.changedPixels} pixels`);
        if (process.env.GRAPHICS_AO_PAIR_DIR) {
          mkdirSync(process.env.GRAPHICS_AO_PAIR_DIR, { recursive: true });
          for (const [name, value] of [['ao-off.png', ao.off], ['ao-on.png', ao.on]]) writeFileSync(path.join(process.env.GRAPHICS_AO_PAIR_DIR, name), Buffer.from(value.split(',')[1], 'base64'));
        }
        delete ao.off; delete ao.on; fixture.ambientOcclusion = ao;
      }
      const presets = await page.evaluate(async () => {
        const r = window.__spdDebug.renderer();
        const out = [];
        for (const quality of ['low', 'medium', 'high', 'ultra']) {
          r.setGraphicsQuality(quality);
          r.poke();
          await new Promise((resolve) => setTimeout(resolve, 400));
          out.push({ quality, floorDetail: r.textureDetail, floorMapsShared: r.floorInsts.every((mesh) => mesh.material.normalMap === r.textures.floorNormalVariants[0]), shadowSize: r.dirLight.shadow.mapSize.x, shadowsEnabled: r.renderer.shadowMap.enabled, torchCount: r.torchPool.length, particles: r.pool.capacity, pixelRatio: r.renderer.getPixelRatio(), composerPixelRatio: r.composer._pixelRatio });
        }
        return out;
      });
      for (const p of presets) {
        if (p.pixelRatio !== p.composerPixelRatio) throw new Error(`Composer pixel ratio mismatch at ${p.quality}`);
      }
      if (presets[0].floorDetail !== 'shared' || !presets[0].floorMapsShared || presets[3].floorDetail !== 'detailed' || presets[3].floorMapsShared) throw new Error(`Floor detail preset failed: ${JSON.stringify(presets)}`);
      if ((presets[3].shadowsEnabled && presets[3].shadowSize !== 2048) || presets[3].torchCount !== 8 || presets[3].particles !== 1400) throw new Error('Ultra budgets not applied');
      fixture.presets = presets;
      const textureBudget = await page.evaluate(() => {
        const r = window.__spdDebug.renderer();
        const render = () => { r.syncPointLightOcclusion(); r.renderer.render(r.scene, r.rig.view); return r.renderer.info.memory.textures; };
        r.setGraphicsQuality('high', { textureDetail: 'detailed' }); const detailed = render();
        r.setGraphicsQuality('high', { textureDetail: 'shared' }); const shared = render();
        r.setGraphicsQuality('high', { textureDetail: 'detailed' }); const restored = render();
        r.setGraphicsQuality('ultra', {});
        return { detailed, shared, restored };
      });
      if (textureBudget.detailed - textureBudget.shared < 2 || textureBudget.restored !== textureBudget.detailed) throw new Error(`Floor texture budget failed: ${JSON.stringify(textureBudget)}`);
      fixture.textureBudget = textureBudget;
      const reflections = await page.evaluate(() => {
        const r = window.__spdDebug.renderer();
        const render = () => { r.syncPointLightOcclusion(); r.renderer.render(r.scene, r.rig.view); };
        const scan = () => {
          const seen = new Set(); let metals = 0, withEnv = 0, nonMetalEnv = 0;
          r.scene.traverseVisible((o) => {
            for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
              if (!m.isMeshStandardMaterial || seen.has(m)) continue;
              seen.add(m);
              if (m.metalness >= 0.5) { metals++; if (m.envMap) withEnv++; } else if (m.envMap) nonMetalEnv++;
            }
          });
          return { metals, withEnv, nonMetalEnv };
        };
        r.setGraphicsQuality('high', {}); render(); const high = scan();
        r.setGraphicsQuality('low', {}); render(); const low = scan();
        r.setGraphicsQuality('ultra', {}); render();
        r.memoryEstimate = null;
        const memory = r.getPerfStats().memory;
        return { high, low, memory };
      });
      // The hook runs on draw, so frustum-culled metals pick the map up once they are drawn.
      if (!reflections.high.withEnv || reflections.high.nonMetalEnv) throw new Error(`Metal reflections not applied selectively: ${JSON.stringify(reflections)}`);
      if (reflections.low.withEnv) throw new Error(`Low preset kept metal reflections: ${JSON.stringify(reflections)}`);
      if (!(reflections.memory.textureBytes > 0 && reflections.memory.geometryBytes > 0 && reflections.memory.targetBytes > 0)) throw new Error(`Memory estimate empty: ${JSON.stringify(reflections.memory)}`);
      fixture.reflections = reflections;
      const lod = await page.evaluate(() => {
        const r = window.__spdDebug.renderer();
        const layer0 = () => { let n = 0; for (const v of [r.heroVisual, ...r.enemyVisuals.values(), ...r.allyVisuals.values()]) v.root.traverse((o) => { if (o.isMesh && o.layers.isEnabled(0)) n++; }); return n; };
        const zoom = r.rig.ortho.zoom;
        r.rig.ortho.zoom = zoom * 0.45; r.rig.ortho.updateProjectionMatrix();
        r.setGraphicsQuality('low', {}); r.lodTimer = 0; r.updateModelLod(performance.now());
        const low = { culled: r.lodCulled, drawnActorParts: layer0() };
        r.setGraphicsQuality('ultra', {}); r.lodTimer = 0; r.updateModelLod(performance.now());
        const ultra = { culled: r.lodCulled, drawnActorParts: layer0() };
        r.rig.ortho.zoom = zoom; r.rig.ortho.updateProjectionMatrix();
        return { low, ultra, lodStat: r.getPerfStats().lodCulled };
      });
      // since 1.6.1 a model's small parts are baked into its larger ones (mergeParts.ts): there may be nothing left to hide, but no more to draw either
      if (lod.ultra.culled !== 0 || lod.ultra.drawnActorParts - lod.low.drawnActorParts !== lod.low.culled || lod.low.drawnActorParts > 34) throw new Error(`Model LOD failed: ${JSON.stringify(lod)}`);
      fixture.modelLod = lod;
      const bench = await page.evaluate(async () => {
        const r = window.__spdDebug.renderer();
        r.setGraphicsQuality('medium', { reflections: false });
        const results = await r.runBenchmark(['low', 'high'], 2);
        return { results: results.map((x) => ({ quality: x.quality, frames: x.frames.frames, meets: x.frames.meets })), restored: r.gfxQuality, overrides: r.graphicsOverrides, gpu: r.gpuName() };
      });
      if (bench.results.length !== 2 || bench.results.some((x) => x.frames < 1) || bench.restored !== 'medium' || bench.overrides.reflections !== false) throw new Error(`Benchmark failed: ${JSON.stringify(bench)}`);
      fixture.benchmark = bench;
      await page.evaluate(() => window.__spdDebug.renderer().setGraphicsQuality('ultra', {}));
      const surfaceMaps = await page.evaluate(() => {
        const r = window.__spdDebug.renderer(), textures = r.textures;
        const hashes = textures.floorNormalVariants.map((texture) => {
          const image = texture.image, data = image.getContext('2d').getImageData(0, 0, image.width, image.height).data;
          let hash = 2166136261;
          for (const value of data) hash = Math.imul(hash ^ value, 16777619) >>> 0;
          return hash;
        });
        const gradientAgreement = textures.floorVariants.map((texture, variant) => {
          const color = texture.image.getContext('2d').getImageData(0, 0, 64, 64).data;
          const normal = textures.floorNormalVariants[variant].image.getContext('2d').getImageData(0, 0, 64, 64).data;
          const luminance = (index) => color[index] * 0.299 + color[index + 1] * 0.587 + color[index + 2] * 0.114;
          let correct = 0, informative = 0;
          for (let y = 1; y < 63; y++) for (let x = 1; x < 63; x++) {
            const index = (y * 64 + x) * 4, slope = luminance(index - 4) - luminance(index + 4);
            if (Math.abs(slope) < 4) continue;
            informative++;
            if ((normal[index] > 128) === (slope > 0)) correct++;
          }
          return informative ? correct / informative : 0;
        });
        return { normalCount: textures.floorNormalVariants.length, roughnessCount: textures.floorRoughnessVariants.length,
          uniqueNormals: new Set(hashes).size, minGradientAgreement: Math.min(...gradientAgreement), linear: textures.floorNormalVariants.every((texture) => texture.colorSpace === '') && textures.floorRoughnessVariants.every((texture) => texture.colorSpace === ''),
          aligned: r.floorInsts.every((mesh) => mesh.material.normalMap === textures.floorNormalVariants[mesh.userData.variantIdx] && mesh.material.roughnessMap === textures.floorRoughnessVariants[mesh.userData.variantIdx]) };
      });
      if (surfaceMaps.normalCount !== 8 || surfaceMaps.roughnessCount !== 8 || surfaceMaps.uniqueNormals < 2 || surfaceMaps.minGradientAgreement < 0.95 || !surfaceMaps.linear || !surfaceMaps.aligned) throw new Error(`Floor surface maps failed: ${JSON.stringify(surfaceMaps)}`);
      fixture.surfaceMaps = surfaceMaps;
      // Exercise the actual WebGL shader with a single lamp, a closed/open door and the same target.
      // A normal mesh represents an actor/prop; an InstancedMesh represents the tiled environment.
      const occlusion = await page.evaluate(() => {
        const T = window.SpdThree, r = window.__spdDebug.renderer(), scene = r.scene;
        const visibility = scene.children.map((object) => [object, object.visible]);
        const pointLights = [r.heroLight, r.bounceLight, ...r.torchPool.map((slot) => slot.light)];
        const pointsInScene = scene.children.filter((object) => object.isPointLight);
        if (pointsInScene.length !== pointLights.length || pointsInScene.some((light, i) => light !== pointLights[i])) {
          throw new Error('Point-light ordering no longer matches mask slots');
        }
        const lightState = pointLights.map((light) => ({ intensity: light.intensity, position: light.position.clone(), distance: light.distance }));
        const oldFog = scene.fog, oldBackground = scene.background, oldTarget = r.renderer.getRenderTarget();
        const geometry = new T.BoxGeometry(0.8, 0.1, 0.8), material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
        const actor = new T.Mesh(geometry, material), floorMesh = new T.InstancedMesh(geometry, material, 1);
        actor.position.set(4, 0, 1);
        floorMesh.setMatrixAt(0, new T.Matrix4().makeTranslation(4, 0, 1));
        scene.add(actor, floorMesh);
        const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
        camera.position.set(4, 6, 1); camera.up.set(0, 0, -1); camera.lookAt(4, 0, 1); camera.updateMatrixWorld();
        const target = new T.WebGLRenderTarget(32, 32), pixel = new Uint8Array(4);
        const floor = { width: 7, height: 3, tiles: Array.from({ length: 21 }, () => ({ type: 2, visible: true, explored: true })) };
        try {
          for (const [object] of visibility) object.visible = !!object.isPointLight;
          for (const light of pointLights) light.intensity = 0;
          scene.fog = null; scene.background = new T.Color(0x000000);
          r.lightOcclusion.setVision(null);
          r.renderer.setRenderTarget(target);
          const sample = (door, instanced, lightIndex) => {
            for (const light of pointLights) light.intensity = 0;
            pointLights[lightIndex].position.set(1, 2, 1);
            pointLights[lightIndex].intensity = 35; pointLights[lightIndex].distance = 10;
            floor.tiles[10].type = door;
            const slots = Array.from({ length: pointLights.length - 2 }, (_, i) => i === lightIndex - 2 ? { x: 1, y: 1 } : null);
            r.lightOcclusion.update(floor, { x: 1, y: 1 }, slots, `fixture-${door}`);
            actor.visible = !instanced; floorMesh.visible = instanced;
            r.renderer.render(scene, camera);
            r.renderer.readRenderTargetPixels(target, 16, 16, 1, 1, pixel);
            return [...pixel];
          };
          const result = {
            actorClosed: sample(7, false, 0), actorOpen: sample(8, false, 0),
            floorClosed: sample(7, true, 0), floorOpen: sample(8, true, 0),
            bounceClosed: sample(7, false, 1), bounceOpen: sample(8, false, 1),
            torchClosed: sample(7, true, pointLights.length - 1), torchOpen: sample(8, true, pointLights.length - 1),
          };
          // The same shared material can also be rendered by inventory's independent WebGL renderer.
          const other = new T.WebGLRenderer(), otherScene = new T.Scene(), otherTarget = new T.WebGLRenderTarget(32, 32);
          try {
            const otherActor = new T.Mesh(geometry, material), otherLight = new T.PointLight(0xffffff, 35, 10);
            otherActor.position.set(4, 0, 1); otherLight.position.set(1, 2, 1);
            otherScene.background = new T.Color(0x000000); otherScene.add(otherActor, otherLight);
            other.setRenderTarget(otherTarget); other.render(otherScene, camera);
            other.readRenderTargetPixels(otherTarget, 16, 16, 1, 1, pixel);
            result.secondaryRenderer = [...pixel];
          } finally { otherTarget.dispose(); other.dispose(); }
          return result;
        } finally {
          r.renderer.setRenderTarget(oldTarget); scene.remove(actor, floorMesh);
          for (const [object, visible] of visibility) object.visible = visible;
          pointLights.forEach((light, i) => { light.intensity = lightState[i].intensity; light.position.copy(lightState[i].position); light.distance = lightState[i].distance; });
          scene.fog = oldFog; scene.background = oldBackground;
          target.dispose(); geometry.dispose(); material.dispose(); floorMesh.dispose();
          r.lightOcclusion.setVision(r.vision?.texture ?? null);
          r.syncPointLightOcclusion();
        }
      });
      for (const kind of ['actor', 'floor', 'bounce', 'torch']) {
        const closed = occlusion[`${kind}Closed`][0], open = occlusion[`${kind}Open`][0];
        if (open <= closed + 15) throw new Error(`${kind} did not respond to door occlusion: ${JSON.stringify(occlusion)}`);
      }
      if (occlusion.secondaryRenderer[0] <= 15) throw new Error(`Shared material stayed masked in another renderer: ${JSON.stringify(occlusion)}`);
      fixture.occlusion = occlusion;
      if (process.env.GRAPHICS_IMPLICIT_DEPTH && !process.env.GRAPHICS_STONE_SCENE) {
        const implicitDepth = await page.evaluate(() => {
          const r = window.__spdDebug.renderer(), floor = window.__spdDebug.engine().getFloor();
          const i = r.waterCoords.findIndex(({ x, y, idx }, n) => floor.tiles[idx].visible && r.waterDepthSeen[n] > 0.5 &&
            [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => {
              const tile = floor.tiles[(y + dy) * floor.width + x + dx];
              return tile?.visible && tile.type === 3;
            }));
          if (i < 0) throw new Error('Fixture needs a visible pool interior');
          const water = r.waterCoords[i];
          const neighbour = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => floor.tiles[(water.y + dy) * floor.width + water.x + dx]).find((tile) => tile?.visible && tile.type === 3);
          const saved = { visible: neighbour.visible, type: neighbour.type };
          const before = r.waterDepthSeen[i];
          neighbour.visible = false; neighbour.type = 2; r.updateTileVisibility(); const whileHidden = r.waterDepthSeen[i];
          neighbour.visible = true; r.updateTileVisibility(); const afterSeeingChange = r.waterDepthSeen[i];
          Object.assign(neighbour, saved); r.updateTileVisibility();
          return { before, whileHidden, afterSeeingChange };
        });
        if (Math.abs(implicitDepth.before - implicitDepth.whileHidden) > 1e-5 || implicitDepth.afterSeeingChange >= implicitDepth.before) throw new Error(`Implicit water depth leaked a hidden change: ${JSON.stringify(implicitDepth)}`);
        fixture.implicitDepth = implicitDepth;
      }
      if (!process.env.GRAPHICS_STONE_SCENE && !process.env.GRAPHICS_IMPLICIT_DEPTH) {
        const waterVisibility = await page.evaluate(() => {
          const r = window.__spdDebug.renderer(), engine = window.__spdDebug.engine(), floor = engine.getFloor();
          const depthIndex = r.waterCoords.findIndex(({ idx }) => floor.tiles[idx].visible && floor.tiles[idx].waterDepth === 2);
          if (depthIndex < 0) throw new Error('Fixture needs a visible deep-water tile');
          const water = r.waterCoords[depthIndex], deepCell = floor.tiles[water.idx], savedDepth = { visible: deepCell.visible, depth: deepCell.waterDepth };
          const depthInitially = r.waterDepthSeen[depthIndex];
          deepCell.visible = false; deepCell.waterDepth = 1; r.updateTileVisibility();
          const hiddenDepth = r.waterDepthSeen[depthIndex], hiddenAlpha = r.tileLight.data[water.idx * 4 + 3];
          deepCell.visible = true; r.updateTileVisibility();
          const seenShallow = r.waterDepthSeen[depthIndex], shallowAlpha = r.tileLight.data[water.idx * 4 + 3];
          deepCell.visible = savedDepth.visible; deepCell.waterDepth = savedDepth.depth;

          const shore = r.shoreCoords[0];
          if (!shore) throw new Error('Fixture needs shoreline candidates');
          const edge = () => r.shoreCoords.find((s) => s.idx === shore.idx && s.neighbour === shore.neighbour);
          const source = floor.tiles[shore.idx], neighbour = floor.tiles[shore.neighbour];
          const savedSource = { visible: source.visible, explored: source.explored, type: source.type };
          const savedNeighbour = { visible: neighbour.visible, explored: neighbour.explored, type: neighbour.type };
          source.visible = source.explored = true; source.type = 3;
          neighbour.visible = neighbour.explored = false; neighbour.type = 2; shore.remembered = false; r.updateTileVisibility();
          const unknown = edge()?.remembered;
          neighbour.visible = neighbour.explored = true; r.updateTileVisibility(); const knownBank = edge()?.remembered;
          neighbour.visible = false; neighbour.type = 3; r.updateTileVisibility(); const hiddenChange = edge()?.remembered;
          neighbour.visible = true; r.updateTileVisibility(); const observedChange = edge()?.remembered;
          Object.assign(source, savedSource); Object.assign(neighbour, savedNeighbour);

          const hero = engine.state.hero, a = floor.tiles[hero.y * floor.width + hero.x], b = floor.tiles[hero.y * floor.width + hero.x + 1];
          const av = a.visible, bv = b.visible;
          a.visible = true; b.visible = false;
          for (const ripple of r.ripples) ripple.mesh.visible = false;
          r.ripple(hero.x + 0.49, hero.y, 0.25, -0.012);
          const hiddenRipple = r.ripples.filter((ripple) => ripple.mesh.visible).length;
          b.visible = true; r.ripple(hero.x + 0.49, hero.y, 0.25, -0.012);
          const visibleRipple = r.ripples.filter((ripple) => ripple.mesh.visible).length;
          b.visible = false; r.updateTileVisibility();
          const afterHide = r.ripples.filter((ripple) => ripple.mesh.visible).length;
          a.visible = av; b.visible = bv; r.updateTileVisibility();
          return { depthInitially, hiddenDepth, hiddenAlpha, seenShallow, shallowAlpha, unknown, knownBank, hiddenChange, observedChange, hiddenRipple, visibleRipple, afterHide };
        });
        if (waterVisibility.depthInitially !== 1 || waterVisibility.hiddenDepth !== 1 || waterVisibility.hiddenAlpha !== 255 || waterVisibility.seenShallow !== 0 || waterVisibility.shallowAlpha !== 0 || waterVisibility.unknown || !waterVisibility.knownBank || !waterVisibility.hiddenChange || waterVisibility.observedChange || waterVisibility.hiddenRipple !== 0 || waterVisibility.visibleRipple !== 1 || waterVisibility.afterHide !== 0) {
          throw new Error(`Water visibility failed: ${JSON.stringify(waterVisibility)}`);
        }
        fixture.waterVisibility = waterVisibility;
      }
      const immediateEffects = await page.evaluate(() => {
        const T = window.SpdThree, engine = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), floor = engine.getFloor();
        const index = floor.tiles.findIndex((tile, i) => tile.visible && tile.type === 2 && (i % floor.width !== engine.state.hero.x || Math.floor(i / floor.width) !== engine.state.hero.y));
        if (index < 0) throw new Error('Fixture needs a visible non-hero floor tile');
        const tile = floor.tiles[index], x = index % floor.width, z = Math.floor(index / floor.width), hero = engine.state.hero, viewer = hero.id;
        const addEffects = () => {
          r.pool.clear(true); r.pool.setStatic(0, x, 1, z, 0xffffff, 0.1, 1);
          r.pool.emit(x, 1, z, 0, 0, 0, 0xffffff, 0.1, 5, 0);
          const makeMesh = () => { const mesh = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 0.1), new T.MeshBasicMaterial()); mesh.position.set(x, 0, z); r.fxGroup.add(mesh); return mesh; };
          r.slashes.push({ mesh: makeMesh(), age: 0, duration: 5 });
          r.transientFx.push({ mesh: makeMesh(), age: 0, life: 5, kind: 'pillar' });
          r.floorSplats.add(x, z, 0xffffff, () => 0.5);
          r.projectiles.push({ mesh: makeMesh(), from: new T.Vector3(x, 0, z), to: new T.Vector3(x, 0, z), t: 0, duration: 5, color: 0xffffff, trailAccum: 0 });
          r.glowPulse(x, 7.2, z, 0xffffff, 1); r.updateGlow();
        };
        const snapshot = () => ({ particles: r.pool.live, slashes: r.slashes.length, fx: r.transientFx.length, splats: r.floorSplats.count,
          projectiles: r.projectiles.length, pulses: r.glowPulses.length,
          staleGlow: Array.from({ length: r.glowGeo.drawRange.count }, (_, i) => r.glowGeo.getAttribute('position').getY(i)).some((y) => Math.abs(y - 7.2) < 0.01) });
        try {
          r.updateTileVisibility(); addEffects();
          const before = snapshot();
          tile.visible = false; r.updateTileVisibility();
          const hidden = snapshot();
          tile.visible = true; r.updateTileVisibility(); addEffects();
          hero.id = `${viewer}-effects-view`; r.updateTileVisibility();
          return { before, hidden, switched: snapshot() };
        } finally { tile.visible = true; hero.id = viewer; r.updateTileVisibility(); }
      });
      if (immediateEffects.before.particles < 2 || !immediateEffects.before.staleGlow ||
          [immediateEffects.hidden, immediateEffects.switched].some((v) => v.particles || v.slashes || v.fx || v.splats || v.projectiles || v.pulses || v.staleGlow)) {
        throw new Error(`Immediate effect visibility failed: ${JSON.stringify(immediateEffects)}`);
      }
      fixture.immediateEffects = immediateEffects;
      const terrainRestore = await page.evaluate(() => {
        const engine = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), floor = engine.getFloor();
        const index = floor.tiles.findIndex((tile) => tile.visible && tile.type === 2);
        if (index < 0) throw new Error('Fixture needs an observed floor tile');
        const tile = floor.tiles[index], saved = { type: tile.type, visible: tile.visible, explored: tile.explored };
        try {
          tile.type = 4; tile.visible = true; tile.explored = true; r.updateTileVisibility();
          tile.visible = false; tile.type = 6; r.updateTileVisibility();
          const snapshot = JSON.parse(JSON.stringify(r.exportTerrainMemory(engine)));
          r.setEngine(engine);
          const reset = r.visualTileTypes[index];
          r.importTerrainMemory(snapshot);
          const restored = r.visualTileTypes[index], live = tile.type;
          r.setEngine(engine);
          snapshot.viewerId += '-different'; r.importTerrainMemory(snapshot);
          const wrongViewer = r.visualTileTypes[index];
          snapshot.viewerId = engine.state.hero.id;
          r.applyExternalState(engine); r.importTerrainMemory(snapshot);
          const multiplayer = { type: r.visualTileTypes[index], export: r.exportTerrainMemory(engine) };
          return { reset, restored, live, wrongViewer, multiplayer };
        } finally { Object.assign(tile, saved); r.setEngine(engine); }
      });
      if (terrainRestore.reset !== 0 || terrainRestore.restored !== 5 || terrainRestore.live !== 6 || terrainRestore.wrongViewer !== 0 || terrainRestore.multiplayer.type !== 0 || terrainRestore.multiplayer.export !== null) {
        throw new Error(`Terrain checkpoint restore failed: ${JSON.stringify(terrainRestore)}`);
      }
      fixture.terrainRestore = terrainRestore;
      const rememberedFloorColor = await page.evaluate(() => {
        const r = window.__spdDebug.renderer(), floor = window.__spdDebug.engine().getFloor();
        let found;
        for (const inst of r.floorInsts) {
          const bucket = r.floorBuckets[inst.userData.variantIdx] || [];
          const i = bucket.findIndex(({ idx }) => floor.tiles[idx].visible && floor.tiles[idx].type === 2);
          if (i >= 0) { found = { inst, i, idx: bucket[i].idx }; break; }
        }
        if (!found) throw new Error('Fixture needs a visible floor instance');
        const { inst, i, idx } = found, tile = floor.tiles[idx], saved = { type: tile.type, visible: tile.visible, explored: tile.explored };
        const sample = () => Array.from(inst.instanceColor.array.slice(i * 3, i * 3 + 3));
        try {
          tile.type = 4; tile.visible = true; tile.explored = true; r.updateTileVisibility();
          tile.visible = false; r.updateTileVisibility(); const remembered = sample();
          tile.type = 6; r.updateTileVisibility(); const hiddenChange = sample();
          tile.visible = true; r.updateTileVisibility(); const observed = sample();
          return { remembered, hiddenChange, observed };
        } finally { Object.assign(tile, saved); r.updateTileVisibility(); }
      });
      if (JSON.stringify(rememberedFloorColor.remembered) !== JSON.stringify(rememberedFloorColor.hiddenChange) ||
          JSON.stringify(rememberedFloorColor.remembered) === JSON.stringify(rememberedFloorColor.observed)) {
        throw new Error(`Hidden floor color leaked: ${JSON.stringify(rememberedFloorColor)}`);
      }
      fixture.rememberedFloorColor = rememberedFloorColor;
      const rememberedProps = await page.evaluate(() => {
        const engine = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), floor = engine.getFloor(), hero = engine.state.hero;
        const index = floor.tiles.findIndex((tile, i) => tile.visible && tile.type === 2 && !floor.chests.some((c) => c.x === i % floor.width && c.y === Math.floor(i / floor.width)) && (i % floor.width !== hero.x || Math.floor(i / floor.width) !== hero.y));
        if (index < 0) throw new Error('Fixture needs a visible floor tile for prop memory');
        const x = index % floor.width, y = Math.floor(index / floor.width), tile = floor.tiles[index];
        const original = { type: tile.type, visible: tile.visible, explored: tile.explored }, viewer = hero.id;
        const look = () => { r.updateTileVisibility(); r.placeLateProps?.(true); }; // since 1.6.1 scenery is built a few pieces a frame
        const chest = { id: 'visibility-test-chest', x, y, opened: false, isMimic: false, cursed: false };
        const newChest = { id: 'visibility-test-new', x, y, opened: false, isMimic: false, cursed: false };
        const doorKey = `door:${x},${y}`, chestKey = `chest:${chest.id}`, newKey = `chest:${newChest.id}`;
        try {
          tile.type = 7; tile.visible = true; tile.explored = true; floor.chests.push(chest); look();
          const door = r.propMap.get(doorKey), chestProp = r.propMap.get(chestKey);
          if (!door || !chestProp) throw new Error('Visible props were not built');
          r.doorSwingAnims.set(`${x},${y}`, { age: 0.1, duration: 1, opening: true });
          tile.visible = false; tile.type = 8; chest.opened = true; floor.chests.push(newChest); look();
          const hidden = { doorSig: r.propMap.get(doorKey)?.sig, sameDoor: r.propMap.get(doorKey)?.obj === door.obj,
            chestSig: r.propMap.get(chestKey)?.sig, sameChest: r.propMap.get(chestKey)?.obj === chestProp.obj,
            newChest: r.propMap.has(newKey), swing: r.doorSwingAnims.has(`${x},${y}`) };
          tile.visible = true; look();
          const observed = { doorSig: r.propMap.get(doorKey)?.sig, chestSig: r.propMap.get(chestKey)?.sig, newChest: r.propMap.has(newKey) };
          tile.visible = false; floor.chests.splice(floor.chests.indexOf(chest), 1); look();
          const removedHidden = r.propMap.has(chestKey);
          hero.id = `${viewer}-prop-view`; look();
          const switched = { door: r.propMap.has(doorKey), chest: r.propMap.has(chestKey), newChest: r.propMap.has(newKey) };
          return { hidden, observed, removedHidden, switched };
        } finally {
          for (const item of [chest, newChest]) { const i = floor.chests.indexOf(item); if (i >= 0) floor.chests.splice(i, 1); }
          hero.id = viewer; Object.assign(tile, original); look();
        }
      });
      if (!rememberedProps.hidden.doorSig.startsWith('7:') || !rememberedProps.hidden.sameDoor || !rememberedProps.hidden.sameChest ||
          !rememberedProps.hidden.chestSig.includes(':false:') || rememberedProps.hidden.newChest || rememberedProps.hidden.swing ||
          !rememberedProps.observed.doorSig.startsWith('8:') || !rememberedProps.observed.chestSig.includes(':true:') || !rememberedProps.observed.newChest ||
          !rememberedProps.removedHidden || rememberedProps.switched.door || rememberedProps.switched.chest || rememberedProps.switched.newChest) {
        throw new Error(`Remembered prop visibility failed: ${JSON.stringify(rememberedProps)}`);
      }
      fixture.rememberedProps = rememberedProps;
      const blockerPrivacy = await page.evaluate(() => {
        const engine = window.__spdDebug.engine(), r = window.__spdDebug.renderer(), floor = engine.getFloor();
        const directions = [[-1, 0, 0], [1, 0, 1], [0, -1, 2], [0, 1, 3]];
        let chosen;
        for (let y = 1; y < floor.height - 1 && !chosen; y++) for (let x = 1; x < floor.width - 1 && !chosen; x++) {
          const sourceIndex = y * floor.width + x, source = floor.tiles[sourceIndex];
          if (!source.visible || !source.explored || source.type === 1) continue;
          for (const [dx, dy, channel] of directions) {
            const nx = x + dx, ny = y + dy, neighbourIndex = ny * floor.width + nx, neighbour = floor.tiles[neighbourIndex];
            if (!neighbour?.visible || !neighbour.explored || floor.torches.some((torch) => torch.x === nx && torch.y === ny)) continue;
            if (engine.state.hero.x === nx && engine.state.hero.y === ny) continue;
            chosen = { sourceIndex, neighbourIndex, channel }; break;
          }
        }
        if (!chosen) throw new Error('Fixture needs two visible neighboring tiles');
        const neighbour = floor.tiles[chosen.neighbourIndex], saved = { visible: neighbour.visible, explored: neighbour.explored, type: neighbour.type };
        const hero = engine.state.hero, viewer = hero.id, offset = chosen.sourceIndex * 4 + chosen.channel;
        let waterCell = null, originalWaterVisibility;
        try {
          neighbour.type = 7; r.updateTileVisibility();
          const closed = { blocker: r.visualTopology[chosen.neighbourIndex], ao: r.wallOcclusion.data[offset], key: r.lightKey };
          neighbour.visible = false; neighbour.type = 8; r.updateTileVisibility();
          const hidden = { blocker: r.visualTopology[chosen.neighbourIndex], ao: r.wallOcclusion.data[offset], key: r.lightKey };
          neighbour.visible = true; r.updateTileVisibility();
          const observed = { blocker: r.visualTopology[chosen.neighbourIndex], ao: r.wallOcclusion.data[offset] };
          neighbour.type = 7; r.updateTileVisibility(); neighbour.visible = false; neighbour.type = 8;
          const waterSlot = r.waterCoords.findIndex(({ idx }) => idx !== chosen.sourceIndex && idx !== chosen.neighbourIndex && floor.tiles[idx].explored);
          const waterIndex = waterSlot >= 0 ? r.waterCoords[waterSlot].idx : -1;
          waterCell = waterIndex >= 0 ? floor.tiles[waterIndex] : null; originalWaterVisibility = waterCell?.visible;
          const shore = waterIndex >= 0 ? r.shoreCoords.find((edge) => (edge.idx === waterIndex || edge.neighbour === waterIndex) && floor.tiles[edge.idx].explored && floor.tiles[edge.neighbour].explored) : null;
          r.waterTileMemory[chosen.neighbourIndex] = 2;
          if (waterCell) { waterCell.visible = false; r.waterDepthSeen[waterSlot] = 1; }
          if (shore) shore.remembered = true;
          hero.id = `${viewer}-other-view`; r.updateTileVisibility();
          const switched = { blocker: r.visualTopology[chosen.neighbourIndex], ao: r.wallOcclusion.data[offset],
            waterMemory: r.waterTileMemory[chosen.neighbourIndex], waterDepth: waterCell ? r.waterDepthSeen[waterSlot] : null,
            waterHiddenY: waterCell ? r.waterInst.instanceMatrix.array[waterSlot * 16 + 13] : null,
            shoreline: shore ? r.shoreCoords.find((edge) => edge.idx === shore.idx && edge.neighbour === shore.neighbour)?.remembered ?? null : null };
          return { closed, hidden, observed, switched };
        } finally {
          hero.id = viewer; Object.assign(neighbour, saved);
          if (waterCell) waterCell.visible = originalWaterVisibility;
          r.updateTileVisibility();
        }
      });
      if (blockerPrivacy.closed.blocker !== 3 || blockerPrivacy.closed.ao !== 255 || blockerPrivacy.hidden.blocker !== 3 || blockerPrivacy.hidden.ao !== 255 || blockerPrivacy.hidden.key !== blockerPrivacy.closed.key || blockerPrivacy.observed.blocker !== 1 || blockerPrivacy.observed.ao !== 0 || blockerPrivacy.switched.blocker !== 0 || blockerPrivacy.switched.ao !== 0 || blockerPrivacy.switched.waterMemory !== 0 || (blockerPrivacy.switched.waterDepth !== null && blockerPrivacy.switched.waterDepth !== 0) || (blockerPrivacy.switched.waterHiddenY !== null && blockerPrivacy.switched.waterHiddenY > -9) || blockerPrivacy.switched.shoreline === true) {
        throw new Error(`Hidden blocker or viewer transition leaked: ${JSON.stringify(blockerPrivacy)}`);
      }
      delete blockerPrivacy.closed.key; delete blockerPrivacy.hidden.key;
      fixture.blockerPrivacy = blockerPrivacy;
      const torchVisibility = await page.evaluate(() => {
        const engine = window.__spdDebug.engine(), r = window.__spdDebug.renderer();
        const floor = engine.getFloor();
        const count = r.torchLights.length;
        if (!count) return { count };
        // Emulate a source leaving the local player's field of view after occupying a light slot.
        const slot = r.torchPool[0];
        slot.torch = 0; slot.level = 1; slot.light.intensity = 6;
        const saved = r.torchLights.map((torch) => {
          const tile = floor.tiles[torch.y * floor.width + torch.x];
          const prev = { visible: tile.visible, explored: tile.explored };
          tile.visible = false;
          tile.explored = false;
          return [tile, prev];
        });
        r.updateTileVisibility();
        const out = { count, slotIntensity: slot.light.intensity, assignedTorch: slot.torch,
          bakedNonzero: r.torchBake.some((value) => value > 0), visibleFlames: r.torchLights.filter((torch) => torch.flame.visible).length };
        for (const [tile, prev] of saved) Object.assign(tile, prev);
        r.updateTileVisibility();
        return out;
      });
      if (!torchVisibility.count || torchVisibility.slotIntensity !== 0 || torchVisibility.assignedTorch !== -1 || torchVisibility.bakedNonzero || torchVisibility.visibleFlames) {
        throw new Error(`Hidden torch light leaked: ${JSON.stringify(torchVisibility)}`);
      }
      fixture.torchVisibility = torchVisibility;
      if (process.env.GRAPHICS_CONTEXT_TEST) {
        const supported = await page.evaluate(() => {
          const r = window.__spdDebug.renderer();
          const ext = r.renderer.getContext().getExtension('WEBGL_lose_context');
          if (!ext) return false;
          window.__graphicsLoseContext = ext;
          ext.loseContext();
          return true;
        });
        if (supported) {
          await page.waitForFunction(() => window.__spdDebug.renderer().contextLost, null, { timeout: 10000 });
          await page.evaluate(() => window.__graphicsLoseContext.restoreContext());
          await page.waitForFunction(() => !window.__spdDebug.renderer().contextLost, null, { timeout: 15000 });
          const drawn = await page.evaluate(() => window.__spdDebug.renderer().frameStats.drawn);
          await page.waitForFunction((previous) => window.__spdDebug.renderer().frameStats.drawn >= previous + 2, drawn, { timeout: 20000 });
          const restored = await page.evaluate(() => {
            const r = window.__spdDebug.renderer();
            return { timerRecreated: !!r.gpuTimer, crashed: r.crashed };
          });
          if (!restored.timerRecreated || restored.crashed) throw new Error(`Context recovery failed: ${JSON.stringify(restored)}`);
          fixture.contextRecovery = restored;
        } else fixture.contextRecovery = 'WEBGL_lose_context unsupported';
      }
      await page.getByRole('button', { name: 'Settings', exact: true }).click();
      await page.getByText('Advanced graphics', { exact: true }).click();
      await page.getByLabel('Render resolution').selectOption('0.5');
      await page.getByLabel('Particle density').selectOption('low');
      await page.getByLabel('Floor surface detail').selectOption('shared');
      await page.getByLabel('Wall torch lights').selectOption('0');
      await page.getByLabel('Mist and ambient particles').selectOption('false');
      await page.getByLabel('Wall contact shading').selectOption('false');
      await page.waitForFunction(() => {
        const r = window.__spdDebug.renderer();
        return r.renderer.getPixelRatio() === 0.5 && r.pool.capacity === 150 && r.textureDetail === 'shared' && r.torchPool.length === 0 && !r.atmosphereEnabled && r.wallOcclusionUniforms.uWallOcclusionStrength.value === 0;
      }, null, { timeout: 30000 });
      const custom = await page.evaluate(() => {
        const r = window.__spdDebug.renderer(), p = JSON.parse(localStorage.getItem('spd_prefs'));
        return { pixelRatio: r.renderer.getPixelRatio(), particles: r.pool.capacity, torches: r.torchPool.length, atmosphere: r.atmosphereEnabled,
          heroLightPresent: !!r.heroLight, textureDetail: r.textureDetail, ambientOcclusion: r.wallOcclusionUniforms.uWallOcclusionStrength.value, overrides: p.graphicsOverrides };
      });
      if (!custom.heroLightPresent || custom.overrides.resolutionScale !== 0.5 || custom.overrides.torchBudget !== 0) throw new Error(`Advanced settings failed: ${JSON.stringify(custom)}`);
      await page.getByRole('button', { name: 'High', exact: true }).click();
      await page.waitForFunction(() => {
        const r = window.__spdDebug.renderer(), p = JSON.parse(localStorage.getItem('spd_prefs'));
        return r.renderer.getPixelRatio() === 1 && r.pool.capacity === 1000 && r.textureDetail === 'detailed' && r.torchPool.length === 6 && r.atmosphereEnabled && r.wallOcclusionUniforms.uWallOcclusionStrength.value > 0 && Object.keys(p.graphicsOverrides || {}).length === 0;
      }, null, { timeout: 30000 });
      fixture.advancedSettings = custom;
      const disposal = await page.evaluate(() => {
        const r = window.__spdDebug.renderer(), engine = window.__spdDebug.engine();
        const maps = [...r.textures.floorNormalVariants, ...r.textures.floorRoughnessVariants];
        let disposed = 0;
        for (const map of maps) map.addEventListener('dispose', () => disposed++);
        engine.debugJumpFloor(6);
        return { tracked: maps.length, disposed };
      });
      if (disposal.tracked !== 16 || disposal.disposed !== 16) throw new Error(`Floor texture disposal failed: ${JSON.stringify(disposal)}`);
      fixture.surfaceMapDisposal = disposal;
    }
    if (errors.length) throw new Error(`Browser errors: ${errors.join('; ')}`);
    console.log(JSON.stringify(fixture, null, 2));
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
