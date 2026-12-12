import { expect, test } from 'bun:test';
import { BLACK_CLOVER_PACK, blackCloverChapters } from '../src/features/story/content/blackClover';
import { royalTrial } from '../src/features/story/content/royalTrials';
import { currentAct, isBlackCloverSeason, nextBlackCloverChapter } from '../src/features/story/helpers/blackCloverMap';
import { chapterStatus, isPlayable } from '../src/features/story/helpers/chapterStatus';
import { storyOutcome } from '../src/features/story/helpers/storyOutcome';
import { decodeChapters } from '../src/features/story/schemas/chapters';
import type { Manifest } from '../src/features/season/types';
import type { Chapter, ChapterStatus } from '../src/features/story/types';

const row = (chapter_id: string, status: ChapterStatus, act = 1, requires: string | null = null): Chapter => ({
  chapter_id, act, title: 'Title of ' + chapter_id, opens_at: '2045-01-08T00:00:00Z', requires, coins: 15, points: 10, status,
});

test('reads a chapter objective, and accepts an older API that omits it', () => {
  const chapter = { ...row('trial', 'ready'), rival: 'Revchi', route: 'reef' };
  expect<unknown>(decodeChapters([chapter])).toEqual([chapter]);
  expect(decodeChapters([{ ...chapter, route: null }])[0]!.route).toBeNull();
  expect(decodeChapters([row('trial', 'ready')])[0]!.route).toBeUndefined();
  expect(() => decodeChapters([{ ...chapter, route: 'sky' }])).toThrow();
  expect(() => decodeChapters([{ ...chapter, rival: 4 }])).toThrow();
});

test('words each chapter state, with the date or the chapter it waits for', () => {
  const rows = [row('trial', 'ready'), row('asta_exam', 'prerequisite', 1, 'trial')];
  expect(chapterStatus(rows[0]!, rows)).toBe('Ready');
  expect(chapterStatus(rows[1]!, rows)).toBe('Clear Title of trial');
  expect(chapterStatus(row('x', 'prerequisite', 1, 'gone'), rows)).toBe('Clear the previous chapter');
  expect(chapterStatus(row('x', 'cleared'), rows)).toBe('Cleared');
  expect(chapterStatus(row('x', 'sign_in'), rows)).toBe('Sign in to unlock');
  expect(chapterStatus(row('x', 'scheduled'), rows)).toMatch(/^Opens .*2045.* UTC$/);
  expect((['ready', 'cleared', 'scheduled', 'sign_in', 'prerequisite'] as const).filter(status => isPlayable(row('x', status))))
    .toEqual(['ready', 'cleared']);
});

test('only a running black-clover season replaces the local campaign', () => {
  const season = (pack_key: string, ends_at = '2999-01-01T00:00:00Z') => ({ pack_key, ends_at }) as Manifest;
  expect(isBlackCloverSeason(season(BLACK_CLOVER_PACK))).toBe(true);
  expect(isBlackCloverSeason(season(BLACK_CLOVER_PACK, '2020-01-01T00:00:00Z'))).toBe(false);
  expect(isBlackCloverSeason(season('royal-trials-v1'))).toBe(false);
  expect(isBlackCloverSeason(null)).toBe(false);
  expect(isBlackCloverSeason(undefined)).toBe(false);
});

test('opens the act in progress and follows the chapter order', () => {
  expect(currentAct([row('a', 'cleared'), row('b', 'scheduled', 2), row('c', 'scheduled', 3)])).toBe(2);
  expect(currentAct([row('a', 'cleared'), row('b', 'cleared', 3)])).toBe(3);
  expect(nextBlackCloverChapter('trial')).toBe('asta_exam');
  expect(nextBlackCloverChapter('yuno_dungeon')).toBe('capital_after_dark');
  expect(nextBlackCloverChapter('dawn_over_spade')).toBeUndefined();
  expect(nextBlackCloverChapter('unknown')).toBeUndefined();
});

test('plays win lines only for an escape with the objective met', () => {
  const attempt = (pack_key: string, met: boolean) => ({ pack_key, chapter_id: 'trial', objective: { route: 'reef' as const, count: 0, target: 1, met } });
  const chapter = blackCloverChapters.get('trial')!;
  expect(storyOutcome(attempt(BLACK_CLOVER_PACK, true), true)).toEqual({ label: 'Chapter clear dialogue', lines: chapter.win });
  expect(storyOutcome(attempt(BLACK_CLOVER_PACK, false), true)?.lines).toBe(chapter.lose);
  expect(storyOutcome(attempt(BLACK_CLOVER_PACK, true), false)?.lines).toBe(chapter.lose);
  // The royal trials keep their own lines, and none for an escape that missed the objective.
  expect(storyOutcome(attempt('royal-trials-v1', true), true)?.lines).toBe(royalTrial('trial')!.win);
  expect(storyOutcome(attempt('royal-trials-v1', false), true)).toBeUndefined();
  expect(storyOutcome(attempt('other', true), true)).toBeUndefined();
});
