import type { StoryObjective } from './story';

export type Card = { suit: 'Spades' | 'Hearts' | 'Diamonds' | 'Clubs'; rank: string };
export type Outcome = { reason: 'donkey' | 'all_safe' | 'play_limit' | 'time_limit'; seat?: number };
export type PlayedCard = { seat: number; card: Card };
export type MatchEvent = { event: string; cutter?: number; receiver?: number; seat?: number; leader?: number; pile?: PlayedCard[]; card?: Card; outcome?: Outcome; success?: boolean; auto?: boolean; persona?: string; line?: string; reason?: string };
export type View = {
  version: number;
  turn: number | null;
  hand: Card[];
  legal_moves: Card[];
  card_counts: number[];
  escape_order: number[];
  table: PlayedCard[];
  outcome: Outcome | null;
};

export type Update = { view: View; events: MatchEvent[]; can_call_strike?: boolean; objective?: StoryObjective };
export type Move = { card: Card; expected_version: number; request_id: string; call_strike?: boolean };
