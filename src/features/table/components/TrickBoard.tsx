import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { cardKey, suits } from '../../../domain/cards';
import type { MatchEvent, PlayedCard } from '../../../domain/match';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { landCard } from '../helpers/cardFlight';
import { seatSlot } from '../helpers/stage';
import { CardFace } from './CardFace';
import '../styles/stadium.css';

const dust = [0, 1, 2, 3, 4, 5];

/** Where a seat sits on screen: the player's chip or hand below, an opponent's chip on the arc. */
function seatCentre(seat: number, you: number) {
  const target = seat === you
    ? document.querySelector('[data-seat-anchor="you"], .arena-dock')
    : document.querySelector(`[data-seat-anchor="${seat}"]`);
  const box = target?.getBoundingClientRect();
  return box && box.width > 0 ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined;
}

/**
 * The cards in the middle of the table, laid out by seat: yours at the bottom,
 * each opponent's between their chip and the middle, under the name of who
 * played it. A card slams in (an arc, an impact flash and a puff of dust),
 * and the pile then sweeps to whoever takes it. The Strike's power cut is
 * its own layer (StrikeCut), so the board only shows a chip for it.
 */
export function TrickBoard({ cards, event, names, you, total }: {
  cards: PlayedCard[]; event?: MatchEvent; names: readonly string[]; you: number;
  /** How many seats play, to place the cards round the table (defaults to the names given). */
  total?: number;
}) {
  const led = cards[0]?.card.suit;
  const receiver = event?.event === 'vettu' ? event.receiver : undefined;
  const winner = event?.event === 'trick_discarded' ? event.leader : undefined;
  const players = total ?? names.length;
  const name = (seat: number) => seat === you ? 'You' : names[seat] ?? 'Seat ' + (seat + 1);
  const resolved = receiver !== undefined ? 'pickup' : event?.event === 'trick_discarded' ? 'discard' : undefined;
  const pile = useRef<HTMLUListElement>(null);
  const goes = receiver ?? winner;
  // The sweep ends at the seat that takes the pile. Fallback: straight up or down.
  const fallback = { '--pickup-x': '0px', '--pickup-y': goes === you ? '120px' : '-120px' } as CSSProperties;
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
    {cards.length ? <ul ref={pile} key={resolved ?? 'active'} className="live-pile" data-resolution={resolved} style={fallback}>
      {cards.map(({ card, seat }) => {
        const slot = seatSlot((seat - you + players) % players, players);
        return <li key={cardKey(card)} aria-label={cardKey(card)} data-seat={seat}
          style={{ '--x': slot.card.x + '%', '--y': slot.card.y + '%', '--rot': slot.rot + 'deg' } as CSSProperties}>
          <div className="trick-card" ref={seat === you ? element => landCard(element, cardKey(card)) : undefined}>
            <CardFace card={card} glass />
            <i className="impact" aria-hidden="true" />
            {dust.map(index => <i key={index} className="dust" aria-hidden="true" style={{ '--a': index * 60 + 20 + 'deg' } as CSSProperties} />)}
          </div>
          <small>{name(seat)}</small>
        </li>;
      })}
    </ul> : <p className="trick-empty">Waiting for the lead card</p>}
    <div className="trick-chips">
      {receiver !== undefined && <strong className="trick-chip" data-kind="strike"><CloverIcon name="blades" />Strike</strong>}
      {led && <span className="trick-chip" data-red={led === 'Hearts' || led === 'Diamonds'}>Led <b>{suits[led]} {led}</b></span>}
      {receiver !== undefined && <span className="trick-chip pickup-label">Pile pickup · {name(receiver)}</span>}
    </div>
  </section>;
}
