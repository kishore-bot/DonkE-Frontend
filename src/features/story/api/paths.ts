import type { StoryAttempt } from '../types';

export const challengePath = (code: string) => '/story/challenges/' + encodeURIComponent(code);
export const seasonPath = (seasonId: string) => '/seasons/' + encodeURIComponent(seasonId) + '/me';
export const attemptPath = (attempt: StoryAttempt) => '/story/attempts/' + encodeURIComponent(attempt.game_id);
