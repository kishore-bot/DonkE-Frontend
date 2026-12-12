import { ApiError, request } from '../../../shared/api/http';
import { decodeChampions, decodeFinals } from '../schemas/finals';

/** `null` when the season has no finals. */
export async function loadFinals(seasonId: string, token: string) {
  try {
    return decodeFinals(await request<unknown>('/seasons/' + encodeURIComponent(seasonId) + '/finals', token));
  } catch (failure) {
    if (failure instanceof ApiError && failure.status === 404) return null;
    throw failure;
  }
}

export const loadChampions = async (token: string) =>
  decodeChampions(await request<unknown>('/seasons/champions', token));
