import { lazy, Suspense } from 'react';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';
import { useSceneVisibility } from '../../../shared/scene/useSceneVisibility';
import type { ChapterCue } from './ChapterOneScene';
import './chapter-one.css';

const ChapterOneScene = lazy(() => import('./ChapterOneScene'));

/** The 3D confrontation outside the grimoire tower, behind chapter one's dialogue. */
export function HageStage({ cue }: { cue?: ChapterCue }) {
  const { target, visible } = useSceneVisibility();
  const unavailable = <p className="chapter-one-placeholder" role="status">3D scene is unavailable on this device.</p>;
  return <div className="chapter-one-stage" ref={target}>
    {visible ? <SceneBoundary fallback={unavailable}>
      <Suspense fallback={<p className="chapter-one-placeholder" role="status">Loading the Hage scene…</p>}>
        <ChapterOneScene cue={cue} fallback={unavailable} />
      </Suspense>
    </SceneBoundary> : <p className="chapter-one-placeholder">The grimoire tower of Hage.</p>}
  </div>;
}
