import { useEffect, useRef, useState } from 'react';
import { cardKey } from '../../../domain/cards';
import type { View } from '../../../domain/match';
import type { usePractice } from '../../../features/practice/hooks/usePractice';
import { usePlayerCardSkin } from '../../../features/progress/components/PlayerEquipment';
import { PlayerPortrait, type ArenaPortrait } from '../../../features/table/components/ArenaSeats';
import { HandSort } from '../../../features/table/components/HandSort';
import { PlayingCard } from '../../../features/table/components/PlayingCard';
import { SwipeCard } from '../../../features/table/components/SwipeCard';
import { launchCard } from '../../../features/table/helpers/cardFlight';
import { readSortOrder, saveSortOrder, sortCards, type SortOrder } from '../../../features/table/helpers/sortCards';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../../shared/ui/ScrollRegion';
import { Text } from '../../../shared/ui/Text';
import { asStoryAttempt } from '../../helpers/storyAttempt';

const orders = [['suit', 'Suit'], ['ascending', 'Low to high'], ['descending', 'High to low']] as const;

/** Your sorted hand and the play controls. Swipe a card up, or pick it and press Play. */
export function HandDock({ view, game, portrait, name, playing, practice, onViewResult }: {
  view: View; game: ReturnType<typeof usePractice>; portrait: ArenaPortrait; name: string; playing: boolean;
  practice: boolean; onViewResult: () => void;
}) {
  const [order, setOrder] = useState<SortOrder>(readSortOrder);
  const skin = usePlayerCardSkin();
  const storyAttempt = asStoryAttempt(game.session);
  const events = game.session?.events ?? [];
  const legalCards = new Set(view.legal_moves.map(cardKey));
  const strikeCall = events.find(event => event.event === 'strike_call_resolved');
  // Wait until the other moves have been shown before accepting the next one.
  const locked = playing || game.busy || Boolean(game.pending);
  // A long hand scrolls: on your turn, bring the first playable card into view.
  const dock = useRef<HTMLElement>(null);
  const yourTurn = !locked && view.turn === 0 && !view.outcome;
  useEffect(() => {
    if (!yourTurn) return;
    const card = dock.current?.querySelector('.arena-card.can-play')?.closest<HTMLElement>('.swipe-card');
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    card?.scrollIntoView?.({ inline: 'nearest', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }, [yourTurn, view.version, order]);
  // Remember the card's place in the hand, so it can fly to the table when it is played.
  const play = (card?: typeof game.selected) => {
    const played = card ?? game.selected;
    if (played) launchCard(dock.current, cardKey(played));
    void game.submit(card);
  };
  return (
    <section ref={dock} className="arena-dock" aria-label="Hand and actions" data-own-turn={yourTurn || undefined}>
      {view.outcome && !playing ? <ExpressivePressable className="arena-play" feedback="confirm" onPress={onViewResult}>View result</ExpressivePressable> : <>
        <div className="arena-dock-heading">
          <PlayerPortrait portrait={portrait} name={name} count={view.hand.length} active={!playing && view.turn === 0}
            playable={!playing && view.turn === 0 ? legalCards.size : undefined} />
          {view.version === 0 && <Text style={{ color: '#ffe2aa', fontSize: '.8rem' }}>Open with the Ace of spades</Text>}
        </div>
        {storyAttempt?.can_call_strike && <label className="strike-call">
          <input type="checkbox" checked={game.callStrike} disabled={locked}
            onChange={event => game.setCallStrike(event.target.checked)} /> Call your Strike before leading
        </label>}
        {strikeCall && !playing && <p className="strike-call" role="status">
          {strikeCall.success ? 'Strike call landed' : 'Strike call missed'}
        </p>}
        <HandSort options={orders} value={order} onChange={next => { setOrder(next); saveSortOrder(next); }} />
        <ScrollRegion horizontal contentStyle={{ gap: 7, paddingBlock: '11px 7px' }}>
          {sortCards(view.hand, order).map((card, index) => {
            const key = cardKey(card);
            const ready = legalCards.has(key) && !locked;
            const chosen = Boolean(game.selected && cardKey(game.selected) === key);
            return <SwipeCard key={key} index={index} cardKey={key} dealId={game.session?.game_id}
              onSwipe={ready ? () => play(card) : undefined} blocked={!ready}>
              <PlayingCard label={key} card={card} skin={skin} playable={legalCards.has(key)} selected={chosen}
                // A second press on the picked card plays it, for screen readers that activate with a click.
                onPress={ready ? () => (chosen ? play(card) : game.setSelected(card)) : undefined} />
            </SwipeCard>;
          })}
        </ScrollRegion>
        <p className="hand-hint">Drag a card onto the table to play it</p>
        <div className="arena-dock-actions">
          {game.pending && <ExpressivePressable className="arena-play" feedback="confirm" sound="play-card"
            pending={game.busy} disabled={playing} onPress={() => play()}>Retry move</ExpressivePressable>}
          <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" disabled={locked || !legalCards.size}
            onPress={game.askHint}>{practice && <CloverIcon name="hint" />}Hint</ExpressivePressable>
          {game.pending && !game.busy && <ExpressivePressable className="arena-control" onPress={game.resync}>Refresh table</ExpressivePressable>}
        </div>
      </>}
    </section>
  );
}
