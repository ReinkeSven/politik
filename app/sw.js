// Service Worker: hält die App offline verfügbar. Bei jeder Änderung an App-Dateien VERSION erhöhen.
const VERSION = '1.1.0';
const CACHE = `rathaus-${VERSION}`;
const CORE = ['./', './index.html', './css/styles.css', './js/app.js', './js/model.js', './js/content.js', './js/exercises.js', './js/figures.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('rathaus-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Netz zuerst, Cache als Rückfall: Updates kommen sofort an, offline läuft es trotzdem.
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    } catch {
      return (await cache.match(request, { ignoreSearch: true })) || cache.match('./index.html');
    }
  })());
});
