// Browser smoke test for the fallback renderer, controls, and score reporting.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setContent('<style>.bb-stage{position:relative;width:500px;height:700px}.bb-canvas{width:100%;height:100%}[hidden]{display:none}</style><main></main><aside></aside>');
  await page.evaluate(() => { window.UI = {}; window.Kit = { fit() {} }; window.GL3 = { load: () => Promise.reject(new Error('fallback')) }; window.actions = []; });
  await page.addScriptTag({ path: path.join(__dirname, '../static/games/brickblitz.js') });
  await page.evaluate(() => {
    const ctx = { el(tag, cls, text) { const e = document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; }, sfx() {}, player() { return { name: 'Player', color: '#fff' }; }, act(type, data) { actions.push({ type, ...data }); }, quiet() {} };
    UI.brickblitz.mount(document.querySelector('main'), document.querySelector('aside'));
    UI.brickblitz.render({ phase: 'playing', me: { id: 'p' }, brickblitz: { playing: true, startIn: 0, left: 20, speed: 'normal', pranks: false, levels: [['1111111111']], board: [{ id: 'p', score: 0, level: 1 }] } }, ctx);
  });
  await page.waitForTimeout(100);
  if (!(await page.locator('#bbTap').isVisible())) throw new Error('Launch prompt missing');
  await page.keyboard.press('Space');
  await page.waitForTimeout(2100);
  if (await page.locator('#bbTap').isVisible()) throw new Error('Space did not launch');
  if (!(await page.evaluate(() => actions.some(a => a.type === 'progress' && a.score > 0)))) throw new Error('No scored brick reported');
  await page.evaluate(() => UI.brickblitz.unmount());
  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close();
  console.log('Brick Blitz browser smoke test passed');
})().catch(e => { console.error(e); process.exit(1); });
