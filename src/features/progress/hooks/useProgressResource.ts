import { useCallback, useEffect, useState } from 'react';

type Result<T> = { token: string; version: number; revision?: string; data?: T; error?: string };

/** Ignore responses superseded by a refresh or a change of player. */
export function useProgressResource<T>(token: string | undefined, load: (token: string) => Promise<T>, revision?: string) {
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

  const current = result?.token === token && result?.version === version && result.revision === revision ? result : undefined;
  const refresh = useCallback(() => setVersion(previous => previous + 1), []);
  return { data: current?.data, error: current?.error, refresh };
}
