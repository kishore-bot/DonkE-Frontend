import { expect, test } from 'bun:test';
import { decodeSquads } from '../src/features/friends/schemas/squads';
import { decodeSeasonGifts } from '../src/features/progress/schemas/gifts';

const season = { season_id: 'season', title: 'Grimoire', claim_deadline: '2042-06-25T00:00:00Z' };

test('validates a past act gift and its deadline', () => {
  const gift = { kind: 'weekly', key: 'play_three', title: 'Play three matches', week: '2042-06-01', act: 1, coins: 0, points: 20, cosmetic: null, claimed: false };
  expect(decodeSeasonGifts([{ ...season, gifts: [gift] }])[0].gifts[0].act).toBe(1);
  expect(() => decodeSeasonGifts([{ ...season, claim_deadline: 'tomorrow', gifts: [gift] }])).toThrow();
  // A 28-day season has a fourth week of tasks.
  expect(decodeSeasonGifts([{ ...season, gifts: [{ ...gift, act: 4 }] }])[0]!.gifts[0]!.act).toBe(4);
  expect(() => decodeSeasonGifts([{ ...season, gifts: [{ ...gift, act: 0 }] }])).toThrow();
});

test('validates aggregate squad progress for a closed season', () => {
  const squad = { ...season, target: 2, completed: 2, claimed: false, can_claim: true, contributed: true, coins: 60, cosmetic: 'Squad Finale frame' };
  expect(decodeSquads({ active_season_id: null, squads: [squad] }).squads[0].can_claim).toBe(true);
  expect(() => decodeSquads({ active_season_id: null, squads: [{ ...squad, completed: 3 }] })).toThrow();
});
