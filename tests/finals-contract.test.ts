import { afterEach, describe, expect, test } from 'bun:test';
import { loadFinals } from '../src/features/finals/api/finals';
import {
  canCreateFinalsTable, finalsSchedule, qualification, standingRows, timeLeft, titlesByPlayer,
} from '../src/features/finals/helpers/finals';
import { decodeChampions, decodeFinals } from '../src/features/finals/schemas/finals';
import { explainRoomError } from '../src/features/online/helpers/roomErrors';
import { decodeResult } from '../src/features/online/schemas/results';
import { ApiError } from '../src/shared/api/http';

const standing = { player_id: 'p1', display_name: 'Pal', played: 6, average: 0.75, firsts: 3, ranked: true, champion: false };
const view = {
  title: 'Wizard King, Season 1', opens_at: '2045-01-24T00:00:00Z', closes_at: '2045-01-29T00:00:00Z', open: false,
  online_points: 20, online_target: 150, chapters_cleared: 25, chapters_total: 26, qualified: false, min_matches: 5,
  standings: [standing],
};

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const answer = (status: number, body: unknown) => {
  globalThis.fetch = (async () => Response.json(body, { status })) as unknown as typeof fetch;
};

describe('season finals contract', () => {
  test('reads the finals view and rejects a malformed one', () => {
    expect(decodeFinals(view)).toEqual(view);
    for (const bad of [
      null, { ...view, opens_at: 'soon' }, { ...view, open: 'yes' }, { ...view, online_points: -1 },
      { ...view, standings: [{ ...standing, average: 1.5 }] }, { ...view, standings: [{ ...standing, ranked: undefined }] },
    ]) expect(() => decodeFinals(bad)).toThrow();
  });

  test('reads champions and keeps each player’s newest title', () => {
    const rows = [
      { season_id: 's2', title: 'Newer', player_id: 'p1', display_name: 'Pal' },
      { season_id: 's1', title: 'Older', player_id: 'p1', display_name: 'Pal' },
    ];
    expect([...titlesByPlayer(decodeChampions(rows))]).toEqual([['p1', 'Newer']]);
    expect(() => decodeChampions([{ season_id: 's1' }])).toThrow();
    expect(() => decodeChampions({})).toThrow();
  });

  test('treats a season without finals as none and reports other failures', async () => {
    answer(404, { error: { code: 'finals_not_found', message: 'This season has no finals' } });
    expect(await loadFinals('season', 'token')).toBeNull();
    answer(503, {});
    await expect(loadFinals('season', 'token')).rejects.toThrow();
  });

  test('offers a table only to a qualified player while the finals are open', () => {
    expect(canCreateFinalsTable(decodeFinals(view))).toBe(false);
    expect(canCreateFinalsTable({ ...view, open: true })).toBe(false);
    expect(canCreateFinalsTable({ ...view, qualified: true })).toBe(false);
    expect(canCreateFinalsTable({ ...view, open: true, qualified: true })).toBe(true);
    expect(canCreateFinalsTable(null)).toBe(false);
  });

  test('says what is missing and when the finals open and close', () => {
    expect(qualification(view)).toBe('To qualify you need 1 more chapter and 130 more online points.');
    expect(qualification({ ...view, qualified: true })).toBe('You have qualified for the finals.');
    expect(timeLeft(3 * 86_400_000 + 4 * 3_600_000)).toBe('3d 4h');
    expect(timeLeft(4 * 3_600_000 + 12 * 60_000)).toBe('4h 12m');
    expect(timeLeft(1000)).toBe('1m');
    const opens = Date.parse(view.opens_at);
    expect(finalsSchedule(view, opens - 86_400_000)).toBe('The finals open in 1d 0h and close in 6d 0h.');
    expect(finalsSchedule({ ...view, open: true }, opens + 86_400_000)).toBe('The finals are open. They close in 4d 0h.');
    expect(finalsSchedule(view, Date.parse(view.closes_at))).toBe('The finals are over.');
    expect(finalsSchedule({ ...view, standings: [{ ...standing, champion: true }] }, opens)).toBe('The finals are over.');
  });

  test('numbers ranked rows and keeps the player’s own row beyond the cut', () => {
    const standings = [standing, { ...standing, player_id: 'p2' }, { ...standing, player_id: 'me', ranked: false }];
    expect(standingRows({ ...view, standings }, 'me', 1).map(row => [row.player_id, row.rank]))
      .toEqual([['p1', 1], ['me', undefined]]);
  });

  test('explains the three refusals and leaves other errors alone', () => {
    const words = (failure: unknown, finals = false) => (explainRoomError(failure, finals) as Error).message;
    expect(words(new ApiError('x', 403, 'finalists_only'), true)).toStartWith('Only qualified players');
    expect(words(new ApiError('x', 403, 'finalists_only'))).toStartWith('This is a finals table.');
    expect(words(new ApiError('x', 409, 'finals_closed'))).toStartWith('The finals are not open.');
    expect(words(new ApiError('Request failed (422)', 422), true)).toBe('A finals table seats 2, 3 or 4 players.');
    expect(words(new ApiError('Request failed (422)', 422))).toBe('Request failed (422)');
    expect(words(new ApiError('This room is full', 409, 'room_full'))).toBe('This room is full');
    const offline = new TypeError('offline');
    expect(explainRoomError(offline)).toBe(offline);
  });

  test('reads the finals mark on a match admission', () => {
    const admission = { season_title: 'Road to Wizard King', finals: true };
    expect(decodeResult({ status: 'pending', admission }).admission?.finals).toBe(true);
    expect(() => decodeResult({ status: 'pending', admission: { ...admission, finals: 'yes' } })).toThrow();
  });
});
