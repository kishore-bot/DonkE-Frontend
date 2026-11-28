import { describe, expect, test } from 'bun:test';
import { decodeResult } from '../src/features/online/schemas/results';

const admission = { season_title: 'Grimoire Awakening', season_id: 'season-id' };
const settled = {
  status: 'settled',
  outcome: 'donkey',
  placement: 'donkey',
  place: null,
  admission,
  rewards: { coins: 10, season_points: 5, bank_coins: 2, mmr_delta: -1 },
};

describe('online result contract', () => {
  test('keeps pending claims separate from credited rewards', () => {
    const pending = decodeResult({ status: 'pending', admission });
    expect(pending.status).toBe('pending');
    expect('rewards' in pending).toBe(false);
    const result = decodeResult(settled);
    expect(result.status === 'settled' && result.rewards?.mmr_delta).toBe(-1);
  });

  test('accepts archived results and rejects invalid reward values', () => {
    const legacy = decodeResult({ ...settled, admission: null, rewards: null });
    expect(legacy.status === 'settled' && legacy.rewards).toBeNull();
    expect(() => decodeResult({ ...settled, rewards: { ...settled.rewards, coins: -1 } })).toThrow();
    expect(() => decodeResult({ ...settled, place: 0 })).toThrow();
  });
});
