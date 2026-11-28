import { isNonNegativeInteger, isRecord } from '../../../shared/api/http';
import type { StoryEvent } from '../types';

const kinds = ['strike', 'escaped', 'finished', 'strike_called', 'strike_resolved'];

export function decodeStoryEvents(events: unknown): StoryEvent[] {
  if (!Array.isArray(events) || !events.every(item => isRecord(item)
    && isNonNegativeInteger(item.sequence) && isNonNegativeInteger(item.move)
    && typeof item.kind === 'string' && kinds.includes(item.kind))) throw new Error('Could not read story events.');
  return events as StoryEvent[];
}
