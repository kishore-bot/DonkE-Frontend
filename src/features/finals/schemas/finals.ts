import { isDateString, isNonNegativeInteger, isRecord } from '../../../shared/api/http';
import type { Champion, Finals, FinalsStanding } from '../types';

const isText = (value: unknown): value is string => typeof value === 'string' && value.length > 0;

function isStanding(value: unknown): value is FinalsStanding {
  return isRecord(value) && isText(value.player_id) && typeof value.display_name === 'string'
    && isNonNegativeInteger(value.played) && isNonNegativeInteger(value.firsts)
    && typeof value.average === 'number' && value.average >= 0 && value.average <= 1
    && typeof value.ranked === 'boolean' && typeof value.champion === 'boolean';
}

export function decodeFinals(value: unknown): Finals {
  if (isRecord(value) && isText(value.title) && isDateString(value.opens_at) && isDateString(value.closes_at)
    && typeof value.open === 'boolean' && typeof value.qualified === 'boolean'
    && isNonNegativeInteger(value.online_points) && isNonNegativeInteger(value.online_target)
    && isNonNegativeInteger(value.chapters_cleared) && isNonNegativeInteger(value.chapters_total)
    && isNonNegativeInteger(value.min_matches)
    && Array.isArray(value.standings) && value.standings.every(isStanding)) return value as Finals;
  throw new Error('Could not read the season finals.');
}

function isChampion(value: unknown): value is Champion {
  return isRecord(value) && isText(value.season_id) && isText(value.title)
    && isText(value.player_id) && typeof value.display_name === 'string';
}

export function decodeChampions(value: unknown): Champion[] {
  if (Array.isArray(value) && value.every(isChampion)) return value;
  throw new Error('Could not read the season champions.');
}
