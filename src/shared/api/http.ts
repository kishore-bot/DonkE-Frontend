export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

type Renewer = (stale: string) => Promise<string | undefined>;
let renewer: Renewer | undefined;

/** Lets `request` replace an expired access token once and retry. See shared/session. */
export function setTokenRenewer(next?: Renewer) { renewer = next; }

function send(path: string, token: string | undefined, body: object | undefined, method: string, signal?: AbortSignal) {
  const headers = new Headers();
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (body) headers.set('Content-Type', 'application/json');
  return fetch('/api/v1' + path, { method, headers, body: body ? JSON.stringify(body) : undefined, signal });
}

export async function requestResponse(path: string, token?: string, body?: object, method = body ? "POST" : "GET", signal?: AbortSignal): Promise<Response> {
  let response = await send(path, token, body, method, signal);
  // A 401 means the server rejected the request before acting on it, so one retry is safe.
  if (response.status === 401 && token && renewer) {
    const fresh = await renewer(token);
    if (fresh) response = await send(path, fresh, body, method, signal);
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
