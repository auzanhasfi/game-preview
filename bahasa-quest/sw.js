/* Bahasa Quest service worker — naikkan VERSI setiap kali fail berubah */
const VERSI = 'bahasa-quest-20261206-v2-rbt';
const FAIL = [
  './',
  './index.html',
  './styles.css',
  './icons.js',
  './art.js',
  './data.js',
  './sound.js',
  './storage.js',
  './app.js',
  './manifest.webmanifest',
  './icons/ikon.svg',
  './icons/ikon-192.png',
  './icons/ikon-512.png',
  './icons/ikon-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSI).then((c) => c.addAll(FAIL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bahasa") && k !== VERSI).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res && res.ok && (e.request.url.startsWith(self.location.origin) || e.request.url.includes('fonts.g'))) {
          const clone = res.clone();
          caches.open(VERSI).then((ca) => ca.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
