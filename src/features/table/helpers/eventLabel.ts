import type { MatchEvent } from '../../../domain/match';

export function eventLabel(event: MatchEvent | undefined) {
  if (event?.event === 'vettu') return 'Strike · Seat ' + ((event.receiver ?? 0) + 1) + ' picked up ' + (event.pile?.length ?? 0) + ' cards';
  if (event?.event === 'player_escaped') return 'Seat ' + ((event.seat ?? 0) + 1) + ' escaped';
  if (event?.event === 'trick_discarded') return 'Trick discarded';
  return '';
}
