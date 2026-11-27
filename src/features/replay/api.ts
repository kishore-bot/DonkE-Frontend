import type { MatchEvent } from '../../domain/match';
import { request } from '../../shared/http';

type Replay = { events: { sequence: number; events: MatchEvent[] }[] };
export type MatchAnalysis = {
  decisions: number;
  accuracy: number;
  mistakes: { move: number; played: string; best: string; played_rate: number; best_rate: number }[];
  tips: { move: number; text: string }[];
};

export async function archivedEvents(gameId: string, token: string) {
  const replay = await request<Replay>('/games/' + encodeURIComponent(gameId) + '/replay', token);
  return replay.events.flatMap(batch => batch.events);
}

export function matchAnalysis(gameId: string, token: string) {
  return request<MatchAnalysis>('/games/' + encodeURIComponent(gameId) + '/analysis', token);
}
