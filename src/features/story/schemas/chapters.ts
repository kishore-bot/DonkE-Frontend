import { isStoryRoute } from '../../../domain/story';
import { isDateString, isNonNegativeInteger, isRecord } from '../../../shared/api/http';
import type { Chapter } from '../types';

const chapterStatuses = new Set<string>(['ready', 'cleared', 'scheduled', 'sign_in', 'prerequisite']);

function isChapter(raw: unknown): raw is Chapter {
  return isRecord(raw) && typeof raw.chapter_id === 'string' && typeof raw.title === 'string'
    && (raw.act === 1 || raw.act === 2 || raw.act === 3) && isDateString(raw.opens_at)
    && (raw.requires === null || typeof raw.requires === 'string') && isNonNegativeInteger(raw.coins)
    && isNonNegativeInteger(raw.points) && typeof raw.status === 'string' && chapterStatuses.has(raw.status)
    && (raw.rival === undefined || typeof raw.rival === 'string')
    && (raw.route === undefined || raw.route === null || isStoryRoute(raw.route));
}

export function decodeChapters(raw: unknown): Chapter[] {
  if (!Array.isArray(raw) || !raw.every(isChapter)) throw new Error('Could not read the story map.');
  return raw;
}
