export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

export async function request<T>(path: string, token?: string, body?: object, method = body ? "POST" : "GET"): Promise<T> {
  const headers = new Headers();
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (body) headers.set('Content-Type', 'application/json');
  const response = await fetch('/api/v1' + path, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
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
