export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

type Renewer = (stale: string) => Promise<string | undefined>;
let renewer: Renewer | undefined;

/** Lets `request` replace an expired access token once and retry. See shared/session. */
export function setTokenRenewer(next?: Renewer) { renewer = next; }

/**
 * A request that hears nothing for this long fails instead of leaving its
 * screen busy forever. It is longer than the slowest call (AI coaching and
 * the 9 s voice long-poll).
 */
export const REQUEST_TIMEOUT_MS = 30_000;

async function send(path: string, token: string | undefined, body: object | undefined, method: string) {
  const headers = new Headers();
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (body) headers.set('Content-Type', 'application/json');
  try {
    return await fetch('/api/v1' + path, {
      method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (failure) {
    throw plainFailure(failure);
  }
}

/** True for the failures a retry can fix: no connection, or no answer in time. */
export const isConnectionError = (failure: unknown) =>
  failure instanceof ApiError && (failure.code === 'network' || failure.code === 'timeout');

/** Turns the browser's raw fetch failure ("Failed to fetch") into words a player can act on. */
export function plainFailure(failure: unknown): unknown {
  if (failure instanceof DOMException && failure.name === 'TimeoutError') {
    return new ApiError('The server took too long to answer. Check your connection and try again.', 0, 'timeout');
  }
  // fetch() rejects with a TypeError when the request never reached a server.
  if (failure instanceof TypeError) {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    return new ApiError(offline
      ? 'You are offline. Reconnect and we will try again.'
      : 'We could not reach DonKE. Check your connection and try again.', 0, 'network');
  }
  return failure;
}

export async function requestResponse(path: string, token?: string, body?: object, method = body ? "POST" : "GET"): Promise<Response> {
  let response = await send(path, token, body, method);
  // A 401 means the server rejected the request before acting on it, so one retry is safe.
  if (response.status === 401 && token && renewer) {
    const fresh = await renewer(token);
    if (fresh) response = await send(path, fresh, body, method);
  }
  return response;
}

export async function request<T>(path: string, token?: string, body?: object, method = body ? "POST" : "GET"): Promise<T> {
  const response = await requestResponse(path, token, body, method);
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const detail = payload?.error?.message ?? payload?.detail;
    throw new ApiError(
      typeof detail === 'string' ? detail : 'Request failed (' + response.status + ')',
      response.status, payload?.error?.code,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}


export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isDateString = (value: unknown): value is string =>
  typeof value === 'string' && Number.isFinite(Date.parse(value));

export const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
