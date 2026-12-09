import { useEffect, useState } from 'react';

/**
 * The server's time, refreshed only when the shown second changes: about one
 * render per second instead of five, so the table around the clock stays idle.
 * With a `deadline`, updates line up with that countdown's second boundaries.
 */
export function useMatchClock(clockOffset = 0, ticking = true, deadline?: number | null) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!ticking) return;
    let timer: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      const local = Date.now();
      setNow(local);
      const server = local + clockOffset;
      const untilNextSecond = deadline
        ? (((deadline - server) % 1000) + 1000) % 1000
        : 1000 - (((server % 1000) + 1000) % 1000);
      timer = window.setTimeout(update, untilNextSecond + 15);
    };
    update();
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [ticking, clockOffset, deadline]);
  return Math.max(now, Date.now()) + clockOffset;
}

/**
 * Whether the server time has reached `at`. It re-renders exactly at that
 * moment, which a once-a-second clock can miss by up to a second when `at`
 * falls between its ticks.
 */
export function useReached(at: number | null | undefined, clockOffset = 0) {
  const [reachedAt, setReachedAt] = useState<number>();
  useEffect(() => {
    if (!at) return;
    const wait = at - (Date.now() + clockOffset);
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setReachedAt(at), wait + 5);
    return () => window.clearTimeout(timer);
  }, [at, clockOffset]);
  return Boolean(at && (reachedAt === at || Date.now() + clockOffset >= at));
}

export const secondsLeft =(deadline: number, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));
