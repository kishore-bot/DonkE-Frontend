import type { EventCostume } from '../../../domain/eventEmotes';
import { Canvas } from '@react-three/fiber';
import { Suspense, type ReactNode } from 'react';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';
import type { StageMotion } from '../types';
import { HeroModel } from './HeroModel';
import { Relic } from './Relic';

export default function StageScene({ accent, model, hero, action, signature, motion, costume, fallback, fallbackModel }: {
  accent: string; model: string; hero: boolean; action: boolean; signature: number; motion?: StageMotion; costume?: EventCostume; fallback: ReactNode; fallbackModel?: string;
}) {
  const relic = <Relic color={accent} action={action} signature={signature} />;
  const backup = fallbackModel && model !== fallbackModel
    ? <SceneBoundary fallback={relic}><Suspense fallback={relic}>
      <HeroModel url={fallbackModel} signature={signature} motion={motion} costume={costume} />
    </Suspense></SceneBoundary>
    : relic;
  return <Canvas dpr={[1, 1.4]} camera={{ position: [0, 0.55, 4.6], fov: 42 }} fallback={fallback}>
    <ambientLight intensity={1.6} />
    <directionalLight color={accent} position={[3, 4, 4]} intensity={3} />
    {hero ? <SceneBoundary key={model} fallback={backup}>
      <Suspense fallback={relic}><HeroModel url={model} signature={signature} motion={motion} costume={costume} /></Suspense>
    </SceneBoundary> : relic}
  </Canvas>;
}
