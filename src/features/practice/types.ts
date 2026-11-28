import type { Update } from '../../domain/match';

export type Practice = Update & { game_id: string; access_token: string };
export type Difficulty = 'easy' | 'medium' | 'hard';
