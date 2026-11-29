import { useRef, useState, type ReactNode } from 'react';
import { cardKey } from '../../../domain/cards';
import type { Card, View } from '../../../domain/match';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { PlayerPortrait, type ArenaPortrait } from '../../table/components/ArenaSeats';
import { CardFace } from '../../table/components/CardFace';
import { readHandPreferences, saveHandPreferences, type HandOrder, type HandPreferences } from '../helpers/matchPreferences';

const ranks = ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King', 'Ace'];
const suits: Card['suit'][] = ['Spades', 'Hearts', 'Diamonds', 'Clubs'];
const orders: Record<HandOrder, string> = { ascending: 'Ascending', descending: 'Descending', custom: 'Custom' };
export function HandControls({ playerId, gameId, view, preparing, playable, pending, selected, playerName, portrait, characterId, characterName, tools, onSelect, onPlay }: {
  playerId: string; gameId: string;
  view: View; preparing: boolean; playable: boolean; pending: boolean; selected?: Card;
  playerName: string; portrait: ArenaPortrait; tools: ReactNode;
  characterId?: string | null; characterName?: string | null;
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

  function changeOrder(next: HandOrder) {
    changePreferences({ order: next, custom: next === 'custom' && !custom.length ? keys : custom });
    setArranging(false);
    setPicked(undefined);
  }

  function move(key: string, target: number) {
    const from = keys.indexOf(key);
    if (from < 0 || target < 0 || target >= keys.length || from === target) return;
    const next = keys.slice();
    next.splice(from, 1);
    next.splice(target, 0, key);
    changePreferences({ order, custom: next });
  }

  return <section className="arena-dock online-hand" aria-label="Hand and actions" data-preparing={preparing}>
    <div className="hand-toolbar">
      <PlayerPortrait portrait={portrait} name={playerName} count={hand.length} active={playable} characterId={characterId} characterName={characterName}
        playable={playable ? legal.size : undefined} />
      {!preparing && <label>Sort <select value={order} onChange={event => changeOrder(event.target.value as HandOrder)}>
        {(Object.keys(orders) as HandOrder[]).map(value => <option key={value} value={value}>{orders[value]}</option>)}
      </select></label>}
    </div>
    {preparing && <div className="hand-order" role="group" aria-label="Sort hand">
      {(Object.keys(orders) as HandOrder[]).map(value =>
        <ExpressivePressable key={value} className="clover-button" feedback="tap" pressed={order === value}
          onPress={() => changeOrder(value)}>{orders[value]}</ExpressivePressable>)}
    </div>}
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
    {preparing ? <p className="hand-prep-note"><CloverIcon name="clock" />Play begins automatically when the timer ends.</p> : <div className="arena-dock-actions">
      {tools}
      <ExpressivePressable className="arena-play" feedback="confirm"
        disabled={sorting || !playable || pending || !selected || !legal.has(cardKey(selected))} onPress={onPlay}>
        <CloverIcon name="clover" />{pending ? 'Sending move…' : 'Play card'}
      </ExpressivePressable>
    </div>}
  </section>;
}
