import { request } from '../../../shared/api/http';
import { decodeSquads } from '../schemas/squads';

export const loadSquads = async (token: string) => decodeSquads(await request<unknown>('/seasons/squads', token));
export const updateSquad = (token: string, season: string, claim: boolean) =>
  request<unknown>('/seasons/' + encodeURIComponent(season) + '/squad' + (claim ? '/claim' : ''), token, {});
