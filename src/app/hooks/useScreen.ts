import { useCallback, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Screen } from '../navigation';

type Transitioning = Document & { startViewTransition?: (update: () => void) => unknown };

/**
 * The current screen. Changing it cross-fades the old and new screens with the
 * View Transitions API where the browser has it, so a tap never shows a blank
 * frame between screens. Elsewhere, and with reduced motion, it switches at once.
 */
export function useScreen(initial: () => Screen) {
  const [screen, setScreen] = useState(initial);
  const go = useCallback((next: Screen) => {
    const doc = document as Transitioning;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || still || document.hidden) {
      setScreen(next);
      return;
    }
    doc.startViewTransition(() => flushSync(() => setScreen(next)));
  }, []);
  return [screen, go] as const;
}
