// Run against `npm run dev -- --host 127.0.0.1 --port 5175` in shattered-dungeon.
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) errors.push(`${message.text()} ${message.location().url}`); });
  try {
    await page.goto(process.env.LAB_URL || 'http://127.0.0.1:5175/dev/graphics-lab.html', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.querySelector('#game')?.contentWindow?.__spdDebug?.renderer(), null, { timeout: 60000 });
    await page.waitForFunction(() => document.querySelector('#status')?.textContent?.includes('rendered fps'), null, { timeout: 60000 });
    await page.selectOption('#scale', '0.5');
    await page.selectOption('#lights', '2');
    await page.selectOption('#textures', 'shared');
    await page.selectOption('#ao', 'false');
    await page.waitForFunction(() => {
      const r = document.querySelector('#game').contentWindow.__spdDebug.renderer();
      return r.renderer.getPixelRatio() === 0.5 && r.torchPool.length === 2 && r.textureDetail === 'shared' && r.wallOcclusionUniforms.uWallOcclusionStrength.value === 0;
    }, null, { timeout: 30000 });
    await page.waitForFunction(() => [...document.querySelector('#material').options].some((o) => o.dataset.maps?.includes('normalMap') && o.dataset.maps?.includes('roughnessMap')), null, { timeout: 30000 });
    const inspection = await page.evaluate(() => {
      const menu = document.querySelector('#material');
      const option = [...menu.options].find((o) => o.dataset.maps?.includes('map') && o.dataset.maps?.includes('normalMap') && o.dataset.maps?.includes('roughnessMap'));
      if (!option) throw new Error('No textured gameplay material found');
      menu.value = option.value; menu.dispatchEvent(new Event('change'));
      const renderer = document.querySelector('#game').contentWindow.__spdDebug.renderer();
      let material;
      renderer.scene.traverse((object) => { for (const m of Array.isArray(object.material) ? object.material : object.material ? [object.material] : []) if (m.uuid === option.value) material = m; });
      if (!material) throw new Error('Inspector did not reference a live material');
      const before = { roughness: material.roughness, metalness: material.metalness, normal: material.normalMap, map: material.map };
      const channel = document.querySelector('#material-channel'); channel.value = 'normalMap'; channel.dispatchEvent(new Event('change'));
      const pixels = document.querySelector('#texture-preview').getContext('2d').getImageData(0, 0, 160, 160).data;
      const texture = document.querySelector('#texture-info').textContent;
      channel.value = 'map'; channel.dispatchEvent(new Event('change'));
      const result = { label: option.textContent, info: document.querySelector('#material-info').textContent, texture,
        albedo: document.querySelector('#texture-info').textContent,
        preview: pixels.some((value) => value !== 0), unchanged: before.roughness === material.roughness && before.metalness === material.metalness && before.normal === material.normalMap && before.map === material.map };
      return result;
    });
    if (!inspection.preview || !inspection.unchanged || !inspection.info.includes('Roughness') || !inspection.texture.includes('linear / data') || !inspection.albedo.includes('srgb')) throw new Error(`Material inspection failed: ${JSON.stringify(inspection)}`);
    const effect = await page.evaluate(() => {
      const r = document.querySelector('#game').contentWindow.__spdDebug.renderer(), before = r.pool.live;
      document.querySelector('#stress').click();
      return { before, after: r.pool.live };
    });
    if (effect.after <= effect.before) throw new Error(`Effect test did not add particles: ${JSON.stringify(effect)}`);
    await page.click('#reference');
    await page.waitForFunction(() => document.querySelector('#ref-image').src.startsWith('data:image/png'), null, { timeout: 30000 });
    await page.selectOption('#region', '6');
    await page.click('#load-scene');
    await page.waitForFunction(() => document.querySelector('#game').contentWindow.__spdDebug.engine().state.currentDepth === 6, null, { timeout: 30000 });
    const materialAfterRegion = await page.evaluate(() => {
      const id = document.querySelector('#material').value, renderer = document.querySelector('#game').contentWindow.__spdDebug.renderer();
      let found = false;
      renderer.scene.traverse((object) => { for (const m of Array.isArray(object.material) ? object.material : object.material ? [object.material] : []) if (m.uuid === id) found = true; });
      return found;
    });
    if (!materialAfterRegion) throw new Error('Material list was not refreshed for the new region');
    await page.click('#current');
    await page.waitForFunction(() => document.querySelector('#current-image').src.startsWith('data:image/png'), null, { timeout: 30000 });
    await page.selectOption('#viewport', '390x844');
    await page.waitForFunction(() => {
      const frame = document.querySelector('#game');
      return frame.clientWidth === 390 && frame.clientHeight === 844;
    }, null, { timeout: 30000 });
    if (process.env.LAB_SHOT) await page.screenshot({ path: process.env.LAB_SHOT, timeout: 60000 });
    if (errors.length) throw new Error(errors.join('; '));
    console.log(JSON.stringify({ inspection, effect, region: 'Gaol', reference: true, current: true, phoneViewport: '390x844' }, null, 2));
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
