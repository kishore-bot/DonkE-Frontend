import { request } from '../../../shared/api/http';
import { decodeStoryEvents } from '../schemas/events';
import type { DuelFeedback, StoryAttempt } from '../types';
import { attemptPath } from './paths';

export function explainDuel(attempt: StoryAttempt, question?: string, sequence?: number) {
  const params = new URLSearchParams();
  if (question) params.set('question', question);
  if (sequence) params.set('sequence', String(sequence));
  return request<DuelFeedback>(attemptPath(attempt) + '/coach?' + params, attempt.access_token);
}

export async function loadStoryEvents(attempt: StoryAttempt) {
  return decodeStoryEvents(await request<unknown>(attemptPath(attempt) + '/events', attempt.access_token));
}
