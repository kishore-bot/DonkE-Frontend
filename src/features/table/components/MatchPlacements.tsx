import type { View } from '../../../domain/match';
import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { portraitAsset, seatPortrait } from './ArenaSeats';

type PlacementSeat = { name: string; bot?: boolean; forfeited?: boolean };

export function MatchPlacements({ view, seats, playerSeat }: {
  view: View; seats: PlacementSeat[]; playerSeat: number;
}) {
  const escaped = new Map(view.escape_order.map((seat, index) => [seat, index + 1]));
  const last = view.outcome?.reason === 'donkey' ? view.outcome.seat : undefined;
  const order = [...view.escape_order, ...seats.flatMap((_, index) => escaped.has(index) || index === last ? [] : [index])];
  if (last !== undefined && !escaped.has(last)) order.push(last);
  return <ol className="match-placements" aria-label="Match placements">
    {order.map(index => {
      const seat = seats[index];
      if (!seat) return null;
      const place = escaped.get(index);
      const own = index === playerSeat;
      const count = view.card_counts[index] ?? 0;
      const state = seat.forfeited ? 'Forfeited' : place ? 'Escaped' : index === last ? 'Last player' : count + ' cards left';
      return <li key={index} data-state={seat.forfeited ? 'out' : place ? 'escaped' : index === last ? 'out' : 'holding'} data-own={own}>
        <span className="placement-number">{place ?? (index === last ? '−' : '·')}</span>
        <CloverAvatar name={seat.name} player={own} src={seat.bot ? portraitAsset(seatPortrait(index)) : undefined} />
        <strong>{own ? 'You' : seat.name}</strong>
        <small>{state}</small>
      </li>;
    })}
  </ol>;
}
