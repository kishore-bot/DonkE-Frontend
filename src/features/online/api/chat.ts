import { request } from '../../../shared/api/http';
import type { ChatPage } from '../types';

export const roomChatPath = (roomId: string) => '/chat/room:' + encodeURIComponent(roomId);
export const readChat = (path: string, token: string, cursor: string | null) =>
  request<ChatPage>(path + (cursor ? '?after=' + encodeURIComponent(cursor) : ''), token);
export const postChat = (path: string, token: string, text: string) => request(path, token, { text });
