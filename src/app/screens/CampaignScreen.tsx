import { ScreenBackdrop } from '../../shared/ui/ScreenBackdrop';
import { lazy, Suspense, useEffect, useState } from 'react';
import type { Session } from '../../features/auth/types';
import { FinalsRoad } from '../../features/finals/components/FinalsRoad';
import { loadManifest } from '../../features/season/api/season';
import { SeasonPanel } from '../../features/season/components/SeasonPanel';
import type { Manifest } from '../../features/season/types';
import { loadJournal } from '../../features/story/api/campaignJournal';
import { useProgressResource } from '../../features/progress/hooks/useProgressResource';
import { BlackCloverMap } from '../../features/story/components/BlackCloverMap';
import { CampaignHub } from '../../features/story/components/CampaignHub';
import { CampaignChronicle } from '../../features/story/components/CampaignChronicle';
import { isRoyalTrialsPreview } from '../../features/story/content/royalTrials';
import { isBlackCloverSeason } from '../../features/story/helpers/blackCloverMap';
import { findDuel } from '../../features/story/helpers/campaignProgress';
import { PendingAwakening } from '../../features/story/components/PendingAwakening';
import { ResumeStory } from '../../features/story/components/ResumeStory';
import type { CampaignDuel, StoryEntry } from '../../features/story/types';
import { CloverHeading } from '../../shared/ui/CloverHeading';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';

const RoyalTrialsPreview = import.meta.env.DEV ? lazy(() => import('../../features/story/components/RoyalTrialsPreview')) : undefined;

export function CampaignScreen({ session, opening, chapter, showSeason, onDuel, onStory, onOpenLobby }: {
  session?: Session; opening?: CampaignDuel; showSeason: boolean;
  /** A season story chapter to open at once, such as the next one after a clear. */
  chapter?: string;
  onDuel: (duel: CampaignDuel) => void; onStory: (entry: StoryEntry) => void; onOpenLobby: () => void;
}) {
  const journal = useProgressResource(session?.access_token, loadJournal);
  const [season, setSeason] = useState(showSeason);
  const chronicleOpening = opening && findDuel(opening)?.chronicle ? opening : undefined;
  const preview = Boolean(RoyalTrialsPreview && isRoyalTrialsPreview());
  // Undefined while loading; null when there is no season or it cannot load.
  const [active, setActive] = useState<Manifest | null>();
  useEffect(() => {
    if (preview) return;
    let live = true;
    loadManifest().then(found => { if (live) setActive(found); }, () => { if (live) setActive(null); });
    return () => { live = false; };
  }, [preview]);
  if (RoyalTrialsPreview && preview) {
    return <ScrollRegion><main className="realm-campaign">
      <CampaignChronicle preview onDuel={onDuel} />
      <Suspense fallback={<p role="status">Loading the trials…</p>}><RoyalTrialsPreview /></Suspense>
    </main></ScrollRegion>;
  }
  return <ScrollRegion>
    <main className="realm-campaign screen-bg-parent">
      <ScreenBackdrop name="bg-story" />
      <CloverHeading title="Black Clover Story" icon="book" character="asta" />
      {session && <ResumeStory key={'resume:' + session.player.id} token={session.access_token}
        onResume={() => onStory({ resumeToken: session.access_token })} />}
      {session && <PendingAwakening key={'reward:' + session.player.id} token={session.access_token} />}
      {isBlackCloverSeason(active) ? <BlackCloverMap key={active.season_id + ':' + (session?.player.id ?? 'guest')}
        manifest={active} token={session?.access_token} opening={chapter} onStory={onStory}
        aside={<FinalsRoad key={'finals:' + active.season_id + ':' + (session?.player.id ?? 'guest')}
          seasonId={active.season_id} session={session} onOpenLobby={onOpenLobby} />} />
        : <>
          {(!session || journal.data) ? <CampaignHub opening={chronicleOpening ? undefined : opening} journal={journal.data} onDuel={onDuel} />
            : journal.error ? <button onClick={journal.refresh}>Retry campaign progress</button> : <p role="status">Loading your character arcs…</p>}
          <CampaignChronicle opening={chronicleOpening} season={active} onDuel={onDuel} />
        </>}
      <ExpressivePressable className="clover-button clover-quiet season-toggle" feedback="tap" pressed={season}
        onPress={() => setSeason(!season)}>{season ? 'Hide season rewards' : 'Season challenges and rewards'}</ExpressivePressable>
      {season && <SeasonPanel session={session} onStory={onStory} />}
    </main>
  </ScrollRegion>;
}
