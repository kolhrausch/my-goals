// Runs after `expo export`. Writes a service worker that stores every exported file,
// so the home screen app opens without internet.
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const base = `${JSON.parse(readFileSync('app.json', 'utf8')).expo.experiments.baseUrl}/`;
const files = readdirSync(DIST, { recursive: true })
  .map(name => join(DIST, name))
  .filter(path => statSync(path).isFile() && !/(sw\.js|404\.html|metadata\.json|\.map)$/.test(path))
  .sort();
const hash = createHash('sha256');
for (const path of files) hash.update(path).update(readFileSync(path));
const urls = files.map(path => base + relative(DIST, path).replaceAll('\\', '/'));

writeFileSync(join(DIST, 'sw.js'), `const PREFIX = 'my-goals-app-';
const CACHE = PREFIX + '${hash.digest('hex').slice(0, 12)}';
const PAGE = '${base}index.html';
const FILES = ${JSON.stringify(urls, null, 2)};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(url => new Request(url, { cache: 'reload' })))));
});

// A new version waits until the app is closed, or until the person taps Update.
self.addEventListener('message', e => { if (e.data === 'activate') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const wanted = e.request.mode === 'navigate' ? PAGE : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(wanted)).then(saved => saved ?? fetch(e.request)));
});
`);

// GitHub Pages serves 404.html for addresses such as /my-goals/progress.
copyFileSync(join(DIST, 'index.html'), join(DIST, '404.html'));
console.log(`Service worker stores ${urls.length} files`);
