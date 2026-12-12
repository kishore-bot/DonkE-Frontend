import { useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

import { dragHum, playSound } from '../../../shared/audio/sfx';
import { cue } from '../../../shared/feedback/cues';
import { haptic } from '../../../shared/feedback/haptics';
import { launchFrom } from '../helpers/cardFlight';
import { playsOnRelease, overTable, startsDrag, tiltFor, type Point } from '../helpers/dragPlay';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const tableBox = () => document.querySelector('.arena-trick-zone')?.getBoundingClientRect();

/** Cards already dealt, per table, so a remounted hand does not deal again. */
const dealt = { id: '', keys: new Set<string>() };
function shouldDeal(id: string | undefined, key: string) {
  if (!id) return false;
  if (dealt.id !== id) { dealt.id = id; dealt.keys = new Set(); }
  if (dealt.keys.has(key)) return false;
  dealt.keys.add(key);
  return true;
}

type Drag = { id: number; start: Point; trail: Point[]; ghost?: HTMLElement; box: DOMRect; pointer: string; over: boolean };

/**
 * Wraps a card in the hand so it can be dragged to the table. While held, a
 * copy of the card follows the finger (lifted, tilted, with a shadow) above
 * everything, so the hand's own scrolling never clips it. Letting go over the
 * table, or with a quick upward flick, plays it; anywhere else springs it
 * back. A card that cannot be played shakes and snaps back. The copy is moved
 * with transforms only, and no React state changes while dragging.
 *
 * Enter on the focused card plays it for keyboard users. Sideways strokes
 * still scroll the hand, and a tap still reaches the card's own button.
 */
export function SwipeCard({ onSwipe, blocked = false, inert = false, index = 0, cardKey, dealId, children }: {
  /** Plays the card. When missing, a drag shakes and snaps back (see `blocked`). */
  onSwipe?: () => void;
  /** The card cannot be played now: dragging it answers with a shake. */
  blocked?: boolean;
  /** No dragging at all, for example while the hand is being arranged. */
  inert?: boolean;
  index?: number;
  cardKey: string;
  /** Identifies this deal. The hand flies in from the deck once per card per deal. */
  dealId?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const drag = useRef<Drag | undefined>(undefined);
  const suppressClick = useRef(false);
  const active = !inert && (Boolean(onSwipe) || blocked);

  // Dealing: the card flies in from the middle of the table, one after another.
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !shouldDeal(dealId, cardKey) || reduced() || typeof element.animate !== 'function') return;
    const deck = tableBox();
    const box = element.getBoundingClientRect();
    if (!deck || box.width === 0) return;
    const dx = deck.left + deck.width / 2 - (box.left + box.width / 2);
    const dy = deck.top + deck.height / 2 - (box.top + box.height / 2);
    element.animate([
      { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(-12deg) scale(.5)` },
      { opacity: 1, transform: 'none' },
    ], { duration: 420, delay: Math.min(index, 12) * 45, easing: 'cubic-bezier(.2, .9, .3, 1.08)', fill: 'backwards' });
    // A soft deal sound on every third card, so a fan of twelve is not a wall of noise.
    if (index % 3 === 0) window.setTimeout(() => playSound('deal'), Math.min(index, 12) * 45);
  }, [dealId, cardKey, index]);

  useEffect(() => () => dragHum(false), []);

  const place = (held: Drag, x: number, y: number) => {
    const dx = x - held.start.x;
    const dy = y - held.start.y;
    held.ghost!.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${tiltFor(dx)}deg) scale(1.1)`;
  };

  function lift(held: Drag, element: HTMLSpanElement) {
    const face = element.querySelector<HTMLElement>('.face');
    if (!face) return;
    const ghost = face.cloneNode(true) as HTMLElement;
    const box = face.getBoundingClientRect();
    ghost.classList.add('drag-ghost');
    ghost.removeAttribute('role');
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' });
    ghost.style.setProperty('--card-width', box.width + 'px');
    document.body.append(ghost);
    held.ghost = ghost;
    held.box = box;
    element.dataset.held = '';
    element.setPointerCapture?.(held.id);
    haptic('select');
    cue('lift');
    dragHum(true);
  }

  function release(element: HTMLSpanElement, held: Drag) {
    dragHum(false);
    delete element.dataset.held;
    document.querySelector('.arena-trick-zone')?.removeAttribute('data-drop');
    const ghost = held.ghost;
    if (!ghost) return;
    const current = ghost.getBoundingClientRect();
    const rest = () => ghost.remove();
    // Springs home: from where it is now to where it started.
    const home = (shake: boolean) => {
      const from = ghost.style.transform || 'none';
      if (typeof ghost.animate !== 'function') return rest();
      const x = current.left - held.box.left;
      const y = current.top - held.box.top;
      const wobble = [-10, 9, -6, 4, 0].map(step => ({ transform: `translate3d(${x + step}px, ${y}px, 0) rotate(${step / 2}deg) scale(1.04)` }));
      const frames: Keyframe[] = [{ transform: from }, ...(shake && !reduced() ? wobble : []), { transform: 'none' }];
      const run = ghost.animate(frames, { duration: shake && !reduced() ? 420 : 240, easing: 'cubic-bezier(.2, .9, .3, 1.1)', fill: 'forwards' });
      run.addEventListener('finish', rest);
      run.addEventListener('cancel', rest);
    };
    const play = Boolean(onSwipe) && held.trail.length > 0 && playsOnRelease({
      end: held.trail.at(-1) ?? held.start, start: held.start, trail: held.trail, table: tableBox(),
    });
    if (play && onSwipe) {
      // The flight to the table starts from where the card was let go.
      launchFrom(cardKey, current, ghost);
      ghost.style.transform = ghost.style.transform.replace(/scale\([^)]*\)/, 'scale(1)');
      cue('play-card');
      onSwipe();
      return;
    }
    if (blocked || !onSwipe) {
      if (held.trail.length > 1) { cue('invalid'); }
      home(true);
    } else home(false);
  }

  function begin(event: PointerEvent<HTMLSpanElement>) {
    suppressClick.current = false;
    if (!active) return;
    drag.current = {
      id: event.pointerId, pointer: event.pointerType, over: false, box: new DOMRect(),
      start: { x: event.clientX, y: event.clientY, t: event.timeStamp }, trail: [],
    };
  }

  function follow(event: PointerEvent<HTMLSpanElement>) {
    const held = drag.current;
    if (!held || held.id !== event.pointerId) return;
    const point = { x: event.clientX, y: event.clientY, t: event.timeStamp };
    if (!held.ghost) {
      const scroller = event.currentTarget.closest('.ui-scroll, .live-hand-grid');
      const scrolls = Boolean(scroller && scroller.scrollWidth > scroller.clientWidth + 2);
      if (!startsDrag({ dx: point.x - held.start.x, dy: point.y - held.start.y, pointer: held.pointer, scrolls })) return;
      lift(held, event.currentTarget);
      if (!held.ghost) { drag.current = undefined; return; }
      suppressClick.current = true;
    }
    held.trail.push(point);
    if (held.trail.length > 12) held.trail.shift();
    place(held, point.x, point.y);
    const over = Boolean(onSwipe) && overTable(point, tableBox());
    if (over !== held.over) {
      held.over = over;
      document.querySelector('.arena-trick-zone')?.toggleAttribute('data-drop', over);
      if (over) haptic('select');
    }
  }

  function end(event: PointerEvent<HTMLSpanElement>, cancelled = false) {
    const held = drag.current;
    if (!held || held.id !== event.pointerId) return;
    drag.current = undefined;
    if (!held.ghost) return;
    const point = { x: event.clientX, y: event.clientY, t: event.timeStamp };
    held.trail.push(point);
    // A system cancel never plays: with no trail the card springs home.
    release(event.currentTarget, cancelled ? { ...held, trail: [] } : held);
  }

  // Enter plays the focused card without a pointer. The native click is cancelled so it does not also select.
  function key(event: KeyboardEvent<HTMLSpanElement>) {
    if (event.key !== 'Enter' || event.repeat || inert || !(event.target instanceof HTMLButtonElement)) return;
    if (!onSwipe) return;
    event.preventDefault();
    cue('play-card');
    onSwipe();
  }

  return <span ref={root} className="swipe-card" data-swipeable={active} data-blocked={blocked || undefined}
    style={{ '--deal': index } as CSSProperties}
    onPointerDown={begin} onPointerMove={follow} onPointerUp={end} onPointerCancel={event => end(event, true)}
    onKeyDown={key}
    onClickCapture={event => {
      // The click that follows a drag must not also select the card.
      if (suppressClick.current) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }
    }}>{children}</span>;
}
