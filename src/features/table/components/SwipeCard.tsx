import { useRef, useState, type PointerEvent, type ReactNode } from 'react';

import { playTouchSound } from '../../../shared/audio/touchSound';

/** How far up a card must travel to be played, in CSS pixels. */
const PLAY_DISTANCE = 56;

/**
 * Wraps a card so that swiping it up plays it. Sideways movement still scrolls
 * the hand, and a tap still reaches the card's button.
 */
export function SwipeCard({ onSwipe, children }: { onSwipe?: () => void; children: ReactNode }) {
  const start = useRef<{ x: number; y: number; id: number } | undefined>(undefined);
  const dragged = useRef(false);
  const [lift, setLift] = useState(0);

  function begin(event: PointerEvent<HTMLSpanElement>) {
    dragged.current = false;
    if (onSwipe) start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function follow(event: PointerEvent<HTMLSpanElement>) {
    const from = start.current;
    if (!from || from.id !== event.pointerId) return;
    const up = from.y - event.clientY;
    if (!dragged.current && (up < 10 || up <= Math.abs(event.clientX - from.x))) return;
    if (!dragged.current) {
      dragged.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    setLift(Math.max(0, up));
  }

  function end(event: PointerEvent<HTMLSpanElement>, cancelled = false) {
    const from = start.current;
    start.current = undefined;
    setLift(0);
    if (!cancelled && from && dragged.current && from.y - event.clientY >= PLAY_DISTANCE && onSwipe) {
      if (event.isTrusted) playTouchSound('play-card');
      onSwipe();
    }
  }

  return <span className="swipe-card" data-swipeable={Boolean(onSwipe)} data-ready={lift >= PLAY_DISTANCE}
    style={lift ? { transform: 'translateY(-' + Math.min(lift, 90) + 'px)' } : undefined}
    onPointerDown={begin} onPointerMove={follow} onPointerUp={end} onPointerCancel={event => end(event, true)}
    onClickCapture={event => {
      // The click that follows a drag must not also select the card.
      if (dragged.current) {
        event.preventDefault();
        event.stopPropagation();
        dragged.current = false;
      }
    }}>{children}</span>;
}
