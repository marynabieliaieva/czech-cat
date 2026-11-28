// Network-first: always try fresh files, fall back to cache when offline.
const C = 'czech-cat-v11';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'data.js', 'data-2.js', 'data-3.js', 'img/cat-1.jpg', 'img/cat-2.jpg', 'img/cat-3.jpg', 'img/cat-4.jpg', 'img/cat-5.jpg', 'img/cat-6.jpg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
