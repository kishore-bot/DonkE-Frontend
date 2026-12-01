import type { Card } from '../../../domain/match';

export type SortOrder = 'suit' | 'ascending' | 'descending';

const ranks = ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King', 'Ace'];
const suits: Card['suit'][] = ['Spades', 'Hearts', 'Diamonds', 'Clubs'];

const SORT_KEY = 'donke.sort';

export function readSortOrder(): SortOrder {
  try {
    const stored = localStorage.getItem(SORT_KEY);
    if (stored === 'ascending' || stored === 'descending') return stored;
  } catch { /* Storage may be disabled. */ }
  return 'suit';
}

export function saveSortOrder(order: SortOrder) {
  try { localStorage.setItem(SORT_KEY, order); } catch { /* Keep the choice for this visit. */ }
}

/** A sorted copy: grouped by suit, or by rank in either direction. O(n log n). */
export function sortCards(hand: readonly Card[], order: SortOrder) {
  const rank = (card: Card) => ranks.indexOf(card.rank);
  const suit = (card: Card) => suits.indexOf(card.suit);
  return [...hand].sort((left, right) => order === 'suit'
    ? suit(left) - suit(right) || rank(left) - rank(right)
    : (order === 'ascending' ? 1 : -1) * (rank(left) - rank(right)) || suit(left) - suit(right));
}
