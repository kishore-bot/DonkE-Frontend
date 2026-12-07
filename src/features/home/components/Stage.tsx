import type { EventCostume } from '../../../domain/eventEmotes';
import { lazy, Suspense } from 'react';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';
import { useSceneVisibility } from '../../../shared/scene/useSceneVisibility';
import type { StageMotion } from '../types';
import { themes, type ThemeId } from '../../../shared/theme/sceneThemes';

const StageScene = lazy(() => import('./StageScene'));

export default function Stage({ theme, action = false, signature = 0, hero = false, modelUrl, fallbackModel, motion, costume, fallbackMark = '♠' }: {
  theme: ThemeId; action?: boolean; signature?: number; hero?: boolean; modelUrl?: string; fallbackModel?: string; motion?: StageMotion; costume?: EventCostume; fallbackMark?: string;
}) {
  const { accent, model } = themes[theme];
  const { target, visible } = useSceneVisibility();
  const fallback = <div className="stage-fallback">{fallbackMark}</div>;
  return <div ref={target} className={'stage' + (hero ? ' hero' : '')} aria-hidden="true">
    {visible ? <SceneBoundary key={theme} fallback={fallback}>
      <Suspense fallback={fallback}>
        <StageScene accent={accent} model={modelUrl ?? model} hero={hero}
          action={action} signature={signature} motion={motion} costume={costume} fallback={fallback} fallbackModel={fallbackModel} />
      </Suspense>
    </SceneBoundary> : fallback}
  </div>;
}
