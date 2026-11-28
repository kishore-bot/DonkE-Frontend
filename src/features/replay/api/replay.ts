import type { MatchEvent } from '../../../domain/match';
import { request } from '../../../shared/api/http';
import type { MatchAnalysis } from '../types';

type Replay = { events: { sequence: number; events: MatchEvent[] }[] };

export async function archivedEvents(gameId: string, token: string) {
  const replay = await request<Replay>('/games/' + encodeURIComponent(gameId) + '/replay', token);
  return replay.events.flatMap(batch => batch.events);
}

export function matchAnalysis(gameId: string, token: string) {
  return request<MatchAnalysis>('/games/' + encodeURIComponent(gameId) + '/analysis', token);
}
