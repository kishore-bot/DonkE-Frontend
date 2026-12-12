import { describe, expect, test } from 'bun:test';
import { FakeCaches, startWorker } from './support/serviceWorker';

const page = (text = '<html>DonKE</html>') => new Response(text, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
const file = (body: string, type: string) => new Response(body, { headers: { 'Content-Type': type } });
const pathOf = (request: Request) => new URL(request.url).pathname;

test.each([
  ['/', '/fonts/new-rocker-latin-v17.woff2', 'font/woff2'],
  ['/donke/', '/donke/fonts/stack-sans-notch-latin-v5.woff2', 'application/font-woff2; charset=binary'],
])('only caches a valid content type at %s %s', async (scope, path, mimeType) => {
  let served = 0;
  const worker = startWorker({ scope, network: () => (++served === 1 ? page() : file('asset data', mimeType)) });
  // The first answer is a page standing in for the missing file: pass it on, never store it.
  expect(await (await worker.get(path))!.text()).toBe('<html>DonKE</html>');
  expect(worker.caches.names()).toEqual([]);
  expect(await (await worker.get(path))!.text()).toBe('asset data');
  expect(await (await worker.get(path))!.text()).toBe('asset data');
  expect(served).toBe(2);
});

describe('install and update', () => {
  const build = { version: 'abc', shell: ['', 'assets/index-1.js', 'assets/index-1.css'], extras: ['art/clover-icons.webp', 'assets/Table-1.js'] };

  test('stores the shell at install, the page read past the HTTP cache', async () => {
    const worker = startWorker({ build, network: () => file('x', 'text/plain') });
    await worker.emit('install');
    expect(worker.caches.names()).toEqual(['donke-shell-abc']);
    expect(worker.caches.paths('donke-shell-abc')).toEqual(['/', '/assets/index-1.js', '/assets/index-1.css']);
    expect(worker.requests.find(request => pathOf(request) === '/')!.cache).toBe('reload');
    expect(worker.state.skipped).toBe(true);
  });

  test('a failed shell download fails the install, so the old worker keeps running', async () => {
    const worker = startWorker({ build, network: request => pathOf(request).endsWith('.css') ? new Response('', { status: 500 }) : file('x', 'text/plain') });
    await expect(worker.emit('install')).rejects.toThrow();
    expect(worker.state.skipped).toBe(false);
  });

  test('a new deploy takes over: old shells and first-generation caches go, art and assets stay', async () => {
    const caches = new FakeCaches();
    for (const name of ['donke-shell-old', 'donke-v2-pages', 'donke-v2-assets', 'donke-assets', 'donke-media', 'other-site']) await caches.open(name);
    const worker = startWorker({ build, caches });
    await worker.emit('activate');
    expect(caches.names()).toEqual(['donke-assets', 'donke-media', 'other-site']);
    expect(worker.state.claimed).toBe(true);
  });

  test('warm stores the extras once, and not at all on a slow or metered link', async () => {
    const fast = startWorker({ build, network: () => file('x', 'text/plain') });
    await fast.emit('message', { data: { type: 'warm' } });
    expect(fast.caches.paths('donke-shell-abc')).toEqual(['/art/clover-icons.webp', '/assets/Table-1.js']);
    const before = fast.requests.length;
    await fast.emit('message', { data: { type: 'warm' } });
    expect(fast.requests.length).toBe(before);
    for (const connection of [{ effectiveType: '3g' }, { saveData: true }]) {
      const slow = startWorker({ build, connection, network: () => file('x', 'text/plain') });
      await slow.emit('message', { data: { type: 'warm' } });
      expect(slow.requests).toHaveLength(0);
    }
  });
});

describe('pages', () => {
  const build = { version: 'v1', shell: [''], extras: [] };
  async function installed(network: (request: Request) => Response | Promise<Response>) {
    const worker = startWorker({ build, network });
    await worker.emit('install');
    return { worker };
  }

  test('shows the network page and refreshes the saved one', async () => {
    let body = 'one';
    const { worker } = await installed(() => page(body));
    body = 'two';
    expect(await (await worker.get('/', { mode: 'navigate' }))!.text()).toBe('two');
    expect(await (await worker.caches.open('donke-shell-v1')).match(worker.origin + '/').then(hit => hit!.text())).toBe('two');
  });

  test('starts with no connection from the saved page, for any address inside the app', async () => {
    let offline = false;
    const { worker } = await installed(() => { if (offline) throw new TypeError('Failed to fetch'); return page('saved'); });
    offline = true;
    expect(await (await worker.get('/?challenge=abc', { mode: 'navigate' }))!.text()).toBe('saved');
  });

  test('shows the saved page when the network does not answer within three seconds', async () => {
    let hang = false;
    const { worker } = await installed(() => hang ? new Promise<Response>(() => {}) : page('saved'));
    hang = true;
    expect(await (await worker.get('/', { mode: 'navigate' }))!.text()).toBe('saved');
  });

  test('uses the saved page when the server fails', async () => {
    let status = 200;
    const { worker } = await installed(() => new Response('saved', { status, headers: { 'Content-Type': 'text/html' } }));
    status = 502;
    expect(await (await worker.get('/', { mode: 'navigate' }))!.text()).toBe('saved');
  });

  test('with nothing saved and no connection, shows a plain offline page with Retry', async () => {
    const worker = startWorker({ build, network: () => { throw new TypeError('Failed to fetch'); } });
    const response = (await worker.get('/', { mode: 'navigate' }))!;
    expect(response.status).toBe(503);
    expect(await response.text()).toContain('Retry');
  });
});

describe('what the worker leaves alone', () => {
  const worker = startWorker({ network: () => file('x', 'application/json') });

  test.each(['/api/v1/practice', '/api/v1/me', '/join/Ab3', '/admin', '/admin/users'])('never touches %s', async path => {
    expect(await worker.get(path)).toBeUndefined();
    expect(await worker.get(path, { mode: 'navigate' })).toBeUndefined();
  });

  test('ignores writes and other origins', async () => {
    expect(await worker.get('/art/x.webp', { method: 'POST' })).toBeUndefined();
    expect(worker.caches.names()).toEqual([]);
  });

  test('under a subfolder it ignores paths outside it and its own api', async () => {
    const sub = startWorker({ scope: '/donke/', network: () => file('x', 'application/json') });
    expect(await sub.get('/other/art/a.webp')).toBeUndefined();
    expect(await sub.get('/donke/api/v1/me')).toBeUndefined();
    expect(await sub.get('/donke/art/a.webp')).toBeDefined();
  });
});

describe('runtime caching', () => {
  test('hashed assets and models come from the cache first', async () => {
    let calls = 0;
    const worker = startWorker({ network: () => { calls++; return file('model data', 'model/gltf-binary'); } });
    for (const path of ['/assets/Table-9f3.js', '/models/crimson.glb']) {
      await worker.get(path);
      await worker.get(path);
    }
    expect(calls).toBe(2);
    expect(worker.caches.paths('donke-assets')).toEqual(['/assets/Table-9f3.js']);
    expect(worker.caches.paths('donke-media')).toEqual(['/models/crimson.glb']);
  });

  test('art shows the saved copy at once and refreshes it for next time', async () => {
    let version = 'old';
    const worker = startWorker({ network: () => file(version, 'image/webp') });
    expect(await (await worker.get('/art/clover-home.webp'))!.text()).toBe('old');
    version = 'new';
    expect(await (await worker.get('/art/clover-home.webp'))!.text()).toBe('old');
    expect(await (await worker.get('/art/clover-home.webp'))!.text()).toBe('new');
  });

  test('keeps at most thirty videos, newest last in', async () => {
    const worker = startWorker({ network: () => file('video bytes', 'video/webm') });
    for (let index = 1; index <= 32; index++) await worker.get('/videos/fight-' + index + '.webm');
    expect(worker.caches.paths('donke-media')).toEqual(Array.from({ length: 30 }, (_, i) => i + 3).map(index => '/videos/fight-' + index + '.webm'));
  });

  test('the folder limits are separate: a flood of art does not evict a video', async () => {
    const worker = startWorker({ network: request => file('x', pathOf(request).startsWith('/art') ? 'image/webp' : 'video/webm') });
    await worker.get('/videos/a.webm');
    for (let index = 0; index < 100; index++) await worker.get('/art/n' + index + '.webp');
    const paths = worker.caches.paths('donke-media');
    expect(paths).toContain('/videos/a.webm');
    expect(paths.filter(path => path.startsWith('/art/'))).toHaveLength(90);
  });

  test('a cached video answers a range request with a 206 slice', async () => {
    const worker = startWorker({ network: () => file('0123456789', 'video/webm') });
    await worker.get('/videos/a.webm');
    const part = (await worker.get('/videos/a.webm', { headers: { Range: 'bytes=2-5' } }))!;
    expect(part.status).toBe(206);
    expect(part.headers.get('Content-Range')).toBe('bytes 2-5/10');
    expect(await part.text()).toBe('2345');
    const tail = (await worker.get('/videos/a.webm', { headers: { Range: 'bytes=7-' } }))!;
    expect(await tail.text()).toBe('789');
    expect((await worker.get('/videos/a.webm', { headers: { Range: 'bytes=40-50' } }))!.status).toBe(416);
  });

  test('a first range request goes to the network, and the whole file is stored quietly afterwards', async () => {
    const worker = startWorker({ network: request => request.headers.has('range')
      ? new Response('0123', { status: 206, headers: { 'Content-Type': 'video/webm', 'Content-Range': 'bytes 0-3/10' } })
      : file('0123456789', 'video/webm') });
    const first = (await worker.get('/videos/a.webm', { headers: { Range: 'bytes=0-' } }))!;
    expect(first.status).toBe(206);
    expect(worker.caches.paths('donke-media')).toEqual(['/videos/a.webm']);
    expect((await worker.get('/videos/a.webm', { headers: { Range: 'bytes=0-1' } }))!.status).toBe(206);
  });

  test('on a slow link a video is not stored behind the player\'s back', async () => {
    const worker = startWorker({ connection: { effectiveType: '2g' }, network: () => new Response('0123', { status: 206, headers: { 'Content-Type': 'video/webm' } }) });
    await worker.get('/videos/a.webm', { headers: { Range: 'bytes=0-' } });
    expect(worker.caches.names()).toEqual([]);
  });

  test('never stores a partial or failed answer', async () => {
    const worker = startWorker({ network: request => pathOf(request).includes('missing') ? new Response('', { status: 404 })
      : new Response('part', { status: 206, headers: { 'Content-Type': 'audio/ogg' } }) });
    await worker.get('/audio/missing.ogg');
    await worker.get('/audio/partial.ogg');
    expect(worker.caches.names()).toEqual([]);
  });
});
