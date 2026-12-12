import type { CSSProperties } from 'react';

/** How long a turn lasts and how much of it has gone, in ms. */
export type TurnClock = { total: number; elapsed: number; key: number };

/**
 * A ring that empties clockwise as the turn runs out. Two half-discs rotate
 * over a lit ring (transform only, no per-second renders): the right half
 * covers the first half of the time and the left half the rest. A negative
 * delay starts it part-way after a reconnect. Remount with a new `key` per turn.
 */
export function TurnRing({ clock }: { clock: TurnClock }) {
  const half = clock.total / 2;
  const style = (start: number) => ({ '--half': half + 'ms', '--at': start - clock.elapsed + 'ms' }) as CSSProperties;
  return <span className="turn-ring" aria-hidden="true">
    <i className="turn-half turn-right" style={style(0)}><b /></i>
    <i className="turn-half turn-left" style={style(half)}><b /></i>
  </span>;
}
