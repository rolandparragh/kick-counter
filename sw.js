// Makes the app work with no connection. Raise VERSION whenever any file changes.
const PREFIX = 'kick-counter-', VERSION = PREFIX + 'v5';
const FILES = ['./', 'style.css', 'text.js', 'text-more.js', 'weeks.js', 'app.js', 'extras.js', 'life.js', 'memories.js', 'manifest.webmanifest',
  'img/asleep.webp', 'img/awake.webp', 'img/kick.webp', 'img/yawn.webp', 'img/night.webp', 'img/santa-asleep.webp', 'img/santa-awake.webp', 'img/birthday-month.webp', 'img/birthday-year.webp', 'img/moon.webp', 'img/basket.webp', 'img/icon-180.png', 'img/icon-192.png',
  ...'ladybird bee snail mouse chick hamster owl squirrel chinchilla hedgehog fox penguin rabbit kitten chihuahua golden koala otter lamb'.split(' ')
    .map(f => `img/size/${f}.webp`),
  ...['baloo-2-latin-700', 'baloo-2-latin-ext-700', 'nunito-latin-500', 'nunito-latin-ext-500', 'nunito-latin-800', 'nunito-latin-ext-800']
    .map(f => `fonts/${f}-normal.woff2`)];

// All files are stored together or not at all, so a half-finished update can never replace a working copy.
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    // Take over once everything is stored. The open app is already fully loaded, so it carries on; the next launch is the new version.
    .then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil((async () => {
  // Other apps can share this web address: only remove our own old copies.
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
