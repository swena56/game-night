// Run with node tests/feedback_admin_browser.js. No server or real inbox is needed.
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
(async () => {
  const browser = await chromium.launch({executablePath: '/usr/bin/chromium', args: ['--no-sandbox']});
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.testReports = Array.from({length: 120}, (_, n) => ({id:n+1, at:1700000000, status:'open', kind:'bug', text:'report '+(n+1), context:{}}));
      window.failUpdate = false;
      window.fetch = async (url, options) => {
        if (url === '/api/admin/feedback') return new Response(JSON.stringify({items:window.testReports, remote:false}), {status:200});
        if (url === '/api/admin/implement') return new Response('{}', {status:404});
        if (url === '/api/admin/feedback/update') return new Response(JSON.stringify({error:'Try again'}), {status:window.failUpdate ? 500 : 200});
        return new Response('{}', {status:404});
      };
    });
    let html = fs.readFileSync(path.join(__dirname, '../static/admin.html'), 'utf8');
    html = html.replace('<script src="/games/list.js"></script>', '');
    // setContent does not run init scripts, so navigate to a data URL.
    await page.goto('data:text/html,' + encodeURIComponent(html));
    await page.waitForSelector('#list .item');
    assert.strictEqual(await page.locator('#list .item').count(), 50);
    assert.match(await page.locator('#matches').textContent(), /120 matching reports · 50 shown/);
    await page.locator('#all').check();
    assert.match(await page.locator('#picked').textContent(), /50 selected/);
    await page.locator('#showMore').click();
    assert.strictEqual(await page.locator('#list .item').count(), 100);
    assert.match(await page.locator('#picked').textContent(), /50 selected/);
    await page.evaluate(() => { window.failUpdate = true; window.confirm = () => true; });
    await page.locator('button[data-bulk]').filter({hasText:'Resolve'}).click();
    await page.waitForSelector('#message:text("Try again")');
    assert.match(await page.locator('#picked').textContent(), /50 selected/);
    const pendingDisabled = await page.evaluate(() => {
      const search = document.querySelector('#search');
      search.value = '#1'; search.dispatchEvent(new Event('input', {bubbles:true}));
      return document.querySelector('#all').disabled && document.querySelector('#copy').disabled;
    });
    assert(pendingDisabled, 'bulk actions are disabled until the visible results catch up');
    await page.waitForTimeout(250);
    assert.strictEqual(await page.locator('#list .item').count(), 1);
    assert.match(await page.locator('#matches').textContent(), /1 matching report · 1 shown/);
    console.log('feedback admin browser checks passed');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
