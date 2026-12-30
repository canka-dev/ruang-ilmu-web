// Cache version must be increased whenever the deployed app shell changes.
const CACHE = 'ruang-ilmu-web-1c-v6';
const CACHE_PREFIX = 'ruang-ilmu-web-';

const CORE = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './quran.js',
  './assets/quran/index.json',
  './manifest.webmanifest',
  './assets/icons/icon.svg',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/home-verses.json',
  './assets/abs/latin.md',
  './assets/abs/both.md',
  './assets/abs/arab.md',
  './assets/abs/indo.md'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Network-first: when online, always try the current GitHub Pages files.
// If offline, fall back to the last successfully cached response.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request, { cache: 'no-store' });
      if (response && response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;

      if (request.mode === 'navigate') {
        const fallback = await caches.match('./index.html');
        if (fallback) return fallback;
      }

      return new Response('Konten tidak tersedia saat offline.', {
        status: 503,
        statusText: 'Offline'
      });
    }
  })());
});
