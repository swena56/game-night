// Start a local server, then run BASE=http://localhost:8767 node tests/billiards_pause_browser.js.
// Set BILLIARDS_VIEW=3d to exercise the WebGL table (low graphics for software renderers).
const assert = require('assert');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const view = process.env.BILLIARDS_VIEW || '2d';
  const page = await browser.newPage({ viewport: view === '3d' ? { width: 640, height: 480 } : { width: 1000, height: 800 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  try {
    await page.addInitScript(view => {
      localStorage.setItem('billiards.view', view);
      if (view === '3d') localStorage.setItem('unmask.prefs', JSON.stringify({ gfx: 'low' }));
    }, view);
    await page.goto(process.env.BASE || 'http://localhost:8767/', { waitUntil: 'load' });
    await page.locator('#name').fill('Pause test');
    await page.evaluate(() => startSolo('billiards', { settings: { mode: 'practice' }, bots: 0 }));
    await page.locator('#blShoot').waitFor({ timeout: 30000 });
    if (view === '3d') await page.locator('#blView').filter({ hasText: 'Flat' }).waitFor({ timeout: 60000 });
    await page.locator('#blShoot').click();
    await page.evaluate(() => act('pause'));
    await page.locator('#pausedCover').waitFor({ state: 'visible', timeout: 10000 });
    const before = await page.evaluate(() => ({ age: S.billiards.shot.age, duration: S.billiards.shot.frames.length / 30 + (S.billiards.lead || 0) }));
    assert(before.duration > before.age + 1, 'shot should still be playing when paused');
    await page.waitForTimeout(1500);
    await page.reload({ waitUntil: 'load' });
    await page.locator('#pausedCover').waitFor({ state: 'visible', timeout: 30000 });
    await page.locator('#blShoot').waitFor({ state: 'attached', timeout: 30000 });
    if (view === '3d') await page.locator('#blView').filter({ hasText: 'Flat' }).waitFor({ timeout: 60000 });
    const after = await page.evaluate(() => S.billiards.shot.age);
    assert(Math.abs(after - before.age) < 0.15, `paused shot age changed from ${before.age} to ${after}`);
    await page.waitForTimeout(1000); // allow the reloaded canvas and layout to finish their first paint
    if (view === '2d') {
      const cueCentre = () => page.locator('#blCanvas').evaluate(canvas => {
        const b = S.billiards, shot = b.shot, j = shot.order.indexOf(0), i = Math.min(shot.frames.length - 1, Math.floor(Math.max(0, shot.age - (b.lead || 0)) * 30));
        const [x, y] = shot.frames[i].slice(j * 2, j * 2 + 2).map(v => v / 10), portrait = canvas.height > canvas.width;
        const k = canvas.width / ((portrait ? b.H : b.W) + 12), cx = (6 + (portrait ? y : x)) * k, cy = (6 + (portrait ? b.W - x : y)) * k;
        const radius = b.R * k * 2, g = canvas.getContext('2d'), image = g.getImageData(0, 0, canvas.width, canvas.height).data;
        let sx = 0, sy = 0, n = 0;
        for (let py = Math.max(0, Math.floor(cy - radius)); py < Math.min(canvas.height, cy + radius); py++) for (let px = Math.max(0, Math.floor(cx - radius)); px < Math.min(canvas.width, cx + radius); px++) {
          const p = (py * canvas.width + px) * 4, r = image[p], green = image[p + 1], blue = image[p + 2];
          if (r > 180 && green > 180 && blue > 180 && Math.max(r, green, blue) - Math.min(r, green, blue) < 35) { sx += px; sy += py; n++; }
        }
        return n ? [sx / n, sy / n] : null;
      });
      let beforeCue = null, afterCue = null;
      for (let attempt = 0; attempt < 10; attempt++) {
        beforeCue = await cueCentre();
        await page.waitForTimeout(300);
        afterCue = await cueCentre();
        if (beforeCue && afterCue && Math.hypot(beforeCue[0] - afterCue[0], beforeCue[1] - afterCue[1]) < 0.75) break;
      }
      assert(beforeCue && afterCue && Math.hypot(beforeCue[0] - afterCue[0], beforeCue[1] - afterCue[1]) < 0.75, `the paused cue ball stays in place: ${JSON.stringify({ beforeCue, afterCue, errors })}`);
    } else {
      await page.locator('#pausedCover').evaluate(el => { el.style.visibility = 'hidden'; });
      const canvas = page.locator('#blStage canvas:visible');
      const still = await canvas.screenshot();
      await page.waitForTimeout(600);
      const later = await canvas.screenshot();
      const changed = await page.evaluate(async ({ before, after }) => {
        const decode = async value => {
          const bytes = Uint8Array.from(atob(value), ch => ch.charCodeAt(0));
          return createImageBitmap(new Blob([bytes], { type: 'image/png' }));
        };
        const [a, b] = await Promise.all([decode(before), decode(after)]);
        if (a.width !== b.width || a.height !== b.height) return Infinity;
        const c = document.createElement('canvas'); c.width = a.width; c.height = a.height;
        const g = c.getContext('2d'); g.drawImage(a, 0, 0); const x = g.getImageData(0, 0, c.width, c.height).data;
        g.clearRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0); const y = g.getImageData(0, 0, c.width, c.height).data;
        let pixels = 0;
        for (let i = 0; i < x.length; i += 4) if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) > 3) pixels++;
        return pixels;
      }, { before: still.toString('base64'), after: later.toString('base64') });
      assert(changed < 100, `paused 3D table changed at ${changed} pixels`); // ignore renderer rounding
      await page.locator('#pausedCover').evaluate(el => { el.style.visibility = ''; });
    }
    await page.waitForTimeout(Math.ceil((before.duration + 0.5) * 1000));
    assert(await page.locator('#blReplay').isHidden(), 'the paused shot must not finish after reload');
    await page.locator('#resumeBtn').click();
    await page.locator('#blReplay').waitFor({ state: 'visible', timeout: 30000 });
    assert.deepStrictEqual(errors, []);
    console.log('billiards paused-shot reload and resume passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
