import { isRedSuit, rankLabel, suits } from '../../../domain/cards';
import type { Card } from '../../../domain/match';

export function CardFace({ card }: { card: Card }) {
  return <span className={'face ' + (isRedSuit(card.suit) ? 'red' : '')}>
    <span>{rankLabel(card.rank)}</span><strong>{suits[card.suit]}</strong>
    <span className="card-index-end" aria-hidden="true">{rankLabel(card.rank)}</span>
  </span>;
}
