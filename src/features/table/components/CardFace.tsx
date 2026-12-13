import type { CSSProperties } from 'react';
import { cardKey, isRedSuit, rankLabel, suits } from '../../../domain/cards';
import type { Card } from '../../../domain/match';
import { asset } from '../../../shared/helpers/asset';
import { cardSkinArt } from '../../story/content/royalTrials';
import './card-face.css';

const stock = (url: string) => ({ '--donke-card-stock': 'url(' + url + ')' }) as CSSProperties;
const cardStock = stock(asset('/art/grimoire-card-stock.webp'));
/** One style object per skin, so a hand of skinned cards shares it. */
const skinStock = new Map<string, CSSProperties>();

function stockFor(skin: string | undefined) {
  const art = cardSkinArt(skin);
  if (!skin || !art) return cardStock;
  let style = skinStock.get(skin);
  if (!style) skinStock.set(skin, style = stock(art));
  return style;
}

/** `glass`: the see-through liquid-glass card used at the table (hand and trick). */
export function CardFace({ card, skin, glass = false }: { card: Card; skin?: string; glass?: boolean }) {
  const rank = rankLabel(card.rank);
  const pip = suits[card.suit] + '︎';
  const style = stockFor(skin);
  return <span className={'face ' + (isRedSuit(card.suit) ? 'red' : '')} style={style}
    role="img" aria-label={cardKey(card)} data-rank={card.rank} data-suit={card.suit} data-skin={skin} data-glass={glass || undefined}
    data-skin-art={style === cardStock ? undefined : ''}>
    <span className="card-index" aria-hidden="true">{rank}</span>
    <span className="card-suit-index" aria-hidden="true">{pip}</span>
    <strong className="card-pip" aria-hidden="true">{pip}</strong>
    <span className="card-index card-index-end" aria-hidden="true">{rank}</span>
  </span>;
}
