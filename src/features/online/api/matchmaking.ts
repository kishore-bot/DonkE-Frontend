import { request } from '../../../shared/api/http';
import type { Mode, Queue } from '../types';

export const getQueue = (token: string) => request<Queue>('/matchmaking/status', token);
export const joinQueue = (token: string, mode: Mode) => request<Queue>('/matchmaking/join', token, { mode });
export const cancelQueue = (token: string) => request<void>('/matchmaking/cancel', token, {});
