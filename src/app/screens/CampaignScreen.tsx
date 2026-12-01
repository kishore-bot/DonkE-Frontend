import { useState } from 'react';
import type { Session } from '../../features/auth/types';
import { SeasonPanel } from '../../features/season/components/SeasonPanel';
import { CampaignHub } from '../../features/story/components/CampaignHub';
import { PendingAwakening } from '../../features/story/components/PendingAwakening';
import { ResumeStory } from '../../features/story/components/ResumeStory';
import type { CampaignDuel, StoryEntry } from '../../features/story/types';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';

export function CampaignScreen({ session, opening, showSeason, onDuel, onStory }: {
  session?: Session; opening?: CampaignDuel; showSeason: boolean;
  onDuel: (duel: CampaignDuel) => void; onStory: (entry: StoryEntry) => void;
}) {
  const [season, setSeason] = useState(showSeason);
  return <ScrollRegion>
    <main className="realm-campaign">
      <header className="realm-campaign-copy">
        <p className="realm-eyebrow">✦ &nbsp; STORY MODE · SEASON 1</p>
        <h1>Black Clover Story</h1>
      </header>
      {session && <ResumeStory key={'resume:' + session.player.id} token={session.access_token}
        onResume={() => onStory({ resumeToken: session.access_token })} />}
      {session && <PendingAwakening key={'reward:' + session.player.id} token={session.access_token} />}
      <CampaignHub opening={opening} onDuel={onDuel} />
      <ExpressivePressable className="clover-button clover-quiet season-toggle" feedback="tap" pressed={season}
        onPress={() => setSeason(!season)}>{season ? 'Hide season rewards' : 'Season challenges and rewards'}</ExpressivePressable>
      {season && <SeasonPanel session={session} onStory={onStory} />}
    </main>
  </ScrollRegion>;
}
