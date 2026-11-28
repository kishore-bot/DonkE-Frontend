import { request } from '../../../shared/api/http';
import { decodeRecentResults, decodeResult } from '../schemas/results';

export async function matchResult(id: string, token: string) {
  return decodeResult(await request<unknown>('/games/' + encodeURIComponent(id) + '/result', token));
}

export async function recentResults(token: string) {
  return decodeRecentResults(await request<unknown>('/games/results/recent', token));
}
