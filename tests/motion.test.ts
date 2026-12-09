import { afterEach, expect, test } from 'bun:test';
import { navDirection } from '../src/app/hooks/useScreen';
import { MIN_RECLAIM_MS } from '../src/features/progress/components/DailyLogin';
import { ApiError, request, REQUEST_TIMEOUT_MS } from '../src/shared/api/http';

const realFetch = globalThis.fetch;
const realTimeout = AbortSignal.timeout;
afterEach(() => {
  globalThis.fetch = realFetch;
  AbortSignal.timeout = realTimeout;
});

test('screens slide forward into tasks and deeper tabs, and back toward Play', () => {
  expect(navDirection('home', 'progress')).toBe('forward');
  expect(navDirection('profile', 'coach')).toBe('back');
  expect(navDirection('home', 'practice_setup')).toBe('forward');
  expect(navDirection('table', 'home')).toBe('back');
  expect(navDirection('table', 'result')).toBe('none');
  expect(navDirection('home', 'home')).toBe('none');
});

test('a request that hears nothing fails with a timeout instead of staying busy', async () => {
  let timeoutAsked = 0;
  AbortSignal.timeout = (ms: number) => {
    timeoutAsked = ms;
    const controller = new AbortController();
    controller.abort(new DOMException('The operation timed out.', 'TimeoutError'));
    return controller.signal;
  };
  globalThis.fetch = ((_: unknown, init?: RequestInit) => new Promise((_resolve, reject) => {
    if (init?.signal?.aborted) reject(init.signal.reason);
  })) as typeof fetch;
  const failure = await request('/store/x/buy', 'token', {}).catch((error: unknown) => error);
  expect(timeoutAsked).toBe(REQUEST_TIMEOUT_MS);
  expect(failure).toBeInstanceOf(ApiError);
  expect((failure as ApiError).code).toBe('timeout');
  expect((failure as ApiError).status).toBe(0);
});

test('the next daily login claim waits at least a minute', () => {
  expect(MIN_RECLAIM_MS).toBeGreaterThanOrEqual(60_000);
});
