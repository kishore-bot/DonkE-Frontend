import { isNonNegativeInteger, isRecord } from '../../../shared/api/http';
import type { StoryAttempt } from '../types';

export function isSavedAttempt(raw: unknown): raw is StoryAttempt {
  return isRecord(raw) && typeof raw.game_id === 'string' && typeof raw.access_token === 'string'
    && typeof raw.season_id === 'string' && typeof raw.chapter_id === 'string'
    && typeof raw.chapter_title === 'string' && typeof raw.pack_key === 'string' && typeof raw.rival === 'string'
    && isRecord(raw.character) && typeof raw.character.id === 'string'
    && isRecord(raw.view) && isNonNegativeInteger(raw.view.version) && 'outcome' in raw.view
    && Array.isArray(raw.view.hand) && Array.isArray(raw.view.legal_moves) && Array.isArray(raw.view.card_counts)
    && Array.isArray(raw.view.table) && Array.isArray(raw.view.escape_order)
    && Array.isArray(raw.events) && raw.rewards_eligible === true;
}
