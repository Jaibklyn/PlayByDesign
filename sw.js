// Bump this when files change (see README)
const CACHE_VERSION = 'pbd-v22';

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
  './assets/images/genwiz-home-400.jpg',
  './assets/images/genwiz-shop-400.jpg',
  './assets/images/genwiz-customization-400.jpg',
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
  './assets/images/illustration-3-gamification.svg',
  './assets/video/genwiz-core-loop.mp4',
  './assets/video/genwiz-core-loop-poster.jpg',
  './assets/video/genwiz-core-loop.vtt',
  './assets/audio/genwiz-feedback-sounds.m4a'
];

// builds a 206 Partial Content response from a cached file
async function rangeFromCache(request) {
  const cached = await caches.match(request.url, { ignoreSearch: true });
  if (!cached) return Response.error();
  const blob = await cached.blob();
  const match = /bytes=(\d*)-(\d*)/.exec(request.headers.get('range') || '');
  const start = match && match[1] ? Number(match[1]) : 0;
  const end = match && match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  const part = blob.slice(start, end + 1);
  return new Response(part, {
    status: 206,
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
      'Content-Length': String(part.size),
      'Accept-Ranges': 'bytes'
    }
  });
}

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

  // Video and audio stream from the network. Offline, they come from the saved copy
  // as a byte range (even when the browser didn't ask for one) so they can still seek.
  const isMedia = request.destination === 'video' || request.destination === 'audio' || /\.(mp4|m4a)$/.test(url.pathname);
  if (isMedia || request.headers.has('range')) {
    event.respondWith(fetch(request).catch(() => rangeFromCache(request)));
    return;
  }

  // Network first so edits show up right away. If offline, use the saved copy.
  event.respondWith(
    // no-cache = always check the server for a newer version
    fetch(request.mode === 'navigate' ? request : new Request(request, { cache: 'no-cache' }))
      .then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          const key = request.mode === 'navigate' ? './index.html' : request;
          caches.open(CACHE_VERSION).then((cache) => cache.put(key, copy));
        }
        return response;
      })
      .catch(() => caches.match(request.mode === 'navigate' ? './index.html' : request))
  );
});
