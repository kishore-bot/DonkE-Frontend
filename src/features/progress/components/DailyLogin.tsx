import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { claimDailyLogin } from '../api/progress';

/** The soonest the next claim is attempted after a successful one. */
export const MIN_RECLAIM_MS = 60_000;

type Receipt =Awaited<ReturnType<typeof claimDailyLogin>>;
type Result = { token: string; receipt?: Receipt; failed?: boolean };
const DailyLogin = createContext<{ result?: Result; retry: () => void }>({ retry() {} });

export function DailyLoginProvider({ token, children }: { token?: string; children: ReactNode }) {
  const [result, setResult] = useState<Result>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!token) return;
    const accountToken = token;
    let current = true;
    let pending = false;
    let due = 0;
    let timer: number | undefined;

    async function collect() {
      if (!current || pending || document.hidden || Date.now() < due) return;
      pending = true;
      try {
        const receipt = await claimDailyLogin(accountToken);
        if (!current) return;
        setResult({ token: accountToken, receipt });
        // A reset at or before the server time (clock skew, a stale receipt)
        // must not fire at once and claim again in a tight loop.
        const delay = Math.max(MIN_RECLAIM_MS, Date.parse(receipt.resets_at) - Date.parse(receipt.server_time));
        due = Date.now() + delay;
        window.clearTimeout(timer);
        timer = window.setTimeout(collect, delay);
      } catch {
        if (current) setResult({ token: accountToken, failed: true });
      } finally {
        pending = false;
      }
    }

    void collect();
    document.addEventListener('visibilitychange', collect);
    window.addEventListener('online', collect);
    window.addEventListener('focus', collect);
    return () => {
      current = false;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', collect);
      window.removeEventListener('online', collect);
      window.removeEventListener('focus', collect);
    };
  }, [token, attempt]);

  return <DailyLogin.Provider value={{ result: result?.token === token ? result : undefined,
    retry: () => setAttempt(value => value + 1) }}>{children}</DailyLogin.Provider>;
}

export function useLoginRewardReset() {
  return useContext(DailyLogin).result?.receipt?.resets_at;
}

export function DailyLoginStatus() {
  const { result, retry } = useContext(DailyLogin);
  if (result?.failed) return <div className="realm-notice" role="status">Daily login coins could not be confirmed.{' '}
    <button type="button" onClick={retry}>Retry daily login</button></div>;
  const receipt = result?.receipt;
  if (!receipt) return null;
  const reset = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
    .format(new Date(receipt.resets_at));
  return <p className="realm-notice" role="status">Daily login · {receipt.reward_coins} coins collected today.{' '}
    Next reward at <time dateTime={receipt.resets_at}>{reset}</time>.</p>;
}
