// Deixa o app abrir sem internet. Os dados das metas ficam por conta do Firestore.

const PREFIX = 'my-goals-';
const CACHE = `${PREFIX}v1`;
const FILES = [
  './', 'styles.css', 'app.js', 'goals.js', 'store.js', 'cloud.js', 'config.js',
  'manifest.webmanifest', 'icons/icon-192.png',
  'vendor/firebase/firebase-app.js', 'vendor/firebase/firebase-auth.js', 'vendor/firebase/firebase-firestore.js',
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Rede primeiro, para uma versão nova aparecer logo; a cópia salva só entra sem conexão.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const ours = url.href.startsWith(self.registration.scope);
  if (e.request.method !== 'GET' || !(ours || FONT_HOSTS.includes(url.hostname))) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(e.request);
      if (response.ok || response.type === 'opaque') e.waitUntil(cache.put(e.request, response.clone()));
      return response;
    } catch (error) {
      const saved = await cache.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
      if (saved) return saved;
      throw error;
    }
  })());
});
