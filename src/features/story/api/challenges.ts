import { request } from '../../../shared/api/http';
import type { Challenge, StoryAttempt } from '../types';
import { attemptPath, challengePath } from './paths';

export const loadChallenge = (code: string) => request<Challenge>(challengePath(code));
export const shareAttempt = (attempt: StoryAttempt) =>
  request<{ code: string }>(attemptPath(attempt) + '/share', attempt.access_token, {});
