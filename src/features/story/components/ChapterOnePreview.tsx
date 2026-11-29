import { lazy, Suspense, useState } from 'react';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';
import { useSceneVisibility } from '../../../shared/scene/useSceneVisibility';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import type { ChapterCue } from './ChapterOneScene';
import './chapter-one.css';

const ChapterOneScene = lazy(() => import('./ChapterOneScene'));
const dialogue = {
  asta: 'Asta: Let him go. Then you can try telling me where to walk.',
  revchi: 'Revchi: A four-leaf grimoire will fetch a fortune. Walk away.',
};

function PerformancePreview() {
  const { target, visible } = useSceneVisibility();
  const [cue, setCue] = useState<ChapterCue>();
  const unavailable = <p className="chapter-one-placeholder" role="status">3D preview is unavailable on this device.</p>;

  function play(actor: ChapterCue['actor']) {
    setCue(previous => ({ actor, sequence: (previous?.sequence ?? 0) + 1 }));
  }

  return <>
    <div className="chapter-one-stage" ref={target}>
      {visible ? <SceneBoundary fallback={unavailable}>
        <Suspense fallback={<p className="chapter-one-placeholder" role="status">Loading the Hage scene…</p>}>
          <ChapterOneScene cue={cue} fallback={unavailable} />
        </Suspense>
      </SceneBoundary> : <p className="chapter-one-placeholder">Asta faces Revchi outside the grimoire tower.</p>}
    </div>
    <p className="chapter-one-dialogue" role="status">{cue ? dialogue[cue.actor] : 'Revchi’s chains block the path to the grimoire tower.'}</p>
    <div className="chapter-one-controls">
      <ExpressivePressable className="clover-button" feedback="confirm" onPress={() => play('asta')}>Asta attack</ExpressivePressable>
      <ExpressivePressable className="clover-button" feedback="confirm" onPress={() => play('revchi')}>Revchi chains</ExpressivePressable>
    </div>
  </>;
}

export function ChapterOnePreview() {
  const [open, setOpen] = useState(false);
  return <details className="chapter-one-preview clover-panel" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>
      <span><small>Chapter 1 · 3D preview</small><strong>The Grimoire and the Chains</strong></span>
      <span className="chapter-one-disclosure" aria-hidden="true">⌄</span>
    </summary>
    {open && <PerformancePreview />}
  </details>;
}
