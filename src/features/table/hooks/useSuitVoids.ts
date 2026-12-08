import { useEffect, useRef, useState } from 'react';
import type { Card } from '../../../domain/match';
import type { PresentedEvent } from './useMatchEvents';

/**
 * Which suits each seat has shown it cannot follow. A strike (vettu) happens
 * when a player cannot follow the led suit, so the cutter is out of that suit.
 * Strong players track this in their heads; the table shows it for everyone.
 * O(1) per shown event; at most four suits per seat.
 */
export function useSuitVoids(current: PresentedEvent | undefined, game: string | undefined) {
  const [voids, setVoids] = useState<ReadonlyMap<number, ReadonlySet<Card['suit']>>>(new Map());
  const seen = useRef('');

  useEffect(() => { setVoids(new Map()); }, [game]);

  useEffect(() => {
    if (!current || current.event.event !== 'vettu') return;
    const key = current.sequence + ':' + current.index;
    if (seen.current === key) return;
    seen.current = key;
    const cutter = current.event.cutter;
    const led = current.cards[0]?.card.suit;
    if (cutter === undefined || !led) return;
    setVoids(previous => {
      if (previous.get(cutter)?.has(led)) return previous;
      const next = new Map(previous);
      next.set(cutter, new Set([...(previous.get(cutter) ?? []), led]));
      return next;
    });
  }, [current]);

  return voids;
}
