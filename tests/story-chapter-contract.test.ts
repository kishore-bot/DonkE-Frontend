import { expect, test } from 'bun:test';
import { decodeChapters } from '../src/features/story/schemas/chapters';

const chapter = {
  chapter_id: 'rival',
  act: 2,
  title: 'Grimoire Rivalry',
  opens_at: '2045-01-08T00:00:00Z',
  requires: 'trial',
  coins: 20,
  points: 35,
  status: 'prerequisite',
};

test('reads the campaign lock and award from the server', () => {
  expect<unknown>(decodeChapters([chapter])[0]).toEqual(chapter);
  expect(() => decodeChapters([{ ...chapter, status: 'pending' }])).toThrow();
  expect(() => decodeChapters([{ ...chapter, opens_at: 'not a date' }])).toThrow();
});
