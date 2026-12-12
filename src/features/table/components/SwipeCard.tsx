import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

import { cue } from '../../../shared/feedback/cues';
import { haptic } from '../../../shared/feedback/haptics';

/** How far up a card must travel to be played, in CSS pixels. */
const PLAY_DISTANCE = 56;

/**
 * Wraps a card so that swiping it up plays it. Sideways movement still scrolls
 * the hand, and a tap still reaches the card's button. The drag writes a CSS
 * variable on the element instead of React state, so following a finger never
 * re-renders the hand: only the compositor moves the card.
 */
export function SwipeCard({ onSwipe, index = 0, children }: { onSwipe?: () => void; index?: number; children: ReactNode }) {
  const start = useRef<{ x: number; y: number; id: number } | undefined>(undefined);
  const dragged = useRef(false);
  const ready = useRef(false);

  function place(element: HTMLSpanElement, lift: number) {
    element.style.setProperty('--lift', Math.min(lift, 90) + 'px');
    element.toggleAttribute('data-dragging', lift > 0);
    const armed = lift >= PLAY_DISTANCE;
    if (armed !== ready.current) {
      ready.current = armed;
      element.dataset.ready = String(armed);
      // A tick under the finger when letting go would play the card.
      if (armed) haptic('select');
    }
  }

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
    place(event.currentTarget, Math.max(0, up));
  }

  function end(event: PointerEvent<HTMLSpanElement>, cancelled = false) {
    const from = start.current;
    start.current = undefined;
    place(event.currentTarget, 0);
    if (!cancelled && from && dragged.current && from.y - event.clientY >= PLAY_DISTANCE && onSwipe) {
      if (event.isTrusted) cue('play-card');
      onSwipe();
    }
  }

  return <span className="swipe-card" data-swipeable={Boolean(onSwipe)} data-ready="false" style={{ '--deal': index } as CSSProperties}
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
