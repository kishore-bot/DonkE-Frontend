import { cardKey } from '../../../domain/cards';
import type { Card, View } from '../../../domain/match';
import { CardFace } from '../../table/components/CardFace';

export function HandControls({ view, seat, connected, pending, selected, onSelect, onPlay }: {
  view: View; seat?: number; connected: boolean; pending: boolean; selected?: Card;
  onSelect: (card: Card) => void; onPlay: () => void;
}) {
  const legal = (card: Card) => view.legal_moves.some(move => cardKey(move) === cardKey(card));
  return <section className="controls">
    <p role="status">{!connected ? 'Restoring the table…' : pending ? 'Sending move…' : view.turn === seat ? 'Your turn' : 'Waiting for the table'}</p>
    <div className="hand" aria-label="Your hand">{view.hand.map(card => <button key={cardKey(card)} aria-label={cardKey(card)}
      disabled={!connected || pending || !legal(card)} aria-pressed={selected && cardKey(selected) === cardKey(card)}
      onClick={() => onSelect(card)}><CardFace card={card} /></button>)}</div>
    <button className="primary wide" disabled={!connected || pending || !selected || !legal(selected)} onClick={onPlay}>Play card</button>
  </section>;
}
