import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { TABS, type Screen } from '../navigation';

type Transitioning = Document & { startViewTransition?: (update: () => void) => unknown };
export type NavDirection = 'forward' | 'back' | 'none';

const tabOrder = new Map<Screen, number>(TABS.map((tab, index) => [tab.id, index]));

/**
 * Which way a move between screens goes, for the shared-axis slide. Between
 * tabs it follows the tab order; leaving a tab for a task (setup, table,
 * campaign) goes deeper; returning to a tab goes back.
 */
export function navDirection(from: Screen, to: Screen): NavDirection {
  if (from === to) return 'none';
  const a = tabOrder.get(from);
  const b = tabOrder.get(to);
  if (a !== undefined && b !== undefined) return b > a ? 'forward' : 'back';
  if (b !== undefined) return 'back';
  if (to === 'result') return 'none';
  return 'forward';
}

/**
 * The current screen. Changing it slides the screens along a shared axis with
 * the View Transitions API where the browser has it, so a tap never shows a
 * blank frame between screens. Elsewhere, and with reduced motion, it switches at once.
 */
export function useScreen(initial: () => Screen) {
  const [screen, setScreen] = useState(initial);
  const current = useRef(screen);
  current.current = screen;
  const go = useCallback((next: Screen) => {
    const doc = document as Transitioning;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || still || document.hidden) {
      setScreen(next);
      return;
    }
    document.documentElement.dataset.nav = navDirection(current.current, next);
    doc.startViewTransition(() => flushSync(() => setScreen(next)));
  }, []);
  return [screen, go] as const;
}
