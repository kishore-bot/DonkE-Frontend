import type { Session } from '../../features/auth/types';
import { Coach } from '../../features/coach/components/Coach';
import { Friends } from '../../features/friends/components/Friends';
import { Progress } from '../../features/progress/components/Progress';
import type { ThemeId } from '../../shared/theme/sceneThemes';
import { CloverHeading } from '../../shared/ui/CloverHeading';
import { CloverIcon, type CloverMark } from '../../shared/ui/CloverIcon';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';

const titles = { coach: 'Rules Coach', progress: 'Progress', friends: 'Friends & parties' };
const marks = { coach: 'book', progress: 'crest', friends: 'friends' } satisfies Record<string, CloverMark>;
const descriptions = {
  coach: 'Ask about the rules and see your match insights.',
  progress: 'Track achievements and use your earned rewards.',
  friends: 'Add friends, accept invites and start a party.',
};
const characters = { coach: 'yami', progress: 'yuno', friends: 'noelle' } as const;
type PlayerTab = keyof typeof titles;
export const isPlayerTab = (screen: string): screen is PlayerTab => Object.hasOwn(titles, screen);

/** The tabs that need a signed-in player; guests are sent to sign in. */
export function PlayerTabScreen({ tab, session, sceneTheme, onOpenLobby, onCampaign }: {
  tab: PlayerTab; session?: Session; sceneTheme: ThemeId; onOpenLobby: () => void; onCampaign: () => void;
}) {
  return (
    <ScrollRegion>
      <main className={'clover-page clover-feature with-nav' + (tab === 'progress' ? ' progress-page' : '')}>
        <CloverHeading title={titles[tab]} icon={marks[tab]} character={characters[tab]} />
        {!session ? <section className="clover-panel clover-guest">
        <CloverIcon name="lock" /><p>{descriptions[tab]}</p>
        <button className="primary" onClick={onOpenLobby}>Sign in</button>
      </section> : tab === 'coach' ? <Coach token={session.access_token} />
        : tab === 'progress' ? <Progress key={session.player.id} onCampaign={onCampaign} token={session.access_token} playerId={session.player.id} theme={sceneTheme} />
        : <Friends token={session.access_token} playerId={session.player.id} openLobby={onOpenLobby} openStory={onCampaign} />}
      </main>
    </ScrollRegion>
  );
}
