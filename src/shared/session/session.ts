import { ApiError, request, setTokenRenewer } from '../api/http';

export type Tokens = { access_token: string; refresh_token: string };
export type StoredSession<P extends { id: string }> = Tokens & { player: P };

const KEY = 'donke.session';
const LOCK = 'donke.session.refresh';

function read<P extends { id: string }>(): StoredSession<P> | undefined {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (typeof value !== 'object' || value === null) return undefined;
    const session = value as StoredSession<P>;
    return typeof session.access_token === 'string' && typeof session.refresh_token === 'string'
      && typeof session.player?.id === 'string' ? session : undefined;
  } catch { return undefined; }
}

function write<P extends { id: string }>(session?: StoredSession<P>) {
  if (session) localStorage.setItem(KEY, JSON.stringify(session));
  else localStorage.removeItem(KEY);
}

/** The session saved by this or another tab, so a reload keeps the player signed in. */
export const savedSession = read;

/** Runs `task` while no other tab of this origin is refreshing. */
function exclusive<T>(task: () => Promise<T>): Promise<T> {
  return navigator.locks ? navigator.locks.request(LOCK, task) as Promise<T> : task();
}

let inflight: Promise<string | undefined> | undefined;

/**
 * Saves the session and lets `request` renew its access token after a 401.
 * One refresh runs at a time across tabs, and each replacement is saved before
 * the next refresh starts, as the backend requires. A rejected refresh signs out.
 * Returns a cleanup for React effects.
 */
export function bindSession<P extends { id: string }>(
  session: StoredSession<P> | undefined,
  update: (session?: StoredSession<P>) => void,
): () => void {
  write(session);
  if (!session) { setTokenRenewer(undefined); return () => {}; }
  const player = session.player;
  setTokenRenewer(stale => inflight ??= exclusive(async () => {
    // Another tab, or an earlier refresh here, may already have replaced the token.
    const latest = read<P>();
    if (!latest || latest.player.id !== player.id) { update(latest); return undefined; }
    if (latest.access_token !== stale) { update(latest); return latest.access_token; }
    try {
      const tokens = await request<Tokens>('/auth/refresh', undefined, { refresh_token: latest.refresh_token });
      const next = { ...latest, access_token: tokens.access_token, refresh_token: tokens.refresh_token };
      write(next);
      update(next);
      return next.access_token;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) { write(undefined); update(undefined); }
      return undefined;
    }
  }).finally(() => { inflight = undefined; }));
  return () => setTokenRenewer(undefined);
}

/** Follows sign-in, refresh and sign-out from other tabs. */
export function followOtherTabs<P extends { id: string }>(update: (session?: StoredSession<P>) => void) {
  const listener = (event: StorageEvent) => { if (event.key === KEY || event.key === null) update(read<P>()); };
  addEventListener('storage', listener);
  return () => removeEventListener('storage', listener);
}
