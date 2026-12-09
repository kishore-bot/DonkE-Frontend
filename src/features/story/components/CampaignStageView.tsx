import { lazy, Suspense, useState } from 'react';
import { asset } from '../../../shared/helpers/asset';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';
import { useSceneVisibility } from '../../../shared/scene/useSceneVisibility';
import { ManaAtmosphere } from '../../../shared/ui/ManaAtmosphere';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import type { CampaignStage, FightVideo } from '../types';
import type { ChapterCue } from './CampaignScene';
import './chapter-one.css';

const CampaignScene = lazy(() => import('./CampaignScene'));
const SeasonSet = lazy(() => import('./SeasonSet'));
const emotes = [
  { clip: 'talk', label: 'Rally' },
  { clip: 'attack', label: 'Sword swing' },
  { clip: 'victory', label: 'Celebrate' },
] as const;

export function CampaignStageView({ stage, set, place, cue, beat = 0, fight, astaEmotes }: {
  stage?: CampaignStage; set?: string; place: string; cue?: ChapterCue; beat?: number; fight?: FightVideo; astaEmotes?: boolean;
}) {
  const [watching, setWatching] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [emote, setEmote] = useState<{ beat: number; cue: ChapterCue }>();
  const { target, visible } = useSceneVisibility();
  const currentCue = emote?.beat === beat ? emote.cue : cue;
  const unavailable = <p className="chapter-one-placeholder" role="status">3D scene is unavailable on this device.</p>;

  return <>
    <div className="chapter-one-stage" ref={target}>
      {!watching && <ManaAtmosphere character={astaEmotes ? 'asta' : 'yuno'} />}
      {watching && !videoFailed && fight && <video className="chapter-one-video" aria-label={fight.title + ' fight video'}
        src={'src' in fight ? fight.src : asset('/videos/' + fight.file + '.webm')}
        poster={'poster' in fight ? fight.poster : undefined} controls playsInline autoPlay muted
        onError={() => setVideoFailed(true)} />}
      {watching && videoFailed && <p className="chapter-one-placeholder" role="status">Fight video unavailable.</p>}
      {!watching && (visible ? <SceneBoundary fallback={unavailable}>
        <Suspense fallback={<p className="chapter-one-placeholder" role="status">Loading {place} scene…</p>}>
          {set ? <SeasonSet url={set} /> : stage && <CampaignScene stage={stage} cue={currentCue} fallback={unavailable} />}
        </Suspense>
      </SceneBoundary> : <p className="chapter-one-placeholder">{place}</p>)}
    </div>
    {(fight || astaEmotes) && <div className="campaign-media-controls">
      {fight && <ExpressivePressable className="clover-button clover-quiet campaign-media-action"
        feedback="tap" sound="off" onPress={() => {
          setVideoFailed(false);
          setWatching(!watching);
        }}>{watching ? 'Back to live scene' : 'Watch ' + fight.title}</ExpressivePressable>}
      {astaEmotes && visible && !watching && <div className="campaign-emotes" role="group" aria-label="Asta emotes">
        {emotes.map(({ clip, label }) => <ExpressivePressable key={clip}
          className="clover-button clover-quiet campaign-media-action" feedback="tap"
          onPress={() => setEmote(previous => ({
            beat, cue: { actor: 'asta', clip, sequence: (previous?.cue.sequence ?? 0) - 1 },
          }))}>{label}</ExpressivePressable>)}
      </div>}
    </div>}
  </>;
}
