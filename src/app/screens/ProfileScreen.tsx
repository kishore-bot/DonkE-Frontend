import type { Session } from '../../features/auth/types';
import { Account } from '../../features/profile/components/Account';
import { SeasonCollection } from '../../features/story/components/SeasonCollection';
import type { StoryEntry } from '../../features/story/types';
import type { TableTheme, TableThemeId } from '../../shared/theme/tableThemes';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { ThemePicker } from '../components/ThemePicker';
import { styles } from '../styles/styles';

export function ProfileScreen({ theme, themeKey, onTheme, session, setSession, onOpenLobby, onStory }: {
  theme: TableTheme; themeKey: TableThemeId; onTheme: (id: TableThemeId) => void;
  session?: Session; setSession: (session?: Session) => void;
  onOpenLobby: () => void; onStory: (entry: StoryEntry) => void;
}) {
  return (
    <ScrollRegion contentStyle={styles.scrollBody}>
      <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
        Profile & Table Theme
      </Text>

      <div className="player-account"><Account session={session} setSession={setSession} signIn={onOpenLobby} /></div>
      {session && <SeasonCollection key={session.player.id} token={session.access_token} onStory={onStory} />}

      <ThemePicker theme={theme} selected={themeKey} onSelect={onTheme} />

      <CredGlassCard theme={theme} style={{ marginTop: 14 }}>
        <Text style={[styles.cardHeading, { color: theme.textPrimary }]}>
          Commentary
        </Text>
        <Text style={{ color: theme.textMuted, marginTop: 6 }}>
          English audio when available, with Japanese fallback and English captions.
        </Text>
      </CredGlassCard>
    </ScrollRegion>
  );
}
