import { useEffect } from 'react';
import type { DailyMatchCoins } from '../schemas/wallet';

export function DailyEarnings({ daily, refresh }: { daily?: DailyMatchCoins; refresh: () => void }) {
  const reset = daily ? Date.parse(daily.resets_at) : undefined;

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === 'visible') refresh();
    }
    document.addEventListener('visibilitychange', onVisible);
    const delay = reset === undefined ? 0 : reset - Date.now();
    const timer = delay > 0 && delay <= 86_400_000 ? window.setTimeout(refresh, delay) : undefined;
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reset, refresh]);

  return <section className="panel daily-earnings" aria-labelledby="daily-earnings-title">
    <h2 id="daily-earnings-title">Match coins today</h2>
    {daily && reset !== undefined && reset > Date.now() ? <>
      <strong>{daily.earned} / {daily.limit} coins</strong>
      <progress aria-labelledby="daily-earnings-title" value={daily.earned} max={daily.limit} />
      <p>{daily.earned === daily.limit && 'Daily limit reached. '}Resets <time dateTime={daily.resets_at}>
        {new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(reset)}
      </time></p>
    </> : <><p>Daily earnings unavailable.</p><button onClick={refresh}>Retry daily earnings</button></>}
  </section>;
}
