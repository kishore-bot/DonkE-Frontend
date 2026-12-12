import type { Manifest } from '../../season/types';
import { BLACK_CLOVER_PACK, blackCloverChapters } from '../content/blackClover';
import type { Chapter } from '../types';

const order = [...blackCloverChapters.keys()];

/** Whether the story map replaces the local campaign. Anything unknown, loading or ended does not. */
export const isBlackCloverSeason = (manifest: Manifest | null | undefined, now = Date.now()): manifest is Manifest =>
  manifest?.pack_key === BLACK_CLOVER_PACK && Date.parse(manifest.ends_at) > now;

/** The act to show open: the one holding the first chapter still to clear, else the last. */
export const currentAct = (chapters: readonly Chapter[]) =>
  (chapters.find(chapter => chapter.status !== 'cleared') ?? chapters.at(-1))?.act;

export function nextBlackCloverChapter(chapterId: string) {
  const index = order.indexOf(chapterId);
  return index < 0 ? undefined : order[index + 1];
}
