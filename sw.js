// Bump this when files change (see README)
const CACHE_VERSION = 'pbd-v17';

// Must exist or install fails
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/main.js',
  './js/simulator.js',
  './assets/images/sim/xp.png',
  './assets/images/sim/coin.png',
  './assets/images/sim/streak.png',
  './assets/images/sim/hint.png',
  './assets/images/sim/medal.png',
  './assets/images/sim/wiz.png',
  './assets/vendor/bootstrap/bootstrap.min.css',
  './assets/vendor/bootstrap/bootstrap.bundle.min.js',
  './assets/icons/logo.svg',
  './assets/icons/favicon-32.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png'
];

// Media files; missing ones are skipped
const MEDIA_ASSETS = [
  './assets/images/genwiz-customization.jpg',
  './assets/images/genwiz-home.jpg',
  './assets/images/genwiz-shop.jpg',
  './assets/images/genwiz-quiz.jpg',
  './assets/images/genwiz-splash.jpg',
  './assets/images/genwiz-quiz-hub.jpg',
  './assets/images/genwiz-results-score.jpg',
  './assets/images/genwiz-results-rewards.jpg',
  './assets/images/genwiz-badges.jpg',
  './assets/images/genwiz-avatars.jpg',
  './assets/images/engagement-loop-diagram.svg',
  './assets/images/illustration-1-purpose.svg',
  './assets/images/illustration-2-visual-identity.svg',
  './assets/images/illustration-3-gamification.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      await Promise.allSettled(MEDIA_ASSETS.map((url) => cache.add(url)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Let video/audio stream from the network
  if (request.headers.has('range')) return;

  // Network first so edits show up right away. If offline, use the saved copy.
  event.respondWith(
    // no-cache = always check the server for a newer version
    fetch(request.mode === 'navigate' ? request : new Request(request, { cache: 'no-cache' }))
      .then((response) => {
        const isMedia = request.destination === 'video' || request.destination === 'audio';
        if (response.ok && response.type === 'basic' && !isMedia) {
          const copy = response.clone();
          const key = request.mode === 'navigate' ? './index.html' : request;
          caches.open(CACHE_VERSION).then((cache) => cache.put(key, copy));
        }
        return response;
      })
      .catch(() => caches.match(request.mode === 'navigate' ? './index.html' : request))
  );
});
