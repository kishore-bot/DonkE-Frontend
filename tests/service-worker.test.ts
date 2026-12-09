import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const worker = readFileSync(new URL('../public/service-worker.js', import.meta.url), 'utf8');

type FetchHandler = (event: { request: Request; respondWith: (response: Promise<Response>) => void }) => void;

test.each([
  ['/fonts/new-rocker-latin-v17.woff2', 'font/woff2'],
  ['/donke/fonts/stack-sans-notch-latin-v5.woff2', 'application/font-woff2; charset=binary'],
  ['/donke/fonts/faces-v1.css', 'text/css; charset=utf-8'],
])('only caches a valid content type at %s', async (path, mimeType) => {
  const origin = 'https://play.example.com';
  const entries = new Map<string, Response>();
  let handleFetch: FetchHandler | undefined;
  let networkRequests = 0;
  runInNewContext(worker, {
    URL,
    self: {
      location: { origin },
      addEventListener(name: string, handler: FetchHandler) {
        if (name === 'fetch') handleFetch = handler;
      },
    },
    caches: {
      async open() {
        return {
          async match(request: Request) { return entries.get(request.url)?.clone(); },
          async put(request: Request, response: Response) { entries.set(request.url, response.clone()); },
          async keys() { return []; },
        };
      },
    },
    async fetch() {
      const htmlFallback = ++networkRequests === 1;
      const response = new Response(htmlFallback ? '<html>DonKE</html>' : 'asset data', {
        headers: { 'Content-Type': htmlFallback ? 'text/html; charset=utf-8' : mimeType },
      });
      // A same-origin fetch has type basic. Constructed Responses default to type default.
      Object.defineProperty(response, 'type', { value: 'basic' });
      return response;
    },
  });

  function requestFile(): Promise<Response> {
    return new Promise((resolve, reject) => {
      if (!handleFetch) throw new Error('Fetch handler missing');
      handleFetch({ request: new Request(origin + path), respondWith: response => void response.then(resolve, reject) });
    });
  }

  expect(await (await requestFile()).text()).toBe('<html>DonKE</html>');
  expect(entries.size).toBe(0);
  expect(await (await requestFile()).text()).toBe('asset data');
  expect(entries.size).toBe(1);
  expect(await (await requestFile()).text()).toBe('asset data');
  expect(networkRequests).toBe(2);
});
