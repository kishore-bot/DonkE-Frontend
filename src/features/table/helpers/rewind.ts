import type { View } from '../../../domain/match';
import type { PresentedEvent } from '../hooks/useMatchEvents';

/** Seat counts and escapes as they stood before the moves still to be shown. */
export function seatsBefore(view: View, ahead: readonly PresentedEvent[]) {
  const counts = [...view.card_counts];
  const escaped = new Set(view.escape_order);
  for (const { event } of ahead) {
    if (event.event === 'card_played' && event.seat !== undefined) counts[event.seat] = (counts[event.seat] ?? 0) + 1;
    if (event.event === 'vettu' && event.receiver !== undefined) {
      counts[event.receiver] = Math.max(0, (counts[event.receiver] ?? 0) - (event.pile?.length ?? 0));
    }
    if (event.event === 'player_escaped' && event.seat !== undefined) escaped.delete(event.seat);
  }
  return { counts, escaped };
}
