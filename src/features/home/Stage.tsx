import { lazy, Suspense } from 'react';
import { SceneBoundary } from '../../shared/scene/SceneBoundary';
import { useSceneVisibility } from '../../shared/scene/useSceneVisibility';
import type { EmoteMotion } from '../../domain/emotes';
import { themes, type ThemeId } from '../../shared/themes';

export type StageMotion = EmoteMotion | 'victory' | 'transform';

const StageScene = lazy(() => import('./StageScene'));

export default function Stage({ theme, action = false, signature = 0, hero = false, modelUrl, fallbackModel, motion }: {
  theme: ThemeId; action?: boolean; signature?: number; hero?: boolean; modelUrl?: string; fallbackModel?: string; motion?: StageMotion;
}) {
  const { accent, model } = themes[theme];
  const { target, visible } = useSceneVisibility();
  const fallback = <div className="stage-fallback">♠</div>;
  return <div ref={target} className={'stage' + (hero ? ' hero' : '')} aria-hidden="true">
    {visible ? <SceneBoundary key={theme} fallback={fallback}>
      <Suspense fallback={fallback}>
        <StageScene accent={accent} model={modelUrl ?? model} hero={hero}
          action={action} signature={signature} motion={motion} fallback={fallback} fallbackModel={fallbackModel} />
      </Suspense>
    </SceneBoundary> : fallback}
  </div>;
}
