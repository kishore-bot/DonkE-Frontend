import { useMemo } from 'react';
import type { TurnClock } from '../components/TurnRing';

/** The countdown for the turn that ends at `deadline` (server ms). One object per turn, so the ring never restarts on a re-render. */
export function useTurnClock(deadline: number | null | undefined, active: boolean, clockOffset = 0): TurnClock | undefined {
  return useMemo(() => {
    if (!deadline || !active) return undefined;
    const total = deadline - (Date.now() + clockOffset);
    return total > 500 ? { total, elapsed: 0, key: deadline } : undefined;
    // The offset drifts a little as it is re-estimated; a new turn is a new deadline.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deadline, active]);
}
