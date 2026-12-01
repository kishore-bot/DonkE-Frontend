import { cardKey } from '../../../domain/cards';
import type { MatchEvent } from '../../../domain/match';

/** One sentence saying who did what. `names` is indexed by seat. */
export function matchEventLabel(event: MatchEvent, names: readonly string[], you: number): string {
  const label = (seat?: number) => seat === you ? 'You' : (seat === undefined ? 'A player' : names[seat] ?? 'Seat ' + (seat + 1));
  switch (event.event) {
    case 'card_played': return event.card ? label(event.seat) + (event.auto ? ' auto-played ' : ' played ') + cardKey(event.card) : '';
    case 'vettu': return 'Strike! ' + label(event.cutter) + ' cut. ' + label(event.receiver) + ' picked up ' + (event.pile?.length ?? 0) + ' cards.';
    case 'trick_discarded': return label(event.leader) + ' won the trick. The pile was discarded.';
    case 'player_escaped': return label(event.seat) + ' escaped.';
    case 'turn_timed_out': return 'Time expired for ' + (event.seat === you ? 'you' : label(event.seat)) + '.';
    case 'seat_taken_over': return 'A bot took over ' + (event.seat === you ? 'your seat.' : label(event.seat) + '’s seat.');
    case 'persona_line': {
      const lines: Record<string, string> = { cut: 'Strike! Take the pile.', picked: 'That pickup changes things.', escaped: 'I’m out!' };
      return label(event.seat) + ' · ' + (lines[event.line ?? ''] ?? 'Well played.');
    }
    case 'game_finished': return 'Match complete.';
    default: return '';
  }
}
