const CACHE_NAME = 'pallapatti-one-user-only-v1';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './sound.js', './buses.json', './manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
