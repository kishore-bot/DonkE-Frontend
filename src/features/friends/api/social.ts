import { ApiError, request } from '../../../shared/api/http';
import type { Friend, HeadToHead, Party, RoomInvite, Social } from '../types';

export async function loadSocial(token: string): Promise<Social> {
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

export const headToHead = (token: string, id: string) => request<HeadToHead>('/friends/' + encodeURIComponent(id) + '/together', token);
