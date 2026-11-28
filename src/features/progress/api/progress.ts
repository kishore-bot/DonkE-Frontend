import { request } from '../../../shared/api/http';
import { decodeSeasonGifts } from '../schemas/gifts';
import type { Achievement, Gift, Item, ProgressData, Season, Standing } from '../types';

export async function loadProgress(token: string): Promise<ProgressData> {
  const [wallet, catalog, season, achievements] = await Promise.all([
    request<{ coins: number }>('/store/wallet', token), request<Item[]>('/store/catalog', token),
    request<Season | null>('/seasons/current', token), request<{ achievements: Achievement[] }>('/achievements', token),
  ]);
  return { wallet, catalog, season, achievements: achievements.achievements };
}

export const loadBoard = (token: string, id: string) => request<Standing[]>('/seasons/' + encodeURIComponent(id) + '/board', token);
export const loadSeasonGifts = async (token: string) => decodeSeasonGifts(await request<unknown>('/seasons/rewards', token));
export const claim = (token: string, id: string, kind: Gift['kind'], key: string | number, week?: string) =>
  request<{ credited: boolean }>('/seasons/' + encodeURIComponent(id) + '/' + kind + '/' + encodeURIComponent(key)
    + '/claim' + (week ? '?week=' + encodeURIComponent(week) : ''), token, {});
export const updateItem = (token: string, sku: string, owned: boolean) =>
  request('/store/' + encodeURIComponent(sku) + (owned ? '/equip' : '/buy'), token, {}, owned ? 'PUT' : 'POST');
