import type { Player } from '../auth/types';

export type Friend = { player: Player; status: 'incoming' | 'outgoing' | 'friends'; online: boolean };
export type Party = { id: string; leader_id: string; members: Player[] };
export type RoomInvite = { room_id: string; from_name: string };
export type HeadToHead = { games: number; ahead: number; behind: number; tied: number };
export type Social = { friends: Friend[]; party: Party | null; invites: string[]; rooms: RoomInvite[]; blocks: string[] };

export type Squad = {
  season_id: string; title: string; completed: number; target: number; contributed: boolean;
  can_claim: boolean; claimed: boolean; claim_deadline: string; coins: number; cosmetic: string;
};
export type SquadOverview = { active_season_id: string | null; squads: Squad[] };
