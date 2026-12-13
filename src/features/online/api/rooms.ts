import { request } from '../../../shared/api/http';
import { explainRematchError, explainRoomError } from '../helpers/roomErrors';
import type { FinalsSeats, Room } from '../types';

const explained = (finals = false) => (failure: unknown): never => { throw explainRoomError(failure, finals); };

export const createRoom = (token: string) => request<Room>('/rooms', token, { capacity: 4 });
export const createFinalsRoom = (token: string, capacity: FinalsSeats) =>
  request<Room>('/rooms', token, { capacity, finals: true }).catch(explained(true));
export const joinRoom = (token: string, id: string) =>
  request<Room>('/rooms/' + encodeURIComponent(id) + '/join', token, {}).catch(explained());
export const room = (token: string, id: string) => request<Room>('/rooms/' + id, token);
export const joinInvite = (token: string, code: string) => request<Room>('/invites/' + encodeURIComponent(code) + '/join', token, {}).catch(explained());
export const ready = (token: string, id: string, value: boolean) => request<Room>('/rooms/' + id + '/ready', token, { ready: value }, 'PUT');
export const leaveRoom = (token: string, id: string) => request<void>('/rooms/' + id + '/leave', token, {});
export const invite = (token: string, id: string) => request<{ url: string }>('/rooms/' + id + '/link', token, {});

export const inviteFriend = (token: string, roomId: string, friendId: string) =>
  request<void>('/rooms/' + encodeURIComponent(roomId) + '/invites/' + encodeURIComponent(friendId), token, {});
export const kick = (token: string, roomId: string, playerId: string) =>
  request<Room>('/rooms/' + encodeURIComponent(roomId) + '/members/' + encodeURIComponent(playerId), token, undefined, 'DELETE');

/** Opens (or joins) the rematch room of a finished match. Idempotent per player; there is no body. */
export const rematch = (token: string, gameId: string) =>
  request<Room>('/games/' + encodeURIComponent(gameId) + '/rematch', token, undefined, 'POST')
    .catch((failure: unknown): never => { throw explainRematchError(failure); });
