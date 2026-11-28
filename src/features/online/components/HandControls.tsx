import { useRef, useState } from 'react';
import { cardKey } from '../../../domain/cards';
import type { Card, View } from '../../../domain/match';
import { CardFace } from '../../table/components/CardFace';
import { readHandPreferences, saveHandPreferences, type HandOrder, type HandPreferences } from '../helpers/matchPreferences';

const ranks = ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King', 'Ace'];
const suits: Card['suit'][] = ['Spades', 'Hearts', 'Diamonds', 'Clubs'];
export function HandControls({ playerId, gameId, view, preparing, playable, pending, selected, onSelect, onPlay }: {
  playerId: string; gameId: string;
  view: View; preparing: boolean; playable: boolean; pending: boolean; selected?: Card;
  onSelect: (card: Card) => void; onPlay: () => void;
}) {
  const [preferences, setPreferences] = useState(() => readHandPreferences(playerId, gameId));
  const { order, custom } = preferences;
  const [arranging, setArranging] = useState(false);
  const [picked, setPicked] = useState<string>();
  const drag = useRef<string | undefined>(undefined);
  const sorting = order === 'custom' && (preparing || arranging);
  const legal = new Set(view.legal_moves.map(cardKey));
  const customPositions = new Map(custom.map((key, index) => [key, index]));
  const hand = [...view.hand].sort((left, right) => {
    if (order === 'custom') {
      return (customPositions.get(cardKey(left)) ?? custom.length) - (customPositions.get(cardKey(right)) ?? custom.length);
    }
    return (order === 'ascending' ? 1 : -1) * (ranks.indexOf(left.rank) - ranks.indexOf(right.rank))
      || suits.indexOf(left.suit) - suits.indexOf(right.suit);
  });
  const keys = hand.map(cardKey);
  const pickedIndex = picked ? keys.indexOf(picked) : -1;

  function changePreferences(next: HandPreferences) {
    setPreferences(next);
    saveHandPreferences(playerId, gameId, next);
  }

  function move(key: string, target: number) {
    const from = keys.indexOf(key);
    if (from < 0 || target < 0 || target >= keys.length || from === target) return;
    const next = keys.slice();
    next.splice(from, 1);
    next.splice(target, 0, key);
    changePreferences({ order, custom: next });
  }

  return <section className="controls online-hand" data-preparing={preparing}>
    <div className="hand-toolbar">
      <strong>Your hand <span>{hand.length}</span></strong>
      <label>Sort <select value={order} onChange={event => {
        const next = event.target.value as HandOrder;
        changePreferences({ order: next, custom: next === 'custom' && !custom.length ? keys : custom });
        setArranging(false);
      }}>
        <option value="ascending">Ascending</option><option value="descending">Descending</option><option value="custom">Custom</option>
      </select></label>
    </div>
    {order === 'custom' && !preparing && <button type="button" className="arrange-toggle" onClick={() => setArranging(!arranging)}>
      {arranging ? 'Done arranging' : 'Arrange cards'}
    </button>}
    {sorting && <div className="hand-arrange" role="group" aria-label="Reorder selected card">
      <button type="button" disabled={pickedIndex <= 0} onClick={() => picked && move(picked, pickedIndex - 1)}>Move left</button>
      <button type="button" disabled={pickedIndex < 0 || pickedIndex === keys.length - 1} onClick={() => picked && move(picked, pickedIndex + 1)}>Move right</button>
    </div>}
    <div className="hand live-hand-grid" aria-label="Your hand">{hand.map((card, index) => {
      const key = cardKey(card);
      return <button key={key} type="button" aria-label={key}
        data-legal={playable && legal.has(key)} disabled={!sorting && (!playable || pending || !legal.has(key))}
        aria-pressed={sorting ? picked === key : Boolean(selected && cardKey(selected) === key)}
        draggable={sorting} onDragStart={() => { drag.current = key; setPicked(key); }}
        onDragEnd={() => { drag.current = undefined; }}
        onDragOver={event => { if (sorting) event.preventDefault(); }}
        onDrop={event => { event.preventDefault(); if (sorting && drag.current) move(drag.current, index); }}
        onClick={() => sorting ? setPicked(key) : onSelect(card)}><CardFace card={card} /></button>;
    })}</div>
    {!preparing && <button className="primary wide" disabled={sorting || !playable || pending || !selected || !legal.has(cardKey(selected))} onClick={onPlay}>
      {pending ? 'Sending move…' : 'Play card'}
    </button>}
  </section>;
}
