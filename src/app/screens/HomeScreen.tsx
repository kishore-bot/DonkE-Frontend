import { lazy, Suspense } from 'react';

const ScreenBackdrop = lazy(() => import('../../shared/ui/ScreenBackdrop').then(module => ({ default: module.ScreenBackdrop })));
import { DailyLoginStatus } from '../../features/progress/components/DailyLogin';
import type { Session } from '../../features/auth/types';
import { CloverIcon, type CloverMark } from '../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { ManaAtmosphere } from '../../shared/ui/ManaAtmosphere';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';

import { useSeen } from '../../shared/hooks/useSeen';
import { useSceneVisibility, useSettled } from '../../shared/scene/useSceneVisibility';
import { SceneBoundary } from '../../shared/scene/SceneBoundary';

import { lightNetwork } from '../../shared/helpers/network';
import { richGraphics } from '../../shared/helpers/device';
import { warm, type Warmable } from '../prefetch';

const SwordBackdrop = lazy(() => import('../../features/home/components/SwordBackdrop'));

type HomeActionProps = {
  title: string; description: string; icon: CloverMark; variant: string; label?: string; onPress: () => void;
  /** Screens this tile opens: their code is fetched when a finger or pointer approaches. */
  warms?: Warmable[];
};

function HomeAction({ title, description, icon, variant, label, onPress, warms }: HomeActionProps) {
  return <ExpressivePressable className={'realm-tile ' + variant} label={label ?? title} onPress={onPress} feedback="tap"
    onIntent={warms && (() => warms.forEach(warm))}>
    <span className="realm-tile-icon"><CloverIcon name={icon} /></span>
    <span className="realm-tile-copy"><strong>{title}</strong><small>{description}</small></span>
    <span className="realm-arrow" aria-hidden="true">›</span>
  </ExpressivePressable>;
}

export function HomeScreen({ notice, seats, session, onSetup, onReplay, onCampaign, onShowRules, onOpenLobby }: {
  notice: string; seats: number; session?: Session;
  onSetup: () => void; onReplay: () => void; onCampaign: () => void;
  onShowRules: () => void; onOpenLobby: () => void;
}) {
  const { target, visible } = useSceneVisibility();
  const settled = useSettled();
  // The banner picture is below the fold: fetch it when it nears the screen, or once the page is idle on a fast link.
  const [bannerRef, bannerSeen] = useSeen<HTMLElement>();
  const bannerArt = bannerSeen || (settled && !lightNetwork());
  return <ScrollRegion>
    <main className="realm-home screen-bg-parent">
      <Suspense fallback={null}><ScreenBackdrop name="bg-home" /></Suspense>
      <section className="realm-hero" aria-labelledby="realm-title">
        <div ref={target} className="hero-blade-fire" aria-hidden="true">
          {visible && settled && !lightNetwork() && richGraphics() && <SceneBoundary fallback={null}><Suspense fallback={null}><SwordBackdrop /></Suspense></SceneBoundary>}
        </div>
        <ManaAtmosphere character="yuno" />
        <div className="realm-hero-copy">
          <ExpressivePressable label="Enter story mode" feedback="confirm" className="realm-story-link" onPress={onCampaign} onIntent={() => warm("campaign")}>
            <CloverIcon name="book" /><span>Story mode</span><span aria-hidden="true">›</span>
          </ExpressivePressable>
          <h1 id="realm-title">Black Clover<em>Anti-Magic Awakening</em></h1>
          <p>Enter the Clover Kingdom, master the Strike, and escape the last seat.</p>
        </div>
      </section>

      <DailyLoginStatus failuresOnly />
      {notice && <p className="realm-notice" role="status">{notice}</p>}

      <section className="realm-actions" aria-label="Play DonKE">
        <div className="realm-featured">
          <HomeAction title="Play vs bots" description={`Practice · You + ${seats - 1} ${seats === 2 ? 'bot' : 'bots'}`} icon="spade" variant="realm-bots" onPress={onSetup} warms={["setup", "table"]} />
          <HomeAction title="Watch a sample match" description="Replay & highlights" icon="replay" variant="realm-replay" onPress={onReplay} warms={["replay"]} />
        </div>
        <div className="realm-utilities">
          <HomeAction title="How to Play" description="Learn the rules" icon="book" variant="realm-rules" onPress={onShowRules} warms={["rules"]} />
          <HomeAction title="Power System" description="Grimoires & magic" icon="crest" variant="realm-power" onPress={onCampaign} warms={["campaign"]} />
          <HomeAction title="Play Online" label={session ? 'Play Online: enter lobby' : 'Play Online: sign in'} description="Classic · Ranked · Private" icon="blades" variant="realm-online" onPress={onOpenLobby} warms={["online"]} />
        </div>
      </section>

      <section ref={bannerRef} className="realm-banner" aria-labelledby="realm-banner-title" data-seen={bannerArt || undefined}>
        <div>
          <p className="realm-eyebrow">✦ &nbsp; CAMPAIGN</p>
          <h2 id="realm-banner-title">Black Bulls<br />Challenge</h2>
          <p>Take on the Moon Gate and explore the seasonal duels.</p>
        </div>
        <ExpressivePressable label="View campaign" feedback="tap" className="realm-banner-action" onPress={onCampaign} onIntent={() => warm("campaign")}><span aria-hidden="true">›</span></ExpressivePressable>
      </section>
    </main>
  </ScrollRegion>;
}
