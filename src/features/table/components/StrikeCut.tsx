import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { StrikeCutState } from '../hooks/useStrikeCut';
import '../styles/stadium.css';

/**
 * The Strike's power cut. When the player strikes, a diagonal slash crosses
 * the whole screen in their colour with their character sweeping in behind it
 * and the table shaking; when someone else does, the same cut is smaller and
 * comes from their seat. Only transform, opacity and clip-path move, and a
 * reduced-motion player gets one soft flash. It lasts under a second.
 */
export function StrikeCut({ cut }: { cut?: StrikeCutState }) {
  return cut ? <CutLayers key={cut.id} cut={cut} /> : null;
}

function CutLayers({ cut }: { cut: StrikeCutState }) {
  const root = useRef<HTMLDivElement>(null);
  // A seat's cut is drawn where that seat's chip is.
  useLayoutEffect(() => {
    const node = root.current;
    if (!node || cut.own) return;
    const anchor = document.querySelector(`[data-seat-anchor="${cut.seat}"]`)?.getBoundingClientRect();
    const frame = node.getBoundingClientRect();
    if (!anchor || anchor.width === 0) return;
    node.style.setProperty('--cx', Math.round(anchor.left + anchor.width / 2 - frame.left) + 'px');
    node.style.setProperty('--cy', Math.round(anchor.top + anchor.height / 2 - frame.top) + 'px');
  }, [cut]);
  return <div ref={root} className="strike-cut" aria-hidden="true" data-variant={cut.own ? 'own' : 'seat'}
    data-received={cut.received || undefined} data-seat={cut.seat} style={{ '--tint': cut.tint } as CSSProperties}>
    <span className="cut-flash" />
    {cut.art && <span className="cut-art"><img src={cut.art} alt="" decoding="async" /></span>}
    <span className="cut-gap" />
    <span className="cut-half cut-half-a" />
    <span className="cut-half cut-half-b" />
    <span className="cut-blade" />
    {cut.own && <b className="cut-word">STRIKE!</b>}
  </div>;
}
