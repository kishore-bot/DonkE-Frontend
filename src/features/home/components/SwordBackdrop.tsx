import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { BladeFire } from '../../../shared/scene/BladeFire';

export default function SwordBackdrop() {
  return <Canvas dpr={[1, 1.35]} camera={{ position: [0, .57, 2.55], fov: 30 }}
    gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }} fallback={null}>
    <Suspense fallback={null}><BladeFire /></Suspense>
  </Canvas>;
}
