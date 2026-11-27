import type { MatchEvent, Outcome, View } from '../../domain/match';
import { request } from '../../shared/http';
import type { MatchAdmission } from './resultsApi';

export type Player = { id: string; display_name: string; mmr: number };
export type Mode = 'classic' | 'ranked';
export type Seat = { player_id?: string | null; display_name: string; ready: boolean; bot: boolean };
export type Room = {
  id: string; host_id: string; capacity: number; seats: Seat[];
  status: 'waiting' | 'ready' | 'playing' | 'finished'; game_id?: string | null;
};
export type Queue = { status: 'idle' | 'queued' | 'matching' | 'matched' | 'room'; room_id?: string | null };
export type Sync = {
  type: 'state_sync'; sequence: number; version: number; seats: Seat[];
  status: 'active' | 'finished'; turn_deadline_ms: number | null; outcome: Outcome | { reason: 'time_limit' } | null; view: View;
  admission?: MatchAdmission | null;
};
export type Frame = Sync
  | { type: 'events'; sequence: number; events: MatchEvent[] }
  | { type: 'ack'; request_id: string; version: number; sequence: number }
  | { type: 'error'; code: string }
  | { type: 'left' | 'pong' | 'feed' };

export const signIn = (credential: string) => request<{access_token: string; refresh_token: string}>('/auth/google', undefined, { id_token: credential });
export const me = (token: string) => request<Player>('/auth/me', token);
export const logout = (token: string) => request<void>('/auth/logout', token, {});
export const refresh = (refresh_token: string) => request<{access_token: string; refresh_token: string}>('/auth/refresh', undefined, { refresh_token });
export const getQueue = (token: string) => request<Queue>('/matchmaking/status', token);
export const joinQueue = (token: string, mode: Mode) => request<Queue>('/matchmaking/join', token, { mode });
export const cancelQueue = (token: string) => request<void>('/matchmaking/cancel', token, {});
export const createRoom = (token: string) => request<Room>('/rooms', token, { capacity: 4 });
export const room = (token: string, id: string) => request<Room>('/rooms/' + id, token);
export const joinInvite = (token: string, code: string) => request<Room>('/invites/' + encodeURIComponent(code) + '/join', token, {});
export const ready = (token: string, id: string, value: boolean) => request<Room>('/rooms/' + id + '/ready', token, { ready: value }, 'PUT');
export const leaveRoom = (token: string, id: string) => request<void>('/rooms/' + id + '/leave', token, {});
export const invite = (token: string, id: string) => request<{ url: string }>('/rooms/' + id + '/link', token, {});

export const inviteFriend = (token: string, roomId: string, friendId: string) =>
  request<void>('/rooms/' + encodeURIComponent(roomId) + '/invites/' + encodeURIComponent(friendId), token, {});
export const kick = (token: string, roomId: string, playerId: string) =>
  request<Room>('/rooms/' + encodeURIComponent(roomId) + '/members/' + encodeURIComponent(playerId), token, undefined, 'DELETE');

export async function openSocket(token: string, gameId: string, after: number) {
  const path = '/games/' + gameId;
  const { ticket } = await request<{ticket: string}>(path + '/ws-ticket', token, {});
  const url = new URL('/api/v1' + path + '/ws', location.origin);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('after_sequence', String(after));
  return new WebSocket(url, ['donke.v1', 'ticket.' + ticket]);
}
