// selalu ambil versi terbaru; simpanan hanya dipakai saat tidak ada sinyal
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(j => {
    if (j.ok) { const s = j.clone(); e.waitUntil(caches.open('ikdh').then(c => c.put(r, s))); }
    return j;
  }).catch(() => caches.match(r, { ignoreSearch: true })));
});
