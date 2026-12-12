import { useEffect, useRef, useState } from 'react';

/**
 * A centred "Your turn" or "<Name>'s turn" card that appears once each time the
 * turn settles on a new seat, then fades. It is hidden from assistive tech: the
 * heading above already announces the turn. Sound and vibration come from
 * useTableCues, so they are not repeated here.
 */
export function TurnBanner({ turn, settled, label, own }: { turn?: number | null; settled: boolean; label: string; own: boolean }) {
  const last = useRef<number | null | undefined>(undefined);
  const count = useRef(0);
  const [shown, setShown] = useState<{ id: number; label: string; own: boolean }>();
  useEffect(() => {
    if (!settled || turn == null || last.current === turn) return;
    last.current = turn;
    setShown({ id: ++count.current, label, own });
  }, [turn, settled, label, own]);
  const id = shown?.id;
  useEffect(() => {
    if (id === undefined) return;
    const timer = window.setTimeout(() => setShown(undefined), 1500);
    return () => window.clearTimeout(timer);
  }, [id]);
  if (!shown) return null;
  return <div className="turn-banner" aria-hidden="true" data-own={shown.own}><span key={shown.id}>{shown.label}</span></div>;
}
