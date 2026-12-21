// Tampilkan yang tersimpan dulu agar cepat, lalu perbarui di belakang (versi baru tampil pada pembukaan berikutnya).
// NAIKKAN nomor versi di bawah setiap kali Anda mengunggah index.html baru.
const NAMA = 'ikdh-v12';
const AWAL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(NAMA)
    .then(c => Promise.all(AWAL.map(u => c.add(u).catch(() => {}))))
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(k => Promise.all(k.filter(x => x !== NAMA).map(x => caches.delete(x))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAMA).then(async c => {
    const ada = await c.match(r, { ignoreSearch: true });
    const baru = fetch(r)
      .then(j => { if (j.status === 200) c.put(r, j.clone()); return j; }) // 206 (sebagian) tidak disimpan
      .catch(() => ada);
    e.waitUntil(baru.then(() => {}, () => {}));
    const hasil = ada || await baru;
    if (hasil) return hasil;
    // Offline pada kunjungan pertama: pakai halaman utama bila ada
    if (r.mode === 'navigate') {
      const beranda = await c.match('index.html');
      if (beranda) return beranda;
    }
    return Response.error();
  }));
});
