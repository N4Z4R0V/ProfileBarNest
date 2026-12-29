// Po KAŻDEJ zmianie w plikach podbij numer wersji
const CACHE = 'profilebarnest-v15';
const FILES = [
  './', './index.html', './styles.css', './manifest.json',
  './js/app.js', './js/i18n.js', './js/icons.js', './js/pwa.js', './js/storage.js', './js/optimizer.js', './js/projects.js', './js/ui.js', './js/theme.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  const prefix = CACHE.replace(/v\d+$/, '');
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k.startsWith(prefix) && k !== CACHE).map((k) => caches.delete(k)))));
});

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request)).then((hit) => hit || fetch(e.request)));
});
