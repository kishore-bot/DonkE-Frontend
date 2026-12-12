import { useCallback, useEffect, useState } from 'react';
import { loadFinals } from '../api/finals';
import type { Finals } from '../types';

/** Standings move as tables finish. */
const REFRESH_MS = 60_000;

/**
 * The finals of one season, reloaded every minute and when the page is shown
 * again. `finals` is undefined until known and null when the season has none.
 * A failed reload keeps what was last read. Without a season or token nothing
 * is requested.
 */
export function useFinals(seasonId?: string, token?: string) {
  const [result, setResult] = useState<{ seasonId: string; finals?: Finals | null; failed: boolean }>();
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion(previous => previous + 1), []);

  useEffect(() => {
    if (!seasonId || !token) return;
    let live = true;
    loadFinals(seasonId, token).then(
      finals => { if (live) setResult({ seasonId, finals, failed: false }); },
      () => {
        if (live) setResult(previous => ({ seasonId, finals: previous?.seasonId === seasonId ? previous.finals : undefined, failed: true }));
      },
    );
    return () => { live = false; };
  }, [seasonId, token, version]);

  // A season without finals is not asked about again.
  const none = result?.seasonId === seasonId && result?.finals === null;
  useEffect(() => {
    if (!seasonId || !token || none) return;
    const again = () => { if (!document.hidden) refresh(); };
    const timer = window.setInterval(again, REFRESH_MS);
    document.addEventListener('visibilitychange', again);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', again);
    };
  }, [seasonId, token, none, refresh]);

  const current = token && result?.seasonId === seasonId ? result : undefined;
  return { finals: current?.finals, failed: Boolean(current?.failed), refresh };
}
