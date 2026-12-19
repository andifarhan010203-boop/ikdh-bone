// tampilkan yang tersimpan dulu agar cepat, lalu perbarui di belakang (versi baru tampil pada pembukaan berikutnya)
const NAMA = 'ikdh-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== NAMA).map(x => caches.delete(x)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAMA).then(async c => {
    const ada = await c.match(r, { ignoreSearch: true });
    const baru = fetch(r).then(j => { if (j.ok) c.put(r, j.clone()); return j; }).catch(() => ada);
    e.waitUntil(baru.catch(() => {}));
    return ada || baru;
  }));
});
