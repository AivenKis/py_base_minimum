const CACHE = 'memory-lab-mobile2';
const FILES = ["css/mobile.css", "./", "assets/image-1.webp", "assets/image-2.webp", "css/style-1.css", "js/script-1.js", "js/script-2.js", "icons/icon-192.png", "icons/icon-512.png", "manifest.webmanifest", "js/pwa.js", "index.html"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith('memory-lab-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// сначала сеть, без сети берём из кэша
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
