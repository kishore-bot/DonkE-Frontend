import type { EventCostume } from '../../../domain/eventEmotes';
import { lazy, Suspense, useEffect, useState } from 'react';
import { asset } from '../../../shared/helpers/asset';
import type { StageMotion } from '../../home/types';
import { loadPublishedModel } from '../api/scene';
import type { SceneIdentity } from '../types';

const Stage = lazy(() => import('../../home/components/Stage'));

export function StoryScene({ scene, signature, motion, costume }: {
  scene: SceneIdentity; signature: number; motion?: StageMotion; costume?: EventCostume;
}) {
  // The published model belongs to one pack and character, like the cue above it.
  const identity = scene.pack_key + ':' + scene.character.id;
  const [loaded, setLoaded] = useState<{ identity: string; url: string | null }>();
  useEffect(() => {
    let live = true;
    void loadPublishedModel(scene)
      .then(url => { if (live) setLoaded({ identity, url }); })
      .catch(() => { if (live) setLoaded({ identity, url: null }); });
    return () => { live = false; };
  }, [identity]);
  const approved = loaded?.identity === identity ? loaded.url : undefined;

  const bundledModel = asset(motion === 'transform'
    ? '/models/' + scene.character.stage_theme + '-rig-v1.glb'
    : scene.character.model_url);
  if (approved === undefined) return <p role="status">Loading character scene…</p>;
  return <Suspense fallback={<p role="status">Loading character scene…</p>}>
    <Stage theme={scene.character.stage_theme} hero signature={signature} motion={motion} costume={costume}
      modelUrl={approved ?? bundledModel} fallbackModel={bundledModel} />
  </Suspense>;
}
