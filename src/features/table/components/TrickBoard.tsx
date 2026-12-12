import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { cardKey, suits } from '../../../domain/cards';
import type { MatchEvent, PlayedCard } from '../../../domain/match';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { landCard } from '../helpers/cardFlight';
import { CardFace } from './CardFace';

const dust = [0, 1, 2, 3, 4, 5];

/** Where a seat sits on screen: the player's hand below, an opponent's badge above. */
function seatCentre(seat: number, you: number) {
  const target = seat === you
    ? document.querySelector('.arena-dock')
    : document.querySelector(`.arena-seats [data-seat="${seat}"]`);
  const box = target?.getBoundingClientRect();
  return box && box.width > 0 ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined;
}

/**
 * The cards in the middle of the table, each under the name of who played it.
 * A card slams in (an arc, an impact flash and a puff of dust). A strike adds a
 * red slash and a stamp, and the pile then sweeps to whoever takes it.
 */
export function TrickBoard({ cards, event, names, you }: {
  cards: PlayedCard[]; event?: MatchEvent; names: readonly string[]; you: number;
}) {
  const led = cards[0]?.card.suit;
  const receiver = event?.event === 'vettu' ? event.receiver : undefined;
  const winner = event?.event === 'trick_discarded' ? event.leader : undefined;
  const name = (seat: number) => seat === you ? 'You' : names[seat] ?? 'Seat ' + (seat + 1);
  const resolved = receiver !== undefined ? 'pickup' : event?.event === 'trick_discarded' ? 'discard' : undefined;
  const pile = useRef<HTMLUListElement>(null);
  const goes = receiver ?? winner;
  // The sweep ends at the seat that takes the pile. Fallback: straight up or down.
  const fallback = { '--pickup-x': '0px', '--pickup-y': goes === you ? '65px' : '-65px' } as CSSProperties;
  useLayoutEffect(() => {
    const list = pile.current;
    if (!list || !resolved || goes === undefined) return;
    const target = seatCentre(goes, you);
    const from = list.getBoundingClientRect();
    if (!target || from.width === 0) return;
    list.style.setProperty('--pickup-x', Math.round(target.x - (from.left + from.width / 2)) + 'px');
    list.style.setProperty('--pickup-y', Math.round(target.y - (from.top + from.height / 2)) + 'px');
  }, [resolved, goes, you]);
  return <section className="live-trick" aria-label="Current trick" data-strike={receiver !== undefined} data-won={winner !== undefined || undefined}>
    <div className="trick-heading"><strong>{receiver !== undefined && <CloverIcon name="blades" />}{receiver !== undefined ? 'Strike' : 'Trick'}</strong>
      {led && <span>Led suit <b>{suits[led]} {led}</b></span>}
    </div>
    {cards.length ? <ul ref={pile} key={resolved ?? 'active'} className="live-pile" data-resolution={resolved} style={fallback}>
      {cards.map(({ card, seat }) => <li key={cardKey(card)} aria-label={cardKey(card)}
        ref={seat === you ? element => landCard(element, cardKey(card)) : undefined}>
        <CardFace card={card} />
        <i className="impact" aria-hidden="true" />
        {dust.map(index => <i key={index} className="dust" aria-hidden="true" style={{ '--a': index * 60 + 20 + 'deg' } as CSSProperties} />)}
        <small>{name(seat)}</small>
      </li>)}
    </ul> : <p className="trick-empty">Waiting for the lead card</p>}
    {receiver !== undefined && <>
      <span className="strike-slash" aria-hidden="true" />
      <b className="strike-stamp" aria-hidden="true">STRIKE!</b>
      <p className="pickup-label">Pile pickup · {name(receiver)}</p>
    </>}
  </section>;
}
