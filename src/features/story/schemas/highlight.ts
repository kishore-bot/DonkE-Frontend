import { isNonNegativeInteger, isRecord } from '../../../shared/api/http';
import { isSceneEmote } from '../../../shared/schemas/emote';
import type { Highlight } from '../types';

const isRate = (value: unknown): value is number => typeof value === 'number' && value >= 0 && value <= 1;

export function decodeHighlight(raw: unknown): Highlight | null {
  if (raw === null) return null;
  if (isRecord(raw) && raw.version === 'strike-review-v1' && isNonNegativeInteger(raw.move)
    && isRecord(raw.card) && typeof raw.card.rank === 'string' && typeof raw.card.suit === 'string'
    && isNonNegativeInteger(raw.legal_choices) && isNonNegativeInteger(raw.played_samples)
    && isRate(raw.played_safe_rate) && isRate(raw.alternative_safe_rate) && isSceneEmote(raw.emote)) {
    return {
      move: raw.move,
      card: { rank: raw.card.rank, suit: raw.card.suit },
      legal_choices: raw.legal_choices,
      played_safe_rate: raw.played_safe_rate,
      alternative_safe_rate: raw.alternative_safe_rate,
      played_samples: raw.played_samples,
      emote: raw.emote,
    };
  }
  throw new Error('Could not read the Strike review.');
}
