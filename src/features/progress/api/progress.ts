import { isDateString, isNonNegativeInteger, isRecord, request } from '../../../shared/api/http';
import { decodeWallet } from '../schemas/wallet';
import { decodeSeasonGifts } from '../schemas/gifts';
import type { Achievement, Gift, Item, Season, Standing } from '../types';

export const loadWallet = async (token: string) => decodeWallet(await request<unknown>('/store/wallet', token));
export async function claimDailyLogin(token: string) {
  const raw = await request<unknown>('/store/daily-login', token, undefined, 'POST');
  if (!isRecord(raw) || !isNonNegativeInteger(raw.reward_coins) || !isDateString(raw.server_time)
    || !isDateString(raw.resets_at) || typeof raw.credited !== 'boolean' || !isNonNegativeInteger(raw.balance)) {
    throw new Error('Invalid daily login receipt.');
  }
  const interval = Date.parse(raw.resets_at) - Date.parse(raw.server_time);
  if (interval <= 0 || interval > 86_400_000) throw new Error('Invalid daily login reset.');
  return { reward_coins: raw.reward_coins, credited: raw.credited, balance: raw.balance,
    server_time: raw.server_time, resets_at: raw.resets_at };
}

export const loadCatalog = (token: string) => request<Item[]>('/store/catalog', token);
export const loadSeason = (token: string) => request<Season | null>('/seasons/current', token);
export const loadAchievements = async (token: string) =>
  (await request<{ achievements: Achievement[] }>('/achievements', token)).achievements;

export const loadBoard = (token: string, id: string) => request<Standing[]>('/seasons/' + encodeURIComponent(id) + '/board', token);
export const loadSeasonGifts = async (token: string) => decodeSeasonGifts(await request<unknown>('/seasons/rewards', token));
export const claim = (token: string, id: string, kind: Gift['kind'], key: string | number, week?: string) =>
  request<{ credited: boolean }>('/seasons/' + encodeURIComponent(id) + '/' + kind + '/' + encodeURIComponent(key)
    + '/claim' + (week ? '?week=' + encodeURIComponent(week) : ''), token, {});
export const updateItem = (token: string, sku: string, owned: boolean) =>
  request('/store/' + encodeURIComponent(sku) + (owned ? '/equip' : '/buy'), token, {}, owned ? 'PUT' : 'POST');
