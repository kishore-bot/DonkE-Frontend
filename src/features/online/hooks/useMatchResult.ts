import { useEffect, useState } from 'react';
import { matchResult } from '../api/results';
import type { MatchResult } from '../types';

/** Polls a finished match for its settled receipt a bounded number of times. */
export function useMatchResult(id: string, token: string) {
  const [result, setResult] = useState<MatchResult>();
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    let remaining = 8;

    async function check() {
      try {
        const next = await matchResult(id, token);
        if (cancelled) return;
        setResult(next);
        if (next.status !== 'settled' && --remaining > 0) {
          timer = window.setTimeout(() => void check(), 750);
          return;
        }
      } catch (failure) {
        if (cancelled) return;
        setError(failure instanceof Error ? failure.message : 'Could not load the result.');
      }
      if (!cancelled) setWaiting(false);
    }

    void check();
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [id, token, attempt]);

  function retry() {
    setError('');
    setWaiting(true);
    setAttempt(value => value + 1);
  }

  return { result, error, waiting, retry };
}
