import type { Session } from '../../features/auth/types';
import { Coach } from '../../features/coach/components/Coach';
import { Friends } from '../../features/friends/components/Friends';
import { Progress } from '../../features/progress/components/Progress';
import type { ThemeId } from '../../shared/theme/sceneThemes';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { styles } from '../styles/styles';

const titles = { coach: 'Rules Coach', progress: 'Progress', friends: 'Friends & parties' };
export type PlayerTab = keyof typeof titles;
export const isPlayerTab = (screen: string): screen is PlayerTab => Object.hasOwn(titles, screen);

/** The tabs that need a signed-in player; guests are sent to sign in. */
export function PlayerTabScreen({ tab, session, sceneTheme, onOpenLobby, onHome }: {
  tab: PlayerTab; session?: Session; sceneTheme: ThemeId; onOpenLobby: () => void; onHome: () => void;
}) {
  return (
    <ScrollRegion contentStyle={styles.scrollBody}>
      {!session ? <section className="player-feature">
        <h1>{titles[tab]}</h1>
        <div className="panel"><p>Sign in to use this feature.</p><button onClick={onOpenLobby}>Sign in</button></div>
      </section> : tab === 'coach' ? <Coach token={session.access_token} />
        : tab === 'progress' ? <Progress token={session.access_token} playerId={session.player.id} theme={sceneTheme} />
        : <Friends token={session.access_token} playerId={session.player.id} openLobby={onOpenLobby} openStory={onHome} />}
    </ScrollRegion>
  );
}
