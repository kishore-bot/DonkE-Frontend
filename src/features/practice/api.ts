import type { Card, Move, Update } from '../../domain/match';
import { request } from '../../shared/http';

export type Practice = Update & { game_id: string; access_token: string };
export type Difficulty = 'easy' | 'medium' | 'hard';

export const createPractice = (seats: number, level: Difficulty) =>
  request<Practice>('/practice', undefined, { seats, level });
export const play = (session: Practice, move: Move) =>
  request<Update>('/practice/' + session.game_id + '/plays', session.access_token, move);
export const snapshot = (session: Practice) =>
  request<Update>('/practice/' + session.game_id, session.access_token);
export const hint = (session: Practice) =>
  request<{ best: Card | null }>('/practice/' + session.game_id + '/hint', session.access_token);
