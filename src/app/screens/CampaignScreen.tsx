import { lazy, Suspense, useRef, useState } from 'react';
import type { Session } from '../../features/auth/types';
import { SeasonPanel } from '../../features/season/components/SeasonPanel';
import { PendingAwakening } from '../../features/story/components/PendingAwakening';
import { ResumeStory } from '../../features/story/components/ResumeStory';
import { StoryCharacterSelect } from '../../features/story/components/StoryCharacterSelect';
import type { StoryEntry } from '../../features/story/types';
import { asset } from '../../shared/helpers/asset';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';

const Stage = lazy(() => import('../../features/home/components/Stage'));
const relics = {
  crimson: { name: 'Ember Grimoire', model: 'ember-grimoire.glb', mark: '♦' },
  tempest: { name: 'Storm Grimoire', model: 'storm-grimoire.glb', mark: '♣' },
} as const;

export function CampaignScreen({ session, onStory, onPrologue }: {
  session?: Session; onStory: (entry: StoryEntry) => void; onPrologue: () => void;
}) {
  const [relic, selectRelic] = useState<keyof typeof relics>('crimson');
  const [signature, setSignature] = useState(0);
  const seasonal = useRef<HTMLDivElement>(null);
  const active = relics[relic];
  return <ScrollRegion>
    <main className="realm-campaign">
      <section className="realm-campaign-hero realm-campaign-intro" aria-labelledby="campaign-title">
        <div className="realm-campaign-copy">
          <p className="realm-eyebrow">✦ &nbsp; STORY MODE</p>
          <h1 id="campaign-title">The Grimoire Trials</h1>
          <p>The moon gate opens for one duelist. Follow suit, cut with a Strike, and empty your hand before the Gatekeeper does.</p>
          <div className="realm-campaign-actions">
            <ExpressivePressable className="realm-primary" feedback="confirm" onPress={onPrologue}>Play prologue <span aria-hidden="true">›</span></ExpressivePressable>
            <ExpressivePressable className="realm-secondary" feedback="tap" onPress={() => {
              seasonal.current?.focus({ preventScroll: true });
              seasonal.current?.scrollIntoView({ block: 'start' });
            }}>Season chapters</ExpressivePressable>
          </div>
          <small>Solo training duel · No sign-in required</small>
        </div>
      </section>
      <StoryCharacterSelect key={session?.player.id ?? 'guest'} playerId={session?.player.id} />
      <section className="realm-relic" aria-label="3D grimoire preview">
        <p className="realm-eyebrow">{active.name}</p>
        <Suspense fallback={<div className="stage hero stage-fallback" aria-hidden="true">{active.mark}</div>}>
          <Stage key={relic} hero theme={relic} modelUrl={asset('/models/' + active.model)}
            signature={signature} action={signature > 0} fallbackMark={active.mark} />
        </Suspense>
        <div className="realm-relic-actions">
          {Object.entries(relics).map(([id, item]) =>
            <ExpressivePressable className="realm-secondary" key={id} feedback="tap" pressed={id === relic}
              onPress={() => { selectRelic(id === 'tempest' ? 'tempest' : 'crimson'); setSignature(0); }}>
              {item.name}
            </ExpressivePressable>)}
          <ExpressivePressable className="realm-secondary" feedback="confirm"
            onPress={() => setSignature(value => value + 1)}>Play animation</ExpressivePressable>
        </div>
      </section>
      {session && <ResumeStory key={'resume:' + session.player.id} token={session.access_token}
        onResume={() => onStory({ resumeToken: session.access_token })} />}
      {session && <PendingAwakening key={'reward:' + session.player.id} token={session.access_token} />}
      <div ref={seasonal} tabIndex={-1}><SeasonPanel session={session} onStory={onStory} /></div>
    </main>
  </ScrollRegion>;
}
