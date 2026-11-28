import type { Card } from './match';

export const cardKey = (card: Card) => card.rank + ' of ' + card.suit;
export const suits = { Spades: '♠', Hearts: '♥', Diamonds: '♦', Clubs: '♣' };

const RANK_LABELS: Record<string, string> = {
  Ace: 'A', King: 'K', Queen: 'Q', Jack: 'J', Ten: '10', Nine: '9', Eight: '8',
  Seven: '7', Six: '6', Five: '5', Four: '4', Three: '3', Two: '2',
};
/** The short face label for a rank, e.g. `Ace` → `A`. */
export const rankLabel = (rank: string) => RANK_LABELS[rank] ?? rank;
export const isRedSuit = (suit: Card['suit']) => suit === 'Hearts' || suit === 'Diamonds';
