import type { MatchEvent, View } from '../../../domain/match';

/** Per-seat counts from the match events. Strikes are counted for the seat that made them. */
export type Tally = { strikes: number[]; plays: number[] };

export const emptyTally = (seats: number): Tally => ({ strikes: Array(seats).fill(0), plays: Array(seats).fill(0) });

/** Adds a batch of events to a tally. O(events). Returns a new tally. */
export function addEvents(tally: Tally, events: readonly MatchEvent[]): Tally {
  const strikes = [...tally.strikes];
  const plays = [...tally.plays];
  for (const event of events) {
    if (event.event === 'vettu' && event.cutter !== undefined && event.cutter < strikes.length) strikes[event.cutter]!++;
    else if (event.event === 'card_played' && event.seat !== undefined && event.seat < plays.length) plays[event.seat]!++;
  }
  return { strikes, plays };
}

export type SeatInfo = { name: string; art?: string; /** The victory pose, for a hero. */ pose?: string; forfeited?: boolean; own?: boolean };
export type Standing = {
  seat: number; name: string; art?: string; pose?: string; own: boolean; place?: number;
  state: 'escaped' | 'donkey' | 'holding' | 'out'; cardsLeft: number; strikes?: number; plays?: number;
};

/**
 * Everyone's result, best first: the escape order, then players still holding
 * cards by seat, then the Donkey last. O(seats).
 */
export function standings(view: View, seats: readonly SeatInfo[], tally?: Tally): Standing[] {
  const escaped = new Map(view.escape_order.map((seat, index) => [seat, index + 1]));
  const donkey = view.outcome?.reason === 'donkey' ? view.outcome.seat : undefined;
  const order = [...view.escape_order, ...seats.flatMap((_, seat) => escaped.has(seat) || seat === donkey ? [] : [seat])];
  if (donkey !== undefined && !escaped.has(donkey)) order.push(donkey);
  return order.flatMap(seat => {
    const info = seats[seat];
    if (!info) return [];
    const place = escaped.get(seat);
    return [{
      seat, name: info.name, art: info.art, pose: info.pose, own: Boolean(info.own), place,
      state: info.forfeited ? 'out' : place ? 'escaped' : seat === donkey ? 'donkey' : 'holding',
      cardsLeft: view.card_counts[seat] ?? 0, strikes: tally?.strikes[seat], plays: tally?.plays[seat],
    } satisfies Standing];
  });
}

export const ordinal = (place: number) => place + (['th', 'st', 'nd', 'rd'][place % 100 > 10 && place % 100 < 14 ? 0 : place % 10 < 4 ? place % 10 : 0] ?? 'th');

/** Light teasing for the Donkey. English only, nothing cruel. */
export const TAUNTS = [
  'Hee-haw! Those ears suit you.',
  'The cards just were not into you.',
  'Strike first, cry later.',
  'That hand had potential. Honest.',
  'Holding on to those like treasure?',
  'Even a donkey learns a few tricks.',
  'Next deal, play the high cards first!',
] as const;
