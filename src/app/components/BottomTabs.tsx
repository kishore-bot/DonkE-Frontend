import { useEffect, useState, type CSSProperties } from 'react';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { CloverIcon, type CloverMark } from '../../shared/ui/CloverIcon';
import { TABS, type Screen } from '../navigation';
import { warm, type Warmable } from '../prefetch';

const warms: Partial<Record<Screen, Warmable>> = { coach: 'tabs', progress: 'tabs', friends: 'tabs', profile: 'profile', home: 'setup' };

const icons = { home: 'clover', coach: 'book', progress: 'crest', friends: 'friends', profile: 'character' } satisfies Record<string, CloverMark>;

/** Scroll distance in one direction before the dock changes size, so small jitters do nothing. */
const SCROLL_SLACK = 24;

/**
 * True while the player scrolls down a screen, false once they scroll back up
 * or reach the top. Scroll events do not bubble, so one capturing listener
 * hears every scroll region; positions are kept per element in a WeakMap.
 */
function useScrollingDown(screen: Screen) {
  const [down, setDown] = useState(false);
  useEffect(() => {
    setDown(false);
    const anchors = new WeakMap<EventTarget, number>();
    const onScroll = (event: Event) => {
      const target = event.target;
      const element = target instanceof Element ? target : document.scrollingElement;
      if (!element || !target) return;
      const top = element.scrollTop;
      const anchor = anchors.get(target) ?? top;
      if (top <= 8) { anchors.set(target, top); setDown(false); return; }
      if (top - anchor > SCROLL_SLACK) { anchors.set(target, top); setDown(true); }
      else if (anchor - top > SCROLL_SLACK) { anchors.set(target, top); setDown(false); }
      else if (!anchors.has(target)) anchors.set(target, top);
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, [screen]);
  return down;
}

export function BottomTabs({ screen, onSelect }: {
  screen: Screen; onSelect: (screen: Screen) => void;
}) {
  const activeIndex = TABS.findIndex(tab => tab.id === screen);
  const compact = useScrollingDown(screen);
  return <nav className="realm-nav" aria-label="Main navigation" data-compact={compact}
    style={{ '--nav-active-index': activeIndex, '--nav-item-count': TABS.length } as CSSProperties}>
    {TABS.map(tab => <ExpressivePressable key={tab.id} className="realm-nav-item" feedback="tap"
      label={tab.label} onPress={() => onSelect(tab.id)} onIntent={() => { const target = warms[tab.id]; if (target) warm(target); }} current={screen === tab.id ? 'page' : undefined}>
      <CloverIcon name={icons[tab.id]} /><span className="realm-nav-label">{tab.label}</span>
    </ExpressivePressable>)}
  </nav>;
}
