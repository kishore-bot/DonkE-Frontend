import type { MatchEvent, PlayedCard } from '../../../domain/match';

export const highlights = [
  { event: 'vettu', label: 'Strike' },
  { event: 'player_escaped', label: 'Escape' },
  { event: 'game_finished', label: 'Finish' },
] as const;

export function indexReplay(events: readonly MatchEvent[]) {
  const firstOccurrence = new Map<string, number>();
  let trick: PlayedCard[] = [];
  const frames = events.map((event, index) => {
    if (!firstOccurrence.has(event.event)) firstOccurrence.set(event.event, index);

    if (event.event === 'card_played' && event.card && event.seat !== undefined) {
      trick = [...trick, { seat: event.seat, card: event.card }];
    }
    if (event.event === 'vettu' || event.event === 'trick_discarded') trick = [];

    return { event, cards: event.pile ?? trick };
  });
  return { frames, firstOccurrence };
}
