import { request } from '../../../shared/api/http';
import { decodeWallet } from '../schemas/wallet';
import { decodeSeasonGifts } from '../schemas/gifts';
import type { Achievement, Gift, Item, Season, Standing } from '../types';

export const loadWallet = async (token: string) => decodeWallet(await request<unknown>('/store/wallet', token));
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
