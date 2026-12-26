const CACHE_NAME = 'pallapatti-one-clay-v15-u46';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './buses.json',
  './extra-services.json',
  './p1-search-index.json',
  './manifest.webmanifest',
  './sound.js',
  './user-only-patch.css',
  './user-only-patch.js',
  './logo.png',
  './logo-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Skip cross-origin API calls (Google Apps Script, OneSignal CDN)
  if (url.origin !== self.location.origin) return;
  // Never intercept OneSignal service worker files
  if (url.pathname.indexOf('OneSignalSDK') !== -1) return;

  // NEVER cache version.json so auto-update checks always hit the live server
  if (url.pathname.endsWith('/version.json') || url.pathname === '/version.json') {
    event.respondWith(fetch(req.url, { cache: 'no-store' }));
    return;
  }

  // Revalidate HTML, JS, CSS, JSON against GitHub Pages ETag safely using req.url
  // (Passing req directly when req.mode === 'navigate' throws TypeError in Chrome!)
  const isCodeOrDoc =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    /\.(?:html|js|css|json|webmanifest)$/i.test(url.pathname);

  const fetchPromise = isCodeOrDoc
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    : fetch(req);

  event.respondWith(
    fetchPromise
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html', { ignoreSearch: true }))
      )
  );
});
