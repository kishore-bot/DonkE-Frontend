import { isDateString, isRecord } from '../../../shared/api/http';
import { isCharacter } from '../../season/schemas/season';
import type { CollectionEntry } from '../types';

export function decodeCollection(payload: unknown): CollectionEntry[] {
  if (!Array.isArray(payload) || !payload.every(item => isRecord(item)
    && typeof item.season_id === 'string' && typeof item.title === 'string'
    && typeof item.pack_key === 'string' && isDateString(item.ended_at)
    && typeof item.awakened === 'boolean' && isCharacter(item.character)
    && Array.isArray(item.chapters) && item.chapters.every(chapter => isRecord(chapter)
      && typeof chapter.id === 'string' && typeof chapter.title === 'string'))) throw new Error('Could not read the collection.');
  return payload as CollectionEntry[];
}
