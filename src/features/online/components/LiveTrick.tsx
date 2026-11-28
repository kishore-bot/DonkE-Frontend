import type { CSSProperties } from 'react';
import { cardKey, suits } from '../../../domain/cards';
import type { MatchEvent, PlayedCard } from '../../../domain/match';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { CardFace } from '../../table/components/CardFace';
import type { Seat } from '../types';

export function LiveTrick({ cards, event, seats, you }: {
  cards: PlayedCard[]; event?: MatchEvent; seats: Seat[]; you: number;
}) {
  const led = cards[0]?.card.suit;
  const receiver = event?.event === 'vettu' ? event.receiver : undefined;
  const pickupX = receiver === undefined || receiver === you ? 0 : (receiver - (seats.length - 1) / 2) * 55;
  const motion = { '--pickup-x': pickupX + 'px', '--pickup-y': receiver === you ? '65px' : '-65px' } as CSSProperties;
  const resolved = receiver !== undefined ? 'pickup' : event?.event === 'trick_discarded' ? 'discard' : undefined;
  return <section className="live-trick" aria-label="Current trick" data-strike={receiver !== undefined}>
    <div className="trick-heading"><strong>{receiver !== undefined && <CloverIcon name="blades" />}{receiver !== undefined ? 'Strike' : 'Trick'}</strong>
      {led && <span>Led suit <b>{suits[led]} {led}</b></span>}
    </div>
    {cards.length ? <ul key={resolved ?? 'active'} className="live-pile" data-resolution={resolved} style={motion}>
      {cards.map(({ card, seat }) => <li key={cardKey(card)} aria-label={cardKey(card)}>
        <CardFace card={card} /><small>{seat === you ? 'You' : 'Seat ' + (seat + 1)}</small>
      </li>)}
    </ul> : <p className="trick-empty">Waiting for the lead card</p>}
    {receiver !== undefined && <p className="pickup-label">Pile pickup · {receiver === you ? 'You' : seats[receiver]?.display_name ?? 'Seat ' + (receiver + 1)}</p>}
  </section>;
}
