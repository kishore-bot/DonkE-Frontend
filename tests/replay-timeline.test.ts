import { expect, test } from 'bun:test';
import type { MatchEvent, PlayedCard } from '../src/domain/match';
import { indexReplay } from '../src/features/replay/helpers/timeline';

test('indexes seek frames and first highlights without mutating earlier tricks', () => {
  const ace: PlayedCard = { seat: 0, card: { rank: 'Ace', suit: 'Spades' } };
  const two: PlayedCard = { seat: 1, card: { rank: 'Two', suit: 'Clubs' } };
  const events: MatchEvent[] = [
    { event: 'card_played', ...ace }, { event: 'card_played', ...two },
    { event: 'vettu', pile: [ace, two] }, { event: 'player_escaped', seat: 1 },
    { event: 'card_played', ...ace }, { event: 'trick_discarded' },
    { event: 'vettu', pile: [] }, { event: 'game_finished' },
  ];
  const timeline = indexReplay(events);
  expect(timeline.frames.map(frame => frame.cards)).toEqual([[ace], [ace, two], [ace, two], [], [ace], [], [], []]);
  expect(timeline.firstOccurrence.get('vettu')).toBe(2);
  expect(timeline.firstOccurrence.get('game_finished')).toBe(7);
  expect(timeline.firstOccurrence.get('missing')).toBeUndefined();
});

test('accepts an empty event log', () => {
  expect(indexReplay([])).toEqual({ frames: [], firstOccurrence: new Map() });
});
