import type { Card, Move, Update } from '../../../domain/match';
import { request } from '../../../shared/api/http';
import type { Difficulty, Practice } from '../types';

import type { CampaignDuel } from '../../story/types';

export const createPractice = (seats: number, level: Difficulty, token?: string, duel?: CampaignDuel) =>
  request<Practice>('/practice', token, { seats, level, ...(token && duel && { arc: { hero: duel.heroId, chapter: duel.chapterId } }) });
export const play = (session: Practice, move: Move) =>
  request<Update>('/practice/' + session.game_id + '/plays', session.access_token, move);
export const snapshot = (session: Practice) =>
  request<Update>('/practice/' + session.game_id, session.access_token);
export const hint = (session: Practice) =>
  request<{ best: Card | null }>('/practice/' + session.game_id + '/hint', session.access_token);
/** Ends a match the player left, so its slot is free at once. */
export const leavePractice = (session: Practice) =>
  request<void>('/practice/' + session.game_id, session.access_token, undefined, 'DELETE');
