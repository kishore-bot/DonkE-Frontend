import { isDateString, isRecord, request } from '../../shared/http';

export type MatchAdmission = { season_title: string | null };
type Admission = MatchAdmission | null;
type Rewards = { coins: number; season_points: number; bank_coins: number; mmr_delta: number };
type Placement = 'escaped' | 'donkey' | 'forfeited' | 'holding';
export type MatchResult =
  | { status: 'pending' | 'in_progress'; admission: Admission }
  | { status: 'settled'; admission: Admission; outcome: string; placement: Placement; place: number | null; rewards: Rewards | null };

type RecentMatch = { game_id: string; finished_at: string };

const validNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value);

function validRewards(value: unknown): value is Rewards {
  return isRecord(value)
    && validNumber(value.coins) && value.coins >= 0
    && validNumber(value.season_points) && value.season_points >= 0
    && validNumber(value.bank_coins) && value.bank_coins >= 0
    && validNumber(value.mmr_delta);
}

export function decodeResult(raw: unknown): MatchResult {
  if (!isRecord(raw)) throw new Error('Could not read the match result.');
  const { status, admission } = raw;
  if (admission !== null && !(isRecord(admission)
    && (typeof admission.season_title === 'string' || admission.season_title === null))) {
    throw new Error('Could not read the match season.');
  }
  const season = admission as Admission;
  if (status === 'pending' || status === 'in_progress') return { status, admission: season };
  const { outcome, placement, place, rewards } = raw;
  if (status !== 'settled' || typeof outcome !== 'string'
    || (placement !== 'escaped' && placement !== 'donkey' && placement !== 'forfeited' && placement !== 'holding')
    || (place !== null && (!validNumber(place) || place < 1))
    || (rewards !== null && !validRewards(rewards))) {
    throw new Error('Could not read the settled match rewards.');
  }
  return { status, admission: season, outcome, placement, place, rewards };
}

export async function matchResult(id: string, token: string) {
  const result = await request<unknown>('/games/' + encodeURIComponent(id) + '/result', token);
  return decodeResult(result);
}

function isRecentMatch(raw: unknown): raw is RecentMatch {
  return isRecord(raw) && typeof raw.game_id === 'string'
    && isDateString(raw.finished_at);
}

export async function recentResults(token: string) {
  const results = await request<unknown>('/games/results/recent', token);
  if (!Array.isArray(results) || !results.every(isRecentMatch)) {
    throw new Error('Could not read recent matches.');
  }
  return results;
}
