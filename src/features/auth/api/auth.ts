import { request } from '../../../shared/api/http';
import type { Tokens } from '../../../shared/session/session';
import type { Player } from '../types';

export const signIn = (credential: string) => request<Tokens>('/auth/google', undefined, { id_token: credential });
export const me = (token: string) => request<Player>('/auth/me', token);
export const logout = (token: string) => request<void>('/auth/logout', token, {});
