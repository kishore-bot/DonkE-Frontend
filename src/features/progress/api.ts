import { isDateString, isNonNegativeInteger, isRecord, request } from '../../shared/http';

type Item = { sku: string; label: string; slot: string; price: number; owned: boolean; equipped: boolean; available: boolean };
type Achievement = { key: string; title: string; description: string; progress: number; target: number; unlocked_at: string | null };
type Season = {
  season: { id: string; theme: string; pack_key: string | null };
  points: number;
  stars: number;
  tiers: { tier: number; points: number; coins: number; claimed: boolean }[];
  weekly: { key: string; title: string; progress: number; target: number; claimed: boolean }[];
  bonus: { tier: number; stars: number; reward: string; claimed: boolean }[];
};
export type Standing = { player_id: string; points: number; peak_mmr: number };

export async function loadProgress(token: string) {
  const [wallet, catalog, season, achievements] = await Promise.all([
    request<{ coins: number }>('/store/wallet', token), request<Item[]>('/store/catalog', token),
    request<Season | null>('/seasons/current', token), request<{ achievements: Achievement[] }>('/achievements', token),
  ]);
  return { wallet, catalog, season, achievements: achievements.achievements };
}

export const loadBoard = (token: string, id: string) => request<Standing[]>('/seasons/' + encodeURIComponent(id) + '/board', token);
type Gift = {
  kind: 'tiers' | 'weekly' | 'bonus'; key: string; title: string; week: string | null; act: number | null;
  coins: number; points: number; cosmetic: string | null; claimed: boolean;
};
type SeasonGifts = { season_id: string; title: string; claim_deadline: string; gifts: Gift[] };
function isGift(raw: unknown): raw is Gift {
  return isRecord(raw) && (raw.kind === 'tiers' || raw.kind === 'weekly' || raw.kind === 'bonus')
    && typeof raw.key === 'string' && typeof raw.title === 'string'
    && (raw.week === null || (isDateString(raw.week) && /^\d{4}-\d{2}-\d{2}$/.test(raw.week)))
    && (raw.act === null || (isNonNegativeInteger(raw.act) && raw.act >= 1 && raw.act <= 3))
    && isNonNegativeInteger(raw.coins) && isNonNegativeInteger(raw.points)
    && (raw.cosmetic === null || typeof raw.cosmetic === 'string') && typeof raw.claimed === 'boolean';
}
function isSeasonGifts(raw: unknown): raw is SeasonGifts {
  return isRecord(raw) && typeof raw.season_id === 'string' && typeof raw.title === 'string'
    && isDateString(raw.claim_deadline) && Array.isArray(raw.gifts) && raw.gifts.every(isGift);
}
export function decodeSeasonGifts(raw: unknown): SeasonGifts[] {
  if (!Array.isArray(raw) || !raw.every(isSeasonGifts)) throw new Error('Could not read the season rewards.');
  return raw;
}
export const loadSeasonGifts = async (token: string) => decodeSeasonGifts(await request<unknown>('/seasons/rewards', token));
export const claim = (token: string, id: string, kind: Gift['kind'], key: string | number, week?: string) =>
  request<{ credited: boolean }>('/seasons/' + encodeURIComponent(id) + '/' + kind + '/' + encodeURIComponent(key)
    + '/claim' + (week ? '?week=' + encodeURIComponent(week) : ''), token, {});
export const updateItem = (token: string, sku: string, owned: boolean) =>
  request('/store/' + encodeURIComponent(sku) + (owned ? '/equip' : '/buy'), token, {}, owned ? 'PUT' : 'POST');
