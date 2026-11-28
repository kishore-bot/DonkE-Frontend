import type { Session } from '../../features/auth/types';
import type { usePractice } from '../../features/practice/hooks/usePractice';
import { SceneCue } from '../../features/story/components/SceneCue';
import { ShareChallenge } from '../../features/story/components/ShareChallenge';
import { StandoutStrike } from '../../features/story/components/StandoutStrike';
import { StoryCoach } from '../../features/story/components/StoryCoach';
import { StoryReceipt } from '../../features/story/components/StoryReceipt';
import { StoryScene } from '../../features/story/components/StoryScene';
import type { StoryEntry } from '../../features/story/types';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredActionButton } from '../../shared/ui/CredActionButton';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { asStoryAttempt } from '../helpers/storyAttempt';
import { styles } from '../styles/styles';

export function ResultScreen({ theme, game, session, onStory, onPlayAgain, onHome }: {
  theme: TableTheme; game: ReturnType<typeof usePractice>; session?: Session;
  onStory: (entry: StoryEntry) => void; onPlayAgain: () => void; onHome: () => void;
}) {
  const view = game.session?.view;
  const storyAttempt = asStoryAttempt(game.session);
  const story = game.story;
  const comparison = story && 'comparison' in story ? story.comparison : undefined;
  return (
    <ScrollRegion contentStyle={styles.scrollBody}>
      <CredGlassCard theme={theme} highlighted>
        <Text style={[styles.heroSub, { color: theme.accentGlow }]}>{storyAttempt ? 'STORY RESULT' : 'PRACTICE RESULT'}</Text>
        <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
          {view?.outcome?.reason === 'all_safe' ? 'Everyone escaped' : view?.outcome?.reason === 'donkey' && view.outcome.seat === 0 ? 'You were the Donkey' : view?.escape_order.includes(0) ? 'You escaped' : 'Match finished'}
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
        <CredActionButton theme={theme} primary={false} title="Home" onPress={onHome} />
      </Block>
    </ScrollRegion>
  );
}
