import type { MatchEvent, Outcome, View } from '../../domain/match';

export type Mode = 'classic' | 'ranked';
export type Seat = {
  player_id?: string | null; display_name: string; ready: boolean; bot: boolean; forfeited?: boolean;
  character_id?: string | null; character_name?: string | null;
};
export type FinalsSeats = 2 | 3 | 4;
export type Room = {
  /** A season finals table: qualified players only, no bots. */
  finals: boolean;
  id: string; host_id: string; capacity: number; seats: Seat[];
  status: 'waiting' | 'ready' | 'playing' | 'finished'; game_id?: string | null;
  mode?: Mode | null; revision?: number; start_at_ms?: number | null;
  ready_locks_at_ms?: number | null; accept_until_ms?: number | null; server_now_ms?: number | null;
};
export type Queue = {
  status: 'idle' | 'queued' | 'matching' | 'matched' | 'room'; room_id?: string | null; mode?: Mode | null;
  enqueued_at_ms?: number | null; server_now_ms?: number | null;
};

export type MatchAdmission = { season_title: string | null; finals?: boolean };
export type Sync = {
  type: 'state_sync'; sequence: number; version: number; seats: Seat[];
  status: 'active' | 'finished'; turn_deadline_ms: number | null; outcome: Outcome | { reason: 'time_limit' } | null; view: View;
  prepare_until_ms?: number | null; server_now_ms?: number | null;
  admission?: MatchAdmission | null;
};
export type Frame = Sync
  | { type: 'events'; sequence: number; events: MatchEvent[] }
  | { type: 'ack'; request_id: string; version: number; sequence: number }
  | { type: 'error'; code: string }
  | ({ type: 'feed' } & TableFeedEntry)
  | { type: 'left' | 'pong' };

export type TableFeedEntry = { id: string; seat: number; kind: 'chat' | 'emote'; value: string };
export type TableSocialCommand = { action: 'chat'; text: string } | { action: 'emote'; emote: string };

export type Rewards = { coins: number; season_points: number; bank_coins: number; mmr_delta: number };
export type Placement = 'escaped' | 'donkey' | 'forfeited' | 'holding';
export type MatchResult =
  | { status: 'pending' | 'in_progress'; admission: MatchAdmission | null }
  | { status: 'settled'; admission: MatchAdmission | null; outcome: string; placement: Placement; place: number | null; rewards: Rewards | null };
export type RecentMatch = { game_id: string; finished_at: string; mode?: Mode | null; placement?: Placement | null };

export type Message = { id: string; player_id?: string; name: string; text: string };
export type ChatPage = { messages: Message[]; next_after: string | null };
