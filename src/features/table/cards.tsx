import { suits, type Card, type MatchEvent } from '../../domain/match';

export function CardFace({ card }: { card: Card }) {
  const rank = ({ Ace: 'A', King: 'K', Queen: 'Q', Jack: 'J', Ten: '10', Nine: '9', Eight: '8', Seven: '7', Six: '6', Five: '5', Four: '4', Three: '3', Two: '2' } as Record<string, string>)[card.rank] ?? card.rank;
  return <span className={'face ' + (card.suit === 'Hearts' || card.suit === 'Diamonds' ? 'red' : '')}>
    <span>{rank}</span><strong>{suits[card.suit]}</strong>
  </span>;
}

export function eventLabel(event: MatchEvent | undefined) {
  if (event?.event === 'vettu') return 'Strike · Seat ' + ((event.receiver ?? 0) + 1) + ' picked up ' + (event.pile?.length ?? 0) + ' cards';
  if (event?.event === 'player_escaped') return 'Seat ' + ((event.seat ?? 0) + 1) + ' escaped';
  if (event?.event === 'trick_discarded') return 'Trick discarded';
  return '';
}
