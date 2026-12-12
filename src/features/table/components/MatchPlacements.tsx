import type { View } from '../../../domain/match';
import { PlayerTitle } from '../../finals/components/PlayerTitles';
import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { portraitAsset, seatPortrait, type ArenaPlayerPortrait } from './ArenaSeats';
import { MatchCharacterAvatar } from './MatchCharacterAvatar';

type PlacementSeat = { playerId?: string | null; name: string; bot?: boolean; forfeited?: boolean; characterId?: string | null };

export function MatchPlacements({ view, seats, playerSeat, playerPortrait }: {
  view: View; seats: PlacementSeat[]; playerSeat: number; playerPortrait?: ArenaPlayerPortrait;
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
      const donkey = index === last && !seat.forfeited && !place;
      const state = seat.forfeited ? 'Forfeited' : place ? 'Escaped' : donkey ? 'Donkey' : count + ' cards left';
      const relativeSeat = (index - playerSeat + seats.length) % seats.length;
      return <li key={index} data-place={place} data-state={seat.forfeited ? 'out' : place ? 'escaped' : donkey ? 'donkey' : 'holding'} data-own={own}>
        <span className="placement-number">{place ?? (index === last ? '−' : '·')}</span>
        {seat.characterId ? <MatchCharacterAvatar id={seat.characterId} />
          : <CloverAvatar name={seat.name} player={own} src={seat.bot ? portraitAsset(seatPortrait(relativeSeat, playerPortrait)) : undefined} />}
        <strong>{own ? 'You' : seat.name}<PlayerTitle playerId={seat.playerId} /></strong>
        <small>{state}</small>
      </li>;
    })}
  </ol>;
}
