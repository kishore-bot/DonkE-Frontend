import type { Chapter } from '../types';

const opening = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

/** The server lets a chapter start only when it is ready or already cleared. */
export const isPlayable = (chapter: Chapter | undefined) => chapter?.status === 'ready' || chapter?.status === 'cleared';

export const opensLabel = (date: string) => 'Opens ' + opening.format(new Date(date)) + ' UTC';

/** A server chapter's state in words. `chapters` names the one it waits for. */
export function chapterStatus(chapter: Chapter, chapters: readonly Chapter[]) {
  if (chapter.status === 'scheduled') return opensLabel(chapter.opens_at);
  if (chapter.status === 'sign_in') return 'Sign in to unlock';
  if (chapter.status === 'prerequisite') {
    return 'Clear ' + (chapters.find(item => item.chapter_id === chapter.requires)?.title ?? 'the previous chapter');
  }
  return chapter.status === 'cleared' ? 'Cleared' : 'Ready';
}
