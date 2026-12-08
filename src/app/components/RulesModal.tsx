import { CardFace } from '../../features/table/components/CardFace';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { RulesDialog } from './RulesDialog';

export function RulesModal({ visible, onDismiss, onTour }: {
  visible: boolean; onDismiss: () => void;
  /** Restarts the home tour; offered only where the tour can run. */
  onTour?: () => void;
}) {
  return <RulesDialog visible={visible} onDismiss={onDismiss}>
    <section className="arena-rules-panel clover-rules">
      <header><CloverIcon name="book" /><h2>How to play DonKE</h2></header>
      <ol className="rule-cards">
        <li><CardFace card={{ rank: 'Ace', suit: 'Spades' }} /><div><strong>Open</strong><p>The Ace of Spades opens the first trick.</p></div></li>
        <li><CardFace card={{ rank: 'Queen', suit: 'Clubs' }} /><div><strong>Follow suit</strong><p>Play a card of the led suit whenever you can.</p></div></li>
        <li><CloverIcon name="blades" /><div><strong>Strike</strong><p>Can’t follow suit? Play another suit to Strike. The highest card of the led suit picks up the pile.</p></div></li>
        <li><CloverIcon name="clover" /><div><strong>Escape</strong><p>Empty your hand to escape. The last player holding cards is the Donkey.</p></div></li>
      </ol>
      <div className="rules-actions">
        {onTour && <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onTour}>Take the tour</ExpressivePressable>}
        <ExpressivePressable className="clover-button clover-primary" feedback="tap" onPress={onDismiss}>Got it</ExpressivePressable>
      </div>
    </section>
  </RulesDialog>;
}
