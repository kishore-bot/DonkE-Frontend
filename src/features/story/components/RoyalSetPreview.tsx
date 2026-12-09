import { Canvas, useLoader } from '@react-three/fiber';
import { Suspense } from 'react';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';

function SetModel({ url }: { url: string }) {
  const { scene } = useLoader(GLTFLoader, url);
  return <primitive object={scene} />;
}

export default function RoyalSetPreview({ url }: { url: string }) {
  const fallback = <p role="status">3D stage is unavailable on this device.</p>;
  return <div className="trials-preview-set">
    <SceneBoundary fallback={fallback}>
      <Canvas dpr={[1, 1.25]} camera={{ position: [3.8, 4, 6.7], rotation: [-.42, .47, .08], fov: 49 }}
        fallback={fallback} frameloop="demand">
        <color attach="background" args={['#18121f']} />
        <hemisphereLight args={['#c5def6', '#5c4254', 2.2]} />
        <directionalLight position={[4, 6, 2]} intensity={2.4} color="#ffe5b6" />
        <Suspense fallback={null}><SetModel url={url} /></Suspense>
      </Canvas>
    </SceneBoundary>
  </div>;
}
