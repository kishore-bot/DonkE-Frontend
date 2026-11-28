import { request } from '../../../shared/api/http';
import type { Room } from '../types';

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
