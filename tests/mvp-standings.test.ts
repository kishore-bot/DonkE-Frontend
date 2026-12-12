import { describe, expect, test } from 'bun:test';
import type { View } from '../src/domain/match';
import { addEvents, emptyTally, ordinal, standings } from '../src/features/result/helpers/standings';

const view = (over: Partial<View>): View => ({ version: 9, turn: null, hand: [], legal_moves: [], card_counts: [0, 0, 3, 0], escape_order: [1, 0, 3], table: [], outcome: { reason: 'donkey', seat: 2 }, ...over });
const seats = ['You', 'Asta', 'Yuno', 'Yami'].map((name, index) => ({ name, own: index === 0 }));

describe('MVP standings', () => {
  test('orders the escape order first and the Donkey last', () => {
    const board = standings(view({}), seats);
    expect(board.map(item => item.name)).toEqual(['Asta', 'You', 'Yami', 'Yuno']);
    expect(board[0]).toMatchObject({ place: 1, state: 'escaped', cardsLeft: 0 });
    expect(board[3]).toMatchObject({ state: 'donkey', cardsLeft: 3 });
  });

  test('counts Strikes by the player who made them and plays by seat', () => {
    const tally = addEvents(emptyTally(4), [{ event: 'vettu', cutter: 1, receiver: 2 }, { event: 'vettu', cutter: 1 }, { event: 'card_played', seat: 0 }, { event: 'card_played', seat: 9 }]);
    expect(tally).toEqual({ strikes: [0, 2, 0, 0], plays: [1, 0, 0, 0] });
    expect(standings(view({}), seats, tally)[0]).toMatchObject({ strikes: 2, plays: 0 });
  });

  test('writes places as ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 21].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '21st']);
  });
});
