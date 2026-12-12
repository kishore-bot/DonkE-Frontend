/*
 * DonKE service worker. It makes the site installable, opens it fast on a
 * slow link and starts it with no connection at all.
 *
 * - App shell: the build (vite.config.ts, plugin `precache`) fills BUILD below with
 *   the page, entry script and entry styles, plus a second list
 *   of "extras" (fonts, the icon sheet, phone art, lazy screens). The shell is
 *   cached when the worker installs, in a cache named for the build, so each
 *   deploy brings a new worker (its bytes change) and drops the old shell.
 *   The extras are fetched when the page asks (`warm`), once it is idle and
 *   the link is not slow or metered.
 * - Pages: network first, but after NAVIGATION_WAIT_MS the cached page is
 *   shown, so a weak signal never leaves a blank tab. With nothing cached,
 *   a plain offline page with a Retry button appears.
 * - Files that never change under their name (hashed /assets, fonts) come
 *   from the cache first.
 * - /art refreshes in the background; /models, /videos and /audio come from
 *   the cache first. Each folder has an entry cap, oldest out first. Rename a
 *   model, video or audio file when its content changes.
 * - Game, sign-in and admin traffic (/api, /join, /admin) is never touched or cached.
 * - Everything works under a subfolder: paths are relative to the worker's own URL.
 */
const BUILD = { version: 'dev', shell: [], extras: [] }; // build-manifest

const BASE = new URL('./', self.location.href).pathname;
const SHELL = 'donke-shell-' + BUILD.version;
const ASSETS = 'donke-assets';
const MEDIA = 'donke-media';
const KEEP = [SHELL, ASSETS, MEDIA];
/** How long a page request may wait for the network before the cached page is used. */
const NAVIGATION_WAIT_MS = 3000;
/** Entries kept per folder (the hashed build files all share one cap). */
const LIMITS = { assets: 200, art: 90, models: 30, videos: 30, audio: 90 };
const PRIVATE = /^(api|join|admin)(\/|$)/;
const INDEX = BASE;

const relative = pathname => pathname.startsWith(BASE) ? pathname.slice(BASE.length) : undefined;
const here = path => new URL(BASE + path, self.location.origin).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // The page is read fresh, never from the HTTP cache, so the shell matches the deploy.
    // Hashed files may come from the HTTP cache: the page just downloaded them.
    await cache.addAll(BUILD.shell.map(path => path === '' ? new Request(here(path), { cache: 'reload' }) : here(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('donke-') && !KEEP.includes(name)) await caches.delete(name);
      // Caches from the first worker generation were named donke-v2-*.
      else if (/^donke-v\d/.test(name)) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'warm') event.waitUntil(warm());
});

const slowLink = () => {
  const connection = self.navigator?.connection;
  return Boolean(connection?.saveData) || /(^|-)(2g|3g)$/.test(connection?.effectiveType ?? '');
};

/** Fetches the extras the first visit did not need, a few at a time, skipping any already stored. */
async function warm() {
  if (slowLink()) return;
  const cache = await caches.open(SHELL);
  const queue = BUILD.extras.filter(Boolean);
  const worker = async () => {
    for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
      const request = new Request(here(path));
      try {
        if (!(await cache.match(request))) await cache.add(request);
      } catch { /* offline or missing: the next visit tries again */ }
    }
  };
  await Promise.all([worker(), worker()]);
}

const folderOf = rel => rel.startsWith('assets/') ? 'assets' : rel.split('/', 1)[0];

/** Keeps the newest entries of one folder. The cache lists entries oldest first. */
async function trim(cache, folder) {
  const limit = LIMITS[folder];
  if (!limit) return;
  const prefix = BASE + (folder === 'assets' ? 'assets/' : folder + '/');
  const mine = (await cache.keys()).filter(request => new URL(request.url).pathname.startsWith(prefix));
  for (const request of mine.slice(0, Math.max(0, mine.length - limit))) await cache.delete(request);
}

const contentType = response => response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();

/** Only whole, same-origin, successful files that are not a page standing in for a missing file. */
function storable(response, allowedTypes) {
  const type = contentType(response);
  return response.status === 200 && response.type === 'basic' && type !== 'text/html'
    && (!allowedTypes || allowedTypes.includes(type));
}

async function lookup(request) {
  return caches.match(request, { ignoreVary: true });
}

async function remember(cacheName, request, response, rel, allowedTypes) {
  if (!storable(response, allowedTypes)) return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response.clone());
  await trim(cache, folderOf(rel));
}

async function cacheFirst(request, rel, cacheName, allowedTypes) {
  const hit = await lookup(request);
  if (hit) return hit;
  const response = await fetch(request);
  await remember(cacheName, request, response, rel, allowedTypes);
  return response;
}

async function staleWhileRevalidate(event, rel, cacheName) {
  const { request } = event;
  const hit = await lookup(request);
  const fresh = fetch(request).then(async response => { await remember(cacheName, request, response, rel); return response; });
  if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
  return fresh;
}

/** The slice of a cached file that a <video> or <audio> asked for. Safari insists on getting 206s. */
async function slice(response, header) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  const body = await response.arrayBuffer();
  const size = body.byteLength;
  let start = 0;
  let end = size - 1;
  if (match && (match[1] || match[2])) {
    if (match[1] === '') start = Math.max(0, size - Number(match[2]));
    else { start = Number(match[1]); if (match[2]) end = Math.min(Number(match[2]), size - 1); }
  }
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  return new Response(body.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': response.headers.get('content-type') ?? 'application/octet-stream',
    'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
    'Content-Length': String(end - start + 1),
    'Accept-Ranges': 'bytes',
  } });
}

const storing = new Set();
/** A video's first play is a partial request, which cannot be stored. Fetch the whole file once, quietly. */
async function storeWhole(request, rel) {
  const key = request.url;
  if (storing.has(key) || slowLink()) return;
  storing.add(key);
  try {
    const whole = await fetch(new Request(request.url));
    await remember(MEDIA, new Request(request.url), whole, rel);
  } catch { /* the player already has what it asked for */ } finally { storing.delete(key); }
}

async function media(event, rel) {
  const { request } = event;
  const range = request.headers.get('range');
  const hit = await lookup(new Request(request.url));
  if (hit) return range ? slice(hit, range) : hit;
  if (!range) return cacheFirst(request, rel, MEDIA);
  event.waitUntil(storeWhole(request, rel));
  return fetch(request);
}

const offlinePage = () => new Response(
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>DonKE is offline</title><body style="margin:0;display:grid;place-content:center;min-height:100vh;gap:14px;'
  + 'padding:24px;background:#120f1c;color:#f3ecff;font-family:system-ui,sans-serif;text-align:center">'
  + '<h1 style="margin:0">You are offline</h1><p style="margin:0;color:#cfc6dc">DonKE has not been saved on this device yet. '
  + 'Connect once and it will start without a signal next time.</p>'
  + '<button onclick="location.reload()" style="min-height:44px;border-radius:999px;border:1px solid #e2c8f8;'
  + 'background:#292034;color:#f8f1fc;font:inherit;font-weight:700;padding:0 22px">Retry</button>',
  { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

async function navigate(event) {
  const { request } = event;
  const shell = await caches.open(SHELL);
  const fresh = fetch(request).then(async response => {
    if (response.ok && response.type === 'basic' && contentType(response) === 'text/html') await shell.put(here(''), response.clone());
    return response;
  });
  const timer = new Promise(resolve => setTimeout(() => resolve(undefined), NAVIGATION_WAIT_MS));
  try {
    const response = await Promise.race([fresh, timer]);
    if (response?.ok) return response;
  } catch { /* offline: use the saved page */ }
  const saved = await shell.match(here(''), { ignoreSearch: true });
  if (saved) { event.waitUntil(fresh.catch(() => {})); return saved; }
  try { return await fresh; } catch { return offlinePage(); }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const rel = relative(url.pathname);
  if (rel === undefined || PRIVATE.test(rel)) return;
  if (request.mode === 'navigate') { event.respondWith(navigate(event)); return; }
  if (rel.startsWith('assets/')) { event.respondWith(cacheFirst(request, rel, ASSETS)); return; }
  if (/^fonts\/[^/]+\.woff2$/.test(rel)) {
    event.respondWith(cacheFirst(request, rel, ASSETS, ['font/woff2', 'application/font-woff2']));
    return;
  }
  if (/^(videos|audio)\//.test(rel)) { event.respondWith(media(event, rel)); return; }
  if (rel.startsWith('models/')) { event.respondWith(cacheFirst(request, rel, MEDIA)); return; }
  if (/^art\/.+\.(webp|png|svg|jpg|avif)$/.test(rel)) { event.respondWith(staleWhileRevalidate(event, rel, MEDIA)); return; }
  if (/^icons\/[^/]+\.(webp|png|svg)$/.test(rel) || rel === 'manifest.webmanifest' || rel === 'sample-match.json') {
    event.respondWith(staleWhileRevalidate(event, rel, ASSETS));
  }
});
