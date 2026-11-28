import type { StoredSession } from '../../shared/session/session';

export type Player = { id: string; display_name: string; mmr: number; language?: string };
export type Session = StoredSession<Player>;
