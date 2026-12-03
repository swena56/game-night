// Feedback #451: named-table storage failure must preserve the table and expose a share code.
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox']});
  try {
    const page = await browser.newPage();
    await page.goto((process.env.BASE || 'http://127.0.0.1:18952') + '/pinball-editor.html');
    await page.waitForFunction(() => !!window.pinballEditor);
    await page.locator('#peName').fill('Storage test');
    await page.locator('#peName').dispatchEvent('change');
    const before = await page.evaluate(() => window.pinballEditor.toSpec());
    await page.evaluate(() => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'pinball.editor.slots') throw new DOMException('Full', 'QuotaExceededError');
        return write.call(this, key, value);
      };
    });
    await page.locator('#peTables').click();
    await page.locator('#peSaveAs').click();
    assert.match(await page.locator('#peSaveMsg').textContent(), /couldn't update.*share code/i);
    assert.deepEqual(await page.evaluate(() => window.pinballEditor.toSpec()), before);
    await page.locator('#peTablesDlg button[value="close"]').click();
    await page.locator('#peShare').click();
    await page.locator('#peShareDlg').waitFor({state:'visible'});
    assert.match(await page.locator('#peShareText').inputValue(), /^PT1\.[\w-]+$/);
    console.log('Pinball named save failure and share code checks passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
