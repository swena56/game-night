// Game Night service worker: network first, so a running server always serves the newest files, with
// the last good copy of each file as a fallback when the network is unavailable. The API
// (/api/…, including the live event stream) is never cached.
const CACHE = 'game-night-dev';  // server injects static content hash at /sw.js
const PRECACHE = ['/', '/style.css', '/shell/bundle.js', '/games/list.js', '/fonts/baloo2-800-latin.woff2'];
// The shell, game modules and their assets: what the app needs to open offline.
const CACHEABLE = /^\/(?:[\w.-]+\.(?:js|css|webmanifest|webp|png|svg|ico)|(?:games|shell|fonts|icons|vendor)\/.+)$/;
const NO_CACHE_PATHS = new Set(['/admin.html', '/feedback.html', '/pinball-editor.html', '/doodle-review.html']);

self.addEventListener('install', (e) => e.waitUntil((async () => {
  try {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE);
  } catch {}
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
})()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || NO_CACHE_PATHS.has(url.pathname)) return;
  const page = url.pathname === '/' || url.pathname === '/index.html';
  if (!page && !CACHEABLE.test(url.pathname)) return;  // only the app's own files: no one-off pages or uploads
  // Keyed by path, not the full URL: the cache is per content hash already, so ?v=… or ?room=… copies only add up.
  const key = page ? '/' : url.origin + url.pathname;
  e.respondWith((async () => {
    // A page load gives up on a slow network after 3.5 s and opens the saved copy; a big game file gets all the time it needs.
    const navigate = e.request.mode === 'navigate';
    const ctrl = navigate && typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
    try {
      const res = await fetch(e.request, ctrl ? { signal: ctrl.signal } : undefined);
      if (timer) clearTimeout(timer);
      if (res.ok) {
        try {
          const cache = await caches.open(CACHE);
          await cache.put(key, res.clone());
        } catch {} // Cache storage being unavailable must not break an online page.
      }
      return res;
    } catch {
      if (timer) clearTimeout(timer);
      try {
        const cache = await caches.open(CACHE);
        return (await cache.match(key)) || Response.error();
      } catch {
        return Response.error();
      }
    }
  })());
});
