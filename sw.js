// The same version source is used by the page label and the service worker cache.
importScripts('./version.js');
// Each release gets an isolated app-shell cache; activation removes previous releases.
const CACHE = `ruang-ilmu-web-${RI_VERSION}`;
const CACHE_PREFIX = 'ruang-ilmu-web-';

const CORE = [
  './',
  './index.html',
  './privacy.html',
  './version.js',
  './styles.css',
  './skin-neo.css',
  './app.js',
  './quran.js',
  './share.js',
  './tafsir.js',
  './sains.js',
  './reader.js',
  './hadits.js',
  './search.js',
  './sbs.js',
  './intro.js',
  './assets/brand/splash-icon.webp',
  './assets/sbs/tasks.json',
  './assets/sbs/intro.webp',
  './assets/search/manifest.json',
  './assets/hadits/index.json',
  './assets/sains/kajian.json',
  './assets/quran/index.json',
  './assets/tafsir/groups.json',
  './assets/quran/surah-002.json',
  './assets/quran/surah-003.json',
  './assets/quran/surah-004.json',
  './manifest.webmanifest',
  './assets/icons/icon.svg',
  './assets/brand/ruang-ilmu-logo.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/home-verses.json',
  './assets/hero-mosque.jpg',
  './assets/hero-mosque-desktop.jpg',
  './assets/abs/latin.md',
  './assets/abs/both.md',
  './assets/abs/arab.md',
  './assets/abs/indo.md',
  './assets/kisah_nabi/index.json',
  './assets/kisah_nabi/nabi_adam_kisah.md',
  './assets/kisah_nabi/nabi_ayyub_kisah.md',
  './assets/kisah_nabi/nabi_daud_kisah.md',
  './assets/kisah_nabi/nabi_dzulkifli_kisah.md',
  './assets/kisah_nabi/nabi_harun_kisah.md',
  './assets/kisah_nabi/nabi_hud_kisah.md',
  './assets/kisah_nabi/nabi_ibrahim_kisah.md',
  './assets/kisah_nabi/nabi_idris_kisah.md',
  './assets/kisah_nabi/nabi_ilyas_kisah.md',
  './assets/kisah_nabi/nabi_ilyasa_kisah.md',
  './assets/kisah_nabi/nabi_isa_kisah.md',
  './assets/kisah_nabi/nabi_ishaq_kisah.md',
  './assets/kisah_nabi/nabi_ismail_kisah.md',
  './assets/kisah_nabi/nabi_luth_kisah.md',
  './assets/kisah_nabi/nabi_muhammad_kisah.md',
  './assets/kisah_nabi/nabi_musa_bagian_1.md',
  './assets/kisah_nabi/nabi_musa_bagian_2.md',
  './assets/kisah_nabi/nabi_musa_bagian_3.md',
  './assets/kisah_nabi/nabi_musa_bagian_4.md',
  './assets/kisah_nabi/nabi_nuh_kisah.md',
  './assets/kisah_nabi/nabi_shalih_kisah.md',
  './assets/kisah_nabi/nabi_sulaiman_kisah.md',
  './assets/kisah_nabi/nabi_syuaib_kisah.md',
  './assets/kisah_nabi/nabi_yahya_kisah.md',
  './assets/kisah_nabi/nabi_yaqub_kisah.md',
  './assets/kisah_nabi/nabi_yunus_kisah.md',
  './assets/kisah_nabi/nabi_yusuf_kisah.md',
  './assets/kisah_nabi/nabi_zakaria_kisah.md',
  './assets/kisah_nabi/LICENSE-AZHAR-RIVALDI.txt',
  './assets/kisah_nabi/SOURCES-AND-RIGHTS.md',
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

  // Gambar kajian: nama file mengikuti isinya, jadi aman diambil dari simpanan.
  // Cache ini tidak ikut terhapus saat versi aplikasi naik.
  if (url.pathname.includes('/assets/sains/img/')) {
    event.respondWith(caches.open('ruang-ilmu-sains-media').then(async media => {
      const saved = await media.match(request);
      if (saved) return saved;
      try {
        const response = await fetch(request);
        if (response.ok) await media.put(request, response.clone());
        return response;
      } catch (_) {
        return new Response('', { status: 503 });
      }
    }));
    return;
  }

  // Data hadits per kitab: nama file mengikuti isinya, jadi aman diambil dari simpanan.
  if (url.pathname.includes('/assets/hadits/') && !url.pathname.endsWith('/index.json')) {
    event.respondWith(caches.open('ruang-ilmu-hadits').then(async data => {
      const saved = await data.match(request);
      if (saved) return saved;
      try {
        const response = await fetch(request);
        if (response.ok) await data.put(request, response.clone()).catch(() => {});
        return response;
      } catch (_) {
        return new Response('', { status: 503 });
      }
    }));
    return;
  }

  // Al-Qur'an dan Tafsir disimpan di cache data yang tidak ikut terhapus saat versi naik.
  // ?v=hash (pencarian): simpanan lebih dulu. Tanpa ?v (pembaca): jaringan lebih dulu.
  if (/\/assets\/(quran\/surah-\d+|tafsir\/\d+)\.json$/.test(url.pathname)) {
    event.respondWith(caches.open('ruang-ilmu-data').then(async data => {
      const versioned = url.searchParams.has('v');
      const saved = versioned && await data.match(request);
      if (saved) return saved;
      try {
        const response = await fetch(request, { cache: 'no-store' });
        if (!response.ok) return response;
        if (versioned) await data.delete(request, { ignoreSearch: true });
        await data.put(request, response.clone()).catch(() => {});
        return response;
      } catch (_) {
        return await data.match(request) || await data.match(request, { ignoreSearch: true })
          || await caches.match(request, { ignoreSearch: true }) || new Response('', { status: 503 });
      }
    }));
    return;
  }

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
