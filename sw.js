const CACHE_NAME = 'varonexa-shell-v2';
const APP_SHELL = ['./', './index.html', './manifest.json', './varonexa-icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const url of APP_SHELL) { try { await cache.add(new Request(url, {cache:'reload'})); } catch (_) {} }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('varonexa-shell-') && k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try { const fresh = await fetch(req); const cache = await caches.open(CACHE_NAME); cache.put('./index.html', fresh.clone()); return fresh; }
      catch (_) { return (await caches.match('./index.html')) || (await caches.match('./')); }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(req);
    const network = fetch(req).then(res => { if (res && res.ok) caches.open(CACHE_NAME).then(c => c.put(req, res.clone())); return res; }).catch(() => null);
    return cached || await network || Response.error();
  })());
});
