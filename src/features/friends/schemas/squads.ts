import { isDateString, isNonNegativeInteger, isRecord } from '../../../shared/api/http';
import type { Squad, SquadOverview } from '../types';

function isSquad(raw: unknown): raw is Squad {
  return isRecord(raw) && typeof raw.season_id === 'string' && typeof raw.title === 'string'
    && isNonNegativeInteger(raw.target) && raw.target >= 2 && raw.target <= 4
    && isNonNegativeInteger(raw.completed) && raw.completed <= raw.target
    && typeof raw.contributed === 'boolean' && typeof raw.claimed === 'boolean'
    && typeof raw.can_claim === 'boolean' && isDateString(raw.claim_deadline)
    && isNonNegativeInteger(raw.coins) && typeof raw.cosmetic === 'string';
}

export function decodeSquads(raw: unknown): SquadOverview {
  if (!isRecord(raw) || (raw.active_season_id !== null && typeof raw.active_season_id !== 'string')
    || !Array.isArray(raw.squads) || !raw.squads.every(isSquad)) {
    throw new Error('Could not read your squads.');
  }
  return { active_season_id: raw.active_season_id, squads: raw.squads };
}
