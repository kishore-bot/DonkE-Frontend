import { afterEach, expect, test } from 'bun:test';
import { ApiError, isConnectionError, plainFailure, request } from '../src/shared/api/http';
import { isLightConnection } from '../src/shared/helpers/network';
import { mediaWatchdog, watchdogHandlers } from '../src/shared/helpers/mediaWatchdog';
import { mayPrefetch } from '../src/app/prefetch';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

test('a dropped connection becomes plain words and a retryable code, not "Failed to fetch"', async () => {
  globalThis.fetch = (async () => { throw new TypeError('Failed to fetch'); }) as unknown as typeof fetch;
  const failure = await request('/practice').catch(error => error) as ApiError;
  expect(failure).toBeInstanceOf(ApiError);
  expect(failure.message).not.toMatch(/fetch/i);
  expect(failure.message).toContain('Check your connection');
  expect(isConnectionError(failure)).toBe(true);
});

test('a request that gets no answer times out with a retryable error', () => {
  const timeout = new DOMException('The operation timed out.', 'TimeoutError');
  const failure = plainFailure(timeout) as ApiError;
  expect(failure.code).toBe('timeout');
  expect(isConnectionError(failure)).toBe(true);
});

test('a server error is not offered as a connection problem', async () => {
  globalThis.fetch = (async () => Response.json({ error: { message: 'No such table', code: 'missing' } }, { status: 404 })) as unknown as typeof fetch;
  const failure = await request('/practice/9').catch(error => error) as ApiError;
  expect(failure.message).toBe('No such table');
  expect(isConnectionError(failure)).toBe(false);
});

test.each([
  [undefined, true], [{}, true], [{ effectiveType: '4g' }, true],
  [{ effectiveType: '3g' }, false], [{ effectiveType: 'slow-2g' }, false], [{ effectiveType: '2g' }, false],
  [{ effectiveType: '4g', saveData: true }, false],
])('prefetch is allowed for %j: %p', (connection, allowed) => {
  expect(mayPrefetch(connection)).toBe(allowed);
  expect(isLightConnection(connection)).toBe(!allowed);
});

function timers() {
  const pending = new Map<number, () => void>();
  let next = 0;
  return {
    setTimeout: ((callback: () => void) => { pending.set(++next, callback); return next; }) as unknown as typeof setTimeout,
    clearTimeout: ((id: number) => { pending.delete(id); }) as unknown as typeof clearTimeout,
    fire: () => { for (const [id, callback] of [...pending]) { pending.delete(id); callback(); } },
    count: () => pending.size,
  };
}

test('a video that never starts gives up once, and one that starts is left alone', () => {
  const clock = timers();
  let failures = 0;
  const dog = mediaWatchdog(() => { failures++; }, 10_000, clock);
  const events = watchdogHandlers(dog);
  events.onLoadStart();
  events.onLoadStart(); // arming twice keeps one countdown
  expect(clock.count()).toBe(1);
  clock.fire();
  expect(failures).toBe(1);
  events.onStalled();
  clock.fire();
  expect(failures).toBe(1);

  dog.reset();
  events.onLoadStart();
  events.onCanPlay();
  expect(clock.count()).toBe(0);
  events.onWaiting(); // buffering mid-play starts the countdown again
  expect(clock.count()).toBe(1);
  events.onPlaying();
  expect(clock.count()).toBe(0);
  expect(failures).toBe(1);
});

test('an element error fails at once', () => {
  let failures = 0;
  const dog = mediaWatchdog(() => { failures++; }, 10_000, timers());
  watchdogHandlers(dog).onError();
  watchdogHandlers(dog).onError();
  expect(failures).toBe(1);
});
