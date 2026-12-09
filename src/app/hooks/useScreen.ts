import { useCallback, useRef, useState } from 'react';
import { TABS, type Screen } from '../navigation';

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
 * The current screen. Changing it records the direction on <html> as
 * data-nav; the arriving screen's own CSS entrance (motion.css) slides it in
 * from that side. No view transition is used: snapshotting the whole page cost
 * 50-150 ms frames per tab change on phones, and the entrance alone is
 * transform and opacity on the compositor.
 */
export function useScreen(initial: () => Screen) {
  const [screen, setScreen] = useState(initial);
  const current = useRef(screen);
  current.current = screen;
  const go = useCallback((next: Screen) => {
    document.documentElement.dataset.nav = navDirection(current.current, next);
    setScreen(next);
  }, []);
  return [screen, go] as const;
}
