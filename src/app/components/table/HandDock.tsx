import { cardKey } from '../../../domain/cards';
import type { View } from '../../../domain/match';
import type { usePractice } from '../../../features/practice/hooks/usePractice';
import { PlayerPortrait, type ArenaPortrait } from '../../../features/table/components/ArenaSeats';
import { PlayingCard } from '../../../features/table/components/PlayingCard';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../../shared/ui/ScrollRegion';
import { Text } from '../../../shared/ui/Text';
import { asStoryAttempt } from '../../helpers/storyAttempt';

/** Your hand and the play controls. Legal cards come first. */
export function HandDock({ view, game, portrait, name, practice, onViewResult }: {
  view: View; game: ReturnType<typeof usePractice>; portrait: ArenaPortrait; name: string; practice: boolean; onViewResult: () => void;
}) {
  const storyAttempt = asStoryAttempt(game.session);
  const events = game.session?.events ?? [];
  const legalCards = new Set(view.legal_moves.map(cardKey));
  const orderedHand = [
    ...view.hand.filter(card => legalCards.has(cardKey(card))),
    ...view.hand.filter(card => !legalCards.has(cardKey(card))),
  ];
  const strikeCall = events.find(event => event.event === 'strike_call_resolved');
  return (
    <section className="arena-dock" aria-label="Hand and actions">
      {view.outcome ? <ExpressivePressable className="arena-play" feedback="confirm" onPress={onViewResult}>View result</ExpressivePressable> : <>
        <div className="arena-dock-heading">
          <PlayerPortrait portrait={portrait} name={name} count={view.hand.length} active={view.turn === 0}
            playable={view.turn === 0 ? legalCards.size : undefined} />
          {view.version === 0 && <Text style={{ color: '#ffe2aa', fontSize: '.8rem' }}>Open with the Ace of spades</Text>}
        </div>
        {storyAttempt?.can_call_strike && <label className="strike-call">
          <input type="checkbox" checked={game.callStrike} disabled={game.busy || Boolean(game.pending)}
            onChange={event => game.setCallStrike(event.target.checked)} /> Call your Strike before leading
        </label>}
        {strikeCall && <p className="strike-call" role="status">
          {strikeCall.success ? 'Strike call landed' : 'Strike call missed'}
        </p>}
        <ScrollRegion horizontal contentStyle={{ gap: 7, paddingBlock: '11px 7px' }}>
          {orderedHand.map(card => {
            const key = cardKey(card);
            const legal = legalCards.has(key);
            return <PlayingCard key={key} label={key} card={card}
              playable={legal} selected={game.selected && cardKey(game.selected) === cardKey(card)}
              onPress={legal && !game.busy && !game.pending ? () => game.setSelected(card) : undefined} />;
          })}
        </ScrollRegion>
        <div className="arena-dock-actions">
          <ExpressivePressable className="arena-play" feedback="confirm"
            disabled={game.busy || (!game.pending && !game.selected)} onPress={game.submit}>
            {practice && <CloverIcon name="clover" />}{game.pending ? 'Retry move' : 'Play card'}
          </ExpressivePressable>
          <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" disabled={game.busy || Boolean(game.pending) || !legalCards.size}
            onPress={game.askHint}>{practice && <CloverIcon name="hint" />}Hint</ExpressivePressable>
          {game.pending && !game.busy && <ExpressivePressable className="arena-control" onPress={game.resync}>Refresh table</ExpressivePressable>}
        </div>
      </>}
    </section>
  );
}
