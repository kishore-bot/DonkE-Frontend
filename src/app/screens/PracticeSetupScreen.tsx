import { CloverHeading } from '../../shared/ui/CloverHeading';
import { CloverIcon, type CloverMark } from '../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';

const BOT_LEVELS = ['Easy', 'Medium', 'Hard'] as const;
export type BotLevel = (typeof BOT_LEVELS)[number];
const levelDetails: Record<BotLevel, { icon: CloverMark; summary: string }> = {
  Easy: { icon: 'book', summary: 'Learn the basics' },
  Medium: { icon: 'clover', summary: 'Balanced play' },
  Hard: { icon: 'blades', summary: 'More tactical opponents' },
};

export function PracticeSetupScreen({ seats, onSeats, botLevel, onBotLevel, onStart }: {
  seats: number; onSeats: (seats: number) => void;
  botLevel: BotLevel; onBotLevel: (level: BotLevel) => void; onStart: () => void;
}) {
  return (
    <ScrollRegion>
      <main className="clover-page practice-page">
        <CloverHeading title="Practice match" description="Play against bots" icon="spade" character="asta" />
        <section className="clover-panel practice-options" aria-label="Match setup">
          <fieldset>
            <legend>Total seats</legend>
            <div className="practice-seats">{[2, 3, 4, 5].map(count =>
              <ExpressivePressable key={count} className="clover-button" label={count + ' Seats'}
                pressed={seats === count} feedback="tap" onPress={() => onSeats(count)}>{count}</ExpressivePressable>)}</div>
          </fieldset>
          <fieldset>
            <legend>Bot difficulty</legend>
            {BOT_LEVELS.map(level =>
              <ExpressivePressable key={level} className="clover-button clover-choice" label={level}
                pressed={botLevel === level} feedback="tap" onPress={() => onBotLevel(level)}>
                <CloverIcon name={levelDetails[level].icon} />
                <span><strong>{level}</strong><small>{levelDetails[level].summary}</small></span>
                <span aria-hidden="true" className="choice-mark">{botLevel === level ? '✓' : '○'}</span>
              </ExpressivePressable>)}
          </fieldset>
        </section>
        <div className="clover-footer">
          <p>You + {seats - 1} {seats === 2 ? 'bot' : 'bots'}</p>
          <ExpressivePressable className="clover-button clover-primary" label="Start practice" feedback="confirm" onPress={onStart}>
            <CloverIcon name="cards" /> Deal &amp; start
          </ExpressivePressable>
        </div>
      </main>
    </ScrollRegion>
  );
}
