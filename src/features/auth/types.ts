import type { StoredSession } from '../../shared/session/session';

export type Player = { id: string; display_name: string; mmr: number };
export type Session = StoredSession<Player>;
