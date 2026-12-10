import { expect, test } from 'bun:test';
import { saga } from '../src/features/story/content/saga';
import { arcRelease, arcWeek } from '../src/features/story/helpers/chronicleRelease';
import type { Manifest } from '../src/features/season/types';

const day = 86_400_000;
const start = Date.parse('2026-12-11T00:00:00Z');
const season = (pack_key: string): Manifest => ({
  season_id: 's', pack_key, starts_at: new Date(start).toISOString(), ends_at: new Date(start + 21 * day).toISOString(),
  pack: { anime_id: 'royal-knights-trials', title: 'Royal Knights Trials', description: 'Trials.', cast: [] },
});

test('the chronicle releases one arc a week and ends on the eight-chapter Spade arc', () => {
  const weeks = [0, 1, 2].map(week => saga.filter(arc => arcWeek[arc.id] === week).reduce((sum, arc) => sum + arc.chapters.length, 0));
  expect(weeks).toEqual([6, 4, 8]);
  expect(saga.at(-1)?.id).toBe('spade');
  expect(arcWeek.spade).toBe(2);
});

test('a live Royal Knights Trials season opens one arc a week from its start', () => {
  const royal = season('royal-trials-v1');
  const at = (offset: number) => (arc: string) => arcRelease(royal, start + offset)(arc).open;
  expect(['eye', 'royal', 'elves', 'spade'].map(at(day))).toEqual([true, true, false, false]);
  expect(['eye', 'royal', 'elves', 'spade'].map(at(7 * day))).toEqual([true, true, true, false]);
  expect(['eye', 'royal', 'elves', 'spade'].map(at(14 * day))).toEqual([true, true, true, true]);
  expect(arcRelease(royal, start + day)('spade').opensAt).toBe(start + 14 * day);
});

test('outside the season every arc is open, and a loading schedule holds back later weeks', () => {
  expect(arcRelease(null)('spade')).toEqual({ open: true });
  expect(arcRelease(season('skybound-voyage-v2'), start + day)('spade')).toEqual({ open: true });
  expect(arcRelease(season('royal-trials-v1'), start + 22 * day)('spade')).toEqual({ open: true });
  expect(arcRelease(undefined)('royal')).toEqual({ open: true });
  expect(arcRelease(undefined)('elves')).toEqual({ open: false });
});
