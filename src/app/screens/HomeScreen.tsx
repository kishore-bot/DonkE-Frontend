import type { ComponentProps } from 'react';
import type { Session } from '../../features/auth/types';
import { SeasonPanel } from '../../features/season/components/SeasonPanel';
import { PendingAwakening } from '../../features/story/components/PendingAwakening';
import { ResumeStory } from '../../features/story/components/ResumeStory';
import type { StoryEntry } from '../../features/story/types';
import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredActionButton } from '../../shared/ui/CredActionButton';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { EventCards } from '../components/EventCards';
import { HeroCard } from '../components/HeroCard';
import { OnlineCard } from '../components/OnlineCard';
import { styles } from '../styles/styles';

export function HomeScreen({ theme, notice, hero, seats, session, onSetup, onReplay, onStory, onShowRules, onOpenLobby }: {
  theme: TableTheme;
  notice: string;
  hero: Omit<ComponentProps<typeof HeroCard>, 'theme'>;
  seats: number;
  session?: Session;
  onSetup: () => void;
  onReplay: () => void;
  onStory: (entry: StoryEntry) => void;
  onShowRules: () => void;
  onOpenLobby: () => void;
}) {
  return (
    <ScrollRegion contentStyle={styles.scrollBody}>
      {notice && <CredGlassCard theme={theme} style={styles.noticeBanner}>
        <Block style={[styles.liveDot, { backgroundColor: theme.accent }]} />
        <Text style={[styles.noticeText, { color: theme.textPrimary }]}>{notice}</Text>
      </CredGlassCard>}

      <HeroCard theme={theme} {...hero} />

      <CredActionButton
        theme={theme}
        title="Play vs bots"
        badge="INSTANT DEMO"
        subtitle={`You + ${seats - 1} bots · No sign-in needed`}
        onPress={onSetup}
      />

      <Block style={{ marginTop: 12 }}>
        <CredActionButton
          theme={theme}
          primary={false}
          title="Watch a sample match"
          subtitle="Server events · Strikes & escapes"
          rightIcon="OPEN"
          onPress={onReplay}
        />
      </Block>

      {session && <ResumeStory key={'resume:' + session.player.id} token={session.access_token}
        onResume={() => onStory({ resumeToken: session.access_token })} />}
      {session && <PendingAwakening key={'reward:' + session.player.id} token={session.access_token} />}
      <SeasonPanel session={session} onStory={onStory} />

      <ExpressivePressable onPress={onShowRules} style={{ alignSelf: 'center', marginBlock: 14 }}>
        <Text style={[styles.howToLink, { color: theme.secondary }]}>
          How to play DonkE (60-sec rules) →
        </Text>
      </ExpressivePressable>

      <EventCards theme={theme} />
      <OnlineCard theme={theme} signedIn={Boolean(session)} onOpenLobby={onOpenLobby} />
    </ScrollRegion>
  );
}
