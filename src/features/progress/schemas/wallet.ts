import { isDateString, isNonNegativeInteger, isRecord } from '../../../shared/api/http';

export type DailyMatchCoins = { earned: number; limit: number; resets_at: string };

export function decodeWallet(raw: unknown): { coins: number; daily?: DailyMatchCoins } {
  if (!isRecord(raw) || !isNonNegativeInteger(raw.coins)) throw new Error('Could not read the wallet balance.');
  const daily = raw.daily_match_coins;
  if (!isRecord(daily) || !isNonNegativeInteger(daily.earned) || !isNonNegativeInteger(daily.limit)
    || daily.limit < 1 || daily.earned > daily.limit || !isDateString(daily.resets_at)
    || !/(?:Z|[+-]\d\d:\d\d)$/i.test(daily.resets_at)) return { coins: raw.coins };
  return { coins: raw.coins, daily: { earned: daily.earned, limit: daily.limit, resets_at: daily.resets_at } };
}
