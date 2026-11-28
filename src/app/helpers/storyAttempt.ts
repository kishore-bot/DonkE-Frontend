import type { Practice } from '../../features/practice/types';
import type { StoryAttempt } from '../../features/story/types';

/** The current session when it is a story duel rather than plain practice. */
export const asStoryAttempt = (session: Practice | StoryAttempt | undefined) =>
  session && 'rival' in session ? session : undefined;
