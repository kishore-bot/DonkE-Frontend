/*
 * DonKE service worker. It makes the site installable and opens it fast:
 * - hashed build files and versioned display fonts come from the cache first;
 * - art and icons are served from the cache and refreshed in the background;
 * - pages try the network first and fall back to the last page seen, so a
 *   launch with no signal still shows the app and its offline message.
 * Game, sign-in and admin traffic (/api, /join, /admin) is never touched or cached.
 */
const VERSION = 'donke-v2';
const PAGES = VERSION + '-pages';
const ASSETS = VERSION + '-assets';
const MAX_ASSETS = 160;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('donke-v') && name !== PAGES && name !== ASSETS) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

const PRIVATE = /^\/(api|join|admin)(\/|$)/;

async function trim(cache) {
  const keys = await cache.keys();
  for (const request of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) await cache.delete(request);
}

async function cacheFirst(request, allowedTypes) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  const contentType = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (response.ok && response.type === 'basic' && (!allowedTypes || allowedTypes.includes(contentType))) {
    await cache.put(request, response.clone());
    void trim(cache);
  }
  return response;
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(event.request);
  const fresh = fetch(event.request).then(async response => {
    if (response.ok && response.type === 'basic') await cache.put(event.request, response.clone());
    return response;
  });
  if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
  return fresh;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put('/', response.clone());
    return response;
  } catch (failure) {
    const hit = await cache.match('/');
    if (hit) return hit;
    throw failure;
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || PRIVATE.test(url.pathname)) return;
  if (/\/fonts\/[^/]+\.woff2$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request, ['font/woff2', 'application/font-woff2']));
    return;
  }
  if (/\/fonts\/faces-v\d+\.css$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request, ['text/css']));
    return;
  }
  if (request.mode === 'navigate') { event.respondWith(networkFirstPage(request)); return; }
  if (url.pathname.startsWith('/assets/')) { event.respondWith(cacheFirst(request)); return; }
  if (/^\/(art|icons)\/[^/]+\.(webp|png|svg)$/.test(url.pathname)) event.respondWith(staleWhileRevalidate(event));
});
