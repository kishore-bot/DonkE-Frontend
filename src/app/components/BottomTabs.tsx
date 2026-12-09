import type { CSSProperties } from 'react';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { CloverIcon, type CloverMark } from '../../shared/ui/CloverIcon';
import { TABS, type Screen } from '../navigation';

const icons = { home: 'clover', coach: 'book', progress: 'crest', friends: 'friends', profile: 'character' } satisfies Record<string, CloverMark>;

export function BottomTabs({ screen, onSelect }: {
  screen: Screen; onSelect: (screen: Screen) => void;
}) {
  const activeIndex = TABS.findIndex(tab => tab.id === screen);
  return <nav className="realm-nav" aria-label="Main navigation"
    style={{ '--nav-active-index': activeIndex, '--nav-item-count': TABS.length } as CSSProperties}>
    {TABS.map(tab => <ExpressivePressable key={tab.id} className="realm-nav-item" feedback="tap"
      label={tab.label} onPress={() => onSelect(tab.id)} current={screen === tab.id ? 'page' : undefined}>
      <CloverIcon name={icons[tab.id]} /><span className="realm-nav-label">{tab.label}</span>
    </ExpressivePressable>)}
  </nav>;
}
