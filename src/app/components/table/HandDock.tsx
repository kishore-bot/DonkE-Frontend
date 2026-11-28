import { cardKey, rankLabel, suits } from '../../../domain/cards';
import type { View } from '../../../domain/match';
import type { usePractice } from '../../../features/practice/hooks/usePractice';
import { PlayingCard } from '../../../features/table/components/PlayingCard';
import type { TableTheme } from '../../../shared/theme/tableThemes';
import { Block } from '../../../shared/ui/Block';
import { CredActionButton } from '../../../shared/ui/CredActionButton';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../../shared/ui/ScrollRegion';
import { Text } from '../../../shared/ui/Text';
import { asStoryAttempt } from '../../helpers/storyAttempt';
import { styles } from '../../styles/styles';

/** Your hand and the play controls. Legal cards come first. */
export function HandDock({ theme, view, game, onViewResult }: {
  theme: TableTheme; view: View; game: ReturnType<typeof usePractice>; onViewResult: () => void;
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
    <Block style={[styles.bottomHandDock, { backgroundColor: theme.bgElevated, borderColor: theme.glassBorder }]}>
      {view.outcome ? <CredActionButton theme={theme} title="View result" onPress={onViewResult} /> : <>
        <Block style={styles.rowBetween}>
          <Text style={{ color: theme.secondary, fontWeight: '900' }}>{view.version === 0 ? 'Open with the Ace of spades' : view.turn === 0 ? 'Your turn · ' + legalCards.size + ' playable' : 'Waiting for the table'}</Text>
          <ExpressivePressable disabled={game.busy || Boolean(game.pending)} onPress={game.askHint}>
            <Text style={{ color: '#34D399', fontWeight: '800' }}>Hint</Text>
          </ExpressivePressable>
        </Block>
        {storyAttempt?.can_call_strike && <label className="strike-call">
          <input type="checkbox" checked={game.callStrike} disabled={game.busy || Boolean(game.pending)}
            onChange={event => game.setCallStrike(event.target.checked)} /> Call your Strike before leading
        </label>}
        {strikeCall && <p className="strike-call" role="status">
          {strikeCall.success ? 'Strike call landed' : 'Strike call missed'}
        </p>}
        <ScrollRegion horizontal contentStyle={{ gap: 10, paddingBlock: 16 }}>
          {orderedHand.map(card => {
            const key = cardKey(card);
            const legal = legalCards.has(key);
            return <PlayingCard key={key} label={key} rank={rankLabel(card.rank)} suit={suits[card.suit]}
              playable={legal} selected={game.selected && cardKey(game.selected) === cardKey(card)}
              onPress={legal && !game.busy && !game.pending ? () => game.setSelected(card) : undefined} />;
          })}
        </ScrollRegion>
        <CredActionButton theme={theme} title={game.pending ? 'Retry move' : 'Play card'}
          disabled={game.busy || (!game.pending && !game.selected)} onPress={game.submit} />
        {game.pending && !game.busy && <CredActionButton theme={theme} primary={false} title="Refresh table" onPress={game.resync} />}
      </>}
    </Block>
  );
}
