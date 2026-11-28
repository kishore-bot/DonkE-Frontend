import { isDateString, isNonNegativeInteger, isRecord } from '../../../shared/api/http';
import type { Gift, SeasonGifts } from '../types';

function isGift(raw: unknown): raw is Gift {
  return isRecord(raw) && (raw.kind === 'tiers' || raw.kind === 'weekly' || raw.kind === 'bonus')
    && typeof raw.key === 'string' && typeof raw.title === 'string'
    && (raw.week === null || (isDateString(raw.week) && /^\d{4}-\d{2}-\d{2}$/.test(raw.week)))
    && (raw.act === null || (isNonNegativeInteger(raw.act) && raw.act >= 1 && raw.act <= 3))
    && isNonNegativeInteger(raw.coins) && isNonNegativeInteger(raw.points)
    && (raw.cosmetic === null || typeof raw.cosmetic === 'string') && typeof raw.claimed === 'boolean';
}

function isSeasonGifts(raw: unknown): raw is SeasonGifts {
  return isRecord(raw) && typeof raw.season_id === 'string' && typeof raw.title === 'string'
    && isDateString(raw.claim_deadline) && Array.isArray(raw.gifts) && raw.gifts.every(isGift);
}

export function decodeSeasonGifts(raw: unknown): SeasonGifts[] {
  if (!Array.isArray(raw) || !raw.every(isSeasonGifts)) throw new Error('Could not read the season rewards.');
  return raw;
}
