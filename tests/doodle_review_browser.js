// Run with node tests/doodle_review_browser.js.
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const drawings = Array.from({length: 50}, (_, i) => ({id: String(i), answer: `picture ${i}`, category: i === 0 ? 'Animal' : 'Food', strokes: ['M10 10 L90 90'], retired: i === 1, needs_fix: false}));
    await page.route('http://review.test/**', async route => {
      const req = route.request(), url = new URL(req.url());
      if (url.pathname === '/doodle-review.html') return route.fulfill({contentType: 'text/html', body: fs.readFileSync(path.join(__dirname, '../static/doodle-review.html'))});
      if (url.pathname === '/api/admin/doodle-edit') {
        const value = req.postDataJSON(), drawing = drawings.find(d => d.id === value.id);
        drawing.answer = value.answer; drawing.strokes = value.strokes;
        return route.fulfill({json: {ok: true}});
      }
      if (url.pathname === '/api/admin/doodle-review') {
        if (req.method() === 'POST') { const value = req.postDataJSON(); drawings.find(d => d.id === value.id).needs_fix = value.needs_fix; return route.fulfill({json: {ok: true}}); }
        return route.fulfill({json: {drawings}});
      }
      return route.fulfill({status: 404, body: ''});
    });
    await page.goto('http://review.test/doodle-review.html');
    await page.waitForSelector('.drawing');
    assert.strictEqual(await page.locator('.drawing').count(), 48);
    assert.match(await page.locator('.drawing').first().textContent(), /picture 0.*Animal.*Needs fixing/);
    assert.strictEqual(await page.locator('.drawing svg path').count(), 48);
    await page.locator('#pagesTop button').last().click();
    assert.strictEqual(await page.locator('.drawing').count(), 2);
    await page.selectOption('#pageSize', 'all');
    assert.strictEqual(await page.locator('.drawing').count(), 50);
    assert.match(await page.locator('#pagesTop').textContent(), /Page 1 of 1/);
    await page.selectOption('#category', 'Food');
    assert.strictEqual(await page.locator('.drawing').count(), 49);
    await page.selectOption('#category', '');
    await page.selectOption('#pageSize', '48');
    await page.locator('.drawing button').first().click();
    assert(await page.locator('#editor').isVisible());
    await page.click('#previewDrawing');
    assert.match(await page.locator('#previewDrawing').textContent(), /Stop animation/);
    await page.click('#previewDrawing');
    assert.match(await page.locator('#previewDrawing').textContent(), /Show drawing animation/);
    await page.fill('#editAnswer', 'new answer');
    const canvas = await page.locator('#editCanvas').boundingBox();
    await page.mouse.move(canvas.x + 20, canvas.y + 20);
    await page.mouse.down(); await page.mouse.move(canvas.x + 80, canvas.y + 80); await page.mouse.up();
    assert.strictEqual(await page.locator('#editCanvas path').count(), 2);
    await page.click('#undo');
    assert.strictEqual(await page.locator('#editCanvas path').count(), 1);
    await page.mouse.move(canvas.x + 30, canvas.y + 30);
    await page.mouse.down(); await page.mouse.move(canvas.x + 70, canvas.y + 70); await page.mouse.up();
    await page.click('#saveDrawing');
    assert.match(await page.locator('.drawing').first().textContent(), /new answer/);
    assert.strictEqual(drawings[0].strokes.length, 2);
    await page.locator('.drawing input').first().check();
    await page.selectOption('#status', 'fix');
    assert.strictEqual(await page.locator('.drawing').count(), 1);
    await page.click('#refresh');
    assert(await page.locator('.drawing input').isChecked());
    await page.locator('.drawing input').uncheck();
    assert.strictEqual(await page.locator('.drawing').count(), 0);
    await page.selectOption('#status', 'retired');
    assert.match(await page.locator('.drawing').first().textContent(), /Retired/);
    console.log('ok: drawing review, editor, animation, saved marks, and mobile layout');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
