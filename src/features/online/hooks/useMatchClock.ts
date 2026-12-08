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

export const secondsLeft = (deadline: number, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));
