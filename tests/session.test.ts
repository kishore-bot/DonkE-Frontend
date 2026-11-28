import { afterEach, beforeEach, expect, test } from 'bun:test';
import { request } from '../src/shared/api/http';
import { bindSession, savedSession, type StoredSession } from '../src/shared/session/session';

type Player = { id: string };
const store = new Map<string, string>();
const realFetch = globalThis.fetch;
let calls: { path: string; auth: string | null; body: unknown }[] = [];
let unbind = () => {};

beforeEach(() => {
  store.clear();
  calls = [];
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  });
});

afterEach(() => { unbind(); globalThis.fetch = realFetch; });

function serve(refresh: () => Response) {
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    const path = url.replace('/api/v1', '');
    const auth = new Headers(init.headers).get('Authorization');
    calls.push({ path, auth, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (path === '/auth/refresh') return refresh();
    return auth === 'Bearer fresh' ? Response.json({ ok: true }) : Response.json({ error: { code: 'invalid_session', message: 'Sign in' } }, { status: 401 });
  }) as typeof fetch;
}

const session: StoredSession<Player> = { access_token: 'stale', refresh_token: 'r1', player: { id: 'p' } };

test('an expired access token is refreshed once, saved, and the request retried', async () => {
  serve(() => Response.json({ access_token: 'fresh', refresh_token: 'r2' }));
  const updates: (StoredSession<Player> | undefined)[] = [];
  unbind = bindSession(session, next => updates.push(next));
  const [first, second] = await Promise.all([request('/auth/me', 'stale'), request('/rooms', 'stale')]);
  expect(first).toEqual({ ok: true });
  expect(second).toEqual({ ok: true });
  expect(calls.filter(call => call.path === '/auth/refresh')).toEqual([{ path: '/auth/refresh', auth: null, body: { refresh_token: 'r1' } }]);
  expect(savedSession<Player>()).toEqual({ ...session, access_token: 'fresh', refresh_token: 'r2' });
  expect(updates.at(-1)?.access_token).toBe('fresh');
});

test('a token already replaced by another tab is reused without refreshing', async () => {
  serve(() => { throw new Error('must not refresh'); });
  unbind = bindSession(session, () => {});
  store.set('donke.session', JSON.stringify({ ...session, access_token: 'fresh', refresh_token: 'r2' }));
  expect(await request('/auth/me', 'stale')).toEqual({ ok: true });
});

test('a rejected refresh signs out and surfaces the original 401', async () => {
  serve(() => Response.json({ error: { code: 'invalid_session', message: 'Sign in' } }, { status: 401 }));
  const updates: (StoredSession<Player> | undefined)[] = [];
  unbind = bindSession(session, next => updates.push(next));
  await expect(request('/auth/me', 'stale')).rejects.toMatchObject({ status: 401 });
  expect(savedSession()).toBeUndefined();
  expect(updates).toEqual([undefined]);
});
