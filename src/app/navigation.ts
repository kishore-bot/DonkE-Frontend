export type Screen =
  | 'home' | 'practice_setup' | 'table' | 'result' | 'replay' | 'live_online'
  | 'coach' | 'progress' | 'friends' | 'profile' | 'campaign' | 'challenge';

export const TABS = [
  { id: 'home', label: 'Play' },
  { id: 'coach', label: 'Coach' },
  { id: 'progress', label: 'Progress' },
  { id: 'friends', label: 'Friends' },
  { id: 'profile', label: 'Profile' },
] as const;

export const isTab = (screen: Screen) => TABS.some(tab => tab.id === screen);
