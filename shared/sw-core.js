// Offline engine shared by every game. A game's sw.js sets self.GAME, then imports this.
//   self.GAME = { name: 'solitaire', files: ['./', 'game.js', ...] }
//
// Online: always use the newest files, and keep a copy.
// Offline (or on very slow Wi-Fi): use the copy.

const CACHE = `game-${self.GAME.name}`;
const SLOW_NETWORK_MS = 2500;

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.addAll(self.GAME.files.map(file => new Request(file, { cache: 'reload' })))
    )
  );
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  const fresh = fetchAndStore(request.url);
  event.waitUntil(fresh.catch(() => {}));
  event.respondWith(respond(request, fresh));
});

async function fetchAndStore(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(url, response.clone());
  }
  return response;
}

async function respond(request, fresh) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request, { ignoreSearch: true });
  if (!saved) return fresh;
  const slow = new Promise(resolve => setTimeout(resolve, SLOW_NETWORK_MS, saved));
  const newest = fresh.then(response => (response.ok ? response : saved)).catch(() => saved);
  return Promise.race([newest, slow]);
}
