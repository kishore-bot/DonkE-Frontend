import type { CSSProperties } from 'react';
import { cardKey, isRedSuit, rankLabel, suits } from '../../../domain/cards';
import type { Card } from '../../../domain/match';
import { asset } from '../../../shared/helpers/asset';
import './card-face.css';

const cardStock = { '--donke-card-stock': 'url(' + asset('/art/grimoire-card-stock.webp') + ')' } as CSSProperties;

export function CardFace({ card, skin }: { card: Card; skin?: string }) {
  const rank = rankLabel(card.rank);
  const pip = suits[card.suit] + '\uFE0E';
  return <span className={'face ' + (isRedSuit(card.suit) ? 'red' : '')} style={cardStock}
    role="img" aria-label={cardKey(card)} data-rank={card.rank} data-skin={skin}>
    <span className="card-index" aria-hidden="true">{rank}</span>
    <span className="card-suit-index" aria-hidden="true">{pip}</span>
    <strong className="card-pip" aria-hidden="true">{pip}</strong>
    <span className="card-index card-index-end" aria-hidden="true">{rank}</span>
  </span>;
}
