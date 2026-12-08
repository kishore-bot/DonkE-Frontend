import type { CloverMark } from '../../shared/ui/CloverIcon';

export type GuideStep = {
  id: string;
  /** CSS selector of the control to spotlight. None: a closing card in the centre. */
  target?: string;
  icon: CloverMark;
  title: string;
  body: string;
};

/** The first-visit tour of the home screen. Steps whose control is missing are skipped. */
export const HOME_GUIDE: readonly GuideStep[] = [
  {
    id: 'story', target: '.realm-story-link', icon: 'book', title: 'Begin the story',
    body: 'Follow Asta and Yuno through the Clover Kingdom. Every chapter tells a story, then you duel.',
  },
  {
    id: 'bots', target: '.realm-bots', icon: 'spade', title: 'Practice against bots',
    body: 'The quickest way to learn. Choose seats and difficulty, then play. No account needed.',
  },
  {
    id: 'rules', target: '.realm-rules', icon: 'cards', title: 'Learn the four rules',
    body: 'Open with the Ace of Spades, follow suit, Strike when you can’t, and empty your hand to escape.',
  },
  {
    id: 'online', target: '.realm-online', icon: 'blades', title: 'Play with friends',
    body: 'Sign in with Google for ranked and private tables, friend invites and voice chat.',
  },
  {
    id: 'tabs', target: '.realm-nav', icon: 'clover', title: 'Find your way around',
    body: 'Coach reviews your games, Progress keeps coins and rewards, Friends holds chats and invites, Profile has themes.',
  },
  {
    id: 'ready', icon: 'crown', title: 'Ready, Magic Knight?',
    body: 'Start with a practice match. You can take this tour again from How to Play.',
  },
];
