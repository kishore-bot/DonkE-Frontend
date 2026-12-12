// Runs public/service-worker.js in an isolated context with a fake cache store and a scripted network.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../../public/service-worker.js', import.meta.url), 'utf8');

type Waiting = Promise<unknown>;
type WorkerEvent = { request?: Request; data?: unknown; respondWith?: (response: Promise<Response>) => void; waitUntil?: (work: Waiting) => void };
type Handler = (event: WorkerEvent) => void;

export type Build = { version: string; shell: string[]; extras: string[] };

/** A minimal Cache Storage: entries are keyed by URL, listed oldest first like the real one. */
export class FakeCaches {
  readonly stores = new Map<string, Map<string, Response>>();
  private open_(name: string) {
    if (!this.stores.has(name)) this.stores.set(name, new Map());
    return this.stores.get(name)!;
  }
  private key(input: RequestInfo | URL, ignoreSearch = false) {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    if (ignoreSearch) url.search = '';
    return url.href;
  }
  async open(name: string) {
    const entries = this.open_(name);
    const fetcher = this.fetcher;
    return {
      match: async (input: RequestInfo | URL, options?: { ignoreSearch?: boolean }) => this.find(entries, input, options)?.clone(),
      put: async (input: RequestInfo | URL, response: Response) => { entries.set(this.key(input), response.clone()); },
      add: async (input: RequestInfo | URL) => {
        const response = await fetcher(input);
        if (!response.ok) throw new TypeError('bad response');
        entries.set(this.key(input), response);
      },
      addAll: async (inputs: RequestInfo[]) => {
        const done = await Promise.all(inputs.map(input => fetcher(input)));
        if (done.some(response => !response.ok)) throw new TypeError('bad response');
        done.forEach((response, index) => entries.set(this.key(inputs[index]!), response));
      },
      keys: async () => [...entries.keys()].map(url => new Request(url)),
      delete: async (input: RequestInfo | URL) => entries.delete(this.key(input)),
    };
  }
  private find(entries: Map<string, Response>, input: RequestInfo | URL, options?: { ignoreSearch?: boolean }) {
    const wanted = this.key(input, options?.ignoreSearch);
    for (const [url, response] of entries) if ((options?.ignoreSearch ? this.key(url, true) : url) === wanted) return response;
    return undefined;
  }
  async match(input: RequestInfo | URL) {
    for (const entries of this.stores.values()) { const hit = this.find(entries, input); if (hit) return hit.clone(); }
    return undefined;
  }
  async keys() { return [...this.stores.keys()]; }
  async delete(name: string) { return this.stores.delete(name); }
  fetcher: (input: RequestInfo | URL) => Promise<Response> = async () => new Response('', { status: 404 });
  names() { return [...this.stores.keys()].sort(); }
  paths(name: string) { return [...(this.stores.get(name)?.keys() ?? [])].map(url => new URL(url).pathname); }
}

export type Net = (request: Request) => Response | Promise<Response>;

export function startWorker(options: {
  scope?: string; build?: Partial<Build>; network?: Net; connection?: { effectiveType?: string; saveData?: boolean };
  caches?: FakeCaches;
} = {}) {
  const origin = 'https://play.example.com';
  const scope = options.scope ?? '/';
  const build: Build = { version: 'v1', shell: [''], extras: [], ...options.build };
  const handlers = new Map<string, Handler>();
  const caches = options.caches ?? new FakeCaches();
  const requests: Request[] = [];
  const network = options.network ?? (() => new Response('', { status: 404 }));
  const send = async (input: RequestInfo | URL) => {
    const request = input instanceof Request ? input : new Request(input);
    requests.push(request);
    const response = await network(request);
    // A same-origin fetch gives type "basic". Constructed responses default to "default".
    Object.defineProperty(response, 'type', { value: 'basic' });
    return response;
  };
  caches.fetcher = send;
  const state = { skipped: false, claimed: false };
  const code = source.replace(/const BUILD = \{[^\n]*\}; \/\/ build-manifest/, 'const BUILD = ' + JSON.stringify(build) + ';');
  runInNewContext(code, {
    URL, Request, Response, Promise, Set, Map, Math, Number, RegExp, Boolean, Array, ArrayBuffer, String, TypeError, Object,
    // Waiting out the three-second navigation limit would only slow the tests.
    setTimeout: (callback: () => void, ms: number) => setTimeout(callback, ms >= 3000 ? 0 : ms),
    clearTimeout,
    caches, fetch: send,
    self: {
      location: { origin, href: origin + scope + 'service-worker.js' },
      navigator: { connection: options.connection },
      clients: { claim: async () => { state.claimed = true; } },
      skipWaiting: async () => { state.skipped = true; },
      addEventListener(name: string, handler: Handler) { handlers.set(name, handler); },
    },
  });

  /** Fires an event and waits for what the worker passed to waitUntil. */
  async function emit(name: string, event: WorkerEvent = {}) {
    const work: Waiting[] = [];
    event.waitUntil = promise => { work.push(promise); };
    handlers.get(name)!(event);
    await Promise.all(work);
  }

  /** Asks the worker for a file the way the page would. Resolves `undefined` when the worker leaves it alone. */
  async function get(path: string, init: { mode?: RequestMode; headers?: Record<string, string>; method?: string } = {}) {
    const request = new Request(origin + path, { method: init.method, headers: init.headers });
    if (init.mode === 'navigate') Object.defineProperty(request, 'mode', { value: 'navigate' });
    let answer: Promise<Response> | undefined;
    const work: Waiting[] = [];
    handlers.get('fetch')!({ request, respondWith: promise => { answer = promise; }, waitUntil: promise => { work.push(promise); } });
    const response = answer && await answer;
    // A page request left waiting on a dead network never settles; do not wait for it.
    await Promise.race([Promise.all(work), new Promise(resolve => setTimeout(resolve, 25))]);
    return response;
  }

  return { origin, caches, requests, state, emit, get, build };
}
