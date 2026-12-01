import type { Session } from '../../features/auth/types';
import type { usePractice } from '../../features/practice/hooks/usePractice';
import { CampaignResult } from '../../features/story/components/CampaignResult';
import { SceneCue } from '../../features/story/components/SceneCue';
import { ShareChallenge } from '../../features/story/components/ShareChallenge';
import { StandoutStrike } from '../../features/story/components/StandoutStrike';
import { StoryCoach } from '../../features/story/components/StoryCoach';
import { StoryReceipt } from '../../features/story/components/StoryReceipt';
import { StoryScene } from '../../features/story/components/StoryScene';
import { MatchPlacements } from '../../features/table/components/MatchPlacements';
import type { CampaignDuel, StoryEntry } from '../../features/story/types';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CloverHeading } from '../../shared/ui/CloverHeading';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { CredActionButton } from '../../shared/ui/CredActionButton';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { asStoryAttempt } from '../helpers/storyAttempt';
import { styles } from '../styles/styles';

export function ResultScreen({ theme, game, session, duel, practice, onDuel, onNextChapter, onStory, onPlayAgain, onCampaign, onHome }: {
  theme: TableTheme; game: ReturnType<typeof usePractice>; session?: Session; duel?: CampaignDuel; practice: boolean;
  onDuel: (duel: CampaignDuel) => void; onNextChapter: (duel: CampaignDuel) => void;
  onStory: (entry: StoryEntry) => void; onPlayAgain: () => void; onCampaign: () => void; onHome: () => void;
}) {
  const view = game.session?.view;
  const storyAttempt = asStoryAttempt(game.session);
  const story = game.story;
  const comparison = story && 'comparison' in story ? story.comparison : undefined;
  const title = view?.outcome?.reason === 'all_safe' ? 'Everyone escaped'
    : view?.outcome?.reason === 'donkey' && view.outcome.seat === 0 ? 'You were the Donkey'
    : view?.escape_order.includes(0) ? 'You escaped' : 'Match finished';
  if (practice) return <ScrollRegion><main className="clover-page match-results">
    <CloverHeading title={title} description="Practice results" icon="crown" art="archive" />
    {view && <MatchPlacements view={view} playerSeat={0} seats={view.card_counts.map((_, index) =>
      ({ name: index === 0 ? 'You' : 'Bot ' + index, bot: index > 0 }))} />}
    <div className="match-result-actions">
      <ExpressivePressable className="clover-button" feedback="tap" onPress={onHome}>Home</ExpressivePressable>
      <ExpressivePressable className="clover-button clover-primary" feedback="confirm" onPress={onPlayAgain}>
        <CloverIcon name="spade" /> Play again
      </ExpressivePressable>
    </div>
  </main></ScrollRegion>;
  if (duel) return <ScrollRegion><main className="clover-page match-results">
    <CampaignResult duel={duel} won={Boolean(view?.escape_order.includes(0))}
      onNext={onNextChapter} onRetry={() => onDuel(duel)} onChapters={onCampaign} />
  </main></ScrollRegion>;
  return (
    <ScrollRegion contentStyle={styles.scrollBody}>
      <CredGlassCard theme={theme} highlighted>
        <Text style={[styles.heroSub, { color: theme.accentGlow }]}>{storyAttempt ? 'STORY RESULT' : 'PRACTICE RESULT'}</Text>
        <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
          {title}
        </Text>
        {storyAttempt?.chapter_title && <Text style={[styles.cardSub, { color: theme.textMuted }]}>{storyAttempt.chapter_title}</Text>}
        {storyAttempt && view?.escape_order.includes(0) && <div className="season-preview">
          <StoryScene scene={storyAttempt} signature={view.version} motion="victory" />
          <SceneCue attempt={storyAttempt} scene="victory" />
        </div>}
        {storyAttempt && <StoryReceipt attempt={storyAttempt} token={session?.access_token} challenge={Boolean(comparison)} archived={Boolean(story && 'archive' in story)} />}
      </CredGlassCard>
      {storyAttempt && view && comparison && <section className="season-panel">
        <h2>Challenge comparison</h2>
        <p>Shared result · {comparison.escaped ? 'Escaped' : 'Caught'} · {comparison.plays} card plays</p>
        <p>Your result · {view.escape_order.includes(0) ? 'Escaped' : 'Caught'} · {view.version} card plays</p>
      </section>}
      {storyAttempt?.rewards_eligible && session && <StandoutStrike key={storyAttempt.game_id} attempt={storyAttempt} token={session.access_token} />}
      {storyAttempt && <ShareChallenge attempt={storyAttempt} />}
      {storyAttempt && <StoryCoach attempt={storyAttempt} />}
      <Block style={{ marginTop: 16, gap: 12 }}>
        <CredActionButton theme={theme} title={storyAttempt ? 'Rematch rival' : 'Play again'}
          onPress={story ? () => onStory(story) : onPlayAgain} />
        {storyAttempt && <CredActionButton theme={theme} primary={false} title="Story mode" onPress={onCampaign} />}
        <CredActionButton theme={theme} primary={false} title="Home" onPress={onHome} />
      </Block>
    </ScrollRegion>
  );
}
