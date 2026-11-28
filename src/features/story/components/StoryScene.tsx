import { lazy, Suspense, useEffect, useState } from 'react';
import type { StageMotion } from '../../home/types';
import { loadPublishedModel } from '../api/scene';
import type { SceneIdentity } from '../types';

const Stage = lazy(() => import('../../home/components/Stage'));

export function StoryScene({ scene, signature, motion }: {
  scene: SceneIdentity; signature: number; motion?: StageMotion;
}) {
  const [approved, setApproved] = useState<string | null>();
  useEffect(() => {
    let live = true;
    void loadPublishedModel(scene)
      .then(value => { if (live) setApproved(value); })
      .catch(() => { if (live) setApproved(null); });
    return () => { live = false; };
  }, [scene.pack_key, scene.character.id]);

  const bundledModel = motion === 'transform'
    ? '/models/' + scene.character.stage_theme + '-rig-v1.glb'
    : scene.character.model_url;
  if (approved === undefined) return <p role="status">Loading character scene…</p>;
  return <Suspense fallback={<p role="status">Loading character scene…</p>}>
    <Stage theme={scene.character.stage_theme} hero signature={signature} motion={motion}
      modelUrl={approved ?? bundledModel} fallbackModel={bundledModel} />
  </Suspense>;
}
