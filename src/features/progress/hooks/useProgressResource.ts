import { useCallback, useEffect, useState } from 'react';

type Result<T> = { token: string; version: number; revision?: string; data?: T; error?: string };

/** Ignore responses superseded by a refresh or a change of player. */
export function useProgressResource<T>(token: string | undefined, load: (token: string) => Promise<T>, revision?: string,
  options?: { retainData?: boolean }) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T>>();
  useEffect(() => {
    if (!token) return;
    let current = true;
    load(token).then(data => {
      if (current) setResult({ token, version, revision, data });
    }).catch(failure => {
      if (current) setResult({ token, version, revision, error: failure instanceof Error ? failure.message : 'Request failed.' });
    });
    return () => { current = false; };
  }, [token, load, version, revision]);

  const previous = result?.token === token && result?.revision === revision ? result : undefined;
  const current = previous?.version === version ? previous : undefined;
  const refreshing = Boolean(token && previous && !current);
  const refresh = useCallback(() => setVersion(previous => previous + 1), []);
  const data = current ? current.data : options?.retainData ? previous?.data : undefined;
  return { data, error: current?.error, refresh, refreshing };
}
