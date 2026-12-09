import { expect, test } from 'bun:test';
import { nextRewardIn } from '../src/features/progress/components/DailyLogin';
import { roadPosition } from '../src/features/progress/helpers/road';
import { untilRotation } from '../src/features/progress/helpers/store';

const tiers = [1, 2, 3].map(tier => ({ tier, points: tier * 10 }));

test('the road fill reaches from one stop centre to the next as points come in', () => {
  expect(roadPosition(tiers, 0)).toEqual({ next: 0, reached: 0, floor: 0, progress: 0 });
  expect(roadPosition(tiers, 5)).toEqual({ next: 0, reached: 0, floor: 0, progress: .25 });
  expect(roadPosition(tiers, 10)).toEqual({ next: 1, reached: 1, floor: 10, progress: .5 });
  expect(roadPosition(tiers, 15)).toEqual({ next: 1, reached: 1, floor: 10, progress: 1 });
  expect(roadPosition(tiers, 30)).toEqual({ next: -1, reached: 3, floor: 30, progress: 3 });
  expect(roadPosition([], 40)).toEqual({ next: -1, reached: 0, floor: 0, progress: 0 });
});

test('deal and reward countdowns read in hours and minutes', () => {
  const midnight = Date.parse('2026-12-09T00:00:00Z');
  expect(untilRotation(midnight - 90 * 60_000)).toBe('1h 30m');
  expect(untilRotation(midnight - 59 * 60_000 - 1)).toBe('1h 0m');
  expect(untilRotation(midnight - 12 * 60_000)).toBe('12m');
  expect(nextRewardIn({ server_time: '2026-12-08T18:30:00Z', resets_at: '2026-12-09T00:00:00Z' })).toBe('5h 30m');
  expect(nextRewardIn({ server_time: '2026-12-08T23:59:59Z', resets_at: '2026-12-09T00:00:00Z' })).toBe('1m');
});
