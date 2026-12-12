import type { CSSProperties } from 'react';
import { cardKey, suits } from '../../../domain/cards';
import type { MatchEvent, PlayedCard } from '../../../domain/match';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { landCard } from '../helpers/cardFlight';
import { CardFace } from './CardFace';

/** The cards in the middle of the table, each under the name of who played it. */
export function TrickBoard({ cards, event, names, you }: {
  cards: PlayedCard[]; event?: MatchEvent; names: readonly string[]; you: number;
}) {
  const led = cards[0]?.card.suit;
  const receiver = event?.event === 'vettu' ? event.receiver : undefined;
  const name = (seat: number) => seat === you ? 'You' : names[seat] ?? 'Seat ' + (seat + 1);
  const pickupX = receiver === undefined || receiver === you ? 0 : (receiver - (names.length - 1) / 2) * 55;
  const motion = { '--pickup-x': pickupX + 'px', '--pickup-y': receiver === you ? '65px' : '-65px' } as CSSProperties;
  const resolved = receiver !== undefined ? 'pickup' : event?.event === 'trick_discarded' ? 'discard' : undefined;
  return <section className="live-trick" aria-label="Current trick" data-strike={receiver !== undefined}>
    <div className="trick-heading"><strong>{receiver !== undefined && <CloverIcon name="blades" />}{receiver !== undefined ? 'Strike' : 'Trick'}</strong>
      {led && <span>Led suit <b>{suits[led]} {led}</b></span>}
    </div>
    {cards.length ? <ul key={resolved ?? 'active'} className="live-pile" data-resolution={resolved} style={motion}>
      {cards.map(({ card, seat }) => <li key={cardKey(card)} aria-label={cardKey(card)}
        ref={seat === you ? element => landCard(element, cardKey(card)) : undefined}>
        <CardFace card={card} /><small>{name(seat)}</small>
      </li>)}
    </ul> : <p className="trick-empty">Waiting for the lead card</p>}
    {receiver !== undefined && <p className="pickup-label">Pile pickup · {name(receiver)}</p>}
  </section>;
}
