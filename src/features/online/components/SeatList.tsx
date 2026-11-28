import type { View } from '../../../domain/match';
import type { Seat } from '../types';

export function SeatList({ seats, view, you }: { seats: Seat[]; view: View; you: number }) {
  return <ul className="match-seats" aria-label="Players">{seats.map((item, index) => <li key={index} data-turn={view.turn === index}>
    <span className="seat-tag">{index === you ? item.bot ? 'Your seat · Bot' : 'You' : item.bot ? 'Bot · Seat ' + (index + 1) : 'Seat ' + (index + 1)}</span>
    {index !== you && <strong>{item.display_name}</strong>}
    <span>{view.escape_order.includes(index) ? 'Escaped' : view.card_counts[index] + ' cards'}</span>
    {view.turn === index && <span className="seat-turn">Playing</span>}
  </li>)}</ul>;
}
