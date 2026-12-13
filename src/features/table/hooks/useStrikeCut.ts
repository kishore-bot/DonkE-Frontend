import { useEffect, useRef, useState } from 'react';
import type { Card } from '../../../domain/match';
import { strikeTint } from '../helpers/stage';
import type { PresentedEvent } from './useMatchEvents';

/** The power cut shown when a Strike lands. `own`: the player struck; otherwise it comes from the striker's seat. */
export type StrikeCutState = {
  id: string; seat: number; own: boolean; received: boolean; tint: string; art?: string; name?: string;
};

export const STRIKE_CUT_MS = 900;

/**
 * Starts a power cut for each Strike as it is presented. `who` names the
 * striker's character art and character id. One cut per presented event.
 */
export function useStrikeCut(current: PresentedEvent | undefined, you: number,
  who: (seat: number) => { art?: string; character?: string | null; name?: string }) {
  const [cut, setCut] = useState<StrikeCutState>();
  const shown = useRef('');
  const lookup = useRef(who);
  useEffect(() => { lookup.current = who; });
  useEffect(() => {
    if (current?.event.event !== 'vettu') return;
    const key = current.sequence + ':' + current.index;
    if (shown.current === key) return;
    shown.current = key;
    const { cutter, receiver } = current.event;
    if (cutter === undefined) return;
    const { art, character, name } = lookup.current(cutter);
    const suit: Card['suit'] | undefined = current.cards.findLast(item => item.seat === cutter)?.card.suit;
    setCut({ id: key, seat: cutter, own: cutter === you, received: receiver === you, tint: strikeTint(character, suit), art, name });
  }, [current, you]);
  const id = cut?.id;
  useEffect(() => {
    if (!id) return;
    const timer = window.setTimeout(() => setCut(undefined), STRIKE_CUT_MS + 80);
    return () => window.clearTimeout(timer);
  }, [id]);
  return cut;
}
