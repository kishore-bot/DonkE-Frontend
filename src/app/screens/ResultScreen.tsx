import type { Session } from '../../features/auth/types';
import type { usePractice } from '../../features/practice/hooks/usePractice';
import { CampaignResult } from '../../features/story/components/CampaignResult';
import { SceneCue } from '../../features/story/components/SceneCue';
import { ShareChallenge } from '../../features/story/components/ShareChallenge';
import { StandoutStrike } from '../../features/story/components/StandoutStrike';
import { StoryCoach } from '../../features/story/components/StoryCoach';
import { StoryReceipt } from '../../features/story/components/StoryReceipt';
import { StoryScene } from '../../features/story/components/StoryScene';
import { ROYAL_TRIALS_PACK, royalTrial } from '../../features/story/content/royalTrials';
import { portraitName, seatPortrait } from '../../features/table/components/ArenaSeats';
import { MatchPlacements } from '../../features/table/components/MatchPlacements';
import type { CampaignDuel, StoryEntry } from '../../features/story/types';
import { CloverHeading } from '../../shared/ui/CloverHeading';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { asStoryAttempt } from '../helpers/storyAttempt';

export function ResultScreen({ game, session, duel, practice, onDuel, onNextChapter, onStory, onPlayAgain, onCampaign, onHome }: {
  game: ReturnType<typeof usePractice>; session?: Session; duel?: CampaignDuel; practice: boolean;
  onDuel: (duel: CampaignDuel) => void; onNextChapter: (duel: CampaignDuel) => void;
  onStory: (entry: StoryEntry) => void; onPlayAgain: () => void; onCampaign: () => void; onHome: () => void;
}) {
  const view = game.session?.view;
  const storyAttempt = asStoryAttempt(game.session);
  const trial = storyAttempt?.pack_key === ROYAL_TRIALS_PACK ? royalTrial(storyAttempt.chapter_id) : undefined;
  const trialEscaped = Boolean(view?.escape_order.includes(0));
  const trialCleared = trialEscaped && storyAttempt?.objective?.met === true;
  const trialLines = trial && (!trialEscaped ? trial.lose : trialCleared ? trial.win : undefined);
  const story = game.story;
  const comparison = story && 'comparison' in story ? story.comparison : undefined;
  const title = view?.outcome?.reason === 'all_safe' ? 'Everyone escaped'
    : view?.outcome?.reason === 'donkey' && view.outcome.seat === 0 ? 'You were the Donkey'
    : view?.escape_order.includes(0) ? 'You escaped' : 'Match finished';
  const donkey = view?.outcome?.reason === 'donkey' && view.outcome.seat === 0;
  if (practice) return <ScrollRegion><main className="clover-page match-results" data-donkey={donkey}>
    <CloverHeading title={title} description={donkey ? 'Practice results · better luck next deal' : 'Practice results'}
      icon={donkey ? 'cards' : 'crown'} art="archive" character={donkey ? 'asta' : 'yuno'} />
    {donkey && <p className="donkey-stamp" aria-hidden="true"><span>Donkey</span></p>}
    {view && <MatchPlacements view={view} playerSeat={0} seats={view.card_counts.map((_, index) =>
      ({ name: index === 0 ? 'You' : portraitName(seatPortrait(index)), bot: index > 0 }))} />}
    <div className="match-result-actions">
      <ExpressivePressable className="clover-button" feedback="tap" onPress={onHome}>Home</ExpressivePressable>
      <ExpressivePressable className="clover-button clover-primary" feedback="confirm" onPress={onPlayAgain}>
        <CloverIcon name="spade" /> Play again
      </ExpressivePressable>
    </div>
  </main></ScrollRegion>;
  if (duel) return <ScrollRegion><main className="clover-page match-results">
    <CampaignResult duel={duel} account={Boolean(session)} won={Boolean(view?.escape_order.includes(0) || view?.outcome?.reason === 'all_safe')}
      onNext={onNextChapter} onRetry={() => onDuel(duel)} onChapters={onCampaign} />
  </main></ScrollRegion>;
  return (
    <ScrollRegion><main className="clover-page match-results">
      <CloverHeading title={title} description={storyAttempt ? 'Story result' : 'Practice result'} icon="crown" art="archive" character="yuno" />
      <section className="clover-panel story-result-summary" aria-label="Result summary">
        {storyAttempt?.chapter_title && <p>{storyAttempt.chapter_title}</p>}
        {storyAttempt && view?.escape_order.includes(0) && <div className="season-preview">
          <StoryScene scene={storyAttempt} signature={view.version} motion="victory" />
          <SceneCue attempt={storyAttempt} scene="victory" />
        </div>}
        {storyAttempt && <StoryReceipt attempt={storyAttempt} token={session?.access_token} challenge={Boolean(comparison)} archived={Boolean(story && 'archive' in story)} />}
      </section>
      {trialLines && <section className="clover-panel story-result-summary" aria-label={trialCleared ? 'Trial clear dialogue' : 'Trial loss dialogue'}>
        {trialLines.map(line => <p key={line.text}><strong>{line.who === 'Narrator' ? '' : line.who + ' · '}</strong>{line.text}</p>)}
      </section>}
      {storyAttempt && view && comparison && <section className="season-panel">
        <h2>Challenge comparison</h2>
        <p>Shared result · {comparison.escaped ? 'Escaped' : 'Caught'} · {comparison.plays} card plays</p>
        <p>Your result · {view.escape_order.includes(0) ? 'Escaped' : 'Caught'} · {view.version} card plays</p>
      </section>}
      {storyAttempt?.rewards_eligible && session && <StandoutStrike key={storyAttempt.game_id} attempt={storyAttempt} token={session.access_token} />}
      {storyAttempt && <ShareChallenge attempt={storyAttempt} />}
      {storyAttempt && <StoryCoach attempt={storyAttempt} />}
      <div className="story-result-actions">
        <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onHome}>Home</ExpressivePressable>
        {storyAttempt && <ExpressivePressable className="clover-button" feedback="tap" onPress={onCampaign}>Story mode</ExpressivePressable>}
        <ExpressivePressable className="clover-button clover-primary" feedback="confirm"
          onPress={story ? () => onStory(story) : onPlayAgain}>{storyAttempt ? 'Rematch rival' : 'Play again'}</ExpressivePressable>
      </div>
    </main></ScrollRegion>
  );
}
