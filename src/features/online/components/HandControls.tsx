import { useRef, useState, type ReactNode } from 'react';
import { cardKey } from '../../../domain/cards';
import type { Card, View } from '../../../domain/match';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { usePlayerCardSkin } from '../../progress/components/PlayerEquipment';
import { PlayerPortrait, type ArenaPortrait } from '../../table/components/ArenaSeats';
import { CardFace } from '../../table/components/CardFace';
import { HandSort } from '../../table/components/HandSort';
import { SwipeCard } from '../../table/components/SwipeCard';
import { launchCard } from '../../table/helpers/cardFlight';
import { sortCards } from '../../table/helpers/sortCards';
import { readHandPreferences, saveHandPreferences, type HandOrder, type HandPreferences } from '../helpers/matchPreferences';

const orders = [['suit', 'Suit'], ['ascending', 'Ascending'], ['descending', 'Descending'], ['custom', 'Custom']] as const;

export function HandControls({ playerId, gameId, view, preparing, playable, pending, selected, playerName, portrait, characterId, characterName, tools, onSelect, onPlay }: {
  playerId: string; gameId: string;
  view: View; preparing: boolean; playable: boolean; pending: boolean; selected?: Card;
  playerName: string; portrait: ArenaPortrait; tools: ReactNode;
  characterId?: string | null; characterName?: string | null;
  onSelect: (card: Card) => void; onPlay: (swiped?: Card) => void;
}) {
  const [preferences, setPreferences] = useState(() => readHandPreferences(playerId, gameId));
  const skin = usePlayerCardSkin();
  const { order, custom } = preferences;
  const [arranging, setArranging] = useState(false);
  const [picked, setPicked] = useState<string>();
  const drag = useRef<string | undefined>(undefined);
  const sorting = order === 'custom' && (preparing || arranging);
  const legal = new Set(view.legal_moves.map(cardKey));
  const customPositions = new Map(custom.map((key, index) => [key, index]));
  const position = (card: Card) => customPositions.get(cardKey(card)) ?? custom.length;
  const hand = order === 'custom' ? [...view.hand].sort((left, right) => position(left) - position(right))
    : sortCards(view.hand, order);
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

  const dock = useRef<HTMLElement>(null);
  // Remember the card's place in the hand, so it can fly to the table when it is played.
  const play = (card?: Card) => {
    const played = card ?? selected;
    if (played) launchCard(dock.current, cardKey(played));
    onPlay(card);
  };
  return <section ref={dock} className="arena-dock online-hand" aria-label="Hand and actions" data-preparing={preparing}>
    <div className="hand-toolbar">
      <PlayerPortrait playerId={playerId} portrait={portrait} name={playerName} count={hand.length} active={playable} characterId={characterId} characterName={characterName}
        playable={playable ? legal.size : undefined} />
    </div>
    <HandSort options={orders} value={order} onChange={changeOrder} />
    {order === 'custom' && !preparing && <button type="button" className="arrange-toggle" onClick={() => setArranging(!arranging)}>
      {arranging ? 'Done arranging' : 'Arrange cards'}
    </button>}
    {sorting && <div className="hand-arrange" role="group" aria-label="Reorder selected card">
      <button type="button" disabled={pickedIndex <= 0} onClick={() => picked && move(picked, pickedIndex - 1)}>Move left</button>
      <button type="button" disabled={pickedIndex < 0 || pickedIndex === keys.length - 1} onClick={() => picked && move(picked, pickedIndex + 1)}>Move right</button>
    </div>}
    <div className="hand live-hand-grid" aria-label="Your hand">{hand.map((card, index) => {
      const key = cardKey(card);
      const ready = !sorting && !preparing && playable && !pending && legal.has(key);
      return <SwipeCard key={key} index={index} onSwipe={ready ? () => play(card) : undefined}><button type="button" aria-label={key} data-touch-sound="card"
        data-legal={playable && legal.has(key)} disabled={!sorting && (!playable || pending || !legal.has(key))}
        aria-pressed={sorting ? picked === key : Boolean(selected && cardKey(selected) === key)}
        draggable={sorting} onDragStart={() => { drag.current = key; setPicked(key); }}
        onDragEnd={() => { drag.current = undefined; }}
        onDragOver={event => { if (sorting) event.preventDefault(); }}
        onDrop={event => { event.preventDefault(); if (sorting && drag.current) move(drag.current, index); }}
        onClick={() => sorting ? setPicked(key) : onSelect(card)}><CardFace card={card} skin={skin} /></button></SwipeCard>;
    })}</div>
    {preparing ? <p className="hand-prep-note"><CloverIcon name="clock" />Play begins automatically when the timer ends.</p> : <>
      <p className="hand-hint">Swipe a card up to play it</p>
      <div className="arena-dock-actions">
        {tools}
        <ExpressivePressable className="arena-play" feedback="confirm" sound="play-card" pending={pending}
          disabled={sorting || !playable || pending || !selected || !legal.has(cardKey(selected))} onPress={() => play()}>
          <CloverIcon name="clover" />{pending ? 'Sending move…' : 'Play card'}
        </ExpressivePressable>
      </div>
    </>}
  </section>;
}
