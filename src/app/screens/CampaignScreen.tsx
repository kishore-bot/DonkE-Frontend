import { lazy, Suspense, useState } from 'react';
import type { Session } from '../../features/auth/types';
import { SeasonPanel } from '../../features/season/components/SeasonPanel';
import { loadJournal } from '../../features/story/api/campaignJournal';
import { useProgressResource } from '../../features/progress/hooks/useProgressResource';
import { CampaignHub } from '../../features/story/components/CampaignHub';
import { isRoyalTrialsPreview } from '../../features/story/content/royalTrials';
import { PendingAwakening } from '../../features/story/components/PendingAwakening';
import { ResumeStory } from '../../features/story/components/ResumeStory';
import type { CampaignDuel, StoryEntry } from '../../features/story/types';
import { CloverHeading } from '../../shared/ui/CloverHeading';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';

const RoyalTrialsPreview = import.meta.env.DEV ? lazy(() => import('../../features/story/components/RoyalTrialsPreview')) : undefined;

export function CampaignScreen({ session, opening, showSeason, onDuel, onStory }: {
  session?: Session; opening?: CampaignDuel; showSeason: boolean;
  onDuel: (duel: CampaignDuel) => void; onStory: (entry: StoryEntry) => void;
}) {
  const journal = useProgressResource(session?.access_token, loadJournal);
  const [season, setSeason] = useState(showSeason);
  if (RoyalTrialsPreview && isRoyalTrialsPreview()) {
    return <ScrollRegion><main className="realm-campaign">
      <Suspense fallback={<p role="status">Loading the trials…</p>}><RoyalTrialsPreview /></Suspense>
    </main></ScrollRegion>;
  }
  return <ScrollRegion>
    <main className="realm-campaign">
      <CloverHeading title="Black Clover Story" icon="book" character="asta" />
      {session && <ResumeStory key={'resume:' + session.player.id} token={session.access_token}
        onResume={() => onStory({ resumeToken: session.access_token })} />}
      {session && <PendingAwakening key={'reward:' + session.player.id} token={session.access_token} />}
      {(!session || journal.data) ? <CampaignHub opening={opening} journal={journal.data} onDuel={onDuel} />
        : journal.error ? <button onClick={journal.refresh}>Retry campaign progress</button> : <p role="status">Loading your character arcs…</p>}
      <ExpressivePressable className="clover-button clover-quiet season-toggle" feedback="tap" pressed={season}
        onPress={() => setSeason(!season)}>{season ? 'Hide season rewards' : 'Season challenges and rewards'}</ExpressivePressable>
      {season && <SeasonPanel session={session} onStory={onStory} />}
    </main>
  </ScrollRegion>;
}
