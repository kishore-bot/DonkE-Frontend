import type { Session } from '../../features/auth/types';
import { Account } from '../../features/profile/components/Account';
import { SeasonCollection } from '../../features/story/components/SeasonCollection';
import type { StoryEntry } from '../../features/story/types';
import type { TableThemeId } from '../../shared/theme/tableThemes';
import { CloverHeading } from '../../shared/ui/CloverHeading';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { ThemePicker } from '../components/ThemePicker';

export function ProfileScreen({ themeKey, onTheme, session, setSession, onOpenLobby, onStory }: {
  themeKey: TableThemeId; onTheme: (id: TableThemeId) => void;
  session?: Session; setSession: (session?: Session) => void;
  onOpenLobby: () => void; onStory: (entry: StoryEntry) => void;
}) {
  return (
    <ScrollRegion>
      <main className="clover-page clover-feature with-nav profile-page">
        <CloverHeading title="Profile" icon="character" art="archive" />
        <div className="player-account"><Account session={session} setSession={setSession} signIn={onOpenLobby} /></div>
        <ThemePicker selected={themeKey} onSelect={onTheme} />
        <section className="panel">
          <h2><CloverIcon name="chat" />Commentary</h2>
          <p>English audio when available, with Japanese fallback and English captions.</p>
        </section>
        {session && <SeasonCollection key={session.player.id} token={session.access_token} onStory={onStory} />}
      </main>
    </ScrollRegion>
  );
}
