import { request } from '../../../shared/api/http';
import { decodeChapters } from '../schemas/chapters';

export const loadChapters = async (season: string, token?: string) =>
  decodeChapters(await request<unknown>('/seasons/' + encodeURIComponent(season) + '/story/chapters', token));
