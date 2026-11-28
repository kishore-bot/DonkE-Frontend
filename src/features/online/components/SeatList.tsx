import type { View } from '../../../domain/match';
import type { Seat } from '../types';

export function SeatList({ seats, view }: { seats: Seat[]; view: View }) {
  return <div className="seats">{seats.map((item, index) => <div key={index} className={view.turn === index ? 'active' : ''}>
    <strong>{item.display_name}</strong><span>{view.escape_order.includes(index) ? 'Escaped' : view.card_counts[index] + ' cards'}</span>
  </div>)}</div>;
}
