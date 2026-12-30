const CACHE = 'memory-lab-playglass4';
const FILES = ["assets/ui/pause-circle-light.webp", "assets/ui/play-circle-light.webp", "assets/ui/pause-circle-dark.webp", "assets/ui/play-circle-dark.webp", "assets/ui/pause-button-dark.webp", "assets/ui/pause-button-light.webp", "assets/ui/play-button-dark.webp", "assets/ui/play-button-light.webp", "lessons/en/memory.json", "js/resume.js", "js/lang.js", "js/i18n.js", "lessons/en/mutability.json", "assets/mentors/helena_explain_light.webp", "assets/mentors/helena_idle_light.webp", "assets/mentors/helena_note_light.webp", "assets/mentors/helena_think_light.webp", "assets/mentors/helena_write_a_light.webp", "assets/mentors/helena_write_b_light.webp", "assets/mentors/jay_explain_light.webp", "assets/mentors/jay_idle_light.webp", "assets/mentors/jay_note_light.webp", "assets/mentors/jay_think_light.webp", "assets/mentors/jay_write_a_light.webp", "assets/mentors/jay_write_b_light.webp", "js/exercises.js", "css/exercises.css", "js/views/memory.js", "lessons/mutability.json", "js/poses.js", "css/mentor-poses.css", "assets/mentors/helena_explain.webp", "assets/mentors/helena_idle.webp", "assets/mentors/helena_note.webp", "assets/mentors/helena_think.webp", "assets/mentors/helena_write_a.webp", "assets/mentors/helena_write_b.webp", "assets/mentors/jay_explain.webp", "assets/mentors/jay_idle.webp", "assets/mentors/jay_note.webp", "assets/mentors/jay_think.webp", "assets/mentors/jay_write_a.webp", "assets/mentors/jay_write_b.webp", "lesson.html", "js/loader.js", "lessons/index.json", "lessons/memory.json", "css/mobile.css", "./", "css/style-1.css", "js/script-1.js", "js/script-2.js", "icons/icon-192.png", "icons/icon-512.png", "manifest.webmanifest", "js/pwa.js", "index.html"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith('memory-lab-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// сначала сеть, без сети берём из кэша
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
