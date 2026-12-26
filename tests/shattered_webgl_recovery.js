// Run with the Torchworn Vite dev server on localhost:5173 (or SPD_URL): node tests/shattered_webgl_recovery.js
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');

const URL = process.env.SPD_URL || 'http://localhost:5173/';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    for (const permanent of [false, true]) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript((alwaysFail) => {
        const original = HTMLCanvasElement.prototype.getContext;
        let attempts = 0;
        window.testWebglFailures = 0;
        window.testUnexpectedLoseContext = 0;
        HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
          if (kind === 'webgl2' && (alwaysFail || attempts++ === 0)) { window.testWebglFailures++; return null; }
          const ctx = original.call(this, kind, ...args);
          if (ctx && (kind === 'webgl2' || kind === 'webgl') && typeof ctx.getExtension === 'function') {
            const origExt = ctx.getExtension.bind(ctx);
            ctx.getExtension = function (name) {
              const ext = origExt(name);
              if (name === 'WEBGL_lose_context' && ext) {
                return new Proxy(ext, {
                  get(target, prop) {
                    if (prop === 'loseContext') {
                      return (...a) => { window.testUnexpectedLoseContext++; return target.loseContext(...a); };
                    }
                    const val = target[prop];
                    return typeof val === 'function' ? val.bind(target) : val;
                  },
                });
              }
              return ext;
            };
          }
          return ctx;
        };
      }, permanent);
      await page.goto(`${URL}?seed=WEBGL-RECOVERY`);
      if (permanent) {
        await page.getByRole('alertdialog', { name: '3D view paused' }).waitFor({ timeout: 45000 });
        await page.getByRole('button', { name: 'Reload page' }).waitFor();
      } else {
        await page.waitForFunction(() => window.testWebglFailures > 0 && !!window.__spdDebug?.renderer(), null, { timeout: 45000 });
        await page.waitForSelector('.spd-viewport canvas', { timeout: 45000 });
        assert.equal(await page.evaluate(() => window.testUnexpectedLoseContext), 0, 'renderer init/recovery must not trigger synthetic loseContext()');
        const rebuilt = await page.evaluate(() => {
          const renderer = window.__spdDebug.renderer();
          const resources = [renderer.composer.renderTarget1, renderer.composer.renderTarget2, renderer.outputPass.material];
          const seen = resources.map(() => false);
          resources.forEach((resource, i) => resource.addEventListener('dispose', () => { seen[i] = true; }));
          // SwiftShader normally starts without multisampling; force a quality transition to exercise rebuilding.
          renderer.composerTarget.samples = 4;
          renderer.setGraphicsQuality('low');
          return seen;
        });
        assert.deepEqual(rebuilt, [true, true, true], 'quality changes must release the old compositor resources');
        const disposed = await page.evaluate(() => {
          const renderer = window.__spdDebug.renderer();
          const resources = [renderer.composer.renderTarget1, renderer.composer.renderTarget2,
            renderer.bloomPass.renderTargetBright, renderer.outputPass.material];
          const seen = resources.map(() => false);
          resources.forEach((resource, i) => resource.addEventListener('dispose', () => { seen[i] = true; }));
          renderer.dispose();
          return seen;
        });
        assert.deepEqual(disposed, [true, true, true, true], 'renderer disposal must release compositor and bloom resources');
      }
      assert.deepEqual(errors, [], 'renderer initialization should not crash the page');
      await page.close();
    }

    // Inventory renders thumbnails in a separate, detached WebGL context. Losing it should leave the game usable.
    const inventoryPage = await browser.newPage({ viewport: { width: 960, height: 600 } });
    const inventoryErrors = [];
    const consoleMessages = [];
    inventoryPage.on('pageerror', (e) => inventoryErrors.push(e.message));
    inventoryPage.on('console', (m) => consoleMessages.push(m.text()));
    await inventoryPage.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      window.testWebglContexts = [];
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        const context = original.call(this, kind, ...args);
        if (kind === 'webgl2' && context && !window.testWebglContexts.includes(context)) window.testWebglContexts.push(context);
        return context;
      };
    });
    await inventoryPage.goto(`${URL}?seed=THUMB-LOSS`);
    await inventoryPage.waitForSelector('[data-spd-bag]', { timeout: 60000 });
    await passTitle(inventoryPage);
    await inventoryPage.getByText('Skip introduction', { exact: true }).click();
    await inventoryPage.getByText('Descend without an offering', { exact: true }).click();
    const skipDescent = inventoryPage.locator('.descent-skip');
    if (await skipDescent.count()) await skipDescent.click().catch(() => {});
    await inventoryPage.locator('[data-spd-bag]').click();
    await inventoryPage.waitForSelector('.spd-inv-modal');
    await inventoryPage.waitForFunction(() =>
      window.testWebglContexts.some((ctx) => ctx.canvas && !ctx.canvas.isConnected && ctx.canvas.width >= 64)
    );
    const lossLogged = inventoryPage.waitForEvent('console', { predicate: (m) => m.text().includes('inventory thumbnail WebGL context lost') });
    await inventoryPage.evaluate(() => {
      const thumbCtx = window.testWebglContexts.find((ctx) => ctx.canvas && !ctx.canvas.isConnected && ctx.canvas.width >= 64);
      thumbCtx.getExtension('WEBGL_lose_context').loseContext();
    });
    await lossLogged;
    await inventoryPage.waitForFunction(() => {
      const thumbCtx = window.testWebglContexts.find((ctx) => ctx.canvas && !ctx.canvas.isConnected && ctx.canvas.width >= 64);
      return Boolean(thumbCtx && thumbCtx.isContextLost());
    });
    await inventoryPage.locator('.spd-inv-modal button').filter({ hasText: 'Notched Shortsword' }).click();
    assert.ok(await inventoryPage.locator('.spd-inv-modal').isVisible());
    assert.deepEqual(inventoryErrors, []);
    assert.ok(consoleMessages.some((m) => m.includes('inventory thumbnail WebGL context lost')));
    await inventoryPage.close();

    const lossPage = await browser.newPage();
    await lossPage.goto(`${URL}?seed=MAIN-CONTEXT-LOSS`);
    await lossPage.waitForSelector('.spd-viewport canvas', { timeout: 60000 });
    await lossPage.evaluate(() => {
      const renderer = window.__spdDebug.renderer();
      renderer.renderer.getContext().getExtension('WEBGL_lose_context').loseContext();
    });
    await lossPage.waitForFunction(() => JSON.parse(localStorage.getItem('spd_prefs') || '{}').gfxQuality === 'low', null, { timeout: 15000 });
    await lossPage.close();

    const page = await browser.newPage();
    await page.goto(URL);
    await page.evaluate(async () => {
      const { default: React } = await import('/node_modules/.vite/deps/react.js');
      const { default: { createRoot } } = await import('/node_modules/.vite/deps/react-dom_client.js');
      const { CrashGuard } = await import('/src/ui/CrashGuard.tsx');
      const host = document.createElement('div');
      document.body.appendChild(host);
      function Broken() { throw new Error('intentional crash guard test'); }
      createRoot(host).render(React.createElement(CrashGuard, null, React.createElement(Broken)));
    });
    await page.getByRole('button', { name: 'Try again' }).waitFor({ timeout: 15000 });
    await page.close();
    console.log('WebGL initialization recovery and crash guard retry passed');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
