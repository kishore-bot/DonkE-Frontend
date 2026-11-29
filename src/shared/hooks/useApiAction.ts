import { useRef, useState } from 'react';
import { ApiError } from '../api/http';

export function useApiAction() {
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState<string>();
  async function run(work: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    setErrorCode(undefined);
    try { await work(); }
    catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Please try again.');
      if (failure instanceof ApiError) setErrorCode(failure.code);
    }
    finally { inFlight.current = false; setBusy(false); }
  }
  return { run, busy, error, errorCode };
}
