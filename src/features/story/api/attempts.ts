import { request } from '../../../shared/api/http';
import { isSavedAttempt } from '../schemas/attempt';
import { decodeHighlight } from '../schemas/highlight';
import type { Receipt, StoryAttempt, StoryEntry } from '../types';
import { attemptPath, challengePath } from './paths';

export async function startStory(entry: StoryEntry) {
  if ('resumeToken' in entry) {
    const saved = await resumeStory(entry.resumeToken);
    if (!saved) throw new Error('This saved duel has expired.');
    return saved;
  }
  if ('challengeCode' in entry) return request<StoryAttempt>(challengePath(entry.challengeCode) + '/attempts', undefined, {});
  if ('archive' in entry) {
    const { seasonId, chapterId, token } = entry.archive;
    return request<StoryAttempt>('/story/collection/' + encodeURIComponent(seasonId) + '/' + encodeURIComponent(chapterId) + '/attempts', token, {});
  }
  return request<StoryAttempt>('/story/attempts', entry.token, {
    season_id: entry.seasonId, character_id: entry.character.id, adaptive: entry.adaptive, chapter_id: entry.chapterId, route: entry.route,
  });
}

export async function resumeStory(token: string) {
  const saved = await request<unknown>('/story/attempts/resume', token);
  if (saved === null || isSavedAttempt(saved)) return saved;
  throw new Error('Could not read the saved story duel.');
}

export const storyReceipt = (attempt: StoryAttempt, token: string) =>
  request<Receipt>(attemptPath(attempt) + '/result', token, { attempt_token: attempt.access_token });

export const loadHighlight = async (id: string, token: string) =>
  decodeHighlight(await request<unknown>('/story/attempts/' + encodeURIComponent(id) + '/highlight', token));
