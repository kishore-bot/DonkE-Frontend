import { isDateString, isRecord } from '../../../shared/api/http';
import type { MatchAdmission, MatchResult, Placement, RecentMatch, Rewards } from '../types';

const validNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value);

function isPlacement(value: unknown): value is Placement {
  return value === 'escaped' || value === 'donkey' || value === 'forfeited' || value === 'holding';
}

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
    && (typeof admission.season_title === 'string' || admission.season_title === null)
    && (admission.finals === undefined || typeof admission.finals === 'boolean'))) {
    throw new Error('Could not read the match season.');
  }
  const season = admission as MatchAdmission | null;
  if (status === 'pending' || status === 'in_progress') return { status, admission: season };
  const { outcome, placement, place, rewards } = raw;
  if (status !== 'settled' || typeof outcome !== 'string'
    || !isPlacement(placement)
    || (place !== null && (!validNumber(place) || place < 1))
    || (rewards !== null && !validRewards(rewards))) {
    throw new Error('Could not read the settled match rewards.');
  }
  return { status, admission: season, outcome, placement, place, rewards };
}

function isRecentMatch(raw: unknown): raw is RecentMatch {
  return isRecord(raw) && typeof raw.game_id === 'string'
    && isDateString(raw.finished_at)
    && (raw.mode == null || raw.mode === 'classic' || raw.mode === 'ranked')
    && (raw.placement == null || isPlacement(raw.placement));
}

export function decodeRecentResults(raw: unknown): RecentMatch[] {
  if (!Array.isArray(raw) || !raw.every(isRecentMatch)) {
    throw new Error('Could not read recent matches.');
  }
  return raw;
}
