const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

// 1. Verify sw.js excludes admin/feedback/editor paths and uses PRECACHE
{
  const swSrc = fs.readFileSync(path.join(ROOT, 'static/sw.js'), 'utf8');
  const listeners = {};
  const ctx = {
    location: { origin: 'https://example.test' },
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    Response: { error: () => ({ ok: false, status: 0 }) },
    caches: {
      keys: async () => [],
      delete: async () => true,
      open: async () => ({ addAll: async () => {}, put: async () => {}, match: async () => null }),
    },
    self: {
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
    },
  };
  vm.runInNewContext(swSrc, ctx);
  assert.ok(listeners.install && listeners.activate && listeners.fetch);

  let responded = false;
  listeners.fetch({
    request: { method: 'GET', url: 'https://example.test/admin.html' },
    respondWith: () => { responded = true; },
  });
  assert.equal(responded, false, '/admin.html must bypass SW cache');

  responded = false;
  listeners.fetch({
    request: { method: 'GET', url: 'https://example.test/?room=ABCD' },
    respondWith: () => { responded = true; },
  });
  assert.equal(responded, true, '/?room=ABCD must be handled by SW');
}

// 2. Verify lobby.js loadCatalog() reuses window.GAME_CATALOG without fetch()
{
  const lobbySrc = fs.readFileSync(path.join(ROOT, 'static/shell/lobby.js'), 'utf8');
  let fetchCalled = false;
  const ctx = {
    window: {
      GAME_CATALOG: {
        families: { cards: ['shedding'] },
        games: [{ id: 'unmask', name: 'Unmask', icon: '🎭', category: 'party', min: 3, max: 6 }],
      },
    },
    SOLO_GAMES: [['unmask', '🎭 Unmask']],
    fetch: () => { fetchCalled = true; return Promise.reject(new Error('should not fetch')); },
    load: () => null,
    store: () => {},
    el: () => ({ append() {}, setAttribute() {} }),
  };
  vm.runInNewContext(lobbySrc, ctx);
  ctx.loadCatalog().then((games) => {
    assert.equal(fetchCalled, false, 'loadCatalog must reuse window.GAME_CATALOG');
    assert.equal(games.length, 1);
    assert.equal(games[0].id, 'unmask');
    console.log('ok (shell_platform_test)');
  });
}
