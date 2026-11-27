import { ApiError, isDateString, isNonNegativeInteger, isRecord, request } from '../../shared/http';
import type { Player } from '../online/api';

type Friend = { player: Player; status: 'incoming' | 'outgoing' | 'friends'; online: boolean };
type Party = { id: string; leader_id: string; members: Player[] };
type RoomInvite = { room_id: string; from_name: string };
export type Record = { games: number; ahead: number; behind: number; tied: number };

export async function loadSocial(token: string) {
  const party = request<Party>('/parties/me', token).catch(error => {
    if (error instanceof ApiError && error.code === 'party_not_found') return null;
    throw error;
  });
  const [friends, currentParty, invites, rooms, blocks] = await Promise.all([
    request<Friend[]>('/friends', token), party, request<string[]>('/parties/invites', token),
    request<RoomInvite[]>('/invites/rooms', token), request<string[]>('/blocks', token),
  ]);
  return { friends, party: currentParty, invites, rooms, blocks };
}

export function socialCommand(token: string, path: string, method = 'POST', data?: object) {
  return request(path, token, data, method);
}

export const headToHead = (token: string, id: string) => request<Record>('/friends/' + encodeURIComponent(id) + '/together', token);

type Squad = {
  season_id: string; title: string; completed: number; target: number; contributed: boolean;
  can_claim: boolean; claimed: boolean; claim_deadline: string; coins: number; cosmetic: string;
};
type SquadOverview = { active_season_id: string | null; squads: Squad[] };

function isSquad(raw: unknown): raw is Squad {
  return isRecord(raw) && typeof raw.season_id === 'string' && typeof raw.title === 'string'
    && isNonNegativeInteger(raw.target) && raw.target >= 2 && raw.target <= 4
    && isNonNegativeInteger(raw.completed) && raw.completed <= raw.target
    && typeof raw.contributed === 'boolean' && typeof raw.claimed === 'boolean'
    && typeof raw.can_claim === 'boolean' && isDateString(raw.claim_deadline)
    && isNonNegativeInteger(raw.coins) && typeof raw.cosmetic === 'string';
}
export function decodeSquads(raw: unknown): SquadOverview {
  if (!isRecord(raw) || (raw.active_season_id !== null && typeof raw.active_season_id !== 'string')
    || !Array.isArray(raw.squads) || !raw.squads.every(isSquad)) {
    throw new Error('Could not read your squads.');
  }
  return { active_season_id: raw.active_season_id, squads: raw.squads };
}
export const loadSquads = async (token: string) => decodeSquads(await request<unknown>('/seasons/squads', token));
export const updateSquad = (token: string, season: string, claim: boolean) =>
  request<unknown>('/seasons/' + encodeURIComponent(season) + '/squad' + (claim ? '/claim' : ''), token, {});
